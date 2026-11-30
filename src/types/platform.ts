export type AdvertisingPlatform =
  | 'meta'
  | 'google'
  | 'youtube'
  | 'tiktok'
  | 'linkedin'
  | 'pinterest'
  | 'reddit'
  | 'snapchat'
  | 'x';

export type SubscriptionTier = 'starter' | 'growth' | 'professional' | 'enterprise';

export type AutomationLevel = 1 | 2 | 3;

export type CreativeFormat =
  | 'static'
  | 'carousel'
  | 'stories'
  | 'reels'
  | 'ugc'
  | 'explainer'
  | 'testimonial'
  | 'banner'
  | 'search'
  | 'shopping';

export interface ProductIntelligenceProfile {
  id: string;
  organizationId: string;
  sourceUrl: string;
  brandName: string;
  productName: string;
  industry: string;
  category: string;
  ecommercePlatform: 'shopify' | 'woocommerce' | 'custom';
  price: number;
  currency: string;
  discountOffer: string | null;
  customerProfile: string;
  keyBenefit: string;
  mainFeature: string;
  purchaseModel: string;
  primaryObjective: 'Sales' | 'Leads' | 'Website traffic' | 'App installs' | 'Brand awareness' | 'Engagement' | 'Customer retention';
  aiPositioning: string;
  features: string[];
  benefits: string[];
  offers: string[];
  trustSignals: string[];
  images: string[];
  shippingInfo: {
    regions: string[];
    freeShippingThreshold?: string;
    estimatedDelivery: string;
  };
  reviewsSummary: {
    rating: number | null;
    reviewCount: number | null;
    topPraises: string[];
    commonObjections: string[];
  };
  conversionAudit: {
    ctasDetected: string[];
    checkoutFriction: 'low' | 'moderate' | 'high';
    formsDetected: number;
    structuredFeedDetected: boolean;
    sitemapDetected: boolean;
  };
  languagesDetected: string[];
  currenciesDetected: string[];
  landingPageWeaknesses: string[];
  pagesDiscovered: {
    url: string;
    type: 'homepage' | 'category' | 'product' | 'checkout' | 'landing';
    title: string;
  }[];
  liveSourceSummary?: string;
  estimatedGrossMarginPct?: number;
  breakEvenRoas?: number;
  targetCpaUsd?: number;
  scanMode: 'live_html_ai' | 'live_html_deterministic' | 'blueprint_url_profile';
  scannedAt: string;
}

export interface MarketOpportunityScore {
  countryCode: string;
  countryName: string;
  region:
    | 'North America'
    | 'Europe'
    | 'Middle East'
    | 'Asia'
    | 'Southeast Asia'
    | 'Oceania'
    | 'Africa'
    | 'South America';
  localCurrency: string;
  demandScore: number; // D (0.25)
  competitionScore: number; // C (0.20)
  economicsScore: number; // E (0.15)
  advertisingScore: number; // A (0.15)
  purchasingScore: number; // P (0.15)
  fulfilmentScore: number; // F (0.10)
  opportunityScore: number; // 0.25D + 0.20C + 0.15E + 0.15A + 0.15P + 0.10F
  recommendation: 'priority_launch' | 'secondary_test' | 'monitor' | 'avoid';
  recommendedPlatforms: AdvertisingPlatform[];
  localizedPositioning: string;
  recommendedPriceTest: string;
  estimatedCpmUsd: number;
  estimatedCpcUsd: number;
  paymentPreferences: string[];
  seasonalPeak: string;
  regulatoryNote?: string;
  targetCpaUsd?: number;
  evidenceConfidence: 'high' | 'moderate' | 'exploratory';
}

export interface GlobalMarketReport {
  id: string;
  productId: string;
  formula: string;
  calibrationDisclosure: string;
  weights: {
    demand: number;
    competition: number;
    economics: number;
    advertising: number;
    purchasing: number;
    fulfilment: number;
  };
  markets: MarketOpportunityScore[];
  bestCountries: string[];
  countriesToAvoid: string[];
  recommendedPlatforms: AdvertisingPlatform[];
  researchGaps: string[];
  evidenceSources: {
    name: string;
    url: string;
    type: string;
    note: string;
  }[];
  createdAt: string;
}

export interface CompetitorAdExample {
  id: string;
  network: AdvertisingPlatform;
  librarySource: string;
  libraryUrl?: string;
  headline: string;
  primaryText: string;
  offerAngle: string;
  visualStyle: string;
  objectionAddressed: string;
  landingPageStructure: string;
  spendDisclosure: string;
}

