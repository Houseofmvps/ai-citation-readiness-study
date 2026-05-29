import type { NamedBusiness, RawAnswer } from './types.js';
import { normName } from './aggregate.js';

const EXTRACT_MODEL = process.env.EXTRACT_MODEL ?? 'claude-haiku-4-5-20251001';

const SYSTEM = `You extract the names of specific local businesses (clinics, practices, medical
spas, weight loss centers, named doctors' practices) that are recommended or named in an
answer to a "who should I go to" style question. Rules:
- Only real, specific provider names. NOT drug names (Ozempic, semaglutide), NOT generic
  phrases ("a local clinic", "your primary care doctor"), NOT directories (Yelp, Healthgrades).
- Return STRICT JSON: {"businesses":[{"name":"..."}]}. No prose.`;

function hostOf(url: string): string | undefined {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

// Attach a domain to a business when a source URL's host shares a meaningful
// token with the business name (best-effort; left undefined when unclear).
function matchDomain(name: string, sourceUrls: string[]): string | undefined {
  const tokens = normName(name).split(' ').filter((t) => t.length >= 4);
  for (const url of sourceUrls) {
    const host = hostOf(url);
    if (!host) continue;
    const hostKey = host.split('.')[0] ?? '';
    if (tokens.some((t) => hostKey.includes(t.slice(0, 6)) || t.includes(hostKey))) {
      return host;
    }
  }
  return undefined;
}

export async function extractBusinesses(answer: RawAnswer): Promise<NamedBusiness[]> {
  if (!answer.ok || !answer.answerText.trim()) return [];

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: EXTRACT_MODEL,
      max_tokens: 512,
      system: SYSTEM,
      messages: [{ role: 'user', content: answer.answerText }],
    }),
  });

  if (!res.ok) throw new Error(`extract ${res.status}: ${(await res.text()).slice(0, 200)}`);

  const data = (await res.json()) as { content: Array<{ type: string; text?: string }> };
  const text = data.content.find((b) => b.type === 'text')?.text ?? '{}';

  let parsed: { businesses?: Array<{ name?: string }> } = {};
  try {
    const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
    parsed = JSON.parse(json);
  } catch {
    return [];
  }

  const seen = new Set<string>();
  const out: NamedBusiness[] = [];
  for (const b of parsed.businesses ?? []) {
    const name = (b.name ?? '').trim();
    const key = normName(name);
    if (!name || !key || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, mention: 'named', domain: matchDomain(name, answer.sourceUrls) });
  }
  return out;
}
