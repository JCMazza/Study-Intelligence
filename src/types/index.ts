import { VerificationReport } from './verification';
export * from './verification';

export type AuthorityType = 
  | 'primary_authority' // Statutes, Supreme Court, Court of Appeal, High Court
  | 'secondary_authority' // Law Commission, leading treatises, Law Quarterly Review
  | 'academic' // University journals, academic scholarship
  | 'user_material' // Student's uploaded notes, slides, scans
  | 'web'; // General verified web reference

export interface Citation {
  id: number;
  title: string;
  sourceType: AuthorityType;
  url?: string;
  excerpt: string;
  date?: string;
  courtOrPublisher?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  university: string;
  course: string;
  jurisdiction: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface LearningMaterial {
  id: string;
  userId: string;
  title: string;
  subject: string; // e.g. "Contract Law", "Criminal Law", "Tort Law", "Public Law"
  topic: string; // e.g. "Consideration", "Offer & Acceptance", "Duty of Care"
  type: 'image' | 'pdf' | 'doc' | 'presentation' | 'text' | 'notes';
  sourceType?: string; // 'lecture' | 'seminar' | 'case' | 'legislation' | 'textbook' | 'journal' | 'personal_notes' | 'screenshot' | 'diagram'
  chunkCount?: number;
  summary: string;
  extractedText: string;
  keyConcepts: string[];
  practiceQuestions: string[];
  tags: string[];
  uploadDate: string;
  source: string;
  fileSize?: string;
  imageData?: string; // base64 preview for photos of handwritten notes/diagrams
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sourceMode?: 'materials' | 'web' | 'both' | 'deep-research';
  citations?: Citation[];
  usedMaterials?: string[];
  searchQueries?: string[];
  notEnoughMaterialGrounding?: boolean;
  usedChunksCount?: number;
  verificationReport?: VerificationReport;
}

export interface SyllabusWeek {
  weekNumber: number;
  title: string;
  topics: string[];
  keyAuthorities: string[];
  estimatedHours: number;
  completed: boolean;
  recommendedMaterials: string[];
  practiceQuestion: string;
  userMasteryScore?: number;
}

export interface Syllabus {
  id: string;
  courseTitle: string;
  estimatedTotalHours: number;
  adaptiveSummary: string;
  adaptiveRecommendation?: string;
  weeks: SyllabusWeek[];
  lastUpdated: string;
}

export interface DeepResearchFinding {
  heading: string;
  content: string;
  citationIds: number[];
}

export interface DeepResearchSession {
  id: string;
  query: string;
  jurisdiction: string;
  isLegal: boolean;
  createdAt: string;
  summary: string;
  subQuestions: string[];
  findings: DeepResearchFinding[];
  citations: Citation[];
  conclusion: string;
  westlawQuery?: string;
  lexisQuery?: string;
  verificationReport?: VerificationReport;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WorkDocument {
  id: string;
  title: string;
  type: 'memo' | 'brief' | 'review' | 'article' | 'notes';
  content: string;
  tags: string[];
  lastModified: string;
  wordCount: number;
}
