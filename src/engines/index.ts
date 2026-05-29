import type { EngineId } from '../types.js';
import type { EngineAdapter } from './types.js';
import { claudeAdapter } from './claude.js';
import { chatgptAdapter } from './chatgpt.js';
import { perplexityAdapter } from './perplexity.js';
import { geminiAdapter } from './gemini.js';
import { grokAdapter } from './grok.js';
import { googleAiOverviewAdapter } from './stubs.js';

export const ADAPTERS: Record<EngineId, EngineAdapter> = {
  claude: claudeAdapter, // Anthropic web_search — verified
  chatgpt: chatgptAdapter, // OpenAI Responses + web_search — verified
  perplexity: perplexityAdapter, // Perplexity Sonar — verified
  gemini: geminiAdapter, // Gemini google_search grounding — verified
  grok: grokAdapter, // xAI Responses + web_search — verified
  'google-ai-overview': googleAiOverviewAdapter, // SERP-based, not wired
};

// Engines that are implemented (not throwing stubs). Google AI Overview needs
// a SERP provider and is intentionally left out until wired.
export const IMPLEMENTED: EngineId[] = ['claude', 'chatgpt', 'perplexity', 'gemini', 'grok'];
