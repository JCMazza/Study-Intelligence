import { GoogleGenAI } from '@google/genai';
import {
  AIProvider,
  AIChatMessage,
  AIGenerateOptions,
  AIChatOptions,
  AIChatResponse,
  GroundingReference,
} from './types.ts';

export class GeminiProvider implements AIProvider {
  public name = 'Google Gemini (gemini-3.8-flash)';
  private ai: GoogleGenAI | null = null;
  private hasKey: boolean;

  constructor() {
    const key = process.env.GEMINI_API_KEY;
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

  async generate(prompt: string, options?: AIGenerateOptions): Promise<string> {
    if (!this.ai || !this.hasKey) {
      return `[Provider offline fallback]: Processed prompt "${prompt.slice(0, 60)}..."`;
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

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config,
    });

    return response.text || '';
  }

  async chat(messages: AIChatMessage[], options?: AIChatOptions): Promise<AIChatResponse> {
    if (!this.ai || !this.hasKey) {
      const lastUser = messages[messages.length - 1]?.content || '';
      return {
        text: `[Offline Fallback Mode]\n\nBased on the retrieved context:\n${lastUser}`,
        groundingReferences: [],
      };
    }

    const config: any = {};
    if (options?.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }
    if (options?.enableSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    const contents: any[] = [];
    for (const msg of messages) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      });
    }

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config,
    });

    const text = response.text || '';
    const groundingReferences: GroundingReference[] = [];
    const searchQueries: string[] = [];

    const metadata = response.candidates?.[0]?.groundingMetadata;
    if (metadata?.groundingChunks) {
      metadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web) {
          groundingReferences.push({
            title: chunk.web.title || 'Web Reference',
            url: chunk.web.uri || '',
            snippet: chunk.web.snippet || '',
          });
        }
      });
    }
    if (metadata?.webSearchQueries) {
      searchQueries.push(...metadata.webSearchQueries);
    }

    return {
      text,
      groundingReferences,
      searchQueries,
      raw: response,
    };
  }

  async analyseImage(image: { mimeType: string; base64: string }, prompt: string): Promise<string> {
    if (!this.ai || !this.hasKey) {
      return JSON.stringify({
        title: 'Extracted Document',
        subject: 'Law',
        topic: 'General Principle',
        extractedText: 'Sample transcription of handwritten notes: doctrine of consideration and practical benefit.',
        summary: 'Notes on legal principles with authorities.',
        keyConcepts: ['Legal Doctrine', 'Case Precedent'],
        practiceQuestions: ['Explain the primary rule.'],
        tags: ['Notes', 'Law'],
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

  async summarise(text: string, maxWords = 150): Promise<string> {
    const prompt = `Provide a concise, high-yield summary of the following text in under ${maxWords} words:\n\n${text.slice(0, 8000)}`;
    return this.generate(prompt);
  }

  async classify(text: string, categories: string[]): Promise<string> {
    const prompt = `Classify this text into the best matching category from this list: [${categories.join(', ')}]. Return only the chosen category name.\n\nText: ${text.slice(0, 1000)}`;
    const result = await this.generate(prompt);
    return result.trim();
  }
}
