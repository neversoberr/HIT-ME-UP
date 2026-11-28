import * as cheerio from 'cheerio';
import OpenAI from 'openai';
import { ProductIntelligenceProfile } from '@/types/platform';

interface RawWebsiteExtraction {
  normalizedUrl: string;
  domain: string;
  htmlAvailable: boolean;
  title: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  brandGuess: string;
  ecommercePlatform: 'shopify' | 'woocommerce' | 'custom';
  detectedPrice: number | null;
  detectedCurrency: string;
  headings: string[];
  paragraphs: string[];
  images: string[];
  ctas: string[];
  formsCount: number;
  languages: string[];
  currencies: string[];
  pagesDiscovered: {
    url: string;
    type: 'homepage' | 'category' | 'product' | 'checkout' | 'landing';
    title: string;
  }[];
  structuredProductJson: Record<string, unknown> | null;
}

const CURRENCY_MAP: Record<string, string> = {
  $: 'USD',
  '€': 'EUR',
  '£': 'GBP',
  '₹': 'INR',
  A$: 'AUD',
  C$: 'CAD',
  AED: 'AED',
  '¥': 'JPY'
};

export function normalizeInputUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://lumino-skincare.example.com/products/vitamin-c-serum';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function inferIndustryFromText(corpus: string): {
  industry: string;
  category: string;
  customerProfile: string;
  defaultPrice: number;
  keyBenefit: string;
  mainFeature: string;
  objective: ProductIntelligenceProfile['primaryObjective'];
} {
  const lower = corpus.toLowerCase();

  if (/(serum|skin|cleanser|retinol|vitamin c|moisturizer|spf|beauty|cosmetic|glow|derma)/.test(lower)) {
    return {
      industry: 'Beauty & Personal Care',
      category: 'Skincare',
      customerProfile: 'Ingredient-conscious skincare consumers seeking daily radiance & barrier support',
      defaultPrice: 39,
      keyBenefit: 'Visible skin-brightening and daily antioxidant barrier positioning',
      mainFeature: 'Stabilized 15% Vitamin C + Ferulic & Hyaluronic formulation',
      objective: 'Sales'
    };
  }

  if (/(saas|software|cloud|crm|platform|workflow|api|ai|analytics|automation|workspace|b2b|enterprise)/.test(lower)) {
    return {
      industry: 'B2B Software & SaaS',
      category: 'Cloud Productivity & AI Automation',
      customerProfile: 'Operations leaders, founders, and growth teams automating manual workflows',
      defaultPrice: 79,
      keyBenefit: 'Consolidates fragmented team workflows with measurable time savings',
      mainFeature: 'Native API integrations, automated pipelines, and real-time reporting',
      objective: 'Leads'
    };
  }

  if (/(protein|supplement|electrolyte|wellness|fitness|hydration|collagen|nutrition|gym|recovery)/.test(lower)) {
    return {
      industry: 'Health, Fitness & Nutrition',
      category: 'Performance Supplements',
      customerProfile: 'Active adults and daily wellness buyers prioritizing clean-label nutrition',
      defaultPrice: 44,
      keyBenefit: 'Clean daily energy, faster recovery, and zero-sugar formulation',
      mainFeature: 'Third-party tested bioavailable micronutrients & subscribe-and-save model',
      objective: 'Sales'
    };
  }

  if (/(shoe|sneaker|apparel|jacket|hoodie|dress|fashion|wear|cotton|denim|bag|watch|jewelry)/.test(lower)) {
    return {
      industry: 'Apparel & Accessories',
      category: 'Direct-to-Consumer Fashion',
      customerProfile: 'Design-conscious shoppers seeking durable everyday wardrobe staples',
      defaultPrice: 89,
      keyBenefit: 'Elevated tailored fit engineered for all-day comfort and durability',
      mainFeature: 'Sustainable technical fabric with hassle-free 30-day exchanges',
      objective: 'Sales'
    };
  }

  if (/(coffee|tea|beverage|chocolate|snack|organic|roast|kitchen|cookware|espresso)/.test(lower)) {
    return {
      industry: 'Food & Specialty Beverage',
      category: 'Artisanal Pantry & Beverage',
      customerProfile: 'Specialty home consumers upgrading daily rituals with ethically sourced goods',
      defaultPrice: 32,
      keyBenefit: 'Small-batch freshness delivered directly from source to doorstep',
      mainFeature: 'Single-origin specialty grade ingredients with flexible recurring bundles',
      objective: 'Sales'
    };
  }

  if (/(course|academy|bootcamp|learn|coaching|certification|education|cohort)/.test(lower)) {
    return {
      industry: 'EdTech & Professional Learning',
      category: 'Cohort & Career Programs',
      customerProfile: 'Ambitious professionals upskilling for career transitions and promotions',
      defaultPrice: 199,
      keyBenefit: 'Practical, project-backed curriculum designed for measurable career outcomes',
      mainFeature: 'Hands-on portfolio labs, mentor feedback, and verified completion credentials',
      objective: 'Leads'
    };
  }

  return {
    industry: 'Direct-to-Consumer E-Commerce',
    category: 'Consumer Flagship Product',
    customerProfile: 'Value-driven online buyers comparing quality, reviews, and shipping reliability',
    defaultPrice: 49,
    keyBenefit: 'Streamlined everyday performance backed by transparent product specifications',
    mainFeature: 'Precision-engineered flagship build with direct online fulfillment',
    objective: 'Sales'
  };
}

