import {
  AdvertisingPlatform,
  AutomationConfig,
  ConnectedAdAccount,
  FullIntelligenceWorkspaceReport,
  SubscriptionTier,
  UniversalCampaign
} from '@/types/platform';
import {
  allocateTotalBudgetAcrossPlatforms,
  getAdvertisingAdapter,
  PLATFORM_INTEGRATION_MATRIX
} from '@/lib/providers/advertising-FlightAdapter';
import { CampaignTelemetryRow } from '@/lib/engines/optimization-analytics';
import { runCentralOrchestratorPipeline } from '@/lib/engines/orchestrator';
import { createSupabaseAdmin, getSupabaseStatus } from '@/lib/supabase/server';

export interface WorkspaceRuntimeState {
  organization: {
    id: string;
    name: string;
    slug: string;
    defaultCurrency: string;
    membersCount: number;
  };
  subscription: {
    tier: SubscriptionTier;
    monthlyPriceUsd: number;
    status: 'active' | 'trialing';
    usageThisMonth: {
      productScans: number;
      researchJobs: number;
      creativeGenerations: number;
      campaignPublishes: number;
      aiApiSpendUsd: number;
    };
  };
  latestReport: FullIntelligenceWorkspaceReport | null;
  reportsHistory: FullIntelligenceWorkspaceReport[];
  campaigns: UniversalCampaign[];
  connectedAccounts: ConnectedAdAccount[];
  automationConfig: AutomationConfig;
  telemetryRows: CampaignTelemetryRow[];
  automationLogs: {
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    detail: string;
  }[];
}

declare global {
  // eslint-disable-next-line no-var
  var __AI_ADS_RUNTIME_STATE__: WorkspaceRuntimeState | undefined;
  // eslint-disable-next-line no-var
  var __AI_ADS_BOOTSTRAPPED__: boolean | undefined;
}

const ALL_PLATFORMS: AdvertisingPlatform[] = [
  'meta',
  'google',
  'tiktok',
  'linkedin',
  'pinterest',
  'reddit',
  'snapchat',
  'x',
  'youtube'
];

function createInitialAccounts(): ConnectedAdAccount[] {
  return ALL_PLATFORMS.map((platform) => {
    const adapter = getAdvertisingAdapter(platform);
    return {
      id: `acct_${platform}`,
      platform,
      displayName: PLATFORM_INTEGRATION_MATRIX[platform].displayName,
      status: 'not_connected',
      externalAccountId: null,
      accountName: null,
      permissionsVerified: false,
      oauthConfiguredInEnv: adapter.hasLiveOAuthEnv(),
      lastSyncedAt: null
    };
  });
}

function createInitialCampaignsFromReport(report: FullIntelligenceWorkspaceReport): UniversalCampaign[] {
  const platforms: AdvertisingPlatform[] = ['meta', 'google', 'tiktok', 'pinterest'];
  const split = allocateTotalBudgetAcrossPlatforms(300, platforms, {
    meta: 40,
    google: 30,
    tiktok: 20,
    pinterest: 10
  });
  const groupId = `grp_${Date.now().toString(36)}`;

  return split.map((alloc, i) => {
    const map = PLATFORM_INTEGRATION_MATRIX[alloc.platform];
    const topMarket = report.marketReport.markets[0]?.countryCode || 'US';
    return {
      id: `cmp_${alloc.platform}_${i + 1}`,
      campaignGroupId: groupId,
      organizationId: 'org-default',
      productId: report.product.id,
      name: `Product Launch — ${topMarket} (${map.displayName})`,
      platform: alloc.platform,
      hierarchy: {
        topLevelName: `[${topMarket}] ${report.product.productName} — ${report.strategy.primaryObjective}`,
        midLevelName: `${report.audienceSegments[i % report.audienceSegments.length]?.name.split('—')[1]?.trim() || 'Core Intent'}`,
        leafName: `${report.creatives[i % report.creatives.length]?.conceptName || 'Primary Creative'}`,
        objectLabels: [map.topLevelObject, map.midLevelObject, map.leafObject]
      },
      objective: report.strategy.primaryObjective,
      country: topMarket,
      language: 'en',
      dailyBudget: alloc.dailyBudgetUsd,
      currency: 'USD',
      bidStrategy: 'Maximize Verified Conversions (Target CPA Guard)',
      audienceSegmentName: report.audienceSegments[i % report.audienceSegments.length]?.name || 'Core Segment',
      placement: 'Platform Optimal Placements',
      creativeCodes: report.creatives.slice(0, 2).map((c) => c.creativeCode),
      landingPage: report.product.sourceUrl,
      conversionEvent: report.strategy.primaryObjective === 'Leads' ? 'Lead' : 'Purchase',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: null,
      spendingCap: alloc.dailyBudgetUsd * 30,
      status: 'validated',
      createdAt: new Date().toISOString()
    };
  });
}