export interface CompetitorProfile {
  id: string;
  brand: string;
  website: string;
  type: 'direct' | 'indirect' | 'alternative';
  countries: string[];
  competingProduct: string;
  price: number;
  currency: string;
  positioning: string;
  targetAudience: string;
  emphasizedFeatures: string[];
  promotedOffers: string[];
  landingPageJourney: string;
  customerFeedbackSummary: string;
  differentiationOpportunity: string;
  adExamples: CompetitorAdExample[];
}

export interface CompetitorIntelligenceReport {
  productId: string;
  competitors: CompetitorProfile[];
  creativePatternsWorthTesting: string[];
  opportunityRecommendations: string[];
  strictTransparencyNote: string;
}

export interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  creativeOpportunity: 'education' | 'ingredients' | 'offers' | 'retention' | 'problem_solving' | 'comparison';
  countriesAvailable: string[];
  ageRange: string;
  interests: string[];
  behaviours: string[];
  intentKeywords: string[];
  painPoints: string[];
  objections: string[];
  motivations: string[];
  preferredLanguages: string[];
  devices: ('mobile' | 'desktop')[];
  recommendedAngles: string[];
  exclusions: string[];
  policyConsiderations: string;
  evidenceConfidence: 'high' | 'moderate';
  platformTargeting: Record<
    AdvertisingPlatform,
    {
      compatible: boolean;
      criteriaSummary: string;
      targetingPayload: Record<string, unknown>;
    }
  >;
}

export interface AdvertisingStrategyPlan {
  id: string;
  productId: string;
  positioningStatement: string;
  primaryObjective: string;
  secondaryObjectives: string[];
  campaignStructureSummary: {
    funnelStage: string;
    adGroupStructure: string;
    audienceStrategy: string;
    creativeStrategy: string;
    conversionEvent: string;
  }[];
  messagingFramework: {
    problem: string;
    productSolution: string;
    mainBenefit: string;
    evidence: string;
    differentiation: string;
    offer: string;
    callToAction: string;
  };
  testingStrategy: {
    element: 'Headlines' | 'Images' | 'Videos' | 'Offers' | 'Audiences' | 'Landing pages' | 'Placements';
    hypothesis: string;
    successMetric: string;
    minimumSampleRule: string;
  }[];
  angles: {
    angleName:
      | 'Problem–solution'
      | 'Product demonstration'
      | 'Social proof'
      | 'Product education'
      | 'Comparison'
      | 'Offer-led'
      | 'Lifestyle'
      | 'Expert-led';
    message: string;
    hookExample: string;
    proofRequired: string;
  }[];
  recommendedDailyBudgetUsd: number;
  recommendedMarketCount: number;
  marketCountRationale: string;
}

export interface CreativeQualityReport {
  passed: boolean;
  regulatedCategory: string | null;
  checks: {
    correctProduct: boolean;
    correctLogo: boolean;
    accuratePrice: boolean;
    correctOffer: boolean;
    legibleText: boolean;
    correctDimensions: boolean;
    noUnsupportedClaims: boolean;
    noMisleadingBeforeAfter: boolean;
    correctLandingPage: boolean;
    platformRequirementsMet: boolean;
  };
  warnings: string[];
}

export interface CreativeAsset {
  id: string;
  creativeCode: string; // Connects asset to eventual ad performance
  productId: string;
  format: CreativeFormat;
  angle: string;
  conceptName: string;
  targetSegmentName: string;
  hook: string;
  headline: string;
  primaryText: string;
  callToAction: string;
  visualBrief: string;
  svgPreviewDataUri: string;
  dimensions: string;
  countryCode: string;
  languageCode: string;
  videoScript?: {
    durationSeconds: number;
    scenes: { timestamp: string; visual: string; voiceover: string; onScreenText: string }[];
  };
  variations: {
    id: string;
    label: string;
    hook: string;
    headline: string;
    callToAction: string;
    countryCode: string;
    languageCode: string;
  }[];
  qualityReport: CreativeQualityReport;
  status: 'approved' | 'review' | 'draft';
  createdAt: string;
}

export interface PlatformHierarchyMapping {
  platform: AdvertisingPlatform;
  displayName: string;
  topLevelObject: string;
  midLevelObject: string;
  leafObject: string;
  researchSource: string;
  campaignApi: string;
  reportingApi: string;
}

export interface CrossPlatformAllocation {
  platform: AdvertisingPlatform;
  percent: number;
  dailyBudgetUsd: number;
  rationale: string;
}

