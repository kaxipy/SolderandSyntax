import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle2, Circle, BookOpen, Code2, Terminal, ArrowRight, Sparkles, Video } from 'lucide-react';
import { Course, Purchase } from '../types';

interface ClassroomModalProps {
  course: Course | null;
  purchase: Purchase | null;
  onClose: () => void;
  onJumpToHomework: (courseId: string, lessonTitle: string) => void;
}

interface ClassroomLesson {
  id: string;
  moduleIndex: number;
  moduleTitle: string;
  title: string;
  summary: string;
  codeExample: string;
  exercise: string;
}

function buildLessonContent(course: Course, lang: 'en' | 'ka'): ClassroomLesson[] {
  if (!course.curriculum || course.curriculum.length === 0) {
    return [
      {
        id: `${course.id}_m0_l0`,
        moduleIndex: 0,
        moduleTitle: lang === 'ka' ? 'მოდული 1: შესავალი' : 'Module 1: Foundations',
        title: lang === 'ka' ? course.titleKa : course.titleEn,
        summary: lang === 'ka' ? course.descriptionKa : course.descriptionEn,
        codeExample: `// ${course.titleEn} — Starter Exercise\nconsole.log("Welcome to ${course.titleEn}!");`,
        exercise: 'Set up your local repository, run the starter example, and submit a GitHub link in the Homework tab.'
      }
    ];
  }

  const lessons: ClassroomLesson[] = [];
  course.curriculum.forEach((mod, mIdx) => {
    const modTitle = lang === 'ka' ? mod.titleKa : mod.titleEn;
    const topics = lang === 'ka' ? mod.topicsKa : mod.topicsEn;
    topics.forEach((topic, tIdx) => {
      lessons.push({
        id: `${course.id}_m${mIdx}_l${tIdx}`,
        moduleIndex: mIdx,
        moduleTitle: modTitle,
        title: topic,
        summary: `Hands-on engineering lesson covering "${topic}" inside ${modTitle}. Study the reference snippet below, test variations locally, and mark this lesson complete when ready.`,
        codeExample: `# ${modTitle}\n# Lesson: ${topic}\n\ndef run_practice():\n    topic = "${topic.replace(/"/g, '\\"')}"\n    print(f"Practicing: {topic}")\n    return True\n\nrun_practice()`,
        exercise: `Implement a small working script demonstrating "${topic}", push it to GitHub, and submit the URL under Homework.`
      });
    });
  });
  return lessons;
}

