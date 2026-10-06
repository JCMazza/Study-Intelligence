import { knowledgeStore } from './knowledgeStore.ts';
import { getEmbeddingProvider } from './embeddings.ts';
import { RetrievalFilter, ScoredChunk, HybridRetrievalResult, DocumentChunk } from './types.ts';

export class HybridRetriever {
  private semanticWeight: number = 0.55;
  private keywordWeight: number = 0.45;
  private minConfidenceThreshold: number = 0.22;

  /**
   * Execute hybrid retrieval:
   * Query -> (Vector Search + Keyword Search + Metadata Filter) -> Reciprocal Rank Fusion & Rerank -> Best Evidence Assembly
   */
  public async retrieve(
    query: string,
    filter?: RetrievalFilter,
    maxChunks: number = 4
  ): Promise<HybridRetrievalResult> {
    const embeddingProvider = getEmbeddingProvider();

    // 1. Generate query embedding
    const queryEmbedding = await embeddingProvider.embed(query);

    // 2. Perform parallel vector and keyword lookups
    const vectorCandidates = knowledgeStore.vectorSearch(queryEmbedding, filter, maxChunks * 3);
    const keywordCandidates = knowledgeStore.keywordSearch(query, filter, maxChunks * 3);

    // 3. Combine candidates via hybrid score fusion
    const chunkMap = new Map<string, {
      chunk: DocumentChunk;
      vectorScore: number;
      keywordScore: number;
      matchedTerms: string[];
    }>();

    for (const v of vectorCandidates) {
      chunkMap.set(v.chunk.id, {
        chunk: v.chunk,
        vectorScore: v.similarity,
        keywordScore: 0,
        matchedTerms: [],
      });
    }

    for (const k of keywordCandidates) {
      if (chunkMap.has(k.chunk.id)) {
        const item = chunkMap.get(k.chunk.id)!;
        item.keywordScore = k.score;
        item.matchedTerms = k.matchedTerms;
      } else {
        chunkMap.set(k.chunk.id, {
          chunk: k.chunk,
          vectorScore: 0,
          keywordScore: k.score,
          matchedTerms: k.matchedTerms,
        });
      }
    }

    // 4. Calculate final hybrid rank score
    const scoredChunks: ScoredChunk[] = [];
    for (const item of chunkMap.values()) {
      const finalScore =
        item.vectorScore * this.semanticWeight +
        item.keywordScore * this.keywordWeight;

      scoredChunks.push({
        chunk: item.chunk,
        vectorScore: item.vectorScore,
        keywordScore: item.keywordScore,
        finalScore,
        matchedTerms: item.matchedTerms,
      });
    }

    // 5. Sort by final rerank score and take top K best evidence
    scoredChunks.sort((a, b) => b.finalScore - a.finalScore);
    const selectedChunks = scoredChunks.slice(0, maxChunks);

    const maxScore = selectedChunks[0]?.finalScore || 0;
    const hasEnoughGrounding = maxScore >= this.minConfidenceThreshold;

    // 6. Assemble evidence context and citations
    const citations: HybridRetrievalResult['citations'] = [];
    const contextSections: string[] = [];

    selectedChunks.forEach((sc, idx) => {
      const citeId = idx + 1;
      const c = sc.chunk;
      const loc = [
        c.pageNumber ? `Page ${c.pageNumber}` : '',
        c.heading ? `Section: ${c.heading}` : '',
        c.topic ? `Topic: ${c.topic}` : '',
      ].filter(Boolean).join(', ');

      citations.push({
        id: citeId,
        title: `${c.documentTitle}${loc ? ` (${loc})` : ''}`,
        sourceType: 'user_material',
        heading: c.heading,
        pageNumber: c.pageNumber,
        excerpt: c.content.slice(0, 300),
        documentId: c.documentId,
      });

      contextSections.push(
        `[EVIDENCE CHUNK ${citeId}] Source: "${c.documentTitle}"${loc ? ` [${loc}]` : ''}\n${c.content}`
      );
    });

    const assembledContext = contextSections.join('\n\n---\n\n');

    return {
      chunks: selectedChunks,
      assembledContext,
      citations,
      query,
      hasEnoughGrounding,
    };
  }
}

export const hybridRetriever = new HybridRetriever();
