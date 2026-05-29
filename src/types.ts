export type EngineId =
  | 'chatgpt'
  | 'perplexity'
  | 'gemini'
  | 'claude'
  | 'grok'
  | 'google-ai-overview';

// One assistant answer to one query, on one engine, on one run.
export interface RawAnswer {
  engine: EngineId;
  model: string;
  queryId: string;
  intent: string;
  city: string; // "Austin, TX"
  tier: 1 | 2;
  runIndex: number;
  prompt: string;
  answerText: string;
  // Source URLs the engine attached to the answer (footnotes / grounding).
  sourceUrls: string[];
  ts: string; // ISO timestamp, stamped at write time
  ok: boolean;
  error?: string;
}

// A business named in an answer, after extraction.
export interface NamedBusiness {
  name: string;
  // tier of citation: named in prose, or only present as a source link
  mention: 'named' | 'source-only';
  domain?: string; // resolved when a matching source URL exists
}

export interface ExtractedAnswer extends RawAnswer {
  businesses: NamedBusiness[];
}

// What we audit on each cited business's site. These are the signals the
// study correlates against citation frequency — i.e. the product thesis.
export interface AuditSignals {
  domain: string;
  reachable: boolean;
  schemaGraph: boolean; // Schema.org @graph present
  localBusinessSchema: boolean; // LocalBusiness / MedicalClinic / etc.
  faqSchema: boolean;
  llmsTxt: boolean; // /llms.txt exists
  robotsAllowsAiBots: boolean; // GPTBot etc. not blocked
  hasFaqPage: boolean;
  seoScore?: number;
  geoScore?: number;
  aeoScore?: number;
}
