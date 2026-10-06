import { AIProvider, defaultAIProvider } from '../../ai/AIProvider';

export type ClaimImportance = 'high' | 'medium' | 'low';

export type ClaimCategory = 
  | 'legal_proposition'
  | 'case_holding'
  | 'statute_provision'
  | 'case_citation'
  | 'quotation'
  | 'factual'
  | 'date'
  | 'academic'
  | 'statistical';

export interface Claim {
  id: string;
  claim: string;
  text?: string; // alias for claim
  type: ClaimCategory;
  importance: ClaimImportance;
  requiresVerification: boolean; // marks those requiring verification
  source_required: boolean; // synonymous flag
  citationMarker?: string; // e.g. [1]
  potentialAuthority?: string;
}

export interface ClaimExtractionOptions {
  aiProvider?: AIProvider;
  useAi?: boolean;
}

/**
 * ClaimExtractor
 * Analyzes text output from the AI, identifying factual and legal claims,
 * tagging them with importance levels, and marking those requiring verification.
 * Returns a structured Claim object array.
 */
export class ClaimExtractor {
  /**
   * Analyzes AI response text and extracts structured Claim objects.
   */
  public async extractClaims(
    text: string,
    options?: ClaimExtractionOptions
  ): Promise<Claim[]> {
    if (!text || !text.trim()) {
      return [];
    }

    const provider = options?.aiProvider || defaultAIProvider;
    const shouldCallAI = options?.useAi !== false;

    if (shouldCallAI && provider) {
      try {
        const prompt = `You are a high-precision Legal & Academic Claim Extractor.
Analyze the following text and extract all factual and legal claims. Tag each with its importance level and whether it requires verification.

RULES:
1. Extract:
   - Legal propositions (doctrines, tests, rules)
   - Case holdings (ratios decidendi, court rulings)
   - Statutory provisions (Acts of Parliament, sections)
   - Citations, quotations, dates, statistics, and verifiable factual statements.
2. Filter out conversational filler, subjective commentary, and meta narrative.
3. For each claim, return:
   - "id": string (e.g. "claim-1")
   - "claim": string (the exact proposition)
   - "type": "legal_proposition" | "case_holding" | "statute_provision" | "case_citation" | "quotation" | "factual" | "date" | "academic" | "statistical"
   - "importance": "high" | "medium" | "low"
   - "requiresVerification": true if it contains legal/factual assertions requiring source backing; false for uncontroversial context.
   - "citationMarker": optional inline marker like "[1]"
   - "potentialAuthority": case name, statute, or treatise name if identified

Text to analyze:
"""
${text}
"""

Return strict JSON array of Claim objects:
[
  {
    "id": "claim-1",
    "claim": "The neighbour principle was established in Donoghue v Stevenson",
    "type": "case_holding",
    "importance": "high",
    "requiresVerification": true,
    "citationMarker": "[1]",
    "potentialAuthority": "Donoghue v Stevenson [1932] AC 562"
  }
]`;

        const rawResponse = await provider.generate(prompt, {
          responseMimeType: 'application/json',
          temperature: 0.1,
        });

        const parsed = JSON.parse(rawResponse);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            id: item.id || `claim-${idx + 1}`,
            claim: item.claim || item.text || '',
            text: item.claim || item.text || '',
            type: (item.type as ClaimCategory) || 'factual',
            importance: (item.importance as ClaimImportance) || 'medium',
            requiresVerification: item.requiresVerification !== undefined ? Boolean(item.requiresVerification) : true,
            source_required: item.requiresVerification !== undefined ? Boolean(item.requiresVerification) : true,
            citationMarker: item.citationMarker || undefined,
            potentialAuthority: item.potentialAuthority || undefined,
          }));
        }
      } catch (err) {
        console.warn('AI ClaimExtractor fallback to deterministic heuristic rules:', err);
      }
    }

    return this.extractClaimsSync(text);
  }

  /**
   * Deterministic synchronous heuristic parser
   */
  public extractClaimsSync(text: string): Claim[] {
    const claims: Claim[] = [];
    let count = 1;

    // 1. Case holdings
    const casePattern = /([A-Z][a-zA-Z\s&]+ v [A-Z][a-zA-Z\s&]+(?:\s*\[\d{4}\][^.,;\n]+)?)([^.\n]+)?/g;
    let match: RegExpExecArray | null;

    while ((match = casePattern.exec(text)) !== null) {
      const fullMatch = match[0].trim();
      const caseName = match[1].trim();
      if (caseName.length > 5 && !caseName.includes('\n')) {
        const markerMatch = fullMatch.match(/\[(\d+)\]/);
        claims.push({
          id: `claim-${count++}`,
          claim: fullMatch,
          text: fullMatch,
          type: 'case_holding',
          importance: 'high',
          requiresVerification: true,
          source_required: true,
          citationMarker: markerMatch ? markerMatch[0] : undefined,
          potentialAuthority: caseName,
        });
      }
    }

    // 2. Statutory provisions
    const statutePattern = /(?:[sS]ection\s+\d+|[sS]\.\s*\d+)?\s*(?:of\s+the\s+)?([A-Z][a-zA-Z\s]+ Act (?:19|20)\d{2}(?:\s*s\s*\d+)?)([^.\n]+)?/g;
    while ((match = statutePattern.exec(text)) !== null) {
      const fullMatch = match[0].trim();
      const statuteName = match[1].trim();
      if (!claims.some((c) => c.claim.includes(statuteName))) {
        const markerMatch = fullMatch.match(/\[(\d+)\]/);
        claims.push({
          id: `claim-${count++}`,
          claim: fullMatch,
          text: fullMatch,
          type: 'statute_provision',
          importance: 'high',
          requiresVerification: true,
          source_required: true,
          citationMarker: markerMatch ? markerMatch[0] : undefined,
          potentialAuthority: statuteName,
        });
      }
    }

    // 3. Sentences with doctrinal or legal terms
    const sentences = text
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 25);

    const legalKeywords = [
      'held that',
      'established that',
      'the test is',
      'the doctrine of',
      'required to prove',
      'duty of care',
      'consideration',
      'practical benefit',
      'promissory estoppel',
      'unilateral contract',
      'innominate term',
      'compensatory principle',
    ];

    for (const sentence of sentences) {
      const alreadyCaptured = claims.some((c) => c.claim.includes(sentence) || sentence.includes(c.claim));
      if (alreadyCaptured) continue;

      if (
        sentence.toLowerCase().startsWith('in this answer') ||
        sentence.toLowerCase().startsWith('i hope') ||
        sentence.toLowerCase().startsWith('let us')
      ) {
        continue;
      }

      const hasLegalTerm = legalKeywords.some((kw) => sentence.toLowerCase().includes(kw));
      const markerMatch = sentence.match(/\[(\d+)\]/);

      if (hasLegalTerm) {
        claims.push({
          id: `claim-${count++}`,
          claim: sentence,
          text: sentence,
          type: 'legal_proposition',
          importance: 'high',
          requiresVerification: true,
          source_required: true,
          citationMarker: markerMatch ? markerMatch[0] : undefined,
        });
      } else if (markerMatch) {
        claims.push({
          id: `claim-${count++}`,
          claim: sentence,
          text: sentence,
          type: 'factual',
          importance: 'medium',
          requiresVerification: true,
          source_required: true,
          citationMarker: markerMatch[0],
        });
      }
    }

    if (claims.length === 0 && sentences.length > 0) {
      claims.push({
        id: 'claim-1',
        claim: sentences[0],
        text: sentences[0],
        type: 'legal_proposition',
        importance: 'medium',
        requiresVerification: true,
        source_required: true,
      });
    }

    return claims;
  }
}

export const claimExtractor = new ClaimExtractor();

export const extractClaims = (
  text: string,
  options?: ClaimExtractionOptions
): Promise<Claim[]> => claimExtractor.extractClaims(text, options);

export default claimExtractor;
