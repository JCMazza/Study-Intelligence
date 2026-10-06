import { GoogleGenAI } from '@google/genai';

export interface AIGenerateOptions {
  systemInstruction?: string;
  temperature?: number;
  maxTokens?: number;
  responseMimeType?: string;
  responseSchema?: any;
  enableSearchGrounding?: boolean;
}

export interface ImageInput {
  mimeType: string;
  base64: string;
}

/**
 * Provider-agnostic AI Generative Interface
 * Isolates the application from direct Gemini, OpenAI, Anthropic, or local model API calls.
 */
export interface AIProvider {
  name: string;

  /**
   * Generates a complete text response from a prompt.
   */
  generate(prompt: string, options?: AIGenerateOptions): Promise<string>;

  /**
   * Streams a text response chunk by chunk and returns the accumulated complete text.
   */
  stream(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: AIGenerateOptions
  ): Promise<string>;

  /**
   * Performs multimodal analysis on an uploaded image (handwritten notes, diagrams, case brief scans).
   */
  analyseImage(image: ImageInput, prompt: string): Promise<string>;
}

/**
 * GeminiProvider
 * Implementation of AIProvider using the @google/genai SDK.
 */
export class GeminiProvider implements AIProvider {
  public name = 'Google Gemini (gemini-3.8-flash)';
  private ai: GoogleGenAI | null = null;
  private hasKey: boolean;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.GEMINI_API_KEY;
    this.hasKey = Boolean(key && key !== 'MY_GEMINI_API_KEY');
    if (this.hasKey) {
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

  /**
   * Generates text using gemini-3.8-flash
   */
  async generate(prompt: string, options?: AIGenerateOptions): Promise<string> {
    if (!this.ai || !this.hasKey) {
      return `[AI Provider Offline]: Processed prompt: "${prompt.slice(0, 100)}..."`;
    }

    const config: any = {};
    if (options?.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }
    if (options?.responseMimeType) {
      config.responseMimeType = options.responseMimeType;
    }
    if (options?.responseSchema) {
      config.responseSchema = options.responseSchema;
    }
    if (options?.enableSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }
    if (options?.temperature !== undefined) {
      config.temperature = options.temperature;
    }

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config,
    });

    return response.text || '';
  }

  /**
   * Streams content chunk by chunk using generateContentStream
   */
  async stream(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: AIGenerateOptions
  ): Promise<string> {
    if (!this.ai || !this.hasKey) {
      const fallback = `[AI Provider Offline Streaming]: Content for "${prompt.slice(0, 80)}"`;
      onChunk(fallback);
      return fallback;
    }

    const config: any = {};
    if (options?.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }
    if (options?.enableSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }
    if (options?.temperature !== undefined) {
      config.temperature = options.temperature;
    }

    const responseStream = await this.ai.models.generateContentStream({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config,
    });

    let accumulatedText = '';
    for await (const chunk of responseStream) {
      const textChunk = chunk.text || '';
      if (textChunk) {
        accumulatedText += textChunk;
        onChunk(textChunk);
      }
    }

    return accumulatedText;
  }

  /**
   * Multimodal analysis for handwritten notes, textbook pages, diagrams, and case scans
   */
  async analyseImage(image: ImageInput, prompt: string): Promise<string> {
    if (!this.ai || !this.hasKey) {
      return JSON.stringify({
        title: 'Analyzed Document',
        subject: 'Law',
        topic: 'Core Principle',
        extractedText: 'Sample transcription of handwritten notes: doctrine of consideration and practical benefit.',
        summary: 'Transcribed notes with key legal doctrines.',
        keyConcepts: ['Legal Doctrine', 'Case Precedent'],
        practiceQuestions: ['Explain how the primary test applies.'],
        tags: ['Image Notes', 'Law'],
      });
    }

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: image.base64,
              mimeType: image.mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: 'application/json',
      },
    });

    return response.text || '{}';
  }
}

// Default export singleton provider instance
export const defaultAIProvider: AIProvider = new GeminiProvider();
