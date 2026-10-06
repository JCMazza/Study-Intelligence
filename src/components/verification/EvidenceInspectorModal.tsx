import React from 'react';
import { VerifiedClaim } from '../../types';
import { TierBadge, StatusBadge } from './EvidenceBadge';
import { X, ExternalLink, Scale, BookOpen, AlertTriangle, CheckCircle2, Copy, Check } from 'lucide-react';

interface EvidenceInspectorModalProps {
  claim: VerifiedClaim | null;
  onClose: () => void;
}

export const EvidenceInspectorModal: React.FC<EvidenceInspectorModalProps> = ({
  claim,
  onClose,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!claim) return null;

  const handleCopyCitation = () => {
    const text = claim.authorityVerified?.caseOrStatuteName || claim.supportingSourceTitle || claim.claim;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getExternalSearchUrl = () => {
    const query = claim.authorityVerified?.caseOrStatuteName || claim.supportingSourceTitle || claim.claim;
    if (claim.type === 'statute_provision') {
      return `https://www.legislation.gov.uk/all?title=${encodeURIComponent(query)}`;
    }
    return `https://www.bailii.org/cgi-bin/sino_search_1.cgi?query=${encodeURIComponent(query)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-neutral-900 border border-neutral-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-neutral-800 bg-neutral-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-100 text-base">Evidence Inspector</h3>
              <p className="text-xs text-neutral-400">
                Claim Verification & Authority Provenance Audit
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Claim Box */}
          <div className="p-4 rounded-xl bg-neutral-950/70 border border-neutral-800/80">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                Extracted Assertion ({claim.type.replace('_', ' ')})
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={claim.status} />
                <TierBadge tier={claim.evidenceTier} />
              </div>
            </div>
            <p className="text-neutral-100 font-medium text-base leading-relaxed">
              "{claim.claim}"
            </p>
          </div>

          {/* Status Explanation */}
          <div className="p-3.5 rounded-xl bg-neutral-800/40 border border-neutral-700/50">
            <h4 className="text-xs font-semibold uppercase text-neutral-300 tracking-wider mb-1">
              Verification Assessment
            </h4>
            <p className="text-neutral-300 text-sm leading-relaxed">
              {claim.statusReason}
            </p>
          </div>

          {/* Matched Source Snippet */}
          {claim.matchedEvidenceSnippet ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  Underlying Source Text Snippet
                </h4>
                {claim.sourceLocator && (
                  <span className="text-xs text-neutral-400 font-mono">
                    {claim.sourceLocator.headingOrSection || ''}{' '}
                    {claim.sourceLocator.pageNumber ? `(p. ${claim.sourceLocator.pageNumber})` : ''}
                  </span>
                )}
              </div>
              <div className="p-4 rounded-xl bg-neutral-950/80 border border-emerald-500/20 font-mono text-xs leading-relaxed text-emerald-200/90 whitespace-pre-wrap">
                "{claim.matchedEvidenceSnippet}"
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <div>
                <p className="font-semibold mb-0.5">No Matching Supporting Snippet in Knowledge Base</p>
                <p className="text-rose-300/80">
                  This proposition was asserted by the generative model without a direct supporting excerpt in retrieved personal materials or primary database records. Cross-check official law reports before submitting in assessed work.
                </p>
              </div>
            </div>
          )}

          {/* Authority Information */}
          {claim.authorityVerified && (
            <div className="p-4 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">
                Authority Cross-Reference
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-500 block mb-0.5">Authority / Case Name</span>
                  <span className="text-neutral-200 font-semibold">
                    {claim.authorityVerified.caseOrStatuteName}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block mb-0.5">Citation Format</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Standard neutral citation pattern
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block mb-0.5">Doctrinal Support</span>
                  <span className="text-neutral-300">
                    {claim.authorityVerified.supportsProposition
                      ? 'Supported by landmark ratio'
                      : 'Requires independent verification'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block mb-0.5">Authority Level</span>
                  <TierBadge tier={claim.authorityVerified.tier} />
                </div>
              </div>
            </div>
          )}

          {/* Supporting Source Title & External Reference */}
          {claim.supportingSourceTitle && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-800/40 border border-neutral-700/40 text-xs">
              <div className="min-w-0 pr-3">
                <span className="text-neutral-500 block text-[11px]">Primary Source Reference</span>
                <span className="text-neutral-200 font-medium truncate block">
                  {claim.supportingSourceTitle}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopyCitation}
                  className="px-2.5 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-neutral-200 transition flex items-center gap-1 text-xs"
                  title="Copy Citation"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <a
                  href={claim.supportingSourceUrl || getExternalSearchUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 transition flex items-center gap-1 text-xs"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{claim.type === 'statute_provision' ? 'legislation.gov.uk' : 'BAILII / Official'}</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950/60 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            Study Intelligence High-Confidence Verification Engine
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium transition"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
