# Threshold

Unofficial visa approval estimator. Paste your portfolio or attach Word (.docx) files, pick a visa, and get a per-criterion breakdown plus an overall estimate.

Covers O-1A, O-1B, EB-1A, EB-1B, EB-2 (advanced degree / exceptional ability) and EB-2 NIW. Not legal advice and not affiliated with USCIS.

## How it works
- `rules/*.json` holds the official criteria per visa (source: USCIS pages and 8 CFR 214.2(o), 204.5(h), (i), (k)).
- Each criterion becomes one scoring question for **Jev** (TypeSafe AI) through the Vercel AI Gateway (`typesafe-ai/jev`, AI SDK `experimental_evaluate`).
- The request runs 3 times and the probabilities are averaged, then combined into one percentage: (enough criteria met OR a single major award) AND every required condition.
- Claims are scored as written; nothing is verified and links are not opened.

## Setup
```bash
npm install
echo "AI_GATEWAY_API_KEY=your_key" > .env.local
npm run dev
```

| Variable | Purpose | Default |
|---|---|---|
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key | required |
| `NEXT_PUBLIC_SITE_URL` | public site URL used for share previews | https://visa-approval-rate.vercel.app |
| `SUNSET_AT` | ISO date after which the API returns 503 | `2026-09-26T00:00:00Z` |
| `RATE_LIMIT_PER_10MIN` | requests per IP per 10 minutes | 5 |
| `RATE_LIMIT_PER_DAY` | requests per IP per day | 25 |
| `RATE_LIMIT_GLOBAL_PER_DAY` | total requests per day | 1000 |

## Scripts
- `npm test` unit tests for the scoring math and rate limiter
- `npm run scrape` snapshot the USCIS pages into `rules/sources/` (a monthly GitHub Action opens a PR with the diff)

## Deploying (Vercel)
1. Import the repo and set `AI_GATEWAY_API_KEY`.
2. Set a spend limit on the AI Gateway.
3. Add a Firewall rate-limit rule for `/api/evaluate` (the built-in limiter is per instance, so best effort).
