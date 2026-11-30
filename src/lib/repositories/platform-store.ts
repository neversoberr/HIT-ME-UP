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
  creativeGenerationCounter: number;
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
      status: ['meta', 'google'].includes(platform) ? 'connected' : 'not_connected',
      externalAccountId: ['meta', 'google'].includes(platform) ? `${platform}_act_90421` : null,
      accountName: ['meta', 'google'].includes(platform)
        ? `${PLATFORM_INTEGRATION_MATRIX[platform].displayName} Primary Growth`
        : null,
      permissionsVerified: ['meta', 'google'].includes(platform),
      oauthConfiguredInEnv: adapter.hasLiveOAuthEnv(),
      lastSyncedAt: ['meta', 'google'].includes(platform) ? new Date().toISOString() : null
    };
  });
}

export function buildCalibratedCampaignsFromReport(
  report: FullIntelligenceWorkspaceReport,
  organizationId = 'org-default'
): UniversalCampaign[] {
  const recommended = report.marketReport.recommendedPlatforms.slice(0, 4);
  const platforms: AdvertisingPlatform[] =
    recommended.length >= 3 ? recommended : ['meta', 'google', 'tiktok', 'pinterest'];

  const totalBudget = report.strategy.recommendedDailyBudgetUsd || 300;
  const weightPresets: Record<number, number> = { 0: 40, 1: 30, 2: 20, 3: 10 };
  const customWeights: Partial<Record<AdvertisingPlatform, number>> = {};
  platforms.forEach((p, idx) => {
    customWeights[p] = weightPresets[idx] || 15;
  });

  const split = allocateTotalBudgetAcrossPlatforms(totalBudget, platforms, customWeights);
  const groupId = `grp_${report.jobId}`;
  const topMarkets = report.marketReport.markets.slice(0, 3);

  return split.map((alloc, i) => {
    const map = PLATFORM_INTEGRATION_MATRIX[alloc.platform];
    const market = topMarkets[i % Math.max(1, topMarkets.length)] || report.marketReport.markets[0];
    const countryCode = market?.countryCode || 'US';

    return {
      id: `cmp_${alloc.platform}_${Date.now().toString(36)}_${i}`,
      campaignGroupId: groupId,
      organizationId,
      productId: report.product.id,
      name: `${report.product.brandName} — ${countryCode} (${map.displayName})`,
      platform: alloc.platform,
      hierarchy: {
        topLevelName: `[${countryCode}] ${report.product.productName} — ${report.strategy.primaryObjective}`,
        midLevelName:
          report.audienceSegments[i % report.audienceSegments.length]?.name.split('—')[1]?.trim() ||
          'Core Buyers',
        leafName: report.creatives[i % report.creatives.length]?.conceptName || 'Concept 1',
        objectLabels: [map.topLevelObject, map.midLevelObject, map.leafObject]
      },
      objective: report.strategy.primaryObjective,
      country: countryCode,
      language: report.product.languagesDetected[0] || 'en',
      dailyBudget: alloc.dailyBudgetUsd,
      currency: report.product.currency,
      bidStrategy: 'Maximize Verified Conversions (Target CPA Guard)',
      audienceSegmentName:
        report.audienceSegments[i % report.audienceSegments.length]?.name || 'Segment 1',
      placement: 'Platform Optimal Placements',
      creativeCodes: [
        report.creatives[i % report.creatives.length]?.creativeCode || 'CR-001',
        report.creatives[(i + 1) % report.creatives.length]?.creativeCode || 'CR-002'
      ],
      landingPage: report.product.sourceUrl,
      conversionEvent: report.strategy.primaryObjective === 'Leads' ? 'Qualified Lead' : 'Purchase',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: null,
      spendingCap: Math.round(alloc.dailyBudgetUsd * 30),
      status: i < 2 ? 'active' : 'validated',
      externalCampaignId: i < 2 ? `ext_${alloc.platform}_${8820 + i}` : undefined,
      createdAt: new Date().toISOString()
    };
  });
}

/**
 * Generates realistic, unit-economics-calibrated telemetry rows tied directly to
 * the active product's price, AOV, Target CPA, markets, Creative IDs, and campaigns!
 */
