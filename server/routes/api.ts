import express from 'express';
import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcryptjs';
import { db } from '../db/database';
import { signToken, requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ================= AUTHENTICATION =================
router.post('/auth/register', (req, res) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required.' });
  }
  if (!EMAIL_REGEX.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'User with this email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser = db.createUser({
    email,
    name,
    passwordHash,
    role: 'STUDENT',
    phone: phone || ''
  });

  const token = signToken(newUser);
  const { passwordHash: _, ...safeUser } = newUser;
  res.status(201).json({ token, user: safeUser });
});

router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken(user);
  const { passwordHash: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

router.get('/auth/me', requireAuth, (req: AuthRequest, res) => {
  const user = req.user!;
  const { passwordHash: _, ...safeUser } = user;
  const purchases = db.getUserPurchases(user.id);
  const certificates = db.getUserCertificates(user.id);
  const homework = db.getHomeworkForUser(user.id);

  res.json({
    user: safeUser,
    purchases,
    certificates,
    homework
  });
});

router.post('/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const result = db.createPasswordResetCode(normalizedEmail);
  if (result) {
    // In production, deliver via SMTP/email provider; locally, log to server console only.
    console.log(`🔐 [Password Reset] Code for ${normalizedEmail}: ${result.code} (expires ${result.expiresAt})`);
  }
  res.json({
    message: 'If an account exists for that email, a 6-digit password reset code has been generated (check server console in local dev).'
  });
});

router.post('/auth/reset-password', (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) {
    return res.status(400).json({ error: 'Email, reset code, and new password are required.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  const newHash = bcrypt.hashSync(String(newPassword), 10);
  const success = db.resetPasswordWithCode(String(email).trim(), String(code), newHash);
  if (!success) {
    return res.status(400).json({ error: 'Invalid or expired reset code.' });
  }
  res.json({ message: 'Password updated successfully. You can now log in with your new password.' });
});

// ================= COURSES =================
router.get('/courses', (req, res) => {
  res.json(db.getAllCourses());
});

router.get('/courses/:id', (req, res) => {
  const course = db.getCourseById(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json(course);
});

router.post('/courses', requireAuth, requireAdmin, (req, res) => {
  const course = db.createCourse(req.body);
  res.status(201).json(course);
});

router.put('/courses/:id', requireAuth, requireAdmin, (req, res) => {
  const updated = db.updateCourse(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Course not found' });
  res.json(updated);
});

router.delete('/courses/:id', requireAuth, requireAdmin, (req, res) => {
  const success = db.deleteCourse(req.params.id);
  if (!success) return res.status(404).json({ error: 'Course not found' });
  res.json({ success: true });
});

// ================= PAYMENTS & PURCHASES =================
router.post('/payments', requireAuth, (req: AuthRequest, res) => {
  const { courseId, amountGel, method, referenceNumber, screenshotUrl, cardLastFour } = req.body;
  if (!courseId || !amountGel || !method) {
    return res.status(400).json({ error: 'Missing payment parameters.' });
  }

  // If card payment (Stripe simulation), auto-approve immediately!
  const isAutoApprove = method === 'STRIPE_CARD';
  const newPay = db.createPayment({
    userId: req.user!.id,
    courseId,
    amountGel: Number(amountGel),
    method,
    status: isAutoApprove ? 'APPROVED' : 'PENDING',
    referenceNumber: referenceNumber || (isAutoApprove ? `STRIPE-${Math.floor(100000 + Math.random() * 900000)}` : undefined),
    screenshotUrl: screenshotUrl || undefined,
    cardLastFour: cardLastFour || (isAutoApprove ? '4242' : undefined),
    approvedAt: isAutoApprove ? new Date().toISOString() : undefined,
    approvedBy: isAutoApprove ? 'SYSTEM_STRIPE_WEBHOOK' : undefined
  });

  if (isAutoApprove) {
    const result = db.approvePayment(newPay.id, 'SYSTEM_STRIPE');
    return res.status(201).json({ payment: result?.payment || newPay, purchase: result?.purchase, autoApproved: true });
  }

  res.status(201).json({ payment: newPay, autoApproved: false });
});

router.get('/payments', requireAuth, requireAdmin, (req, res) => {
  const payments = db.getAllPayments();
  // enrich with user name
  const enriched = payments.map(p => {
    const user = db.findUserById(p.userId);
    const course = db.getCourseById(p.courseId);
    return {
      ...p,
      userName: user ? user.name : 'Unknown User',
      userEmail: user ? user.email : p.userId,
      courseTitle: course ? course.titleEn : p.courseId
    };
  });
  res.json(enriched);
});

router.post('/payments/approve/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const result = db.approvePayment(req.params.id, req.user!.id);
  if (!result) return res.status(404).json({ error: 'Payment not found' });
  res.json(result);
});

router.post('/payments/reject/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const result = db.rejectPayment(req.params.id);
  if (!result) return res.status(404).json({ error: 'Payment not found' });
  res.json(result);
});

// ================= TEACHER ASSIGNMENTS =================
router.get('/assignments', requireAuth, (req: AuthRequest, res) => {
  const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
  res.json(db.getAssignments(courseId));
});

router.post('/assignments', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const { courseId, lessonTitle, title, description, deadline } = req.body;
  if (!courseId || !lessonTitle || !title || !description) return res.status(400).json({ error: 'Course, lesson, title and description are required.' });
  if (!db.getCourseById(String(courseId))) return res.status(404).json({ error: 'Course not found.' });
  const assignment = db.createAssignment({ courseId: String(courseId), lessonTitle: String(lessonTitle).slice(0,160), title: String(title).slice(0,160), description: String(description).slice(0,5000), deadline: deadline ? String(deadline) : undefined, createdBy: req.user!.id });
  res.status(201).json(assignment);
});

// Gemini first-pass code review. The API key remains server-side.
router.post('/ai/code-review', requireAuth, async (req: AuthRequest, res) => {
  const { courseId, lessonTitle, code } = req.body;
  if (!courseId || !lessonTitle || typeof code !== 'string' || code.trim().length < 10) return res.status(400).json({ error: 'Course, lesson and a code sample (at least 10 characters) are required.' });
  if (code.length > 12000) return res.status(400).json({ error: 'Code sample must be 12,000 characters or fewer.' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'AI review is not configured yet. Add GEMINI_API_KEY to the server environment.' });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: `You are a supportive programming tutor. Review this student's code as a first-pass helper, not a grader. Give: 1) what is working, 2) likely bugs or risks, 3) specific improvements, 4) one learning question. Be constructive, do not claim to execute the code, and distinguish certainty from guesses. Keep the answer concise. Course: ${String(courseId).slice(0,100)}. Lesson: ${String(lessonTitle).slice(0,160)}.

CODE:
${code}`
    });
    res.json({ review: result.text || 'Gemini returned no review.' });
  } catch (error) {
    console.error('Gemini code review failed:', error);
    res.status(502).json({ error: 'Gemini could not review this code right now. Please try again.' });
  }
});

