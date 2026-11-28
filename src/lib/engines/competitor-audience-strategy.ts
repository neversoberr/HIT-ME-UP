import {
  AdvertisingStrategyPlan,
  AudienceSegment,
  CompetitorIntelligenceReport,
  CompetitorProfile,
  GlobalMarketReport,
  ProductIntelligenceProfile
} from '@/types/platform';

const STRICT_AD_DISCLOSURE =
  'Public ad library observation only — seeing an advertisement publicly never discloses actual spend, conversions, or ROAS. Metrics are never invented.';

export function runCompetitorIntelligence(
  product: ProductIntelligenceProfile,
  marketReport: GlobalMarketReport
): CompetitorIntelligenceReport {
  const topCountries = marketReport.markets.slice(0, 4).map((m) => m.countryCode);
  const basePrice = product.price || 39;
  const cat = product.category;

  const competitors: CompetitorProfile[] = [
    {
      id: `comp_${product.id}_1`,
      brand: `${cat} Prestige Lab (Tier-1 Incumbent)`,
      website: `https://prestige-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.example.com`,
      type: 'direct',
      countries: topCountries,
      competingProduct: `Clinical Grade ${cat} Concentrate`,
      price: Math.round(basePrice * 1.28),
      currency: product.currency,
      positioning: `Premium clinical ${cat.toLowerCase()} anchored on luxury packaging and specialist authority`,
      targetAudience: 'Affluent category enthusiasts willing to pay a 25–35% brand premium',
      emphasizedFeatures: ['Clinical framing', 'Luxury glass/packaging presentation', 'Editorial press badges'],
      promotedOffers: ['Complimentary sample on orders over $75', '10% first-order newsletter unlock'],
      landingPageJourney: 'Long-form editorial PDP → routine quiz upsell → cart drawer with tier progress bar',
      customerFeedbackSummary:
        'Praised for texture/build quality; frequent buyer pushback on high single-unit price for repeat monthly use.',
      differentiationOpportunity: `Position ${product.productName} as delivering comparable formulation/spec transparency at ${product.currency} ${basePrice} with clearer multi-unit bundle value.`,
      adExamples: [
        {
          id: `ad_${product.id}_1a`,
          network: 'meta',
          librarySource: 'Meta Ad Library (Public)',
          headline: `Why specialists switched to next-gen ${cat.toLowerCase()}`,
          primaryText: `Formulated for daily consistency without harsh trade-offs. Explore the routine behind verified customer reviews.`,
          offerAngle: 'Authority + Free Deluxe Sample Threshold',
          visualStyle: 'Studio macro demonstration + clean typography callouts (4:5 vertical)',
          objectionAddressed: 'Skepticism around whether premium formulations justify daily cost',
          landingPageStructure: 'Dedicated listicle advertorial ("5 Reasons...") bridging to flagship PDP',
          spendDisclosure: STRICT_AD_DISCLOSURE
        },
        {
          id: `ad_${product.id}_1b`,
          network: 'google',
          librarySource: 'Google Ads Transparency Center',
          headline: `Official ${cat} Formula — Free Shipping $75+`,
          primaryText: `Shop direct for authentic batches, 30-day guarantee, and flexible subscription cadence.`,
          offerAngle: 'High-intent Brand + Category Search Capture',
          visualStyle: 'Responsive Search + Merchant Shopping Feed Card',
          objectionAddressed: 'Counterfeit marketplace risk and shipping reliability',
          landingPageStructure: 'Direct flagship PDP with sticky variant selector',
          spendDisclosure: STRICT_AD_DISCLOSURE
        }
      ]
    },
    {
      id: `comp_${product.id}_2`,
      brand: `Everyday ${cat.split(' ')[0]} Co. (Mass-Value Challenger)`,
      website: `https://everyday-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.example.com`,
      type: 'direct',
      countries: ['US', 'GB', 'CA', 'AU'],
      competingProduct: `Essential Daily ${cat}`,
      price: Math.max(12, Math.round(basePrice * 0.65)),
      currency: product.currency,
      positioning: `Entry-level affordable ${cat.toLowerCase()} focused on stripped-back basics`,
      targetAudience: 'First-time budget shoppers and price-sensitive impulse buyers',
      emphasizedFeatures: ['Low entry price', 'Simple single-step usage', 'Fast marketplace checkout'],
      promotedOffers: ['Buy 3 Get 1 Free', '15% SMS discount'],
      landingPageJourney: 'Fast mobile PDP → 1-click bundle selector → express wallet checkout',
      customerFeedbackSummary:
        'Accessible price point, but reviews frequently cite basic concentration/specs and needing multiple add-on products.',
      differentiationOpportunity: `Highlight ${product.brandName}'s complete all-in-one ${product.mainFeature.toLowerCase()} so buyers avoid purchasing 3 separate budget items.`,
      adExamples: [
        {
          id: `ad_${product.id}_2a`,
          network: 'tiktok',
          librarySource: 'TikTok Creative Center (Public)',
          headline: `Stop overpaying for ${cat.toLowerCase()} routines`,
          primaryText: `3-second hook comparing shelf clutter vs. a streamlined daily essential under ${product.currency} ${Math.round(basePrice * 0.7)}.`,
          offerAngle: 'Price-disruption + Bundle Value',
          visualStyle: 'Creator-led Lo-Fi UGC bathroom/desk walkthrough with native captions',
          objectionAddressed: 'Price sensitivity and complicated multi-step routines',
          landingPageStructure: 'Mobile bundle builder landing page',
          spendDisclosure: STRICT_AD_DISCLOSURE
        }
      ]
    },
    {
      id: `comp_${product.id}_3`,
      brand: `Protocol ${cat.split(' ')[0]} Systems (Indirect Alternative)`,
      website: `https://protocol-alternative.example.com`,
      type: 'alternative',
      countries: ['US', 'DE', 'GB', 'SG'],
      competingProduct: `Subscription Membership / Multi-Step Kit`,
      price: Math.round(basePrice * 1.65),
      currency: product.currency,
      positioning: 'High-commitment subscription kit requiring mandatory monthly lock-in',
      targetAudience: 'Committed routine optimizers seeking guided personalization',
      emphasizedFeatures: ['Diagnostic onboarding quiz', 'Automated 30-day refills', 'Member portal'],
      promotedOffers: ['First month 25% off with subscription commitment'],
      landingPageJourney: '7-step diagnostic quiz → personalized bundle paywall',
      customerFeedbackSummary:
        'Strong onboarding personalization, but high complaint volume around subscription cancellation friction.',
      differentiationOpportunity: `Emphasize ${product.brandName}'s transparent one-time purchase option alongside optional, cancel-anytime replenishment.`,
      adExamples: [
        {
          id: `ad_${product.id}_3a`,
          network: 'meta',
          librarySource: 'Meta Ad Library (Public)',
          headline: 'Take the 60-Second Assessment',
          primaryText: 'Get matched to a custom protocol built around your goals and schedule.',
          offerAngle: 'Interactive Quiz Funnel + Intro Discount',
          visualStyle: 'Split-screen UI motion walkthrough + founder voiceover',
          objectionAddressed: 'Decision paralysis when choosing the right specification',
          landingPageStructure: 'Interactive quiz funnel with email capture',
          spendDisclosure: STRICT_AD_DISCLOSURE
        }
      ]
    }
  ];

  return {
    productId: product.id,
    competitors,
    creativePatternsWorthTesting: [
      'Us-vs-Them value matrix static creative (comparing all-in-one spec vs. buying 3 separate products)',
      'First-3-second tactile/visual product demonstration hook paired with clear price transparency',
      'Objection-crushing founder/specialist explainer addressing why mid-tier pricing delivers optimal ROI',
      'Dedicated comparison landing block above the fold for paid search and paid social clickers'
    ],
    opportunityRecommendations: [
      `Investigate differentiation through ${product.mainFeature.toLowerCase()} versus stripped-down budget rivals.`,
      `Test a crystal-clear product-benefit headline anchored on "${product.keyBenefit}".`,
      `Compare single-unit (${product.currency} ${basePrice}) vs. 2-unit & 3-unit tiered bundle offers to raise AOV above paid CPA.`,
      'Build dedicated creatives addressing the top two buyer objections: efficacy proof and no-lock-in purchase flexibility.'
    ],
    strictTransparencyNote: STRICT_AD_DISCLOSURE
  };
}