export function buildCalibratedTelemetryForCampaigns(
  report: FullIntelligenceWorkspaceReport,
  campaigns: UniversalCampaign[]
): CampaignTelemetryRow[] {
  const unitPrice = Math.max(12, report.product.price || 39);
  const isB2B = report.product.primaryObjective === 'Leads';
  // Realistic bundle/annual AOV multiplier (e.g. 1.42x single SKU price, or 3.5x monthly SaaS LTV value)
  const expectedOrderValue = isB2B ? Math.round(unitPrice * 3.6) : Math.round(unitPrice * 1.42);
  const baseTargetCpa = report.product.targetCpaUsd || Math.max(12, Math.round(unitPrice * 0.42));

  const performanceProfiles = [
    // Strong scalable winner (triggers Rule 6 controlled scaling candidate)
    { cpaFactor: 0.74, ctrPct: 2.85, fatigue: 28, spendDays: 7, platformOverclaim: 1.14 },
    // Profitable search/high-intent capture (triggers Rule 6 or steady hold)
    { cpaFactor: 0.68, ctrPct: 3.92, fatigue: 22, spendDays: 7, platformOverclaim: 1.11 },
    // High creative fatigue challenger (triggers Rule 5 creative refresh)
    { cpaFactor: 1.05, ctrPct: 1.64, fatigue: 76, spendDays: 7, platformOverclaim: 1.19 },
    // Elevated CPA test arm (triggers Rule 4 CPA investigation if above maxCpaLimit)
    { cpaFactor: 1.38, ctrPct: 1.42, fatigue: 44, spendDays: 7, platformOverclaim: 1.22 }
  ];

  return campaigns.map((cmp, idx) => {
    const prof = performanceProfiles[idx % performanceProfiles.length];
    const marketObj =
      report.marketReport.markets.find((m) => m.countryCode === cmp.country) ||
      report.marketReport.markets[idx % report.marketReport.markets.length];

    const cpm = marketObj?.estimatedCpmUsd || 10.5;
    const spend = Math.max(65, Math.round(cmp.dailyBudget * prof.spendDays));
    const impressions = Math.max(4000, Math.round((spend / cpm) * 1000));
    const clicks = Math.max(60, Math.round(impressions * (prof.ctrPct / 100)));

    const realizedCpa = Math.max(8, baseTargetCpa * prof.cpaFactor);
    const conversions = Math.max(2, Math.round(spend / realizedCpa));
    const orders = conversions;
    const leads = isB2B ? Math.round(conversions * 2.4) : Math.round(conversions * 1.5);

    const verifiedIncrementalRevenue = Math.round(orders * expectedOrderValue);
    const platformReportedRevenue = Math.round(verifiedIncrementalRevenue * prof.platformOverclaim);

    return {
      campaignId: cmp.id,
      campaignName: cmp.name,
      platform: cmp.platform,
      countryCode: cmp.country,
      countryName: marketObj?.countryName || cmp.country,
      creativeCode:
        cmp.creativeCodes[0] ||
        report.creatives[idx % Math.max(1, report.creatives.length)]?.creativeCode ||
        'CR-001',
      audienceName: cmp.audienceSegmentName,
      impressions,
      clicks,
      spend,
      conversions,
      orders,
      leads,
      platformReportedRevenue,
      verifiedIncrementalRevenue,
      trackingHealthy: true,
      creativeFatigueScore: prof.fatigue,
      abnormalSpendSpike: false
    };
  });
}

export async function getWorkspaceRuntimeState(): Promise<WorkspaceRuntimeState> {
  if (!global.__AI_ADS_RUNTIME_STATE__) {
    const defaultAutomation: AutomationConfig = {
      organizationId: 'org-default',
      automationLevel: 2,
      dailySpendingLimit: 600,
      monthlySpendingLimit: 15000,
      maxBudgetIncreasePct: 15,
      maxCpaLimit: 36,
      emergencyStopActive: false,
      permissions: {
        researchMarketsAutomatically: true,
        generateCreativeVariations: true,
        synchronizePerformanceMetrics: true,
        pauseCampaignsUnderSafetyRules: true,
        increaseBudgetsAutomatically: true,
        enterNewMarketsAutomatically: false
      }
    };

    const seedReport = await runCentralOrchestratorPipeline(
      'https://zelens.com/products/power-c-brightening-serum',
      'org-default',
      defaultAutomation
    );
    defaultAutomation.maxCpaLimit = Math.max(
      25,
      Math.round((seedReport.product.targetCpaUsd || 24) * 1.25)
    );
    const seedCampaigns = buildCalibratedCampaignsFromReport(seedReport, 'org-default');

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
          campaignPublishes: 2,
          aiApiSpendUsd: 1.42
        }
      },
      creativeGenerationCounter: 1,
      latestReport: seedReport,
      reportsHistory: [seedReport],
      campaigns: seedCampaigns,
      connectedAccounts: createInitialAccounts(),
      automationConfig: defaultAutomation,
      telemetryRows: buildCalibratedTelemetryForCampaigns(seedReport, seedCampaigns),
      automationLogs: [
        {
          id: 'log_init_1',
          timestamp: new Date().toISOString(),
          actor: 'Central Orchestrator (10 Agents)',
          action: 'Workspace Initialized',
          detail: `Analyzed ${seedReport.product.productName} (${seedReport.product.currency} ${seedReport.product.price}), scored 16 countries, and calibrated 7-day cross-platform attribution telemetry.`
        }
      ]
    };
  }

  return global.__AI_ADS_RUNTIME_STATE__;
}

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
      .maybeSingle();

    if (insertedProduct?.id) {
      await admin.from('market_opportunity_scores').insert(
        report.marketReport.markets.map((m) => ({
          organization_id: orgRow.id,
          product_id: insertedProduct.id,
          country_code: m.countryCode,
          country_name: m.countryName,
          region: m.region,
          demand_score: m.demandScore,
          competition_score: m.competitionScore,
          economics_score: m.economicsScore,
          advertising_score: m.advertisingScore,
          purchasing_score: m.purchasingScore,
          fulfilment_score: m.fulfilmentScore,
          opportunity_score: m.opportunityScore,
          recommendation: m.recommendation,
          recommended_platforms: m.recommendedPlatforms,
          localized_positioning: m.localizedPositioning
        }))
      );
    }

    return { syncedToSupabase: true, supabaseMode: 'external_supabase_synced' };
  } catch {
    return { syncedToSupabase: false, supabaseMode: 'external_supabase_schema_pending' };
  }
}
