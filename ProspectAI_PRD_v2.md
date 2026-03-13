  
  **ProspectAI**  

*Your Autonomous Freelance Intelligence Agent*

**PRODUCT REQUIREMENTS DOCUMENT  —  VERSION 2.0**

March 2026  |  Eleazar — eleyoungtech  |  Funding Flustro

| Frontend | Ionic Capacitor \+ React \+ TypeScript |
| :---: | :---: |
| **API Layer** | Hono on Cloudflare Workers |
| **Database** | Cloudflare D1 (SQLite) \+ Drizzle ORM |
| **Cache** | Cloudflare KV |
| **Queue** | Cloudflare Queues |
| **Cron** | Cloudflare Cron Triggers |
| **Scraper** | Playwright on Fly.io (always on) |
| **AI Engine** | Groq (default) \+ Gemini (premium) |
| **Auth** | JWT via Hono middleware |
| **Push** | Firebase Cloud Messaging |
| **Status** | **Pre-Development  |  Draft v2.0** |

  **01  EXECUTIVE SUMMARY**  

ProspectAI is an AI-powered freelance job hunting agent for platforms like Upwork. It acts as a fully autonomous assistant — scanning listings 24/7, scoring them against your skills, drafting tailored proposals, and delivering them to your phone for one-tap approval. Built to win jobs fast, while you stay focused on actual work.

The immediate goal: generate consistent Upwork income to fund Flustro development. The long-term goal: turn ProspectAI into a SaaS product that freelancers worldwide pay for monthly.

| Why ProspectAI wins The average winning proposal on Upwork is sent within the first 30 minutes of posting. Most freelancers miss that window because they're busy working. ProspectAI never sleeps. It monitors jobs continuously, scores them intelligently, writes a unique proposal in seconds, and puts it in your hands before anyone else has even opened the listing. |
| :---- |

## **Product Pillars**

* Speed — Apply within minutes of a job posting. Early applicants win disproportionately more jobs.

* Precision — AI-scored job matching eliminates wasted connects on poor-fit listings.

* Personalization — Every proposal is unique and tailored to the exact job and client.

* Control — Human-in-the-loop by default. You approve before anything is sent.

* Cost efficiency — $0/month running cost until real scale. Built on Cloudflare \+ Fly.io free tiers.

* Scalability — Architecture designed to grow from personal tool to global SaaS without a rewrite.

  **02  PROBLEM & OPPORTUNITY**  

## **The Problem**

Freelancing on Upwork is competitive. Skilled developers consistently lose opportunities not because of lack of skill but because of three structural disadvantages:

1. Latency — Job listings fill up with proposals in the first hour. If you're heads-down on a project, you miss the window.

2. Generic Proposals — Most freelancers use the same template. Clients can tell immediately and skip it.

3. Poor Filtering — Without smart filtering, you waste connects on bad clients, low budgets, and mismatched jobs.

## **The Opportunity**

All three are software-solvable problems. An agent that monitors listings continuously, scores them against your profile, and generates contextually-aware proposals is not just useful for one developer — it's a product tens of thousands of freelancers would pay for monthly.

| Market Sizing Upwork alone has 18M+ registered freelancers. Capturing just 0.1% as paying users at $15/month \= $27,000 MRR. At 0.5% \= $135,000 MRR. This is a realistic, fundable SaaS path — starting from your own personal use case. |
| :---- |

  **03  PRODUCT NAME & IDENTITY**  

## **Name: ProspectAI**

Prospect carries deliberate dual meaning — prospecting for opportunity (mining for gold) and a qualified sales prospect. The AI suffix signals intelligence and automation without the word 'bot', which sounds cheap and raises platform red flags. Clean, professional, memorable.

## **Taglines**

* "Your freelance edge, on autopilot"

* "Find better jobs. Win more contracts."

* "The AI agent that hunts jobs while you work"

## **Brand Personality**

* Professional but approachable — built by a developer, for developers

* Confident and transparent — always shows you what it's doing and why

* Fast and focused — clean UI, no clutter, every screen has one job

  **04  USERS & PERSONAS**  

## **Primary User: Eleazar — Power Developer**

| Role | Full-stack developer. Ionic/React/Node.js. Building Flustro. |
| :---- | :---- |
| **Goal** | Generate consistent Upwork income to self-fund Flustro development. |
| **Pain** | Misses early proposal windows while coding. Generic proposals underperform. |
| **Need** | Agent that finds \+ drafts jobs automatically, surfaced to phone for quick approval. |

