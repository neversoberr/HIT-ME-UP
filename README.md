# AI Ads Intelligence — Global AI Advertising Operating System

> **One URL. One AI System. Global Advertising Intelligence, Creative Production, Campaign Execution, and Autonomous Optimization.**

Built as a unified **Next.js 15 App Router (TypeScript + Tailwind CSS)** full-stack SaaS application configured for **External Supabase PostgreSQL + Supabase Auth + Row-Level Security (RLS)**, with pluggable OpenAI, Search, Stripe, and 9-network Universal `AdvertisingProvider` adapters plus a built-in live HTML/JSON-LD scanner and deterministic intelligence engine.

---

## Core Modules Included

| Module | Capability | Implementation |
| --- | --- | --- |
| **Module A — Website & Product Scanner** | Crawls product/landing URLs (`cheerio` + JSON-LD + OpenGraph + optional OpenAI enrichment), extracts pricing, offers, USPs, checkout friction, reviews, and landing-page weaknesses. | `src/lib/engines/website-intelligence.ts` |
| **Module B — Global Market Intelligence** | Scores 16 global markets across North America, Europe, Middle East, Asia, Southeast Asia, Oceania, Africa, and South America using `0.25D + 0.20C + 0.15E + 0.15A + 0.15P + 0.10F` with explicit calibration disclosures. | `src/lib/engines/market-intelligence.ts` |
| **Module C — Competitor & Ad Library Intelligence** | Identifies direct, indirect, and alternative competitors + public ad library structures with strict zero-fabricated-spend/ROAS enforcement. | `src/lib/engines/competitor-audience-strategy.ts` |
| **Module D — Compliant Audience Intelligence** | Builds buyer segments without sensitive health/race/religion/politics inference and translates targeting payloads across all 9 ad networks. | `src/lib/engines/competitor-audience-strategy.ts` |
| **Module E — Advertising Strategy Engine** | Produces full-funnel campaign hierarchy, 7-part messaging framework, 8 creative angles, and statistical A/B testing rules. | `src/lib/engines/competitor-audience-strategy.ts` |
| **Module F — Creative Production Studio** | Generates multi-format SVG ad previews, 15s scene-by-scene video scripts, 25 localized multi-country variations, deterministic `Creative ID`s, and a 10-point regulated-category policy checker. | `src/lib/engines/creative-studio.ts` |
| **Module G — Global Campaign Builder & Universal Adapters** | Partitions consolidated daily budgets across Meta, Google, YouTube, TikTok, LinkedIn, Pinterest, Reddit, Snapchat, and X with **zero cross-platform budget duplication**, native 3-tier hierarchy mapping, and AES-256-GCM OAuth token encryption. | `src/lib/providers/advertising-FlightAdapter.ts` |
| **10-Agent Orchestrator** | Coordinates Product, Global Market, Competitor, Audience, Strategy, Creative, Campaign, Performance, Optimization, and Compliance agents with structured verification traces. | `src/lib/engines/orchestrator.ts` |
| **Attribution, Optimizer, Billing & Admin** | Computes exact CTR/CPC/CPM/CPA/CVR/ROAS/AOV metrics, separates platform-reported vs. deduplicated verified revenue across 5 attribution models, enforces 3-level autonomous spend caps + Emergency Stop, and provides Stripe SaaS tiers ($29/$99/$299/Enterprise) + Admin Console. | `src/lib/engines/optimization-analytics.ts` |

---

## External Supabase Setup (PostgreSQL + Auth + RLS)

1. Copy `.env.example` to `.env.local` and supply your external Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required keys for live Supabase persistence & authentication:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
2. Open your Supabase Dashboard → **SQL Editor** and run:
   ```
   supabase/migrations/20261128000001_ai_ads_intelligence_schema.sql
   ```
   This provisions all 40+ multi-tenant tables (`organizations`, `organization_members`, `products`, `market_opportunity_scores`, `competitor_profiles`, `audience_segments`, `creatives`, `campaigns`, `connected_ad_accounts`, `campaign_metrics_daily`, `optimization_decisions`, `automation_configs`, `subscriptions`, etc.) and enforces tenant isolation via `public.user_has_org_access(organization_id)` RLS policies.
3. Optional external API keys (`.env.local`):
   - `OPENAI_API_KEY` — upgrades live HTML scanning & creative copy generation to live LLM synthesis
   - `TOKEN_ENCRYPTION_SECRET` — 32-byte key for AES-256-GCM OAuth token vault encryption
   - `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` — live SaaS billing checkout & webhooks
   - Ad network OAuth client IDs/secrets (`META_APP_ID`, `GOOGLE_ADS_CLIENT_ID`, `TIKTOK_APP_ID`, etc.)

---

## Unified REST API (`/api/v1/*`)

All 16 API domains are served from `src/app/api/v1/[[...slug]]/route.ts`:
- `/api/v1/auth/*` (`status`, `register`, `login`, `logout`, `refresh`)
- `/api/v1/organizations/*` (`create`, `members`, `permissions`)
- `/api/v1/products/*` (`scan`, `extract`, `analyze`, `list`, `details`)
- `/api/v1/research/*` (`start`, `status/:jobId`, `report/:id`, `sources/:id`)
- `/api/v1/markets/*`, `/api/v1/competitors/*`, `/api/v1/audiences/*`, `/api/v1/strategy/*`
- `/api/v1/creatives/*` (`generate`, `variations`, `validate`, `library`)
- `/api/v1/campaigns/*` (`draft`, `validate`, `publish`, `pause`, `resume`, `list`)
- `/api/v1/integrations/*` (`accounts`, `connect`, `disconnect`)
- `/api/v1/analytics/*` (`overview`, `platforms`, `countries`, `creatives`, `conversions`)
- `/api/v1/optimization/*` & `/api/v1/automation/*` (`settings`, `pause-all`, `logs`)
- `/api/v1/billing/*` (`plans`, `subscribe`) & `/api/v1/admin`
- `/api/v1/workspace` (hydrated single-request OS snapshot)

---

## Local Development & Production Build

```bash
npm install
npm run typecheck
npm run build
npm run dev
```
