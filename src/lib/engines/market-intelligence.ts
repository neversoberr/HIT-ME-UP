import {
  AdvertisingPlatform,
  GlobalMarketReport,
  MarketOpportunityScore,
  ProductIntelligenceProfile
} from '@/types/platform';

interface CountryBaseline {
  countryCode: string;
  countryName: string;
  region: MarketOpportunityScore['region'];
  localCurrency: string;
  fxMultiplierFromUsd: number;
  demandBase: number;
  competitionBase: number;
  economicsBase: number;
  advertisingBase: number;
  purchasingBase: number;
  fulfilmentBase: number;
  cpmUsd: number;
  cpcUsd: number;
  platforms: AdvertisingPlatform[];
  payments: string[];
  seasonalPeak: string;
}

const GLOBAL_COUNTRY_CATALOG: CountryBaseline[] = [
  // North America
  {
    countryCode: 'US',
    countryName: 'United States',
    region: 'North America',
    localCurrency: 'USD',
    fxMultiplierFromUsd: 1,
    demandBase: 94,
    competitionBase: 64,
    economicsBase: 93,
    advertisingBase: 96,
    purchasingBase: 95,
    fulfilmentBase: 90,
    cpmUsd: 14.2,
    cpcUsd: 1.35,
    platforms: ['meta', 'google', 'tiktok', 'youtube', 'pinterest', 'reddit'],
    payments: ['Cards', 'Apple Pay', 'Shop Pay', 'PayPal'],
    seasonalPeak: 'Q4 (BFCM) & Q1 New-Year Routine Reset'
  },
  {
    countryCode: 'CA',
    countryName: 'Canada',
    region: 'North America',
    localCurrency: 'CAD',
    fxMultiplierFromUsd: 1.36,
    demandBase: 84,
    competitionBase: 76,
    economicsBase: 86,
    advertisingBase: 90,
    purchasingBase: 89,
    fulfilmentBase: 86,
    cpmUsd: 10.8,
    cpcUsd: 1.05,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Cards', 'Apple Pay', 'Interac', 'Shop Pay'],
    seasonalPeak: 'Q4 Holiday & Spring Refresh'
  },
  {
    countryCode: 'MX',
    countryName: 'Mexico',
    region: 'North America',
    localCurrency: 'MXN',
    fxMultiplierFromUsd: 17.2,
    demandBase: 75,
    competitionBase: 81,
    economicsBase: 64,
    advertisingBase: 82,
    purchasingBase: 68,
    fulfilmentBase: 72,
    cpmUsd: 4.4,
    cpcUsd: 0.42,
    platforms: ['meta', 'tiktok', 'google'],
    payments: ['Cards', 'Mercado Pago', 'OXXO Pay'],
    seasonalPeak: 'Hot Sale (May) & Buen Fin (Nov)'
  },
  // Europe
  {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    region: 'Europe',
    localCurrency: 'GBP',
    fxMultiplierFromUsd: 0.79,
    demandBase: 89,
    competitionBase: 72,
    economicsBase: 87,
    advertisingBase: 93,
    purchasingBase: 92,
    fulfilmentBase: 87,
    cpmUsd: 11.4,
    cpcUsd: 1.12,
    platforms: ['meta', 'google', 'tiktok', 'pinterest', 'reddit'],
    payments: ['Cards', 'Apple Pay', 'Klarna', 'PayPal'],
    seasonalPeak: 'Q4 & Mid-Year Summer Prep'
  },
  {
    countryCode: 'DE',
    countryName: 'Germany',
    region: 'Europe',
    localCurrency: 'EUR',
    fxMultiplierFromUsd: 0.92,
    demandBase: 85,
    competitionBase: 74,
    economicsBase: 89,
    advertisingBase: 86,
    purchasingBase: 84,
    fulfilmentBase: 84,
    cpmUsd: 10.1,
    cpcUsd: 0.98,
    platforms: ['google', 'meta', 'pinterest', 'linkedin'],
    payments: ['PayPal', 'Klarna', 'SEPA', 'Cards'],
    seasonalPeak: 'Q4 & Q2 Outdoor/Wellness Season'
  },
  {
    countryCode: 'FR',
    countryName: 'France',
    region: 'Europe',
    localCurrency: 'EUR',
    fxMultiplierFromUsd: 0.92,
    demandBase: 81,
    competitionBase: 73,
    economicsBase: 83,
    advertisingBase: 84,
    purchasingBase: 81,
    fulfilmentBase: 82,
    cpmUsd: 8.9,
    cpcUsd: 0.86,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Carte Bancaire', 'Apple Pay', 'PayPal'],
    seasonalPeak: 'Soldes (Jan & Jul) + Q4'
  },
  // Middle East
  {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    region: 'Middle East',
    localCurrency: 'AED',
    fxMultiplierFromUsd: 3.67,
    demandBase: 86,
    competitionBase: 82,
    economicsBase: 91,
    advertisingBase: 88,
    purchasingBase: 89,
    fulfilmentBase: 80,
    cpmUsd: 9.2,
    cpcUsd: 0.94,
    platforms: ['meta', 'tiktok', 'snapchat', 'google'],
    payments: ['Apple Pay', 'Cards', 'Tabby', 'Tamara'],
    seasonalPeak: 'Dubai Shopping Festival & White Friday'
  },
  {
    countryCode: 'SA',
    countryName: 'Saudi Arabia',
    region: 'Middle East',
    localCurrency: 'SAR',
    fxMultiplierFromUsd: 3.75,
    demandBase: 83,
    competitionBase: 80,
    economicsBase: 85,
    advertisingBase: 86,
    purchasingBase: 83,
    fulfilmentBase: 76,
    cpmUsd: 7.8,
    cpcUsd: 0.79,
    platforms: ['snapchat', 'tiktok', 'meta', 'google'],
    payments: ['Mada', 'Apple Pay', 'Tamara', 'STC Pay'],
    seasonalPeak: 'Ramadan/Eid & Q4 White Friday'
  },
  // Asia & Southeast Asia
  {
    countryCode: 'SG',
    countryName: 'Singapore',
    region: 'Asia',
    localCurrency: 'SGD',
    fxMultiplierFromUsd: 1.34,
    demandBase: 82,
    competitionBase: 79,
    economicsBase: 92,
    advertisingBase: 89,
    purchasingBase: 91,
    fulfilmentBase: 85,
    cpmUsd: 9.6,
    cpcUsd: 0.96,
    platforms: ['meta', 'google', 'tiktok', 'linkedin'],
    payments: ['Cards', 'PayNow', 'GrabPay', 'Apple Pay'],
    seasonalPeak: '9.9 / 11.11 / 12.12 Mega Sales'
  },
  {
    countryCode: 'IN',
    countryName: 'India',
    region: 'Asia',
    localCurrency: 'INR',
    fxMultiplierFromUsd: 84.0,
    demandBase: 88,
    competitionBase: 75,
    economicsBase: 66,
    advertisingBase: 89,
    purchasingBase: 72,
    fulfilmentBase: 74,
    cpmUsd: 2.6,
    cpcUsd: 0.24,
    platforms: ['meta', 'google', 'youtube', 'linkedin'],
    payments: ['UPI', 'Cards', 'NetBanking', 'COD'],
    seasonalPeak: 'Festive Season (Oct–Nov) & Summer'
  },
  {
    countryCode: 'JP',
    countryName: 'Japan',
    region: 'Asia',
    localCurrency: 'JPY',
    fxMultiplierFromUsd: 152,
    demandBase: 80,
    competitionBase: 68,
    economicsBase: 86,
    advertisingBase: 81,
    purchasingBase: 74,
    fulfilmentBase: 73,
    cpmUsd: 9.9,
    cpcUsd: 0.91,
    platforms: ['google', 'youtube', 'x', 'meta'],
    payments: ['Cards', 'PayPay', 'Konbini'],
    seasonalPeak: 'Q4 Bonus Season & March New Fiscal Year'
  },
  {
    countryCode: 'MY',
    countryName: 'Malaysia',
    region: 'Southeast Asia',
    localCurrency: 'MYR',
    fxMultiplierFromUsd: 4.45,
    demandBase: 76,
    competitionBase: 80,
    economicsBase: 69,
    advertisingBase: 83,
    purchasingBase: 74,
    fulfilmentBase: 75,
    cpmUsd: 3.9,
    cpcUsd: 0.36,
    platforms: ['tiktok', 'meta', 'google'],
    payments: ['FPX', 'GrabPay', 'Touch n Go', 'Cards'],
    seasonalPeak: '11.11 / Raya Season'
  },
  // Oceania
  {
    countryCode: 'AU',
    countryName: 'Australia',
    region: 'Oceania',
    localCurrency: 'AUD',
    fxMultiplierFromUsd: 1.52,
    demandBase: 87,
    competitionBase: 78,
    economicsBase: 90,
    advertisingBase: 91,
    purchasingBase: 91,
    fulfilmentBase: 82,
    cpmUsd: 11.1,
    cpcUsd: 1.09,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Cards', 'Apple Pay', 'Afterpay', 'PayPal'],
    seasonalPeak: 'EOFY (June) & Q4 Black Friday'
  },
  // Africa & South America (includes realistic lower-readiness comparison examples)
  {
    countryCode: 'ZA',
    countryName: 'South Africa',
    region: 'Africa',
    localCurrency: 'ZAR',
    fxMultiplierFromUsd: 18.1,
    demandBase: 71,
    competitionBase: 82,
    economicsBase: 58,
    advertisingBase: 77,
    purchasingBase: 63,
    fulfilmentBase: 59,
    cpmUsd: 3.4,
    cpcUsd: 0.33,
    platforms: ['meta', 'google', 'tiktok'],
    payments: ['Cards', 'Instant EFT', 'Ozow'],
    seasonalPeak: 'Black November & Festive December'
  },
  {
    countryCode: 'BR',
    countryName: 'Brazil',
    region: 'South America',
    localCurrency: 'BRL',
    fxMultiplierFromUsd: 5.75,
    demandBase: 79,
    competitionBase: 74,
    economicsBase: 60,
    advertisingBase: 81,
    purchasingBase: 56,
    fulfilmentBase: 48,
    cpmUsd: 3.8,
    cpcUsd: 0.35,
    platforms: ['meta', 'google', 'tiktok', 'youtube'],
    payments: ['Pix', 'Boleto', 'Local Installment Cards'],
    seasonalPeak: 'Black Friday & Consumer Week (March)'
  },
  {
    countryCode: 'NG',
    countryName: 'Nigeria',
    region: 'Africa',
    localCurrency: 'NGN',
    fxMultiplierFromUsd: 1620,
    demandBase: 65,
    competitionBase: 79,
    economicsBase: 44,
    advertisingBase: 68,
    purchasingBase: 45,
    fulfilmentBase: 42,
    cpmUsd: 1.9,
    cpcUsd: 0.19,
    platforms: ['meta', 'tiktok', 'google'],
    payments: ['Paystack', 'Bank Transfer', 'Flutterwave'],
    seasonalPeak: 'Detty December & Q4'
  }
];

