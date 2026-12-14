import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Sun, Moon, Globe, LogIn, UserPlus, LogOut, LayoutDashboard, ShieldAlert, Menu, X } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, activeSection }) => {
  const { theme, toggleTheme, lang, setLang, t, user, logout, setActiveModal, setSelectedCourse } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const isDark = theme === 'dark';

  const handleNavClick = (section: string) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 border-b ${
      isDark 
        ? 'bg-[#0b0c10]/80 border-white/10 text-white backdrop-blur-xl' 
        : 'bg-white/80 border-slate-200 text-slate-900 backdrop-blur-xl shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#ff8c1a] to-amber-500 flex items-center justify-center shadow-lg shadow-[#ff8c1a]/20 group-hover:scale-105 transition-transform">
            <Terminal className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-[#ff8c1a] via-amber-500 to-orange-400 bg-clip-text text-transparent">
              {t('appTitle')}
            </span>
            <span className="block text-[10px] uppercase tracking-widest font-mono text-gray-400 -mt-1">
              {lang === 'ka' ? 'აკადემია & OS' : 'Academy & OS'}
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {[
            { id: 'home', label: t('navHome') },
            { id: 'courses', label: t('navCourses') },
            { id: 'about', label: t('navAbout') },
            { id: 'faq', label: t('navFaq') },
            { id: 'contact', label: t('navContact') },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                activeSection === item.id
                  ? isDark ? 'text-[#ff8c1a] bg-white/5 font-semibold' : 'text-[#ff8c1a] bg-orange-50 font-semibold'
                  : isDark ? 'text-gray-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {item.label}
              {activeSection === item.id && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#ff8c1a] rounded-full"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Right Actions: Lang Switch, Theme Toggle, Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                isDark 
                  ? 'bg-white/5 border-white/10 hover:border-[#ff8c1a]/50 text-gray-200' 
                  : 'bg-slate-100 border-slate-200 hover:border-[#ff8c1a]/50 text-slate-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#ff8c1a]" />
              <span>{lang === 'en' ? '🇬🇧 EN' : '🇬🇪 KA'}</span>
            </button>

            {langMenuOpen && (
              <div className={`absolute right-0 mt-2 w-36 rounded-xl shadow-xl border p-1.5 z-50 ${
                isDark ? 'bg-[#12141d] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}>
                <button
                  onClick={() => { setLang('en'); setLangMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                    lang === 'en' ? 'bg-[#ff8c1a]/20 text-[#ff8c1a]' : isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                  }`}
                >
                  <span>🇬🇧 English</span>
                  {lang === 'en' && <span className="w-1.5 h-1.5 rounded-full bg-[#ff8c1a]" />}
                </button>
                <button
                  onClick={() => { setLang('ka'); setLangMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                    lang === 'ka' ? 'bg-[#ff8c1a]/20 text-[#ff8c1a]' : isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                  }`}
                >
                  <span>🇬🇪 ქართული</span>
                  {lang === 'ka' && <span className="w-1.5 h-1.5 rounded-full bg-[#ff8c1a]" />}
                </button>
              </div>
            )}
          </div>

          {/* Theme Switcher */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`p-2 rounded-xl border transition-colors ${
              isDark 
                ? 'bg-white/5 border-white/10 text-amber-400 hover:bg-white/10 hover:border-amber-400/50' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>

          {/* Auth Controls */}
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'ADMIN' && (
                <button
                  onClick={() => handleNavClick('admin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeSection === 'admin'
                      ? 'bg-gradient-to-r from-amber-500 to-[#ff8c1a] text-white shadow-lg shadow-[#ff8c1a]/20'
                      : isDark ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{t('navAdmin')}</span>
                </button>
              )}
              <button
                onClick={() => handleNavClick('dashboard')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  activeSection === 'dashboard'
                    ? 'bg-[#ff8c1a] text-white border-[#ff8c1a] shadow-lg shadow-[#ff8c1a]/20'
                    : isDark ? 'bg-white/10 border-white/15 text-white hover:bg-white/15' : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#ff8c1a] group-hover:text-white" />
                <span>{t('navDashboard')}</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  if (activeSection === 'dashboard' || activeSection === 'admin') {
                    onNavigate('home');
                  }
                }}
                title={t('navLogout')}
                className={`p-2 rounded-xl border transition-colors ${
                  isDark ? 'bg-white/5 border-white/10 text-gray-400 hover:text-rose-400 hover:border-rose-500/40' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-rose-600'
                }`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setSelectedCourse(null); setActiveModal('LOGIN'); }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isDark ? 'text-gray-200 hover:text-white hover:bg-white/5' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-[#ff8c1a]" />
                <span>{t('navLogin')}</span>
              </button>
              <button
                onClick={() => { setSelectedCourse(null); setActiveModal('REGISTER'); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#ff8c1a] to-amber-500 hover:from-[#e67a0d] hover:to-amber-600 shadow-lg shadow-[#ff8c1a]/25 transition-all transform hover:-translate-y-0.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{t('navRegister')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => setLang(lang === 'en' ? 'ka' : 'en')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
              isDark ? 'border-white/20 text-white' : 'border-slate-300 text-slate-800'
            }`}
          >
            {lang === 'en' ? '🇬🇪 KA' : '🇬🇧 EN'}
          </button>
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg border ${isDark ? 'border-white/10 text-amber-400' : 'border-slate-300 text-slate-700'}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg border ${isDark ? 'border-white/10 text-white' : 'border-slate-300 text-slate-900'}`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={`md:hidden border-t px-4 py-6 space-y-4 ${
            isDark ? 'bg-[#0b0c10] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex flex-col space-y-2">
            {[
              { id: 'home', label: t('navHome') },
              { id: 'courses', label: t('navCourses') },
              { id: 'about', label: t('navAbout') },
              { id: 'faq', label: t('navFaq') },
              { id: 'contact', label: t('navContact') },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  activeSection === item.id
                    ? 'bg-[#ff8c1a] text-white'
                    : isDark ? 'hover:bg-white/10 text-gray-300' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <button
                    onClick={() => handleNavClick('admin')}
                    className="w-full py-3 rounded-xl text-sm font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center gap-2"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>{t('navAdmin')}</span>
                  </button>
                )}
                <button
                  onClick={() => handleNavClick('dashboard')}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-white/10 text-white border border-white/20 flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#ff8c1a]" />
                  <span>{t('navDashboard')}</span>
                </button>
                <button
                  onClick={() => { logout(); handleNavClick('home'); }}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t('navLogout')}</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => { setMobileMenuOpen(false); setSelectedCourse(null); setActiveModal('LOGIN'); }}
                  className={`py-3 rounded-xl text-sm font-bold border text-center ${
                    isDark ? 'border-white/20 text-white' : 'border-slate-300 text-slate-800'
                  }`}
                >
                  {t('navLogin')}
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); setSelectedCourse(null); setActiveModal('REGISTER'); }}
                  className="py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-[#ff8c1a] to-amber-500 text-white text-center shadow-lg shadow-[#ff8c1a]/20"
                >
                  {t('navRegister')}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </header>
  );
};
