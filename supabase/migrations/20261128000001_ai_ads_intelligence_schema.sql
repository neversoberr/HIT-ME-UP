-- ==============================================================================
-- AI ADS INTELLIGENCE — Complete Production PostgreSQL & Supabase Schema
-- Global AI Advertising Operating System (Multi-Tenant + RLS)
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 1. IDENTITY & MULTI-TENANT ORGANIZATIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  is_platform_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  default_currency TEXT NOT NULL DEFAULT 'USD',
  primary_country TEXT NOT NULL DEFAULT 'US',
  industry TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb
);

INSERT INTO public.roles (id, name, description, permissions) VALUES
  ('owner', 'Organization Owner', 'Full administrative, billing, and autonomous execution control', '["*"]'::jsonb),
  ('admin', 'Administrator', 'Manage campaigns, integrations, automation controls, and team members', '["products:*","research:*","creatives:*","campaigns:*","integrations:*","automation:*","analytics:*"]'::jsonb),
  ('strategist', 'Media Strategist', 'Create research, creatives, and draft/publish approved campaigns', '["products:*","research:*","creatives:*","campaigns:write","analytics:read"]'::jsonb),
  ('viewer', 'Read-Only Analyst', 'View intelligence reports, creative library, and analytics', '["products:read","research:read","creatives:read","campaigns:read","analytics:read"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES public.roles(id) DEFAULT 'owner',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

-- Helper function for RLS tenant checks
CREATE OR REPLACE FUNCTION public.user_has_org_access(target_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.organization_id = target_org_id
      AND m.user_id = auth.uid()
      AND m.status = 'active'
  );
$$;

-- ==============================================================================
-- 2. BILLING & SUBSCRIPTIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  plan_tier TEXT NOT NULL DEFAULT 'starter' CHECK (plan_tier IN ('starter', 'growth', 'professional', 'enterprise')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'incomplete')),
  monthly_price_usd NUMERIC(10,2) NOT NULL DEFAULT 29.00,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_period_end TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  limits JSONB NOT NULL DEFAULT '{"product_scans": 10, "competitor_reports": 15, "creative_generations": 50, "connected_accounts": 2, "workspaces": 1}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  stripe_invoice_id TEXT,
  amount_usd NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
  provider TEXT NOT NULL DEFAULT 'stripe',
  provider_payment_id TEXT,
  amount_usd NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'succeeded',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  metric_key TEXT NOT NULL CHECK (metric_key IN ('product_scans', 'research_jobs', 'creative_generations', 'ai_tokens', 'campaign_publishes')),
  quantity INTEGER NOT NULL DEFAULT 1,
  estimated_cost_usd NUMERIC(10,4) NOT NULL DEFAULT 0,
  period_month TEXT NOT NULL DEFAULT to_char(NOW(), 'YYYY-MM'),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 3. PRODUCTS & WEBSITE INTELLIGENCE ENGINE (MODULE A)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  industry TEXT NOT NULL,
  category TEXT NOT NULL,
  ecommerce_platform TEXT NOT NULL DEFAULT 'custom',
  price NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  discount_offer TEXT,
  customer_profile TEXT,
  key_benefit TEXT,
  main_feature TEXT,
  purchase_model TEXT NOT NULL DEFAULT 'Online purchase',
  primary_objective TEXT NOT NULL DEFAULT 'Sales',
  ai_positioning TEXT,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  offers JSONB NOT NULL DEFAULT '[]'::jsonb,
  trust_signals JSONB NOT NULL DEFAULT '[]'::jsonb,
  shipping_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  reviews_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  conversion_audit JSONB NOT NULL DEFAULT '{}'::jsonb,
  languages_detected JSONB NOT NULL DEFAULT '["en"]'::jsonb,
  currencies_detected JSONB NOT NULL DEFAULT '["USD"]'::jsonb,
  landing_page_weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  scan_mode TEXT NOT NULL DEFAULT 'live_html',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  page_url TEXT NOT NULL,
  page_type TEXT NOT NULL CHECK (page_type IN ('homepage', 'category', 'product', 'checkout', 'landing')),
  title TEXT,
  meta_description TEXT,
  headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  cta_elements JSONB NOT NULL DEFAULT '[]'::jsonb,
  status_code INTEGER,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'logo')),
  alt_text TEXT,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 4. GLOBAL MARKET & RESEARCH INTELLIGENCE (MODULE B)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.research_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL DEFAULT 'full_intelligence' CHECK (job_type IN ('website_scan', 'market_discovery', 'competitor_scan', 'audience_discovery', 'full_intelligence', 'autonomous_launch')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('queued', 'running', 'completed', 'failed')),
  progress INTEGER NOT NULL DEFAULT 100,
  orchestrator_trace JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.market_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  research_job_id UUID REFERENCES public.research_jobs(id) ON DELETE SET NULL,
  scoring_weights JSONB NOT NULL DEFAULT '{"demand":0.25,"competition":0.20,"economics":0.15,"advertising":0.15,"purchasing":0.15,"fulfilment":0.10}'::jsonb,
  best_countries JSONB NOT NULL DEFAULT '[]'::jsonb,
  avoid_countries JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_platforms JSONB NOT NULL DEFAULT '[]'::jsonb,
  research_gaps JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_confidence TEXT NOT NULL DEFAULT 'moderate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.market_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  market_report_id UUID NOT NULL REFERENCES public.market_reports(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  country_code TEXT NOT NULL,
  country_name TEXT NOT NULL,
  region TEXT NOT NULL,
  local_currency TEXT NOT NULL,
  demand_score NUMERIC(5,2) NOT NULL,
  competition_score NUMERIC(5,2) NOT NULL,
  economics_score NUMERIC(5,2) NOT NULL,
  advertising_score NUMERIC(5,2) NOT NULL,
  purchasing_score NUMERIC(5,2) NOT NULL,
  fulfilment_score NUMERIC(5,2) NOT NULL,
  opportunity_score NUMERIC(5,2) NOT NULL,
  recommendation TEXT NOT NULL CHECK (recommendation IN ('priority_launch', 'secondary_test', 'monitor', 'avoid')),
  recommended_platforms JSONB NOT NULL DEFAULT '[]'::jsonb,
  localized_positioning TEXT,
  recommended_price_test TEXT,
  estimated_cpm_usd NUMERIC(8,2),
  estimated_cpc_usd NUMERIC(8,2),
  evidence_confidence TEXT NOT NULL DEFAULT 'moderate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.research_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  research_job_id UUID REFERENCES public.research_jobs(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reliability_tier TEXT NOT NULL DEFAULT 'public_verified'
);

