import type { AuditSignals, EngineId, ExtractedAnswer, NamedBusiness } from './types.js';

// Normalize a business name for grouping ("Dr. Smith Weight Loss, LLC" and
// "Dr Smith Weight Loss" should count as one entity).
export function normName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.,]/g, '')
    .replace(/\b(llc|inc|pllc|pc|md|the|clinic|center|centre)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function namedOnly(b: NamedBusiness[]): NamedBusiness[] {
  return b.filter((x) => x.mention === 'named');
}

export interface BusinessStat {
  name: string;
  namedCount: number; // times named in prose
  engines: Set<EngineId>;
  cities: Set<string>;
  domain?: string;
}

// Citation frequency + reach per business.
export function businessStats(answers: ExtractedAnswer[]): Map<string, BusinessStat> {
  const map = new Map<string, BusinessStat>();
  for (const a of answers) {
    for (const b of namedOnly(a.businesses)) {
      const key = normName(b.name);
      if (!key) continue;
      const cur =
        map.get(key) ??
        { name: b.name, namedCount: 0, engines: new Set<EngineId>(), cities: new Set<string>(), domain: b.domain };
      cur.namedCount += 1;
      cur.engines.add(a.engine);
      cur.cities.add(a.city);
      if (!cur.domain && b.domain) cur.domain = b.domain;
      map.set(key, cur);
    }
  }
  return map;
}

// Share of model: fraction of total named mentions captured by the top N.
export function concentration(stats: Map<string, BusinessStat>, topN = 3): number {
  const counts = [...stats.values()].map((s) => s.namedCount).sort((a, b) => b - a);
  const total = counts.reduce((s, n) => s + n, 0);
  if (total === 0) return 0;
  const top = counts.slice(0, topN).reduce((s, n) => s + n, 0);
  return top / total;
}

// Non-determinism: across repeat runs of the same (engine, query, city),
// did the set of named businesses change? Returns fraction of cells that
// were NOT identical across all their runs.
export function nonDeterminism(answers: ExtractedAnswer[]): { cells: number; volatile: number; rate: number } {
  const cells = new Map<string, Set<string>[]>();
  for (const a of answers) {
    if (!a.ok) continue;
    const key = `${a.engine}|${a.queryId}|${a.city}`;
    const set = new Set(namedOnly(a.businesses).map((b) => normName(b.name)));
    (cells.get(key) ?? cells.set(key, []).get(key)!).push(set);
  }
  let volatile = 0;
  for (const runs of cells.values()) {
    if (runs.length < 2) continue;
    const first = runs[0]!;
    const same = runs.every((s) => s.size === first.size && [...s].every((x) => first.has(x)));
    if (!same) volatile += 1;
  }
  const counted = [...cells.values()].filter((r) => r.length >= 2).length;
  return { cells: counted, volatile, rate: counted ? volatile / counted : 0 };
}

// Engine divergence: average pairwise Jaccard overlap of named-business
// sets across engines, for the same (query, city). Low overlap = engines
// disagree about who to recommend.
export function engineDivergence(answers: ExtractedAnswer[]): { comparisons: number; avgOverlap: number } {
  const byQC = new Map<string, Map<EngineId, Set<string>>>();
  for (const a of answers) {
    if (!a.ok) continue;
    const qc = `${a.queryId}|${a.city}`;
    const m = byQC.get(qc) ?? byQC.set(qc, new Map()).get(qc)!;
    const set = m.get(a.engine) ?? new Set<string>();
    for (const b of namedOnly(a.businesses)) set.add(normName(b.name));
    m.set(a.engine, set);
  }
  let sum = 0;
  let n = 0;
  for (const m of byQC.values()) {
    const engines = [...m.entries()];
    for (let i = 0; i < engines.length; i++) {
      for (let j = i + 1; j < engines.length; j++) {
        const A = engines[i]![1];
        const B = engines[j]![1];
        const union = new Set([...A, ...B]);
        if (union.size === 0) continue;
        const inter = [...A].filter((x) => B.has(x)).length;
        sum += inter / union.size;
        n += 1;
      }
    }
  }
  return { comparisons: n, avgOverlap: n ? sum / n : 0 };
}

// The product thesis: among cited businesses, what fraction have each
// citation signal? If a non-cited comparison set is supplied, report the
// gap. `citedDomains` is the set of domains that were named at least once.
export function signalCorrelation(
  audits: AuditSignals[],
  citedDomains: Set<string>,
): Record<string, { citedRate: number; otherRate: number; lift: number | null }> {
  const cited = audits.filter((a) => citedDomains.has(a.domain) && a.reachable);
  const other = audits.filter((a) => !citedDomains.has(a.domain) && a.reachable);
  const signals: (keyof AuditSignals)[] = [
    'schemaGraph',
    'localBusinessSchema',
    'faqSchema',
    'llmsTxt',
    'robotsAllowsAiBots',
    'hasFaqPage',
  ];
  const out: Record<string, { citedRate: number; otherRate: number; lift: number | null }> = {};
  for (const s of signals) {
    const cr = cited.length ? cited.filter((a) => a[s]).length / cited.length : 0;
    const or = other.length ? other.filter((a) => a[s]).length / other.length : 0;
    out[s] = { citedRate: cr, otherRate: or, lift: or > 0 ? cr / or : null };
  }
  return out;
}