export const ClassroomModal: React.FC<ClassroomModalProps> = ({
  course,
  purchase,
  onClose,
  onJumpToHomework
}) => {
  const { token, lang, theme, refreshUserData, showToast } = useApp();
  const isDark = theme === 'dark';

  const lessons = useMemo(() => (course ? buildLessonContent(course, lang) : []), [course, lang]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [teacherAssignments, setTeacherAssignments] = useState<any[]>([]);

  useEffect(() => {
    if (!course || !token) { setTeacherAssignments([]); return; }
    fetch(`/api/assignments?courseId=${encodeURIComponent(course.id)}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(response => response.ok ? response.json() : [])
      .then(data => setTeacherAssignments(Array.isArray(data) ? data : []))
      .catch(() => setTeacherAssignments([]));
  }, [course?.id, token]);

  useEffect(() => {
    if (!purchase) return;
    if (Array.isArray(purchase.completedLessonIds)) {
      setCompletedIds(purchase.completedLessonIds);
    } else if (purchase.completedLessons > 0 && lessons.length > 0) {
      setCompletedIds(lessons.slice(0, purchase.completedLessons).map(l => l.id));
    } else {
      setCompletedIds([]);
    }
    setSelectedIdx(0);
  }, [purchase?.id, course?.id]);

  if (!course || !purchase) return null;

  const currentLesson = lessons[selectedIdx] || lessons[0];
  const isCompleted = currentLesson ? completedIds.includes(currentLesson.id) : false;
  const progressPct = lessons.length > 0 ? Math.min(100, Math.round((completedIds.length / lessons.length) * 100)) : 0;

  const handleToggleLesson = async (lessonId: string) => {
    if (!token) return;
    const nextIds = completedIds.includes(lessonId)
      ? completedIds.filter(id => id !== lessonId)
      : [...completedIds, lessonId];

    setSaving(true);
    try {
      const res = await fetch(`/api/purchases/${course.id}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          completedLessonIds: nextIds,
          totalLessons: lessons.length
        })
      });
      setSaving(false);
      if (res.ok) {
        setCompletedIds(nextIds);
        await refreshUserData();
        showToast(
          nextIds.includes(lessonId) ? 'Lesson marked complete!' : 'Lesson marked incomplete.',
          'success'
        );
      } else {
        showToast('Failed to save progress.', 'error');
      }
    } catch {
      setSaving(false);
      showToast('Network error saving progress.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-lg overflow-y-auto">
      <div
        className={`relative w-full max-w-6xl rounded-3xl border shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col ${
          isDark ? 'bg-[#12141d] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Classroom Header */}
        <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#ff8c1a]/20 text-[#ff8c1a] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#ff8c1a]">
                ACTIVE CLASSROOM
              </div>
              <h3 className="font-bold text-base sm:text-lg truncate">
                {lang === 'ka' ? course.titleKa : course.titleEn}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs font-mono font-bold text-[#ff8c1a]">{progressPct}% Complete</div>
              <div className="text-[10px] text-gray-400">
                {completedIds.length} / {lessons.length} lessons
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-full border transition-colors ${
                isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
          {/* Sidebar Lesson List */}
          <div className={`lg:col-span-4 border-r border-white/10 overflow-y-auto p-4 space-y-2 max-h-[38vh] lg:max-h-[75vh] ${
            isDark ? 'bg-black/20' : 'bg-slate-50'
          }`}>
            {lessons.map((lesson, idx) => {
              const done = completedIds.includes(lesson.id);
              const active = idx === selectedIdx;
              return (
                <button
                  key={lesson.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                    active
                      ? 'bg-[#ff8c1a]/15 border-[#ff8c1a]/50'
                      : isDark ? 'bg-white/5 border-white/5 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-gray-400 truncate">{lesson.moduleTitle}</div>
                    <div className="text-xs font-bold leading-snug">{lesson.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Lesson Workspace */}
          {currentLesson && (
            <div className="lg:col-span-8 p-6 sm:p-8 overflow-y-auto space-y-6 max-h-[60vh] lg:max-h-[75vh]">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ff8c1a]/10 text-[#ff8c1a] font-mono text-[10px] font-bold uppercase mb-2">
                  <Sparkles className="w-3 h-3" />
                  <span>{currentLesson.moduleTitle}</span>
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight">{currentLesson.title}</h2>
                <p className={`text-sm mt-2 leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                  {currentLesson.summary}
                </p>
              </div>

              {/* Instructor / Video Placeholder Notice */}
              <div className={`p-4 rounded-2xl border flex items-center gap-3 ${
                isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <Video className="w-5 h-5 text-[#ff8c1a] shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block">Instructor: {course.instructorName}</span>
                  <span className="text-gray-400">
                    Video recordings are not bundled locally; use the study guide, code example, and lab task below.
                  </span>
                </div>
              </div>

              {/* Code Example */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 overflow-hidden">
                <div className="px-4 py-2.5 bg-zinc-900/60 border-b border-zinc-800 flex items-center gap-2 text-xs font-mono text-zinc-300">
                  <Terminal className="w-3.5 h-3.5 text-[#ff8c1a]" />
                  <span>Lesson Reference Code</span>
                </div>
                <pre className="p-4 text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                  <code>{currentLesson.codeExample}</code>
                </pre>
              </div>

              {/* Practice Exercise */}
              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider">
                  <Code2 className="w-4 h-4" />
                  <span>Hands-on Lab Assignment</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{teacherAssignments.find(a => a.lessonTitle.toLowerCase() === currentLesson.title.toLowerCase())?.description || currentLesson.exercise}</p>
                {teacherAssignments.find(a => a.lessonTitle.toLowerCase() === currentLesson.title.toLowerCase()) && <p className="text-[11px] text-sky-300 font-semibold">Teacher assignment: {teacherAssignments.find(a => a.lessonTitle.toLowerCase() === currentLesson.title.toLowerCase()).title}{teacherAssignments.find(a => a.lessonTitle.toLowerCase() === currentLesson.title.toLowerCase()).deadline ? ` · Due ${teacherAssignments.find(a => a.lessonTitle.toLowerCase() === currentLesson.title.toLowerCase()).deadline}` : ''}</p>}
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => handleToggleLesson(currentLesson.id)}
                  disabled={saving}
                  className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all disabled:opacity-50 ${
                    isCompleted
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-[#ff8c1a] hover:bg-[#e67a0d] text-black'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : isCompleted ? 'Completed (Click to Undo)' : 'Mark Lesson Complete'}</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onJumpToHomework(course.id, currentLesson.title);
                  }}
                  className={`px-4 py-3 rounded-xl font-bold text-xs border flex items-center gap-2 transition-all ${
                    isDark ? 'border-white/15 hover:bg-white/10 text-white' : 'border-slate-300 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <span>Submit Homework for This Lesson</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