## **Secondary User: Indie Freelancer (Future SaaS)**

| Role | Freelance developer, designer, or writer on Upwork or Freelancer.com. |
| :---- | :---- |
| **Goal** | Land more jobs without spending hours searching and writing proposals. |
| **Pain** | Too much noise on Upwork. Too many bad listings. Proposals take too long. |
| **Need** | Daily briefing of top-matched jobs with ready-to-send proposals. |

  **05  FEATURE OVERVIEW — THE 7 ENGINES**  

## **Engine 1 — Job Scanner**

The heartbeat of ProspectAI. Runs on a configurable schedule (every 5–30 minutes) via Cloudflare Cron Triggers. Fetches new Upwork listings via the official API first, with a Playwright scraper on Fly.io as a fallback for data the API doesn't expose.

Data collected per listing:

* Title, full description, required skills, budget (fixed or hourly range)

* Client history: total spent, hire rate, average hourly rate paid

* Payment verified status, client country, timezone

* Number of proposals already submitted, exact posting timestamp

* Job URL, unique listing ID (used for deduplication via Cloudflare KV)

## **Engine 2 — Job Scoring**

Every scanned job passes through a weighted scoring algorithm before being surfaced. This is the filter that keeps the feed high-signal and protects your connect budget.

| Signal | Max Points | Logic |
| :---- | :---- | :---- |
| Skill keyword match | 35pts | Keywords from your skills profile found in description |
| Budget vs your minimum | 25pts | Scales linearly with budget above your floor |
| Payment verified | 20pts | Unverified clients are automatically scored lower |
| Proposal recency | 15pts | Under 1 hour old \= max score; decays over time |
| Client hire rate | 20pts | Hire rate \> 80% scores max; \< 20% scores zero |
| Client total spend | 15pts | Clients who've spent \> $1k are real buyers |
| Proposal count | 10pts | Under 5 proposals \= early opportunity bonus |
| Client rating | 10pts | Average rating of hires they've made |

Jobs scoring above a configurable threshold (default 65/100) are forwarded to the Proposal Generator. Jobs below threshold are silently discarded or archived in the analytics log.

## **Engine 3 — AI Proposal Generator**

The crown jewel. Using your connected AI engine (Groq by default, Gemini for high-score jobs), it reads the full job description and generates a unique, contextually-aware proposal based on your profile, portfolio, and tone settings.

Inputs to the AI system prompt:

* Your name, headline, top skills and years of experience

* Matched portfolio projects (selected by Engine 4\)

* Tone setting: Formal / Conversational / Bold

* Proposal length: Short (80 words) / Medium (150 words) / Long (250 words)

* Custom instructions (e.g. 'mention Flustro if building a SaaS')

* The full job description plus a client history summary

Output structure:

* Opening hook — personalized to the specific job, never generic

* Experience proof — 1–2 concrete examples from your portfolio

* Value proposition — what you bring that other applicants don't

* Call to action — invites a conversation, asks a smart clarifying question

| Groq vs Gemini Decision Logic Jobs scoring 65–84: use Groq (Llama 3 70B) — fastest inference, essentially free, excellent quality for standard proposals. Jobs scoring 85+: use Gemini Pro — better reasoning, handles nuanced job descriptions, worth the slightly higher cost for your best opportunities. Both are accessed through a unified AIAdapter interface, making them swappable with zero business logic changes. |
| :---- |

## **Engine 4 — Portfolio Matcher**

Instead of attaching the same portfolio to every proposal, this engine semantically matches your stored projects to the job description and selects the 1–2 most relevant examples to reference in the proposal body.

Each portfolio item is stored with: title, tech stack, description, outcome metrics, keyword tags, and a link. The AI uses these tags to pick the best fit and weaves references naturally into the proposal.

## **Engine 5 — Notification & Approval Flow**

Safe Mode is the default. When a high-scoring job is found and a proposal is generated, you receive a push notification (via Firebase Cloud Messaging) with a preview. You review in the app and take action. Nothing is submitted without your explicit tap.

Notification payload:

* Job title, client name, platform

* Match score with score breakdown

* Budget or hourly range

* AI proposal preview — full text viewable in app

* Actions: Send Now / Edit First / Dismiss

