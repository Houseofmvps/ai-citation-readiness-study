import type { EngineAdapter } from './types.js';
import { parseResponsesApi } from './responses.js';

// Grok via the xAI Responses API with the web_search tool. xAI adopted the
// OpenAI Responses shape, so it shares the parser. Verified against the xAI
// web search guide (https://api.x.ai/v1/responses, tools: [{type:web_search}]).
export const grokAdapter: EngineAdapter = {
  id: 'grok',
  async ask(prompt: string, model: string) {
    const res = await fetch('https://api.x.ai/v1/responses', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.XAI_API_KEY!}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ model, input: prompt, tools: [{ type: 'web_search' }] }),
    });
    if (!res.ok) throw new Error(`Grok ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return parseResponsesApi(await res.json());
  },
};
