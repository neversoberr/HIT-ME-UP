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
  vatDutyNote: string;
}

const GLOBAL_COUNTRY_CATALOG: CountryBaseline[] = [
  {
    countryCode: 'US',
    countryName: 'United States',
    region: 'North America',
    localCurrency: 'USD',
    fxMultiplierFromUsd: 1,
    demandBase: 95,
    competitionBase: 64,
    economicsBase: 94,
    advertisingBase: 96,
    purchasingBase: 96,
    fulfilmentBase: 92,
    cpmUsd: 14.2,
    cpcUsd: 1.35,
    platforms: ['meta', 'google', 'tiktok', 'youtube', 'pinterest', 'reddit'],
    payments: ['Credit/Debit Cards', 'Apple Pay', 'Shop Pay', 'PayPal', 'Affirm'],
    seasonalPeak: 'Q4 (BFCM Nov–Dec) & Q1 New-Year Reset',
    vatDutyNote: 'State sales tax at checkout; Section 321 / domestic 3PL recommended for <3 day SLA'
  },
  {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    region: 'Europe',
    localCurrency: 'GBP',
    fxMultiplierFromUsd: 0.79,
    demandBase: 90,
    competitionBase: 73,
    economicsBase: 88,
    advertisingBase: 93,
    purchasingBase: 92,
    fulfilmentBase: 88,
    cpmUsd: 11.4,
    cpcUsd: 1.12,
    platforms: ['meta', 'google', 'tiktok', 'pinterest', 'reddit'],
    payments: ['Cards', 'Apple Pay', 'Klarna Pay-in-3', 'PayPal'],
    seasonalPeak: 'Q4 Black Friday/Boxing Day & May Bank Holidays',
    vatDutyNote: '20% UK VAT inclusive pricing expected on PDP; UK SCPN notification required for cosmetics'
  },
  {
    countryCode: 'CA',
    countryName: 'Canada',
    region: 'North America',
    localCurrency: 'CAD',
    fxMultiplierFromUsd: 1.36,
    demandBase: 85,
    competitionBase: 77,
    economicsBase: 87,
    advertisingBase: 90,
    purchasingBase: 89,
    fulfilmentBase: 86,
    cpmUsd: 10.8,
    cpcUsd: 1.05,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Cards', 'Apple Pay', 'Interac', 'Shop Pay', 'Afterpay'],
    seasonalPeak: 'Q4 BFCM/Boxing Week & Spring Refresh',
    vatDutyNote: 'GST/HST province-based; DDP shipping avoids surprise courier brokerage fees at door'
  },
  {
    countryCode: 'AU',
    countryName: 'Australia',
    region: 'Oceania',
    localCurrency: 'AUD',
    fxMultiplierFromUsd: 1.52,
    demandBase: 87,
    competitionBase: 79,
    economicsBase: 90,
    advertisingBase: 91,
    purchasingBase: 91,
    fulfilmentBase: 83,
    cpmUsd: 11.1,
    cpcUsd: 1.09,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Cards', 'Apple Pay', 'Afterpay', 'PayPal'],
    seasonalPeak: 'EOFY (June), Click Frenzy & Q4 Summer Prep',
    vatDutyNote: '10% GST on low-value imports (<AUD 1,000); counter-seasonal Southern Hemisphere calendar'
  },
  {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    region: 'Middle East',
    localCurrency: 'AED',
    fxMultiplierFromUsd: 3.67,
    demandBase: 86,
    competitionBase: 83,
    economicsBase: 92,
    advertisingBase: 89,
    purchasingBase: 90,
    fulfilmentBase: 81,
    cpmUsd: 9.2,
    cpcUsd: 0.94,
    platforms: ['meta', 'tiktok', 'snapchat', 'google'],
    payments: ['Apple Pay', 'Cards', 'Tabby (Split in 4)', 'Tamara'],
    seasonalPeak: 'Dubai Shopping Festival (Jan), Ramadan/Eid & White Friday (Nov)',
    vatDutyNote: '5% VAT; high AOV luxury/clinical appetite; Dubai Municipality Montaji registration for personal care'
  },
  {
    countryCode: 'SG',
    countryName: 'Singapore',
    region: 'Asia',
    localCurrency: 'SGD',
    fxMultiplierFromUsd: 1.34,
    demandBase: 83,
    competitionBase: 80,
    economicsBase: 92,
    advertisingBase: 89,
    purchasingBase: 92,
    fulfilmentBase: 86,
    cpmUsd: 9.6,
    cpcUsd: 0.96,
    platforms: ['meta', 'google', 'tiktok', 'linkedin'],
    payments: ['Cards', 'PayNow QR', 'GrabPay', 'Apple Pay'],
    seasonalPeak: '9.9 / 11.11 / 12.12 Regional Mega Sales',
    vatDutyNote: '9% GST on imported low-value goods & digital services; English-first high-trust hub'
  },
  {
    countryCode: 'DE',
    countryName: 'Germany',
    region: 'Europe',
    localCurrency: 'EUR',
    fxMultiplierFromUsd: 0.92,
    demandBase: 86,
    competitionBase: 74,
    economicsBase: 89,
    advertisingBase: 86,
    purchasingBase: 85,
    fulfilmentBase: 85,
    cpmUsd: 10.1,
    cpcUsd: 0.98,
    platforms: ['google', 'meta', 'pinterest', 'linkedin'],
    payments: ['PayPal', 'Klarna Rechnung (Pay Later)', 'SEPA', 'Apple Pay'],
    seasonalPeak: 'Q4 Cyber Week & Q2 Spring Season',
    vatDutyNote: '19% EU MwSt inclusive; strict Impressum, GDPR cookie consent & EU CPNP product compliance'
  },
  {
    countryCode: 'SA',
    countryName: 'Saudi Arabia',
    region: 'Middle East',
    localCurrency: 'SAR',
    fxMultiplierFromUsd: 3.75,
    demandBase: 84,
    competitionBase: 81,
    economicsBase: 86,
    advertisingBase: 86,
    purchasingBase: 84,
    fulfilmentBase: 76,
    cpmUsd: 7.8,
    cpcUsd: 0.79,
    platforms: ['snapchat', 'tiktok', 'meta', 'google'],
    payments: ['Mada Debit', 'Apple Pay', 'Tamara', 'STC Pay'],
    seasonalPeak: 'Ramadan/Eid Peak, Saudi National Day (Sep) & White Friday',
    vatDutyNote: '15% VAT; Arabic PDP localization + Mada/Tamara support lifts checkout CVR by >30%; SFDA rules apply'
  },
  {
    countryCode: 'FR',
    countryName: 'France',
    region: 'Europe',
    localCurrency: 'EUR',
    fxMultiplierFromUsd: 0.92,
    demandBase: 82,
    competitionBase: 73,
    economicsBase: 84,
    advertisingBase: 84,
    purchasingBase: 81,
    fulfilmentBase: 83,
    cpmUsd: 8.9,
    cpcUsd: 0.86,
    platforms: ['meta', 'google', 'tiktok', 'pinterest'],
    payments: ['Carte Bancaire (CB)', 'Apple Pay', 'PayPal', 'Alma 3x'],
    seasonalPeak: 'Winter/Summer Soldes (Jan & Jul) + Q4',
    vatDutyNote: '20% TVA inclusive; French-language ad copy & PDP mandatory under Loi Toubon / DGCCRF norms'
  },
  {
    countryCode: 'IN',
    countryName: 'India',
    region: 'Asia',
    localCurrency: 'INR',
    fxMultiplierFromUsd: 84.0,
    demandBase: 89,
    competitionBase: 75,
    economicsBase: 68,
    advertisingBase: 90,
    purchasingBase: 74,
    fulfilmentBase: 75,
    cpmUsd: 2.6,
    cpcUsd: 0.24,
    platforms: ['meta', 'google', 'youtube', 'linkedin'],
    payments: ['UPI (GPay / PhonePe)', 'Cards', 'NetBanking', 'Verified COD'],
    seasonalPeak: 'Festive Diwali Season (Oct–Nov) & Republic/Independence Sales',
    vatDutyNote: '18% GST standard; ultra-efficient CPMs; high cross-border customs duty on physical D2C unless localized'
  },
  {
    countryCode: 'JP',
    countryName: 'Japan',
    region: 'Asia',
    localCurrency: 'JPY',
    fxMultiplierFromUsd: 152,
    demandBase: 81,
    competitionBase: 69,
    economicsBase: 86,
    advertisingBase: 82,
    purchasingBase: 76,
    fulfilmentBase: 74,
    cpmUsd: 9.9,
    cpcUsd: 0.91,
    platforms: ['google', 'youtube', 'x', 'meta'],
    payments: ['Credit Cards', 'PayPay', 'Konbini', 'Amazon Pay JP'],
    seasonalPeak: 'Summer/Winter Bonus Months (Jun/Dec) & March New Life Season',
    vatDutyNote: '10% JCT; Pharmaceutical & Medical Device Act (PMDA) strictly governs skincare/supplement claims'
  },
  {
    countryCode: 'MY',
    countryName: 'Malaysia',
    region: 'Southeast Asia',
    localCurrency: 'MYR',
    fxMultiplierFromUsd: 4.45,
    demandBase: 77,
    competitionBase: 81,
    economicsBase: 70,
    advertisingBase: 83,
    purchasingBase: 75,
    fulfilmentBase: 76,
    cpmUsd: 3.9,
    cpcUsd: 0.36,
    platforms: ['tiktok', 'meta', 'google'],
    payments: ['FPX Online Banking', 'Touch n Go eWallet', 'GrabPay', 'Cards'],
    seasonalPeak: 'Raya Season & 11.11 / 12.12 Double-Day Sales',
    vatDutyNote: '10% LVG sales tax on imported goods <MYR 500; strong English + Malay social commerce conversion'
  },
  {
    countryCode: 'MX',
    countryName: 'Mexico',
    region: 'North America',
    localCurrency: 'MXN',
    fxMultiplierFromUsd: 17.2,
    demandBase: 76,
    competitionBase: 81,
    economicsBase: 65,
    advertisingBase: 82,
    purchasingBase: 69,
    fulfilmentBase: 72,
    cpmUsd: 4.4,
    cpcUsd: 0.42,
    platforms: ['meta', 'tiktok', 'google'],
    payments: ['Cards (Meses Sin Intereses)', 'Mercado Pago', 'OXXO Pay'],
    seasonalPeak: 'Hot Sale (May) & El Buen Fin (Nov)',
    vatDutyNote: '16% IVA; RFC/CURP tax ID required by couriers on cross-border parcels >$50 USD'
  },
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
    payments: ['Cards', 'Instant EFT (Ozow / PayFast)', 'PayJustNow'],
    seasonalPeak: 'Black November & Payday End-of-Month Cycles',
    vatDutyNote: '15% VAT + steep customs duties on apparel/cosmetics (up to 40–45%) unless fulfilled locally'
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
    purchasingBase: 57,
    fulfilmentBase: 48,
    cpmUsd: 3.8,
    cpcUsd: 0.35,
    platforms: ['meta', 'google', 'tiktok', 'youtube'],
    payments: ['Pix Instant Payment', 'Local Installment Cards (Parcelado)', 'Boleto'],
    seasonalPeak: 'Consumer Week (Mar) & Black Friday (Nov)',
    vatDutyNote: 'Remessa Conforme import tax + ICMS (~44%+ combined landed tax on cross-border physical shipments)'
  },
  {
    countryCode: 'NG',
    countryName: 'Nigeria',
    region: 'Africa',
    localCurrency: 'NGN',
    fxMultiplierFromUsd: 1620,
    demandBase: 65,
    competitionBase: 79,
    economicsBase: 45,
    advertisingBase: 68,
    purchasingBase: 46,
    fulfilmentBase: 42,
    cpmUsd: 1.9,
    cpcUsd: 0.19,
    platforms: ['meta', 'tiktok', 'google'],
    payments: ['Paystack', 'Bank Transfer', 'Flutterwave', 'Virtual USD Cards'],
    seasonalPeak: 'Detty December & Q4',
    vatDutyNote: 'FX card limits & last-mile cross-border customs friction make physical D2C unprofitable without local stock'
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
  const isB2BOrDigital =
    product.primaryObjective === 'Leads' ||
    /(saas|software|developer|cloud|edtech|learning)/i.test(`${product.industry} ${product.category}`);
  const isSkincareOrSupp = /(skin|beauty|derma|supplement|nutrition|hydration)/i.test(
    `${product.industry} ${product.category}`
  );
  const isHighTicket = product.price >= 95;
  const grossMarginRatio = (product.estimatedGrossMarginPct || 70) / 100;

  const markets: MarketOpportunityScore[] = GLOBAL_COUNTRY_CATALOG.map((country) => {
    const D = clamp(
      country.demandBase +
        (isSkincareOrSupp && ['US', 'GB', 'AE', 'AU', 'SG', 'CA', 'JP'].includes(country.countryCode) ? 4 : 0) +
        (isB2BOrDigital && ['US', 'GB', 'DE', 'SG', 'CA', 'IN', 'AU'].includes(country.countryCode) ? 6 : 0)
    );

    const C = clamp(
      country.competitionBase +
        (isHighTicket && ['AE', 'SG', 'AU', 'CH'].includes(country.countryCode) ? 3 : 0) -
        (country.countryCode === 'US' && !isB2BOrDigital ? 2 : 0)
    );

    const E = clamp(
      country.economicsBase -
        (isHighTicket && country.economicsBase < 72 && !isB2BOrDigital ? 9 : 0) +
        (isB2BOrDigital && country.countryCode === 'IN' ? 12 : 0)
    );

    const A = clamp(country.advertisingBase);

    const nonEnglishPenalty =
      !product.languagesDetected.some((l) => ['de', 'fr', 'ja', 'es', 'pt', 'ar'].includes(l)) &&
      ['DE', 'FR', 'JP', 'BR', 'MX', 'SA'].includes(country.countryCode)
        ? 5
        : 0;

    const P = clamp(country.purchasingBase - nonEnglishPenalty + (isB2BOrDigital ? 3 : 0));

    // Digital / SaaS has zero physical customs or parcel shipping friction!
    const F = clamp(isB2BOrDigital ? Math.min(97, country.fulfilmentBase + 22) : country.fulfilmentBase);

    const opportunityScore = computeOpportunityFormula({ D, C, E, A, P, F });

    let recommendation: MarketOpportunityScore['recommendation'] = 'monitor';
    if (opportunityScore >= 84) recommendation = 'priority_launch';
    else if (opportunityScore >= 76) recommendation = 'secondary_test';
    else if (opportunityScore < 65) recommendation = 'avoid';

    const localPrice = Math.max(9, Math.round(product.price * country.fxMultiplierFromUsd));
    const localBundlePrice = Math.round(localPrice * 1.78);

    let recommendedPlatforms: AdvertisingPlatform[] = country.platforms.slice(0, 4);
    if (isB2BOrDigital) {
      recommendedPlatforms =
        country.countryCode === 'JP'
          ? ['google', 'x', 'linkedin', 'youtube']
          : ['linkedin', 'google', 'reddit', 'meta'];
    }

    const targetCpaUsd = Math.max(
      6,
      Math.round(product.price * grossMarginRatio * (country.cpmUsd < 6 ? 0.48 : 0.62))
    );

    const localizedPositioning = isB2BOrDigital
      ? `Lead with instant self-serve ROI, SOC 2 / local data-privacy assurance, and ${country.localCurrency}-friendly seat/usage billing for ${product.productName} teams in ${country.countryName}.`
      : country.region === 'Middle East'
      ? `Anchor ${product.productName} on authentic direct-from-brand origin, express climate-safe air delivery to ${country.countryName}, and split-in-4 checkout (${country.payments.slice(2, 4).join(' / ')}).`
      : country.region === 'Europe'
      ? `Emphasize full specification/INCI transparency, VAT-inclusive landed pricing in ${country.localCurrency}, and local payment trust (${country.payments.slice(1, 3).join(', ')}) for ${product.productName}.`
      : `Position ${product.productName} around ${product.keyBenefit.toLowerCase()} with a high-AOV 2-unit bundle (${country.localCurrency} ${localBundlePrice}) to clear ${country.countryName} paid acquisition CPA cleanly.`;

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
      localizedPositioning,
      recommendedPriceTest: isB2BOrDigital
        ? `Free Trial → ${country.localCurrency} ${localPrice}/mo Pro vs. Annual Plan (20% off)`
        : `${country.localCurrency} ${localPrice} Single Unit vs. ${country.localCurrency} ${localBundlePrice} 2-Pack Value Bundle`,
      estimatedCpmUsd: country.cpmUsd,
      estimatedCpcUsd: country.cpcUsd,
      paymentPreferences: country.payments,
      seasonalPeak: country.seasonalPeak,
      regulatoryNote: isB2BOrDigital
        ? `Digital SaaS tax/VAT & data privacy (${country.countryCode === 'DE' || country.countryCode === 'FR' ? 'EU GDPR DPA' : 'Standard cross-border B2B SaaS'}) — zero physical customs duty.`
        : country.vatDutyNote,
      targetCpaUsd,
      evidenceConfidence: (['US', 'GB', 'CA', 'AU', 'DE', 'AE', 'SG', 'IN'].includes(
        country.countryCode
      )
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
    .map((m) => `${m.countryName} (${m.opportunityScore})`);

  const topPlatformCounts = new Map<AdvertisingPlatform, number>();
  markets.slice(0, 5).forEach((m) => {
    m.recommendedPlatforms.forEach((p) => {
      topPlatformCounts.set(p, (topPlatformCounts.get(p) || 0) + 1);
    });
  });

  const recommendedPlatforms = Array.from(topPlatformCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([p]) => p);

  const encodedQuery = encodeURIComponent(`${product.brandName} ${product.category}`);

  return {
    id: `mkt_${Date.now().toString(36)}`,
    productId: product.id,
    formula: 'Opportunity = 0.25D + 0.20C + 0.15E + 0.15A + 0.15P + 0.10F',
    calibrationDisclosure: `Calibrated specifically for ${product.productName} (${product.currency} ${product.price} · ${
      isB2BOrDigital ? 'Cloud/Digital Zero-Customs Delivery' : 'Physical Cross-Border D2C Logistics'
    }). Validate top 2–3 markets with controlled $50–$100/day live conversion tests before scaling.`,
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
    researchGaps: isB2BOrDigital
      ? [
          `Measure Lead-to-SQL qualification rate by country before scaling low-CPC regions (e.g., IN/MY vs. US/GB).`,
          `Verify localized SSO/GDPR DPA procurement requirements for enterprise accounts in DE and FR.`,
          `Benchmark Annual vs. Monthly plan upgrade velocity across top 3 launch geos.`
        ]
      : [
          `Confirm DDP (Delivered Duty Paid) landed shipping margin for ${product.productName} into UK, EU, UAE, and Australia.`,
          `Validate localized currency + BNPL checkout lift (Klarna in UK/DE, Tabby/Tamara in AE/SA, Afterpay in AU).`,
          `Verify regulated-category label/notification rules prior to scaling non-domestic ad spend.`
        ],
    evidenceSources: [
      {
        name: 'Google Trends Category Demand Index',
        url: `https://trends.google.com/trends/explore?q=${encodedQuery}`,
        type: 'Search Demand',
        note: `Regional search velocity & seasonal peaks for "${product.category}"`
      },
      {
        name: 'Meta Ad Library Global Search',
        url: `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=${encodedQuery}`,
        type: 'Ad Library',
        note: `Active creative density & offer structures in ${product.category}`
      },
      {
        name: 'Google Ads Transparency Center',
        url: `https://adstransparency.google.com/?region=US`,
        type: 'Search & Video Ads',
        note: 'Verified advertiser search & YouTube creative formats by region'
      },
      {
        name: 'Cross-Border VAT, Customs & Payment Rail Matrix',
        url: product.sourceUrl,
        type: 'Unit Economics',
        note: `Evaluated against ${product.currency} ${product.price} price point & ${product.estimatedGrossMarginPct || 70}% est. gross margin`
      }
    ],
    createdAt: new Date().toISOString()
  };
}