| Safe Mode vs Auto Mode Safe Mode (default, always compliant): You approve each proposal. Fully within Upwork TOS because a human clicks Send. Auto Mode (opt-in, power users): ProspectAI submits automatically for jobs scoring 90+. Includes randomized human-behavior delays to avoid pattern detection. Use with awareness — Upwork TOS technically prohibits fully automated submissions without human review. |
| :---- |

## **Engine 6 — Analytics & Learning**

ProspectAI tracks every proposal and outcome, building a feedback loop that improves scoring and proposal quality over time. Data is stored in Cloudflare D1 and visualized in the app dashboard.

* Funnel tracking: Applied → Viewed → Response → Interview → Won

* Which proposal tones and lengths convert best per job category

* ROI: connects spent vs income earned, cost per interview, cost per contract

* Best performing keywords in winning proposals

## **Engine 7 — Connect Optimizer**

Upwork connects cost money. This engine sets hard daily and weekly connect budgets, prioritizes highest-scoring jobs when the budget is tight, and auto-pauses when the budget is exhausted for the day.

* Daily connect budget with configurable ceiling

* Minimum score threshold required to spend a connect

* Warning notification when budget is 80% consumed

* Auto-pause with next-day resume

  **06  FEATURE PRIORITY TABLE**


| Feature | Description | Priority |
| :---- | :---- | :---- |
| Job Scanner | Cron-triggered scanning via Upwork API \+ Playwright fallback | **P0 — Critical** |
| Job Scoring | Weighted algorithm 0–100 per listing | **P0 — Critical** |
| Proposal Generator | AI-written tailored proposals via Groq/Gemini | **P0 — Critical** |
| Push Notifications | Real-time alerts to mobile via FCM | **P0 — Critical** |
| User Profile Setup | Skills, portfolio, tone prefs, budget floor | **P0 — Critical** |
| Portfolio Matcher | Semantic match of portfolio items to job description | **P1 — High** |
| Approval Flow | In-app review and one-tap send workflow | **P1 — High** |
| Analytics Dashboard | Proposal tracking, funnel view, revenue tracking | **P1 — High** |
| Connect Optimizer | Daily budget limits and priority queuing | **P1 — High** |
| Proposal History | Full archive of proposals sent with status | **P2 — Medium** |
| A/B Testing | Test proposal styles, track which tone wins | **P2 — Medium** |
| Client Blacklist | Flag and avoid bad clients permanently | **P2 — Medium** |
| Multi-platform | Freelancer.com support alongside Upwork | **P2 — Medium** |
| Team Mode | Multiple freelancer profiles (SaaS Phase 3\) | **P3 — Future** |
| Agency Mode | Manage a team of freelancers | **P3 — Future** |

  **07  TECHNICAL ARCHITECTURE**  

## **Stack Overview**

The architecture is 99% serverless, running entirely on Cloudflare's infrastructure — except for the Playwright scraper which lives on Fly.io (always-on, no spin-down). This means zero cold starts on the API layer, a globally distributed edge network, and a monthly bill of $0 until you're at real scale.

## **Why Hono on Cloudflare Workers**

Hono was purpose-built for Cloudflare Workers. It has Express-like syntax so it feels immediately familiar, but it's dramatically faster (Workers run V8 isolates, not Node.js processes), has first-class TypeScript support, and ships with JWT middleware, Zod validator, and CORS handling built in. You get Express comfort with Workers performance.

## **Why Cloudflare D1**

D1 is SQLite at the edge, co-located with your Workers for near-zero latency reads. The free tier covers 5GB storage and 25 million row reads per day — more than enough for personal use and early SaaS. No spin-down, no sleep, always available. Paired with Drizzle ORM for type-safe queries with schema migrations built in.

## **Why Fly.io for Playwright**

The scraper needs a persistent, always-on process with a real Chromium browser. Cloudflare Workers can't run Playwright (CPU time limits \+ no browser API). Fly.io free tier gives you 3 shared VMs that stay always-on with no spin-down, boot in \~5 seconds if they restart, and are Docker-native — so Playwright with all its Chromium dependencies deploys cleanly in one container.

| Scraper Isolation Benefit Running the Playwright scraper as a separate service on Fly.io is actually an architectural advantage. If Upwork changes their UI and the scraper breaks, it doesn't affect the rest of the system. The Cloudflare Workers continue running normally using API data only. The scraper can be fixed and redeployed independently with zero downtime to the core product. |
| :---- |