CREATE TABLE IF NOT EXISTS public.research_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  research_job_id UUID REFERENCES public.research_jobs(id) ON DELETE CASCADE,
  source_id UUID REFERENCES public.research_sources(id) ON DELETE SET NULL,
  module TEXT NOT NULL,
  claim TEXT NOT NULL,
  evidence_snippet TEXT NOT NULL,
  confidence_score NUMERIC(4,2) NOT NULL DEFAULT 0.80,
  is_benchmark_assumption BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 5. GLOBAL COMPETITOR INTELLIGENCE (MODULE C)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.competitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  competitor_type TEXT NOT NULL CHECK (competitor_type IN ('direct', 'indirect', 'alternative')),
  country_presence JSONB NOT NULL DEFAULT '[]'::jsonb,
  positioning TEXT NOT NULL,
  target_audience TEXT,
  observed_price NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  landing_page_structure TEXT,
  customer_review_summary TEXT,
  differentiation_opportunity TEXT,
  discovery_source TEXT NOT NULL DEFAULT 'Public Search & Ad Libraries',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.competitor_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  competitor_id UUID NOT NULL REFERENCES public.competitors(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  product_url TEXT,
  price NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  emphasized_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  promoted_offers JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.competitor_ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  competitor_id UUID NOT NULL REFERENCES public.competitors(id) ON DELETE CASCADE,
  network TEXT NOT NULL,
  library_source TEXT NOT NULL,
  headline TEXT NOT NULL,
  primary_text TEXT,
  offer_angle TEXT,
  visual_style TEXT,
  objection_addressed TEXT,
  landing_page_url TEXT,
  observed_active BOOLEAN NOT NULL DEFAULT TRUE,
  spend_disclosure TEXT NOT NULL DEFAULT 'Public ad observation only — actual spend, conversions, and ROAS are unverified and never invented.',
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 6. CUSTOMER & AUDIENCE INTELLIGENCE (MODULE D) & STRATEGY (MODULE E)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.audiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  strategy_summary TEXT,
  compliance_note TEXT NOT NULL DEFAULT 'Built from public evidence and consenting first-party signals. Sensitive personal attributes are strictly excluded.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  audience_id UUID NOT NULL REFERENCES public.audiences(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  creative_opportunity TEXT NOT NULL,
  geography JSONB NOT NULL DEFAULT '[]'::jsonb,
  age_range TEXT NOT NULL DEFAULT '21-54',
  interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  behaviours JSONB NOT NULL DEFAULT '[]'::jsonb,
  intent_keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
  pain_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  objections JSONB NOT NULL DEFAULT '[]'::jsonb,
  motivations JSONB NOT NULL DEFAULT '[]'::jsonb,
  languages JSONB NOT NULL DEFAULT '["en"]'::jsonb,
  devices JSONB NOT NULL DEFAULT '["mobile","desktop"]'::jsonb,
  exclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  policy_considerations TEXT,
  evidence_confidence TEXT NOT NULL DEFAULT 'high'
);

