import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import { printPlan } from './plan.js';
import { run } from './runner.js';
import { extractBusinesses } from './extract.js';
import { auditDomain } from './audit.js';
import {
  businessStats,
  concentration,
  nonDeterminism,
  engineDivergence,
  signalCorrelation,
} from './aggregate.js';
import {
  OUT_DIR,
  RAW_FILE,
  EXTRACTED_FILE,
  AUDIT_FILE,
  SUMMARY_FILE,
  CSV_FILE,
  hasAnthropic,
} from './config.js';
import type { AuditSignals, ExtractedAnswer, RawAnswer } from './types.js';

async function readJsonl<T>(path: string): Promise<T[]> {
  try {
    const text = await readFile(path, 'utf8');
    return text
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l) as T);
  } catch {
    return [];
  }
}

async function cmdExtract(): Promise<void> {
  if (!hasAnthropic()) return console.log('  Set ANTHROPIC_API_KEY to run extraction.');
  const raw = await readJsonl<RawAnswer>(RAW_FILE);
  if (!raw.length) return console.log(`  No raw answers in ${RAW_FILE}. Run "npm run run" first.`);
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(EXTRACTED_FILE, '');
  let n = 0;
  for (const a of raw) {
    const businesses = await extractBusinesses(a);
    const out: ExtractedAnswer = { ...a, businesses };
    await appendFile(EXTRACTED_FILE, JSON.stringify(out) + '\n');
    if (++n % 50 === 0) console.log(`  extracted ${n}/${raw.length}`);
  }
  console.log(`  Done. ${n} answers -> ${EXTRACTED_FILE}. Next: npm run audit`);
}

async function cmdAudit(): Promise<void> {
  const extracted = await readJsonl<ExtractedAnswer>(EXTRACTED_FILE);
  if (!extracted.length) return console.log(`  No ${EXTRACTED_FILE}. Run "npm run extract" first.`);
  const domains = new Set<string>();
  for (const a of extracted) for (const b of a.businesses) if (b.domain) domains.add(b.domain);
  if (!domains.size) return console.log('  No resolvable domains found in extracted businesses.');
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(AUDIT_FILE, '');
  let n = 0;
  for (const d of domains) {
    const signals = await auditDomain(d);
    await appendFile(AUDIT_FILE, JSON.stringify(signals) + '\n');
    if (++n % 20 === 0) console.log(`  audited ${n}/${domains.size}`);
  }
  console.log(`  Done. ${n} domains -> ${AUDIT_FILE}. Next: npm run aggregate`);
}

async function cmdAggregate(): Promise<void> {
  const extracted = await readJsonl<ExtractedAnswer>(EXTRACTED_FILE);
  if (!extracted.length) return console.log(`  No ${EXTRACTED_FILE}. Run the pipeline first.`);
  const audits = await readJsonl<AuditSignals>(AUDIT_FILE);

  const stats = businessStats(extracted);
  const ranked = [...stats.values()].sort((a, b) => b.namedCount - a.namedCount);
  const citedDomains = new Set<string>();
  for (const s of stats.values()) if (s.domain) citedDomains.add(s.domain);

  const summary = {
    generatedAt: new Date().toISOString(),
    totals: {
      answers: extracted.length,
      okAnswers: extracted.filter((a) => a.ok).length,
      distinctBusinesses: stats.size,
    },
    concentrationTop3: concentration(stats, 3),
    nonDeterminism: nonDeterminism(extracted),
    engineDivergence: engineDivergence(extracted),
    signalCorrelation: signalCorrelation(audits, citedDomains),
    topBusinesses: ranked.slice(0, 25).map((s) => ({
      name: s.name,
      namedCount: s.namedCount,
      engines: s.engines.size,
      cities: s.cities.size,
      domain: s.domain ?? null,
    })),
  };

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(SUMMARY_FILE, JSON.stringify(summary, null, 2));

  const csv = [
    'business,named_count,engines,cities,domain',
    ...ranked.map((s) => `"${s.name.replace(/"/g, '""')}",${s.namedCount},${s.engines.size},${s.cities.size},${s.domain ?? ''}`),
  ].join('\n');
  await writeFile(CSV_FILE, csv);

  console.log(`\n  Summary -> ${SUMMARY_FILE}`);
  console.log(`  Top-3 concentration: ${(summary.concentrationTop3 * 100).toFixed(1)}% of all citations`);
  console.log(`  Non-determinism: ${(summary.nonDeterminism.rate * 100).toFixed(1)}% of cells changed across runs`);
  console.log(`  Engine overlap: ${(summary.engineDivergence.avgOverlap * 100).toFixed(1)}% avg pairwise`);
  console.log(`  CSV -> ${CSV_FILE}\n`);
}

async function main(): Promise<void> {
  const cmd = process.argv[2];
  switch (cmd) {
    case 'plan':
      return printPlan();
    case 'run':
      return run();
    case 'extract':
      return cmdExtract();
    case 'audit':
      return cmdAudit();
    case 'aggregate':
      return cmdAggregate();
    default:
      console.log('Usage: tsx src/cli.ts <plan|run|extract|audit|aggregate>');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
