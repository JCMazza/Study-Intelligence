import React, { useState } from 'react';
import {
  VerificationStatus,
  VerifiedClaim,
  VerificationReport,
  EvidenceTier,
} from '../../types/verification';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertTriangle,
  Scale,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { TierBadge, StatusBadge, ConfidenceScoreBadge } from '../verification/EvidenceBadge';
import { EvidenceInspectorModal } from '../verification/EvidenceInspectorModal';

export interface VerificationStatusItem {
  id?: string;
  claim?: string;
  statement?: string;
  status: VerificationStatus | 'supported' | 'unsupported' | 'unverified' | string;
  statusReason?: string;
  importance?: 'high' | 'medium' | 'low';
  requiresVerification?: boolean;
  evidenceTier?: EvidenceTier;
  matchedEvidenceSnippet?: string;
  supportingSourceTitle?: string;
  citationMarker?: string;
}

export interface VerificationResultsProps {
  /**
   * Accepts an array of verification statuses (objects or strings)
   */
  statuses?: (VerificationStatusItem | VerificationStatus | string)[];
  /**
   * Accepts structured verified claims
   */
  claims?: VerifiedClaim[];
  /**
   * Accepts full verification report if available
   */
  report?: VerificationReport | null;
  /**
   * Loading state during verification
   */
  isVerifying?: boolean;
  /**
   * Callback to trigger or re-run verification
   */
  onVerify?: () => void;
  onReverify?: () => void;
  className?: string;
}