CREATE TABLE IF NOT EXISTS public.targeting_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  segment_id UUID NOT NULL REFERENCES public.segments(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  targeting_spec JSONB NOT NULL DEFAULT '{}'::jsonb,
  compatibility_status TEXT NOT NULL DEFAULT 'supported',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 7. CREATIVE PRODUCTION STUDIO & QUALITY/POLICY CHECKS (MODULE F)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.creative_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  segment_id UUID REFERENCES public.segments(id) ON DELETE SET NULL,
  positioning TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT 'Sales',
  messaging_framework JSONB NOT NULL DEFAULT '{}'::jsonb,
  testing_matrix JSONB NOT NULL DEFAULT '{}'::jsonb,
  angles JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.creatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creative_code TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  brief_id UUID REFERENCES public.creative_briefs(id) ON DELETE SET NULL,
  format TEXT NOT NULL CHECK (format IN ('static', 'carousel', 'stories', 'reels', 'ugc', 'explainer', 'testimonial', 'banner', 'search', 'shopping')),
  angle TEXT NOT NULL,
  concept_name TEXT NOT NULL,
  hook TEXT NOT NULL,
  headline TEXT NOT NULL,
  primary_text TEXT NOT NULL,
  call_to_action TEXT NOT NULL,
  visual_brief TEXT NOT NULL,
  asset_url TEXT,
  video_script JSONB,
  country_code TEXT NOT NULL DEFAULT 'US',
  language_code TEXT NOT NULL DEFAULT 'en',
  dimensions TEXT NOT NULL DEFAULT '1080x1080',
  quality_passed BOOLEAN NOT NULL DEFAULT TRUE,
  quality_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('draft', 'review', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.creative_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  creative_id UUID NOT NULL REFERENCES public.creatives(id) ON DELETE CASCADE,
  variant_label TEXT NOT NULL,
  hook TEXT NOT NULL,
  headline TEXT NOT NULL,
  call_to_action TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'en',
  country_code TEXT NOT NULL DEFAULT 'US',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.policy_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  creative_id UUID REFERENCES public.creatives(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  regulated_category TEXT,
  passed BOOLEAN NOT NULL DEFAULT TRUE,
  checks JSONB NOT NULL DEFAULT '{}'::jsonb,
  warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 8. INTEGRATIONS & UNIVERSAL AD PROVIDER ACCOUNTS (SECTION 7)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.platform_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('meta', 'google', 'youtube', 'tiktok', 'linkedin', 'pinterest', 'reddit', 'snapchat', 'x')),
  account_name TEXT NOT NULL,
  external_account_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('not_connected', 'pending', 'connected', 'error', 'disconnected')),
  currency TEXT NOT NULL DEFAULT 'USD',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  permissions_verified BOOLEAN NOT NULL DEFAULT FALSE,
  capabilities JSONB NOT NULL DEFAULT '{"research":true,"campaign_creation":true,"reporting":true}'::jsonb,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, platform, external_account_id)
);

