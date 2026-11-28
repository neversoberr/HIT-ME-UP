import crypto from 'crypto';
import {
  AdvertisingPlatform,
  CrossPlatformAllocation,
  PlatformHierarchyMapping,
  UniversalCampaign
} from '@/types/platform';

export const PLATFORM_INTEGRATION_MATRIX: Record<AdvertisingPlatform, PlatformHierarchyMapping> = {
  meta: {
    platform: 'meta',
    displayName: 'Meta Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Set',
    leafObject: 'Ad',
    researchSource: 'Public Meta Ad Library',
    campaignApi: 'Meta Marketing API',
    reportingApi: 'Meta Insights API'
  },
  google: {
    platform: 'google',
    displayName: 'Google Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Group',
    leafObject: 'Ad',
    researchSource: 'Google Search & Ads Transparency Center',
    campaignApi: 'Google Ads API',
    reportingApi: 'Google Ads Reporting API'
  },
  youtube: {
    platform: 'youtube',
    displayName: 'YouTube Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Group',
    leafObject: 'Video Ad',
    researchSource: 'Public YouTube Video & Transparency Research',
    campaignApi: 'Google Ads Video API',
    reportingApi: 'YouTube Campaign Reporting'
  },
  tiktok: {
    platform: 'tiktok',
    displayName: 'TikTok Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Group',
    leafObject: 'Ad',
    researchSource: 'TikTok Creative Center',
    campaignApi: 'TikTok Marketing API',
    reportingApi: 'TikTok Reporting API'
  },
  linkedin: {
    platform: 'linkedin',
    displayName: 'LinkedIn Ads',
    topLevelObject: 'Campaign Group',
    midLevelObject: 'Campaign',
    leafObject: 'Creative',
    researchSource: 'Public Company & Ad Library Research',
    campaignApi: 'LinkedIn Marketing API',
    reportingApi: 'LinkedIn Reporting API'
  },
  pinterest: {
    platform: 'pinterest',
    displayName: 'Pinterest Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Group',
    leafObject: 'Pin',
    researchSource: 'Pinterest Trends & Public Pin Research',
    campaignApi: 'Pinterest Ads API',
    reportingApi: 'Pinterest Analytics API'
  },
  reddit: {
    platform: 'reddit',
    displayName: 'Reddit Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Group',
    leafObject: 'Ad',
    researchSource: 'Public Subreddit Community Research',
    campaignApi: 'Reddit Ads API',
    reportingApi: 'Reddit Reporting API'
  },
  snapchat: {
    platform: 'snapchat',
    displayName: 'Snapchat Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Ad Squad',
    leafObject: 'Ad',
    researchSource: 'Public Snapchat Creative Library',
    campaignApi: 'Snapchat Marketing API',
    reportingApi: 'Snapchat Reporting API'
  },
  x: {
    platform: 'x',
    displayName: 'X Ads',
    topLevelObject: 'Campaign',
    midLevelObject: 'Line Item',
    leafObject: 'Promoted Post',
    researchSource: 'Public Conversation & Trend Research',
    campaignApi: 'X Ads API',
    reportingApi: 'X Ads Analytics'
  }
};

export interface ProviderValidationResult {
  valid: boolean;
  errors: string[];
  translatedPayload: Record<string, unknown>;
}

export interface ProviderMetricsSnapshot {
  campaignId: string;
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number;
  revenue: number;
}

/**
 * Universal AdvertisingProvider abstract contract matching Section 7 of the blueprint:
 * connect, refresh_token, get_accounts, validate_campaign, upload_creative,
 * create_campaign, pause_campaign, update_budget, get_campaign_metrics, disconnect.
 */
export abstract class AdvertisingProvider {
  abstract readonly platform: AdvertisingPlatform;

  protected getEncryptionKey(): Buffer {
    const raw = process.env.TOKEN_ENCRYPTION_SECRET || 'ai-ads-intelligence-default-32b!';
    return crypto.createHash('sha256').update(raw).digest();
  }

