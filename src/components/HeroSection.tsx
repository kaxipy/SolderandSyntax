import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Play, RotateCcw, ArrowRight, ShieldCheck, Code2, Cpu, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const DEFAULT_PYTHON_SNIPPET = `# Editable Python Playground
student = "Future Engineer"
course = "Python From Scratch to Pro"
modules = 4

print("Initializing Solder & Syntax Python runner...")
print(f"Welcome, {student}!")
print(f"Track: {course} ({modules} modules)")

for step in range(1, 4):
    print(f"  [Step {step}] Building real project #{step}")

print("Done! Edit this code and click Run.")`;

const DEFAULT_JS_SNIPPET = `// Editable JavaScript Sandbox (runs in Web Worker)
const student = { name: "Future Engineer", track: "Fullstack JS" };
const lessons = ["ES6+", "TypeScript", "React", "Express APIs"];

console.log("Booting live JavaScript Web Worker...");
console.log("Student:", student.name, "| Track:", student.track);

lessons.forEach((topic, i) => {
  console.log(\`  \${i + 1}. Mastering \${topic}\`);
});

console.log("Total modules:", lessons.length);`;

/** Safe client-side mini Python runner for print, vars, f-strings, math & range loops. */
function runMiniPython(source: string): { output: string; isError: boolean } {
  const lines = source.split(/\r?\n/);
  const env: Record<string, any> = {};
  const logs: string[] = [];

  const evalExpr = (raw: string): any => {
    const expr = raw.trim();
    if (!expr) return undefined;
    // f-string
    const fMatch = expr.match(/^f(["'])([\s\S]*)\1$/);
    if (fMatch) {
      return fMatch[2].replace(/\{([^}]+)\}/g, (_, inner) => String(evalExpr(inner)));
    }
    // quoted string
    const strMatch = expr.match(/^(["'])([\s\S]*)\1$/);
    if (strMatch) return strMatch[2];
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (Object.prototype.hasOwnProperty.call(env, expr)) return env[expr];
    // simple + / - / * / / arithmetic over numbers/vars
    const arith = expr.split(/(\s*[+\-*/%]\s*)/);
    if (arith.length >= 3) {
      let acc = evalExpr(arith[0]);
      for (let i = 1; i < arith.length; i += 2) {
        const op = arith[i].trim();
        const rhs = evalExpr(arith[i + 1]);
        if (op === '+') acc = (typeof acc === 'string' || typeof rhs === 'string') ? String(acc) + String(rhs) : Number(acc) + Number(rhs);
        else if (op === '-') acc = Number(acc) - Number(rhs);
        else if (op === '*') acc = Number(acc) * Number(rhs);
        else if (op === '/') acc = Number(acc) / Number(rhs);
        else if (op === '%') acc = Number(acc) % Number(rhs);
      }
      return acc;
    }
    return expr;
  };

  const execLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const printMatch = trimmed.match(/^print\(([\s\S]*)\)$/);
    if (printMatch) {
      const inner = printMatch[1].trim();
      if (!inner) {
        logs.push('');
        return;
      }
      // Split top-level comma args
      const args: string[] = [];
      let cur = '';
      let quote: string | null = null;
      for (let i = 0; i < inner.length; i++) {
        const ch = inner[i];
        if ((ch === '"' || ch === "'") && inner[i - 1] !== '\\') {
          quote = quote === ch ? null : (quote || ch);
        }
        if (ch === ',' && !quote) {
          args.push(cur);
          cur = '';
        } else {
          cur += ch;
        }
      }
      if (cur) args.push(cur);
      logs.push(args.map(a => String(evalExpr(a))).join(' '));
      return;
    }
    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=\s*([\s\S]+)$/);
    if (assignMatch) {
      env[assignMatch[1]] = evalExpr(assignMatch[2]);
    }
  };

  try {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const forMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\):$/);
      if (forMatch) {
        const varName = forMatch[1];
        const parts = forMatch[2].split(',').map(p => Number(evalExpr(p)));
        const start = parts.length === 1 ? 0 : parts[0];
        const stop = parts.length === 1 ? parts[0] : parts[1];
        const body: string[] = [];
        let j = i + 1;
        while (j < lines.length && (/^\s+/.test(lines[j]) || !lines[j].trim())) {
          if (lines[j].trim()) body.push(lines[j]);
          j++;
        }
        for (let k = start; k < Math.min(stop, start + 100); k++) {
          env[varName] = k;
          for (const b of body) execLine(b);
        }
        i = j - 1;
        continue;
      }
      execLine(line);
    }
    return {
      output: logs.length > 0 ? logs.join('\n') : '(No output — use print(...) to log values)',
      isError: false
    };
  } catch (err: any) {
    return { output: `Python Error: ${err?.message || String(err)}`, isError: true };
  }
}