export function runAudienceIntelligence(
  product: ProductIntelligenceProfile,
  marketReport: GlobalMarketReport
): AudienceSegment[] {
  const countries = marketReport.markets.slice(0, 5).map((m) => m.countryCode);
  const cat = product.category;

  const buildPlatformMap = (
    interestCluster: string[],
    keywords: string[],
    isFirstParty = false
  ): AudienceSegment['platformTargeting'] => ({
    meta: {
      compatible: true,
      criteriaSummary: isFirstParty
        ? 'Consenting Customer List Custom Audience + 180-Day Purchasers (Exclude 14-Day Recent)'
        : `Advantage+ Audience seeded with ${interestCluster.slice(0, 2).join(', ')} + Engaged Shoppers`,
      targetingPayload: {
        geo_locations: { countries },
        age_min: 21,
        age_max: 55,
        flexible_spec: isFirstParty ? [{ custom_audiences: ['consented_first_party_buyers'] }] : [{ interests: interestCluster }]
      }
    },
    google: {
      compatible: true,
      criteriaSummary: isFirstParty
        ? 'Customer Match + Website Converters RLSA'
        : `Custom Intent Search Keywords (${keywords.slice(0, 3).join(', ')}) + In-Market ${cat}`,
      targetingPayload: {
        locations: countries,
        custom_intent_keywords: keywords,
        in_market_category: cat
      }
    },
    youtube: {
      compatible: true,
      criteriaSummary: `Custom Search IntentVideo Viewers (${keywords.slice(0, 2).join(', ')})`,
      targetingPayload: { locations: countries, intent_terms: keywords }
    },
    tiktok: {
      compatible: true,
      criteriaSummary: `Hashtag & Video Interaction (${interestCluster.slice(0, 2).join(', ')}) + High-Spending Power`,
      targetingPayload: { location_ids: countries, interest_keywords: interestCluster }
    },
    linkedin: {
      compatible: product.primaryObjective === 'Leads',
      criteriaSummary:
        product.primaryObjective === 'Leads'
          ? 'Job Function (Operations, Marketing, Leadership) + Company Size 11–500'
          : 'Broad professional contextual reach (secondary channel for consumer SKUs)',
      targetingPayload: { locales: countries, objective_fit: product.primaryObjective }
    },
    pinterest: {
      compatible: product.primaryObjective !== 'Leads',
      criteriaSummary: `Actalike + Discovery Search Keywords (${keywords.slice(0, 2).join(', ')})`,
      targetingPayload: { geos: countries, keywords }
    },
    reddit: {
      compatible: true,
      criteriaSummary: `Public Community & Keyword Contextual Targeting around ${cat} discussions`,
      targetingPayload: { communities_topic: cat, geos: countries }
    },
    snapchat: {
      compatible: product.primaryObjective !== 'Leads',
      criteriaSummary: `Lifestyle Category (${cat}) + Pixel Purchase Goal Optimization`,
      targetingPayload: { countries, lifestyle: interestCluster[0] }
    },
    x: {
      compatible: true,
      criteriaSummary: `Follower Lookalikes & Conversation Keywords (${keywords.slice(0, 2).join(', ')})`,
      targetingPayload: { countries, conversation_keywords: keywords }
    }
  });

  return [
    {
      id: `seg_${product.id}_1`,
      name: `Segment 1 — ${cat} Enthusiasts & Routine Upgraders`,
      description: `Consumers actively engaging with ${cat.toLowerCase()} education, product demonstrations, and daily routine upgrades.`,
      creativeOpportunity: 'education',
      countriesAvailable: countries,
      ageRange: '21–49',
      interests: [cat, 'Product Reviews', 'Daily Routines', 'Direct-to-Consumer Brands'],
      behaviours: ['Engaged online shoppers', 'Short-form video tutorial viewers'],
      intentKeywords: [`best ${cat.toLowerCase()}`, `${product.productName.toLowerCase()} review`, `daily ${cat.toLowerCase()} routine`],
      painPoints: ['Inconsistent results from generic alternatives', 'Overly complex multi-step routines'],
      objections: ['Will this fit seamlessly into my current daily workflow/routine?'],
      motivations: ['Visible/measurable daily improvement', 'Simplicity and reliability'],
      preferredLanguages: product.languagesDetected,
      devices: ['mobile', 'desktop'],
      recommendedAngles: ['Product demonstration', 'Product education', 'Lifestyle'],
      exclusions: ['30-day completed purchasers', 'Customer support portal visitors'],
      policyConsiderations: 'Permitted interest & contextual signals only. Zero sensitive personal health or protected-class inference.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        [cat, 'Daily Routine Optimization', 'Consumer Product Reviews'],
        [`best ${cat.toLowerCase()}`, `top rated ${cat.toLowerCase()}`, `${product.brandName.toLowerCase()}`]
      )
    },
    {
      id: `seg_${product.id}_2`,
      name: 'Segment 2 — Specification & Ingredient-Conscious Researchers',
      description: 'Analytical buyers comparing specifications, formulations, and verifiable build quality before purchasing.',
      creativeOpportunity: 'ingredients',
      countriesAvailable: countries,
      ageRange: '24–54',
      interests: ['Ingredient Transparency', 'Consumer Testing', `${cat} Formulation & Specs`],
      behaviours: ['Reads comparison guides', 'High dwell time on specification tabs'],
      intentKeywords: [
        `${cat.toLowerCase()} comparison`,
        `${product.mainFeature.split(' ').slice(0, 3).join(' ').toLowerCase()}`,
        `worth it ${cat.toLowerCase()}`
      ],
      painPoints: ['Vague marketing buzzwords from competitors', 'Hidden compromises in budget alternatives'],
      objections: ['Are the claimed specifications backed by transparent disclosure?'],
      motivations: ['Confidence in verified specs', 'Smart long-term value'],
      preferredLanguages: product.languagesDetected,
      devices: ['desktop', 'mobile'],
      recommendedAngles: ['Comparison', 'Expert-led', 'Problem–solution'],
      exclusions: ['Recent 14-day purchasers'],
      policyConsiderations: 'Ensure all comparative claims strictly cite factual specifications without unverified superiority claims.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        [`${cat} Research`, 'Quality & Specification Comparison', 'Informed Shoppers'],
        [`${cat.toLowerCase()} vs`, `clinical ${cat.toLowerCase()} specs`, `${product.productName.toLowerCase()}`]
      )
    },
    {
      id: `seg_${product.id}_3`,
      name: 'Segment 3 — Value & Bundle-Focused Buyers',
      description: 'High-intent shoppers comparing unit economics, multi-pack bundles, shipping thresholds, and guarantees.',
      creativeOpportunity: 'offers',
      countriesAvailable: countries,
      ageRange: '22–55',
      interests: ['Smart Shopping', 'Value Bundles', cat],
      behaviours: ['Cart initiators', 'Price-comparison searchers'],
      intentKeywords: [`${product.brandName.toLowerCase()} bundle`, `${cat.toLowerCase()} deal`, `buy ${cat.toLowerCase()} online`],
      painPoints: ['Surprise shipping fees at checkout', 'Overpriced luxury markups'],
      objections: ['Total landed price including shipping and return peace-of-mind'],
      motivations: ['Clear unit savings', 'Risk-free 30-day guarantee'],
      preferredLanguages: product.languagesDetected,
      devices: ['mobile', 'desktop'],
      recommendedAngles: ['Offer-led', 'Social proof', 'Comparison'],
      exclusions: ['Active subscribers'],
      policyConsiderations: 'Promotional discounts must match live landing page checkout pricing accurately.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        ['Online Value Shoppers', `${cat} Bundles`, 'Direct Storefront Buyers'],
        [`buy ${cat.toLowerCase()}`, `${cat.toLowerCase()} bundle offer`, `${product.brandName.toLowerCase()} discount`]
      )
    },
    {
      id: `seg_${product.id}_4`,
      name: 'Segment 4 — Consenting First-Party Customers & High-Intent Retargeting',
      description: 'Existing consenting buyers and product-page visitors eligible for replenishment, cross-sell, and retention.',
      creativeOpportunity: 'retention',
      countriesAvailable: countries,
      ageRange: '21–60',
      interests: ['First-Party Brand Customers'],
      behaviours: ['Past purchasers (30–180 days)', 'Checkout initiators (7 days)'],
      intentKeywords: [`${product.brandName.toLowerCase()} reorder`, `${product.productName.toLowerCase()} refill`],
      painPoints: ['Running out between restocks', 'Forgetting reorder timing'],
      objections: ['Do I need a multi-pack right now?'],
      motivations: ['Loyalty savings', 'Seamless restock'],
      preferredLanguages: product.languagesDetected,
      devices: ['mobile', 'desktop'],
      recommendedAngles: ['Offer-led', 'Social proof', 'Lifestyle'],
      exclusions: ['Opted-out privacy users', 'Unconsented tracking sessions'],
      policyConsiderations: 'Strictly gated by GDPR/CCPA consent flags before syncing to Customer Match or CAPI.',
      evidenceConfidence: 'moderate',
      platformTargeting: buildPlatformMap(['First-Party CRM'], [`${product.brandName.toLowerCase()}`], true)
    }
  ];
}

