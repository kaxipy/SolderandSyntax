import React from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Clock, BookOpen, FolderGit2, CheckCircle, ArrowRight, Lock, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Course } from '../types';

export const CoursesSection: React.FC = () => {
  const { courses, theme, t, lang, openCourseDetail, openPayment, openComingSoon } = useApp();
  const isDark = theme === 'dark';

  return (
    <section id="courses" className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ff8c1a]/10 border border-[#ff8c1a]/30 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('coursesTitle')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {lang === 'ka' ? 'აირჩიე შენი ტექ-მიმართულება' : 'Choose Your Engineering Track'}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
            {t('coursesSubtitle')}
          </p>
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {courses.map((course: Course, idx) => {
            const isAvailable = course.status === 'AVAILABLE';
            const title = lang === 'ka' ? course.titleKa : course.titleEn;
            const desc = lang === 'ka' ? course.descriptionKa : course.descriptionEn;
            const duration = lang === 'ka' ? course.durationKa : course.durationEn;

            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative rounded-2xl p-6 sm:p-8 border transition-all flex flex-col justify-between overflow-hidden group ${
                  isDark
                    ? isAvailable
                      ? 'bg-white/5 border-white/10 backdrop-blur-xl hover:border-[#ff8c1a]/50 shadow-2xl shadow-[#ff8c1a]/5'
                      : 'bg-white/5 border-white/10 backdrop-blur-xl opacity-75 hover:border-amber-500/30'
                    : isAvailable
                    ? 'bg-white border-[#ff8c1a]/40 shadow-xl hover:border-[#ff8c1a]'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 opacity-80'
                }`}
              >
                {/* Background glowing glow for available card */}
                {isAvailable && (
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff8c1a]/10 rounded-full blur-3xl pointer-events-none -z-10" />
                )}

                <div>
                  {/* Card Top: Badge & Price */}
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                      isAvailable
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-amber-500/20 text-amber-600'
                    }`}>
                      {isAvailable ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>{isAvailable ? t('statusAvailable') : t('statusComingSoon')}</span>
                    </span>

                    <div className="text-right">
                      <span className="text-2xl font-bold font-mono text-[#ff8c1a]">
                        {course.priceGel} GEL
                      </span>
                      <span className={`text-[11px] block font-semibold ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>
                        {t('priceGelMonth')}
                      </span>
                    </div>
                  </div>

                  {/* Course Title & Description */}
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3 group-hover:text-[#ff8c1a] transition-colors">
                    {title}
                  </h3>
                  <p className={`text-sm leading-relaxed mb-6 line-clamp-3 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {desc}
                  </p>

                  {/* Specs Pill Grid */}
                  <div className="grid grid-cols-3 gap-2 py-4 border-y border-white/10 text-xs mb-6">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#ff8c1a]" />
                      <span className="font-semibold">{duration}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span className="font-semibold">{course.lessonsCount} {t('courseDetailLessons')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FolderGit2 className="w-4 h-4 text-sky-400" />
                      <span className="font-semibold">{course.projectsCount} {t('courseDetailProjects')}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="pt-2">
                  {isAvailable ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => openCourseDetail(course)}
                        className={`w-full py-3.5 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-2 ${
                          isDark
                            ? 'border-zinc-800 bg-zinc-900/50 text-white hover:bg-zinc-800/50'
                            : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        <Terminal className="w-4 h-4 text-[#ff8c1a]" />
                        <span>{t('heroCtaExplore')}</span>
                      </button>

                      <button
                        onClick={() => openPayment(course)}
                        className="w-full py-3.5 rounded-xl bg-[#ff8c1a] hover:bg-[#e67a0d] text-black font-bold text-xs shadow-md shadow-[#ff8c1a]/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                      >
                        <span>{t('btnEnrollNow')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => openComingSoon(course)}
                      className={`w-full py-3.5 rounded-xl font-bold text-xs border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isDark
                          ? 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white hover:border-amber-500/50'
                          : 'bg-slate-200 border-slate-300 text-slate-600 hover:bg-slate-300 hover:text-slate-900'
                      }`}
                    >
                      <Lock className="w-4 h-4 text-amber-500" />
                      <span>{t('btnComingSoon')} — Click to Get Notified</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
