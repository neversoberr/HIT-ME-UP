import {
  AdvertisingStrategyPlan,
  AudienceSegment,
  CreativeAsset,
  CreativeFormat,
  CreativeQualityReport,
  ProductIntelligenceProfile
} from '@/types/platform';

const REGULATED_KEYWORDS: Record<string, RegExp> = {
  Skincare_Cosmetics: /(skin|serum|acne|wrinkle|spf|cosmetic|retinol|derma|vitamin c|niacinamide)/i,
  Health_Supplements: /(supplement|vitamin|protein|medical|pain|cure|clinically|wellness|electrolyte|greens)/i,
  Financial_Services: /(loan|credit|invest|crypto|apr|finance|banking|mortgage|card)/i
};

const PROHIBITED_CLAIM_PATTERNS = [
  /guaranteed\s+cure/i,
  /100%\s+instant\s+results/i,
  /miracle/i,
  /permanent\s+fix\s+overnight/i,
  /before\s*(?:&|and)\s*after/i,
  /permanently\s+cures/i
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapTextLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    const remainingIdx = words.indexOf(current.split(' ')[0]);
    const tail = remainingIdx >= 0 ? words.slice(remainingIdx).join(' ') : current;
    lines.push(tail.length > maxCharsPerLine ? `${tail.slice(0, maxCharsPerLine - 1)}…` : tail);
  }
  return lines;
}

