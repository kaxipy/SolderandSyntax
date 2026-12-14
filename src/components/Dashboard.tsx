import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, BookOpen, Award, FolderGit2, Bell, CheckCircle, Clock, ExternalLink, Send, ShieldCheck, User, Mail, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { Course, Purchase, Certificate } from '../types';
import { ClassroomModal } from './ClassroomModal';
import { CertificateModal } from './CertificateModal';

export const Dashboard: React.FC = () => {
  const { user, token, userPurchases, userCertificates, userHomework, courses, t, lang, refreshUserData, showToast, theme } = useApp();
  const [activeTab, setActiveTab] = useState<'COURSES' | 'HOMEWORK' | 'CERTS' | 'ANNOUNCEMENTS'>('COURSES');
  const [classroomSession, setClassroomSession] = useState<{ course: Course; purchase: Purchase } | null>(null);
  const [activeCertModal, setActiveCertModal] = useState<Certificate | null>(null);
  const [verifyOpen, setVerifyOpen] = useState(false);
  
  // Homework submission form
  const [hwCourseId, setHwCourseId] = useState('crs_python_001');
  const [hwLesson, setHwLesson] = useState('Module 1: Syntax & Variables Practice');
  const [hwUrl, setHwUrl] = useState('');
  const [hwNotes, setHwNotes] = useState('');
  const [codeSample, setCodeSample] = useState('');
  const [aiReview, setAiReview] = useState('');
  const [reviewingCode, setReviewingCode] = useState(false);
  const [teacherAssignments, setTeacherAssignments] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loadedAnn, setLoadedAnn] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (!token) return;
    fetch('/api/assignments', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(data => setTeacherAssignments(Array.isArray(data) ? data : []))
      .catch(() => setTeacherAssignments([]));
  }, [token]);

  const requestAiReview = async () => {
    if (!codeSample.trim()) { showToast('Paste your code sample first.', 'error'); return; }
    setReviewingCode(true); setAiReview('');
    try {
      const response = await fetch('/api/ai/code-review', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ courseId: hwCourseId, lessonTitle: hwLesson, code: codeSample }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI review failed');
      setAiReview(data.review);
    } catch (error) { showToast(error instanceof Error ? error.message : 'AI review failed', 'error'); }
    finally { setReviewingCode(false); }
  };

  if (!user) {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-4">
        <ShieldCheck className="w-16 h-16 text-[#ff8c1a] mx-auto mb-4 animate-bounce" />
        <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
        <p className="text-sm text-gray-400 mb-6">Please login to your student account to access the dashboard and course materials.</p>
      </div>
    );
  }

  const loadAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements');
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data);
        setLoadedAnn(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (activeTab === 'ANNOUNCEMENTS' && !loadedAnn) {
    loadAnnouncements();
  }

  const handleHwSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwUrl || !hwUrl.startsWith('http')) {
      showToast('Please enter a valid GitHub or Repl.it URL starting with http:// or https://', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/homework', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: hwCourseId,
          lessonTitle: hwLesson,
          submissionUrl: hwUrl,
          notes: hwNotes
        })
      });
      const data = await res.json();
      setSubmitting(false);
      if (res.ok) {
        showToast('Homework submitted for review! 🚀', 'success');
        setHwUrl('');
        setHwNotes('');
        await refreshUserData();
      } else {
        showToast(data.error || 'Submission failed', 'error');
      }
    } catch (err) {
      setSubmitting(false);
      showToast('Network error submitting homework.', 'error');
    }
  };

  return (
    <section className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Profile Header Card */}
        <div className={`p-6 sm:p-8 rounded-3xl border mb-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
          isDark ? 'bg-gradient-to-tr from-[#12141d] to-[#181b26] border-white/10 text-white' : 'bg-gradient-to-tr from-white to-orange-50/40 border-slate-200 text-slate-900'
        }`}>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#ff8c1a] to-amber-500 flex items-center justify-center font-extrabold text-2xl sm:text-3xl text-white shadow-lg shadow-[#ff8c1a]/25 shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                user.name.charAt(0)
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ff8c1a]/20 text-[#ff8c1a] font-mono text-xs font-bold mb-1">
                <span>STUDENT PORTAL OS</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{user.email}</span>
                </span>
                {user.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{user.phone}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className={`px-4 py-3 rounded-2xl border text-center flex-1 md:flex-none ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">Enrolled Courses</span>
              <span className="text-xl font-bold font-mono text-[#ff8c1a]">{userPurchases.length}</span>
            </div>
            <div className={`px-4 py-3 rounded-2xl border text-center flex-1 md:flex-none ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">Certificates</span>
              <span className="text-xl font-bold font-mono text-emerald-400">{userCertificates.length}</span>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-white/10">
          {[
            { id: 'COURSES', label: t('myCourses'), icon: BookOpen },
            { id: 'HOMEWORK', label: 'Homework & Code Submissions', icon: FolderGit2 },
            { id: 'CERTS', label: t('myCertificates'), icon: Award },
            { id: 'ANNOUNCEMENTS', label: t('announcementsTitle'), icon: Bell },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#ff8c1a] text-white shadow-md shadow-[#ff8c1a]/20'
                  : isDark ? 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Purchased Courses & Progress */}
        {activeTab === 'COURSES' && (
          <div className="space-y-6">
            {userPurchases.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-4 ${
                isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto" />
                <h3 className="text-xl font-bold">{t('noCoursesYet')}</h3>
                <button
                  onClick={() => window.location.hash = '#courses'}
                  className="px-6 py-3 rounded-xl bg-[#ff8c1a] text-white font-bold text-xs"
                >
                  Explore Course Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userPurchases.map(pur => {
                  const course = courses.find(c => c.id === pur.courseId);
                  if (!course) return null;
                  const courseTitle = lang === 'ka' ? course.titleKa : course.titleEn;

                  return (
                    <div
                      key={pur.id}
                      className={`p-6 rounded-3xl border shadow-lg space-y-5 flex flex-col justify-between ${
                        isDark ? 'bg-[#12141d] border-[#ff8c1a]/40' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>ACTIVE ENROLLMENT</span>
                          </span>
                          <span className="text-xs font-mono text-gray-400">
                            Enrolled: {new Date(pur.enrolledAt).toLocaleDateString()}
                          </span>
                        </div>

                        <h3 className="text-2xl font-bold tracking-tight">{courseTitle}</h3>

                        {/* Progress Bar */}
                        <div className="space-y-1.5 pt-2">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span>{t('progressLabel')}</span>
                            <span className="font-mono text-[#ff8c1a]">{pur.progressPercentage}%</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden border border-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pur.progressPercentage}%` }}
                              className="h-full bg-gradient-to-r from-amber-500 to-[#ff8c1a]"
                            />
                          </div>
                          <div className="text-[11px] text-gray-400">
                            {pur.completedLessons} of {course.lessonsCount} lectures completed
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                        <button
                          onClick={() => setClassroomSession({ course, purchase: pur })}
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 text-white font-bold text-xs shadow-md shadow-[#ff8c1a]/20 flex items-center justify-center gap-2"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Open Classroom & Lectures</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Homework Submission & Past Submissions */}
        {activeTab === 'HOMEWORK' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Submit form */}
            <div className={`lg:col-span-5 p-6 rounded-3xl border shadow-lg space-y-4 ${
              isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'
            }`}>
              <h3 className="text-lg font-bold flex items-center gap-2 text-[#ff8c1a]">
                <Send className="w-5 h-5" />
                <span>{t('submitHomeworkBtn')}</span>
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Paste your public GitHub repo or Repl.it project link. Every submission is reviewed directly with detailed feedback!
              </p>

              <form onSubmit={handleHwSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-300">Select Course</label>
                  <select
                    value={hwCourseId}
                    onChange={e => setHwCourseId(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/50 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>
                        {lang === 'ka' ? c.titleKa : c.titleEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-300">Lesson / Module Title</label>
                  <input
                    type="text"
                    required
                    value={hwLesson}
                    onChange={e => setHwLesson(e.target.value)}
                    placeholder="e.g. Module 1: Loops & Functions Script"
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/50 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-300">{t('homeworkUrlLabel')}</label>
                  <input
                    type="url"
                    required
                    value={hwUrl}
                    onChange={e => setHwUrl(e.target.value)}
                    placeholder="https://github.com/yourusername/python-task-1"
                    className={`w-full px-3 py-2.5 rounded-xl text-sm font-mono border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/50 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-300">Code sample for Gemini AI review (optional)</label>
                  <textarea rows={6} value={codeSample} onChange={e => setCodeSample(e.target.value)} placeholder="Paste the code you want Gemini to review..." className={`w-full px-3 py-2 rounded-xl text-xs font-mono border ${isDark ? 'bg-black/50 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`} />
                  <button type="button" onClick={requestAiReview} disabled={reviewingCode || !codeSample.trim()} className="mt-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs disabled:opacity-50">{reviewingCode ? 'Reviewing with Gemini...' : 'Get Gemini first-pass code review'}</button>
                  {aiReview && <div className="mt-3 p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 text-sm whitespace-pre-wrap leading-relaxed">{aiReview}<p className="text-[10px] text-gray-400 mt-3">AI feedback is a learning aid, not an official grade. Your teacher provides the final assessment.</p></div>}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-300">{t('homeworkNotesLabel')}</label>
                  <textarea
                    rows={3}
                    value={hwNotes}
                    onChange={e => setHwNotes(e.target.value)}
                    placeholder="Briefly explain what you implemented or any difficulties faced..."
                    className={`w-full px-3 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/50 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[#ff8c1a] hover:bg-[#e67a0d] text-white font-bold text-xs shadow-md shadow-[#ff8c1a]/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Code...' : 'Submit For Grading'}</span>
                </button>
              </form>
            </div>

            {/* Right: Past Submissions */}
            <div className="lg:col-span-7 space-y-4">
              <div className={`p-5 rounded-2xl border space-y-3 ${isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-sm text-[#ff8c1a]">Teacher's assignments</h3>
                {teacherAssignments.filter(a => a.courseId === hwCourseId).length === 0 ? <p className="text-xs text-gray-400">No teacher-created assignments for this course yet.</p> : teacherAssignments.filter(a => a.courseId === hwCourseId).map(a => <div key={a.id} className="border-t border-white/10 pt-3"><p className="font-semibold text-sm">{a.title}</p><p className="text-xs text-gray-400 mt-1">{a.lessonTitle}{a.deadline ? ` · Due ${a.deadline}` : ''}</p><p className="text-sm mt-2 whitespace-pre-wrap">{a.description}</p></div>)}
              </div>
              <h3 className="text-lg font-bold">My Submitted Homeworks ({userHomework.length})</h3>
              {userHomework.length === 0 ? (
                <div className="p-8 rounded-2xl border text-center text-gray-400 text-sm bg-white/5">
                  No homework submitted yet. Submit your first assignment on the left!
                </div>
              ) : (
                <div className="space-y-4">
                  {userHomework.map(hw => (
                    <div
                      key={hw.id}
                      className={`p-5 rounded-2xl border space-y-3 ${
                        isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#ff8c1a]">{hw.lessonTitle}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          hw.status === 'GRADED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}>
                          {hw.status === 'GRADED' ? `GRADED: ${hw.grade}/100 🏆` : 'PENDING REVIEW'}
                        </span>
                      </div>

                      <a
                        href={hw.submissionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline font-mono truncate max-w-full"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{hw.submissionUrl}</span>
                      </a>

                      {hw.notes && (
                        <p className="text-xs text-gray-400 italic bg-black/30 p-2.5 rounded-lg border border-white/5">
                          "{hw.notes}"
                        </p>
                      )}

                      {hw.feedback && (
                        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs">
                          <span className="font-bold block text-emerald-400 mb-1">💡 Review Feedback:</span>
                          {hw.feedback}
                        </div>
                      )}

                      <div className="text-[10px] text-gray-500 text-right font-mono">
                        Submitted: {new Date(hw.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Certificates */}
        {activeTab === 'CERTS' && (
          <div className="space-y-6">
            {userCertificates.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-3 ${
                isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <Award className="w-12 h-12 text-gray-400 mx-auto" />
                <h3 className="text-xl font-bold">No Certificates Earned Yet</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Complete 80% of your course lectures and submit your final project to unlock your verified PDF certificate.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userCertificates.map(cert => {
                  const course = courses.find(c => c.id === cert.courseId);
                  const courseTitle = course ? (lang === 'ka' ? course.titleKa : course.titleEn) : 'Programming Mastery';

                  return (
                    <div
                      key={cert.id}
                      className="p-6 sm:p-8 rounded-3xl bg-gradient-to-tr from-amber-950/40 via-slate-900 to-[#12141d] border-2 border-[#ff8c1a]/50 shadow-2xl relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 w-48 h-48 bg-[#ff8c1a]/10 rounded-full blur-2xl pointer-events-none" />

                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2 text-[#ff8c1a] font-bold text-xs uppercase tracking-widest font-mono">
                          <Award className="w-5 h-5" />
                          <span>VERIFIED ACADEMIC CERTIFICATE</span>
                        </div>
                        <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-500/30 font-bold">
                          VALID & SIGNED
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                        {courseTitle}
                      </h3>
                      <p className="text-xs text-gray-300 mb-6">
                        Awarded to <span className="font-bold text-white underline">{user.name}</span> for demonstrating exceptional competency and completing all curriculum requirements.
                      </p>

                      <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between text-xs font-mono mb-6">
                        <div>
                          <span className="text-[10px] text-gray-500 block">SERIAL NUMBER</span>
                          <span className="text-[#ff8c1a] font-bold">{cert.certificateNumber}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-500 block">ISSUED ON</span>
                          <span>{new Date(cert.issueDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setActiveCertModal(cert);
                          setVerifyOpen(true);
                        }}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-extrabold text-xs shadow-lg shadow-[#ff8c1a]/25 flex items-center justify-center gap-2"
                      >
                        <Award className="w-4 h-4" />
                        <span>{t('downloadCertBtn')}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Announcements */}
        {activeTab === 'ANNOUNCEMENTS' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-xl font-bold mb-4">{t('announcementsTitle')}</h3>
            {announcements.length === 0 ? (
              <div className="p-8 rounded-2xl border text-center text-gray-400 text-sm bg-white/5">
                No active announcements right now.
              </div>
            ) : (
              announcements.map(ann => {
                const annTitle = lang === 'ka' ? ann.titleKa : ann.titleEn;
                const annContent = lang === 'ka' ? ann.contentKa : ann.contentEn;

                return (
                  <div
                    key={ann.id}
                    className={`p-6 rounded-3xl border shadow-md space-y-3 ${
                      isDark ? 'bg-[#12141d] border-white/10' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#ff8c1a]/10 text-[#ff8c1a] text-xs font-bold flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5" />
                        <span>{ann.authorName}</span>
                      </span>
                      <span className="text-xs text-gray-400 font-mono">
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold tracking-tight">{annTitle}</h4>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                      {annContent}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <ClassroomModal
        course={classroomSession?.course || null}
        purchase={classroomSession?.purchase || null}
        onClose={() => setClassroomSession(null)}
        onJumpToHomework={(courseId, lessonTitle) => {
          setHwCourseId(courseId);
          setHwLesson(lessonTitle);
          setActiveTab('HOMEWORK');
        }}
      />

      <CertificateModal
        isOpen={verifyOpen}
        certificate={activeCertModal}
        onClose={() => {
          setVerifyOpen(false);
          setActiveCertModal(null);
        }}
      />
    </section>
  );
};
