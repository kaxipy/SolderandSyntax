import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

const tempDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'solder-syntax-test-'));
process.env.DB_DIR = tempDbDir;
process.env.DISABLE_AUTO_LISTEN = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_key_2026';

let server: http.Server;
let baseUrl: string;
let dbInstance: any;

before(async () => {
  const { createApp } = await import('../server');
  const { db } = await import('../server/db/database');
  dbInstance = db;
  const app = await createApp({ skipVite: true });
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  fs.rmSync(tempDbDir, { recursive: true, force: true });
});

async function api(pathname: string, init?: RequestInit) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {})
    }
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

test('health endpoint returns ok', async () => {
  const { status, body } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('student registration, login, forgot/reset password, and registered students db sync', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Nika Test',
      email: 'nika.test@example.com',
      password: 'password123',
      phone: '+995 555 11 22 33'
    })
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.body.token);
  assert.equal(reg.body.user.email, 'nika.test@example.com');

  // Registered students DB file should immediately include the new website-registered student
  const regDbPath = path.join(tempDbDir, '.registered_students_db.json');
  assert.equal(fs.existsSync(regDbPath), true);
  const regDb = JSON.parse(fs.readFileSync(regDbPath, 'utf-8'));
  const found = regDb.websiteRegisteredStudents.find((s: any) => s.email === 'nika.test@example.com');
  assert.ok(found);
  assert.equal(found.isCourseRegistered, false);

  // Forgot password creates a valid reset code in DB and reset-password updates credentials
  const resetInfo = dbInstance.createPasswordResetCode('nika.test@example.com');
  assert.ok(resetInfo?.code);

  const resetRes = await api('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'nika.test@example.com',
      code: resetInfo.code,
      newPassword: 'newpassword456'
    })
  });
  assert.equal(resetRes.status, 200);

  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'nika.test@example.com',
      password: 'newpassword456'
    })
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
});

test('course enrollment, admin approval, classroom progress, homework grading, certificate verification, waitlist, and backups', async () => {
  // Login as seeded admin
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@solderandsyntax.com', password: 'admin123' })
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.token;

  // Teacher can create a lesson assignment; students can read published tasks.
  const assignmentRes = await api('/api/assignments', {
    method: 'POST', headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ courseId: 'crs_python_001', lessonTitle: 'Variables, Data Types & Memory', title: 'Variable practice', description: 'Create a small script using variables.' })
  });
  assert.equal(assignmentRes.status, 201);
  assert.equal(assignmentRes.body.title, 'Variable practice');

  // Login as Nika
  const studentLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'nika.test@example.com', password: 'newpassword456' })
  });
  const studentToken = studentLogin.body.token;
  const studentId = studentLogin.body.user.id;
  const assignmentsForStudent = await api('/api/assignments?courseId=crs_python_001', { headers: { Authorization: `Bearer ${studentToken}` } });
  assert.equal(assignmentsForStudent.status, 200);
  assert.ok(assignmentsForStudent.body.some((a: any) => a.title === 'Variable practice'));

  // Manual bank payment creates PENDING registration
  const payRes = await api('/api/payments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      courseId: 'crs_python_001',
      amountGel: 80,
      method: 'MANUAL_BANK_TRANSFER',
      referenceNumber: 'REF-TEST-001'
    })
  });
  assert.equal(payRes.status, 201);
  assert.equal(payRes.body.autoApproved, false);

  // Admin approves payment -> unlocks course & updates registered students DB
  const approveRes = await api(`/api/payments/approve/${payRes.body.payment.id}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.body.purchase.status, 'ACTIVE');

  // Student updates classroom lesson progress
  const progRes = await api('/api/purchases/crs_python_001/progress', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      completedLessonIds: ['crs_python_001_m0_l0', 'crs_python_001_m0_l1'],
      totalLessons: 4
    })
  });
  assert.equal(progRes.status, 200);
  assert.equal(progRes.body.completedLessons, 2);
  assert.equal(progRes.body.progressPercentage, 50);

  // Student submits homework & admin grades it
  const hwRes = await api('/api/homework', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      courseId: 'crs_python_001',
      lessonTitle: 'Module 1 Lab',
      submissionUrl: 'https://github.com/test/repo'
    })
  });
  assert.equal(hwRes.status, 201);

  const gradeRes = await api(`/api/homework/${hwRes.body.id}/grade`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ grade: 100, feedback: 'Great job!' })
  });
  assert.equal(gradeRes.status, 200);
  assert.equal(gradeRes.body.status, 'GRADED');
  assert.equal(gradeRes.body.grade, 100);

  // Admin issues certificate & public verification succeeds
  const certIssue = await api('/api/certificates', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ userId: studentId, courseId: 'crs_python_001' })
  });
  assert.equal(certIssue.status, 201);

  const verify = await api(`/api/certificates/verify/${certIssue.body.certificateNumber}`);
  assert.equal(verify.status, 200);
  assert.equal(verify.body.valid, true);
  assert.equal(verify.body.studentName, 'Nika Test');

  // Coming Soon waitlist saves and deduplicates
  const wl1 = await api('/api/waitlist', {
    method: 'POST',
    body: JSON.stringify({ email: 'waiter@example.com', courseId: 'crs_ai_004' })
  });
  assert.equal(wl1.status, 201);
  assert.equal(wl1.body.alreadySubscribed, false);

  const wl2 = await api('/api/waitlist', {
    method: 'POST',
    body: JSON.stringify({ email: 'waiter@example.com', courseId: 'crs_ai_004' })
  });
  assert.equal(wl2.status, 200);
  assert.equal(wl2.body.alreadySubscribed, true);

  // Admin backup creates snapshot file
  const backupRes = await api('/api/admin/backup', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(backupRes.status, 201);
  assert.equal(fs.existsSync(backupRes.body.filePath), true);
});

test('Gemini code review clearly reports missing server configuration', async () => {
  delete process.env.GEMINI_API_KEY;
  const login = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'student@solderandsyntax.com', password: 'student123' }) });
  const response = await api('/api/ai/code-review', {
    method: 'POST', headers: { Authorization: `Bearer ${login.body.token}` },
    body: JSON.stringify({ courseId: 'crs_python_001', lessonTitle: 'Variables', code: 'print("hello world")' })
  });
  assert.equal(response.status, 503);
  assert.match(response.body.error, /GEMINI_API_KEY/);
});
