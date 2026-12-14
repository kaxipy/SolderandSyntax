import React from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Github, Linkedin, Twitter, Mail, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenVerifyCert: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenVerifyCert }) => {
  const { theme, t, lang, setLang } = useApp();
  const isDark = theme === 'dark';

  return (
    <footer className={`border-t transition-colors ${
      isDark ? 'bg-[#0a0a0a]/90 border-white/5 text-white' : 'bg-slate-900 border-slate-800 text-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div 
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#ff8c1a] flex items-center justify-center shadow-md text-black">
                <Terminal className="w-5 h-5 text-black" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                Solder <span className="text-[#ff8c1a]">&</span> Syntax
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              {t('footerDesc')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#ff8c1a] hover:text-black hover:border-[#ff8c1a] transition-all">
                <Github className="w-4 h-4 text-zinc-300" />
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#ff8c1a] hover:text-black hover:border-[#ff8c1a] transition-all">
                <Linkedin className="w-4 h-4 text-zinc-300" />
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#ff8c1a] hover:text-black hover:border-[#ff8c1a] transition-all">
                <Twitter className="w-4 h-4 text-zinc-300" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t('footerLinks')}</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">{t('navHome')}</button>
              </li>
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors">{t('navCourses')}</button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors">{t('navAbout')}</button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">{t('navFaq')}</button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors">{t('navContact')}</button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Language */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t('footerLegal')}</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><button onClick={onOpenVerifyCert} className="hover:text-[#ff8c1a] transition-colors font-semibold text-zinc-200">Verify Certificate</button></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">{t('privacyPolicy')}</a></li>
              <li><a href="#terms" className="hover:text-white transition-colors">{t('termsOfService')}</a></li>
            </ul>
            <div className="pt-4">
              <span className="text-[11px] text-zinc-500 block mb-1 uppercase tracking-wider font-bold">SWITCH LANGUAGE:</span>
              <div className="flex bg-zinc-900 rounded-full p-1 border border-zinc-800 inline-flex">
                <button
                  onClick={() => setLang('en')}
                  className={`px-3 py-1 rounded-full text-xs transition-all ${
                    lang === 'en' ? 'bg-[#ff8c1a] text-black font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  🇬🇧 EN
                </button>
                <button
                  onClick={() => setLang('ka')}
                  className={`px-3 py-1 rounded-full text-xs transition-all ${
                    lang === 'ka' ? 'bg-[#ff8c1a] text-black font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  🇬🇪 KA
                </button>
              </div>
            </div>
          </div>

          {/* Col 4: Support */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Online Support Desk</h4>
            <div className="space-y-2 text-xs text-zinc-400 font-mono">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#ff8c1a] shrink-0" />
                <span>support@solderandsyntax.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-medium">
          <p>{t('copyright')}</p>
          <a
            href="https://www.tbceducation.ge/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:border-[#00aeef]/50 hover:bg-[#00aeef]/10 transition-colors text-zinc-300 hover:text-white"
            aria-label="TBC Education"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="#00aeef" strokeWidth="2.2" />
              <path d="M8 12h8M12 8v8" stroke="#00aeef" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className="font-semibold tracking-wide">TBC Education</span>
          </a>
          <p className="flex items-center gap-1 font-mono">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-[#ff8c1a] fill-[#ff8c1a]" />
            <span>by Solder & Syntax Team</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
