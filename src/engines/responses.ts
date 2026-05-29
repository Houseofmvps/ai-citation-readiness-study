import type { EngineResult } from './types.js';
import { uniqueUrls } from './types.js';

// Shared parser for the OpenAI-style Responses API, used by both OpenAI
// (ChatGPT) and xAI (Grok), which adopted the same shape. The response has an
// `output` array; message items carry content blocks of type "output_text"
// with `text` and `annotations` of type "url_citation" that hold `url`.
// Verified against the OpenAI Responses API reference (openai-node).
export function parseResponsesApi(data: any): EngineResult {
  const output: any[] = Array.isArray(data?.output) ? data.output : [];
  const texts: string[] = [];
  const urls: (string | undefined)[] = [];

  for (const item of output) {
    if (item?.type === 'message' && Array.isArray(item.content)) {
      for (const block of item.content) {
        if (block?.type === 'output_text' && typeof block.text === 'string') texts.push(block.text);
        for (const ann of block?.annotations ?? []) {
          if (ann?.type === 'url_citation' && ann.url) urls.push(ann.url);
        }
      }
    }
  }

  let answerText = texts.join('\n').trim();
  // Convenience field some clients return at the top level.
  if (!answerText && typeof data?.output_text === 'string') answerText = data.output_text.trim();
  // xAI also surfaces a top-level citations array.
  if (Array.isArray(data?.citations)) for (const u of data.citations) if (typeof u === 'string') urls.push(u);

  return { answerText, sourceUrls: uniqueUrls(urls) };
}