## **Service Architecture**

| Service | Where it runs | Responsibility |
| :---- | :---- | :---- |
| api-gateway | Cloudflare Worker | Auth (JWT), routing, rate limiting, REST endpoints |
| scanner-worker | Cloudflare Worker | Receives cron trigger, calls Upwork API, enqueues jobs |
| scoring-worker | Cloudflare Worker | Dequeues jobs, runs scoring algorithm, filters results |
| ai-worker | Cloudflare Worker | Generates proposals via Groq/Gemini adapter |
| notification-worker | Cloudflare Worker | Sends FCM push notifications to mobile devices |
| analytics-worker | Cloudflare Worker | Tracks proposal events and outcomes in D1 |
| scraper-service | Fly.io container | Playwright browser automation, Upwork fallback scraping |

## **Data Flow — Job to Proposal in 60 Seconds**

This is the critical path. Every second matters.

| Cloudflare Cron (every 15min)   ↓ scanner-worker  →  Upwork API  (new listings)   ↓  (API fails or data incomplete) scraper-service (Fly.io)  →  Playwright  →  structured job data   ↓ Cloudflare KV  →  dedup check  (job already seen?)   ↓  (new job) Cloudflare Queue  →  job scoring queue   ↓ scoring-worker  →  score algorithm  →  score \< 65: discard   ↓  (score \>= 65\) ai-worker  →  Groq or Gemini  →  tailored proposal generated   ↓ notification-worker  →  FCM  →  push to your phone   ↓ You tap 'Send'  →  api-gateway  →  Upwork API  →  proposal submitted |
| :---- |

## **Monorepo Folder Structure**

| prospectai/                            \# Turborepo monorepo   ├── apps/   │   ├── mobile/                      \# Ionic Capacitor \+ React   │   └── web/                         \# Web fallback (same codebase)   ├── workers/                         \# Cloudflare Workers   │   ├── api-gateway/                 \# Hono — auth, routing   │   │   ├── src/   │   │   │   ├── features/   │   │   │   │   ├── auth/   │   │   │   │   │   ├── auth.routes.ts   │   │   │   │   │   ├── auth.service.ts   │   │   │   │   │   └── auth.types.ts   │   │   │   │   ├── jobs/   │   │   │   │   ├── proposals/   │   │   │   │   └── analytics/   │   │   │   └── index.ts              \# Hono app entry   │   │   └── wrangler.toml   │   ├── scanner-worker/   │   ├── scoring-worker/   │   ├── ai-worker/   │   ├── notification-worker/   │   └── analytics-worker/   ├── services/   │   └── scraper/                     \# Playwright on Fly.io   │       ├── src/   │       │   ├── browser.ts           \# Chromium lifecycle mgmt   │       │   ├── upwork.scraper.ts    \# Upwork-specific selectors   │       │   └── server.ts            \# HTTP server for Worker calls   │       ├── Dockerfile   │       └── fly.toml   ├── packages/   │   ├── shared-types/                \# TypeScript interfaces   │   ├── db/                          \# Drizzle schema \+ migrations   │   └── ai-adapters/                 \# Groq \+ Gemini unified interface   ├── turbo.json   └── package.json                     \# Workspace root |
| :---- |

## **Feature-Based Structure (inside each Worker)**

Every Worker follows the same feature-based pattern rather than grouping by layer. Each feature owns its own routes, service, types, and tests — making it easy to find everything related to one domain in one place.

| api-gateway/src/features/proposals/   ├── proposals.routes.ts    \# Hono route definitions \+ middleware   ├── proposals.service.ts   \# Business logic (DB calls, validation)   ├── proposals.schema.ts    \# Drizzle DB schema for proposals table   └── proposals.types.ts     \# TypeScript interfaces for this feature |
| :---- |

## **Database Schema (Cloudflare D1 via Drizzle)**

Core tables:

* users — id, email, upworkToken, planTier, createdAt

* profiles — userId, skills\[\], minBudget, tonePreference, dailyConnectBudget

* portfolio\_items — id, userId, title, description, techStack\[\], tags\[\], link

* jobs — id, upworkId, title, description, budget, clientScore, matchScore, postedAt

* proposals — id, userId, jobId, content, aiModel, status, sentAt, responseAt

