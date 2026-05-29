import type { EngineAdapter } from './types.js';

// These four adapters are intentionally NOT implemented yet. Each web-search
// API has details that drift (model names, how grounding is enabled, where
// source URLs appear), and none can be tested here without keys. Rather than
// write them from memory and risk silently-wrong data, each throws until it
// has been verified against current docs and wired. The intended approach and
// the doc to verify against is recorded inline for each.

function notWired(engine: string, doc: string): never {
  throw new Error(`${engine} adapter not wired yet — verify the web-search API at ${doc}, then implement ask().`);
}

// ChatGPT: OpenAI Responses API with the web_search tool. Read answer from
// output_text; source URLs from url_citation annotations on the output.
export const chatgptAdapter: EngineAdapter = {
  id: 'chatgpt',
  async ask() {
    return notWired('ChatGPT (OpenAI Responses + web_search)', 'https://platform.openai.com/docs/guides/tools-web-search');
  },
};

// Perplexity: chat/completions with a sonar model (search is native). Answer
// from choices[0].message.content; URLs from the response `citations` array.
export const perplexityAdapter: EngineAdapter = {
  id: 'perplexity',
  async ask() {
    return notWired('Perplexity (sonar)', 'https://docs.perplexity.ai/api-reference/chat-completions');
  },
};

// Gemini: generateContent with the google_search grounding tool. Answer from
// candidates[0].content; URLs from groundingMetadata.groundingChunks[].web.uri.
export const geminiAdapter: EngineAdapter = {
  id: 'gemini',
  async ask() {
    return notWired('Gemini (google_search grounding)', 'https://ai.google.dev/gemini-api/docs/grounding');
  },
};

// Grok: xAI chat/completions with Live Search enabled via search_parameters.
// Answer from choices[0].message.content; URLs from the returned citations.
export const grokAdapter: EngineAdapter = {
  id: 'grok',
  async ask() {
    return notWired('Grok (xAI Live Search)', 'https://docs.x.ai/docs/guides/live-search');
  },
};

// Google AI Overviews: no official API. Use a SERP provider that exposes the
// AI Overview block (e.g. SerpApi google engine -> ai_overview field).
export const googleAiOverviewAdapter: EngineAdapter = {
  id: 'google-ai-overview',
  async ask() {
    return notWired('Google AI Overview (SERP provider)', 'https://serpapi.com/google-ai-overview');
  },
};
