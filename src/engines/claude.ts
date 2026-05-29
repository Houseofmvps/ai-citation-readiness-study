import type { EngineAdapter, EngineResult } from './types.js';
import { uniqueUrls } from './types.js';

// Claude (Anthropic) with the web_search server tool.
// Verified against the Anthropic Messages API: the tool is enabled by adding
// { type: 'web_search_20250305', name: 'web_search' } to `tools`. Grounded
// URLs surface in two places in response.content:
//   - web_search_tool_result blocks -> content[].url  (the raw results)
//   - text blocks -> citations[] with type web_search_result_location -> url
// We collect both, and concatenate text blocks for the answer body.

interface ContentBlock {
  type: string;
  text?: string;
  citations?: Array<{ type?: string; url?: string }>;
  content?: Array<{ type?: string; url?: string }>; // inside web_search_tool_result
}

export const claudeAdapter: EngineAdapter = {
  id: 'claude',
  async ask(prompt: string, model: string): Promise<EngineResult> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY!,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
        tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }],
      }),
    });

    if (!res.ok) {
      throw new Error(`Claude ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }

    const data = (await res.json()) as { content: ContentBlock[] };
    const blocks = data.content ?? [];

    const answerText = blocks
      .filter((b) => b.type === 'text' && b.text)
      .map((b) => b.text)
      .join('\n')
      .trim();

    const urls: (string | undefined)[] = [];
    for (const b of blocks) {
      if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) {
        for (const r of b.content) urls.push(r.url);
      }
      if (b.type === 'text' && Array.isArray(b.citations)) {
        for (const c of b.citations) urls.push(c.url);
      }
    }

    return { answerText, sourceUrls: uniqueUrls(urls) };
  },
};