export const VerificationResults: React.FC<VerificationResultsProps> = ({
  statuses,
  claims: directClaims,
  report,
  isVerifying = false,
  onVerify,
  onReverify,
  className = '',
}) => {
  const [selectedClaim, setSelectedClaim] = useState<VerifiedClaim | null>(null);
  const [filter, setFilter] = useState<'all' | 'SUPPORTED' | 'UNSUPPORTED' | 'UNVERIFIED'>('all');
  const [activeTab, setActiveTab] = useState<'claims' | 'authorities' | 'contradictions'>('claims');
  const [isExpanded, setIsExpanded] = useState(true);

  const handleReverifyAction = onVerify || onReverify;

  // Normalize statuses input or claims or report into a unified item list
  const normalizedItems: VerifiedClaim[] = React.useMemo(() => {
    if (report?.claims && report.claims.length > 0) {
      return report.claims;
    }

    if (directClaims && directClaims.length > 0) {
      return directClaims;
    }

    if (statuses && Array.isArray(statuses)) {
      return statuses.map((item, idx) => {
        if (typeof item === 'string') {
          const upper = item.toUpperCase() as VerificationStatus;
          const validStatus: VerificationStatus = ['SUPPORTED', 'PARTIALLY_SUPPORTED', 'CONTRADICTED', 'UNSUPPORTED', 'UNVERIFIED'].includes(upper)
            ? upper
            : 'UNVERIFIED';

          return {
            id: `status-${idx + 1}`,
            claim: `Assertion ${idx + 1}`,
            type: 'legal_proposition',
            importance: 'medium',
            status: validStatus,
            statusReason: `Status evaluated as ${validStatus}`,
          };
        }

        const rawStatus = (item.status || 'UNVERIFIED').toUpperCase() as VerificationStatus;
        const validStatus: VerificationStatus = ['SUPPORTED', 'PARTIALLY_SUPPORTED', 'CONTRADICTED', 'UNSUPPORTED', 'UNVERIFIED'].includes(rawStatus)
          ? rawStatus
          : 'UNVERIFIED';

        return {
          id: item.id || `status-${idx + 1}`,
          claim: item.claim || item.statement || `Assertion ${idx + 1}`,
          type: 'legal_proposition',
          importance: item.importance || 'medium',
          status: validStatus,
          statusReason: item.statusReason || `Claim status: ${validStatus}`,
          evidenceTier: item.evidenceTier,
          matchedEvidenceSnippet: item.matchedEvidenceSnippet,
          supportingSourceTitle: item.supportingSourceTitle,
          citationMarker: item.citationMarker,
          source_required: item.requiresVerification !== false,
        };
      });
    }

    return [];
  }, [statuses, directClaims, report]);

  if (isVerifying) {
    return (
      <div className={`p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 animate-pulse ${className}`}>
        <div className="flex items-center gap-2.5 text-xs text-neutral-300">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="font-semibold">Auditing claims & verifying authorities...</span>
        </div>
      </div>
    );
  }

  if (normalizedItems.length === 0 && !report) {
    return null;
  }

  const supported = normalizedItems.filter(
    (c) => c.status === 'SUPPORTED' || c.status === 'PARTIALLY_SUPPORTED'
  );
  const unsupported = normalizedItems.filter(
    (c) => c.status === 'UNSUPPORTED' || c.status === 'CONTRADICTED'
  );
  const unverified = normalizedItems.filter((c) => c.status === 'UNVERIFIED');

  const filteredItems = normalizedItems.filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'SUPPORTED') return c.status === 'SUPPORTED' || c.status === 'PARTIALLY_SUPPORTED';
    if (filter === 'UNSUPPORTED') return c.status === 'UNSUPPORTED' || c.status === 'CONTRADICTED';
    if (filter === 'UNVERIFIED') return c.status === 'UNVERIFIED';
    return true;
  });

  return (
    <div className={`rounded-xl border border-neutral-700/80 bg-neutral-950/90 overflow-hidden shadow-lg transition-all ${className}`}>
      {/* Header Bar */}
      <div className="p-3 bg-neutral-900 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="p-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-neutral-100 uppercase tracking-wide block">
              Claim Verification Results
            </span>
            <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono mt-0.5">
              <span className="text-emerald-400 font-medium">✓ {supported.length} Supported</span>
              <span>•</span>
              <span className="text-yellow-400 font-medium">? {unverified.length} Unverified</span>
              <span>•</span>
              <span className="text-rose-400 font-medium">✕ {unsupported.length} Unsupported</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {report && (
            <ConfidenceScoreBadge
              confidence={report.overallConfidence}
              score={report.confidenceScore}
            />
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-neutral-400 hover:text-neutral-200 transition"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Body Content */}
      {isExpanded && (
        <div className="p-3.5 space-y-3">
          {/* Section Sub-tabs if authorities exist */}
          {report && ((report.tableOfAuthorities && report.tableOfAuthorities.length > 0) || (report.contradictionsFound && report.contradictionsFound.length > 0)) && (
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 text-xs">
              <button
                onClick={() => setActiveTab('claims')}
                className={`px-3 py-1 rounded-lg transition font-medium ${
                  activeTab === 'claims'
                    ? 'bg-neutral-800 text-white font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Claims ({normalizedItems.length})
              </button>
              {report.tableOfAuthorities && report.tableOfAuthorities.length > 0 && (
                <button
                  onClick={() => setActiveTab('authorities')}
                  className={`px-3 py-1 rounded-lg transition font-medium ${
                    activeTab === 'authorities'
                      ? 'bg-neutral-800 text-white font-semibold'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  Table of Authorities ({report.tableOfAuthorities.length})
                </button>
              )}
              {report.contradictionsFound && report.contradictionsFound.length > 0 && (
                <button
                  onClick={() => setActiveTab('contradictions')}
                  className={`px-3 py-1 rounded-lg transition font-medium ${
                    activeTab === 'contradictions'
                      ? 'bg-neutral-800 text-white font-semibold'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  Tensions ({report.contradictionsFound.length})
                </button>
              )}
            </div>
          )}

          {/* TAB 1: CLAIMS VIEW */}
          {activeTab === 'claims' && (
            <>
              {/* Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      filter === 'all'
                        ? 'bg-neutral-800 text-neutral-100 font-semibold'
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                    }`}
                  >
                    All ({normalizedItems.length})
                  </button>
                  <button
                    onClick={() => setFilter('SUPPORTED')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
                      filter === 'SUPPORTED'
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-semibold'
                        : 'text-neutral-400 hover:text-emerald-300 hover:bg-neutral-900'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Supported ({supported.length})</span>
                  </button>
                  <button
                    onClick={() => setFilter('UNVERIFIED')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
                      filter === 'UNVERIFIED'
                        ? 'bg-yellow-950/80 text-yellow-300 border border-yellow-500/40 font-semibold'
                        : 'text-neutral-400 hover:text-yellow-300 hover:bg-neutral-900'
                    }`}
                  >
                    <HelpCircle className="w-3 h-3 text-yellow-400" />
                    <span>Unverified ({unverified.length})</span>
                  </button>
                  <button
                    onClick={() => setFilter('UNSUPPORTED')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
                      filter === 'UNSUPPORTED'
                        ? 'bg-rose-950/80 text-rose-300 border border-rose-500/40 font-semibold'
                        : 'text-neutral-400 hover:text-rose-300 hover:bg-neutral-900'
                    }`}
                  >
                    <XCircle className="w-3 h-3 text-rose-400" />
                    <span>Unsupported ({unsupported.length})</span>
                  </button>
                </div>

                {handleReverifyAction && (
                  <button
                    onClick={handleReverifyAction}
                    className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 underline transition"
                  >
                    Re-verify
                  </button>
                )}
              </div>

              {/* Academic Warning if Unsupported or Unverified */}
              {(unsupported.length > 0 || unverified.length > 0) && (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 flex items-start gap-2 text-xs text-amber-200/90">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block mb-0.5 text-amber-300">
                      Verification Warning:
                    </span>
                    <span>
                      Contains claims classified as{' '}
                      <strong className="text-yellow-300">Unverified</strong> or{' '}
                      <strong className="text-rose-300">Unsupported</strong>. Verify against official
                      statutes or law reports before citing in university work.
                    </span>
                  </div>
                </div>
              )}

              {/* Claims List */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {filteredItems.length === 0 ? (
                  <div className="p-3 text-center text-neutral-500 text-xs">
                    No claims found for "{filter}".
                  </div>
                ) : (
                  filteredItems.map((item) => {
                    const isSupp = item.status === 'SUPPORTED' || item.status === 'PARTIALLY_SUPPORTED';
                    const isUnsupp = item.status === 'UNSUPPORTED' || item.status === 'CONTRADICTED';

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedClaim(item)}
                        className={`p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 group ${
                          isSupp
                            ? 'bg-neutral-900/60 border-neutral-800 hover:border-emerald-500/40 hover:bg-neutral-900'
                            : isUnsupp
                            ? 'bg-rose-950/15 border-rose-500/30 hover:border-rose-500/50 hover:bg-rose-950/25'
                            : 'bg-yellow-950/15 border-yellow-500/30 hover:border-yellow-500/50 hover:bg-yellow-950/25'
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <StatusBadge status={item.status} />
                            {item.evidenceTier && <TierBadge tier={item.evidenceTier} />}

                            <span
                              className={`text-[10px] font-mono px-1.5 py-0.2 rounded uppercase ${
                                item.importance === 'high'
                                  ? 'bg-purple-950/60 text-purple-300 border border-purple-500/30 font-semibold'
                                  : 'bg-neutral-800 text-neutral-400'
                              }`}
                            >
                              {item.importance} priority
                            </span>

                            {item.citationMarker && (
                              <span className="text-[10px] text-indigo-400 font-mono font-bold">
                                {item.citationMarker}
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-medium text-neutral-200 leading-relaxed group-hover:text-neutral-100">
                            "{item.claim}"
                          </p>

                          <p className="text-[11px] text-neutral-400 leading-normal">
                            {item.statusReason}
                          </p>

                          {item.matchedEvidenceSnippet && (
                            <div className="mt-1 p-2 rounded bg-neutral-950/80 border border-neutral-800 font-mono text-[10px] text-emerald-300/90 truncate">
                              Snippet: {item.matchedEvidenceSnippet}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          className="px-2 py-1 rounded bg-neutral-800 text-[11px] text-neutral-300 group-hover:bg-emerald-600/20 group-hover:text-emerald-300 border border-neutral-700/60 transition shrink-0"
                        >
                          Inspect
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}

          {/* TAB 2: TABLE OF AUTHORITIES */}
          {activeTab === 'authorities' && report?.tableOfAuthorities && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              <div className="divide-y divide-neutral-800/80 border border-neutral-800 rounded-lg overflow-hidden">
                {report.tableOfAuthorities.map((auth) => (
                  <div
                    key={auth.id}
                    className="p-3 bg-neutral-950/50 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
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
            </div>
          )}

          {/* TAB 3: CONTRADICTIONS */}
          {activeTab === 'contradictions' && report?.contradictionsFound && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {report.contradictionsFound.map((contra, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-neutral-950/60 border border-neutral-800 text-xs space-y-1.5">
                  <span className="font-semibold text-neutral-200 block">
                    Disputed Issue: {contra.topic}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-400 font-mono text-[11px]">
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

export default VerificationResults;
