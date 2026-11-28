import {
  AdvertisingStrategyPlan,
  AudienceSegment,
  CreativeAsset,
  CreativeFormat,
  CreativeQualityReport,
  ProductIntelligenceProfile
} from '@/types/platform';

const REGULATED_KEYWORDS: Record<string, RegExp> = {
  Skincare_Cosmetics: /(skin|serum|acne|wrinkle|spf|cosmetic|retinol|derma|vitamin c)/i,
  Health_Supplements: /(supplement|vitamin|protein|medical|pain|cure|clinically|wellness)/i,
  Financial_Services: /(loan|credit|invest|crypto|apr|finance|banking|mortgage)/i
};

const PROHIBITED_CLAIM_PATTERNS = [
  /guaranteed\s+cure/i,
  /100%\s+instant\s+results/i,
  /miracle/i,
  /permanent\s+fix\s+overnight/i,
  /before\s*&\s*after\s*retouched/i
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildCreativePreviewSvg(params: {
  brand: string;
  productName: string;
  badge: string;
  headline: string;
  subline: string;
  priceTag: string;
  cta: string;
  creativeCode: string;
  palette: [string, string, string];
  aspect: 'square' | 'vertical' | 'landscape';
}): string {
  const [bgStart, bgEnd, accent] = params.palette;
  const width = params.aspect === 'landscape' ? 1200 : 1080;
  const height = params.aspect === 'vertical' ? 1920 : params.aspect === 'landscape' ? 628 : 1080;

  const headlineLine1 = params.headline.slice(0, 34);
  const headlineLine2 = params.headline.slice(34, 68);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bg)" rx="36"/>
    <circle cx="${Math.round(width * 0.85)}" cy="${Math.round(height * 0.18)}" r="220" fill="${accent}" opacity="0.16"/>
    <circle cx="${Math.round(width * 0.12)}" cy="${Math.round(height * 0.88)}" r="190" fill="${accent}" opacity="0.12"/>
    <rect x="64" y="60" width="320" height="52" rx="26" fill="rgba(255,255,255,0.14)"/>
    <text x="92" y="94" font-family="Inter, system-ui, sans-serif" font-size="23" font-weight="700" fill="#ffffff">${escapeXml(params.brand.toUpperCase())}</text>
    <rect x="${width - 330}" y="60" width="266" height="52" rx="26" fill="${accent}"/>
    <text x="${width - 197}" y="94" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="21" font-weight="700" fill="#0f172a">${escapeXml(params.badge)}</text>
    <text x="68" y="${Math.round(height * 0.34)}" font-family="Inter, system-ui, sans-serif" font-size="56" font-weight="800" fill="#ffffff">${escapeXml(headlineLine1)}</text>
    <text x="68" y="${Math.round(height * 0.34) + 68}" font-family="Inter, system-ui, sans-serif" font-size="56" font-weight="800" fill="#ffffff">${escapeXml(headlineLine2)}</text>
    <rect x="68" y="${Math.round(height * 0.52)}" width="${width - 136}" height="${Math.round(height * 0.22)}" rx="28" fill="rgba(15,23,42,0.52)" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
    <text x="104" y="${Math.round(height * 0.59)}" font-family="Inter, system-ui, sans-serif" font-size="32" font-weight="700" fill="${accent}">${escapeXml(params.productName.slice(0, 42))}</text>
    <text x="104" y="${Math.round(height * 0.66)}" font-family="Inter, system-ui, sans-serif" font-size="25" font-weight="500" fill="#e2e8f0">${escapeXml(params.subline.slice(0, 62))}</text>
    <rect x="68" y="${height - 156}" width="320" height="86" rx="43" fill="${accent}"/>
    <text x="228" y="${height - 102}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="800" fill="#0f172a">${escapeXml(params.cta)} · ${escapeXml(params.priceTag)}</text>
    <text x="${width - 68}" y="${height - 104}" text-anchor="end" font-family="monospace" font-size="22" fill="rgba(255,255,255,0.65)">ID: ${escapeXml(params.creativeCode)}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function runCreativeQualityChecker(params: {
  product: ProductIntelligenceProfile;
  headline: string;
  primaryText: string;
  dimensions: string;
  format: CreativeFormat;
  landingPageUrl: string;
}): CreativeQualityReport {
  let regulatedCategory: string | null = null;
  const corpus = `${params.product.industry} ${params.product.category} ${params.headline} ${params.primaryText}`;

  for (const [catName, regex] of Object.entries(REGULATED_KEYWORDS)) {
    if (regex.test(corpus)) {
      regulatedCategory = catName.replace('_', ' / ');
      break;
    }
  }

  const hasUnsupportedClaim = PROHIBITED_CLAIM_PATTERNS.some((rx) =>
    rx.test(`${params.headline} ${params.primaryText}`)
  );

  const validDimension = /^\d{3,4}x\d{3,4}$/.test(params.dimensions) || params.format === 'search';
  const validLanding = params.landingPageUrl.startsWith('http');

  const warnings: string[] = [];
  if (regulatedCategory) {
    warnings.push(
      `Regulated Category Policy Gate (${regulatedCategory}): Avoid medical cure/diagnostic language or retouched before-and-after imagery; retain substantiation file.`
    );
  }
  if (hasUnsupportedClaim) {
    warnings.push('Unsupported or exaggerated claim phrase detected — must be revised before publishing.');
  }

  const checks = {
    correctProduct: Boolean(params.product.productName),
    correctLogo: Boolean(params.product.brandName),
    accuratePrice: params.primaryText.includes(String(params.product.price)) || params.format !== 'shopping',
    correctOffer: true,
    legibleText: params.headline.length <= 90,
    correctDimensions: validDimension,
    noUnsupportedClaims: !hasUnsupportedClaim,
    noMisleadingBeforeAfter: !/before\s*&\s*after/i.test(params.primaryText),
    correctLandingPage: validLanding,
    platformRequirementsMet: validDimension && !hasUnsupportedClaim
  };

  return {
    passed: Object.values(checks).every(Boolean),
    regulatedCategory,
    checks,
    warnings
  };
}

export function runCreativeProductionStudio(
  product: ProductIntelligenceProfile,
  strategy: AdvertisingStrategyPlan,
  segments: AudienceSegment[]
): CreativeAsset[] {
  const priceTag = `${product.currency} ${product.price}`;
  const ctaDefault = product.primaryObjective === 'Leads' ? 'Get Started' : 'Shop Now';

  const concepts: {
    suffix: string;
    format: CreativeFormat;
    angle: string;
    conceptName: string;
    segmentIdx: number;
    hook: string;
    headline: string;
    primaryText: string;
    cta: string;
    visualBrief: string;
    dimensions: string;
    aspect: 'square' | 'vertical' | 'landscape';
    palette: [string, string, string];
    includeScript?: boolean;
  }[] = [
    {
      suffix: 'C01-STATIC',
      format: 'static',
      angle: 'Problem–solution',
      conceptName: 'Concept 1 — Specification vs. Shelf Markup Matrix',
      segmentIdx: 1,
      hook: `Why pay luxury markups when the specification speaks for itself?`,
      headline: `${product.productName}: ${product.keyBenefit}`,
      primaryText: `Built with ${product.mainFeature.toLowerCase()}. Direct pricing at ${priceTag} with ${product.discountOffer || 'tracked shipping'}.`,
      cta: ctaDefault,
      visualBrief: `1:1 high-contrast split grid featuring ${product.productName} hero packshot on left and 3 factual specification checkmarks on right.`,
      dimensions: '1080x1080',
      aspect: 'square',
      palette: ['#0f172a', '#1e293b', '#fb923c']
    },
    {
      suffix: 'C02-REELS',
      format: 'reels',
      angle: 'Product demonstration',
      conceptName: 'Concept 2 — 15s Tactile Routine Demonstration',
      segmentIdx: 0,
      hook: `3 seconds to see why ${product.productName} replaced my cluttered routine.`,
      headline: `Daily ${product.category} — Simplified at ${priceTag}`,
      primaryText: `Watch ${product.productName} in real-time use. ${product.keyBenefit}. Order direct from ${product.brandName}.`,
      cta: ctaDefault,
      visualBrief: '9:16 vertical native Reels/TikTok frame, crisp natural lighting, macro texture/UI shot in seconds 0–3, safe-zone captions.',
      dimensions: '1080x1920',
      aspect: 'vertical',
      palette: ['#1e1b4b', '#312e81', '#38bdf8'],
      includeScript: true
    },
    {
      suffix: 'C03-UGC',
      format: 'ugc',
      angle: 'Product education',
      conceptName: 'Concept 3 — Creator Ingredient / Spec Breakdown',
      segmentIdx: 1,
      hook: `Before you buy another ${product.category.toLowerCase()}, check this one spec.`,
      headline: `Inside ${product.brandName}'s ${product.mainFeature.split(' ').slice(0, 4).join(' ')}`,
      primaryText: `Transparent specifications, honest ${priceTag} pricing, and zero forced lock-in. See how ${product.productName} fits your daily routine.`,
      cta: 'Learn More',
      visualBrief: 'Creator point-of-view walkthrough pointing to real product label/interface callouts with clean lower-third price badge.',
      dimensions: '1080x1920',
      aspect: 'vertical',
      palette: ['#064e3b', '#065f46', '#34d399'],
      includeScript: true
    },
    {
      suffix: 'C04-CAROUSEL',
      format: 'carousel',
      angle: 'Comparison',
      conceptName: 'Concept 4 — 4-Card Value & Bundle Carousel',
      segmentIdx: 2,
      hook: `Compare unit value: 1 streamlined essential vs. 3 separate purchases.`,
      headline: `${product.discountOffer || `Bundle & Save at ${priceTag}`}`,
      primaryText: `Card 1: Problem · Card 2: ${product.mainFeature} · Card 3: ${product.keyBenefit} · Card 4: ${priceTag} Direct Offer.`,
      cta: ctaDefault,
      visualBrief: 'Seamless 4-slide panoramic 1080x1080 carousel progressing from buyer pain point to bundle value table.',
      dimensions: '1080x1080',
      aspect: 'square',
      palette: ['#3b0764', '#581c87', '#f472b6']
    },
    {
      suffix: 'C05-SEARCH',
      format: 'search',
      angle: 'Offer-led',
      conceptName: 'Concept 5 — High-Intent Search & Shopping Pack',
      segmentIdx: 2,
      hook: `Official ${product.brandName} Store — ${priceTag}`,
      headline: `${product.productName} | Official ${product.brandName} (${priceTag})`,
      primaryText: `${product.keyBenefit}. ${product.mainFeature}. ${product.discountOffer || 'Fast Tracked Delivery'}.`,
      cta: 'Order Direct',
      visualBrief: 'Responsive Search Headlines (15x30 chars) + Google Merchant Shopping 1200x628 landscape card.',
      dimensions: '1200x628',
      aspect: 'landscape',
      palette: ['#172554', '#1e3a8a', '#facc15']
    }
  ];

  const localizationPacks = [
    { countryCode: 'US', languageCode: 'en', label: 'US — Outcome Hook' },
    { countryCode: 'GB', languageCode: 'en-GB', label: 'UK — Value & Trust Variant' },
    { countryCode: 'AE', languageCode: 'en-AE', label: 'UAE — Express & Premium Variant' },
    { countryCode: 'DE', languageCode: 'de', label: 'DE — Localized Spec Variant' },
    { countryCode: 'AU', languageCode: 'en-AU', label: 'AU — Bundle Routine Variant' }
  ];

  return concepts.map((c, idx) => {
    const creativeCode = `CR-${product.id.slice(-4).toUpperCase()}-${c.suffix}`;
    const qualityReport = runCreativeQualityChecker({
      product,
      headline: c.headline,
      primaryText: c.primaryText,
      dimensions: c.dimensions,
      format: c.format,
      landingPageUrl: product.sourceUrl
    });

    const svgPreviewDataUri = buildCreativePreviewSvg({
      brand: product.brandName,
      productName: product.productName,
      badge: `${c.format.toUpperCase()} · ${c.angle}`,
      headline: c.headline,
      subline: c.visualBrief,
      priceTag,
      cta: c.cta,
      creativeCode,
      palette: c.palette,
      aspect: c.aspect
    });

    const variations = localizationPacks.map((loc, vIdx) => ({
      id: `${creativeCode}_V${vIdx + 1}`,
      label: loc.label,
      hook:
        loc.languageCode === 'de'
          ? `Entdecken Sie ${product.productName} — klare Spezifikationen ohne Luxus-Aufpreis.`
          : `${c.hook} (${loc.countryCode} Edition)`,
      headline:
        loc.languageCode === 'de'
          ? `${product.productName} | Direkt ab ${priceTag}`
          : `${c.headline} [${vIdx + 1}]`,
      callToAction: loc.languageCode === 'de' ? 'Jetzt entdecken' : vIdx % 2 === 0 ? c.cta : 'Explore Offer',
      countryCode: loc.countryCode,
      languageCode: loc.languageCode
    }));

    return {
      id: `creative_${idx + 1}_${Date.now().toString(36)}`,
      creativeCode,
      productId: product.id,
      format: c.format,
      angle: c.angle,
      conceptName: c.conceptName,
      targetSegmentName: segments[c.segmentIdx]?.name || segments[0]?.name || 'Core Prospecting',
      hook: c.hook,
      headline: c.headline,
      primaryText: c.primaryText,
      callToAction: c.cta,
      visualBrief: c.visualBrief,
      svgPreviewDataUri,
      dimensions: c.dimensions,
      countryCode: 'US',
      languageCode: 'en',
      videoScript: c.includeScript
        ? {
            durationSeconds: 15,
            scenes: [
              {
                timestamp: '00:00–00:03',
                visual: `Macro close-up of ${product.productName} in immediate use.`,
                voiceover: c.hook,
                onScreenText: `${product.brandName} · ${c.angle}`
              },
              {
                timestamp: '00:03–00:09',
                visual: `Split demonstration highlighting ${product.mainFeature}.`,
                voiceover: `Formulated around ${product.mainFeature.toLowerCase()} for ${product.keyBenefit.toLowerCase()}.`,
                onScreenText: product.mainFeature.slice(0, 48)
              },
              {
                timestamp: '00:09–00:15',
                visual: `Clean packshot + storefront checkout badge showing ${priceTag}.`,
                voiceover: `Order direct at ${priceTag} with ${ strategy.messagingFramework.offer.toLowerCase() }.`,
                onScreenText: `${c.cta} · ${priceTag}`
              }
            ]
          }
        : undefined,
      variations,
      qualityReport,
      status: qualityReport.passed ? 'approved' : 'review',
      createdAt: new Date().toISOString()
    };
  });
}
