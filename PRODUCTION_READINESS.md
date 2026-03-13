# Production Readiness Checklist

Use this checklist before enabling live scans or auto-apply.

## 1) Credentials and access
- Upwork access token and jobs endpoint are configured if Upwork is enabled.
- At least one AI provider key configured (Groq or Gemini).
- Telegram bot token/chat ID set if notifications use Telegram.

## 2) Cloudflare resources
- D1 database created and bound to `DB` in all workers that use it.
- KV namespace created and bound to `JOBS_KV` in scanner worker.
- Queues created and bound correctly:
  - `jobs-scoring` (scanner -> scoring)
  - `jobs-ai` (scoring -> ai)
  - `jobs-notifications` (ai -> notification)

## 3) Runtime configuration
- `SCANNER_SOURCE=playwright` for non-Upwork sources.
- `ACTIVE_PLATFORMS=freelancer,linkedin,reddit` (start single platform if needed).
- `SCAN_MAX_AGE_MINUTES=10` to filter out stale listings.
- `SCRAPER_SERVICE_URL` points to the live scraper host.
- `AUTO_APPLY_ENABLED=false` for initial validation runs.
- `SCRAPER_PUBLIC_ONLY=true` if you only want discovery and no submissions.

## 4) Scraper service
- Scraper deployed with `/health`, `/scrape/:platform`, `/submit/:platform` returning 200s.
- Playwright enabled in production runtime (and browser dependencies installed).
- Any session/cookies storage strategy in place if required by platform.

## 5) Data integrity
- D1 migrations applied in production.
- Dedupe TTL configured (`DEDUP_TTL_SECONDS`) and verified.
- Score thresholds tuned to a safe initial value (`SCORE_THRESHOLD=65`).

## 6) Observability
- Logs are collected (Cloudflare dashboard or external).
- Error alerts for queue retries, scraper failures, and AI failures.
- Monitor scan latency and proposal generation success.

## 7) Safety controls
- Manual send flow confirmed in the web console.
- Auto-apply still disabled.
- Daily connect budget configured and enforced.

## 8) Validation runbook
- Run a single manual `/scan` and confirm jobs saved in D1.
- Confirm scoring worker writes to `jobs` and forwards to AI queue.
- Confirm AI worker inserts proposals.
- Confirm notifications are delivered.
- Send a proposal via the web console and confirm scraper submission.

## 9) Enable auto-apply (only after validation)
- Set `AUTO_APPLY_ENABLED=true`.
- Set a conservative `AUTO_APPLY_THRESHOLD` (90+).
- Monitor for 24-48 hours before lowering threshold.
