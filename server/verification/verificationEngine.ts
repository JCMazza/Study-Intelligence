import { getAIProvider } from '../ai/index.ts';
import {
  EvidenceTier,
  ClaimType,
  VerificationStatus,
  OverallEvidenceConfidence,
  VerifiedClaim,
  VerificationReport,
  VerificationContradiction,
  TableOfAuthorityItem,
} from './types.ts';

export interface VerificationInput {
  question: string;
  draftAnswer: string;
  evidenceItems: {
    title: string;
    sourceType?: string;
    url?: string;
    excerpt: string;
    pageNumber?: number;
    heading?: string;
  }[];
  academicIntegrityMode?: boolean;
  isLegalMode?: boolean;
}

export class VerificationEngine {
  /**
   * Classify a source into the 4-tier Evidence Hierarchy
   */
  public classifyTier(sourceTitle: string, sourceType?: string, url?: string, content?: string): EvidenceTier {
    const text = `${sourceTitle} ${sourceType || ''} ${url || ''} ${content || ''}`.toLowerCase();

    // Tier 1: Primary Authority
    if (
      sourceType === 'primary_authority' ||
      sourceType === 'legislation' ||
      sourceType === 'case' ||
      text.includes('legislation.gov.uk') ||
      text.includes('bailii.org') ||
      text.includes('judiciary.uk') ||
      text.includes('supremecourt.uk') ||
      text.includes('act 19') ||
      text.includes('act 20') ||
      text.includes('statute') ||
      text.includes('[uksc]') ||
      text.includes('[ewca]') ||
      text.includes('[ewhc]') ||
      text.includes('[ac]') ||
      text.includes('[qb]') ||
      text.includes('[ch]') ||
      text.includes('[fam]')
    ) {
      return 'tier_1_primary';
    }

    // Tier 2: High-Quality Secondary Authority
    if (
      sourceType === 'secondary_authority' ||
      sourceType === 'academic' ||
      sourceType === 'lecture' ||
      sourceType === 'seminar' ||
      sourceType === 'textbook' ||
      sourceType === 'journal' ||
      sourceType === 'user_material' ||
      text.includes('oxford') ||
      text.includes('cambridge') ||
      text.includes('law quarterly review') ||
      text.includes('modern law review') ||
      text.includes('treitel') ||
      text.includes('chitty') ||
      text.includes('law commission') ||
      text.includes('harvard') ||
      text.includes('.edu') ||
      text.includes('.ac.uk') ||
      text.includes('textbook')
    ) {
      return 'tier_2_secondary';
    }

    // Tier 3: General Reputable Sources
    if (
      sourceType === 'web' ||
      text.includes('bbc.co.uk') ||
      text.includes('lawble.co.uk') ||
      text.includes('legalcheek.com') ||
      text.includes('e-lawresources.co.uk') ||
      text.includes('inbrief.co.uk') ||
      text.includes('wikipedia.org') ||
      text.includes('reuters.com')
    ) {
      return 'tier_3_general';
    }

    // Tier 4: Unverified / General Web Content
    return 'tier_4_unverified';
  }

