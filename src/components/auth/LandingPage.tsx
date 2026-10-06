import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Scale,
  Brain,
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Lock,
  Mail,
  User,
  KeyRound,
  Library,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { login, signup, resetPassword, loginAsDemoStudent } = useAuth();

  const [authMode, setAuthMode] = useState<'none' | 'login' | 'signup' | 'reset'>('none');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('Faculty of Law');
  const [course, setCourse] = useState('LLB Law (Hons)');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.success) {
      setError(res.error || 'Login failed');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signup(name, email, password, university, course);
    setLoading(false);
    if (!res.success) {
      setError(res.error || 'Signup failed');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    const res = await resetPassword(email);
    setLoading(false);
    setSuccessMsg(res.message);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-amber-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-xl tracking-tight text-white">Study Intelligence</span>
                <span className="text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Academic & Legal AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans hidden sm:block">Personal Knowledge & Adaptive Research Workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loginAsDemoStudent}
              className="px-4 py-2 text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 rounded-xl transition flex items-center gap-1.5 shadow-sm"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Try Law Student Demo</span>
            </button>
            <button
              onClick={() => {
                setAuthMode('login');
                setError(null);
              }}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-xl hover:bg-slate-900 transition"
            >
              Log In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setError(null);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition shadow-md shadow-indigo-600/20"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 pt-16 pb-20 w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Designed for University Law Students & High-Stakes Researchers</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white tracking-tight leading-[1.15] mb-6">
            Where Personal Knowledge Meets Deep Legal Intelligence
          </h1>

          <p className="text-lg text-slate-300 leading-relaxed font-sans mb-8">
            A comprehensive learning workspace combining multimodal handwritten note ingestion, Perplexity-style deep web research, Socratic AI tutoring, and verified legal authorities.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={loginAsDemoStudent}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 transition group"
            >
              <span>Explore Law Student Workspace</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setError(null);
              }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-medium text-sm transition"
            >
              Create Free Account
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <Scale className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif text-white mb-2">Legal Research Rigour</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Distinguishes primary binding authorities (UK Supreme Court, Court of Appeal, Acts of Parliament) from secondary commentary. Never fabricates citations.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-400/90 font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Westlaw & Lexis+ Direct Query Bridge</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif text-white mb-2">Adaptive Socratic Tutor</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Tutors step-by-step rather than just giving answers. Quizzes your retention, identifies knowledge gaps, and dynamically updates your study syllabus.
            </p>
            <div className="flex items-center gap-2 text-xs text-indigo-400/90 font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Automated 8-Week Learning Syllabus</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif text-white mb-2">Multimodal NotebookLM Experience</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Upload photos of handwritten lecture notes, diagrams, slides, or PDFs. Gemini 3.8 Flash extracts text, infers topics, and indexes it into your private library.
            </p>
            <div className="flex items-center gap-2 text-xs text-purple-400/90 font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Preserves Handwritten Notes & Diagram Context</span>
            </div>
          </div>
        </div>

        {/* Live Workspace Preview Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 md:p-8 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">
                <span>Active University Student Workspace</span>
                <span>•</span>
                <span className="text-emerald-400">Strict Data Isolation</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-white">Private Knowledge Repository</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loginAsDemoStudent}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium flex items-center gap-2 transition"
              >
                <span>Launch Interactive Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 mb-1">Pre-Loaded Module</div>
              <div className="font-semibold text-white">Contract Law (LLB)</div>
              <div className="text-xs text-amber-400 font-mono mt-2">78% Mastery • Consideration</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 mb-1">Uploaded Learning Items</div>
              <div className="font-semibold text-white">Handwritten Notes & Digests</div>
              <div className="text-xs text-indigo-400 font-mono mt-2">4 Verified High-Yield Files</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 mb-1">Deep Research Engine</div>
              <div className="font-semibold text-white">Live Search & Citations</div>
              <div className="text-xs text-emerald-400 font-mono mt-2">BAILII & UK Supreme Court</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <div className="text-xs text-slate-400 mb-1">Work Workspace</div>
              <div className="font-semibold text-white">Separate Professional Mode</div>
              <div className="text-xs text-purple-400 font-mono mt-2">Legal Memos & Briefs</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-8 text-center text-xs text-slate-500">
        <p>© 2026 Study Intelligence. Academic & Legal AI Architecture.</p>
      </footer>

      {/* Authentication Modal */}
      {authMode !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 relative text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <Scale className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg font-serif font-bold text-white">
                  {authMode === 'login' && 'Log In to Study Intelligence'}
                  {authMode === 'signup' && 'Create Your Private Workspace'}
                  {authMode === 'reset' && 'Reset Account Password'}
                </h3>
              </div>
              <button
                onClick={() => setAuthMode('none')}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                {successMsg}
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alexandra.vance@lawschool.ac.uk"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setAuthMode('reset')}
                      className="text-xs text-indigo-400 hover:text-indigo-300"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition shadow-md shadow-indigo-600/20"
                >
                  {loading ? 'Authenticating...' : 'Log In'}
                </button>

                <div className="pt-2 text-center text-xs text-slate-400">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="text-indigo-400 font-semibold hover:underline"
                  >
                    Sign up
                  </button>
                </div>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alexandra Vance"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.ac.uk"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">University / Faculty</label>
                  <div className="relative">
                    <Library className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="Faculty of Law"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition shadow-md shadow-indigo-600/20"
                >
                  {loading ? 'Creating Workspace...' : 'Sign Up & Start Studying'}
                </button>

                <div className="pt-2 text-center text-xs text-slate-400">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="text-indigo-400 font-semibold hover:underline"
                  >
                    Log in
                  </button>
                </div>
              </form>
            )}

            {authMode === 'reset' && (
              <form onSubmit={handleReset} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Enter your email address. We will verify your account and provide a reset password.
                </p>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.ac.uk"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition"
                >
                  {loading ? 'Processing...' : 'Send Password Reset'}
                </button>

                <div className="pt-2 text-center text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="text-indigo-400 font-semibold hover:underline"
                  >
                    Back to Log In
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