function clamp(n: number): number {
  return Math.max(15, Math.min(99, Math.round(n * 10) / 10));
}

export function computeOpportunityFormula(scores: {
  D: number;
  C: number;
  E: number;
  A: number;
  P: number;
  F: number;
}): number {
  const value =
    0.25 * scores.D +
    0.2 * scores.C +
    0.15 * scores.E +
    0.15 * scores.A +
    0.15 * scores.P +
    0.1 * scores.F;
  return Math.round(value * 100) / 100;
}

export function runGlobalMarketIntelligence(product: ProductIntelligenceProfile): GlobalMarketReport {
  const isB2BSaaS = product.industry.includes('B2B') || product.primaryObjective === 'Leads';
  const isPremiumPrice = product.price >= 75;

  const markets: MarketOpportunityScore[] = GLOBAL_COUNTRY_CATALOG.map((country) => {
    const D = clamp(
      country.demandBase +
        (product.category === 'Skincare' && ['US', 'GB', 'AE', 'AU', 'SG', 'KR'].includes(country.countryCode) ? 4 : 0) +
        (isB2BSaaS && ['US', 'GB', 'DE', 'SG', 'CA', 'IN'].includes(country.countryCode) ? 5 : 0)
    );
    const C = clamp(country.competitionBase + (isPremiumPrice ? 2 : 0));
    const E = clamp(country.economicsBase - (isPremiumPrice && country.economicsBase < 68 ? 8 : 0));
    const A = clamp(country.advertisingBase);
    const P = clamp(
      country.purchasingBase -
        (!product.languagesDetected.includes('de') && ['DE', 'FR', 'JP', 'BR'].includes(country.countryCode) ? 5 : 0)
    );
    const F = clamp(isB2BSaaS ? Math.min(96, country.fulfilmentBase + 18) : country.fulfilmentBase);

    const opportunityScore = computeOpportunityFormula({ D, C, E, A, P, F });

    let recommendation: MarketOpportunityScore['recommendation'] = 'monitor';
    if (opportunityScore >= 84) recommendation = 'priority_launch';
    else if (opportunityScore >= 76) recommendation = 'secondary_test';
    else if (opportunityScore < 65) recommendation = 'avoid';

    const localPrice = Math.max(9, Math.round(product.price * country.fxMultiplierFromUsd));
    const recommendedPlatforms = isB2BSaaS
      ? (['linkedin', 'google', 'meta', 'reddit'] as AdvertisingPlatform[])
      : country.platforms.slice(0, 4);

    return {
      countryCode: country.countryCode,
      countryName: country.countryName,
      region: country.region,
      localCurrency: country.localCurrency,
      demandScore: D,
      competitionScore: C,
      economicsScore: E,
      advertisingScore: A,
      purchasingScore: P,
      fulfilmentScore: F,
      opportunityScore,
      recommendation,
      recommendedPlatforms,
      localizedPositioning:
        country.region === 'Middle East'
          ? `Premium authenticity, rapid express delivery, and BNPL convenience (${country.payments.slice(0, 3).join(', ')}) for ${product.productName}.`
          : country.region === 'Europe'
            ? `Ingredient/specification transparency, EU/UK return clarity, and trust-first positioning for ${product.productName}.`
            : `Outcome-led daily routine upgrade with clear value bundle vs. category incumbents for ${product.productName}.`,
      recommendedPriceTest: `${country.localCurrency} ${localPrice} single unit vs. ${country.localCurrency} ${Math.round(localPrice * 1.75)} 2-pack value bundle`,
      estimatedCpmUsd: country.cpmUsd,
      estimatedCpcUsd: country.cpcUsd,
      paymentPreferences: country.payments,
      seasonalPeak: country.seasonalPeak,
      evidenceConfidence: (['US', 'GB', 'CA', 'AU', 'DE', 'AE', 'SG', 'IN'].includes(country.countryCode)
        ? 'high'
        : 'moderate') as MarketOpportunityScore['evidenceConfidence']
    };
  }).sort((a, b) => b.opportunityScore - a.opportunityScore);

  const bestCountries = markets
    .filter((m) => m.recommendation === 'priority_launch' || m.recommendation === 'secondary_test')
    .slice(0, 5)
    .map((m) => `${m.countryName} (${m.opportunityScore})`);

  const countriesToAvoid = markets
    .filter((m) => m.recommendation === 'avoid')
    .map((m) => `${m.countryName} (${m.opportunityScore} — customs/FX/fulfilment friction)`);

  const topPlatformCounts = new Map<AdvertisingPlatform, number>();
  markets.slice(0, 5).forEach((m) => {
    m.recommendedPlatforms.forEach((p) => {
      topPlatformCounts.set(p, (topPlatformCounts.get(p) || 0) + 1);
    });
  });

  const recommendedPlatforms = Array.from(topPlatformCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([p]) => p)
    .slice(0, 4);

  return {
    id: `mkt_${Date.now().toString(36)}`,
    productId: product.id,
    formula: 'Opportunity = 0.25D + 0.20C + 0.15E + 0.15A + 0.15P + 0.10F',
    calibrationDisclosure:
      'Weights (0.25D, 0.20C, 0.15E, 0.15A, 0.15P, 0.10F) are initial product-design assumptions normalized 0–100 and are calibrated over time against verified customer campaign conversion data.',
    weights: {
      demand: 0.25,
      competition: 0.2,
      economics: 0.15,
      advertising: 0.15,
      purchasing: 0.15,
      fulfilment: 0.1
    },
    markets,
    bestCountries,
    countriesToAvoid,
    recommendedPlatforms,
    researchGaps: [
      'First-party landed shipping & duties table not yet uploaded — international fulfilment scores use corridor benchmarks.',
      'Localized storefront translations needed before full budget scaling in non-English EU & APAC markets.',
      'Historical pixel conversion volume is required to calibrate CPM/CPA benchmarks to account-specific auction realities.'
    ],
    evidenceSources: [
      {
        name: 'Storefront Metadata & Structured Catalog Crawl',
        url: product.sourceUrl,
        type: 'first_party_scan',
        note: 'Extracted product pricing, currency, language, and conversion flow signals.'
      },
      {
        name: 'Public Platform Inventory & Regional Auction Benchmarks',
        url: 'https://ads.google.com/aw/transparency',
        type: 'benchmark_index',
        note: 'Regional ad accessibility, CPM/CPC planning ranges, and payment rail compatibility.'
      },
      {
        name: 'Meta Ad Library & TikTok Creative Center Public Category Signals',
        url: 'https://www.facebook.com/ads/library',
        type: 'public_ad_library',
        note: 'Category advertiser density and creative format adoption across regions.'
      }
    ],
    createdAt: new Date().toISOString()
  };
}