/** Execute real JavaScript inside an isolated Web Worker with a 2s timeout. */
function runJavaScriptInWorker(code: string): Promise<{ output: string; isError: boolean }> {
  return new Promise((resolve) => {
    const workerSource = `
      self.onmessage = async (e) => {
        const logs = [];
        const fmt = (v) => {
          if (typeof v === 'string') return v;
          try { return JSON.stringify(v); } catch { return String(v); }
        };
        const console = {
          log: (...args) => logs.push(args.map(fmt).join(' ')),
          warn: (...args) => logs.push('[warn] ' + args.map(fmt).join(' ')),
          error: (...args) => logs.push('[error] ' + args.map(fmt).join(' '))
        };
        try {
          const AsyncFn = Object.getPrototypeOf(async function(){}).constructor;
          const fn = new AsyncFn('console', e.data);
          const result = await fn(console);
          if (result !== undefined) logs.push('=> ' + fmt(result));
          self.postMessage({ output: logs.join('\\n') || '(Executed with no console output)', isError: false });
        } catch (err) {
          self.postMessage({ output: (err && err.stack) ? String(err.message) : String(err), isError: true });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ output: 'Execution timed out after 2000ms.', isError: true });
    }, 2000);

    worker.onmessage = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(ev.data);
    };

    worker.onerror = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ output: `Runtime Error: ${ev.message}`, isError: true });
    };

    worker.postMessage(code);
  });
}

interface HeroSectionProps {
  onExplore: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExplore }) => {
  const { theme, t, openPayment, courses } = useApp();
  const isDark = theme === 'dark';

  const [codeLang, setCodeLang] = useState<'python' | 'js'>('js');
  const [pythonCode, setPythonCode] = useState(DEFAULT_PYTHON_SNIPPET);
  const [jsCode, setJsCode] = useState(DEFAULT_JS_SNIPPET);
  const [output, setOutput] = useState<string | null>(null);
  const [outputError, setOutputError] = useState(false);
  const [execTimeMs, setExecTimeMs] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRunCode = async () => {
    setIsRunning(true);
    const started = performance.now();
    if (codeLang === 'js') {
      const res = await runJavaScriptInWorker(jsCode);
      setExecTimeMs(Math.round(performance.now() - started));
      setOutput(res.output);
      setOutputError(res.isError);
    } else {
      const res = runMiniPython(pythonCode);
      setExecTimeMs(Math.round(performance.now() - started));
      setOutput(res.output);
      setOutputError(res.isError);
    }
    setIsRunning(false);
  };

  const handleResetCode = () => {
    if (codeLang === 'js') setJsCode(DEFAULT_JS_SNIPPET);
    else setPythonCode(DEFAULT_PYTHON_SNIPPET);
    setOutput(null);
    setOutputError(false);
  };

  const handleEnrollHero = () => {
    const pythonCourse = courses.find(c => c.id === 'crs_python_001');
    if (pythonCourse) {
      openPayment(pythonCourse);
    } else {
      onExplore();
    }
  };

  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden">
      {/* Background glowing gradients & floating shapes */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#ff8c1a] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-[#4f46e5] opacity-[0.05] blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline, Subtitle, CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#ff8c1a]/30 bg-[#ff8c1a]/10 text-[#ff8c1a] text-xs font-bold uppercase tracking-wider shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-[#ff8c1a] animate-pulse"></span>
              <span>{t('heroBadge')}</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl font-bold leading-[1.1] tracking-tight">
              {t('heroHeadline')} <br />
              <span className="text-[#ff8c1a]">
                Solder & Syntax
              </span>
            </h1>

            {/* Subtitle */}
            <p className={`text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0 ${
              isDark ? 'text-zinc-400' : 'text-zinc-600'
            }`}>
              {t('heroSubtitle')}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleEnrollHero}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#ff8c1a] hover:bg-[#e67a0d] text-black font-bold text-base shadow-lg shadow-[#ff8c1a]/20 flex items-center justify-center gap-2.5 transition-all"
              >
                <span>{t('heroCtaEnroll')}</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onExplore}
                className={`w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base border transition-all flex items-center justify-center gap-2 ${
                  isDark
                    ? 'border-zinc-800 bg-zinc-900/50 backdrop-blur text-white hover:bg-zinc-800/50'
                    : 'border-zinc-300 bg-white/80 text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <Code2 className="w-5 h-5 text-[#ff8c1a]" />
                <span>{t('heroCtaExplore')}</span>
              </motion.button>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-zinc-500 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>100% Practical Coding</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#ff8c1a]" />
                <span>Verified QR Certificates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span>Direct Mentorship</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Code Editor */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden p-0.5 text-zinc-200 font-mono text-xs">
              <div className="bg-zinc-950 rounded-[14px] overflow-hidden">
                {/* Terminal Titlebar */}
                <div className="bg-zinc-900/50 px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/40 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/40 inline-block" />
                    <span className="ml-2 font-bold text-zinc-300 text-[11px] flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#ff8c1a]" />
                      <span>{codeLang === 'python' ? 'main.py — Python Mini-Runner' : 'index.js — Live Web Worker'}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => { setCodeLang('js'); setOutput(null); setOutputError(false); }}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                        codeLang === 'js' ? 'bg-[#ff8c1a] text-black' : 'bg-white/5 text-zinc-400 hover:text-white'
                      }`}
                    >
                      JavaScript
                    </button>
                    <button
                      onClick={() => { setCodeLang('python'); setOutput(null); setOutputError(false); }}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                        codeLang === 'python' ? 'bg-[#ff8c1a] text-black' : 'bg-white/5 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Python
                    </button>
                    <button
                      onClick={handleResetCode}
                      title="Reset snippet"
                      className="p-1 rounded bg-white/5 text-zinc-400 hover:text-white transition-all"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Editable Live Code Area */}
                <div className="bg-zinc-950 p-4">
                  <textarea
                    value={codeLang === 'js' ? jsCode : pythonCode}
                    onChange={e => codeLang === 'js' ? setJsCode(e.target.value) : setPythonCode(e.target.value)}
                    spellCheck={false}
                    rows={12}
                    aria-label="Interactive code editor"
                    className="w-full bg-transparent text-zinc-100 font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                  />
                </div>

                {/* Action bar / Terminal output */}
                <div className="bg-zinc-900/40 px-5 py-3 border-t border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[11px] text-zinc-400">
                      {codeLang === 'js' ? 'Real JS Web Worker sandbox (editable)' : 'Editable Python print/loop runner'}
                    </span>
                  </div>
                  <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className="px-4 py-1.5 rounded-lg bg-[#ff8c1a] hover:bg-[#e67a0d] text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#ff8c1a]/20 transition-all disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-black text-black" />
                    <span>{isRunning ? 'Running...' : t('editorRunBtn')}</span>
                  </button>
                </div>

                {/* Live Output Drawer */}
                {output !== null && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`bg-zinc-950 p-4 border-t border-zinc-800 font-mono text-xs whitespace-pre-wrap ${
                      outputError ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    <div className="text-[10px] text-zinc-500 mb-1 uppercase tracking-wider font-bold flex items-center justify-between">
                      <span>Terminal Output:</span>
                      {execTimeMs !== null && <span>{execTimeMs}ms</span>}
                    </div>
                    {output}
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
