import React from 'react';
import { EvidenceTier, VerificationStatus, OverallEvidenceConfidence } from '../../types';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Scale,
  BookOpen,
  Globe,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

export const TierBadge: React.FC<{ tier?: EvidenceTier; className?: string }> = ({
  tier = 'tier_4_unverified',
  className = '',
}) => {
  switch (tier) {
    case 'tier_1_primary':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 ${className}`}
          title="Tier 1 — Primary Binding Authority (Statutes, Supreme Court/Appellate judgments)"
        >
          <Scale className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>Tier 1 Primary</span>
        </span>
      );
    case 'tier_2_secondary':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-950/60 border border-blue-500/40 text-blue-300 ${className}`}
          title="Tier 2 — High-Quality Secondary Authority (Leading Treatises, Law Reviews, Lecture Materials)"
        >
          <BookOpen className="w-3 h-3 text-blue-400 shrink-0" />
          <span>Tier 2 Secondary</span>
        </span>
      );
    case 'tier_3_general':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-amber-950/60 border border-amber-500/40 text-amber-300 ${className}`}
          title="Tier 3 — General Reputable Source (Legal portals, explanatory web materials)"
        >
          <Globe className="w-3 h-3 text-amber-400 shrink-0" />
          <span>Tier 3 General</span>
        </span>
      );
    case 'tier_4_unverified':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-rose-950/60 border border-rose-500/40 text-rose-300 ${className}`}
          title="Tier 4 — Unverified / Low Confidence Web Content"
        >
          <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
          <span>Tier 4 Unverified</span>
        </span>
      );
  }
};

export const StatusBadge: React.FC<{ status: VerificationStatus; className?: string }> = ({
  status,
  className = '',
}) => {
  switch (status) {
    case 'SUPPORTED':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 ${className}`}
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>Supported</span>
        </span>
      );
    case 'PARTIALLY_SUPPORTED':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/15 border border-amber-500/30 text-amber-300 ${className}`}
        >
          <HelpCircle className="w-3 h-3 text-amber-400 shrink-0" />
          <span>Partially Supported</span>
        </span>
      );
    case 'CONTRADICTED':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 border border-red-500/40 text-red-300 ${className}`}
        >
          <XCircle className="w-3 h-3 text-red-400 shrink-0" />
          <span>Contradicted</span>
        </span>
      );
    case 'UNSUPPORTED':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-rose-500/15 border border-rose-500/30 text-rose-300 ${className}`}
        >
          <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
          <span>Unsupported</span>
        </span>
      );
    case 'UNVERIFIED':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-yellow-500/15 border border-yellow-500/30 text-yellow-300 ${className}`}
        >
          <HelpCircle className="w-3 h-3 text-yellow-400 shrink-0" />
          <span>Unverified</span>
        </span>
      );
  }
};

export const ConfidenceScoreBadge: React.FC<{
  confidence: OverallEvidenceConfidence;
  score: number;
}> = ({ confidence, score }) => {
  if (confidence === 'HIGH_CONFIDENCE') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>High Confidence ({score}%)</span>
      </div>
    );
  }
  if (confidence === 'PARTIALLY_VERIFIED') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
        <span>Partially Verified ({score}%)</span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
      <span>Needs Verification ({score}%)</span>
    </div>
  );
};