// ================= HOMEWORK =================
router.post('/homework', requireAuth, (req: AuthRequest, res) => {
  const { courseId, lessonTitle, submissionUrl, notes } = req.body;
  if (!courseId || !lessonTitle || !submissionUrl) {
    return res.status(400).json({ error: 'Course, lesson title, and submission URL required.' });
  }
  const hw = db.createHomework({
    userId: req.user!.id,
    courseId,
    lessonTitle,
    submissionUrl,
    notes
  });
  res.status(201).json(hw);
});

router.get('/homework', requireAuth, (req: AuthRequest, res) => {
  if (req.user!.role === 'ADMIN') {
    const all = db.get<any>('homework').map((h: any) => {
      const u = db.findUserById(h.userId);
      return { ...h, userName: u?.name || 'Student', userEmail: u?.email || '' };
    });
    return res.json(all);
  }
  res.json(db.getHomeworkForUser(req.user!.id));
});

router.put('/homework/:id/grade', requireAuth, requireAdmin, (req, res) => {
  const { grade, feedback } = req.body;
  const hws = db.get<any>('homework');
  const idx = hws.findIndex((h: any) => h.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Homework not found' });
  hws[idx].status = 'GRADED';
  hws[idx].grade = Number(grade);
  hws[idx].feedback = feedback || '';
  db.saveDatabase();
  res.json(hws[idx]);
});

// ================= MESSAGES (CONTACT FORM) =================
router.post('/messages', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const msg = db.createMessage({ name, email, subject: subject || 'General Inquiry', message });
  res.status(201).json(msg);
});