export interface UniversalCampaign {
  id: string;
  campaignGroupId: string;
  organizationId: string;
  productId: string;
  name: string;
  platform: AdvertisingPlatform;
  hierarchy: {
    topLevelName: string;
    midLevelName: string;
    leafName: string;
    objectLabels: [string, string, string];
  };
  objective: string;
  country: string;
  language: string;
  dailyBudget: number;
  currency: string;
  bidStrategy: string;
  audienceSegmentName: string;
  placement: string;
  creativeCodes: string[];
  landingPage: string;
  conversionEvent: string;
  startDate: string;
  endDate: string | null;
  spendingCap: number;
  status: 'draft' | 'validated' | 'active' | 'paused' | 'emergency_paused';
  externalCampaignId?: string;
  createdAt: string;
}

export interface ConnectedAdAccount {
  id: string;
  platform: AdvertisingPlatform;
  displayName: string;
  status: 'not_connected' | 'pending' | 'connected' | 'error';
  externalAccountId: string | null;
  accountName: string | null;
  permissionsVerified: boolean;
  oauthConfiguredInEnv: boolean;
  lastSyncedAt: string | null;
}

export interface AgentStepTrace {
  agentNumber: string;
  agentName:
    | 'Product Research Agent'
    | 'Global Research Agent'
    | 'Competitor Agent'
    | 'Audience Agent'
    | 'Strategy Agent'
    | 'Creative Agent'
    | 'Campaign Agent'
    | 'Performance Agent'
    | 'Optimization Agent'
    | 'Compliance Agent';
  status: 'completed' | 'warning' | 'blocked';
  summary: string;
  evidenceVerified: boolean;
  outputHighlights: string[];
  durationMs: number;
}

export interface AutomationConfig {
  organizationId: string;
  automationLevel: AutomationLevel;
  dailySpendingLimit: number;
  monthlySpendingLimit: number;
  maxBudgetIncreasePct: number;
  maxCpaLimit: number;
  emergencyStopActive: boolean;
  permissions: {
    researchMarketsAutomatically: boolean;
    generateCreativeVariations: boolean;
    synchronizePerformanceMetrics: boolean;
    pauseCampaignsUnderSafetyRules: boolean;
    increaseBudgetsAutomatically: boolean;
    enterNewMarketsAutomatically: boolean;
  };
}

export interface OptimizationDecision {
  id: string;
  campaignId: string;
  campaignName: string;
  platform: AdvertisingPlatform;
  conditionTriggered: string;
  metricSnapshot: {
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
    cpa: number;
    cvr: number;
    roas: number;
    aov: number;
    trackingHealthy: boolean;
  };
  proposedAction: string;
  executionStatus: 'executed' | 'recommended_awaiting_approval' | 'blocked_by_safety_cap' | 'paused_emergency';
  explanation: string;
  timestamp: string;
}

export interface AnalyticsOverview {
  totals: {
    spend: number;
    platformReportedRevenue: number;
    verifiedIncrementalRevenue: number;
    impressions: number;
    clicks: number;
    purchases: number;
    leads: number;
    ctr: number; // Clicks / Impressions * 100
    cpc: number; // Spend / Clicks
    cpm: number; // Spend / Impressions * 1000
    cpa: number; // Spend / Conversions
    cpl: number; // Spend / Leads
    cvr: number; // Conversions / Clicks * 100
    roas: number; // Revenue / Spend
    verifiedRoas: number;
    aov: number; // Revenue / Orders
  };
  attributionModels: {
    model: 'last_touch' | 'first_touch' | 'linear' | 'time_decay' | 'data_driven';
    label: string;
    attributedRevenue: number;
    roas: number;
  }[];
  byPlatform: {
    platform: AdvertisingPlatform;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    platformRevenue: number;
    verifiedRevenue: number;
    cpa: number;
    roas: number;
  }[];
  byCountry: {
    countryCode: string;
    countryName: string;
    spend: number;
    conversions: number;
    revenue: number;
    roas: number;
    cpa: number;
  }[];
  byCreative: {
    creativeCode: string;
    conceptName: string;
    format: CreativeFormat;
    angle: string;
    spend: number;
    ctr: number;
    cvr: number;
    cpa: number;
    roas: number;
    fatigueScore: number;
  }[];
  byAudience: {
    audienceName: string;
    spend: number;
    conversions: number;
    cpa: number;
    roas: number;
  }[];
  attributionDisclosure: string;
}

export interface FullIntelligenceWorkspaceReport {
  jobId: string;
  product: ProductIntelligenceProfile;
  marketReport: GlobalMarketReport;
  competitorReport: CompetitorIntelligenceReport;
  audienceSegments: AudienceSegment[];
  strategy: AdvertisingStrategyPlan;
  creatives: CreativeAsset[];
  agentTraces: AgentStepTrace[];
  createdAt: string;
}