function createInitialTelemetry(report: FullIntelligenceWorkspaceReport, campaigns: UniversalCampaign[]): CampaignTelemetryRow[] {
  const presets = [
    {
      impressions: 42800,
      clicks: 1156,
      spend: 840,
      conversions: 28,
      orders: 28,
      leads: 41,
      platformReportedRevenue: 3310,
      verifiedIncrementalRevenue: 2940,
      trackingHealthy: true,
      creativeFatigueScore: 34,
      abnormalSpendSpike: false,
      countryCode: 'US',
      countryName: 'United States'
    },
    {
      impressions: 24900,
      clicks: 946,
      spend: 630,
      conversions: 22,
      orders: 22,
      leads: 35,
      platformReportedRevenue: 2680,
      verifiedIncrementalRevenue: 2420,
      trackingHealthy: true,
      creativeFatigueScore: 26,
      abnormalSpendSpike: false,
      countryCode: 'GB',
      countryName: 'United Kingdom'
    },
    {
      impressions: 51200,
      clicks: 1280,
      spend: 420,
      conversions: 8,
      orders: 8,
      leads: 14,
      platformReportedRevenue: 780,
      verifiedIncrementalRevenue: 640,
      trackingHealthy: true,
      creativeFatigueScore: 76,
      abnormalSpendSpike: false,
      countryCode: 'CA',
      countryName: 'Canada'
    },
    {
      impressions: 14800,
      clicks: 310,
      spend: 210,
      conversions: 6,
      orders: 6,
      leads: 9,
      platformReportedRevenue: 690,
      verifiedIncrementalRevenue: 612,
      trackingHealthy: true,
      creativeFatigueScore: 29,
      abnormalSpendSpike: false,
      countryCode: 'AE',
      countryName: 'United Arab Emirates'
    }
  ];

  return campaigns.map((cmp, idx) => {
    const p = presets[idx % presets.length];
    return {
      campaignId: cmp.id,
      campaignName: cmp.name,
      platform: cmp.platform,
      countryCode: p.countryCode,
      countryName: p.countryName,
      creativeCode: report.creatives[idx % report.creatives.length]?.creativeCode || 'CR-001',
      audienceName: cmp.audienceSegmentName,
      impressions: p.impressions,
      clicks: p.clicks,
      spend: p.spend,
      conversions: p.conversions,
      orders: p.orders,
      leads: p.leads,
      platformReportedRevenue: p.platformReportedRevenue,
      verifiedIncrementalRevenue: p.verifiedIncrementalRevenue,
      trackingHealthy: p.trackingHealthy,
      creativeFatigueScore: p.creativeFatigueScore,
      abnormalSpendSpike: p.abnormalSpendSpike
    };
  });
}