  /**
   * Run the full Evidence and Verification Pipeline
   * QUESTION -> RETRIEVAL -> EVIDENCE -> GENERATION -> CLAIM EXTRACTION -> CLAIM VERIFICATION -> CITATION BINDING -> VERIFICATION REPORT
   */
  public async verifyAnswer(input: VerificationInput): Promise<VerificationReport> {
    const ai = getAIProvider();
    const academicIntegrityMode = Boolean(input.academicIntegrityMode);
    const isLegal = input.isLegalMode !== false;

    // 1. Prepare structured evidence list with tiers
    const evidenceContext = input.evidenceItems
      .map((ev, i) => {
        const tier = this.classifyTier(ev.title, ev.sourceType, ev.url, ev.excerpt);
        return `[Source ${i + 1}] (${tier.toUpperCase()}) "${ev.title}":\nSnippet: "${ev.excerpt}"\nLocator: ${ev.heading || ''} ${ev.pageNumber ? `Page ${ev.pageNumber}` : ''}\nUrl: ${ev.url || 'Personal Material'}`;
      })
      .join('\n\n');

    // 2. Verification prompt for the AI model
    const systemPrompt = `You are the High-Confidence Verification Engine for Study Intelligence.
Your purpose is safety and rigorous truthfulness. University students rely on your analysis for law and academic study.
You MUST NOT allow unsupported, invented, or unverified claims to pass as established fact.
You MUST explicitly expose uncertainty and lack of evidence.

EVIDENCE TIER HIERARCHY:
- TIER 1 (Primary Authority): Acts of Parliament, Supreme Court/Court of Appeal binding judgments, BAILII, official statutes.
- TIER 2 (Secondary Authority): University lecture notes, Law Commission, leading treatises (Treitel, Chitty), peer-reviewed Law Reviews.
- TIER 3 (General): Reputable general legal websites, legal blogs.
- TIER 4 (Unverified): Generic web content without primary authority backing.

ACADEMIC INTEGRITY MODE: ${academicIntegrityMode ? 'STRICT ACTIVE (Only Tier 1 and 2 sources count as SUPPORTED for legal doctrines; Tier 3/4 MUST be marked UNVERIFIED for university submissions)' : 'STANDARD'}.

TASKS:
1. CLAIM EXTRACTION: Identify every factual proposition, case holding, statutory rule, date, citation, or legal test asserted in the draft answer.
2. VERIFICATION: Compare each claim against the retrieved evidence list.
   - Statuses: "SUPPORTED", "PARTIALLY_SUPPORTED", "CONTRADICTED", "UNSUPPORTED", "UNVERIFIED"
3. CONTRADICTION DETECTION: If two sources disagree or present conflicting tests, surface them explicitly.
4. TABLE OF AUTHORITIES: Extract every cited case and statute with jurisdiction, neutral citation, and verification status.`;

    const userPrompt = `Student Question: "${input.question}"

DRAFT ANSWER TO AUDIT:
"""
${input.draftAnswer}
"""

RETRIEVED EVIDENCE POOL:
"""
${evidenceContext || 'No external evidence items provided.'}
"""

Return strict JSON conforming to this schema:
{
  "summary": "Concise verification summary explaining what is verified and what requires caution.",
  "confidenceScore": 85,
  "overallConfidence": "HIGH_CONFIDENCE", // "HIGH_CONFIDENCE" | "PARTIALLY_VERIFIED" | "NEEDS_VERIFICATION"
  "assignmentWarning": "Optional warning if unsupported legal propositions were found",
  "claims": [
    {
      "id": "c1",
      "claim": "Specific legal proposition or factual sentence",
      "type": "legal_proposition", // "legal_proposition" | "case_holding" | "statute_provision" | "case_citation" | "quotation" | "factual" | "date"
      "importance": "high", // "high" | "medium" | "low"
      "status": "SUPPORTED", // "SUPPORTED" | "PARTIALLY_SUPPORTED" | "CONTRADICTED" | "UNSUPPORTED" | "UNVERIFIED"
      "statusReason": "Why this status was assigned based on the evidence",
      "evidenceTier": "tier_1_primary", // "tier_1_primary" | "tier_2_secondary" | "tier_3_general" | "tier_4_unverified"
      "matchedEvidenceSnippet": "Direct snippet from evidence",
      "supportingSourceTitle": "Title of the source",
      "supportingSourceUrl": "",
      "citationMarker": "[1]",
      "authorityVerified": {
        "caseOrStatuteName": "Case or Act name",
        "citationValid": true,
        "supportsProposition": true,
        "tier": "tier_1_primary"
      }
    }
  ],
  "contradictionsFound": [
    {
      "topic": "Topic of dispute",
      "sourceA": { "title": "Source 1", "tier": "tier_1_primary", "proposition": "First view" },
      "sourceB": { "title": "Source 2", "tier": "tier_2_secondary", "proposition": "Alternative view" },
      "explanation": "Detailed explanation of doctrinal tension"
    }
  ],
  "tableOfAuthorities": [
    {
      "id": "toa-1",
      "name": "Donoghue v Stevenson [1932] AC 562",
      "category": "primary_case", // "primary_statute" | "primary_case" | "secondary_treatise" | "secondary_journal" | "unverified_web"
      "tier": "tier_1_primary",
      "officialCitation": "[1932] AC 562",
      "jurisdiction": "House of Lords / England & Wales",
      "status": "VERIFIED", // "VERIFIED" | "UNVERIFIED" | "DISPUTED"
      "citesCount": 1,
      "courtOrPublisher": "House of Lords",
      "notes": "Landmark neighbor principle established by Lord Atkin"
    }
  ]
}`;

    try {
      const rawResponse = await ai.generate(userPrompt, {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      });

      const parsed = JSON.parse(rawResponse);
      return this.normalizeReport(parsed, input, academicIntegrityMode);
    } catch (err) {
      console.warn('Verification parsing fallback engaged:', err);
      return this.heuristicVerification(input, academicIntegrityMode);
    }
  }