router.get('/messages', requireAuth, requireAdmin, (req, res) => {
  res.json(db.getAllMessages());
});

// ================= ANNOUNCEMENTS =================
router.get('/announcements', (req, res) => {
  const authHeader = req.headers.authorization;
  let role = 'ALL';
  if (authHeader) {
    // optional check
  }
  res.json(db.getAnnouncements(role));
});

router.post('/announcements', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const { titleEn, titleKa, contentEn, contentKa, targetRole } = req.body;
  if (!titleEn || !contentEn) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const ann = db.createAnnouncement({
    titleEn,
    titleKa: titleKa || titleEn,
    contentEn,
    contentKa: contentKa || contentEn,
    authorName: req.user!.name,
    targetRole: targetRole || 'ALL'
  });
  res.status(201).json(ann);
});

// ================= CERTIFICATES =================
router.get('/certificates/verify/:certificateNumber', (req, res) => {
  const verified = db.verifyCertificate(req.params.certificateNumber);
  if (!verified) {
    return res.status(404).json({ valid: false, error: 'Certificate not found or invalid serial number.' });
  }
  res.json(verified);
});

router.get('/certificates', requireAuth, (req: AuthRequest, res) => {
  if (req.user!.role === 'ADMIN') {
    const enriched = db.getAllCertificates().map(c => {
      const u = db.findUserById(c.userId);
      const course = db.getCourseById(c.courseId);
      return {
        ...c,
        userName: u?.name || 'Student',
        userEmail: u?.email || '',
        courseTitle: course?.titleEn || c.courseId
      };
    });
    return res.json(enriched);
  }
  res.json(db.getUserCertificates(req.user!.id));
});

router.post('/certificates', requireAuth, requireAdmin, (req, res) => {
  const { userId, courseId } = req.body;
  if (!userId || !courseId) {
    return res.status(400).json({ error: 'User ID and Course ID required.' });
  }
  const cert = db.createCertificate({ userId, courseId });
  res.status(201).json(cert);
});

// ================= COURSE PROGRESS & CLASSROOM =================
router.post('/purchases/:courseId/progress', requireAuth, (req: AuthRequest, res) => {
  const { completedLessonIds, totalLessons } = req.body;
  if (!Array.isArray(completedLessonIds)) {
    return res.status(400).json({ error: 'completedLessonIds must be an array.' });
  }
  const updated = db.updatePurchaseProgress(
    req.user!.id,
    req.params.courseId,
    completedLessonIds.map(String),
    typeof totalLessons === 'number' ? totalLessons : undefined
  );
  if (!updated) {
    return res.status(404).json({ error: 'Active enrollment not found for this course.' });
  }
  res.json(updated);
});

// ================= COMING SOON WAITLIST =================
router.post('/waitlist', (req, res) => {
  const { email, courseId } = req.body;
  if (!email || !courseId || !EMAIL_REGEX.test(String(email).trim())) {
    return res.status(400).json({ error: 'Valid email and courseId are required.' });
  }
  const result = db.addWaitlistEntry(String(email), String(courseId));
  res.status(result.alreadySubscribed ? 200 : 201).json(result);
});

router.get('/admin/waitlist', requireAuth, requireAdmin, (req, res) => {
  res.json(db.getAllWaitlist());
});

// ================= ADMIN STATS, USERS & BACKUPS =================
router.get('/admin/stats', requireAuth, requireAdmin, (req, res) => {
  res.json(db.getPlatformStats());
});

router.get('/admin/users', requireAuth, requireAdmin, (req, res) => {
  const users = db.get<any>('users').map((u: any) => {
    const { passwordHash: _, ...safe } = u;
    return safe;
  });
  res.json(users);
});

router.get('/admin/registered-students', requireAuth, requireAdmin, (req, res) => {
  res.json(db.getRegisteredStudentsDatabase());
});

router.post('/admin/backup', requireAuth, requireAdmin, (req, res) => {
  const backup = db.createBackup();
  res.status(201).json(backup);
});

router.get('/admin/backup/download', requireAuth, requireAdmin, (req, res) => {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    database: db.getRawDatabaseSnapshot(),
    registeredStudents: db.getRegisteredStudentsDatabase()
  };
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="solder_syntax_backup.json"');
  res.send(JSON.stringify(snapshot, null, 2));
});

export default router;
