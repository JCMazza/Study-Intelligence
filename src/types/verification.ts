export type EvidenceTier =
  | 'tier_1_primary' // Legislation, Supreme Court / Court of Appeal judgments, BAILII, legislation.gov.uk
  | 'tier_2_secondary' // Academic journals, university lecture materials, leading treatises (Treitel, Chitty)
  | 'tier_3_general' // Reputable legal websites, university study guides
  | 'tier_4_unverified'; // General unverified web content

export type ClaimType =
  | 'legal_proposition'
  | 'case_holding'
  | 'statute_provision'
  | 'case_citation'
  | 'quotation'
  | 'factual'
  | 'date'
  | 'academic'
  | 'statistical';

export type VerificationStatus =
  | 'SUPPORTED'
  | 'PARTIALLY_SUPPORTED'
  | 'CONTRADICTED'
  | 'UNSUPPORTED'
  | 'UNVERIFIED';

export type OverallEvidenceConfidence =
  | 'HIGH_CONFIDENCE'
  | 'PARTIALLY_VERIFIED'
  | 'NEEDS_VERIFICATION';

export interface ExtractedClaim {
  id: string;
  claim: string;
  type: ClaimType;
  importance: 'high' | 'medium' | 'low';
  source_required: boolean;
  citation_marker?: string;
  potential_authority?: string;
}

export interface VerifiedClaim {
  id: string;
  claim: string;
  type: ClaimType;
  importance: 'high' | 'medium' | 'low';
  source_required?: boolean;
  status: VerificationStatus;
  statusReason: string;
  evidenceTier?: EvidenceTier;
  matchedEvidenceSnippet?: string;
  supportingSourceTitle?: string;
  supportingSourceUrl?: string;
  citationMarker?: string; // e.g. "[1]"
  sourceLocator?: {
    pageNumber?: number;
    paragraphNumber?: number;
    headingOrSection?: string;
  };
  authorityVerified?: {
    caseOrStatuteName: string;
    citationValid: boolean;
    supportsProposition: boolean;
    tier: EvidenceTier;
  };
}

export interface VerificationContradiction {
  topic: string;
  sourceA: {
    title: string;
    tier: EvidenceTier;
    proposition: string;
  };
  sourceB: {
    title: string;
    tier: EvidenceTier;
    proposition: string;
  };
  explanation: string;
}

export interface TableOfAuthorityItem {
  id: string;
  name: string; // e.g. "Donoghue v Stevenson [1932] AC 562" or "Consumer Rights Act 2015 s 9"
  category: 'primary_statute' | 'primary_case' | 'secondary_treatise' | 'secondary_journal' | 'unverified_web';
  tier: EvidenceTier;
  officialCitation: string;
  jurisdiction: string;
  status: 'VERIFIED' | 'UNVERIFIED' | 'DISPUTED';
  citesCount: number;
  courtOrPublisher?: string;
  notes?: string;
}

export interface VerificationReport {
  overallConfidence: OverallEvidenceConfidence;
  confidenceScore: number; // 0 to 100
  summary: string;
  academicIntegrityMode: boolean; // Strict university assessment mode
  supportedCount: number;
  partiallySupportedCount: number;
  unsupportedCount: number;
  unverifiedCount: number;
  contradictedCount: number;
  tierCounts: {
    primary: number;
    secondary: number;
    general: number;
    unverified: number;
  };
  claims: VerifiedClaim[];
  assignmentWarning?: string;
  contradictionsFound?: VerificationContradiction[];
  tableOfAuthorities?: TableOfAuthorityItem[];
}
