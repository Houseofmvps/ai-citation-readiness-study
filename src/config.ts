import 'dotenv/config';
import type { EngineId } from './types.js';

// How many times each query is asked on each engine. Repeat runs are how
// we measure non-determinism (does the named business change between runs).
export const RUNS_PER_QUERY = 4;

// Politeness / rate-limit spacing between calls to the same engine (ms).
export const ENGINE_DELAY_MS = 1500;

export const OUT_DIR = 'data-out';
export const RAW_FILE = `${OUT_DIR}/raw-answers.jsonl`;
export const EXTRACTED_FILE = `${OUT_DIR}/extracted.jsonl`;
export const AUDIT_FILE = `${OUT_DIR}/audits.jsonl`;
export const SUMMARY_FILE = `${OUT_DIR}/summary.json`;
export const CSV_FILE = `${OUT_DIR}/citations.csv`;

// Default model per engine. Override via env if you want a different tier.
export const MODELS: Record<EngineId, string> = {
  chatgpt: process.env.OPENAI_MODEL ?? 'gpt-4o',
  perplexity: process.env.PERPLEXITY_MODEL ?? 'sonar',
  gemini: process.env.GEMINI_MODEL ?? 'gemini-2.0-flash',
  claude: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-6',
  grok: process.env.XAI_MODEL ?? 'grok-4',
  'google-ai-overview': 'serpapi-ai-overview',
};

// Which engines are runnable given the keys present in the environment.
export function availableEngines(): EngineId[] {
  const present: Array<[EngineId, string | undefined]> = [
    ['chatgpt', process.env.OPENAI_API_KEY],
    ['perplexity', process.env.PERPLEXITY_API_KEY],
    ['gemini', process.env.GEMINI_API_KEY],
    ['claude', process.env.ANTHROPIC_API_KEY],
    ['grok', process.env.XAI_API_KEY],
    ['google-ai-overview', process.env.SERPAPI_KEY],
  ];
  return present.filter(([, key]) => !!key).map(([id]) => id);
}

export const hasAnthropic = () => !!process.env.ANTHROPIC_API_KEY;
