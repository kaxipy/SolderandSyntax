import React from 'react';
import { useApp } from '../context/AppContext';
import { Target, Eye, Sparkles, CheckCircle2, Award, Users, ShieldCheck, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

export const AboutSection: React.FC = () => {
  const { theme, t } = useApp();
  const isDark = theme === 'dark';

  return (
    <section id="about" className="py-20 md:py-28 relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#ff8c1a]/30 bg-[#ff8c1a]/10 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('navAbout')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            {t('aboutTitle')}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            {t('aboutSubtitle')}
          </p>
        </div>

        {/* Mission & Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`p-8 sm:p-10 rounded-2xl border transition-all ${
              isDark ? 'bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20' : 'bg-white border-zinc-200 shadow-md'
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ff8c1a] to-amber-500 flex items-center justify-center text-white shadow-md">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">{t('missionTitle')}</h3>
              <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {t('missionDesc')}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`p-8 sm:p-10 rounded-2xl border transition-all ${
              isDark ? 'bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20' : 'bg-white border-zinc-200 shadow-md'
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">{t('visionTitle')}</h3>
              <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {t('visionDesc')}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Why Choose Us */}
        <div className="space-y-8">
          <h3 className="text-2xl sm:text-3xl font-bold text-center tracking-tight">
            {t('whyChooseUs')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Terminal,
                title: '100% Practical Portfolio',
                desc: t('why1'),
                color: 'from-amber-500 to-[#ff8c1a]'
              },
              {
                icon: Users,
                title: 'Bilingual Excellence',
                desc: t('why2'),
                color: 'from-emerald-500 to-teal-400'
              },
              {
                icon: Award,
                title: 'Career Mentorship',
                desc: t('why3'),
                color: 'from-purple-500 to-indigo-500'
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`p-6 sm:p-8 rounded-2xl border transition-all ${
                  isDark ? 'bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20' : 'bg-slate-50 border-slate-200 shadow-md'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.color} flex items-center justify-center text-white shadow-md`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold">{item.title}</h4>
                <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
