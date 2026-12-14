import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, BarChart3, BookOpen, CreditCard, Users, Mail, Bell, CheckCircle2, XCircle, Plus, Trash2, Award, ExternalLink, RefreshCw, FolderGit2, Clock, Download, HardDrive } from 'lucide-react';
import { motion } from 'motion/react';
import { Payment, Course, Message, Announcement, User, RegisteredStudentsDatabase, Homework, WaitlistEntry } from '../types';

export const AdminPanel: React.FC = () => {
  const { user, token, courses, fetchCourses, t, lang, showToast, theme } = useApp();
  const [activeTab, setActiveTab] = useState<'STATS' | 'COURSES' | 'PAYMENTS' | 'STUDENTS' | 'HOMEWORK' | 'WAITLIST' | 'MESSAGES' | 'ANNOUNCEMENTS' | 'ASSIGNMENTS'>('STATS');

  const [stats, setStats] = useState<any>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [registeredStudentsDb, setRegisteredStudentsDb] = useState<RegisteredStudentsDatabase | null>(null);
  const [studentViewMode, setStudentViewMode] = useState<'ALL' | 'COURSE_ONLY' | 'WEBSITE_ONLY' | 'BY_COURSE'>('ALL');
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [assignmentCourse, setAssignmentCourse] = useState('');
  const [assignmentLesson, setAssignmentLesson] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentDescription, setAssignmentDescription] = useState('');
  const [assignmentDeadline, setAssignmentDeadline] = useState('');
  const [gradeInputs, setGradeInputs] = useState<Record<string, { grade: string; feedback: string }>>({});
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // New Course Form state
  const [showNewCourseModal, setShowNewCourseModal] = useState(false);
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleKa, setNewTitleKa] = useState('');
  const [newDescEn, setNewDescEn] = useState('');
  const [newDescKa, setNewDescKa] = useState('');
  const [newPrice, setNewPrice] = useState('100');
  const [newStatus, setNewStatus] = useState<'AVAILABLE' | 'COMING_SOON'>('AVAILABLE');

  // New Announcement Form state
  const [annTitleEn, setAnnTitleEn] = useState('');
  const [annTitleKa, setAnnTitleKa] = useState('');
  const [annContentEn, setAnnContentEn] = useState('');
  const [annContentKa, setAnnContentKa] = useState('');

  const isDark = theme === 'dark';

  const loadAdminData = async () => {
    if (!token || user?.role !== 'ADMIN') return;
    try {
      const [statsRes, payRes, stuRes, regDbRes, hwRes, wlRes, msgRes, annRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/payments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/registered-students', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/homework', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/waitlist', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/messages', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/announcements', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (payRes.ok) setPayments(await payRes.json());
      if (stuRes.ok) setStudents(await stuRes.json());
      if (regDbRes.ok) setRegisteredStudentsDb(await regDbRes.json());
      if (hwRes.ok) setHomeworks(await hwRes.json());
      if (wlRes.ok) setWaitlist(await wlRes.json());
      if (msgRes.ok) setMessages(await msgRes.json());
      if (annRes.ok) setAnnouncements(await annRes.json());
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [token, activeTab]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-4">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-sm text-gray-400">Admin privileges required to view the Solder & Syntax Platform OS.</p>
      </div>
    );
  }

  const handleApprovePayment = async (payId: string) => {
    try {
      const res = await fetch(`/api/payments/approve/${payId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Payment verified & course access unlocked for student! 🎉', 'success');
        loadAdminData();
      } else {
        showToast('Failed to approve payment', 'error');
      }
    } catch (err) {
      showToast('Network error during approval', 'error');
    }
  };

  const handleRejectPayment = async (payId: string) => {
    try {
      const res = await fetch(`/api/payments/reject/${payId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Payment rejected.', 'info');
        loadAdminData();
      }
    } catch (err) {
      showToast('Error rejecting payment', 'error');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Course deleted successfully.', 'info');
        fetchCourses();
      }
    } catch (err) {
      showToast('Error deleting course', 'error');
    }
  };

  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          titleEn: newTitleEn,
          titleKa: newTitleKa || newTitleEn,
          descriptionEn: newDescEn,
          descriptionKa: newDescKa || newDescEn,
          priceGel: Number(newPrice),
          status: newStatus,
          durationEn: '2 Months',
          durationKa: '2 თვე',
          lessonsCount: 20,
          projectsCount: 10,
          category: 'New Course',
          instructorName: user.name,
          instructorRoleEn: 'Lead Instructor',
          instructorRoleKa: 'მთავარი ლექტორი',
          curriculum: []
        })
      });
      if (res.ok) {
        showToast('Course created successfully! 🚀', 'success');
        setShowNewCourseModal(false);
        setNewTitleEn('');
        setNewDescEn('');
        fetchCourses();
      }
    } catch (err) {
      showToast('Error creating course', 'error');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          titleEn: annTitleEn,
          titleKa: annTitleKa || annTitleEn,
          contentEn: annContentEn,
          contentKa: annContentKa || annContentEn,
          targetRole: 'ALL'
        })
      });
      if (res.ok) {
        showToast('Announcement published broadcast! 📢', 'success');
        setAnnTitleEn('');
        setAnnTitleKa('');
        setAnnContentEn('');
        setAnnContentKa('');
        loadAdminData();
      }
    } catch (err) {
      showToast('Error posting announcement', 'error');
    }
  };

  return (
    <section className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Header Card */}
        <div className={`p-6 sm:p-8 rounded-3xl border mb-8 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 ${
          isDark
            ? 'bg-gradient-to-tr from-[#14121d] via-[#1a1829] to-[#20182c] border-amber-500/40 text-white'
            : 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white'
        }`}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/20 flex items-center justify-center text-amber-400 font-extrabold shadow-lg shrink-0">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-widest mb-1">
                <span>ROOT ADMINISTRATOR</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t('adminTitle')}
              </h1>
              <p className="text-xs text-amber-200/80 mt-0.5">
                Manage courses, verify bank payments, audit student enrollments, and broadcast updates.
              </p>
            </div>
          </div>

          <button
            onClick={() => { showToast('Refreshing live platform stats...', 'info'); loadAdminData(); }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold flex items-center gap-2 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Live Data</span>
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-white/10">
          {[
            { id: 'STATS', label: t('adminTabStats'), icon: BarChart3 },
            { id: 'PAYMENTS', label: `${t('adminTabPayments')} (${stats?.pendingPayments || 0})`, icon: CreditCard },
            { id: 'COURSES', label: t('adminTabCourses'), icon: BookOpen },
            { id: 'STUDENTS', label: t('adminTabStudents'), icon: Users },
            { id: 'ASSIGNMENTS', label: 'Create Homework', icon: Plus },
            { id: 'HOMEWORK', label: `Homework (${homeworks.filter(h => h.status === 'SUBMITTED').length})`, icon: FolderGit2 },
            { id: 'WAITLIST', label: `Waitlist (${waitlist.length})`, icon: Clock },
            { id: 'MESSAGES', label: `${t('adminTabMessages')} (${messages.length})`, icon: Mail },
            { id: 'ANNOUNCEMENTS', label: t('adminTabAnnouncements'), icon: Bell },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 to-[#ff8c1a] text-white shadow-lg shadow-[#ff8c1a]/25'
                  : isDark ? 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Platform Stats */}
        {activeTab === 'STATS' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className={`p-6 rounded-3xl border shadow-lg ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                <span className="text-xs font-bold text-gray-400 block uppercase mb-2">{t('statTotalRevenue')}</span>
                <div className="text-3xl font-extrabold font-mono text-[#ff8c1a]">{stats.totalRevenueGel} GEL</div>
                <span className="text-[11px] text-emerald-400 font-semibold block mt-1">↑ Verified active income</span>
              </div>

              <div className={`p-6 rounded-3xl border shadow-lg ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                <span className="text-xs font-bold text-gray-400 block uppercase mb-2">{t('statTotalEnrollments')}</span>
                <div className="text-3xl font-extrabold font-mono text-emerald-400">{stats.totalPurchases}</div>
                <span className="text-[11px] text-gray-400 block mt-1">Active student enrollments</span>
              </div>

              <div className={`p-6 rounded-3xl border shadow-lg ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                <span className="text-xs font-bold text-gray-400 block uppercase mb-2">{t('statPendingApprovals')}</span>
                <div className="text-3xl font-extrabold font-mono text-amber-400">{stats.pendingPayments}</div>
                <span className="text-[11px] text-amber-500 font-semibold block mt-1">Requires bank verification</span>
              </div>

              <div className={`p-6 rounded-3xl border shadow-lg ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                <span className="text-xs font-bold text-gray-400 block uppercase mb-2">Total Students</span>
                <div className="text-3xl font-extrabold font-mono text-sky-400">{stats.totalStudents}</div>
                <span className="text-[11px] text-gray-400 block mt-1">Registered accounts</span>
              </div>
            </div>

            {/* Database Backup & Snapshot Controls */}
            <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'
            }`}>
              <div>
                <h4 className="font-bold text-base flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[#ff8c1a]" />
                  <span>Database Backups & Export</span>
                </h4>
                <p className="text-xs text-gray-400 mt-1">
                  Create a timestamped server snapshot in <code>backups/</code> or download the full JSON database + registered students registry.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  onClick={async () => {
                    const res = await fetch('/api/admin/backup', {
                      method: 'POST',
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    if (res.ok) {
                      const b = await res.json();
                      showToast(`Backup saved: ${b.fileName}`, 'success');
                    } else {
                      showToast('Failed to create backup', 'error');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#ff8c1a] hover:bg-[#e67a0d] text-black font-bold text-xs flex items-center gap-2"
                >
                  <HardDrive className="w-4 h-4" />
                  <span>Save Backup Now</span>
                </button>
                <button
                  onClick={async () => {
                    const res = await fetch('/api/admin/backup/download', {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    if (!res.ok) {
                      showToast('Failed to export backup', 'error');
                      return;
                    }
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'solder_syntax_backup.json';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className={`px-4 py-2.5 rounded-xl border font-bold text-xs flex items-center gap-2 ${
                    isDark ? 'border-white/15 hover:bg-white/10 text-white' : 'border-slate-300 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download JSON</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Approve Payments (Bank Transfers) */}
        {activeTab === 'PAYMENTS' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold">Transaction Verification & Approvals ({payments.length})</h3>
            {payments.length === 0 ? (
              <div className="p-8 rounded-2xl border text-center text-gray-400 bg-white/5">No payment transactions recorded.</div>
            ) : (
              <div className="space-y-4">
                {payments.map(pay => (
                  <div
                    key={pay.id}
                    className={`p-6 rounded-3xl border shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
                      isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          pay.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                          pay.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                        }`}>
                          {pay.status}
                        </span>
                        <span className="font-mono text-xs text-gray-400">ID: {pay.id}</span>
                        <span className="font-mono text-xs text-[#ff8c1a] font-bold">{pay.amountGel} GEL</span>
                      </div>

                      <div className="text-sm">
                        <span className="font-bold text-white">{pay.userName}</span> (<span className="text-gray-400">{pay.userEmail}</span>)
                        <br />
                        Course: <span className="text-amber-400 font-bold">{pay.courseTitle}</span>
                      </div>

                      <div className="text-xs text-gray-400 flex flex-wrap items-center gap-4">
                        <span>Method: <strong className="text-white">{pay.method}</strong></span>
                        {pay.referenceNumber && <span>Ref: <strong className="font-mono text-sky-400">{pay.referenceNumber}</strong></span>}
                        <span>Date: {new Date(pay.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                      {pay.screenshotUrl && (
                        <a
                          href={pay.screenshotUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2.5 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 font-bold text-xs flex items-center gap-1.5 hover:bg-sky-500/30 transition-all w-full sm:w-auto justify-center"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Bank Receipt</span>
                        </a>
                      )}

                      {pay.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleApprovePayment(pay.id)}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all w-full sm:w-auto"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{t('btnApprovePayment')}</span>
                          </button>
                          <button
                            onClick={() => handleRejectPayment(pay.id)}
                            className="px-4 py-2.5 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Manage Courses */}
        {activeTab === 'COURSES' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Course Management ({courses.length})</h3>
              <button
                onClick={() => setShowNewCourseModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-xs shadow-lg shadow-[#ff8c1a]/25 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Course</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map(course => (
                <div
                  key={course.id}
                  className={`p-6 rounded-3xl border shadow-lg flex flex-col justify-between ${
                    isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        course.status === 'AVAILABLE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {course.status}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#ff8c1a]">{course.priceGel} GEL/mo</span>
                    </div>
                    <h4 className="text-xl font-bold">{course.titleEn}</h4>
                    <p className="text-xs text-gray-400 line-clamp-2">{course.descriptionEn}</p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-end gap-3">
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all"
                      title="Delete Course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* New Course Modal */}
            {showNewCourseModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <form
                  onSubmit={handleCreateCourseSubmit}
                  className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl space-y-4 ${
                    isDark ? 'bg-[#12141d] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <h3 className="text-xl font-bold mb-4">Create New Course</h3>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Course Title (English)</label>
                    <input
                      type="text"
                      required
                      value={newTitleEn}
                      onChange={e => setNewTitleEn(e.target.value)}
                      placeholder="e.g. Modern React & Next.js"
                      className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Course Title (Georgian)</label>
                    <input
                      type="text"
                      value={newTitleKa}
                      onChange={e => setNewTitleKa(e.target.value)}
                      placeholder="e.g. React & Next.js არქიტექტურა"
                      className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Description (English)</label>
                    <textarea
                      rows={3}
                      required
                      value={newDescEn}
                      onChange={e => setNewDescEn(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Price (GEL)</label>
                      <input
                        type="number"
                        required
                        value={newPrice}
                        onChange={e => setNewPrice(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Status</label>
                      <select
                        value={newStatus}
                        onChange={e => setNewStatus(e.target.value as any)}
                        className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                      >
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="COMING_SOON">COMING SOON</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowNewCourseModal(false)}
                      className="px-4 py-2 rounded-xl border border-white/20 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#ff8c1a] text-white font-bold text-xs shadow-md"
                    >
                      Create Course
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Students */}
        {activeTab === 'STUDENTS' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">
                  Registered Students Database ({registeredStudentsDb?.summary.totalWebsiteRegisteredStudents ?? students.length})
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Tracks website registrations, course enrollments, and who registered on which course.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'ALL', label: 'All Website Students' },
                  { id: 'COURSE_ONLY', label: 'Course Registered' },
                  { id: 'WEBSITE_ONLY', label: 'Website Only' },
                  { id: 'BY_COURSE', label: 'By Course' }
                ].map(mode => (
                  <button
                    key={mode.id}
                    onClick={() => setStudentViewMode(mode.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      studentViewMode === mode.id
                        ? 'bg-[#ff8c1a] text-white shadow-md shadow-[#ff8c1a]/25'
                        : isDark ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {registeredStudentsDb && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <span className="text-[11px] font-bold text-gray-400 uppercase block">Website Registered</span>
                  <span className="text-2xl font-extrabold font-mono text-sky-400">
                    {registeredStudentsDb.summary.totalWebsiteRegisteredStudents}
                  </span>
                </div>
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <span className="text-[11px] font-bold text-gray-400 uppercase block">Course Registered</span>
                  <span className="text-2xl font-extrabold font-mono text-[#ff8c1a]">
                    {registeredStudentsDb.summary.totalCourseRegisteredStudents}
                  </span>
                </div>
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <span className="text-[11px] font-bold text-gray-400 uppercase block">Active Enrollments</span>
                  <span className="text-2xl font-extrabold font-mono text-emerald-400">
                    {registeredStudentsDb.summary.totalActiveCourseEnrollments}
                  </span>
                </div>
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <span className="text-[11px] font-bold text-gray-400 uppercase block">Pending Course Regs</span>
                  <span className="text-2xl font-extrabold font-mono text-amber-400">
                    {registeredStudentsDb.summary.totalPendingCourseRegistrations}
                  </span>
                </div>
              </div>
            )}

            {studentViewMode === 'BY_COURSE' && registeredStudentsDb ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {registeredStudentsDb.whoRegisteredOnWhichCourse.map(courseGroup => (
                  <div
                    key={courseGroup.courseId}
                    className={`p-6 rounded-3xl border shadow-lg space-y-4 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-base">
                          {lang === 'ka' ? courseGroup.courseTitleKa : courseGroup.courseTitle}
                        </h4>
                        <span className="text-xs text-gray-400 font-mono">
                          {courseGroup.totalRegistered} registered ({courseGroup.activeCount} active, {courseGroup.pendingCount} pending)
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#ff8c1a]/15 text-[#ff8c1a] font-mono text-xs font-bold">
                        {courseGroup.totalRegistered}
                      </span>
                    </div>

                    {courseGroup.students.length === 0 ? (
                      <div className="text-xs text-gray-400 py-3 border-t border-white/10">
                        No students registered on this course yet.
                      </div>
                    ) : (
                      <div className="space-y-2 border-t border-white/10 pt-3">
                        {courseGroup.students.map(entry => (
                          <div
                            key={`${courseGroup.courseId}-${entry.studentId}`}
                            className={`p-3 rounded-xl flex items-center justify-between gap-3 ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-sm truncate">{entry.studentName}</div>
                              <div className="text-xs text-gray-400 font-mono truncate">{entry.studentEmail}</div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                entry.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' :
                                entry.status === 'PENDING' ? 'bg-amber-500/20 text-amber-400' :
                                'bg-rose-500/20 text-rose-400'
                              }`}>
                                {entry.status}
                              </span>
                              <div className="text-[10px] text-gray-400 font-mono mt-1">
                                {new Date(entry.registeredOnCourseAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className={`w-full text-left text-sm rounded-2xl overflow-hidden border ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                  <thead className={isDark ? 'bg-white/5 text-gray-400 font-mono text-xs' : 'bg-slate-100 text-slate-700 font-mono text-xs'}>
                    <tr>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Registered Courses</th>
                      <th className="p-4">Website Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {(registeredStudentsDb
                      ? registeredStudentsDb.websiteRegisteredStudents.filter(stu => {
                          if (studentViewMode === 'COURSE_ONLY') return stu.isCourseRegistered;
                          if (studentViewMode === 'WEBSITE_ONLY') return !stu.isCourseRegistered;
                          return true;
                        })
                      : students.filter(u => u.role === 'STUDENT').map(u => ({
                          userId: u.id,
                          name: u.name,
                          email: u.email,
                          phone: u.phone || '',
                          registeredOnWebsiteAt: u.createdAt,
                          isCourseRegistered: false,
                          coursesCount: 0,
                          courses: []
                        }))
                    ).map(stu => (
                      <tr key={stu.userId} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                        <td className="p-4 font-bold">{stu.name}</td>
                        <td className="p-4 font-mono text-xs">{stu.email}</td>
                        <td className="p-4 text-xs font-mono">{stu.phone || 'N/A'}</td>
                        <td className="p-4">
                          {stu.courses.length === 0 ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-500/20 text-gray-400">
                              Website Only (No Course)
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {stu.courses.map(c => (
                                <span
                                  key={`${stu.userId}-${c.courseId}`}
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                                    c.registrationStatus === 'ACTIVE'
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : c.registrationStatus === 'PENDING'
                                        ? 'bg-amber-500/20 text-amber-400'
                                        : 'bg-rose-500/20 text-rose-400'
                                  }`}
                                >
                                  <span>{lang === 'ka' ? c.courseTitleKa : c.courseTitle} ({c.registrationStatus})</span>
                                  {c.registrationStatus === 'ACTIVE' && (
                                    <button
                                      type="button"
                                      title="Issue Certificate"
                                      onClick={async () => {
                                        const res = await fetch('/api/certificates', {
                                          method: 'POST',
                                          headers: {
                                            'Content-Type': 'application/json',
                                            Authorization: `Bearer ${token}`
                                          },
                                          body: JSON.stringify({ userId: stu.userId, courseId: c.courseId })
                                        });
                                        if (res.ok) {
                                          const cert = await res.json();
                                          showToast(`Certificate issued: ${cert.certificateNumber}`, 'success');
                                          loadAdminData();
                                        } else {
                                          showToast('Could not issue certificate', 'error');
                                        }
                                      }}
                                      className="ml-1 px-1.5 py-0.5 rounded bg-[#ff8c1a]/25 text-[#ff8c1a] hover:bg-[#ff8c1a] hover:text-black transition-colors"
                                    >
                                      + Cert
                                    </button>
                                  )}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-xs text-gray-400 font-mono">
                          {new Date(stu.registeredOnWebsiteAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ASSIGNMENTS' && (
          <div className={`max-w-3xl p-6 rounded-3xl border space-y-5 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
            <div><h3 className="text-xl font-bold">Create lesson homework</h3><p className="text-sm text-gray-400 mt-1">Publish a real assignment for students. It will appear in the student homework area.</p></div>
            <form className="space-y-4" onSubmit={async e => {
              e.preventDefault();
              try {
                const response = await fetch('/api/assignments', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ courseId: assignmentCourse, lessonTitle: assignmentLesson, title: assignmentTitle, description: assignmentDescription, deadline: assignmentDeadline || undefined }) });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Could not publish homework');
                showToast('Homework published for students.', 'success'); setAssignmentTitle(''); setAssignmentDescription(''); setAssignmentDeadline('');
              } catch (error) { showToast(error instanceof Error ? error.message : 'Could not publish homework', 'error'); }
            }}>
              <label className="block text-xs font-semibold">Course<select required value={assignmentCourse} onChange={e => setAssignmentCourse(e.target.value)} className={`mt-1 w-full p-3 rounded-xl border ${isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`}><option value="">Select a course</option>{courses.map(c => <option key={c.id} value={c.id}>{c.titleEn}</option>)}</select></label>
              <label className="block text-xs font-semibold">Lesson / module<input required value={assignmentLesson} onChange={e => setAssignmentLesson(e.target.value)} placeholder="e.g. Loops and functions" className={`mt-1 w-full p-3 rounded-xl border ${isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} /></label>
              <label className="block text-xs font-semibold">Assignment title<input required value={assignmentTitle} onChange={e => setAssignmentTitle(e.target.value)} placeholder="Build a command-line calculator" className={`mt-1 w-full p-3 rounded-xl border ${isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} /></label>
              <label className="block text-xs font-semibold">Instructions<textarea required rows={5} value={assignmentDescription} onChange={e => setAssignmentDescription(e.target.value)} placeholder="Describe the task, requirements and what students should submit..." className={`mt-1 w-full p-3 rounded-xl border ${isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} /></label>
              <label className="block text-xs font-semibold">Deadline (optional)<input type="date" value={assignmentDeadline} onChange={e => setAssignmentDeadline(e.target.value)} className={`mt-1 w-full p-3 rounded-xl border ${isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} /></label>
              <button type="submit" className="px-5 py-3 rounded-xl bg-[#ff8c1a] text-black font-bold text-sm">Publish homework</button>
            </form>
          </div>
        )}

        {/* Tab 4.5: Homework Grading */}
        {activeTab === 'HOMEWORK' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-xl font-bold">Student Homework Submissions ({homeworks.length})</h3>
            {homeworks.length === 0 ? (
              <div className="p-8 rounded-2xl border text-center text-gray-400 bg-white/5">No homework submitted yet.</div>
            ) : (
              homeworks.map(hw => {
                const draft = gradeInputs[hw.id] || {
                  grade: hw.grade !== undefined ? String(hw.grade) : '95',
                  feedback: hw.feedback || ''
                };
                return (
                  <div key={hw.id} className={`p-6 rounded-3xl border shadow-md space-y-4 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-base text-[#ff8c1a]">{hw.lessonTitle}</span>
                        <div className="text-xs text-gray-400 font-mono">
                          {hw.userName} ({hw.userEmail}) • {new Date(hw.submittedAt).toLocaleString()}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        hw.status === 'GRADED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {hw.status === 'GRADED' ? `GRADED: ${hw.grade}/100` : hw.status}
                      </span>
                    </div>

                    <a
                      href={hw.submissionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline font-mono"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{hw.submissionUrl}</span>
                    </a>

                    {hw.notes && <p className="text-xs text-gray-300 bg-black/20 p-3 rounded-xl border border-white/5">{hw.notes}</p>}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-white/10">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={draft.grade}
                        onChange={e => setGradeInputs(prev => ({ ...prev, [hw.id]: { ...draft, grade: e.target.value } }))}
                        placeholder="Score (0-100)"
                        className="sm:col-span-3 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs font-mono text-white"
                      />
                      <input
                        type="text"
                        value={draft.feedback}
                        onChange={e => setGradeInputs(prev => ({ ...prev, [hw.id]: { ...draft, feedback: e.target.value } }))}
                        placeholder="Mentor feedback..."
                        className="sm:col-span-6 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
                      />
                      <button
                        onClick={async () => {
                          const res = await fetch(`/api/homework/${hw.id}/grade`, {
                            method: 'PUT',
                            headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${token}`
                            },
                            body: JSON.stringify({ grade: Number(draft.grade), feedback: draft.feedback })
                          });
                          if (res.ok) {
                            showToast('Homework graded!', 'success');
                            loadAdminData();
                          } else {
                            showToast('Failed to grade homework', 'error');
                          }
                        }}
                        className="sm:col-span-3 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                      >
                        Save Grade
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 4.6: Coming Soon Waitlist */}
        {activeTab === 'WAITLIST' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold">Coming Soon Waitlist ({waitlist.length})</h3>
            {waitlist.length === 0 ? (
              <div className="p-8 rounded-2xl border text-center text-gray-400 bg-white/5">No waitlist signups yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className={`w-full text-left text-sm rounded-2xl overflow-hidden border ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                  <thead className={isDark ? 'bg-white/5 text-gray-400 font-mono text-xs' : 'bg-slate-100 text-slate-700 font-mono text-xs'}>
                    <tr>
                      <th className="p-4">Email</th>
                      <th className="p-4">Course</th>
                      <th className="p-4">Signed Up</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {waitlist.map(entry => (
                      <tr key={entry.id} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                        <td className="p-4 font-mono text-xs font-bold">{entry.email}</td>
                        <td className="p-4 text-xs text-[#ff8c1a] font-bold">{entry.courseTitle}</td>
                        <td className="p-4 text-xs text-gray-400 font-mono">{new Date(entry.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Messages */}
        {activeTab === 'MESSAGES' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-xl font-bold">Contact Inbox ({messages.length})</h3>
            {messages.length === 0 ? (
              <div className="p-8 rounded-2xl border text-center text-gray-400 bg-white/5">No messages received.</div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`p-6 rounded-3xl border shadow-md space-y-2 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                    <span className="font-bold text-white text-sm">{msg.name} ({msg.email})</span>
                    <span>{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                  <h4 className="font-bold text-base text-[#ff8c1a]">{msg.subject}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed pt-1 bg-black/20 p-3 rounded-xl border border-white/5">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 6: Announcements */}
        {activeTab === 'ANNOUNCEMENTS' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleCreateAnnouncement} className={`lg:col-span-5 p-6 rounded-3xl border shadow-xl space-y-4 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
              <h3 className="text-lg font-bold">Broadcast New Announcement</h3>
              <div>
                <label className="block text-xs font-semibold mb-1">Title (English)</label>
                <input
                  type="text"
                  required
                  value={annTitleEn}
                  onChange={e => setAnnTitleEn(e.target.value)}
                  placeholder="e.g. 🚀 Summer Batch Registration Open"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Title (Georgian)</label>
                <input
                  type="text"
                  value={annTitleKa}
                  onChange={e => setAnnTitleKa(e.target.value)}
                  placeholder="e.g. 🚀 ზაფხულის ნაკადზე რეგისტრაცია დაიწყო"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Content (English)</label>
                <textarea
                  rows={4}
                  required
                  value={annContentEn}
                  onChange={e => setAnnContentEn(e.target.value)}
                  placeholder="Write your announcement..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Content (Georgian)</label>
                <textarea
                  rows={4}
                  value={annContentKa}
                  onChange={e => setAnnContentKa(e.target.value)}
                  placeholder="ტექსტი ქართულად..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 text-white font-bold text-xs shadow-md"
              >
                Publish Broadcast 📢
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-bold">Past Broadcasts ({announcements.length})</h3>
              {announcements.map(ann => (
                <div key={ann.id} className={`p-5 rounded-2xl border space-y-2 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                  <div className="flex justify-between text-xs font-mono text-gray-400">
                    <span className="text-[#ff8c1a] font-bold">{ann.authorName}</span>
                    <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold text-sm">{ann.titleEn}</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">{ann.contentEn}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
