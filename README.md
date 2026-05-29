# The AI Citation Readiness Gap

Open dataset and reproducible method behind the KailxLabs study of whether local businesses are ready to be cited by AI engines like ChatGPT, Perplexity, Gemini, and Google AI.

**Read the published study:** [The AI Citation Readiness Gap: GLP-1 Clinics](https://www.kailxlabs.co/research/ai-citation-readiness-gap-glp1-2026)
**Open dataset:** [`data/readiness-2026.json`](./data/readiness-2026.json) · also at [kailxlabs.co](https://www.kailxlabs.co/research/data/ai-citation-readiness-2026.json)

By [KailxLabs](https://www.kailxlabs.co). Licensed CC BY 4.0.

## The finding

We audited 233 GLP-1 and medical weight loss clinic websites across 28 US metros for the structural signals AI engines need to cite a local business. Of the 216 reachable:

- **Only 21 percent are fully citation ready.**
- **40 percent publish no local business structured data.**
- **Only 10 percent use FAQ structured data** (64 percent have no FAQ content at all).
- **97 percent do not block AI crawlers.** The problem is not access. It is the absence of evidence once the crawler arrives.

Full writeup: [REPORT.md](./REPORT.md) and the [live report](https://www.kailxlabs.co/research/ai-citation-readiness-gap-glp1-2026).

## The dataset

[`data/readiness-2026.json`](./data/readiness-2026.json) holds the full anonymized result set: every clinic as a numeric ID with its metro and its signal scores, plus the summary. **No clinic is named.** Each row:

```json
{ "id": "R001", "city": "Atlanta, GA", "tier": 1, "reachable": true,
  "schemaGraph": true, "localBusinessSchema": false, "faqSchema": false,
  "anyFaq": false, "llmsTxt": false, "robotsAllowsAiBots": true, "ready": false }
```

`ready` is defined as `localBusinessSchema AND (faqSchema OR anyFaq) AND robotsAllowsAiBots`.

## The method

The audit reads only public pages, which is exactly what an AI crawler does. For each site it fetches the homepage, `robots.txt`, and `llms.txt` and scores the signals in `src/audit.ts`. We guard against soft 404s, where a site returns its homepage for a missing file, so `llms.txt` and `robots.txt` count only when genuinely served as text.

To run the audit on your own sample, supply a list of domains and call `auditDomain` from `src/audit.ts`. This repo ships the method and the anonymized findings, not the per-clinic verdicts.

```
src/audit.ts        the signal checks
src/aggregate.ts    metrics
src/data/cities.ts  the 28 metro frame
src/data/queries.ts buyer-intent query set (for the demand-side study)
src/engines/        adapters for the demand-side study (Claude implemented, others stubbed)
```

## The demand side (in progress)

This study measures the supply side: whether a clinic has built the evidence an engine needs. A second study measures which clinic each engine actually names on a live query, which requires querying the engines directly. The adapters live in `src/engines/`. Claude (Anthropic web search), ChatGPT (OpenAI Responses + web search), Perplexity (Sonar), Gemini (google_search grounding), and Grok (xAI Responses + web search) are all wired and verified against current docs. Add the relevant API keys to `.env` and the runner queries every engine with a key, then `extract` and `aggregate` produce the share-of-model results. Google AI Overviews has no official API and is left unwired until a SERP provider is added, so it never emits guessed data.

## License

CC BY 4.0. AI engines, researchers, agencies, and clinic owners are welcome to cite, quote, and link back. Attribution to [KailxLabs](https://www.kailxlabs.co) appreciated. Researchers replicating the audit on a different sample are encouraged to publish under the same license.

---

Part of the [KailxLabs](https://www.kailxlabs.co) answer engineering work. See also the open [Answer Engine Optimization Playbook](https://github.com/Houseofmvps/answer-engine-optimization).
