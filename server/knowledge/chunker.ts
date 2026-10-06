import { DocumentMetadata, DocumentChunk } from './types.ts';

interface ChunkingOptions {
  maxChunkSize?: number; // target max characters (e.g. 800 - 1200)
  minChunkSize?: number; // min characters to avoid trivial fragments
  chunkOverlap?: number;
}

export class SemanticChunker {
  private maxChunkSize: number;
  private minChunkSize: number;
  private chunkOverlap: number;

  constructor(options?: ChunkingOptions) {
    this.maxChunkSize = options?.maxChunkSize || 1000;
    this.minChunkSize = options?.minChunkSize || 150;
    this.chunkOverlap = options?.chunkOverlap || 120;
  }

  /**
   * Semantically chunks a document while preserving headings, sections, page references, and source metadata.
   */
  public chunkDocument(doc: DocumentMetadata): DocumentChunk[] {
    const text = doc.extractedText || '';
    if (!text.trim()) return [];

    const lines = text.split('\n');
    const chunks: DocumentChunk[] = [];

    let currentHeading = doc.topic || 'General Principle';
    let currentSection = doc.subject;
    let currentPage = 1;
    let currentBuffer: string[] = [];
    let currentLength = 0;

    const commitChunk = () => {
      const content = currentBuffer.join('\n').trim();
      if (content.length >= this.minChunkSize || chunks.length === 0) {
        chunks.push({
          id: `chk-${doc.id}-${chunks.length + 1}`,
          documentId: doc.id,
          userId: doc.userId,
          documentTitle: doc.filename,
          heading: currentHeading,
          section: currentSection,
          topic: doc.topic,
          subject: doc.subject,
          sourceType: doc.sourceType,
          pageNumber: currentPage,
          content,
          tokenCount: Math.ceil(content.length / 4),
        });
      }
      currentBuffer = [];
      currentLength = 0;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Detect Page numbers (e.g. "Page 17", "--- Page 2 ---", "[p. 4]")
      const pageMatch = trimmed.match(/^(?:---\s*)?(?:Page|p\.?)\s*(\d+)/i);
      if (pageMatch) {
        currentPage = parseInt(pageMatch[1], 10);
      }

      // Detect Major Headings (# Heading, ## Subheading, TOPIC:, RULE:, SECTION:)
      const headingMatch = trimmed.match(/^(?:#{1,4}\s+|TOPIC:\s*|SECTION:\s*|RULE:\s*)([^\n]+)/i);
      const isAllCapHeading = trimmed.length > 3 && trimmed.length < 50 && trimmed === trimmed.toUpperCase() && !trimmed.startsWith('-');

      if (headingMatch || isAllCapHeading) {
        // If we already have buffered content, commit prior chunk
        if (currentLength >= this.minChunkSize) {
          commitChunk();
        }
        currentHeading = headingMatch ? headingMatch[1].trim() : trimmed;
      }

      currentBuffer.push(line);
      currentLength += line.length + 1;

      // If buffer reached chunk size threshold and encounters paragraph boundary
      if (currentLength >= this.maxChunkSize && (trimmed === '' || trimmed.endsWith('.'))) {
        commitChunk();
      }
    }

    // Commit any remaining buffer
    if (currentBuffer.length > 0) {
      commitChunk();
    }

    return chunks;
  }
}
