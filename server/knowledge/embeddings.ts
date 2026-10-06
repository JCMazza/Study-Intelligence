import { GoogleGenAI } from '@google/genai';

export interface EmbeddingProvider {
  name: string;
  dimension: number;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

/**
 * Local Deterministic Vector Embedding Provider
 * Fast, self-contained, no external API costs or rate limits.
 * Uses sub-word hashing and semantic term weighting to produce 256-dimensional unit vectors.
 */
export class LocalVectorEmbeddingProvider implements EmbeddingProvider {
  public name = 'Local Portable Embedding Engine';
  public dimension = 256;

  async embed(text: string): Promise<number[]> {
    const vector = new Array(this.dimension).fill(0);
    const cleaned = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const tokens = cleaned.split(/\s+/).filter(Boolean);

    if (tokens.length === 0) return vector;

    tokens.forEach((token, index) => {
      // Primary token hash
      let hash = 0;
      for (let i = 0; i < token.length; i++) {
        hash = (hash << 5) - hash + token.charCodeAt(i);
        hash |= 0;
      }

      const idx1 = Math.abs(hash) % this.dimension;
      const idx2 = Math.abs(hash * 31 + index) % this.dimension;
      const weight = 1.0 + Math.log(1 + token.length);

      vector[idx1] += weight;
      vector[idx2] += weight * 0.5;

      // N-gram sub-word feature
      for (let j = 0; j < token.length - 2; j++) {
        const sub = token.slice(j, j + 3);
        let subHash = 0;
        for (let k = 0; k < sub.length; k++) {
          subHash = (subHash << 3) - subHash + sub.charCodeAt(k);
          subHash |= 0;
        }
        const subIdx = Math.abs(subHash) % this.dimension;
        vector[subIdx] += 0.3;
      }
    });

    // L2 Normalize to unit vector for cosine distance
    let norm = 0;
    for (let i = 0; i < this.dimension; i++) {
      norm += vector[i] * vector[i];
    }
    norm = Math.sqrt(norm);

    if (norm > 0) {
      for (let i = 0; i < this.dimension; i++) {
        vector[i] /= norm;
      }
    }

    return vector;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embed(t)));
  }
}

/**
 * Google GenAI Embedding Provider
 * Plugs in when GEMINI_API_KEY is available.
 */
export class GeminiEmbeddingProvider implements EmbeddingProvider {
  public name = 'Google Gemini (gemini-embedding-2-preview)';
  public dimension = 768;
  private ai: GoogleGenAI | null = null;
  private fallback: LocalVectorEmbeddingProvider;

  constructor() {
    this.fallback = new LocalVectorEmbeddingProvider();
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      this.ai = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  async embed(text: string): Promise<number[]> {
    if (!this.ai) {
      return this.fallback.embed(text);
    }
    try {
      const response = await this.ai.models.embedContent({
        model: 'gemini-embedding-2-preview',
        contents: text.slice(0, 2048),
      });
      const resAny = response as any;
      const values = resAny.embedding?.values || resAny.embeddings?.[0]?.values;
      if (values && values.length > 0) {
        return values;
      }
      return this.fallback.embed(text);
    } catch (err) {
      console.warn('Gemini embedding error, falling back to local portable embeddings:', err);
      return this.fallback.embed(text);
    }
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embed(t)));
  }
}

let activeEmbeddingProvider: EmbeddingProvider = new GeminiEmbeddingProvider();

export function getEmbeddingProvider(): EmbeddingProvider {
  return activeEmbeddingProvider;
}

export function setEmbeddingProvider(provider: EmbeddingProvider): void {
  activeEmbeddingProvider = provider;
}
