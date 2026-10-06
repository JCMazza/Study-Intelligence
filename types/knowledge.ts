/**
 * Core Knowledge & RAG Architecture Types
 * Designed for multi-subject indexing and provenance source tracking.
 */

export type SourceType =
  | 'lecture'
  | 'seminar'
  | 'case'
  | 'legislation'
  | 'textbook'
  | 'journal'
  | 'personal_notes'
  | 'screenshot'
  | 'diagram'
  | 'assignment'
  | 'reading_list'
  | 'other';

export interface EmbeddingVector {
  values: number[];
  dimension: number;
  modelName?: string;
}

export interface MaterialMetadata {
  id: string;
  userId: string;
  filename: string;
  contentType: string;
  subject: string; // Multi-subject support: Law, Medicine, Engineering, Economics, Humanities, etc.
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
  originalImageData?: string; // Retains original visual context (photo of handwritten notes, diagram, scan)
  fileSize?: string;
  chunkCount?: number;
}

export interface KnowledgeChunk {
  id: string;
  materialId: string;
  userId: string;
  documentTitle: string;
  subject: string;
  topic: string;
  pageNumber?: number;
  heading?: string;
  section?: string;
  sourceType: SourceType;
  content: string;
  tokenCount: number;
  embedding?: EmbeddingVector;
}

export interface RetrievalResult {
  chunk: KnowledgeChunk;
  score: number;
  vectorSimilarity?: number;
  keywordScore?: number;
  matchedTerms?: string[];
}