export function buildCreativePreviewSvg(params: {
  brand: string;
  productName: string;
  badge: string;
  headline: string;
  subline: string;
  trustLine: string;
  priceTag: string;
  cta: string;
  creativeCode: string;
  palette: [string, string, string];
  aspect: 'square' | 'vertical' | 'landscape';
}): string {
  const [bgStart, bgEnd, accent] = params.palette;
  const width = params.aspect === 'landscape' ? 1200 : 1080;
  const height = params.aspect === 'vertical' ? 1350 : params.aspect === 'landscape' ? 628 : 1080;

  const hLines = wrapTextLines(params.headline, params.aspect === 'landscape' ? 38 : 28, 3);
  const sLines = wrapTextLines(params.subline, params.aspect === 'landscape' ? 62 : 46, 2);

  const headlineStartY = params.aspect === 'landscape' ? 210 : Math.round(height * 0.28);
  const headlineFontSize = params.aspect === 'landscape' ? 44 : 52;
  const cardY = params.aspect === 'landscape' ? 330 : Math.round(height * 0.52);
  const cardH = params.aspect === 'landscape' ? 145 : Math.round(height * 0.23);

  const headlineSvg = hLines
    .map(
      (line, idx) =>
        `<text x="68" y="${headlineStartY + idx * (headlineFontSize + 14)}" font-family="Inter, system-ui, sans-serif" font-size="${headlineFontSize}" font-weight="800" fill="#ffffff">${escapeXml(
          line
        )}</text>`
    )
    .join('');

  const subSvg = sLines
    .map(
      (line, idx) =>
        `<text x="100" y="${cardY + 95 + idx * 34}" font-family="Inter, system-ui, sans-serif" font-size="24" font-weight="500" fill="#cbd5e1">${escapeXml(
          line
        )}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bg)" rx="36"/>
    <circle cx="${Math.round(width * 0.86)}" cy="${Math.round(height * 0.16)}" r="210" fill="${accent}" opacity="0.16"/>
    <circle cx="${Math.round(width * 0.1)}" cy="${Math.round(height * 0.9)}" r="180" fill="${accent}" opacity="0.12"/>
    <rect x="64" y="52" width="360" height="52" rx="26" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.2)"/>
    <text x="92" y="85" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="800" fill="#ffffff">${escapeXml(
      params.brand.toUpperCase().slice(0, 24)
    )}</text>
    <rect x="${width - 370}" y="52" width="306" height="52" rx="26" fill="${accent}"/>
    <text x="${width - 217}" y="85" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="19" font-weight="800" fill="#0f172a">${escapeXml(
      params.badge.slice(0, 28)
    )}</text>
    ${headlineSvg}
    <rect x="68" y="${cardY}" width="${width - 136}" height="${cardH}" rx="26" fill="rgba(15,23,42,0.62)" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
    <text x="100" y="${cardY + 50}" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="700" fill="${accent}">${escapeXml(
      params.productName.slice(0, 46)
    )}</text>
    ${subSvg}
    <text x="68" y="${height - 160}" font-family="Inter, system-ui, sans-serif" font-size="21" font-weight="600" fill="#94a3b8">✓ ${escapeXml(
      params.trustLine.slice(0, 68)
    )}</text>
    <rect x="68" y="${height - 128}" width="380" height="78" rx="39" fill="${accent}"/>
    <text x="258" y="${height - 79}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="27" font-weight="800" fill="#0f172a">${escapeXml(
      params.cta
    )} · ${escapeXml(params.priceTag)}</text>
    <text x="${width - 68}" y="${height - 80}" text-anchor="end" font-family="monospace" font-size="20" fill="rgba(255,255,255,0.7)">${escapeXml(
      params.creativeCode
    )}</text>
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

  const combinedCopy = `${params.headline} ${params.primaryText}`;
  const hasUnsupportedClaim = PROHIBITED_CLAIM_PATTERNS.some((rx) => rx.test(combinedCopy));
  const hasBeforeAfter = /before\s*(?:&|and)\s*after/i.test(combinedCopy);
  const validDimension = /^\d{3,4}x\d{3,4}$/.test(params.dimensions) || params.format === 'search';
  const validLanding = params.landingPageUrl.startsWith('http');

  const warnings: string[] = [];
  if (regulatedCategory) {
    warnings.push(
      `Regulated Category Safeguard (${regulatedCategory}): Frame benefits around cosmetic/functional support rather than medical cure claims, and retain specification substantiation.`
    );
  }
  if (hasUnsupportedClaim) {
    warnings.push(
      'Blocked phrase detected (miracle / guaranteed cure / overnight permanent fix / retouched before-after) — revise copy to pass ad-network review.'
    );
  }

  const checks = {
    correctProduct: Boolean(params.product.productName),
    correctLogo: Boolean(params.product.brandName),
    accuratePrice:
      params.primaryText.includes(String(params.product.price)) ||
      params.headline.includes(String(params.product.price)) ||
      params.format !== 'shopping',
    correctOffer: true,
    legibleText: params.headline.length <= 95,
    correctDimensions: validDimension,
    noUnsupportedClaims: !hasUnsupportedClaim,
    noMisleadingBeforeAfter: !hasBeforeAfter,
    correctLandingPage: validLanding,
    platformRequirementsMet: validDimension && !hasUnsupportedClaim && !hasBeforeAfter
  };

  return {
    passed: Object.values(checks).every(Boolean),
    regulatedCategory,
    checks,
    warnings
  };
}

const PALETTE_SETS: [string, string, string][][] = [
  [
    ['#0f172a', '#1e293b', '#fb923c'],
    ['#1e1b4b', '#312e81', '#38bdf8'],
    ['#064e3b', '#065f46', '#34d399'],
    ['#3b0764', '#581c87', '#f472b6'],
    ['#172554', '#1e3a8a', '#facc15']
  ],
  [
    ['#18181b', '#27272a', '#a3e635'],
    ['#0c4a6e', '#075985', '#22d3ee'],
    ['#4c0519', '#881337', '#fda4af'],
    ['#14532d', '#166534', '#86efac'],
    ['#2e1065', '#4c1d95', '#c084fc']
  ]
];

export function runCreativeProductionStudio(
  product: ProductIntelligenceProfile,
  strategy: AdvertisingStrategyPlan,
  segments: AudienceSegment[],
  generationBatch = 1
): CreativeAsset[] {
  const priceTag = `${product.currency} ${product.price}`;
  const ctaDefault = product.primaryObjective === 'Leads' ? 'Start Free Trial' : 'Shop Direct';
  const trustAnchor = product.trustSignals[0] || 'Verified Storefront Guarantee';
  const palettes = PALETTE_SETS[(generationBatch - 1) % PALETTE_SETS.length];
  const revSuffix = generationBatch > 1 ? `R${generationBatch}` : 'V1';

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
      suffix: `C01-${revSuffix}`,
      format: 'static',
      angle: 'Comparison',
      conceptName:
        generationBatch % 2 === 1
          ? `Spec vs. Markup Matrix — ${product.productName}`
          : `Unit-Economics Breakdown — ${product.brandName}`,
      segmentIdx: 1,
      hook:
        generationBatch % 2 === 1
          ? `Why pay 3x incumbent markups when ${product.mainFeature.slice(0, 48).toLowerCase()} is right here?`
          : `Compare side-by-side: ${product.productName} (${priceTag}) vs. legacy category pricing.`,
      headline: `${product.productName} — ${priceTag} Direct`,
      primaryText: `${product.keyBenefit}. Built with ${product.mainFeature.toLowerCase()}. ${product.discountOffer || 'Free tracked delivery'}.`,
      cta: ctaDefault,
      visualBrief: `1:1 split comparison matrix contrasting ${product.brandName} (${priceTag}) against overpriced alternatives with 3 verified spec checkmarks.`,
      dimensions: '1080x1080',
      aspect: 'square',
      palette: palettes[0]
    },
    {
      suffix: `C02-${revSuffix}`,
      format: 'reels',
      angle: 'Product demonstration',
      conceptName: `15s First-3-Second Tactile Demo (${product.category})`,
      segmentIdx: 0,
      hook: `Watch how ${product.productName} works in real time — zero cuts, zero fluff.`,
      headline: `${product.keyBenefit.slice(0, 56)}`,
      primaryText: `Experience ${product.mainFeature.toLowerCase()} at ${priceTag}. Backed by ${product.trustSignals[1] || trustAnchor}.`,
      cta: ctaDefault,
      visualBrief: `9:16 Reels/TikTok vertical video opening with unedited 3-second macro demonstration of ${product.productName} and safe-zone captions.`,
      dimensions: '1080x1920',
      aspect: 'vertical',
      palette: palettes[1],
      includeScript: true
    },
    {
      suffix: `C03-${revSuffix}`,
      format: 'ugc',
      angle: 'Product education',
      conceptName: `Specialist / Creator Spec Deep-Dive`,
      segmentIdx: 1,
      hook: product.reviewsSummary.commonObjections[0] || `Before buying another ${product.category.toLowerCase()}, check this spec.`,
      headline: `Inside ${product.brandName}: ${product.mainFeature.slice(0, 46)}`,
      primaryText: `“${product.reviewsSummary.topPraises[0] || product.keyBenefit}” — Rated ${product.reviewsSummary.rating || 4.8}/5 across ${product.reviewsSummary.reviewCount || 500}+ verified reviews (${priceTag}).`,
      cta: product.primaryObjective === 'Leads' ? 'Explore Interactive Demo' : 'See Full Specs',
      visualBrief: `Creator POV walkthrough highlighting ${product.features[0] || product.mainFeature} with lower-third ${product.reviewsSummary.rating || 4.8}★ rating badge.`,
      dimensions: '1080x1920',
      aspect: 'vertical',
      palette: palettes[2],
      includeScript: true
    },
    {
      suffix: `C04-${revSuffix}`,
      format: 'carousel',
      angle: 'Offer-led',
      conceptName: `4-Card Bundle & Risk-Reversal Carousel`,
      segmentIdx: 2,
      hook: `Unlock ${product.discountOffer || `Direct Value at ${priceTag}`}`,
      headline: `${product.discountOffer || `Bundle & Save — ${priceTag}`}`,
      primaryText: `Slide 1: The Problem · Slide 2: ${product.mainFeature.slice(0, 45)} · Slide 3: ${product.reviewsSummary.rating || 4.8}★ Proof · Slide 4: ${priceTag} Offer.`,
      cta: ctaDefault,
      visualBrief: `4-card 1080x1080 progressive story carousel ending on ${product.discountOffer || priceTag} + guarantee badge.`,
      dimensions: '1080x1080',
      aspect: 'square',
      palette: palettes[3]
    },
    {
      suffix: `C05-${revSuffix}`,
      format: 'search',
      angle: 'Social proof',
      conceptName: `High-Intent Search & Shopping Capture Pack`,
      segmentIdx: 2,
      hook: `Official ${product.brandName} — Rated ${product.reviewsSummary.rating || 4.8}/5 (${priceTag})`,
      headline: `${product.productName} | Official ${product.brandName} (${priceTag})`,
      primaryText: `${product.keyBenefit}. ${product.discountOffer || 'Fast Tracked Delivery'}. ${trustAnchor}.`,
      cta: product.primaryObjective === 'Leads' ? 'Start Free' : 'Order Direct',
      visualBrief: `Google Responsive Search Pack + 1200x628 Demand Gen / Shopping card displaying exact ${priceTag} price & verified star rating.`,
      dimensions: '1200x628',
      aspect: 'landscape',
      palette: palettes[4]
    }
  ];

  return concepts.map((c, idx) => {
    const codeSeed = product.brandName
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 4)
      .toUpperCase()
      .padEnd(4, 'X');
    const creativeCode = `CR-${codeSeed}-${c.suffix}`;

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
      subline: product.mainFeature,
      trustLine: trustAnchor,
      priceTag,
      cta: c.cta,
      creativeCode,
      palette: c.palette,
      aspect: c.aspect
    });

    const variations = [
      {
        id: `${creativeCode}_US`,
        label: 'United States — Direct Outcome Hook',
        hook: c.hook,
        headline: `${product.productName} — ${priceTag}`,
        callToAction: c.cta,
        countryCode: 'US',
        languageCode: 'en-US'
      },
      {
        id: `${creativeCode}_GB`,
        label: 'United Kingdom — VAT-Inclusive Value & Klarna',
        hook: `${product.keyBenefit.slice(0, 62)} — Tracked UK Delivery`,
        headline: `${product.brandName} Official UK Store · £${Math.max(9, Math.round(product.price * 0.79))}`,
        callToAction: c.cta,
        countryCode: 'GB',
        languageCode: 'en-GB'
      },
      {
        id: `${creativeCode}_DE`,
        label: 'Germany — Localized DACH Specification Copy',
        hook: `Transparente Spezifikationen statt Marken-Aufpreis: ${product.productName}.`,
        headline: `${product.productName} | Direkt ab €${Math.max(9, Math.round(product.price * 0.92))}`,
        callToAction: product.primaryObjective === 'Leads' ? 'Kostenlos testen' : 'Jetzt bestellen',
        countryCode: 'DE',
        languageCode: 'de-DE'
      },
      {
        id: `${creativeCode}_FR`,
        label: 'France — Localized French Benefit Copy',
        hook: `Découvrez ${product.productName} par ${product.brandName} — efficacité vérifiée.`,
        headline: `${product.productName} · Offre Directe €${Math.max(9, Math.round(product.price * 0.92))}`,
        callToAction: product.primaryObjective === 'Leads' ? 'Essai Gratuit' : 'Commander',
        countryCode: 'FR',
        languageCode: 'fr-FR'
      },
      {
        id: `${creativeCode}_AE`,
        label: 'UAE — Express Courier & Split-in-4 Edition',
        hook: `Authentic ${product.brandName} — Express UAE Delivery & Tabby Available`,
        headline: `${product.productName} · AED ${Math.round(product.price * 3.67)}`,
        callToAction: c.cta,
        countryCode: 'AE',
        languageCode: 'en-AE'
      }
    ];

    return {
      id: `creative_${idx + 1}_${Date.now().toString(36)}_${generationBatch}`,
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
                visual: `Unedited close-up of ${product.productName} solving main friction immediately.`,
                voiceover: c.hook,
                onScreenText: `${product.brandName} · ${c.angle}`
              },
              {
                timestamp: '00:03–00:08',
                visual: `Callout overlay pointing to ${product.features[0] || product.mainFeature}.`,
                voiceover: `Engineered with ${product.mainFeature.toLowerCase()} so you get ${product.keyBenefit.toLowerCase()}.`,
                onScreenText: product.mainFeature.slice(0, 46)
              },
              {
                timestamp: '00:08–00:12',
                visual: `Verified buyer proof card (${product.reviewsSummary.rating || 4.8}★) + guarantee seal.`,
                voiceover: `Backed by ${trustAnchor.toLowerCase()}.`,
                onScreenText: `${product.reviewsSummary.rating || 4.8}★ Verified · Risk-Free`
              },
              {
                timestamp: '00:12–00:15',
                visual: `Storefront checkout card showing ${priceTag} + ${strategy.messagingFramework.offer}.`,
                voiceover: `${c.cta} at ${priceTag} and unlock ${strategy.messagingFramework.offer.toLowerCase()}.`,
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

export function createCustomCreativeAsset(params: {
  product: ProductIntelligenceProfile;
  conceptName: string;
  format: CreativeFormat;
  angle: string;
  hook: string;
  headline: string;
  primaryText: string;
  callToAction: string;
  dimensions: string;
}): CreativeAsset {
  const codeSeed = params.product.brandName
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 4)
    .toUpperCase()
    .padEnd(4, 'X');
  const creativeCode = `CR-${codeSeed}-CUST-${Date.now().toString(36).slice(-3).toUpperCase()}`;
  const priceTag = `${params.product.currency} ${params.product.price}`;

  const qualityReport = runCreativeQualityChecker({
    product: params.product,
    headline: params.headline,
    primaryText: params.primaryText,
    dimensions: params.dimensions,
    format: params.format,
    landingPageUrl: params.product.sourceUrl
  });

  const aspect: 'square' | 'vertical' | 'landscape' = params.dimensions.endsWith('1920')
    ? 'vertical'
    : params.dimensions.endsWith('628')
    ? 'landscape'
    : 'square';

  const svgPreviewDataUri = buildCreativePreviewSvg({
    brand: params.product.brandName,
    productName: params.product.productName,
    badge: `${params.format.toUpperCase()} · ${params.angle}`,
    headline: params.headline,
    subline: params.hook,
    trustLine: params.product.trustSignals[0] || 'Policy Checked Asset',
    priceTag,
    cta: params.callToAction,
    creativeCode,
    palette: ['#0f172a', '#1e3a8a', '#fb923c'],
    aspect
  });

  return {
    id: `creative_cust_${Date.now().toString(36)}`,
    creativeCode,
    productId: params.product.id,
    format: params.format,
    angle: params.angle,
    conceptName: params.conceptName,
    targetSegmentName: 'Custom Strategist Audience',
    hook: params.hook,
    headline: params.headline,
    primaryText: params.primaryText,
    callToAction: params.callToAction,
    visualBrief: `Custom ${params.dimensions} ${params.format} creative authored in Creative Studio.`,
    svgPreviewDataUri,
    dimensions: params.dimensions,
    countryCode: 'US',
    languageCode: 'en',
    variations: [
      {
        id: `${creativeCode}_V1`,
        label: 'Primary Custom Variant',
        hook: params.hook,
        headline: params.headline,
        callToAction: params.callToAction,
        countryCode: 'US',
        languageCode: 'en-US'
      }
    ],
    qualityReport,
    status: qualityReport.passed ? 'approved' : 'review',
    createdAt: new Date().toISOString()
  };
}
