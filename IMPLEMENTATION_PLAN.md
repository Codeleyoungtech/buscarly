# ProspectAI Implementation Plan (v1)

Date: 2026-03-07
Source: `ProspectAI_PRD_v2.md`

## 1) Build Strategy

Ship in vertical slices, not layers. Every slice must be demoable end-to-end.

Guiding constraints:
- Safe Mode only for MVP (human approval required before submit).
- Upwork API first; scraper as fallback only when required.
- Single-user architecture first (your account), SaaS hardening later.
- Keep operational complexity low until first paid outcomes.

## 2) MVP Scope (Phase 1 in 21 days)

Success target for MVP:
- Detect new relevant jobs within 15 minutes.
- Generate editable proposal drafts in under 60 seconds.
- Deliver notification and allow manual approve/send flow.
- Track basic outcome events.

In scope:
- Scanner (`scanner-worker`)
- Scoring (`scoring-worker`)
- Proposal generation (`ai-worker`, Groq first)
- Notification channel (Telegram first for speed)
- Minimal review UI (web)
- D1 schema + analytics event logging

Out of scope for MVP:
- Multi-user auth
- Billing/Stripe
- Full Ionic app
- Auto-submit mode
- Freelancer.com integration

## 3) Technical Decisions

Primary stack:
- API/workers: Hono + Cloudflare Workers
- Data: D1 + Drizzle
- Queue: Cloudflare Queues
- Dedup/cache: KV
- AI: Groq default adapter (Gemini adapter added in Phase 2)
- Scraper: Playwright service on Fly.io (fallback path only)

Repo shape (monorepo):
- `apps/web` (proposal review + history)
- `workers/api-gateway`
- `workers/scanner-worker`
- `workers/scoring-worker`
- `workers/ai-worker`
- `workers/notification-worker`
- `packages/shared-types`
- `packages/db`
- `packages/ai-adapters`
- `services/scraper`

## 4) Execution Roadmap

## Sprint 0 (Day 1-2): Foundation
- Create Turborepo workspace and package boundaries.
- Set up Wrangler configs for all workers.
- Define Drizzle schema: `users`, `profiles`, `portfolio_items`, `jobs`, `proposals`, `analytics_events`.
- Provision Cloudflare resources: D1, KV, Queue, Cron trigger.
- Secrets management convention (`.dev.vars`, Wrangler secrets).

Exit criteria:
- Local build passes for all packages.
- DB migration runs and tables exist.

## Sprint 1 (Day 3-7): Job Ingestion Pipeline
- Implement Upwork API client with normalized job DTO.
- Build scanner cron handler:
  - fetch latest listings
  - dedup via KV
  - enqueue unseen jobs
- Build scoring worker with initial weighted algorithm:
  - keyword match
  - budget floor fit
  - payment verified boost
  - recency decay
- Persist scored jobs to D1.

Exit criteria:
- New jobs are scanned, scored, and stored automatically every run.
- Jobs below threshold are filtered out.

## Sprint 2 (Day 8-12): Proposal Engine + Notifications
- Implement `AIAdapter` interface and `GroqAdapter`.
- Build proposal prompt template with profile + portfolio context.
- Generate proposal for score >= threshold.
- Send Telegram notification with score + preview + deep link to review page.

Exit criteria:
- High-score jobs produce draft proposals consistently.
- Notification latency <= 1 minute after scoring.

## Sprint 3 (Day 13-17): Review + Send Flow
- Build minimal web review UI:
  - list pending proposals
  - edit proposal text
  - send or dismiss actions
- Add submit-to-Upwork service call (manual action only).
- Store lifecycle events (`generated`, `edited`, `sent`, `dismissed`).

Exit criteria:
- Human can review, edit, and submit proposal end-to-end.

## Sprint 4 (Day 18-21): Hardening + MVP Launch
- Add retries, idempotency keys, and dead-letter handling patterns.
- Add scraper fallback contract (`scanner -> scraper-service`) behind feature flag.
- Add basic dashboard metrics:
  - scans/day
  - proposals generated/sent
  - response/interview/win counts (manual update allowed initially)
- Write runbook for incidents and daily operations.

Exit criteria:
- Stable daily operation for 5 consecutive days.
- First real proposal submissions from production flow.

## 5) Score Algorithm (MVP Version)

Initial scoring weights (100 max):
- Skill keyword match: 35
- Budget vs minimum: 25
- Payment verified: 20
- Recency: 15
- Client hire rate: 5 (optional when API data exists)

Threshold:
- Default pass threshold: 65
- Tune weekly based on conversion performance

## 6) AI Design (MVP Prompt Contract)

Input contract:
- User profile (headline, skills, tone)
- Matched portfolio items (1-2)
- Job description + budget + client facts
- Response length setting

Output contract:
- `opening_hook`
- `proof_points[]`
- `value_prop`
- `cta_question`
- `full_proposal`

Validation:
- Reject outputs that are too generic (rule-based checks).
- Enforce word bounds by selected mode.

## 7) Risk Controls

Must-have controls before production use:
- Safe Mode default with explicit manual send action.
- Rate limits per hour/day for scans and sends.
- Deduplication by upstream job ID + hash.
- Observability:
  - structured logs with correlation IDs
  - failure counters per worker
  - queue backlog alert

## 8) Delivery Tracking (KPIs)

Engineering KPIs:
- Scan success rate >= 98%
- Proposal generation success rate >= 95%
- P95 pipeline latency (scan -> notification) <= 90s

Business KPIs:
- Proposal -> interview >= 15%
- 2+ contracts in first 30 days
- >= $1,500 revenue in first 30 days

## 9) Immediate Next Steps (This Week)

1. Scaffold monorepo structure and worker packages.
2. Stand up D1 + Drizzle schema/migrations.
3. Implement scanner worker with mock source, then swap in Upwork API.
4. Implement scoring worker and queue wiring.
5. Build Groq adapter and generate first real proposal draft.

## 10) Decision Log (Open Items)

- Upwork auth method for MVP: OAuth vs API token.
- Initial notification path: Telegram-only vs Telegram + FCM early.
- Submit integration timing: direct in Sprint 3 or manual copy/paste fallback first.
- Scraper activation rule: API error only vs “missing fields” hybrid.

---

If this plan is approved, the next action is to scaffold the monorepo and deliver Sprint 0 in the next iteration.