* analytics\_events — id, userId, proposalId, eventType, metadata, createdAt

## **AI Adapter Interface**

| // packages/ai-adapters/src/adapter.interface.ts interface AIAdapter {   generateProposal(input: ProposalInput): Promise\<string\>   matchPortfolio(jobDesc: string, items: PortfolioItem\[\]): Promise\<PortfolioItem\[\]\> } // Implementations: class GroqAdapter implements AIAdapter { ... }   // default, fast class GeminiAdapter implements AIAdapter { ... } // premium, nuanced // Usage in ai-worker: const adapter \= job.score \>= 85 ? new GeminiAdapter() : new GroqAdapter() const proposal \= await adapter.generateProposal(input) |
| :---- |

  **08  UPWORK ACCOUNT & SAFETY STRATEGY**  

## **Account Setup — Do This First**

A strong Upwork profile multiplies the value of every proposal ProspectAI sends. Even the best AI proposal loses if your profile looks weak. Invest 2–3 hours here before writing a single line of code.

4. Profile photo — Professional headshot. Plain background. Good lighting. Clients absolutely judge this.

5. Headline — Be specific. 'Ionic Capacitor \+ React Developer | Cross-Platform Mobile Apps' beats 'Full Stack Developer' every time.

6. Overview — Lead with client results, not your bio. What have you shipped? What problems have you solved? Mention Flustro.

7. Skills — Max out all 15 skill tags. Include framework names AND the problem domains they solve.

8. Portfolio — Add 3–5 projects with descriptions written to match common job search keywords. Tag everything.

9. Rates — Start 15–20% below your ideal rate. Build Job Success Score (JSS) to 90%+ then raise rates.

10. Skill tests — Complete 2–3 Upwork skill certifications. They display on your profile and signal credibility.

## **Compliance Boundaries**

| Safe Zone — Always Compliant ProspectAI in Safe Mode is fully within Upwork TOS. Using AI to draft proposals is no different from using Grammarly or ChatGPT. The human-in-the-loop approval flow (you tap Send) satisfies Upwork's requirement that applications are human-initiated. |
| :---- |

| Gray Zone — Use With Awareness Auto Mode (submitting without your tap) technically violates Upwork TOS. If you enable it, ProspectAI enforces rate limiting and randomized delays that mimic human behavior. Never send 50 proposals in 10 minutes. The Connect Optimizer also prevents suspiciously high-volume activity. |
| :---- |

| Red Zone — Never Creating fake accounts, misrepresenting identity, bulk-spamming proposals, or any activity that violates Upwork's ToS at the account level. ProspectAI will never assist with any of this. Your Upwork account is the asset — protect it. |
| :---- |

  **09  AI ENGINE — GROQ vs GEMINI**  

## **Decision: Groq as Default, Gemini for Premium Jobs**

| Attribute | Groq (Llama 3 70B) | Gemini Pro 1.5 |
| :---- | :---- | :---- |
| Speed | \~0.5–1s per proposal | \~2–4s per proposal |
| Quality | Excellent for structured proposals | Best — superior reasoning |
| Free Tier | Very generous (rate limited) | Limited monthly quota |
| Cost | $0.27 per million tokens | $0.35 per million tokens |
| Context Window | 32K tokens | 128K — handles long JDs perfectly |
| Best Use | Standard jobs, high volume | Complex or high-budget jobs |
| Tone Control | Good | Excellent — follows nuanced instructions |

Rule: jobs scoring 65–84 use Groq. Jobs scoring 85+ use Gemini. Both accessed through the unified AIAdapter interface. Switching models requires zero business logic changes.

  **10  MOBILE APP — SCREENS & UX FLOW**  

## **Tech: Ionic Capacitor \+ React \+ TypeScript**

Ionic Capacitor gives you a single TypeScript codebase that ships to iOS, Android, and web. The Capacitor plugin system handles native push notifications, secure token storage, and deep linking. Tailwind CSS for styling, Zustand for state, React Query for server state and caching.

## **Core Screens**

### **1\. Onboarding (3 steps)**

* Step 1: Connect Upwork — OAuth or API key entry with guided instructions

* Step 2: Build profile — skills picker, minimum budget slider, job categories, tone preference

* Step 3: Set limits — daily connect budget, scanning schedule, notification preferences

### **2\. Dashboard (Home)**

* Today at a glance: jobs scanned, proposals ready, connects remaining today

