import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { DeepResearchSession, Citation } from '../../types';
import { VerificationPanel } from '../verification/VerificationPanel';
import {
  Search,
  Sparkles,
  Scale,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  ArrowRight,
  Globe,
  HelpCircle,
  FileText,
  Clock,
  Layers,
  ShieldAlert,
  GraduationCap,
} from 'lucide-react';

export const DeepResearchView: React.FC = () => {
  const {
    researchSessions,
    addResearchSession,
    setSelectedCitation,
    materials,
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [jurisdiction, setJurisdiction] = useState('England & Wales (UK Common Law)');
  const [isLegal, setIsLegal] = useState(true);
  const [academicIntegrityMode, setAcademicIntegrityMode] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState<number>(0);
  const [activeSession, setActiveSession] = useState<DeepResearchSession | null>(
    researchSessions[0] || null
  );

  const stepsList = [
    'Analyzing research query & scope',
    'Decomposing into sub-questions',
    'Querying primary statutory & appellate authorities (BAILII / UKSC)',
    'Retrieving secondary treatises & law review commentary',
    'Cross-checking ratios & detecting judicial developments',
    'Synthesizing structured legal memorandum & citations',
  ];

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isResearching) return;

    setIsResearching(true);
    setResearchStep(0);

    // Simulate animated step progression while API request executes
    const stepInterval = setInterval(() => {
      setResearchStep((prev) => {
        if (prev < stepsList.length - 1) return prev + 1;
        return prev;
      });
    }, 1200);

    try {
      const userNotesContext = materials
        .slice(0, 3)
        .map((m) => `[Material: ${m.title}]\n${m.extractedText.slice(0, 600)}`)
        .join('\n\n');

      const res = await fetch('/api/deep-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          jurisdiction,
          isLegal,
          academicIntegrityMode,
          userNotes: userNotesContext,
        }),
      });

      clearInterval(stepInterval);
      setResearchStep(stepsList.length - 1);

      if (!res.ok) throw new Error('Deep research request failed');
      const data = await res.json();

      const newSession: DeepResearchSession = {
        id: `res-${Date.now()}`,
        query,
        jurisdiction,
        isLegal,
        createdAt: new Date().toISOString(),
        summary: data.summary || 'Deep research investigation completed.',
        subQuestions: data.subQuestions || [],
        findings: data.findings || [],
        citations: data.citations || [],
        conclusion: data.conclusion || 'Research analysis complete.',
        westlawQuery: data.westlawQuery,
        lexisQuery: data.lexisQuery,
        verificationReport: data.verificationReport,
      };

      addResearchSession(newSession);
      setActiveSession(newSession);
    } catch (err: any) {
      console.error(err);
      clearInterval(stepInterval);
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 max-w-5xl mx-auto w-full text-slate-100 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
          <Search className="w-3.5 h-3.5" />
          <span>Perplexity-Style Deep Academic & Legal Synthesis</span>
        </div>
        <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
          Deep Research Engine
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Multi-stage retrieval and authority verification. Differentiates binding precedent from commentary.
        </p>
      </div>

      {/* Query Form */}
      <form onSubmit={handleStartResearch} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Research Question / Doctrinal Issue:
          </label>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Enforceability of smart contracts under English common law; Scope of pure economic loss in negligence"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div>
              <span className="text-[11px] font-mono text-slate-400 mr-2">Target Jurisdiction:</span>
              <select
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="England & Wales (UK Common Law)">England & Wales (UK Common Law)</option>
                <option value="General Commonwealth / Comparative">General Commonwealth / Comparative</option>
                <option value="United States Federal / State">United States Federal / State</option>
                <option value="International Commercial Arbitration">International Commercial Arbitration</option>
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isLegal}
                onChange={(e) => setIsLegal(e.target.checked)}
                className="rounded border-slate-700 text-cyan-600 focus:ring-0 bg-slate-950"
              />
              <span className="font-semibold text-amber-400">Strict Legal Authority Mode</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={academicIntegrityMode}
                onChange={(e) => setAcademicIntegrityMode(e.target.checked)}
                className="rounded border-slate-700 text-indigo-500 focus:ring-0 bg-slate-950"
              />
              <span className="font-semibold text-indigo-300 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                Academic Integrity (Tier 1/2 Only)
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={!query.trim() || isResearching}
            className="w-full sm:w-auto px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition shadow-md shadow-cyan-600/20"
          >
            {isResearching ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-white" />
                <span>Deep Researching...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Execute Deep Research</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* LIVE PROGRESS STATUS DURING INVESTIGATION */}
      {isResearching && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4 animate-fade-in shadow-xl">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping"></div>
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
              Autonomous Deep Legal Investigation in Progress
            </h3>
          </div>

          <div className="space-y-2">
            {stepsList.map((step, idx) => {
              const isDone = idx < researchStep;
              const isCurrent = idx === researchStep;

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2.5 text-xs transition ${
                    isDone
                      ? 'text-emerald-400 font-medium'
                      : isCurrent
                      ? 'text-cyan-300 font-semibold animate-pulse'
                      : 'text-slate-600'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : isCurrent ? (
                    <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 animate-spin" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-700 flex items-center justify-center text-[10px] text-slate-600 shrink-0">
                      {idx + 1}
                    </span>
                  )}
                  <span>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVE RESEARCH BRIEF DISPLAY */}
      {activeSession && !isResearching && (
        <div className="space-y-8 animate-fade-in">
          {/* Institutional Law Library Quick Search Bridges (Westlaw / Lexis+) */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>University Subscription Research Bridges</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Execute institutional queries using your university credentials (no passwords stored).
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={activeSession.westlawQuery || `https://uk.westlaw.com/Search/Results.html?query=${encodeURIComponent(activeSession.query)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-700 hover:border-amber-500/50 text-amber-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <span>Search Westlaw</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <a
                href={activeSession.lexisQuery || `https://www.lexisnexis.co.uk/search?q=${encodeURIComponent(activeSession.query)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-700 hover:border-blue-500/50 text-blue-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <span>Search Lexis+</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Research Findings Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
            <div className="border-b border-slate-800 pb-5">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                <span>Jurisdiction: {activeSession.jurisdiction}</span>
                <span>•</span>
                <span>Verified Legal Record</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-white leading-snug">
                {activeSession.query}
              </h2>
            </div>

            {/* Executive Summary */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <div className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-1.5 font-semibold">
                Executive Synthesis & Ratio:
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-sans">
                {activeSession.summary}
              </p>
            </div>

            {/* Sub-Questions Breakout */}
            {activeSession.subQuestions?.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                  Decomposed Legal Issues Examined:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {activeSession.subQuestions.map((sq, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                      <span className="font-mono text-cyan-400 mr-1.5">{i + 1}.</span>
                      {sq}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Structured Findings */}
            <div className="space-y-6">
              {activeSession.findings.map((f, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="font-serif font-bold text-lg text-white text-indigo-200">
                    {f.heading}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                    {f.content}
                  </p>
                </div>
              ))}
            </div>

            {/* Conclusion */}
            {activeSession.conclusion && (
              <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-900/40">
                <div className="text-xs font-mono text-indigo-400 uppercase tracking-wider mb-1 font-semibold">
                  Judicial & Doctrinal Conclusion:
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-serif">
                  {activeSession.conclusion}
                </p>
              </div>
            )}

            {/* High-Confidence Evidence & Verification Layer */}
            {activeSession.verificationReport && (
              <VerificationPanel
                report={activeSession.verificationReport}
                academicIntegrityMode={academicIntegrityMode}
              />
            )}

            {/* Verified Sources & Citations Section */}
            <div className="pt-6 border-t border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400">
                  <Scale className="w-4 h-4" />
                  <h3 className="font-serif font-bold text-base text-white">
                    Cited Authorities & Reference Library ({activeSession.citations.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">Strict Non-Hallucination Standard</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeSession.citations.map((cite) => (
                  <div
                    key={cite.id}
                    onClick={() => setSelectedCitation(cite)}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-950 cursor-pointer transition space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold bg-slate-900 text-amber-400 border border-slate-800">
                        [{cite.id}] {cite.sourceType.replace('_', ' ')}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                    </div>

                    <div className="font-semibold text-xs text-white group-hover:text-cyan-300 transition">
                      {cite.title}
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                      "{cite.excerpt}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
