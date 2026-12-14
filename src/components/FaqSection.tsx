import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const FaqSection: React.FC = () => {
  const { theme, t } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const isDark = theme === 'dark';

  const faqs = [
    { q: t('faqQ1'), a: t('faqA1') },
    { q: t('faqQ2'), a: t('faqA2') },
    { q: t('faqQ3'), a: t('faqA3') },
    { q: t('faqQ4'), a: t('faqA4') }
  ];

  return (
    <section id="faq" className="py-20 md:py-28 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ff8c1a]/10 border border-[#ff8c1a]/30 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('navFaq')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {t('faqTitle')}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
            {t('faqSubtitle')}
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-3xl border transition-all overflow-hidden ${
                  isDark
                    ? isOpen ? 'bg-white/10 border-[#ff8c1a]/50 shadow-xl' : 'bg-white/5 border-white/10 hover:border-white/20'
                    : isOpen ? 'bg-orange-50/60 border-[#ff8c1a]/50 shadow-md' : 'bg-white border-slate-200'
                }`}
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-6 sm:p-7 flex items-center justify-between gap-4 text-left font-bold text-base sm:text-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#ff8c1a]/20 text-[#ff8c1a] flex items-center justify-center shrink-0">
                      <HelpCircle className="w-5 h-5" />
                    </span>
                    <span>{faq.q}</span>
                  </div>
                  <div className={`p-2 rounded-full transition-transform ${isOpen ? 'bg-[#ff8c1a] text-white rotate-180' : 'bg-white/10 text-gray-400'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-6 sm:px-7 pb-6 pt-2 border-t border-white/10 text-sm sm:text-base leading-relaxed"
                    >
                      <p className={isDark ? 'text-gray-300' : 'text-slate-600'}>
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