* Top 5 matched jobs as swipeable score cards

* Quick action bar: Review Pending / View History / Settings

* Live activity feed: what the agent did in the last 24 hours

### **3\. Job Detail \+ Proposal Review**

* Full job description with matched keywords highlighted

* Client profile card: spend history, hire rate, rating

* AI-generated proposal — fully editable inline before sending

* Selected portfolio items with option to swap

* Score breakdown: see exactly why this job scored what it did

* Actions: Send Now / Edit & Send / Dismiss

### **4\. Proposal History**

* All proposals sent, filterable by status: Pending / Viewed / Responded / Won / Lost

* Tap any proposal to see full text, job details, and outcome notes

* Quick stats: win rate, response rate, average response time

### **5\. Analytics Dashboard**

* Conversion funnel visualization: Applied → Viewed → Responded → Interviewed → Won

* Revenue from ProspectAI-sourced contracts

* Best performing proposal length, tone, and keyword patterns

* Connect ROI: income earned per connect spent

### **6\. Settings**

* AI engine selection \+ API key management (Groq / Gemini)

* Scanning schedule (frequency, active hours, days)

* Skill profile editor \+ portfolio manager

* Connect budget controls

* Safe Mode vs Auto Mode toggle (with clear warning on Auto)

* Account details, plan tier, and billing (Phase 3\)

  **11  DEVELOPMENT ROADMAP**  

## **Phase 1 — Personal MVP  (Week 1–3)**

| Goal Get YOU earning on Upwork. Zero SaaS features. Just a working agent that lands jobs. |
| :---- |

* Upwork API integration \+ basic job fetch

* Scoring algorithm (keywords \+ budget \+ payment verified)

* Groq-powered proposal generator with your profile baked in

* Telegram bot for notifications (faster to build than mobile app)

* Simple web UI (Hono \+ HTMX or basic React) to review \+ send

* Cloudflare D1 schema \+ Drizzle migrations

* Fly.io scraper deployed and returning structured data

## **Phase 2 — Mobile App  (Week 4–7)**

| Goal Native mobile experience. Real product feel. Add to your portfolio. |
| :---- |

* Full Ionic Capacitor app with proposal review flow

* Firebase Cloud Messaging push notifications

* Portfolio manager in-app

* Analytics dashboard v1

* Gemini adapter added \+ model selector in settings

* Score breakdown UI on job detail screen

## **Phase 3 — SaaS Ready  (Week 8–14)**

| Goal Open to beta users. Start monetizing. Fund Flustro. |
| :---- |

* Multi-user auth (JWT \+ user management)

* Stripe payment integration (Free / Pro / Unlimited tiers)

* Full onboarding flow for new users

* Freelancer.com support

* A/B proposal testing with outcome tracking

* Connect optimizer module

* Public landing page

## **Phase 4 — Growth  (Ongoing)**

* Agency mode — manage a team of freelancers

* Chrome extension for manual browsing enhancement

* LinkedIn job integration

* Advanced proposal learning from win/loss data

  **12  MONETIZATION & FLUSTRO FUNDING**  

## **SaaS Pricing Tiers**

| Feature | Free | Pro — $15/mo | Unlimited — $39/mo |
| :---- | :---- | :---- | :---- |
| Job scans / day | 50 | 500 | Unlimited |
| AI proposals / day | 3 | 25 | Unlimited |
| Portfolio items | 3 | 20 | Unlimited |
| Analytics | Basic | Full funnel | Full \+ CSV export |
| AI model | Groq only | Groq \+ Gemini | All \+ priority queue |
| Platforms | Upwork only | Upwork \+ Freelancer | All current \+ future |
| Support | Community | Email support | Priority 1:1 support |

## **Flustro Funding Path**

| Phase 1 → Personal income ProspectAI landing 2–3 Upwork contracts per month at $500–$1,500 each \= $1,000–$4,500/month. This directly pays for your development time on Flustro without needing outside funding. |
| :---- |

| Phase 3 → SaaS revenue 500 Pro subscribers at $15/month \= $7,500 MRR. 1,000 subscribers \= $15,000 MRR. At this point ProspectAI is a fully self-sustaining product that funds Flustro development and a small team. You've built two products simultaneously. |
| :---- |

  **13  RISKS & MITIGATIONS**


