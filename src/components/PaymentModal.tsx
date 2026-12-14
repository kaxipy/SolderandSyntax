import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, CreditCard, Building2, CheckCircle2, ShieldCheck, Upload, ArrowRight, Lock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

export const PaymentModal: React.FC = () => {
  const { activeModal, setActiveModal, selectedCourse, token, refreshUserData, theme, t, showToast } = useApp();
  const [option, setOption] = useState<'STRIPE' | 'MANUAL'>('STRIPE');
  
  // Stripe card simulator fields
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('888');
  const [cardOwner, setCardOwner] = useState('Giorgi Maisuradze');

  // Manual fields
  const [screenshotUrl, setScreenshotUrl] = useState('https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80');
  const [refNumber, setRefNumber] = useState('REF-GE29TB-' + Math.floor(10000 + Math.random() * 90000));

  const [loading, setLoading] = useState(false);
  const [successState, setSuccessState] = useState<{ autoApproved: boolean; courseName: string } | null>(null);

  if (activeModal !== 'PAYMENT' || !selectedCourse) return null;

  const isDark = theme === 'dark';
  const courseTitle = t('lang') === 'ka' ? selectedCourse.titleKa : selectedCourse.titleEn;

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showToast('Please login before purchasing.', 'error');
      setActiveModal('LOGIN');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: selectedCourse.id,
          amountGel: selectedCourse.priceGel,
          method: option === 'STRIPE' ? 'STRIPE_CARD' : 'MANUAL_BANK_TRANSFER',
          referenceNumber: option === 'MANUAL' ? refNumber : undefined,
          screenshotUrl: option === 'MANUAL' ? screenshotUrl : undefined,
          cardLastFour: option === 'STRIPE' ? cardNumber.slice(-4) : undefined
        })
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        await refreshUserData();
        if (data.autoApproved) {
          triggerConfetti();
          setSuccessState({ autoApproved: true, courseName: courseTitle });
          showToast(`Course unlocked! Welcome to ${courseTitle} 🚀`, 'success');
        } else {
          setSuccessState({ autoApproved: false, courseName: courseTitle });
          showToast('Payment screenshot submitted for Admin verification!', 'info');
        }
      } else {
        showToast(data.error || 'Payment failed', 'error');
      }
    } catch (err) {
      setLoading(false);
      showToast('Network error processing payment.', 'error');
    }
  };

  const handleClose = () => {
    setActiveModal('NONE');
    setSuccessState(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl border my-auto ${
            isDark
              ? 'bg-[#12141d] border-white/10 text-white'
              : 'bg-white border-slate-200 text-slate-900 shadow-xl'
          }`}
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className={`absolute top-6 right-6 p-2 rounded-full border transition-colors ${
              isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>

          {successState ? (
            <div className="text-center py-8 space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">
                  {successState.autoApproved ? '🎉 Payment Successful & Access Unlocked!' : '⏳ Screenshot Received & Pending Admin Verification'}
                </h3>
                <p className={`text-sm max-w-md mx-auto leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                  {successState.autoApproved
                    ? `You now have full active access to "${successState.courseName}". Head over to your Student Dashboard to start Lesson 1!`
                    : `Your transfer screenshot and reference number have been forwarded to administration for review. As soon as approved, the course will unlock automatically in your dashboard.`}
                </p>
              </div>
              <div className="pt-4">
                <button
                  onClick={() => {
                    handleClose();
                    // Let user go to dashboard
                    window.location.hash = '#dashboard';
                  }}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-[#ff8c1a]/25 inline-flex items-center gap-2"
                >
                  <span>Go To Student Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff8c1a]/10 border border-[#ff8c1a]/30 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t('paymentTitle')}</span>
                </div>
                <h3 className="text-2xl font-bold tracking-tight">
                  {courseTitle} <span className="text-[#ff8c1a] font-mono">— {selectedCourse.priceGel} GEL/mo</span>
                </h3>
              </div>

              {/* Payment Option Switcher */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-2xl border mb-6 ${
                isDark ? 'bg-black/40 border-white/10' : 'bg-slate-100 border-slate-200'
              }`}>
                <button
                  type="button"
                  onClick={() => setOption('STRIPE')}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    option === 'STRIPE'
                      ? 'bg-[#ff8c1a] text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <div>
                    <span className="block">{t('paymentOptionStripe')}</span>
                    <span className="text-[10px] opacity-80 block">Stripe Simulation (Instant Unlock)</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setOption('MANUAL')}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    option === 'MANUAL'
                      ? 'bg-[#ff8c1a] text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <div>
                    <span className="block">{t('paymentOptionManual')}</span>
                    <span className="text-[10px] opacity-80 block">TBC / Bank of Georgia IBAN</span>
                  </div>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {option === 'STRIPE' ? (
                  /* Option 1: Stripe Card Simulator */
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 border border-white/10 text-white shadow-xl relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                        <CreditCard className="w-8 h-8 text-[#ff8c1a]" />
                        <span className="font-mono text-xs text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                          ⚡ STRIPE TEST MODE
                        </span>
                      </div>
                      <div className="font-mono text-lg tracking-wider mb-4">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div className="flex justify-between text-xs text-gray-300 font-mono">
                        <div>
                          <span className="text-[10px] text-gray-400 block">CARDHOLDER</span>
                          <span>{cardOwner || 'STUDENT NAME'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block">EXPIRES</span>
                          <span>{expiry || 'MM/YY'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('cardNumber')}</label>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={e => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          className={`w-full px-4 py-3 rounded-xl text-sm font-mono border ${
                            isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('cardOwner')}</label>
                        <input
                          type="text"
                          required
                          value={cardOwner}
                          onChange={e => setCardOwner(e.target.value)}
                          placeholder="Giorgi Maisuradze"
                          className={`w-full px-4 py-3 rounded-xl text-sm border ${
                            isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('cardExpiry')}</label>
                        <input
                          type="text"
                          required
                          value={expiry}
                          onChange={e => setExpiry(e.target.value)}
                          placeholder="12/28"
                          className={`w-full px-4 py-3 rounded-xl text-sm font-mono border ${
                            isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('cardCvc')}</label>
                        <input
                          type="text"
                          required
                          value={cvc}
                          onChange={e => setCvc(e.target.value)}
                          placeholder="888"
                          className={`w-full px-4 py-3 rounded-xl text-sm font-mono border ${
                            isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-xl shadow-[#ff8c1a]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      <Lock className="w-4 h-4" />
                      <span>{loading ? 'Processing Payment...' : t('btnPayStripe')}</span>
                    </button>
                  </div>
                ) : (
                  /* Option 2: Manual Bank Transfer */
                  <div className="space-y-5">
                    <div className={`p-5 rounded-2xl border space-y-3 ${
                      isDark ? 'bg-black/40 border-white/15' : 'bg-amber-50/50 border-amber-200'
                    }`}>
                      <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                        <Building2 className="w-4 h-4" />
                        <span>Official Bank Account Details</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                        <div>
                          <span className="text-gray-400 block">{t('bankNameLabel')}</span>
                          <span className="font-semibold">{t('bankNameValue')}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">{t('accountOwnerLabel')}</span>
                          <span className="font-semibold">{t('accountOwnerValue')}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10">
                        <span className="text-[11px] text-gray-400 block mb-1">{t('ibanLabel')}</span>
                        <div className="flex items-center justify-between p-3 rounded-xl bg-black/50 border border-white/10 font-mono text-sm text-[#ff8c1a] font-bold">
                          <span>GE29TB7777777777777777</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText('GE29TB7777777777777777');
                              showToast('IBAN copied to clipboard!', 'info');
                            }}
                            className="text-xs text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg"
                          >
                            Copy
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/30 text-blue-200 text-xs">
                      <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{t('paymentInstructions')}</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('refNumberLabel')}</label>
                        <input
                          type="text"
                          required
                          value={refNumber}
                          onChange={e => setRefNumber(e.target.value)}
                          placeholder="e.g. REF-GE29TB-99120"
                          className={`w-full px-4 py-3 rounded-xl text-sm font-mono border ${
                            isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1 text-gray-300">{t('uploadScreenshot')}</label>
                        <div className="relative">
                          <input
                            type="url"
                            required
                            value={screenshotUrl}
                            onChange={e => setScreenshotUrl(e.target.value)}
                            placeholder="https://your-bank-receipt-image.com/screenshot.png"
                            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm font-mono border ${
                              isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                            }`}
                          />
                          <Upload className="absolute left-3.5 top-3.5 w-4 h-4 text-[#ff8c1a]" />
                        </div>
                        <span className="text-[11px] text-gray-400 block mt-1">
                          * We prefilled a demo transaction receipt URL so you can test admin approval instantly without uploading files!
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-xl shadow-[#ff8c1a]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{loading ? 'Submitting Receipt...' : t('btnSubmitManual')}</span>
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
