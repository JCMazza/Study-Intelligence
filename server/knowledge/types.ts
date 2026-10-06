export type SourceType =
  | 'lecture'
  | 'seminar'
  | 'case'
  | 'legislation'
  | 'textbook'
  | 'journal'
  | 'personal_notes'
  | 'screenshot'
  | 'assignment'
  | 'reading_list'
  | 'diagram'
  | 'other';

export interface DocumentMetadata {
  id: string;
  userId: string;
  filename: string;
  contentType: string;
  subject: string;
  module?: string;
  topic: string;
  tags: string[];
  sourceType: SourceType;
  uploadDate: string;
  extractedText: string;
  summary: string;
  keyConcepts: string[];
  practiceQuestions?: string[];
  processingStatus: 'pending' | 'indexed' | 'error';
  originalImageData?: string; // Retains original image/diagram/photo for visual grounding
  fileSize?: string;
  chunkCount?: number;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  userId: string;
  documentTitle: string;
  pageNumber?: number;
  heading?: string;
  section?: string;
  topic?: string;
  subject?: string;
  sourceType: SourceType;
  content: string;
  tokenCount: number;
  embedding?: number[];
}

export interface RetrievalFilter {
  userId?: string;
  subject?: string;
  topic?: string;
  sourceType?: SourceType;
}

export interface ScoredChunk {
  chunk: DocumentChunk;
  vectorScore: number;
  keywordScore: number;
  finalScore: number;
  matchedTerms: string[];
}

export interface HybridRetrievalResult {
  chunks: ScoredChunk[];
  assembledContext: string;
  citations: {
    id: number;
    title: string;
    sourceType: string;
    heading?: string;
    pageNumber?: number;
    excerpt: string;
    documentId: string;
  }[];
  query: string;
  hasEnoughGrounding: boolean;
}
