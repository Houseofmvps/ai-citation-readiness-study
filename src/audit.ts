import type { AuditSignals } from './types.js';

async function get(url: string, timeoutMs = 12000): Promise<{ ok: boolean; status: number; body: string }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'KailxLabsResearchBot/1.0 (+https://www.kailxlabs.co)' },
    });
    const body = await res.text();
    return { ok: res.ok, status: res.status, body };
  } catch {
    return { ok: false, status: 0, body: '' };
  } finally {
    clearTimeout(t);
  }
}

// Does robots.txt block the major AI crawlers from the site root?
function robotsAllowsAi(robots: string): boolean {
  if (!robots.trim()) return true; // no robots.txt = not blocked
  const lines = robots.split('\n').map((l) => l.trim().toLowerCase());
  let appliesToAi = false;
  let blockedRoot = false;
  for (const line of lines) {
    if (line.startsWith('user-agent:')) {
      const ua = line.split(':')[1]?.trim() ?? '';
      appliesToAi = ua === '*' || ua.includes('gptbot') || ua.includes('oai') || ua.includes('claudebot') || ua.includes('perplexity') || ua.includes('google-extended');
    } else if (appliesToAi && line.startsWith('disallow:')) {
      const path = line.split(':')[1]?.trim() ?? '';
      if (path === '/') blockedRoot = true;
    }
  }
  return !blockedRoot;
}

export async function auditDomain(domain: string): Promise<AuditSignals> {
  const base = `https://${domain}`;
  const [home, llms, robots] = await Promise.all([
    get(`${base}/`),
    get(`${base}/llms.txt`),
    get(`${base}/robots.txt`),
  ]);

  const html = home.body;
  const lower = html.toLowerCase();

  // Guard against soft 404s: some sites return their HTML homepage with a
  // 200 for /llms.txt or /robots.txt instead of a real 404. A genuine
  // llms.txt is plain text, not markup.
  const looksHtml = (s: string) => /<!doctype html|<html[\s>]/i.test(s);
  const realLlms = llms.ok && llms.body.trim().length > 50 && !looksHtml(llms.body);
  const realRobots = robots.ok && !looksHtml(robots.body) ? robots.body : '';

  const result: AuditSignals = {
    domain,
    reachable: home.ok,
    schemaGraph: html.includes('"@graph"'),
    localBusinessSchema: /"@type"\s*:\s*"(LocalBusiness|MedicalClinic|MedicalBusiness|Dentist|Physician|HealthAndBeautyBusiness|MedicalOrganization)"/.test(html),
    faqSchema: html.includes('"FAQPage"'),
    llmsTxt: realLlms,
    robotsAllowsAiBots: robotsAllowsAi(realRobots),
    hasFaqPage: /href=["'][^"']*faq/i.test(html) || lower.includes('frequently asked questions') || html.includes('"FAQPage"'),
  };
  return result;
}
