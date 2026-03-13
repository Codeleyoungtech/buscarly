# Sprint 1 Status

Date: 2026-03-07

## Completed
- `scanner-worker` implemented with:
  - mock source ingestion (`SCANNER_SOURCE=mock`)
  - configurable source strategy (`mock` / `upwork` / `playwright`)
  - Upwork-first fetch path with optional Playwright fallback
  - KV dedup (`job:${platform}:${id}`)
  - queue enqueue to `jobs-scoring`
  - HTTP endpoints: `/health`, `/settings`, `/scan`
  - scheduled handler using same scan pipeline
- `scoring-worker` implemented with:
  - queue consumer for `jobs-scoring`
  - weighted score algorithm (skills, budget, payment verification, recency, hire rate)
  - D1 upsert to `jobs` table
  - threshold-based forward to `jobs-ai`
  - ack/retry handling per message
  - HTTP endpoints: `/health`, `/score`
- `scoring-worker` config defaults added in `wrangler.toml`:
  - `SCORE_THRESHOLD`
  - `MIN_BUDGET`
  - `USER_SKILLS`
- Smoke test script added: `scripts/smoke-sprint1.mjs`
- `ai-worker` implemented with:
  - queue consumer for `jobs-ai`
  - model routing (`groq` default, `gemini` for premium score threshold)
  - proposal draft generation (placeholder content contract)
  - default local user bootstrap (`INSERT OR IGNORE` on `users`)
  - proposal persistence to `proposals`
  - forward to `jobs-notifications` queue
  - HTTP endpoints: `/health`, `/generate`
- `notification-worker` implemented with:
  - queue consumer for `jobs-notifications`
  - provider-based dispatch (`log` / `telegram` / `both`)
  - Telegram send support via bot API
  - HTTP endpoints: `/health`, `/test-telegram`

## Verification
- `pnpm --filter @prospectai/scanner-worker typecheck` ✅
- `pnpm --filter @prospectai/scanner-worker build` ✅
- `pnpm --filter @prospectai/scoring-worker typecheck` ✅
- `pnpm --filter @prospectai/scoring-worker build` ✅
- `pnpm typecheck` ✅
- `pnpm build` ✅
- `pnpm smoke:sprint1` ✅

## Current Smoke Output Summary
- First scan: fetched 3, enqueued 3, deduped 0
- Second scan: fetched 3, enqueued 0, deduped 3
- Scoring consumed: 3
- Persisted in DB: 3
- Forwarded to AI queue: 2 (threshold 65)
- AI consumed: 2
- Proposals generated: 2
- Notifications consumed: 2

## Scanner/Scraper Settings
- Added scanner runtime settings in `workers/scanner-worker/wrangler.toml`:
  - `SCANNER_SOURCE`
  - `SCAN_LIMIT`
  - `ENABLE_PLAYWRIGHT_FALLBACK`
  - `SCRAPER_SERVICE_URL`
  - `UPWORK_API_BASE_URL`
- Added scraper Chromium settings scaffold:
  - [services/scraper/src/settings.ts](services/scraper/src/settings.ts)

## Next (Sprint 1 continuation)
- Replace mock scanner source with Upwork API client behind same interface.
- Add scanner source switch (`mock` / `upwork`) with env-validated startup logging.
- Persist scan diagnostics and failures to `analytics_events`.