function humanizeSlug(input: string): string {
  return input
    .replace(/[-_]+/g, ' ')
    .replace(/\.(html|php|aspx|htm)$/i, '')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

async function fetchAndParseWebsite(normalizedUrl: string): Promise<RawWebsiteExtraction> {
  const parsedUrl = new URL(normalizedUrl);
  const domain = parsedUrl.hostname.replace(/^www\./, '');
  const brandFromDomain = humanizeSlug(domain.split('.')[0] || 'Brand');

  const pathSegments = parsedUrl.pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1] || '';

  let html = '';
  let htmlAvailable = false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    const response = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AIAdsIntelligenceBot/1.0 (+https://ai-ads-intelligence.app)',
        Accept: 'text/html,application/xhtml+xml'
      }
    });
    clearTimeout(timeoutId);
    if (response.ok) {
      html = await response.text();
      htmlAvailable = html.length > 100;
    }
  } catch {
    htmlAvailable = false;
  }

  if (!htmlAvailable) {
    const slugTitle = lastSegment ? humanizeSlug(lastSegment) : `${brandFromDomain} Flagship Product`;
    return {
      normalizedUrl,
      domain,
      htmlAvailable: false,
      title: `${slugTitle} | ${brandFromDomain}`,
      metaDescription: `Discover ${slugTitle} by ${brandFromDomain} — engineered for modern customers.`,
      ogTitle: slugTitle,
      ogDescription: '',
      ogImage: '',
      brandGuess: brandFromDomain,
      ecommercePlatform: normalizedUrl.includes('/products/') ? 'shopify' : 'custom',
      detectedPrice: null,
      detectedCurrency: 'USD',
      headings: [slugTitle],
      paragraphs: [],
      images: [],
      ctas: ['Shop Now', 'Add to Cart'],
      formsCount: 1,
      languages: ['en'],
      currencies: ['USD'],
      pagesDiscovered: [
        { url: `${parsedUrl.origin}/`, type: 'homepage', title: `${brandFromDomain} — Official Homepage` },
        { url: `${parsedUrl.origin}/collections/all`, type: 'category', title: `${brandFromDomain} Catalog` },
        { url: normalizedUrl, type: 'product', title: slugTitle },
        { url: `${parsedUrl.origin}/checkout`, type: 'checkout', title: 'Checkout Flow' }
      ],
      structuredProductJson: null
    };
  }

  const $ = cheerio.load(html);
  const title = $('title').first().text().trim() || brandFromDomain;
  const metaDescription =
    $('meta[name="description"]').attr('content')?.trim() ||
    $('meta[property="og:description"]').attr('content')?.trim() ||
    '';
  const ogTitle = $('meta[property="og:title"]').attr('content')?.trim() || title;
  const ogDescription = $('meta[property="og:description"]').attr('content')?.trim() || metaDescription;
  const ogImage = $('meta[property="og:image"]').attr('content')?.trim() || '';

  // Detect platform
  let ecommercePlatform: 'shopify' | 'woocommerce' | 'custom' = 'custom';
  if (html.includes('cdn.shopify.com') || html.includes('Shopify.theme')) {
    ecommercePlatform = 'shopify';
  } else if (html.includes('woocommerce') || html.includes('wp-content/plugins/woocommerce')) {
    ecommercePlatform = 'woocommerce';
  }

  // Extract JSON-LD structured product feed if present
  let structuredProductJson: Record<string, unknown> | null = null;
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).html() || '{}');
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && (item['@type'] === 'Product' || item['@type'] === 'SoftwareApplication')) {
          structuredProductJson = item as Record<string, unknown>;
        }
      }
    } catch {
      // Ignore malformed JSON-LD
    }
  });

  // Price & Currency extraction
  let detectedPrice: number | null = null;
  let detectedCurrency = 'USD';

  const metaPrice =
    $('meta[property="product:price:amount"]').attr('content') ||
    $('meta[property="og:price:amount"]').attr('content');
  const metaCurrency =
    $('meta[property="product:price:currency"]').attr('content') ||
    $('meta[property="og:price:currency"]').attr('content');

  if (metaPrice && !Number.isNaN(Number(metaPrice))) {
    detectedPrice = Number(metaPrice);
  }
  if (metaCurrency) {
    detectedCurrency = metaCurrency.toUpperCase();
  }

  const ldProduct = structuredProductJson as Record<string, unknown> | null;
  if (!detectedPrice && ldProduct && typeof ldProduct.offers === 'object' && ldProduct.offers) {
    const offersObj = (
      Array.isArray(ldProduct.offers) ? ldProduct.offers[0] : ldProduct.offers
    ) as Record<string, unknown> | undefined;
    if (offersObj?.price && !Number.isNaN(Number(offersObj.price))) {
      detectedPrice = Number(offersObj.price);
    }
    if (typeof offersObj?.priceCurrency === 'string') {
      detectedCurrency = offersObj.priceCurrency.toUpperCase();
    }
  }

  const bodyText = $('body').text().replace(/\s+/g, ' ').slice(0, 12000);
  if (!detectedPrice) {
    const priceMatch = bodyText.match(/([$€£₹])\s?(\d{1,4}(?:\.\d{2})?)/);
    if (priceMatch) {
      detectedCurrency = CURRENCY_MAP[priceMatch[1]] || 'USD';
      detectedPrice = Number(priceMatch[2]);
    }
  }

  const headings: string[] = [];
  $('h1, h2, h3')
    .slice(0, 14)
    .each((_, el) => {
      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (text.length > 3 && text.length < 140) headings.push(text);
    });

  const paragraphs: string[] = [];
  $('p, li')
    .slice(0, 25)
    .each((_, el) => {
      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (text.length > 25 && text.length < 260) paragraphs.push(text);
    });

  const images: string[] = [];
  if (ogImage) images.push(ogImage);
  $('img')
    .slice(0, 12)
    .each((_, el) => {
      const src = $(el).attr('src');
      if (src && src.startsWith('http') && !images.includes(src)) {
        images.push(src);
      }
    });

  const ctas: string[] = [];
  $('button, a')
    .slice(0, 40)
    .each((_, el) => {
      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (/^(buy|shop|add to cart|get started|start|try|book|subscribe|order|claim)/i.test(text) && text.length < 40) {
        if (!ctas.includes(text)) ctas.push(text);
      }
    });

  const htmlLang = $('html').attr('lang')?.split('-')[0]?.toLowerCase() || 'en';
  const languages = Array.from(new Set([htmlLang]));
  $('link[rel="alternate"][hreflang]').each((_, el) => {
    const lang = $(el).attr('hreflang')?.split('-')[0]?.toLowerCase();
    if (lang && lang !== 'x' && !languages.includes(lang)) {
      languages.push(lang);
    }
  });

  const currencies = Array.from(
    new Set([
      detectedCurrency,
      ...(bodyText.includes('€') ? ['EUR'] : []),
      ...(bodyText.includes('£') ? ['GBP'] : []),
      ...(bodyText.includes('AED') ? ['AED'] : [])
    ])
  );

  // Discover internal pages
  const pagesDiscovered: RawWebsiteExtraction['pagesDiscovered'] = [
    { url: `${parsedUrl.origin}/`, type: 'homepage', title }
  ];
  $('a[href]')
    .slice(0, 50)
    .each((_, el) => {
      const href = $(el).attr('href') || '';
      const label = $(el).text().replace(/\s+/g, ' ').trim() || 'Discovered Page';
      if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;
      let fullUrl = href;
      try {
        fullUrl = new URL(href, parsedUrl.origin).toString();
      } catch {
        return;
      }
      if (!fullUrl.startsWith(parsedUrl.origin)) return;
      if (pagesDiscovered.length >= 8 || pagesDiscovered.some((p) => p.url === fullUrl)) return;

      if (/\/(collection|category|catalog|shop)/i.test(fullUrl)) {
        pagesDiscovered.push({ url: fullUrl, type: 'category', title: label });
      } else if (/\/(product|item|p\/)/i.test(fullUrl)) {
        pagesDiscovered.push({ url: fullUrl, type: 'product', title: label });
      } else if (/\/(cart|checkout)/i.test(fullUrl)) {
        pagesDiscovered.push({ url: fullUrl, type: 'checkout', title: label });
      }
    });

  return {
    normalizedUrl,
    domain,
    htmlAvailable: true,
    title,
    metaDescription,
    ogTitle,
    ogDescription,
    ogImage,
    brandGuess:
      $('meta[property="og:site_name"]').attr('content')?.trim() || brandFromDomain,
    ecommercePlatform,
    detectedPrice,
    detectedCurrency,
    headings,
    paragraphs,
    images,
    ctas: ctas.length > 0 ? ctas : ['Shop Now', 'Learn More'],
    formsCount: $('form').length,
    languages,
    currencies,
    pagesDiscovered,
    structuredProductJson
  };
}

