import { CITIES } from './data/cities.js';
import { QUERIES } from './data/queries.js';
import { RUNS_PER_QUERY, availableEngines } from './config.js';
import type { EngineId } from './types.js';

// Rough planning-only cost per answer (USD). These are ballpark figures for
// budgeting, NOT authoritative pricing — confirm against each provider's
// current rates before relying on them. Web-grounded calls cost more than
// plain completions because of the search step.
const ROUGH_COST_PER_ANSWER: Record<EngineId, number> = {
  chatgpt: 0.03,
  perplexity: 0.012,
  gemini: 0.01,
  claude: 0.03,
  grok: 0.02,
  'google-ai-overview': 0.02, // SERP provider per-search credit
};

const ALL_ENGINES: EngineId[] = [
  'chatgpt',
  'perplexity',
  'gemini',
  'claude',
  'grok',
  'google-ai-overview',
];

export function printPlan(): void {
  const active = availableEngines();
  const engines = active.length ? active : ALL_ENGINES;
  const usingAll = active.length === 0;

  const perEngine = CITIES.length * QUERIES.length * RUNS_PER_QUERY;
  const total = perEngine * engines.length;

  console.log('\n  Who AI Recommends — run plan (GLP-1 / medical weight loss)\n');
  console.log(`  Cities:          ${CITIES.length}`);
  console.log(`  Queries/city:    ${QUERIES.length}`);
  console.log(`  Runs/query:      ${RUNS_PER_QUERY}`);
  console.log(`  Answers/engine:  ${perEngine.toLocaleString()}`);
  console.log(
    `  Engines:         ${engines.length}  ${
      usingAll ? '(no keys set — showing all 6 as if enabled)' : `(${engines.join(', ')})`
    }`,
  );
  console.log(`  ─────────────────────────────────`);
  console.log(`  TOTAL ANSWERS:   ${total.toLocaleString()}\n`);

  let lo = 0;
  let hi = 0;
  console.log('  Rough cost estimate (planning only — verify provider rates):');
  for (const e of engines) {
    const c = ROUGH_COST_PER_ANSWER[e];
    const eng = perEngine * c;
    lo += eng * 0.7;
    hi += eng * 1.4;
    console.log(`    ${e.padEnd(20)} ~$${eng.toFixed(2)}`);
  }
  // Add the extraction pass (one cheap Claude call per answer).
  const extraction = total * 0.004;
  lo += extraction * 0.7;
  hi += extraction * 1.4;
  console.log(`    ${'extraction (Claude)'.padEnd(20)} ~$${extraction.toFixed(2)}`);
  console.log(`  ─────────────────────────────────`);
  console.log(`  Estimated range: $${lo.toFixed(0)} – $${hi.toFixed(0)}\n`);

  // Time: dominated by rate-limit spacing, calls run per-engine in parallel.
  const minutes = Math.ceil((perEngine * 1.6) / 60);
  console.log(`  Wall-clock (engines in parallel, ~1.6s/call): ~${minutes} min\n`);

  if (usingAll) {
    console.log('  No engine keys detected. Copy .env.example to .env and add keys');
    console.log('  for the engines you want. The runner auto-skips missing ones.\n');
  }
}