export function runAdvertisingStrategyEngine(
  product: ProductIntelligenceProfile,
  marketReport: GlobalMarketReport,
  segments: AudienceSegment[]
): AdvertisingStrategyPlan {
  const priorityMarkets = marketReport.markets.filter(
    (m) => m.recommendation === 'priority_launch' || m.recommendation === 'secondary_test'
  );
  const recommendedCount = Math.min(3, Math.max(1, priorityMarkets.length));

  return {
    id: `strat_${Date.now().toString(36)}`,
    productId: product.id,
    positioningStatement: `${product.productName} by ${product.brandName} delivers ${product.keyBenefit.toLowerCase()} powered by ${product.mainFeature.toLowerCase()} at an accessible ${product.currency} ${product.price} price point.`,
    primaryObjective: product.primaryObjective,
    secondaryObjectives: ['Website traffic', 'Engagement', 'Customer retention'],
    campaignStructureSummary: [
      {
        funnelStage: 'Prospecting (70% Budget)',
        adGroupStructure: `2–3 Ad Sets segmented by creative angle (${segments[0]?.name.split('—')[1]?.trim() || 'Core'} & ${segments[1]?.name.split('—')[1]?.trim() || 'Specs'})`,
        audienceStrategy: 'Broad / Platform-native intent seeded with public category signals; exclude 30-day buyers',
        creativeStrategy: '3 distinct formats per ad group (1 Static Value Matrix, 1 Reels/UGC Demo, 1 Carousel)',
        conversionEvent: product.primaryObjective === 'Leads' ? 'Qualified Lead' : 'Purchase'
      },
      {
        funnelStage: 'High-Intent Search & Shopping Capture (20% Budget)',
        adGroupStructure: 'Brand Protection + Non-Brand Problem/Category Intent Ad Groups',
        audienceStrategy: 'High-intent search queries & Merchant product feed shopping cards',
        creativeStrategy: 'Exact-price responsive search headlines + structured product feed assets',
        conversionEvent: product.primaryObjective === 'Leads' ? 'Submit Lead Form' : 'Purchase'
      },
      {
        funnelStage: 'Consented First-Party Retargeting & Retention (10% Budget)',
        adGroupStructure: 'Consolidated 14-Day Cart/PDP Visitors + 45-Day Replenishment Cohort',
        audienceStrategy: 'Consented pixel/CAPI events & first-party CRM segments',
        creativeStrategy: 'Objection-handling FAQ creative + verified bundle offer',
        conversionEvent: product.primaryObjective === 'Leads' ? 'Booked Demo' : 'Purchase'
      }
    ],
    messagingFramework: {
      problem: `Buyers in ${product.category.toLowerCase()} face either overpriced prestige markups or under-specified budget alternatives.`,
      productSolution: `${product.productName} combines ${product.mainFeature.toLowerCase()} in a streamlined daily format.`,
      mainBenefit: product.keyBenefit,
      evidence: `Transparent storefront specifications (${product.currency} ${product.price}), verified checkout guarantees, and observable product demonstration.`,
      differentiation: `Direct-to-customer unit economics (${product.discountOffer || 'bundle value'}) with zero forced subscription lock-in.`,
      offer: product.discountOffer || `Shop direct at ${product.currency} ${product.price} with bundle savings`,
      callToAction: product.primaryObjective === 'Leads' ? 'Get Started' : 'Shop Now'
    },
    testingStrategy: [
      {
        element: 'Headlines',
        hypothesis: 'Outcome-led headline vs. Specification-led headline will lift thumbstop & CTR by >18% without hurting CVR.',
        successMetric: 'CPA & Verified Conversion Rate (not raw CTR alone)',
        minimumSampleRule: 'Minimum 1,500 impressions and 25+ clicks per variant before directional pruning'
      },
      {
        element: 'Videos',
        hypothesis: '3-second tactile product demonstration hook outperforms talking-head intro on Meta Reels & TikTok.',
        successMetric: '3-Second Hook Rate + Cost per Purchase',
        minimumSampleRule: 'Run 7 days across identical audience pool'
      },
      {
        element: 'Offers',
        hypothesis: '2-Pack 15% Bundle increases AOV enough to expand allowable CPA headroom by 22%.',
        successMetric: 'Net Contribution ROAS & AOV',
        minimumSampleRule: '50 attributed checkout sessions per offer arm'
      },
      {
        element: 'Landing pages',
        hypothesis: 'Comparison PDP with sticky CTA outperforms generic homepage routing by >25% CVR.',
        successMetric: 'Landing-to-Purchase CVR',
        minimumSampleRule: '500 qualified paid sessions per URL'
      }
    ],
    angles: [
      {
        angleName: 'Problem–solution',
        message: `Eliminate guesswork in ${product.category.toLowerCase()} with ${product.productName}.`,
        hookExample: `Tired of choosing between $80 markups and watered-down formulas?`,
        proofRequired: 'Side-by-side factual specification breakdown from PDP'
      },
      {
        angleName: 'Product demonstration',
        message: `Show ${product.productName} in real-time use within the first 3 seconds.`,
        hookExample: `Watch how ${product.productName} works in a 15-second daily routine.`,
        proofRequired: 'Authentic unedited product footage (no misleading filters)'
      },
      {
        angleName: 'Social proof',
        message: 'Communicate verified buyer satisfaction and repeat-order trust signals.',
        hookExample: `Why everyday buyers are switching their ${product.category.toLowerCase()} routine to ${product.brandName}.`,
        proofRequired: 'Must strictly use genuine, verified customer reviews — never fabricated quotes'
      },
      {
        angleName: 'Product education',
        message: `Explain how ${product.mainFeature.toLowerCase()} delivers ${product.keyBenefit.toLowerCase()}.`,
        hookExample: `3 specifications that actually matter when buying ${product.category.toLowerCase()}.`,
        proofRequired: 'Verified product label / technical documentation'
      },
      {
        angleName: 'Comparison',
        message: `Contrast ${product.brandName}'s ${product.currency} ${product.price} value against legacy alternatives.`,
        hookExample: `One ${product.productName} vs. three overpriced shelf products.`,
        proofRequired: 'Objective price and feature comparison table'
      },
      {
        angleName: 'Offer-led',
        message: `Highlight real storefront offer: ${product.discountOffer || 'Multi-pack bundle savings'}.`,
        hookExample: `Unlock ${product.discountOffer || 'bundle value'} when ordering direct today.`,
        proofRequired: 'Checkout must honor exact advertised price & promo'
      },
      {
        angleName: 'Lifestyle',
        message: `Show ${product.productName} fitting effortlessly into modern daily life.`,
        hookExample: `Built for busy mornings — 30 seconds from shelf to done.`,
        proofRequired: 'Contextual product photography'
      },
      {
        angleName: 'Expert-led',
        message: 'Share clear formulation/engineering rationale from verified brand specialists.',
        hookExample: `Inside the specification choices behind ${product.productName}.`,
        proofRequired: 'Verified specialist credentials if cited'
      }
    ],
    recommendedDailyBudgetUsd: 300,
    recommendedMarketCount: recommendedCount,
    marketCountRationale: `Even if 5+ international markets look attractive, initial launch discipline recommends concentrating testing budget across ${recommendedCount} top-scoring markets (${priorityMarkets
      .slice(0, recommendedCount)
      .map((m) => m.countryCode)
      .join(', ')}) so each ad set exits learning phase cleanly before expanding.`
  };
}
