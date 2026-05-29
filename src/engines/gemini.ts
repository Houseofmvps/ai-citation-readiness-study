import type { EngineAdapter } from './types.js';
import { uniqueUrls } from './types.js';

// Gemini via generateContent with the google_search grounding tool.
// Verified against ai.google.dev: answer at candidates[0].content.parts[].text,
// source URLs at candidates[0].groundingMetadata.groundingChunks[].web.uri.
export const geminiAdapter: EngineAdapter = {
  id: 'gemini',
  async ask(prompt: string, model: string) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY!,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);

    const data: any = await res.json();
    const cand = data?.candidates?.[0];
    const answerText: string = (cand?.content?.parts ?? [])
      .map((p: any) => p?.text)
      .filter((t: any): t is string => typeof t === 'string')
      .join('\n')
      .trim();
    const urls = (cand?.groundingMetadata?.groundingChunks ?? []).map((c: any) => c?.web?.uri);
    return { answerText, sourceUrls: uniqueUrls(urls) };
  },
};
