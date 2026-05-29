import type { EngineId } from '../types.js';
import type { EngineAdapter } from './types.js';
import { claudeAdapter } from './claude.js';
import {
  chatgptAdapter,
  perplexityAdapter,
  geminiAdapter,
  grokAdapter,
  googleAiOverviewAdapter,
} from './stubs.js';

export const ADAPTERS: Record<EngineId, EngineAdapter> = {
  claude: claudeAdapter, // verified + implemented
  chatgpt: chatgptAdapter, // throws until wired
  perplexity: perplexityAdapter,
  gemini: geminiAdapter,
  grok: grokAdapter,
  'google-ai-overview': googleAiOverviewAdapter,
};

// Engines that are actually implemented (not throwing stubs).
export const IMPLEMENTED: EngineId[] = ['claude'];
