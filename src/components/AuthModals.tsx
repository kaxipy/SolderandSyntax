import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Mail, Lock, User, Phone, Check, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AuthModals: React.FC = () => {
  const { activeModal, setActiveModal, login, register, theme, t, showToast } = useApp();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStage, setResetStage] = useState<'REQUEST' | 'VERIFY'>('REQUEST');
  const [resetCode, setResetCode] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!['LOGIN', 'REGISTER'].includes(activeModal)) return null;

  const isDark = theme === 'dark';
  const isLogin = activeModal === 'LOGIN' && !forgotMode;

  const handleClose = () => {
    setActiveModal('NONE');
    setForgotMode(false);
    setResetStage('REQUEST');
    setResetCode('');
    setNewResetPassword('');
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await login(email, password);
    setLoading(false);
    if (success) handleClose();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      showToast('Password must be at least 6 characters long.', 'error');
      return;
    }
    setLoading(true);
    const success = await register(name, email, password, phone);
    setLoading(false);
    if (success) handleClose();
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email address.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        showToast(data.message || 'Reset code generated! Check server console in local dev.', 'success');
        setResetStage('VERIFY');
      } else {
        showToast(data.error || 'Could not request reset code.', 'error');
      }
    } catch {
      setLoading(false);
      showToast('Network error requesting reset code.', 'error');
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode || newResetPassword.length < 6) {
      showToast('Enter the 6-digit code and a new password (min 6 chars).', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: resetCode.trim(),
          newPassword: newResetPassword
        })
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        showToast(data.message || 'Password reset! Please log in.', 'success');
        setForgotMode(false);
        setResetStage('REQUEST');
        setResetCode('');
        setNewResetPassword('');
        setPassword('');
      } else {
        showToast(data.error || 'Invalid or expired reset code.', 'error');
      }
    } catch {
      setLoading(false);
      showToast('Network error resetting password.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-md rounded-3xl p-8 shadow-2xl border ${
            isDark
              ? 'bg-[#12141d] border-white/10 text-white'
              : 'bg-white border-slate-200 text-slate-900 shadow-xl'
          }`}
        >
          {/* Close Button */}
          <button
            onClick={handleClose}
            className={`absolute top-6 right-6 p-2 rounded-full border transition-colors ${
              isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Mode Switcher Tabs */}
          {!forgotMode && (
            <div className={`grid grid-cols-2 p-1 rounded-2xl border mb-6 ${
              isDark ? 'bg-black/40 border-white/10' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => { setActiveModal('LOGIN'); setForgotMode(false); }}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  activeModal === 'LOGIN'
                    ? 'bg-[#ff8c1a] text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {t('navLogin')}
              </button>
              <button
                type="button"
                onClick={() => { setActiveModal('REGISTER'); setForgotMode(false); }}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  activeModal === 'REGISTER'
                    ? 'bg-[#ff8c1a] text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {t('navRegister')}
              </button>
            </div>
          )}

          {/* Title */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold tracking-tight">
              {forgotMode
                ? t('forgotPassword')
                : isLogin
                ? t('loginTitle')
                : t('registerTitle')}
            </h3>
            {forgotMode && (
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                {t('forgotPasswordMsg')}
              </p>
            )}
          </div>

          {/* Forgot Password Form */}
          {forgotMode ? (
            resetStage === 'REQUEST' ? (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('emailLabel')}</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      placeholder="student@solderandsyntax.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                        isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-[#ff8c1a]/25 transition-all disabled:opacity-50"
                >
                  {loading ? 'Generating Code...' : 'Send 6-Digit Reset Code'}
                </button>
                <button
                  type="button"
                  onClick={() => setForgotMode(false)}
                  className="w-full text-center text-xs font-semibold text-[#ff8c1a] hover:underline py-2"
                >
                  ← Back to Login
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                  Enter the 6-digit code for <strong>{email}</strong> (in local dev, check your backend terminal log).
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-gray-300">6-Digit Reset Code</label>
                  <input
                    type="text"
                    required
                    placeholder="123456"
                    value={resetCode}
                    onChange={e => setResetCode(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-mono border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-gray-300">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newResetPassword}
                    onChange={e => setNewResetPassword(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-[#ff8c1a]/25 transition-all disabled:opacity-50"
                >
                  {loading ? 'Updating Password...' : 'Reset Password'}
                </button>
                <button
                  type="button"
                  onClick={() => setResetStage('REQUEST')}
                  className="w-full text-center text-xs font-semibold text-[#ff8c1a] hover:underline py-2"
                >
                  ← Request Another Code
                </button>
              </form>
            )
          ) : isLogin ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('emailLabel')}</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="admin@solderandsyntax.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-300">{t('passwordLabel')}</label>
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-xs font-semibold text-[#ff8c1a] hover:underline"
                  >
                    {t('forgotPassword')}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-[#ff8c1a] focus:ring-[#ff8c1a]"
                />
                <label htmlFor="remember" className="text-xs text-gray-300 cursor-pointer">
                  {t('rememberMe')}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-[#ff8c1a]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : t('btnLoginSubmit')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('nameLabel')}</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="Giorgi Maisuradze"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('emailLabel')}</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="student@gmail.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('phoneLabel')}</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    placeholder="+995 599 00 11 22"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-gray-300">{t('passwordLabel')} (min 6 chars)</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                      isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-[#ff8c1a]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-2"
              >
                <span>{loading ? 'Registering...' : t('btnRegisterSubmit')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Credentials Help */}
          <div className={`mt-6 pt-4 border-t text-[11px] rounded-xl p-3 flex items-center gap-2.5 ${
            isDark ? 'border-white/10 bg-white/5 text-gray-400' : 'border-slate-200 bg-slate-100 text-slate-600'
          }`}>
            <KeyRound className="w-4 h-4 text-[#ff8c1a] shrink-0" />
            <div>
              <span className="font-bold text-white">Dev Demo Login:</span>
              <br />
              Admin: <code>admin@solderandsyntax.com</code> / <code>admin123</code>
              <br />
              Student: <code>student@solderandsyntax.com</code> / <code>student123</code>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
