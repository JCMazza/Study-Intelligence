export interface AIChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIGenerateOptions {
  systemInstruction?: string;
  temperature?: number;
  maxTokens?: number;
  responseMimeType?: string;
  responseSchema?: any;
  enableSearchGrounding?: boolean;
}

export interface AIChatOptions extends AIGenerateOptions {
  history?: AIChatMessage[];
}

export interface GroundingReference {
  title: string;
  url?: string;
  snippet?: string;
}

export interface AIChatResponse {
  text: string;
  groundingReferences?: GroundingReference[];
  searchQueries?: string[];
  raw?: any;
}

/**
 * Provider-agnostic AI Generative Interface
 * Allows seamless switching between Gemini, OpenAI, Anthropic, or local models
 */
export interface AIProvider {
  name: string;

  /** Generate raw text from prompt */
  generate(prompt: string, options?: AIGenerateOptions): Promise<string>;

  /** Multi-turn chat conversation */
  chat(messages: AIChatMessage[], options?: AIChatOptions): Promise<AIChatResponse>;

  /** Multimodal analysis (photos of notes, diagrams, case scans) */
  analyseImage(image: { mimeType: string; base64: string }, prompt: string): Promise<string>;

  /** Summarise text concisely */
  summarise(text: string, maxWords?: number): Promise<string>;

  /** Classify text into topics/categories */
  classify(text: string, categories: string[]): Promise<string>;
}