CREATE TABLE IF NOT EXISTS public.oauth_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  platform_account_id UUID NOT NULL REFERENCES public.platform_accounts(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  encrypted_access_token TEXT NOT NULL,
  encrypted_refresh_token TEXT,
  scopes JSONB NOT NULL DEFAULT '[]'::jsonb,
  oauth_state TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  processed BOOLEAN NOT NULL DEFAULT FALSE,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.provider_sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  platform_account_id UUID REFERENCES public.platform_accounts(id) ON DELETE CASCADE,
  sync_type TEXT NOT NULL CHECK (sync_type IN ('accounts', 'campaigns', 'metrics', 'emergency_pause')),
  status TEXT NOT NULL DEFAULT 'completed',
  records_synced INTEGER NOT NULL DEFAULT 0,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 9. GLOBAL CAMPAIGN BUILDER & BUDGET ALLOCATION (MODULE G)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.campaign_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT 'Sales',
  total_daily_budget NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  countries JSONB NOT NULL DEFAULT '["US"]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'validated', 'active', 'paused', 'emergency_paused', 'archived')),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.budget_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_group_id UUID NOT NULL REFERENCES public.campaign_groups(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  allocation_percent NUMERIC(5,2) NOT NULL CHECK (allocation_percent >= 0 AND allocation_percent <= 100),
  allocated_daily_budget NUMERIC(12,2) NOT NULL CHECK (allocated_daily_budget >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  rationale TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (campaign_group_id, platform)
);

CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_group_id UUID REFERENCES public.campaign_groups(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  platform_account_id UUID REFERENCES public.platform_accounts(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  platform TEXT NOT NULL,
  provider_hierarchy_names JSONB NOT NULL DEFAULT '{}'::jsonb,
  external_campaign_id TEXT,
  objective TEXT NOT NULL DEFAULT 'Sales',
  country_code TEXT NOT NULL DEFAULT 'US',
  language_code TEXT NOT NULL DEFAULT 'en',
  daily_budget NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  bid_strategy TEXT NOT NULL DEFAULT 'Lowest Cost / Maximize Conversions',
  landing_page_url TEXT NOT NULL,
  conversion_event TEXT NOT NULL DEFAULT 'Purchase',
  spending_cap NUMERIC(12,2),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'validated', 'active', 'paused', 'emergency_paused', 'completed')),
  validation_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ad_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  segment_id UUID REFERENCES public.segments(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  provider_object_type TEXT NOT NULL DEFAULT 'Ad Set',
  placements JSONB NOT NULL DEFAULT '["automatic"]'::jsonb,
  targeting_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  daily_budget NUMERIC(12,2),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  ad_group_id UUID NOT NULL REFERENCES public.ad_groups(id) ON DELETE CASCADE,
  creative_id UUID REFERENCES public.creatives(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  provider_object_type TEXT NOT NULL DEFAULT 'Ad',
  external_ad_id TEXT,
  destination_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 10. ANALYTICS, ATTRIBUTION & PERFORMANCE METRICS (SECTION 9)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  creative_id UUID REFERENCES public.creatives(id) ON DELETE SET NULL,
  platform TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT 'US',
  audience_name TEXT,
  metric_date DATE NOT NULL DEFAULT CURRENT_DATE,
  impressions BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  spend NUMERIC(12,2) NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  orders INTEGER NOT NULL DEFAULT 0,
  leads INTEGER NOT NULL DEFAULT 0,
  platform_reported_revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  verified_incremental_revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  tracking_healthy BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.creative_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  creative_id UUID NOT NULL REFERENCES public.creatives(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  impressions BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  spend NUMERIC(12,2) NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  fatigue_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversion_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL,
  event_name TEXT NOT NULL CHECK (event_name IN ('PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Lead', 'Purchase')),
  source_platform TEXT,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  creative_code TEXT,
  click_id TEXT,
  consent_granted BOOLEAN NOT NULL DEFAULT TRUE,
  deduplicated BOOLEAN NOT NULL DEFAULT TRUE,
  order_value NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  country_code TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.conversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  conversion_event_id UUID REFERENCES public.conversion_events(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  conversion_type TEXT NOT NULL DEFAULT 'Purchase',
  revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_verified_first_party BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.attribution (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  conversion_id UUID REFERENCES public.conversions(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  platform TEXT NOT NULL,
  attribution_model TEXT NOT NULL CHECK (attribution_model IN ('first_touch', 'last_touch', 'linear', 'time_decay', 'data_driven')),
  attributed_credit NUMERIC(5,4) NOT NULL DEFAULT 1.0,
  attributed_revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 11. AUTONOMOUS OPTIMIZATION, EXPERIMENTS & SAFETY CONTROLS (SECTIONS 4 & 8)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.automation_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  automation_level INTEGER NOT NULL DEFAULT 2 CHECK (automation_level IN (1, 2, 3)),
  daily_spending_limit NUMERIC(12,2) NOT NULL DEFAULT 500.00,
  monthly_spending_limit NUMERIC(12,2) NOT NULL DEFAULT 10000.00,
  max_budget_increase_pct NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  max_cpa_limit NUMERIC(12,2) NOT NULL DEFAULT 45.00,
  emergency_stop_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  research_markets_auto BOOLEAN NOT NULL DEFAULT TRUE,
  generate_creatives_auto BOOLEAN NOT NULL DEFAULT TRUE,
  sync_metrics_auto BOOLEAN NOT NULL DEFAULT TRUE,
  pause_under_safety_rules BOOLEAN NOT NULL DEFAULT TRUE,
  increase_budgets_auto BOOLEAN NOT NULL DEFAULT FALSE,
  enter_new_markets_auto BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.optimization_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  rule_name TEXT NOT NULL,
  condition_type TEXT NOT NULL CHECK (condition_type IN ('tracking_unhealthy', 'daily_cap_exceeded', 'cpa_exceeded', 'creative_fatigue', 'strong_roas_scaling', 'abnormal_spend_spike')),
  threshold_value NUMERIC(12,2),
  proposed_action TEXT NOT NULL,
  auto_execute BOOLEAN NOT NULL DEFAULT TRUE,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.experiments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  variable_tested TEXT NOT NULL CHECK (variable_tested IN ('headline', 'image', 'video', 'offer', 'audience', 'landing_page', 'placement')),
  control_variant TEXT NOT NULL,
  challenger_variant TEXT NOT NULL,
  primary_metric TEXT NOT NULL DEFAULT 'ROAS',
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('draft', 'running', 'completed', 'stopped')),
  confidence_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  winner TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.automation_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  recommendations_count INTEGER NOT NULL DEFAULT 0,
  executed_count INTEGER NOT NULL DEFAULT 0,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.action_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  agent_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  reason TEXT NOT NULL,
  execution_mode TEXT NOT NULL CHECK (execution_mode IN ('recommended', 'executed', 'blocked_by_policy', 'emergency_stop')),
  before_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  after_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 12. SECURITY, APPROVALS & AUDIT LOGS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.approval_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('campaign', 'budget_increase', 'market_entry', 'creative')),
  entity_id UUID NOT NULL,
  requested_by_agent TEXT NOT NULL,
  approved_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  actor_type TEXT NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user', 'agent', 'system', 'webhook')),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 13. ROW-LEVEL SECURITY (RLS) POLICIES FOR ALL TENANT-OWNED TABLES
-- ==============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitor_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitor_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.targeting_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oauth_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversion_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attribution ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.optimization_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;

-- Users & Organizations policies
CREATE POLICY "users_self_access" ON public.users
  FOR ALL USING (id = auth.uid());

CREATE POLICY "organizations_member_access" ON public.organizations
  FOR ALL USING (public.user_has_org_access(id) OR created_by = auth.uid());

CREATE POLICY "memberships_org_access" ON public.memberships
  FOR ALL USING (user_id = auth.uid() OR public.user_has_org_access(organization_id));

-- Macro-style explicit tenant policies for all organization_id tables
DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'subscriptions', 'invoices', 'payments', 'usage',
    'products', 'product_pages', 'product_media',
    'research_jobs', 'market_reports', 'market_scores', 'research_sources', 'research_evidence',
    'competitors', 'competitor_products', 'competitor_ads',
    'audiences', 'segments', 'targeting_profiles',
    'creative_briefs', 'creatives', 'creative_variants', 'policy_checks',
    'platform_accounts', 'oauth_connections', 'webhooks', 'provider_sync_jobs',
    'campaign_groups', 'budget_allocations', 'campaigns', 'ad_groups', 'ads',
    'performance_metrics', 'creative_performance', 'conversion_events', 'conversions', 'attribution',
    'automation_permissions', 'optimization_rules', 'experiments', 'automation_jobs', 'action_logs',
    'approval_records', 'audit_logs', 'access_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS tenant_isolation_policy ON public.%I;
       CREATE POLICY tenant_isolation_policy ON public.%I
       FOR ALL
       USING (public.user_has_org_access(organization_id))
       WITH CHECK (public.user_has_org_access(organization_id));',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Useful performance indexes
CREATE INDEX IF NOT EXISTS idx_products_org ON public.products(organization_id);
CREATE INDEX IF NOT EXISTS idx_market_scores_product ON public.market_scores(product_id);
CREATE INDEX IF NOT EXISTS idx_competitors_product ON public.competitors(product_id);
CREATE INDEX IF NOT EXISTS idx_creatives_org_code ON public.creatives(organization_id, creative_code);
CREATE INDEX IF NOT EXISTS idx_campaigns_org_status ON public.campaigns(organization_id, status);
CREATE INDEX IF NOT EXISTS idx_perf_metrics_org_date ON public.performance_metrics(organization_id, metric_date);
CREATE INDEX IF NOT EXISTS idx_action_logs_org_created ON public.action_logs(organization_id, created_at DESC);
