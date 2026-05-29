import type { EngineAdapter } from './types.js';
import { parseResponsesApi } from './responses.js';

// ChatGPT via the OpenAI Responses API with the web_search tool.
// Verified against the OpenAI Responses API reference. Older accounts use the
// tool type "web_search_preview"; set OPENAI_WEB_SEARCH_TOOL to override.
const TOOL = process.env.OPENAI_WEB_SEARCH_TOOL ?? 'web_search';

export const chatgptAdapter: EngineAdapter = {
  id: 'chatgpt',
  async ask(prompt: string, model: string) {
    const res = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ model, input: prompt, tools: [{ type: TOOL }] }),
    });
    if (!res.ok) throw new Error(`ChatGPT ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return parseResponsesApi(await res.json());
  },
};