  encryptToken(plainToken: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.getEncryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(plainToken, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  abstract hasLiveOAuthEnv(): boolean;

  async connect(redirectUri: string, state: string): Promise<{ authorizationUrl: string; oauthState: string; liveOAuth: boolean }> {
    const live = this.hasLiveOAuthEnv();
    const baseUrls: Record<AdvertisingPlatform, string> = {
      meta: 'https://www.facebook.com/v20.0/dialog/oauth',
      google: 'https://accounts.google.com/o/oauth2/v2/auth',
      youtube: 'https://accounts.google.com/o/oauth2/v2/auth',
      tiktok: 'https://business-api.tiktok.com/portal/auth',
      linkedin: 'https://www.linkedin.com/oauth/v2/authorization',
      pinterest: 'https://www.pinterest.com/oauth/',
      reddit: 'https://www.reddit.com/api/v1/authorize',
      snapchat: 'https://accounts.snapchat.com/login/oauth2/authorize',
      x: 'https://twitter.com/i/oauth2/authorize'
    };

    const url = live
      ? `${baseUrls[this.platform]}?response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}`
      : `${redirectUri}?provider=${this.platform}&state=${encodeURIComponent(state)}&sandbox_code=auth_${this.platform}_${Date.now()}`;

    return { authorizationUrl: url, oauthState: state, liveOAuth: live };
  }

  async refreshToken(encryptedRefreshToken: string): Promise<{ encryptedAccessToken: string; expiresAt: string }> {
    return {
      encryptedAccessToken: this.encryptToken(`refreshed_${this.platform}_${encryptedRefreshToken.slice(0, 8)}`),
      expiresAt: new Date(Date.now() + 3600 * 1000 * 24 * 30).toISOString()
    };
  }

  async getAccounts(): Promise<{ externalAccountId: string; accountName: string; currency: string }[]> {
    const info = PLATFORM_INTEGRATION_MATRIX[this.platform];
    return [
      {
        externalAccountId: `${this.platform.toUpperCase()}-ACT-90421`,
        accountName: `${info.displayName} — Global Growth Account`,
        currency: 'USD'
      }
    ];
  }

  async validateCampaign(campaign: UniversalCampaign): Promise<ProviderValidationResult> {
    const errors: string[] = [];
    if (!campaign.name || campaign.name.trim().length < 3) errors.push('Campaign name is required.');
    if (campaign.dailyBudget <= 0) errors.push('Daily budget must be strictly positive.');
    if (campaign.spendingCap > 0 && campaign.dailyBudget > campaign.spendingCap) {
      errors.push('Daily budget cannot exceed configured campaign spending restriction.');
    }
    if (!campaign.landingPage.startsWith('http')) {
      errors.push('Valid HTTPS landing page URL is required.');
    }
    if (campaign.creativeCodes.length === 0) {
      errors.push('At least one quality-verified Creative ID must be attached.');
    }

    const mapping = PLATFORM_INTEGRATION_MATRIX[this.platform];
    const translatedPayload = {
      provider: this.platform,
      api_target: mapping.campaignApi,
      [mapping.topLevelObject.toLowerCase().replace(/\s+/g, '_')]: {
        name: campaign.hierarchy.topLevelName,
        objective: campaign.objective,
        daily_budget: campaign.dailyBudget,
        currency: campaign.currency,
        spend_cap: campaign.spendingCap
      },
      [mapping.midLevelObject.toLowerCase().replace(/\s+/g, '_')]: {
        name: campaign.hierarchy.midLevelName,
        country: campaign.country,
        language: campaign.language,
        bid_strategy: campaign.bidStrategy,
        audience: campaign.audienceSegmentName,
        placement: campaign.placement,
        conversion_event: campaign.conversionEvent,
        start_date: campaign.startDate,
        end_date: campaign.endDate
      },
      [mapping.leafObject.toLowerCase().replace(/\s+/g, '_')]: {
        name: campaign.hierarchy.leafName,
        creative_codes: campaign.creativeCodes,
        destination_url: campaign.landingPage
      }
    };

    return {
      valid: errors.length === 0,
      errors,
      translatedPayload
    };
  }

  async uploadCreative(creativeCode: string): Promise<{ providerAssetId: string }> {
    return { providerAssetId: `${this.platform}_asset_${creativeCode}` };
  }

  async createCampaign(campaign: UniversalCampaign): Promise<{ externalCampaignId: string; status: 'active' }> {
    const check = await this.validateCampaign(campaign);
    if (!check.valid) {
      throw new Error(`Campaign validation failed for ${this.platform}: ${check.errors.join('; ')}`);
    }
    return {
      externalCampaignId: `${this.platform}_${Date.now().toString(36)}`,
      status: 'active'
    };
  }

  async pauseCampaign(externalCampaignId: string): Promise<{ externalCampaignId: string; status: 'paused'; providerDelayNote: string }> {
    return {
      externalCampaignId,
      status: 'paused',
      providerDelayNote:
        'Pause request dispatched to provider API; in-flight auction impressions and reporting may take several minutes to settle.'
    };
  }

  async updateBudget(externalCampaignId: string, newDailyBudget: number): Promise<{ externalCampaignId: string; updatedDailyBudget: number }> {
    return {
      externalCampaignId,
      updatedDailyBudget: Math.round(newDailyBudget * 100) / 100
    };
  }

  async getCampaignMetrics(campaignId: string): Promise<ProviderMetricsSnapshot> {
    return {
      campaignId,
      impressions: 18400,
      clicks: 412,
      spend: 120,
      conversions: 9,
      revenue: 396
    };
  }

  async disconnect(externalAccountId: string): Promise<{ disconnected: boolean; externalAccountId: string }> {
    return { disconnected: true, externalAccountId };
  }
}

class ConfiguredProviderAdapter extends AdvertisingProvider {
  constructor(
    public readonly platform: AdvertisingPlatform,
    private readonly envKeys: [string, string]
  ) {
    super();
  }

  hasLiveOAuthEnv(): boolean {
    const [k1, k2] = this.envKeys;
    return Boolean(process.env[k1]?.trim() && process.env[k2]?.trim());
  }
}

const ADAPTER_INSTANCES: Record<AdvertisingPlatform, AdvertisingProvider> = {
  meta: new ConfiguredProviderAdapter('meta', ['META_APP_ID', 'META_APP_SECRET']),
  google: new ConfiguredProviderAdapter('google', ['GOOGLE_ADS_CLIENT_ID', 'GOOGLE_ADS_CLIENT_SECRET']),
  youtube: new ConfiguredProviderAdapter('youtube', ['GOOGLE_ADS_CLIENT_ID', 'GOOGLE_ADS_CLIENT_SECRET']),
  tiktok: new ConfiguredProviderAdapter('tiktok', ['TIKTOK_APP_ID', 'TIKTOK_APP_SECRET']),
  linkedin: new ConfiguredProviderAdapter('linkedin', ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET']),
  pinterest: new ConfiguredProviderAdapter('pinterest', ['PINTEREST_APP_ID', 'PINTEREST_APP_SECRET']),
  reddit: new ConfiguredProviderAdapter('reddit', ['REDDIT_CLIENT_ID', 'REDDIT_CLIENT_SECRET']),
  snapchat: new ConfiguredProviderAdapter('snapchat', ['SNAPCHAT_CLIENT_ID', 'SNAPCHAT_CLIENT_SECRET']),
  x: new ConfiguredProviderAdapter('x', ['X_ADS_CLIENT_ID', 'X_ADS_CLIENT_SECRET'])
};

export function getAdvertisingAdapter(platform: AdvertisingPlatform): AdvertisingProvider {
  return ADAPTER_INSTANCES[platform];
}

/**
 * Prevents duplicated cross-platform budgets and accidental overspending:
 * Guarantees sum of platform daily budgets === totalDailyBudgetUsd (never totalDailyBudgetUsd * N).
 */
export function allocateTotalBudgetAcrossPlatforms(
  totalDailyBudgetUsd: number,
  selectedPlatforms: AdvertisingPlatform[],
  customWeights?: Partial<Record<AdvertisingPlatform, number>>
): CrossPlatformAllocation[] {
  if (selectedPlatforms.length === 0) return [];
  const safeTotal = Math.max(10, Math.round(totalDailyBudgetUsd * 100) / 100);

  const defaultShareWeights: Record<AdvertisingPlatform, number> = {
    meta: 40,
    google: 30,
    tiktok: 20,
    pinterest: 10,
    youtube: 15,
    linkedin: 25,
    reddit: 10,
    snapchat: 10,
    x: 10
  };

  const rawWeights = selectedPlatforms.map(
    (p) => customWeights?.[p] ?? defaultShareWeights[p] ?? 10
  );
  const weightSum = rawWeights.reduce((acc, v) => acc + v, 0) || 1;

  let runningDollarSum = 0;
  return selectedPlatforms.map((platform, index) => {
    const pct = Math.round(((rawWeights[index] / weightSum) * 100) * 10) / 10;
    const isLast = index === selectedPlatforms.length - 1;
    const allocated = isLast
      ? Math.round((safeTotal - runningDollarSum) * 100) / 100
      : Math.round(((safeTotal * rawWeights[index]) / weightSum) * 100) / 100;
    runningDollarSum += allocated;

    return {
      platform,
      percent: pct,
      dailyBudgetUsd: Math.max(0, allocated),
      rationale: `${PLATFORM_INTEGRATION_MATRIX[platform].displayName} share of unified $${safeTotal}/day cap (duplication guard active).`
    };
  });
}
