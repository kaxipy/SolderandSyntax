import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle, Clock, BookOpen, FolderGit2, Award, ArrowRight, ChevronDown, ChevronUp, ShieldCheck, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CourseDetailPage: React.FC = () => {
  const { activeModal, setActiveModal, selectedCourse, theme, t, lang, openPayment } = useApp();
  const [openModuleIdx, setOpenModuleIdx] = useState<number | null>(0);

  if (activeModal !== 'COURSE_DETAIL' || !selectedCourse) return null;

  const isDark = theme === 'dark';
  const title = lang === 'ka' ? selectedCourse.titleKa : selectedCourse.titleEn;
  const desc = lang === 'ka' ? selectedCourse.descriptionKa : selectedCourse.descriptionEn;
  const duration = lang === 'ka' ? selectedCourse.durationKa : selectedCourse.durationEn;

  const handleClose = () => {
    setActiveModal('NONE');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-lg overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className={`relative w-full max-w-4xl rounded-3xl p-6 sm:p-10 shadow-2xl border my-auto max-h-[92vh] overflow-y-auto ${
            isDark
              ? 'bg-[#12141d] border-white/10 text-white'
              : 'bg-white border-slate-200 text-slate-900 shadow-xl'
          }`}
        >
          {/* Close Button */}
          <button
            onClick={handleClose}
            className={`absolute top-6 right-6 p-2.5 rounded-full border transition-colors z-10 ${
              isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-6 h-6" />
          </button>

          {/* Hero Banner inside modal */}
          <div className="border-b pb-8 mb-8 border-white/10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{t('statusAvailable')} — {selectedCourse.category}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
              {title}
            </h2>

            <p className={`text-base sm:text-lg leading-relaxed max-w-3xl mb-8 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
              {desc}
            </p>

            {/* Quick Specs Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#ff8c1a]/10 to-transparent border border-[#ff8c1a]/20">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-[#ff8c1a] shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-gray-400 font-bold block">{t('courseDetailDuration')}</span>
                  <span className="font-bold text-sm">{duration}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-gray-400 font-bold block">{t('courseDetailLessons')}</span>
                  <span className="font-bold text-sm">{selectedCourse.lessonsCount} Interactive</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FolderGit2 className="w-6 h-6 text-sky-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-gray-400 font-bold block">{t('courseDetailProjects')}</span>
                  <span className="font-bold text-sm">{selectedCourse.projectsCount} Portfolio Apps</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-purple-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-gray-400 font-bold block">{t('courseDetailCert')}</span>
                  <span className="font-bold text-sm">Included (QR)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Col: Curriculum Timeline & Homework details */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-[#ff8c1a]" />
                <span>{t('curriculumTitle')}</span>
              </h3>

              <div className="space-y-3">
                {selectedCourse.curriculum.map((mod, idx) => {
                  const modTitle = lang === 'ka' ? mod.titleKa : mod.titleEn;
                  const modTopics = lang === 'ka' ? mod.topicsKa : mod.topicsEn;
                  const isOpen = openModuleIdx === idx;

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl border transition-colors overflow-hidden ${
                        isDark
                          ? isOpen ? 'bg-white/10 border-[#ff8c1a]/50' : 'bg-white/5 border-white/10 hover:border-white/20'
                          : isOpen ? 'bg-orange-50 border-[#ff8c1a]/50' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <button
                        onClick={() => setOpenModuleIdx(isOpen ? null : idx)}
                        className="w-full p-4 flex items-center justify-between gap-4 text-left font-bold text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-[#ff8c1a]/20 text-[#ff8c1a] flex items-center justify-center font-mono text-xs font-extrabold shrink-0">
                            {idx + 1}
                          </span>
                          <span>{modTitle}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 shrink-0">
                          <span>{mod.durationWeeks} {lang === 'ka' ? 'კვირა' : 'wks'}</span>
                          {isOpen ? <ChevronUp className="w-4 h-4 text-[#ff8c1a]" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="px-4 pb-4 pt-1 border-t border-white/10 space-y-2 text-xs"
                        >
                          {modTopics.map((top, tIdx) => (
                            <div key={tIdx} className="flex items-start gap-2.5 py-1 text-gray-300">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{top}</span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Homework & Code Review Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-tr from-purple-900/30 to-blue-900/30 border border-purple-500/30 flex items-center gap-4">
                <ShieldCheck className="w-10 h-10 text-purple-400 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-purple-200">{t('homeworkIncluded')}</h4>
                  <p className="text-xs text-purple-300/80 mt-0.5 leading-relaxed">
                    Submit your GitHub repository links directly through the dashboard. Your code is reviewed directly with detailed grading and practical feedback!
                  </p>
                </div>
              </div>
            </div>

            {/* Right Col: Instructor Profile & Buy Box */}
            <div className="lg:col-span-5 space-y-6 sticky top-6">
              {/* Buy Box */}
              <div className={`p-6 sm:p-8 rounded-3xl border shadow-2xl space-y-6 ${
                isDark ? 'bg-[#181b26] border-[#ff8c1a]/40' : 'bg-slate-900 text-white border-slate-800'
              }`}>
                <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                  <span className="text-sm font-semibold text-gray-400">Total Investment:</span>
                  <div className="text-right">
                    <span className="text-3xl font-extrabold font-mono text-[#ff8c1a]">{selectedCourse.priceGel} GEL</span>
                    <span className="text-xs block text-gray-400">{t('priceGelMonth')}</span>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-gray-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Instant access to all 25 lectures & code files</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Private Discord community & weekly Q&A</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Personal code reviews from senior engineers</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Official verified PDF Certificate with QR</span>
                  </li>
                </ul>

                <button
                  onClick={() => openPayment(selectedCourse)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-extrabold text-sm shadow-xl shadow-[#ff8c1a]/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <span>{t('btnBuyAccess')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-[11px] text-center text-gray-400">
                  🔒 Pay via Stripe test card or Bank Transfer (TBC / Bank of Georgia).
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