| Risk | Severity | Mitigation |
| :---- | :---- | :---- |
| Upwork API access revoked | **High** | Playwright scraper is the full fallback. Rate-limit all API calls to stay under limits. |
| Account flagged for automation | **High** | Safe Mode default. Auto Mode uses randomized delays and human-behavior simulation. |
| Playwright selectors break | **Medium** | Selector health check runs daily. Fly.io service alerts on failure. API path unaffected. |
| AI proposals detected as AI | **Medium** | Tune prompts to your voice. Add personal-touch instructions. Train on your winning proposals. |
| Cloudflare D1 limitations | **Low** | D1 is SQLite — not ideal for complex queries at scale. Migrate to Neon PG if needed in Phase 3\. |
| AI API costs at SaaS scale | **Medium** | Rate limit per user tier. Cache similar proposals in KV. Free tier uses Groq exclusively. |
| Fly.io free tier constraints | **Low** | If free tier insufficient, Railway at $5/mo is a direct swap. Scraper is fully containerized. |

  **14  COST BREAKDOWN & SUCCESS METRICS**  

## **Monthly Cost — Phase 1 (Personal)**

| Service | Tier | Monthly Cost |
| :---- | :---- | :---- |
| Cloudflare Workers \+ D1 \+ KV \+ Queues | Free tier | **$0** |
| Fly.io (Playwright scraper) | Free tier (3 VMs) | **$0** |
| Firebase Cloud Messaging | Free tier | **$0** |
| Groq API (proposals) | Free tier | **$0** |
| Gemini API (premium jobs) | Free tier | **$0** |
| Domain name | One-time | \~$12/yr |
| TOTAL |  | **$0/month** |

## **Success Metrics — Personal Use (Phase 1\)**

* 2+ job contracts landed within 30 days of going live

* Over $1,500 earned in first month from ProspectAI-sourced jobs

* Proposal-to-interview conversion rate above 15%

* Average proposal delivered within 20 minutes of job posting

## **Success Metrics — SaaS (Phase 3\)**

* 50 beta users onboarded within 2 weeks of public launch

* $500 MRR within 60 days of launch

* Average user reports 2+ additional jobs per month attributed to ProspectAI

* App Store rating 4.5+ stars

  **APPENDIX — QUICK REFERENCE**  

## **Complete Tech Stack**

* Mobile/Web: Ionic 7 \+ React 18 \+ TypeScript \+ Capacitor

* State: Zustand \+ React Query (TanStack Query)

* API Framework: Hono (Cloudflare Workers)

* Database: Cloudflare D1 (SQLite) \+ Drizzle ORM

* Cache & KV: Cloudflare KV

* Queue: Cloudflare Queues

* Cron: Cloudflare Cron Triggers

* Scraper: Playwright (Chromium) on Fly.io — Docker container

* AI: Groq SDK (npm i groq-sdk) \+ @google/generative-ai

* Auth: JWT via Hono JWT middleware

* Push Notifications: Firebase Admin SDK \+ Capacitor Push plugin

* Monorepo: Turborepo

* Payments: Stripe (Phase 3\)

* Deployment: Wrangler CLI (Workers), Fly CLI (scraper)

## **Key Links to Bookmark Now**

* Upwork API Docs: developers.upwork.com — apply for API access today

* Cloudflare Workers Docs: developers.cloudflare.com/workers

* Cloudflare D1 Docs: developers.cloudflare.com/d1

* Hono Docs: hono.dev

* Drizzle ORM Docs: orm.drizzle.team

* Fly.io Docs: fly.io/docs — deploy Playwright container

* Groq Console: console.groq.com — get API key

* Google AI Studio: aistudio.google.com — get Gemini API key

## **Phase 1 Build Order**

11. Apply for Upwork API access (takes 1–3 days — do this TODAY)

12. Set up Cloudflare account \+ create D1 database \+ KV namespace

13. Initialize Turborepo monorepo with Workers and scraper structure

14. Build and deploy Playwright scraper to Fly.io

15. Build scanner-worker — fetch jobs, dedup with KV, enqueue

16. Build scoring-worker — implement scoring algorithm

17. Build ai-worker — Groq adapter \+ proposal prompt

18. Telegram bot for notifications (quickest to test with)

19. Simple web UI to approve and send proposals

20. First proposal sent. First job won. Flustro gets funded.

  **ProspectAI — Ship the agent. Fund the dream. Build Flustro.**  