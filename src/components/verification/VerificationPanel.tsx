import React, { useState } from 'react';
import { VerificationReport, VerifiedClaim } from '../../types';
import { TierBadge, StatusBadge, ConfidenceScoreBadge } from './EvidenceBadge';
import { EvidenceInspectorModal } from './EvidenceInspectorModal';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Scale,
  BookOpen,
  ExternalLink,
  Layers,
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  GraduationCap,
} from 'lucide-react';

interface VerificationPanelProps {
  report?: VerificationReport | null;
  onReauditStrict?: () => void;
  academicIntegrityMode?: boolean;
}

export const VerificationPanel: React.FC<VerificationPanelProps> = ({
  report,
  onReauditStrict,
  academicIntegrityMode = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<VerifiedClaim | null>(null);
  const [filter, setFilter] = useState<'all' | 'SUPPORTED' | 'UNVERIFIED' | 'CONTRADICTED'>('all');
  const [activeTab, setActiveTab] = useState<'claims' | 'authorities' | 'contradictions'>('claims');

  if (!report) {
    return null;
  }

  const filteredClaims = (report.claims || []).filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'SUPPORTED') return c.status === 'SUPPORTED' || c.status === 'PARTIALLY_SUPPORTED';
    if (filter === 'UNVERIFIED') return c.status === 'UNVERIFIED' || c.status === 'UNSUPPORTED';
    if (filter === 'CONTRADICTED') return c.status === 'CONTRADICTED';
    return true;
  });

  return (
    <div className="mt-4 rounded-xl border border-neutral-700/60 bg-neutral-900/70 overflow-hidden shadow-lg transition-all">
      {/* Top Banner / Summary */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-neutral-800/40 select-none transition"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-neutral-200 tracking-wide uppercase">
              Evidence & Verification Layer
            </span>
          </div>

          <ConfidenceScoreBadge
            confidence={report.overallConfidence}
            score={report.confidenceScore}
          />

          {report.academicIntegrityMode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-950/60 border border-indigo-500/40 text-indigo-300">
              <GraduationCap className="w-3 h-3 text-indigo-400" />
              <span>Academic Integrity: Strict</span>
            </span>
          )}

          {/* Quick claim metrics */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-400 font-mono">
            <span className="text-emerald-400 font-medium">✓ {report.supportedCount} Supported</span>
            {report.unverifiedCount > 0 && (
              <span className="text-yellow-400 font-medium">? {report.unverifiedCount} Unverified</span>
            )}
            {report.contradictedCount > 0 && (
              <span className="text-rose-400 font-medium">✕ {report.contradictedCount} Contradicted</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-xs text-neutral-400 flex items-center gap-1 hover:text-neutral-200 transition"
          >
            <span>{isExpanded ? 'Hide Evidence Audit' : 'Audit Claims & Tiers'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Assignment Warning Banner */}
      {report.assignmentWarning && (
        <div className="px-4 py-2.5 bg-amber-950/30 border-t border-b border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200/90">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5 text-amber-300">
              University Academic Integrity Advisory:
            </span>
            <span>{report.assignmentWarning}</span>
          </div>
        </div>
      )}

      {/* Expanded Content Panel */}
      {isExpanded && (
        <div className="p-4 border-t border-neutral-800 space-y-4 text-xs">
          {/* Summary & Tiers Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Tier 1 Primary Box */}
            <div className="p-3 rounded-lg bg-neutral-950/50 border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-neutral-400 block font-mono">TIER 1 (PRIMARY)</span>
                <span className="text-base font-bold text-emerald-400">
                  {report.tierCounts?.primary || 0}
                </span>
                <span className="text-[10px] text-neutral-500 block">Statutes & Judgments</span>
              </div>
              <Scale className="w-5 h-5 text-emerald-500/40" />
            </div>

            {/* Tier 2 Secondary Box */}
            <div className="p-3 rounded-lg bg-neutral-950/50 border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-neutral-400 block font-mono">TIER 2 (SECONDARY)</span>
                <span className="text-base font-bold text-blue-400">
                  {report.tierCounts?.secondary || 0}
                </span>
                <span className="text-[10px] text-neutral-500 block">Treatises & Reviews</span>
              </div>
              <BookOpen className="w-5 h-5 text-blue-500/40" />
            </div>

            {/* Tier 3 General Box */}
            <div className="p-3 rounded-lg bg-neutral-950/50 border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-neutral-400 block font-mono">TIER 3 (GENERAL)</span>
                <span className="text-base font-bold text-amber-400">
                  {report.tierCounts?.general || 0}
                </span>
                <span className="text-[10px] text-neutral-500 block">Legal Portals & Web</span>
              </div>
              <ExternalLink className="w-5 h-5 text-amber-500/40" />
            </div>

            {/* Tier 4 Unverified Box */}
            <div className="p-3 rounded-lg bg-neutral-950/50 border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-neutral-400 block font-mono">TIER 4 (UNVERIFIED)</span>
                <span className="text-base font-bold text-rose-400">
                  {report.tierCounts?.unverified || 0}
                </span>
                <span className="text-[10px] text-neutral-500 block">Low Confidence</span>
              </div>
              <AlertTriangle className="w-5 h-5 text-rose-500/40" />
            </div>
          </div>

          {/* Contradictions Alert if Any */}
          {report.contradictionsFound && report.contradictionsFound.length > 0 && (
            <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/40 space-y-2">
              <div className="flex items-center gap-2 text-purple-300 font-semibold text-xs">
                <AlertTriangle className="w-4 h-4 text-purple-400" />
                <span>Doctrinal Tension / Conflicting Authorities Detected</span>
              </div>
              {report.contradictionsFound.map((contra, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800 text-xs">
                  <span className="font-semibold text-neutral-200 block mb-1">
                    Issue: {contra.topic}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-400 mb-1.5 font-mono text-[11px]">
                    <div className="p-2 rounded bg-neutral-900 border border-neutral-800">
                      <span className="text-emerald-400 font-medium block">Source A: {contra.sourceA.title}</span>
                      <span>"{contra.sourceA.proposition}"</span>
                    </div>
                    <div className="p-2 rounded bg-neutral-900 border border-neutral-800">
                      <span className="text-blue-400 font-medium block">Source B: {contra.sourceB.title}</span>
                      <span>"{contra.sourceB.proposition}"</span>
                    </div>
                  </div>
                  <p className="text-neutral-300 text-[11px] leading-relaxed">
                    <strong className="text-purple-300">Analysis:</strong> {contra.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('claims')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeTab === 'claims'
                    ? 'bg-neutral-800 text-neutral-100 font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Extracted Claims ({report.claims?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('authorities')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeTab === 'authorities'
                    ? 'bg-neutral-800 text-neutral-100 font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Table of Authorities ({report.tableOfAuthorities?.length || 0})
              </button>
            </div>

            {/* Claim Filter Pills */}
            {activeTab === 'claims' && (
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-2 py-0.5 rounded transition ${
                    filter === 'all'
                      ? 'bg-neutral-700 text-neutral-100 font-medium'
                      : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('SUPPORTED')}
                  className={`px-2 py-0.5 rounded transition ${
                    filter === 'SUPPORTED'
                      ? 'bg-emerald-950/80 text-emerald-300 font-medium border border-emerald-500/40'
                      : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  Supported
                </button>
                <button
                  onClick={() => setFilter('UNVERIFIED')}
                  className={`px-2 py-0.5 rounded transition ${
                    filter === 'UNVERIFIED'
                      ? 'bg-amber-950/80 text-amber-300 font-medium border border-amber-500/40'
                      : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  Unverified
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: CLAIMS LIST */}
          {activeTab === 'claims' && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {filteredClaims.length === 0 ? (
                <div className="p-4 text-center text-neutral-500 text-xs">
                  No claims matching the selected filter.
                </div>
              ) : (
                filteredClaims.map((claim) => (
                  <div
                    key={claim.id}
                    onClick={() => setSelectedClaim(claim)}
                    className="p-3 rounded-lg bg-neutral-950/50 hover:bg-neutral-900 border border-neutral-800/80 cursor-pointer transition flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={claim.status} />
                        <TierBadge tier={claim.evidenceTier} />
                        <span className="text-[10px] text-neutral-500 font-mono uppercase">
                          {claim.type.replace('_', ' ')}
                        </span>
                        {claim.citationMarker && (
                          <span className="text-[10px] text-indigo-400 font-mono">
                            {claim.citationMarker}
                          </span>
                        )}
                      </div>
                      <p className="text-neutral-200 text-xs font-medium leading-relaxed group-hover:text-neutral-100">
                        {claim.claim}
                      </p>
                      {claim.supportingSourceTitle && (
                        <p className="text-[11px] text-neutral-400 truncate">
                          Source: <span className="text-neutral-300">{claim.supportingSourceTitle}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      className="px-2 py-1 rounded bg-neutral-800 text-[11px] text-neutral-300 group-hover:bg-emerald-600/20 group-hover:text-emerald-300 border border-neutral-700/60 transition shrink-0"
                    >
                      Inspect
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: TABLE OF AUTHORITIES */}
          {activeTab === 'authorities' && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {(!report.tableOfAuthorities || report.tableOfAuthorities.length === 0) ? (
                <div className="p-4 text-center text-neutral-500 text-xs">
                  No distinct statutory or case authorities cited in this segment.
                </div>
              ) : (
                <div className="divide-y divide-neutral-800/80 border border-neutral-800 rounded-lg overflow-hidden">
                  {report.tableOfAuthorities.map((auth) => (
                    <div
                      key={auth.id}
                      className="p-3 bg-neutral-950/50 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-neutral-200 truncate">
                            {auth.name}
                          </span>
                          <TierBadge tier={auth.tier} />
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                              auth.status === 'VERIFIED'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                                : 'bg-yellow-950/60 text-yellow-400 border border-yellow-500/30'
                            }`}
                          >
                            {auth.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400">
                          Citation: <span className="font-mono text-neutral-300">{auth.officialCitation}</span> • {auth.jurisdiction}
                          {auth.notes ? ` — ${auth.notes}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={`https://www.bailii.org/cgi-bin/sino_search_1.cgi?query=${encodeURIComponent(auth.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] flex items-center gap-1 transition"
                          title="Search BAILII"
                        >
                          <Scale className="w-3 h-3 text-emerald-400" />
                          <span>BAILII</span>
                        </a>
                        <a
                          href={`https://uk.westlaw.com/Search/Results.html?query=${encodeURIComponent(auth.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] flex items-center gap-1 transition"
                          title="Search Westlaw"
                        >
                          <ExternalLink className="w-3 h-3 text-blue-400" />
                          <span>Westlaw</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Inspector Modal */}
      {selectedClaim && (
        <EvidenceInspectorModal
          claim={selectedClaim}
          onClose={() => setSelectedClaim(null)}
        />
      )}
    </div>
  );
};
