import type { EngineId } from '../types.js';

export interface EngineResult {
  answerText: string;
  sourceUrls: string[];
}

export interface EngineAdapter {
  id: EngineId;
  // Ask one buyer-intent question with web search / grounding enabled.
  ask(prompt: string, model: string): Promise<EngineResult>;
}

export function uniqueUrls(urls: (string | undefined | null)[]): string[] {
  return [...new Set(urls.filter((u): u is string => !!u))];
}
