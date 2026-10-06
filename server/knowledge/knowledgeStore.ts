import { DocumentMetadata, DocumentChunk, RetrievalFilter, SourceType } from './types.ts';
import { SemanticChunker } from './chunker.ts';
import { getEmbeddingProvider } from './embeddings.ts';

export class KnowledgeStore {
  private documents: Map<string, DocumentMetadata> = new Map();
  private chunks: Map<string, DocumentChunk> = new Map();
  private invertedIndex: Map<string, Map<string, number>> = new Map(); // term -> (chunkId -> frequency)
  private chunker: SemanticChunker;

  constructor() {
    this.chunker = new SemanticChunker({ maxChunkSize: 900, minChunkSize: 120 });
    this.seedDefaultKnowledge();
  }

  /**
   * Calculate cosine similarity between two unit vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length || vecA.length === 0) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom > 0 ? dot / denom : 0;
  }

  /**
   * Tokenize text into lower-case alphanumeric terms for keyword search
   */
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);
  }

  /**
   * Add a document to the knowledge store, semantically chunk it, embed chunks, and build index
   */
  public async addDocument(doc: DocumentMetadata): Promise<DocumentChunk[]> {
    this.documents.set(doc.id, doc);

    // 1. Chunk document
    const generatedChunks = this.chunker.chunkDocument(doc);
    const embeddingProvider = getEmbeddingProvider();

    // 2. Embed chunks in batch
    const textsToEmbed = generatedChunks.map((c) => `${c.heading ? c.heading + ': ' : ''}${c.content}`);
    const embeddings = await embeddingProvider.embedBatch(textsToEmbed);

    for (let i = 0; i < generatedChunks.length; i++) {
      const chunk = generatedChunks[i];
      chunk.embedding = embeddings[i];
      this.chunks.set(chunk.id, chunk);

      // 3. Build keyword inverted index
      const tokens = this.tokenize(chunk.content + ' ' + (chunk.heading || '') + ' ' + (chunk.topic || ''));
      for (const token of tokens) {
        if (!this.invertedIndex.has(token)) {
          this.invertedIndex.set(token, new Map());
        }
        const post = this.invertedIndex.get(token)!;
        post.set(chunk.id, (post.get(chunk.id) || 0) + 1);
      }
    }

    doc.chunkCount = generatedChunks.length;
    doc.processingStatus = 'indexed';
    return generatedChunks;
  }

  public deleteDocument(docId: string): void {
    this.documents.delete(docId);
    // Remove chunks
    for (const [chunkId, chunk] of this.chunks.entries()) {
      if (chunk.documentId === docId) {
        this.chunks.delete(chunkId);
        // Clean inverted index
        for (const post of this.invertedIndex.values()) {
          post.delete(chunkId);
        }
      }
    }
  }

  public getDocument(docId: string): DocumentMetadata | undefined {
    return this.documents.get(docId);
  }

  public listDocuments(userId?: string): DocumentMetadata[] {
    const all = Array.from(this.documents.values());
    if (!userId) return all;
    return all.filter((d) => d.userId === userId || d.userId === 'demo-user');
  }

  public getChunksForDocument(docId: string): DocumentChunk[] {
    return Array.from(this.chunks.values()).filter((c) => c.documentId === docId);
  }

  /**
   * Vector Search (Semantic)
   */
  public vectorSearch(
    queryEmbedding: number[],
    filter?: RetrievalFilter,
    topK = 8
  ): { chunk: DocumentChunk; similarity: number }[] {
    const candidates: { chunk: DocumentChunk; similarity: number }[] = [];

    for (const chunk of this.chunks.values()) {
      // Apply metadata filters
      if (filter?.userId && chunk.userId !== filter.userId && chunk.userId !== 'demo-user') continue;
      if (filter?.subject && chunk.subject && chunk.subject.toLowerCase() !== filter.subject.toLowerCase()) continue;
      if (filter?.sourceType && chunk.sourceType !== filter.sourceType) continue;

      if (chunk.embedding) {
        const similarity = this.cosineSimilarity(queryEmbedding, chunk.embedding);
        if (similarity > 0.1) {
          candidates.push({ chunk, similarity });
        }
      }
    }

    return candidates.sort((a, b) => b.similarity - a.similarity).slice(0, topK);
  }

  /**
   * Keyword Search (BM25 / Exact term matching)
   */
  public keywordSearch(
    query: string,
    filter?: RetrievalFilter,
    topK = 8
  ): { chunk: DocumentChunk; score: number; matchedTerms: string[] }[] {
    const queryTokens = this.tokenize(query);
    if (queryTokens.length === 0) return [];

    const scores = new Map<string, { score: number; matches: Set<string> }>();

    for (const token of queryTokens) {
      const postings = this.invertedIndex.get(token);
      if (postings) {
        const idf = Math.log(1 + this.chunks.size / (1 + postings.size));
        for (const [chunkId, freq] of postings.entries()) {
          const chunk = this.chunks.get(chunkId);
          if (!chunk) continue;

          // Apply filters
          if (filter?.userId && chunk.userId !== filter.userId && chunk.userId !== 'demo-user') continue;
          if (filter?.subject && chunk.subject && chunk.subject.toLowerCase() !== filter.subject.toLowerCase()) continue;
          if (filter?.sourceType && chunk.sourceType !== filter.sourceType) continue;

          if (!scores.has(chunkId)) {
            scores.set(chunkId, { score: 0, matches: new Set() });
          }
          const curr = scores.get(chunkId)!;
          curr.score += freq * idf;
          curr.matches.add(token);
        }
      }
    }

    const results: { chunk: DocumentChunk; score: number; matchedTerms: string[] }[] = [];
    for (const [chunkId, { score, matches }] of scores.entries()) {
      const chunk = this.chunks.get(chunkId);
      if (chunk) {
        // Boost if multiple query terms matched
        const termCoverageBonus = matches.size / queryTokens.length;
        const normalizedScore = (score * (1 + termCoverageBonus * 1.5)) / 10;
        results.push({
          chunk,
          score: Math.min(1.0, normalizedScore),
          matchedTerms: Array.from(matches),
        });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  /**
   * Seed initial high-quality knowledge base for university law student
   */
  private seedDefaultKnowledge(): void {
    const seedDocs: DocumentMetadata[] = [
      {
        id: 'doc-contract-lecture-4',
        userId: 'demo-user',
        filename: 'Contract Law Lecture 4 - Consideration & Variations.pdf',
        contentType: 'application/pdf',
        subject: 'Contract Law',
        module: 'Contract Law Part I',
        topic: 'Consideration & Practical Benefit',
        tags: ['Consideration', 'Williams v Roffey', 'Stilk v Myrick', 'Lecture'],
        sourceType: 'lecture',
        uploadDate: '2026-10-04T14:30:00Z',
        summary: 'Lecture exploring the doctrine of consideration and the development of the practical benefit exception.',
        keyConcepts: ['Sufficiency vs Adequacy', 'Williams v Roffey Bros test', 'Part-payment of debt distinction'],
        processingStatus: 'indexed',
        extractedText: `CONTRACT LAW LECTURE 4: CONSIDERATION
Page 1: The Doctrinal Foundations
Definition: Currie v Misa (1875) LR 10 Ex 153: A valuable consideration, in the sense of the law, may consist either in some right, interest, profit, or benefit accruing to the one party, or some forbearance, detriment, loss, or responsibility, given, suffered, or undertaken by the other.

Page 2: Existing Contractual Duty
Rule: Stilk v Myrick (1809) 2 Camp 317: Performance of an existing contractual duty owed to the promisor is not good consideration.
Exception 1: Exceeding the duty: Hartley v Ponsonby (1857) 7 E&B 872. Where performance becomes dangerous and goes beyond original scope, extra hazard constitutes consideration.

Page 17: Modern Development - Practical Benefit
Williams v Roffey Bros & Nicholls (Contractors) Ltd [1991] 1 QB 1 (Court of Appeal).
Glidewell LJ formulated the 5-stage criteria:
1. If A has entered into a contract with B to do work or supply goods/services;
2. Before A has completely performed his obligations, B has reason to doubt whether A will be able to complete;
3. B thereupon promises A an additional payment in consideration of A's promise to perform on time;
4. As a result of giving his promise, B obtains in practice a benefit, or obviates a disbenefit;
5. B's promise is not given as a result of economic duress or fraud on the part of A;
THEN the benefit to B is capable of being consideration for B's promise.

Page 22: Critical Limitation - Part Payment of Debts
Does practical benefit apply to a promise to accept a lesser sum in settlement of a debt?
NO. Foakes v Beer (1884) 9 App Cas 605 and Pinnel's Case (1602) 5 Co Rep 117a remain good law.
Confirmed by the Court of Appeal in Re Selectmove Ltd [1995] 1 WLR 474 and the Supreme Court in MWB Business Exchange Centres Ltd v Rock Advertising Ltd [2018] UKSC 24.
Part payment of a debt is not satisfaction of the whole unless supported by fresh consideration or Promissory Estoppel (Central London Property Trust v High Trees House [1947] KB 130).`,
      },
      {
        id: 'doc-offer-acceptance-seminar',
        userId: 'demo-user',
        filename: 'Offer and Acceptance - Tutorial Handout.docx',
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        subject: 'Contract Law',
        module: 'Contract Formation',
        topic: 'Offer and Acceptance',
        tags: ['Offer', 'Invitation to Treat', 'Carlill', 'Tutorial'],
        sourceType: 'seminar',
        uploadDate: '2026-10-02T10:15:00Z',
        summary: 'Seminar briefing on the boundary between binding offers and invitations to treat.',
        keyConcepts: ['Bilateral vs Unilateral Offers', 'Invitations to Treat', 'Postal Acceptance Rule'],
        processingStatus: 'indexed',
        extractedText: `OFFER AND ACCEPTANCE SEMINAR BRIEF
Section 1: The Distinction Between Offer and Invitation to Treat
An offer is an expression of willingness to contract on specified terms, made with the intention that it is to become binding upon acceptance.
1. Shop Displays:
Fisher v Bell [1961] 1 QB 394: Display of flick knife in shop window was an invitation to treat.
Pharmaceutical Society of Great Britain v Boots Cash Chemists [1953] 1 QB 401: Display on self-service shelves is an invitation to treat; contract formed when cashier accepts payment.

Section 2: Advertisements & Unilateral Contracts
Partridge v Crittenden [1968] 1 WLR 1204: General rule that bilateral ads are invitations to treat.
Exception: Carlill v Carbolic Smoke Ball Co [1893] 1 QB 256: Unilateral offer to the world. Deposit of £1,000 at Alliance Bank demonstrated serious contractual intent. Acceptance through performance without prior notification.

Section 3: Communication of Acceptance & Instantaneous Communications
Adams v Lindsell (1818) 1 B&Ald 681: The Postal Rule - acceptance complete upon posting.
Brinkibon Ltd v Stahag Stahl [1983] 2 AC 34: Postal rule does not apply to instantaneous communications (telex, fax, email). Acceptance takes effect when received during normal business hours.`,
      },
      {
        id: 'doc-tort-negligence-notes',
        userId: 'demo-user',
        filename: 'Tort Law Lecture Notes - Duty of Care.pdf',
        contentType: 'application/pdf',
        subject: 'Tort Law',
        module: 'Tort Law II',
        topic: 'Negligence & Duty of Care',
        tags: ['Negligence', 'Caparo', 'Robinson', 'Duty of Care'],
        sourceType: 'lecture',
        uploadDate: '2026-09-28T16:00:00Z',
        summary: 'Notes on the evolution of duty of care from Donoghue v Stevenson to Robinson v Chief Constable.',
        keyConcepts: ['Lord Atkin Neighbour Principle', 'Caparo v Dickman', 'Robinson v Chief Constable recalibration'],
        processingStatus: 'indexed',
        extractedText: `TORT LAW: THE DUTY OF CARE IN NEGLIGENCE
Heading: Foundational Principles
Donoghue v Stevenson [1932] AC 562: Lord Atkin formulated the neighbour test: You must take reasonable care to avoid acts or omissions which you can reasonably foresee would be likely to injure your neighbour.

Heading: The Caparo Tripartite Framework
Caparo Industries plc v Dickman [1990] 2 AC 605:
1. Foreseeability of damage
2. Relationship of proximity
3. Fair, just and reasonable to impose duty of care

Heading: The Modern Supreme Court Recalibration
Robinson v Chief Constable of West Yorkshire Police [2018] UKSC 4:
Lord Reed clarified that Caparo is NOT an overarching test to be applied mechanically in every negligence claim.
Where an established category of duty exists in precedent, the court applies the precedent.
Caparo criteria only apply in truly novel situations.
Courts also draw a strict line between positive acts and pure omissions: there is generally no liability for failing to confer a benefit or prevent third-party injury unless an assumption of responsibility exists.`,
      },
    ];

    // Asynchronously index seed docs
    Promise.all(seedDocs.map((d) => this.addDocument(d))).catch((err) =>
      console.error('Error indexing seed knowledge:', err)
    );
  }
}

// Singleton knowledge store instance
export const knowledgeStore = new KnowledgeStore();
