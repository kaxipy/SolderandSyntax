import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, X, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ComingSoonModal: React.FC = () => {
  const { activeModal, setActiveModal, selectedCourse, theme, t, lang, showToast } = useApp();
  const [emailInput, setEmailInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (activeModal !== 'COMING_SOON' || !selectedCourse) return null;

  const isDark = theme === 'dark';
  const courseTitle = lang === 'ka' ? selectedCourse.titleKa : selectedCourse.titleEn;

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim(), courseId: selectedCourse.id })
      });
      const data = await res.json();
      setSubmitting(false);
      if (res.ok) {
        showToast(
          data.alreadySubscribed
            ? `${emailInput} is already on the waitlist for ${courseTitle}!`
            : `Saved! You will be notified at ${emailInput} when ${courseTitle} launches 🎉`,
          'success'
        );
        setEmailInput('');
        setActiveModal('NONE');
      } else {
        showToast(data.error || 'Could not save waitlist signup.', 'error');
      }
    } catch {
      setSubmitting(false);
      showToast('Network error saving waitlist signup.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-lg rounded-3xl p-8 shadow-2xl border ${
            isDark
              ? 'bg-[#12141d] border-white/10 text-white'
              : 'bg-white border-slate-200 text-slate-900 shadow-xl'
          }`}
        >
          {/* Close button */}
          <button
            onClick={() => setActiveModal('NONE')}
            className={`absolute top-6 right-6 p-2 rounded-full border transition-colors ${
              isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon header */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#ff8c1a]/20 to-amber-500/20 border border-[#ff8c1a]/40 flex items-center justify-center mb-6">
            <Clock className="w-8 h-8 text-[#ff8c1a]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff8c1a]/10 border border-[#ff8c1a]/30 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('statusComingSoon')}</span>
          </div>

          <h3 className="text-2xl font-bold tracking-tight mb-2">{courseTitle}</h3>
          <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
            {t('comingSoonDesc')}
          </p>

          <div className={`p-4 rounded-2xl mb-6 border flex items-center gap-3 ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
          }`}>
            <ShieldCheck className="w-6 h-6 text-[#ff8c1a] shrink-0" />
            <div className="text-xs">
              <span className="font-semibold block">100% Practical Portfolio</span>
              <span className="text-gray-400">Direct mentorship & code reviews included</span>
            </div>
          </div>

          <form onSubmit={handleNotifySubmit} className="space-y-3">
            <div className="relative">
              <input
                type="email"
                required
                placeholder="developer@gmail.com"
                value={emailInput}
                onChange={e => setEmailInput(e.target.value)}
                className={`w-full pl-4 pr-32 py-3.5 rounded-2xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] transition-all ${
                  isDark
                    ? 'bg-black/40 border-white/15 text-white placeholder-gray-500'
                    : 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
              <button
                type="submit"
                disabled={submitting}
                className="absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#ff8c1a]/20 transition-all disabled:opacity-50"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{submitting ? 'Saving...' : t('notifyMeBtn')}</span>
              </button>
            </div>
          </form>

          <p className="text-[11px] text-gray-400 text-center mt-4">
            🔒 No spam guaranteed. We will only email you when early enrollment unlocks.
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