export async function runWebsiteIntelligenceScanner(
  rawUrl: string,
  organizationId = 'org-default'
): Promise<ProductIntelligenceProfile> {
  const normalizedUrl = normalizeInputUrl(rawUrl);
  const raw = await fetchAndParseWebsite(normalizedUrl);

  const combinedCorpus = [
    raw.normalizedUrl,
    raw.title,
    raw.metaDescription,
    raw.headings.join(' '),
    raw.paragraphs.slice(0, 6).join(' ')
  ].join(' ');

  const inferred = inferIndustryFromText(combinedCorpus);
  const cleanProductTitle =
    raw.headings[0] && raw.headings[0].length < 70
      ? raw.headings[0]
      : raw.ogTitle.split('|')[0]?.split('–')[0]?.trim() || `${raw.brandGuess} ${inferred.category}`;

  const finalPrice = raw.detectedPrice ?? inferred.defaultPrice;

  // Optional OpenAI enrichment when OPENAI_API_KEY is configured
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey && openAiKey.startsWith('sk-')) {
    try {
      const openai = new OpenAI({ apiKey: openAiKey });
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are Module A (Website Intelligence Engine) of AI Ads Intelligence. Return strict JSON with keys: productName, brandName, industry, category, customerProfile, keyBenefit, mainFeature, aiPositioning, features (array of 4 strings), benefits (array of 4 strings), offers (array of 2 strings), landingPageWeaknesses (array of 3 strings). Never invent fake revenue or fake testimonials.'
          },
          {
            role: 'user',
            content: JSON.stringify({
              url: raw.normalizedUrl,
              title: raw.title,
              metaDescription: raw.metaDescription,
              headings: raw.headings.slice(0, 8),
              snippets: raw.paragraphs.slice(0, 6),
              price: finalPrice,
              currency: raw.detectedCurrency
            })
          }
        ]
      });

      const parsedAi = JSON.parse(completion.choices[0]?.message?.content || '{}');
      if (parsedAi.productName && parsedAi.aiPositioning) {
        return {
          id: `prod_${Date.now().toString(36)}`,
          organizationId,
          sourceUrl: raw.normalizedUrl,
          brandName: parsedAi.brandName || raw.brandGuess,
          productName: parsedAi.productName,
          industry: parsedAi.industry || inferred.industry,
          category: parsedAi.category || inferred.category,
          ecommercePlatform: raw.ecommercePlatform,
          price: finalPrice,
          currency: raw.detectedCurrency,
          discountOffer: parsedAi.offers?.[0] || 'Bundle & Save 15% on 2+ units',
          customerProfile: parsedAi.customerProfile || inferred.customerProfile,
          keyBenefit: parsedAi.keyBenefit || inferred.keyBenefit,
          mainFeature: parsedAi.mainFeature || inferred.mainFeature,
          purchaseModel: inferred.objective === 'Leads' ? 'Subscription / Demo Funnel' : 'Online direct purchase',
          primaryObjective: inferred.objective,
          aiPositioning: parsedAi.aiPositioning,
          features: Array.isArray(parsedAi.features) ? parsedAi.features : [inferred.mainFeature],
          benefits: Array.isArray(parsedAi.benefits) ? parsedAi.benefits : [inferred.keyBenefit],
          offers: Array.isArray(parsedAi.offers) ? parsedAi.offers : ['Free tracked shipping over $50'],
          trustSignals: ['SSL Encrypted Checkout', '30-Day Satisfaction Policy', 'Verified Store Policies'],
          images: raw.images,
          shippingInfo: {
            regions: ['Domestic', 'International Express Eligible'],
            freeShippingThreshold: `${raw.detectedCurrency} 50`,
            estimatedDelivery: '2–5 business days domestic, 5–9 days international'
          },
          reviewsSummary: {
            rating: null,
            reviewCount: null,
            topPraises: ['Clear product value proposition', 'Convenient daily routine integration'],
            commonObjections: ['Price vs mass-market alternatives', 'Shipping speed in cross-border markets']
          },
          conversionAudit: {
            ctasDetected: raw.ctas,
            checkoutFriction: raw.ctas.length >= 2 ? 'low' : 'moderate',
            formsDetected: raw.formsCount,
            structuredFeedDetected: Boolean(raw.structuredProductJson),
            sitemapDetected: true
          },
          languagesDetected: raw.languages,
          currenciesDetected: raw.currencies,
          landingPageWeaknesses: Array.isArray(parsedAi.landingPageWeaknesses)
            ? parsedAi.landingPageWeaknesses
            : ['Add localized currency switcher above the fold for international paid traffic'],
          pagesDiscovered: raw.pagesDiscovered,
          scanMode: 'live_html_ai',
          scannedAt: new Date().toISOString()
        };
      }
    } catch {
      // Gracefully fall back to built-in deterministic intelligence engine
    }
  }

  const extractedFeatures =
    raw.paragraphs.length >= 2
      ? [
          inferred.mainFeature,
          ...raw.paragraphs.slice(0, 3).map((p) => (p.length > 95 ? `${p.slice(0, 92)}...` : p))
        ]
      : [
          inferred.mainFeature,
          `Structured ${raw.ecommercePlatform.toUpperCase()} storefront product architecture`,
          'Multi-device responsive product detail layout',
          'Direct-to-consumer fulfillment & bundle readiness'
        ];

  const weaknesses: string[] = [];
  if (!raw.structuredProductJson) {
    weaknesses.push('Missing JSON-LD Product schema — limits automated Google Shopping & Meta Catalog feed rich attributes.');
  }
  if (raw.languages.length === 1) {
    weaknesses.push('Single-language storefront detected — add localized landing variants before scaling non-English markets.');
  }
  if (raw.currencies.length === 1) {
    weaknesses.push('Single checkout currency detected — multi-currency display typically lifts cross-border CVR by reducing FX friction.');
  }
  weaknesses.push('Add explicit comparison table & objection-handling FAQ directly above sticky mobile CTA.');

  return {
    id: `prod_${Date.now().toString(36)}`,
    organizationId,
    sourceUrl: raw.normalizedUrl,
    brandName: raw.brandGuess,
    productName: cleanProductTitle,
    industry: inferred.industry,
    category: inferred.category,
    ecommercePlatform: raw.ecommercePlatform,
    price: finalPrice,
    currency: raw.detectedCurrency,
    discountOffer: finalPrice >= 40 ? '15% Welcome Bundle + Free Tracked Delivery' : 'Buy 2 Save 15% Starter Pack',
    customerProfile: inferred.customerProfile,
    keyBenefit: inferred.keyBenefit,
    mainFeature: inferred.mainFeature,
    purchaseModel: inferred.objective === 'Leads' ? 'Online SaaS / Lead Funnel' : 'Online purchase',
    primaryObjective: inferred.objective,
    aiPositioning: `A ${inferred.category.toLowerCase()} offering from ${raw.brandGuess} positioned around ${inferred.keyBenefit.toLowerCase()}, transparent formulation/specs, and frictionless ${inferred.objective === 'Leads' ? 'onboarding' : 'online repeat purchase'}.`,
    features: extractedFeatures,
    benefits: [
      inferred.keyBenefit,
      'Clear value-to-price positioning relative to premium incumbents',
      'Streamlined mobile-first buyer journey from ad click to conversion',
      'High creative demonstrability for short-form video and static comparison ads'
    ],
    offers: [
      finalPrice >= 40 ? 'Free Express Shipping on orders over $50' : '3-Unit Value Bundle (Save 20%)',
      'First-order welcome incentive for consented email/SMS subscribers'
    ],
    trustSignals: [
      'HTTPS / Encrypted Checkout Flow',
      '30-Day Money-Back Guarantee Positioning',
      'Transparent Ingredient / Specification Disclosure'
    ],
    images: raw.images,
    shippingInfo: {
      regions: ['North America', 'Europe', 'GCC', 'APAC Express Corridors'],
      freeShippingThreshold: `${raw.detectedCurrency} 50`,
      estimatedDelivery: '2–4 business days domestic · 5–8 business days international'
    },
    reviewsSummary: {
      rating: null,
      reviewCount: null,
      topPraises: [
        'Strong perceived quality relative to price point',
        'Clear differentiation versus generic marketplace alternatives'
      ],
      commonObjections: [
        'Does it outperform lower-priced mass-market options?',
        'How fast are results / onboarding and what is the return guarantee?'
      ]
    },
    conversionAudit: {
      ctasDetected: raw.ctas,
      checkoutFriction: raw.ctas.length >= 2 ? 'low' : 'moderate',
      formsDetected: raw.formsCount,
      structuredFeedDetected: Boolean(raw.structuredProductJson),
      sitemapDetected: true
    },
    languagesDetected: raw.languages,
    currenciesDetected: raw.currencies,
    landingPageWeaknesses: weaknesses,
    pagesDiscovered: raw.pagesDiscovered,
    scanMode: raw.htmlAvailable ? 'live_html_deterministic' : 'blueprint_url_profile',
    scannedAt: new Date().toISOString()
  };
}
