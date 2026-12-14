/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CoursesSection } from './components/CoursesSection';
import { CourseDetailPage } from './components/CourseDetailPage';
import { AuthModals } from './components/AuthModals';
import { PaymentModal } from './components/PaymentModal';
import { ComingSoonModal } from './components/ComingSoonModal';
import { Dashboard } from './components/Dashboard';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { CertificateModal } from './components/CertificateModal';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requireAdmin?: boolean }> = ({
  children,
  requireAdmin = false,
}) => {
  const { user, openAuthModal } = useApp();

  useEffect(() => {
    if (!user) {
      openAuthModal('login');
    }
  }, [user, openAuthModal]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const MainApp: React.FC = () => {
  const { theme } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [certVerifyModalOpen, setCertVerifyModalOpen] = useState(false);
  const [initialVerifySerial, setInitialVerifySerial] = useState<string | undefined>(undefined);

  const activeSection = location.pathname === '/' ? 'home' : location.pathname.replace(/^\//, '');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyParam = params.get('verify');
    if (verifyParam) {
      setInitialVerifySerial(verifyParam);
      setCertVerifyModalOpen(true);
    }
  }, []);

  const handleNavigate = (sectionId: string) => {
    navigate(sectionId === 'home' ? '/' : `/${sectionId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-[#ff8c1a] selection:text-white transition-colors duration-300 ${
      isDark ? 'bg-[#0b0c10] text-gray-100' : 'bg-[#f8f9fb] text-slate-900'
    }`}>
      {/* Sticky Navbar */}
      <Navbar onNavigate={handleNavigate} activeSection={activeSection} />

      {/* Main Content Area */}
      <main className="flex-grow">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HeroSection onExplore={() => {
                  const el = document.getElementById('courses');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }} />
                <CoursesSection />
                <AboutSection />
                <FaqSection />
                <ContactSection />
              </>
            }
          />
          <Route path="/courses" element={<div className="pt-6"><CoursesSection /></div>} />
          <Route path="/about" element={<div className="pt-6"><AboutSection /></div>} />
          <Route path="/faq" element={<div className="pt-6"><FaqSection /></div>} />
          <Route path="/contact" element={<div className="pt-6"><ContactSection /></div>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminPanel />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenVerifyCert={() => {
          setInitialVerifySerial(undefined);
          setCertVerifyModalOpen(true);
        }}
      />

      {/* Interactive Modals */}
      <AuthModals />
      <PaymentModal />
      <ComingSoonModal />
      <CourseDetailPage />
      <CertificateModal
        isOpen={certVerifyModalOpen}
        initialSerial={initialVerifySerial}
        onClose={() => setCertVerifyModalOpen(false)}
      />

      {/* Global Toasts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

