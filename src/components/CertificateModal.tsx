import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Award, CheckCircle2, X, Search, Printer, ShieldCheck, AlertCircle } from 'lucide-react';
import { Certificate, VerifiedCertificate } from '../types';

interface CertificateModalProps {
  isOpen: boolean;
  initialSerial?: string;
  certificate?: Certificate | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  initialSerial,
  certificate,
  onClose
}) => {
  const { user, courses, lang, theme } = useApp();
  const isDark = theme === 'dark';

  const [serialInput, setSerialInput] = useState(initialSerial || '');
  const [verified, setVerified] = useState<VerifiedCertificate | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerify = async (serial: string) => {
    if (!serial.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setVerified(null);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(serial.trim())}`);
      const data = await res.json();
      setLoading(false);
      if (res.ok && data.valid) {
        setVerified(data);
      } else {
        setErrorMsg(data.error || 'Certificate serial number not found.');
      }
    } catch {
      setLoading(false);
      setErrorMsg('Network error verifying certificate.');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (certificate) {
      setSerialInput(certificate.certificateNumber);
      const course = courses.find(c => c.id === certificate.courseId);
      setVerified({
        valid: true,
        certificateNumber: certificate.certificateNumber,
        issueDate: certificate.issueDate,
        studentName: user?.name || 'Verified Student',
        courseId: certificate.courseId,
        courseTitle: course?.titleEn || 'Programming Mastery',
        courseTitleKa: course?.titleKa || 'პროგრამირების კურსი',
        category: course?.category || 'Software Engineering',
        instructorName: course?.instructorName || 'Solder & Syntax Faculty'
      });
      setErrorMsg(null);
    } else if (initialSerial) {
      setSerialInput(initialSerial);
      runVerify(initialSerial);
    } else {
      setSerialInput('');
      setVerified(null);
      setErrorMsg(null);
    }
  }, [isOpen, certificate?.id, initialSerial]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerify(serialInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg overflow-y-auto">
      <div
        className={`relative w-full max-w-3xl rounded-3xl p-6 sm:p-8 border shadow-2xl my-auto ${
          isDark ? 'bg-[#12141d] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <button
          onClick={onClose}
          className={`print:hidden absolute top-5 right-5 p-2 rounded-full border transition-colors ${
            isDark ? 'border-white/10 hover:bg-white/10 text-gray-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Verification Search Bar */}
        <div className="print:hidden space-y-4 mb-6">
          <div className="flex items-center gap-2 text-[#ff8c1a] text-xs font-mono font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Certificate Verification Registry</span>
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight">Verify & Print Official Certificate</h3>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={serialInput}
              onChange={e => setSerialInput(e.target.value)}
              placeholder="Enter serial number (e.g. SNS-PY-2026-8894)"
              className={`flex-1 px-4 py-3 rounded-xl text-sm font-mono border focus:outline-none focus:ring-2 focus:ring-[#ff8c1a] ${
                isDark ? 'bg-black/40 border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-[#ff8c1a] hover:bg-[#e67a0d] text-black font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Checking...' : 'Verify Serial'}</span>
            </button>
          </form>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {verified && (
          <div className="space-y-4">
            {/* Printable Certificate Sheet */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#161824] via-[#10121a] to-[#1b1610] border-2 border-[#ff8c1a]/60 text-white relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-[#ff8c1a] font-mono text-xs font-bold uppercase tracking-widest">
                  <Award className="w-5 h-5" />
                  <span>Solder & Syntax Academy</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>VERIFIED</span>
                </span>
              </div>

              <div className="text-xs uppercase tracking-widest text-gray-400 font-mono mb-2">
                Certificate of Completion
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
                {verified.studentName}
              </h2>
              <p className="text-sm text-gray-300 mb-6">
                has successfully completed the engineering track:
              </p>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
                <div className="text-xl font-bold text-[#ff8c1a]">
                  {lang === 'ka' ? verified.courseTitleKa : verified.courseTitle}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Category: {verified.category} • Instructor: {verified.instructorName}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-4 border-t border-white/10">
                <div>
                  <span className="text-gray-500 block text-[10px]">SERIAL NUMBER</span>
                  <span className="text-[#ff8c1a] font-bold">{verified.certificateNumber}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 block text-[10px]">ISSUE DATE</span>
                  <span>{new Date(verified.issueDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="print:hidden flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff8c1a] to-amber-500 text-white font-bold text-xs flex items-center gap-2 shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
