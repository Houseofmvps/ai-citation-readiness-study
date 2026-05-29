import type { EngineAdapter } from './types.js';

// Google AI Overviews has no official API. To capture it you need a SERP
// provider that exposes the AI Overview block (e.g. SerpApi google engine ->
// ai_overview field). That is a different shape from the chat engines, so it
// is left unwired. It throws until implemented, so it never emits guessed data.
export const googleAiOverviewAdapter: EngineAdapter = {
  id: 'google-ai-overview',
  async ask() {
    throw new Error(
      'Google AI Overview adapter not wired — implement via a SERP provider (https://serpapi.com/google-ai-overview) before enabling.',
    );
  },
};
