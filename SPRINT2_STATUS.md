# Sprint 2 Status

Date: 2026-03-07

## Completed
- AI worker upgraded to real provider flow:
  - Groq API integration (`/openai/v1/chat/completions`)
  - Gemini API integration (`generateContent`)
  - model routing by score threshold
  - automatic fallback to local draft when API key is missing/fails
- Proposal persistence in `proposals` table.
- Proposal generation analytics event persisted in `analytics_events`.
- Notification worker supports Telegram provider mode (`log` / `telegram` / `both`).
- API gateway now exposes app-ready endpoints:
  - `GET /settings`, `PUT /settings`
  - `GET /proposals?status=pending`
  - `POST /proposals/:id/send`
  - `POST /proposals/:id/dismiss`
  - `GET /dashboard/summary`
- Web console scaffold now functional for:
  - dashboard summary
  - settings edit/save
  - pending proposal review and send/dismiss actions
- Ionic + React mobile app scaffold added in `apps/mobile` with:
  - Dashboard page wired to `GET /dashboard/summary`
  - Proposals page wired to pending/send/dismiss endpoints
  - Settings page wired to get/update settings endpoints
  - Capacitor config + Vite build setup
- Scraper service now runs real HTTP routes:
  - `GET /health`, `GET /settings`, `GET /scrape/upwork`

## In Progress / Remaining for full Sprint 2
- FCM push integration in mobile app (not done).
- Portfolio manager in app (not done).
- Analytics dashboard UI v1 beyond summary cards (not done).
- Gemini/Groq key management screen in settings (not done).
- Real Upwork OAuth token lifecycle and production API endpoint wiring (not done).

## Verification
- `pnpm typecheck` ✅
- `pnpm build` ✅
- `pnpm smoke:sprint1` ✅ (includes scanner -> scoring -> ai -> notifications flow)