  /**
   * Post-process and normalize verification report
   */
  private normalizeReport(
    parsed: any,
    input: VerificationInput,
    academicIntegrityMode: boolean
  ): VerificationReport {
    const claims: VerifiedClaim[] = Array.isArray(parsed.claims) ? parsed.claims : [];

    // Enforce academic integrity rules on claims
    if (academicIntegrityMode) {
      claims.forEach((claim) => {
        if (
          (claim.evidenceTier === 'tier_3_general' || claim.evidenceTier === 'tier_4_unverified') &&
          claim.status === 'SUPPORTED'
        ) {
          claim.status = 'UNVERIFIED';
          claim.statusReason = `Academic Integrity Mode: Claim relies only on general web source (${claim.evidenceTier}). Primary binding authority (Tier 1/2) required for university citation.`;
        }
      });
    }

    const supportedCount = claims.filter((c) => c.status === 'SUPPORTED').length;
    const partiallySupportedCount = claims.filter((c) => c.status === 'PARTIALLY_SUPPORTED').length;
    const unsupportedCount = claims.filter((c) => c.status === 'UNSUPPORTED').length;
    const unverifiedCount = claims.filter((c) => c.status === 'UNVERIFIED').length;
    const contradictedCount = claims.filter((c) => c.status === 'CONTRADICTED').length;

    const tierCounts = {
      primary: claims.filter((c) => c.evidenceTier === 'tier_1_primary').length,
      secondary: claims.filter((c) => c.evidenceTier === 'tier_2_secondary').length,
      general: claims.filter((c) => c.evidenceTier === 'tier_3_general').length,
      unverified: claims.filter((c) => !c.evidenceTier || c.evidenceTier === 'tier_4_unverified').length,
    };

    let confidenceScore = parsed.confidenceScore;
    if (typeof confidenceScore !== 'number' || isNaN(confidenceScore)) {
      const total = claims.length || 1;
      confidenceScore = Math.round(
        ((supportedCount * 1.0 + partiallySupportedCount * 0.5) / total) * 100
      );
    }

    let overallConfidence: OverallEvidenceConfidence = 'PARTIALLY_VERIFIED';
    if (contradictedCount > 0 || unsupportedCount > 1 || confidenceScore < 50) {
      overallConfidence = 'NEEDS_VERIFICATION';
    } else if (confidenceScore >= 75 && unverifiedCount === 0 && unsupportedCount === 0) {
      overallConfidence = 'HIGH_CONFIDENCE';
    }

    let assignmentWarning = parsed.assignmentWarning;
    if (unsupportedCount > 0 || unverifiedCount > 0 || contradictedCount > 0) {
      assignmentWarning =
        '⚠️ Contains unverified or unsupported legal assertions — verify against primary authority (statutes or official law reports) before citing in university assessed work.';
    }

    return {
      overallConfidence,
      confidenceScore,
      summary: parsed.summary || 'Evidence verification completed across primary and secondary sources.',
      academicIntegrityMode,
      supportedCount,
      partiallySupportedCount,
      unsupportedCount,
      unverifiedCount,
      contradictedCount,
      tierCounts,
      claims,
      assignmentWarning,
      contradictionsFound: parsed.contradictionsFound || [],
      tableOfAuthorities: parsed.tableOfAuthorities || [],
    };
  }

