import { appendFile, mkdir } from 'node:fs/promises';
import { CITIES } from './data/cities.js';
import { QUERIES, expand } from './data/queries.js';
import { ADAPTERS, IMPLEMENTED } from './engines/index.js';
import { RUNS_PER_QUERY, ENGINE_DELAY_MS, OUT_DIR, RAW_FILE, MODELS, availableEngines } from './config.js';
import type { EngineId, RawAnswer } from './types.js';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Run all queries for a single engine, sequentially with polite spacing.
async function runEngine(engine: EngineId): Promise<{ ok: number; failed: number }> {
  const adapter = ADAPTERS[engine];
  const model = MODELS[engine];
  let ok = 0;
  let failed = 0;

  for (const city of CITIES) {
    for (const q of QUERIES) {
      const prompt = expand(q.template, city);
      for (let run = 0; run < RUNS_PER_QUERY; run++) {
        const base = {
          engine,
          model,
          queryId: q.id,
          intent: q.intent,
          city: `${city.name}, ${city.state}`,
          tier: city.tier,
          runIndex: run,
          prompt,
          ts: new Date().toISOString(),
        };
        let record: RawAnswer;
        try {
          const r = await adapter.ask(prompt, model);
          record = { ...base, answerText: r.answerText, sourceUrls: r.sourceUrls, ok: true };
          ok++;
        } catch (e) {
          record = {
            ...base,
            answerText: '',
            sourceUrls: [],
            ok: false,
            error: e instanceof Error ? e.message : String(e),
          };
          failed++;
        }
        await appendFile(RAW_FILE, JSON.stringify(record) + '\n');
        await sleep(ENGINE_DELAY_MS);
      }
    }
  }
  return { ok, failed };
}

export async function run(): Promise<void> {
  await mkdir(OUT_DIR, { recursive: true });

  const withKeys = availableEngines();
  const runnable = withKeys.filter((e) => IMPLEMENTED.includes(e));
  const skippedNoImpl = withKeys.filter((e) => !IMPLEMENTED.includes(e));

  if (runnable.length === 0) {
    console.log('\n  Nothing to run.');
    if (withKeys.length === 0) console.log('  No engine API keys found. Add keys to .env (see .env.example).');
    if (skippedNoImpl.length) {
      console.log(`  Keys present but adapters not wired yet: ${skippedNoImpl.join(', ')}.`);
      console.log('  Only "claude" is implemented today — set ANTHROPIC_API_KEY to run a pilot.');
    }
    return;
  }

  console.log(`\n  Running engines: ${runnable.join(', ')}`);
  if (skippedNoImpl.length) console.log(`  Skipping (adapter not wired): ${skippedNoImpl.join(', ')}`);
  console.log(`  Appending raw answers to ${RAW_FILE}\n`);

  const results = await Promise.all(
    runnable.map(async (e) => {
      const r = await runEngine(e);
      console.log(`  [${e}] done — ${r.ok} ok, ${r.failed} failed`);
      return r;
    }),
  );

  const ok = results.reduce((s, r) => s + r.ok, 0);
  const failed = results.reduce((s, r) => s + r.failed, 0);
  console.log(`\n  Collected ${ok} answers (${failed} failed). Next: npm run extract\n`);
}