export async function getWorkspaceRuntimeState(): Promise<WorkspaceRuntimeState> {
  if (!global.__AI_ADS_RUNTIME_STATE__) {
    const defaultAutomation: AutomationConfig = {
      organizationId: 'org-default',
      automationLevel: 2,
      dailySpendingLimit: 500,
      monthlySpendingLimit: 10000,
      maxBudgetIncreasePct: 15,
      maxCpaLimit: 45,
      emergencyStopActive: false,
      permissions: {
        researchMarketsAutomatically: true,
        generateCreativeVariations: true,
        synchronizePerformanceMetrics: true,
        pauseCampaignsUnderSafetyRules: true,
        increaseBudgetsAutomatically: false,
        enterNewMarketsAutomatically: false
      }
    };

    const seedReport = await runCentralOrchestratorPipeline(
      'https://zelens.com/products/lumino-brightening-vitamin-c-serum',
      'org-default',
      defaultAutomation
    );
    const seedCampaigns = createInitialCampaignsFromReport(seedReport);

    global.__AI_ADS_RUNTIME_STATE__ = {
      organization: {
        id: 'org-default',
        name: 'Global Growth Workspace',
        slug: 'global-growth',
        defaultCurrency: 'USD',
        membersCount: 4
      },
      subscription: {
        tier: 'professional',
        monthlyPriceUsd: 299,
        status: 'active',
        usageThisMonth: {
          productScans: 1,
          researchJobs: 1,
          creativeGenerations: seedReport.creatives.length,
          campaignPublishes: 0,
          aiApiSpendUsd: 1.42
        }
      },
      latestReport: seedReport,
      reportsHistory: [seedReport],
      campaigns: seedCampaigns,
      connectedAccounts: createInitialAccounts(),
      automationConfig: defaultAutomation,
      telemetryRows: createInitialTelemetry(seedReport, seedCampaigns),
      automationLogs: [
        {
          id: 'log_init_1',
          timestamp: new Date().toISOString(),
          actor: 'Central Orchestrator',
          action: 'Workspace Initialized',
          detail: '10-Agent intelligence pipeline & cross-platform $300/day campaign draft initialized.'
        }
      ]
    };
  }

  return global.__AI_ADS_RUNTIME_STATE__;
}

/**
 * When External Supabase is connected, mirrors reports/logs to Supabase PostgreSQL tables
 * while returning immediate typed responses to `/api/v1/*` callers.
 */
export async function syncReportToExternalSupabaseIfConfigured(
  report: FullIntelligenceWorkspaceReport
): Promise<{ syncedToSupabase: boolean; supabaseMode: string }> {
  const status = getSupabaseStatus();
  if (!status.configured) {
    return { syncedToSupabase: false, supabaseMode: status.mode };
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { syncedToSupabase: false, supabaseMode: 'anon_key_only_use_rls_session' };
  }

  try {
    const { data: orgRow } = await admin
      .from('organizations')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (!orgRow?.id) {
      return { syncedToSupabase: false, supabaseMode: 'connected_awaiting_first_org_row' };
    }

    const { data: insertedProduct } = await admin
      .from('products')
      .insert({
        organization_id: orgRow.id,
        source_url: report.product.sourceUrl,
        brand_name: report.product.brandName,
        product_name: report.product.productName,
        industry: report.product.industry,
        category: report.product.category,
        ecommerce_platform: report.product.ecommercePlatform,
        price: report.product.price,
        currency: report.product.currency,
        discount_offer: report.product.discountOffer,
        customer_profile: report.product.customerProfile,
        key_benefit: report.product.keyBenefit,
        main_feature: report.product.mainFeature,
        purchase_model: report.product.purchaseModel,
        primary_objective: report.product.primaryObjective,
        ai_positioning: report.product.aiPositioning,
        features: report.product.features,
        benefits: report.product.benefits,
        offers: report.product.offers,
        trust_signals: report.product.trustSignals,
        shipping_info: report.product.shippingInfo,
        reviews_summary: report.product.reviewsSummary,
        conversion_audit: report.product.conversionAudit,
        languages_detected: report.product.languagesDetected,
        currencies_detected: report.product.currenciesDetected,
        landing_page_weaknesses: report.product.landingPageWeaknesses,
        scan_mode: report.product.scanMode
      })
      .select('id')
      .single();

    if (insertedProduct?.id) {
      await admin.from('research_jobs').insert({
        organization_id: orgRow.id,
        product_id: insertedProduct.id,
        job_type: 'full_intelligence',
        status: 'completed',
        progress: 100,
        orchestrator_trace: report.agentTraces
      });
    }

    return { syncedToSupabase: true, supabaseMode: 'external_supabase_synced' };
  } catch {
    return { syncedToSupabase: false, supabaseMode: 'external_supabase_migration_pending' };
  }
}
