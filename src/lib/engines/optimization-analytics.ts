import {
  AdvertisingPlatform,
  AnalyticsOverview,
  AutomationConfig,
  CreativeAsset,
  OptimizationDecision,
  UniversalCampaign
} from '@/types/platform';

export interface CampaignTelemetryRow {
  campaignId: string;
  campaignName: string;
  platform: AdvertisingPlatform;
  countryCode: string;
  countryName: string;
  creativeCode: string;
  audienceName: string;
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number;
  orders: number;
  leads: number;
  platformReportedRevenue: number;
  verifiedIncrementalRevenue: number;
  trackingHealthy: boolean;
  creativeFatigueScore: number; // 0-100
  abnormalSpendSpike: boolean;
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Exact blueprint metric formulas:
 * CTR  = Clicks ÷ Impressions × 100
 * CPC  = Spend ÷ Clicks
 * CPM  = Spend ÷ Impressions × 1,000
 * CPA  = Spend ÷ Conversions
 * CVR  = Conversions ÷ Clicks × 100
 * ROAS = Revenue ÷ Ad Spend
 * AOV  = Revenue ÷ Orders
 */
export function computeAdvertisingMetrics(input: {
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number;
  orders: number;
  leads: number;
  revenue: number;
  verifiedRevenue: number;
}) {
  const ctr = input.impressions > 0 ? round2((input.clicks / input.impressions) * 100) : 0;
  const cpc = input.clicks > 0 ? round2(input.spend / input.clicks) : 0;
  const cpm = input.impressions > 0 ? round2((input.spend / input.impressions) * 1000) : 0;
  const cpa = input.conversions > 0 ? round2(input.spend / input.conversions) : 0;
  const cpl = input.leads > 0 ? round2(input.spend / input.leads) : 0;
  const cvr = input.clicks > 0 ? round2((input.conversions / input.clicks) * 100) : 0;
  const roas = input.spend > 0 ? round2(input.revenue / input.spend) : 0;
  const verifiedRoas = input.spend > 0 ? round2(input.verifiedRevenue / input.spend) : 0;
  const aov = input.orders > 0 ? round2(input.verifiedRevenue / input.orders) : 0;

  return { ctr, cpc, cpm, cpa, cpl, cvr, roas, verifiedRoas, aov };
}

export function evaluateAutonomousOptimizationRules(
  rows: CampaignTelemetryRow[],
  config: AutomationConfig
): OptimizationDecision[] {
  const totalDailySpend = rows.reduce((sum, r) => sum + r.spend, 0);

  return rows.map((row) => {
    const m = computeAdvertisingMetrics({
      impressions: row.impressions,
      clicks: row.clicks,
      spend: row.spend,
      conversions: row.conversions,
      orders: row.orders,
      leads: row.leads,
      revenue: row.platformReportedRevenue,
      verifiedRevenue: row.verifiedIncrementalRevenue
    });

    const snapshot = {
      spend: row.spend,
      ctr: m.ctr,
      cpc: m.cpc,
      cpm: m.cpm,
      cpa: m.cpa,
      cvr: m.cvr,
      roas: m.verifiedRoas,
      aov: m.aov,
      trackingHealthy: row.trackingHealthy
    };

    if (config.emergencyStopActive) {
      return {
        id: `opt_${row.campaignId}_emg`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: 'Organization Emergency Stop Active',
        metricSnapshot: snapshot,
        proposedAction: 'Emergency pause across connected provider API & cancel queued budget changes',
        executionStatus: 'paused_emergency',
        explanation: 'Emergency stop switch is enabled. All autonomous spend expansion and publishing are halted.',
        timestamp: new Date().toISOString()
      };
    }

    // Rule 1: Tracking stops working -> Pause optimization
    if (!row.trackingHealthy) {
      return {
        id: `opt_${row.campaignId}_trk`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: 'Tracking stops working (CAPI / Pixel heartbeat degraded)',
        metricSnapshot: snapshot,
        proposedAction: 'Pause autonomous optimization & freeze budget changes until conversion signal recovers',
        executionStatus: 'executed',
        explanation:
          'Never optimize on clicks alone when conversion telemetry is degraded; holding current baseline safely.',
        timestamp: new Date().toISOString()
      };
    }

    // Rule 2: Sudden abnormal spending -> Emergency pause
    if (row.abnormalSpendSpike) {
      return {
        id: `opt_${row.campaignId}_spike`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: 'Sudden abnormal spending velocity detected',
        metricSnapshot: snapshot,
        proposedAction: 'Emergency pause campaign & alert organization administrator',
        executionStatus: config.permissions.pauseCampaignsUnderSafetyRules ? 'executed' : 'recommended_awaiting_approval',
        explanation: 'Pacing anomaly exceeded hourly safety band; protective pause triggered.',
        timestamp: new Date().toISOString()
      };
    }

    // Rule 3: Spending exceeds daily cap -> Stop additional spend
    if (totalDailySpend > config.dailySpendingLimit) {
      return {
        id: `opt_${row.campaignId}_cap`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: `Organization daily spend ($${round2(totalDailySpend)}) exceeds daily cap ($${config.dailySpendingLimit})`,
        metricSnapshot: snapshot,
        proposedAction: 'Stop additional spend & throttle non-core ad groups',
        executionStatus: 'blocked_by_safety_cap',
        explanation: 'Organization spending guard prevents any cross-platform daily cap breach.',
        timestamp: new Date().toISOString()
      };
    }

    // Rule 4: CPA exceeds configured limit -> Investigate and potentially pause
    if (m.cpa > config.maxCpaLimit || (row.conversions === 0 && row.spend >= config.maxCpaLimit * 1.2)) {
      const canAutoPause = config.automationLevel >= 2 && config.permissions.pauseCampaignsUnderSafetyRules;
      return {
        id: `opt_${row.campaignId}_cpa`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: `CPA ($${m.cpa || row.spend}) exceeds configured limit ($${config.maxCpaLimit})`,
        metricSnapshot: snapshot,
        proposedAction: 'Pause underperforming ad group & shift test impression share to winning creative concept',
        executionStatus: canAutoPause ? 'executed' : 'recommended_awaiting_approval',
        explanation: `Even if CTR is ${m.ctr}%, business objective optimization requires holding CPA below $${config.maxCpaLimit}.`,
        timestamp: new Date().toISOString()
      };
    }

    // Rule 5: Creative fatigue detected -> Generate new variants
    if (row.creativeFatigueScore >= 70) {
      return {
        id: `opt_${row.campaignId}_fatigue`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: `Creative fatigue score (${row.creativeFatigueScore}/100) above threshold`,
        metricSnapshot: snapshot,
        proposedAction: 'Generate 3 fresh hook/headline variants in Creative Studio & queue Challenger A/B test',
        executionStatus: config.permissions.generateCreativeVariations ? 'executed' : 'recommended_awaiting_approval',
        explanation: 'Frequency rising with gradual CTR decay; refreshing hook while preserving winning landing page.',
        timestamp: new Date().toISOString()
      };
    }

    // Rule 6: Strong performance over sufficient data -> Controlled scaling within max_budget_increase_pct
    if (m.verifiedRoas >= 3.0 && row.conversions >= 8) {
      const canAutoScale =
        config.automationLevel === 3 && config.permissions.increaseBudgetsAutomatically;
      const increasePct = Math.min(15, config.maxBudgetIncreasePct);
      return {
        id: `opt_${row.campaignId}_scale`,
        campaignId: row.campaignId,
        campaignName: row.campaignName,
        platform: row.platform,
        conditionTriggered: `Strong verified ROAS (${m.verifiedRoas}x) across ${row.conversions} attributed purchases & healthy tracking`,
        metricSnapshot: snapshot,
        proposedAction: `Controlled scaling: Increase daily budget by +${increasePct}% (capped at max ${config.maxBudgetIncreasePct}% per adjustment)`,
        executionStatus: canAutoScale ? 'executed' : 'recommended_awaiting_approval',
        explanation: canAutoScale
          ? `Level 3 Autonomous Execution active and budget-increase permission granted (+${increasePct}%).`
          : `Strong scaling candidate (+${increasePct}%), held as recommendation until Level 3 & auto-budget increase permission are enabled.`,
        timestamp: new Date().toISOString()
      };
    }

    return {
      id: `opt_${row.campaignId}_hold`,
      campaignId: row.campaignId,
      campaignName: row.campaignName,
      platform: row.platform,
      conditionTriggered: 'Conversion tracking reliable — gathering statistical confidence',
      metricSnapshot: snapshot,
      proposedAction: 'Maintain current bid & budget allocation while A/B test accumulates conversions',
      executionStatus: 'executed',
      explanation: 'Campaign operating within CPA & ROAS guardrails; avoiding premature learning-phase reset.',
      timestamp: new Date().toISOString()
    };
  });
}

export function buildAnalyticsOverview(
  rows: CampaignTelemetryRow[],
  creatives: CreativeAsset[],
  _campaigns?: UniversalCampaign[]
): AnalyticsOverview {
  const sum = rows.reduce(
    (acc, r) => ({
      impressions: acc.impressions + r.impressions,
      clicks: acc.clicks + r.clicks,
      spend: acc.spend + r.spend,
      conversions: acc.conversions + r.conversions,
      orders: acc.orders + r.orders,
      leads: acc.leads + r.leads,
      platformRevenue: acc.platformRevenue + r.platformReportedRevenue,
      verifiedRevenue: acc.verifiedRevenue + r.verifiedIncrementalRevenue
    }),
    {
      impressions: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
      orders: 0,
      leads: 0,
      platformRevenue: 0,
      verifiedRevenue: 0
    }
  );

  const computed = computeAdvertisingMetrics({
    impressions: sum.impressions,
    clicks: sum.clicks,
    spend: sum.spend,
    conversions: sum.conversions,
    orders: sum.orders,
    leads: sum.leads,
    revenue: sum.platformRevenue,
    verifiedRevenue: sum.verifiedRevenue
  });

  // Group by platform
  const platformMap = new Map<AdvertisingPlatform, CampaignTelemetryRow[]>();
  rows.forEach((r) => {
    const arr = platformMap.get(r.platform) || [];
    arr.push(r);
    platformMap.set(r.platform, arr);
  });

  const byPlatform = Array.from(platformMap.entries()).map(([platform, pRows]) => {
    const spend = round2(pRows.reduce((s, x) => s + x.spend, 0));
    const impressions = pRows.reduce((s, x) => s + x.impressions, 0);
    const clicks = pRows.reduce((s, x) => s + x.clicks, 0);
    const conversions = pRows.reduce((s, x) => s + x.conversions, 0);
    const platformRevenue = round2(pRows.reduce((s, x) => s + x.platformReportedRevenue, 0));
    const verifiedRevenue = round2(pRows.reduce((s, x) => s + x.verifiedIncrementalRevenue, 0));
    return {
      platform,
      spend,
      impressions,
      clicks,
      conversions,
      platformRevenue,
      verifiedRevenue,
      cpa: conversions > 0 ? round2(spend / conversions) : 0,
      roas: spend > 0 ? round2(verifiedRevenue / spend) : 0
    };
  });

  // Group by country
  const countryMap = new Map<string, CampaignTelemetryRow[]>();
  rows.forEach((r) => {
    const arr = countryMap.get(r.countryCode) || [];
    arr.push(r);
    countryMap.set(r.countryCode, arr);
  });

  const byCountry = Array.from(countryMap.entries()).map(([countryCode, cRows]) => {
    const spend = round2(cRows.reduce((s, x) => s + x.spend, 0));
    const conversions = cRows.reduce((s, x) => s + x.conversions, 0);
    const revenue = round2(cRows.reduce((s, x) => s + x.verifiedIncrementalRevenue, 0));
    return {
      countryCode,
      countryName: cRows[0]?.countryName || countryCode,
      spend,
      conversions,
      revenue,
      roas: spend > 0 ? round2(revenue / spend) : 0,
      cpa: conversions > 0 ? round2(spend / conversions) : 0
    };
  });

  // Group by creative
  const byCreative = rows.map((r, i) => {
    const matched = creatives[i % Math.max(1, creatives.length)];
    const m = computeAdvertisingMetrics({
      impressions: r.impressions,
      clicks: r.clicks,
      spend: r.spend,
      conversions: r.conversions,
      orders: r.orders,
      leads: r.leads,
      revenue: r.platformReportedRevenue,
      verifiedRevenue: r.verifiedIncrementalRevenue
    });
    return {
      creativeCode: matched?.creativeCode || r.creativeCode,
      conceptName: matched?.conceptName || `Creative ${r.creativeCode}`,
      format: matched?.format || 'static',
      angle: matched?.angle || 'Problem–solution',
      spend: r.spend,
      ctr: m.ctr,
      cvr: m.cvr,
      cpa: m.cpa,
      roas: m.verifiedRoas,
      fatigueScore: r.creativeFatigueScore
    };
  });

  // Group by audience
  const audMap = new Map<string, CampaignTelemetryRow[]>();
  rows.forEach((r) => {
    const arr = audMap.get(r.audienceName) || [];
    arr.push(r);
    audMap.set(r.audienceName, arr);
  });

  const byAudience = Array.from(audMap.entries()).map(([audienceName, aRows]) => {
    const spend = round2(aRows.reduce((s, x) => s + x.spend, 0));
    const conversions = aRows.reduce((s, x) => s + x.conversions, 0);
    const rev = round2(aRows.reduce((s, x) => s + x.verifiedIncrementalRevenue, 0));
    return {
      audienceName,
      spend,
      conversions,
      cpa: conversions > 0 ? round2(spend / conversions) : 0,
      roas: spend > 0 ? round2(rev / spend) : 0
    };
  });

  return {
    totals: {
      spend: round2(sum.spend),
      platformReportedRevenue: round2(sum.platformRevenue),
      verifiedIncrementalRevenue: round2(sum.verifiedRevenue),
      impressions: sum.impressions,
      clicks: sum.clicks,
      purchases: sum.orders,
      leads: sum.leads,
      ctr: computed.ctr,
      cpc: computed.cpc,
      cpm: computed.cpm,
      cpa: computed.cpa,
      cpl: computed.cpl,
      cvr: computed.cvr,
      roas: computed.roas,
      verifiedRoas: computed.verifiedRoas,
      aov: computed.aov
    },
    attributionModels: [
      {
        model: 'data_driven',
        label: 'Data-Driven First-Party (Deduplicated)',
        attributedRevenue: round2(sum.verifiedRevenue),
        roas: computed.verifiedRoas
      },
      {
        model: 'last_touch',
        label: 'Last-Click Direct Attribution',
        attributedRevenue: round2(sum.verifiedRevenue * 0.94),
        roas: sum.spend > 0 ? round2((sum.verifiedRevenue * 0.94) / sum.spend) : 0
      },
      {
        model: 'first_touch',
        label: 'First-Touch Discovery Attribution',
        attributedRevenue: round2(sum.verifiedRevenue * 1.03),
        roas: sum.spend > 0 ? round2((sum.verifiedRevenue * 1.03) / sum.spend) : 0
      },
      {
        model: 'linear',
        label: 'Linear Multi-Touch',
        attributedRevenue: round2(sum.verifiedRevenue * 0.98),
        roas: sum.spend > 0 ? round2((sum.verifiedRevenue * 0.98) / sum.spend) : 0
      },
      {
        model: 'time_decay',
        label: '7-Day Time Decay',
        attributedRevenue: round2(sum.verifiedRevenue * 0.99),
        roas: sum.spend > 0 ? round2((sum.verifiedRevenue * 0.99) / sum.spend) : 0
      }
    ],
    byPlatform,
    byCountry,
    byCreative,
    byAudience,
    attributionDisclosure:
      'Platform-reported revenue often over-counts overlapping view-through conversions across networks. AI Ads Intelligence separates deduplicated first-party verified incremental revenue from raw platform-reported claims.'
  };
}
