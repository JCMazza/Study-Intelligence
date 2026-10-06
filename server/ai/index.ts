import { AIProvider } from './types.ts';
import { GeminiProvider } from './geminiProvider.ts';

let activeProvider: AIProvider = new GeminiProvider();

export function getAIProvider(): AIProvider {
  return activeProvider;
}

export function setAIProvider(provider: AIProvider): void {
  activeProvider = provider;
}

export * from './types.ts';
export * from './geminiProvider.ts';
