import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { NavTab } from '../layout/Sidebar';
import {
  Sparkles,
  ArrowRight,
  Upload,
  CalendarDays,
  Search,
  GraduationCap,
  MessageSquare,
  FileText,
  Clock,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Scale,
  BrainCircuit,
  Image as ImageIcon,
} from 'lucide-react';

interface DashboardProps {
  setActiveTab: (tab: NavTab) => void;
  onOpenUpload: () => void;
  onStartSearch: (query: string) => void;
  onSelectTopicForTutor: (topic: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  setActiveTab,
  onOpenUpload,
  onStartSearch,
  onSelectTopicForTutor,
}) => {
  const { currentUser } = useAuth();
  const { materials, syllabus, researchSessions, setSelectedCitation } = useWorkspace();
  const [askInput, setAskInput] = useState('');

  // Greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  // Calculate syllabus progress
  const totalWeeks = syllabus.weeks.length || 1;
  const completedWeeks = syllabus.weeks.filter((w) => w.completed).length;
  const progressPercent = Math.round((completedWeeks / totalWeeks) * 100);

  // Active topic is first incomplete week or first week
  const activeWeek = syllabus.weeks.find((w) => !w.completed) || syllabus.weeks[0];

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askInput.trim()) return;
    onStartSearch(askInput);
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-6xl mx-auto w-full text-slate-100 space-y-10">
      {/* Header Greeting & Query Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
              {greeting}, {currentUser?.name?.split(' ')[0] || 'Scholar'}.
            </h1>
            <p className="text-sm text-slate-400">
              {currentUser?.course} • {currentUser?.university}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Provider-Agnostic Hybrid RAG & Vector Engine</span>
          </div>
        </div>

        {/* Global Action Bar */}
        <form onSubmit={handleAskSubmit} className="relative mt-2">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-slate-500 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={askInput}
              onChange={(e) => setAskInput(e.target.value)}
              placeholder="Ask anything, search legal authorities, or analyze your notes..."
              className="w-full pl-12 pr-28 py-3.5 bg-slate-900/90 border border-slate-800 focus:border-indigo-500 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none shadow-xl shadow-black/20 transition"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Ask AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Quick Actions Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mr-1">Quick Actions:</span>
          
          <button
            onClick={onOpenUpload}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Upload Material</span>
          </button>

          <button
            onClick={() => setActiveTab('syllabus')}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition"
          >
            <CalendarDays className="w-3.5 h-3.5 text-amber-400" />
            <span>Generate Study Plan</span>
          </button>

          <button
            onClick={() => setActiveTab('deep-research')}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition"
          >
            <BrainCircuit className="w-3.5 h-3.5 text-cyan-400" />
            <span>Start Deep Research</span>
          </button>

          <button
            onClick={() => {
              onSelectTopicForTutor(activeWeek?.title || 'Contract Law');
              setActiveTab('tutor');
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition"
          >
            <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
            <span>Quiz Me</span>
          </button>

          <button
            onClick={() => {
              if (materials[0]) {
                onStartSearch(`Summarise this material: ${materials[0].title}`);
              } else {
                setActiveTab('chat');
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>Summarise Material</span>
          </button>
        </div>
      </div>

      {/* Main Focus: CONTINUE LEARNING & ADAPTIVE STUDY */}
      <section className="rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950 p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 uppercase tracking-wider mb-1 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>YOUR ADAPTIVE STUDY PLAN</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-white">
              {syllabus.courseTitle || 'Contract Law'}
            </h2>
          </div>

          <button
            onClick={() => setActiveTab('syllabus')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition"
          >
            <span>View Full Syllabus</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar visual */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Curriculum Mastery Progress</span>
            <span className="font-mono font-bold text-white">{progressPercent}% Completed</span>
          </div>
          <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-amber-400 rounded-full transition-all duration-700 shadow-sm"
              style={{ width: `${Math.max(progressPercent, 12)}%` }}
            ></div>
          </div>
        </div>

        {/* Next Topic & Recommendation Box */}
        {activeWeek && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400 uppercase mb-1">Current Study Focus:</div>
              <div className="font-serif font-bold text-lg text-white mb-1">
                Week {activeWeek.weekNumber}: {activeWeek.title}
              </div>
              <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                Key Authorities: {activeWeek.keyAuthorities.slice(0, 2).join(', ')}
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    onSelectTopicForTutor(activeWeek.title);
                    setActiveTab('tutor');
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Resume Tutor Session (35 mins)</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <div className="text-[11px] font-mono text-amber-400 uppercase mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Tutor Recommendation:</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {syllabus.adaptiveRecommendation ||
                  'Review the distinction between executed and executory consideration, and test your understanding of Williams v Roffey Bros.'}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => {
                    onSelectTopicForTutor('Consideration: Executed vs Executory');
                    setActiveTab('tutor');
                  }}
                  className="text-xs font-medium text-amber-400 hover:underline"
                >
                  Review Doctrinal Distinction →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Grid: RECENT MATERIALS & RECENT RESEARCH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Materials */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <h2 className="font-serif font-bold text-lg text-white">Recent Learning Materials</h2>
            </div>
            <button
              onClick={() => setActiveTab('materials')}
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              View All ({materials.length})
            </button>
          </div>

          <div className="space-y-3">
            {materials.slice(0, 3).map((mat) => (
              <div
                key={mat.id}
                onClick={() => setActiveTab('materials')}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 transition cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2">
                    {mat.type === 'image' ? (
                      <ImageIcon className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                    )}
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition truncate">
                      {mat.title}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                    {mat.subject}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                  {mat.summary}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="text-slate-400">{mat.source}</span>
                  <div className="flex items-center gap-1.5 text-indigo-400 opacity-0 group-hover:opacity-100 transition">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Research Sessions */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-400" />
              <h2 className="font-serif font-bold text-lg text-white">Recent Deep Research</h2>
            </div>
            <button
              onClick={() => setActiveTab('deep-research')}
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              New Research
            </button>
          </div>

          <div className="space-y-3">
            {researchSessions.length > 0 ? (
              researchSessions.slice(0, 3).map((session) => (
                <div
                  key={session.id}
                  onClick={() => setActiveTab('deep-research')}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 transition cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition line-clamp-1">
                      {session.query}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
                      {session.citations.length} Citations
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                    {session.summary}
                  </p>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono">{session.jurisdiction}</span>
                    <div className="flex items-center gap-1 text-cyan-400">
                      <span>View Brief</span>
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center rounded-xl bg-slate-900/40 border border-slate-800/60 text-slate-400 text-xs">
                No deep research sessions yet. Enter a query to launch Perplexity-style verified legal research.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