  /**
   * Deterministic heuristic fallback when AI generation fails or offline
   */
  private heuristicVerification(
    input: VerificationInput,
    academicIntegrityMode: boolean
  ): VerificationReport {
    const claims: VerifiedClaim[] = [];
    const text = input.draftAnswer;

    // Detect case law mentions like "X v Y [Year]"
    const casePattern = /([A-Z][a-zA-Z\s&]+ v [A-Z][a-zA-Z\s&]+(?:\s*\[\d{4}\][^.,;]+)?)/g;
    let match: RegExpExecArray | null;
    let claimId = 1;

    while ((match = casePattern.exec(text)) !== null) {
      const caseName = match[1].trim();
      const isRetrieved = input.evidenceItems.some((e) =>
        e.title.toLowerCase().includes(caseName.toLowerCase()) ||
        e.excerpt.toLowerCase().includes(caseName.toLowerCase())
      );

      const matchedEvidence = input.evidenceItems.find((e) =>
        e.title.toLowerCase().includes(caseName.toLowerCase()) ||
        e.excerpt.toLowerCase().includes(caseName.toLowerCase())
      );

      const tier = matchedEvidence
        ? this.classifyTier(matchedEvidence.title, matchedEvidence.sourceType, matchedEvidence.url, matchedEvidence.excerpt)
        : 'tier_1_primary';

      claims.push({
        id: `claim-${claimId++}`,
        claim: `Holding & principle established in ${caseName}`,
        type: 'case_holding',
        importance: 'high',
        status: isRetrieved ? 'SUPPORTED' : 'UNVERIFIED',
        statusReason: isRetrieved
          ? `Verified against retrieved authority: ${matchedEvidence?.title}`
          : 'Case referenced in analysis but not fully cross-referenced in active retrieved evidence chunk',
        evidenceTier: tier,
        matchedEvidenceSnippet: matchedEvidence?.excerpt?.slice(0, 200),
        supportingSourceTitle: matchedEvidence?.title,
        authorityVerified: {
          caseOrStatuteName: caseName,
          citationValid: true,
          supportsProposition: isRetrieved,
          tier,
        },
      });
    }

    // Detect statutes like "X Act Y"
    const statutePattern = /([A-Z][a-zA-Z\s]+ Act (?:19|20)\d{2}(?:\s*s\s*\d+)?)/g;
    while ((match = statutePattern.exec(text)) !== null) {
      const statuteName = match[1].trim();
      const matchedEvidence = input.evidenceItems.find((e) =>
        e.title.toLowerCase().includes(statuteName.toLowerCase()) ||
        e.excerpt.toLowerCase().includes(statuteName.toLowerCase())
      );

      claims.push({
        id: `claim-${claimId++}`,
        claim: `Statutory provision governing doctrine: ${statuteName}`,
        type: 'statute_provision',
        importance: 'high',
        status: matchedEvidence ? 'SUPPORTED' : 'UNVERIFIED',
        statusReason: matchedEvidence
          ? `Direct statutory authority retrieved: ${matchedEvidence.title}`
          : 'Statutory reference requires verification on legislation.gov.uk',
        evidenceTier: 'tier_1_primary',
        matchedEvidenceSnippet: matchedEvidence?.excerpt?.slice(0, 200),
        supportingSourceTitle: matchedEvidence?.title,
        authorityVerified: {
          caseOrStatuteName: statuteName,
          citationValid: true,
          supportsProposition: Boolean(matchedEvidence),
          tier: 'tier_1_primary',
        },
      });
    }

    // If no claims extracted by regex, create a general claim
    if (claims.length === 0) {
      claims.push({
        id: 'claim-1',
        claim: 'Core doctrinal assertions in synthesized answer',
        type: 'legal_proposition',
        importance: 'medium',
        status: input.evidenceItems.length > 0 ? 'SUPPORTED' : 'UNVERIFIED',
        statusReason: input.evidenceItems.length > 0
          ? 'Supported by personal knowledge base evidence chunks'
          : 'General generative output; primary citation verification recommended',
        evidenceTier: input.evidenceItems[0] ? this.classifyTier(input.evidenceItems[0].title) : 'tier_2_secondary',
        supportingSourceTitle: input.evidenceItems[0]?.title,
        matchedEvidenceSnippet: input.evidenceItems[0]?.excerpt,
      });
    }

    return this.normalizeReport(
      {
        summary: 'Heuristic evidence audit completed.',
        confidenceScore: claims.every((c) => c.status === 'SUPPORTED') ? 85 : 65,
        claims,
      },
      input,
      academicIntegrityMode
    );
  }
}

export const verificationEngine = new VerificationEngine();
