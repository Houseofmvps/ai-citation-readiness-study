import type { EngineAdapter } from './types.js';
import { uniqueUrls } from './types.js';

// Perplexity via the Sonar API. Body uses the OpenAI chat-completions shape.
// Verified against docs.perplexity.ai: answer at choices[0].message.content,
// sources in the top-level `citations` array plus `search_results[].url`.
// The documented endpoint is /v1/sonar; set PERPLEXITY_URL to override (some
// setups use the OpenAI-compatible /chat/completions path).
const ENDPOINT = process.env.PERPLEXITY_URL ?? 'https://api.perplexity.ai/v1/sonar';

export const perplexityAdapter: EngineAdapter = {
  id: 'perplexity',
  async ask(prompt: string, model: string) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.PERPLEXITY_API_KEY!}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!res.ok) throw new Error(`Perplexity ${res.status}: ${(await res.text()).slice(0, 300)}`);

    const data: any = await res.json();
    const answerText: string = (data?.choices?.[0]?.message?.content ?? '').trim();
    const urls = [
      ...(Array.isArray(data?.citations) ? data.citations : []),
      ...(Array.isArray(data?.search_results) ? data.search_results.map((r: any) => r?.url) : []),
    ];
    return { answerText, sourceUrls: uniqueUrls(urls) };
  },
};
