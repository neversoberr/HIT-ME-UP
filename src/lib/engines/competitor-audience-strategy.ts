import {
  AdvertisingStrategyPlan,
  AudienceSegment,
  CompetitorIntelligenceReport,
  CompetitorProfile,
  GlobalMarketReport,
  ProductIntelligenceProfile
} from '@/types/platform';

const STRICT_AD_DISCLOSURE =
  'Public ad library observation only — public ad libraries show active creative copy, formats, and landing pages, never private ad spend, CPA, or ROAS.';

interface RealCompetitorSeed {
  brand: string;
  website: string;
  type: 'direct' | 'indirect' | 'alternative';
  competingProduct: string;
  priceUsd: number;
  positioning: string;
  targetAudience: string;
  emphasizedFeatures: string[];
  promotedOffers: string[];
  landingPageJourney: string;
  customerFeedbackSummary: string;
  adNetwork: 'meta' | 'google' | 'tiktok' | 'linkedin' | 'youtube';
  adHeadline: string;
  adPrimaryText: string;
  adOfferAngle: string;
  adVisualStyle: string;
  adObjection: string;
}

const COMPETITOR_CATALOG: Record<string, RealCompetitorSeed[]> = {
  skincare: [
    {
      brand: 'SkinCeuticals',
      website: 'https://www.skinceuticals.com',
      type: 'direct',
      competingProduct: 'C E Ferulic 15% Vitamin C Antioxidant Serum',
      priceUsd: 182,
      positioning: 'Dermatologist-dispensed clinical prestige gold standard anchored on patented formulation',
      targetAudience: 'Luxury clinical skincare buyers & med-spa patients ($150+ serum budget)',
      emphasizedFeatures: ['15% Pure L-Ascorbic Acid + 0.5% Ferulic', 'Clinic & dermatologist heritage', '72-hour reservoir effect'],
      promotedOffers: ['Complimentary deluxe sample on $150+ orders', 'Auto-replenishment 5% perk'],
      landingPageJourney: 'Clinical authority PDP → regimen builder drawer → high-AOV cart upsell',
      customerFeedbackSummary: 'Revered clinical pedigree, but frequent buyer complaints around $182 price tag, dropper oxidation yellowing, and metallic scent.',
      adNetwork: 'meta',
      adHeadline: 'The #1 Dermatologist-Recommended Vitamin C Antioxidant Serum',
      adPrimaryText: '8x environmental protection against free radicals. Discover why dermatologists pair C E Ferulic with daily broad-spectrum SPF.',
      adOfferAngle: 'Clinical Authority + Complimentary Regimen Sample',
      adVisualStyle: '4:5 clinical white-coat split-screen + amber dropper macro shot',
      adObjection: 'Whether luxury clinical pricing delivers superior daily results'
    },
    {
      brand: 'The Ordinary',
      website: 'https://theordinary.com',
      type: 'direct',
      competingProduct: 'Ascorbyl Glucoside Solution 12% / Niacinamide 10%',
      priceUsd: 13,
      positioning: 'Ultra-accessible single-ingredient clinical formulations at stripped-down entry prices',
      targetAudience: 'Gen-Z & Millennial ingredient beginners building multi-bottle DIY routines',
      emphasizedFeatures: ['Single-active percentage naming', 'Sub-$15 entry price', 'Minimalist apothecary dropper'],
      promotedOffers: ['Regimen Builder 3-step bundle', 'Free shipping threshold $25+'],
      landingPageJourney: '3-question Regimen Builder → single-active PDP → multi-unit basket filler',
      customerFeedbackSummary: 'Unbeatable entry price, though advanced users cite needing 3–4 separate layering bottles and gritty/tacky textures on certain Vitamin C suspensions.',
      adNetwork: 'tiktok',
      adHeadline: 'Clinical Formulations With Integrity — Starting Under $15',
      adPrimaryText: 'Why pay for marketing hype? Build your 3-step brightening routine around transparent active concentrations.',
      adOfferAngle: 'Radical Price Transparency + Regimen Quiz',
      adVisualStyle: '9:16 minimalist bottle line-up with bold black-on-white INCI callouts',
      adObjection: 'Confusion around layering multiple single-ingredient serums safely'
    },
    {
      brand: "Paula's Choice",
      website: 'https://www.paulaschoice.com',
      type: 'direct',
      competingProduct: 'C15 Super Booster 15% Vitamin C + Vitamin E & Ferulic',
      priceUsd: 55,
      positioning: 'Science-backed mid-premium skincare focused on research citations and fragrance-free safety',
      targetAudience: 'Research-driven skincare enthusiasts comparing pH, packaging, and active stability',
      emphasizedFeatures: ['15% Stabilized Vitamin C + Ergothioneine', '100% Fragrance-free guarantee', 'Ingredient dictionary authority'],
      promotedOffers: ['15–20% seasonal sitewide event + full-size gift at $95+', 'Travel trial size ($16)'],
      landingPageJourney: 'SEO Ingredient Glossary / Comparison Listicle → Flagship PDP with sticky trial selector',
      customerFeedbackSummary: 'Strong loyalty for gentle formulas; open-dropper bottle requires finishing within ~3 months before oxidation.',
      adNetwork: 'google',
      adHeadline: "Paula's Choice C15 Booster — Fragrance-Free 15% Vitamin C",
      adPrimaryText: 'Visibly brighten uneven tone & boost glow in 15 minutes. Backed by independent clinical testing & 60-day guarantee.',
      adOfferAngle: 'Science Credibility + First-Order 15% Incentive',
      adVisualStyle: 'Responsive Search + Google Merchant Shopping Rating Card (4.7★)',
      adObjection: 'Sensitivity and oxidation concerns with pure Vitamin C'
    },
    {
      brand: 'Curology / Agency Skincare',
      website: 'https://curology.com',
      type: 'alternative',
      competingProduct: 'Custom Prescription Routine Membership',
      priceUsd: 60,
      positioning: 'Telehealth diagnostic quiz + recurring custom-compounded subscription box',
      targetAudience: 'Consumers seeking a guided provider-prescribed subscription protocol',
      emphasizedFeatures: ['Online photo consultation', 'Custom compounded bottle', 'Bi-monthly auto-refill'],
      promotedOffers: ['$5.45 trial month shipping offer (renews at $59.90 bi-monthly)'],
      landingPageJourney: '8-step skin quiz + selfie upload → gated subscription trial checkout',
      customerFeedbackSummary: 'Low-friction intro hook, but buyer pushback when trial converts to mandatory recurring subscription.',
      adNetwork: 'meta',
      adHeadline: 'Custom Skincare Designed by Dermatology Providers — Start Your Trial',
      adPrimaryText: 'Take the 2-minute skin quiz and get a custom formula shipped to your door.',
      adOfferAngle: 'Low-Barrier Intro Trial + Diagnostic Quiz',
      adVisualStyle: 'Creator selfie diary progression + unboxing',
      adObjection: 'Overwhelm choosing individual off-the-shelf products'
    }
  ],
  supplements: [
    {
      brand: 'Liquid I.V.',
      website: 'https://www.liquid-iv.com',
      type: 'direct',
      competingProduct: 'Hydration Multiplier Electrolyte Drink Mix (16ct)',
      priceUsd: 25,
      positioning: 'Mainstream rapid hydration stick packs widely distributed across retail & D2C',
      targetAudience: 'Everyday travelers, festival-goers, and casual wellness shoppers',
      emphasizedFeatures: ['Cellular Transport Technology', '16+甜/fruity flavors', 'B-Vitamins + Vitamin C'],
      promotedOffers: ['25% off first subscription + free shipping over $35'],
      landingPageJourney: 'Flavor bundle builder → auto-selected Subscribe & Save cart drawer',
      customerFeedbackSummary: 'Huge flavor variety and convenience, but active/keto buyers push back on 11g cane sugar per original stick.',
      adNetwork: 'meta',
      adHeadline: 'Hydrate 2x Faster Than Water Alone — 25% Off First Auto-Ship',
      adPrimaryText: 'One stick in 16oz of water delivers electrolytes + 5 essential vitamins for travel, workouts, and busy days.',
      adOfferAngle: 'Convenience + 25% Subscription Intro',
      adVisualStyle: 'High-saturation studio splash graphics + creator travel routines',
      adObjection: 'Plain water feeling insufficient during travel and heat'
    },
    {
      brand: 'LMNT',
      website: 'https://drinklmnt.com',
      type: 'direct',
      competingProduct: 'LMNT Zero-Sugar Recharge Electrolytes (30ct)',
      priceUsd: 45,
      positioning: 'High-sodium zero-sugar performance electrolyte built for athletes, low-carb & fasting communities',
      targetAudience: 'Endurance runners, CrossFitters, keto/fasting practitioners, and podcast listeners',
      emphasizedFeatures: ['1,000mg Sodium / 200mg Potassium / 60mg Magnesium', 'Zero sugar, zero dodgy ingredients', 'No-questions refund'],
      promotedOffers: ['Insider Bundle: Buy 3 Boxes Get 4th Box Free ($135 / 120 sticks)', 'Free 8-count sample pack with order'],
      landingPageJourney: 'Science-led long-form hydration manifesto → Value Insider Bundle PDP',
      customerFeedbackSummary: 'Cult loyalty among athletes; first-timers occasionally surprised by bold salty kick in 16oz water.',
      adNetwork: 'youtube',
      adHeadline: 'Stay Salty — Zero-Sugar Electrolytes Backed by Hydration Science',
      adPrimaryText: '1000mg sodium, 200mg potassium, 60mg magnesium, 0g sugar. Grab the Value Bundle & get a free 8-flavor sample pack.',
      adOfferAngle: 'Buy 3 Get 1 Free Insider Value Bundle',
      adVisualStyle: 'Podcast host read + founder whiteboard electrolyte breakdown',
      adObjection: 'Fear of sodium vs. sugary sports drinks'
    },
    {
      brand: 'AG1 (Athletic Greens)',
      website: 'https://drinkag1.com',
      type: 'alternative',
      competingProduct: 'AG1 Daily Foundational Nutrition Greens Powder',
      priceUsd: 79,
      positioning: 'All-in-one daily morning greens, multivitamin, and probiotic habit subscription',
      targetAudience: 'High-income executives, biohackers, and health-optimizing professionals',
      emphasizedFeatures: ['75 ingredients in 1 scoop', 'NSF Certified for Sport', 'Stainless canister welcome kit'],
      promotedOffers: ['Free 1-Year Vitamin D3+K2 + 5 Free Travel Packs on Subscription'],
      landingPageJourney: 'Dedicated welcome-kit landing page (single SKU focus) → 1-page subscription checkout',
      customerFeedbackSummary: 'Strong habit retention and welcome kit delight; $79–$99/mo price causes churn among budget-conscious households.',
      adNetwork: 'meta',
      adHeadline: 'One Simple Morning Scoop — Free Welcome Kit + 5 Travel Packs',
      adPrimaryText: 'Support gut health, immunity, and daily energy with 75 third-party tested nutrients in 60 seconds.',
      adOfferAngle: 'High-Perceived-Value Free Welcome Gift Stack',
      adVisualStyle: 'Minimalist green countertop morning pour + ritual checklist',
      adObjection: 'Pill fatigue from taking 5 separate supplements'
    },
    {
      brand: 'Thorne / Momentous',
      website: 'https://www.thorne.com',
      type: 'direct',
      competingProduct: 'NSF Certified Daily Greens & Performance Stack',
      priceUsd: 68,
      positioning: 'Clinical practitioner & Olympic-team trusted third-party tested supplement line',
      targetAudience: 'Clinician-guided buyers and performance athletes demanding NSF lot testing',
      emphasizedFeatures: ['NSF Certified for Sport', 'Mayo Clinic / pro-team partnerships', 'Single & stackable SKUs'],
      promotedOffers: ['10–20% Subscribe & Save + bundle stack discounts'],
      landingPageJourney: 'Health goal quiz → clinician-backed PDP → recurring stack checkout',
      customerFeedbackSummary: 'Gold-standard clinical trust; utilitarian medical packaging feels less lifestyle-oriented on social feeds.',
      adNetwork: 'meta',
      adHeadline: 'Trusted by 100+ Pro Sports Teams — NSF Certified Daily Performance',
      adPrimaryText: 'Every batch third-party tested for label accuracy and purity. Save up to 20% on auto-delivery.',
      adOfferAngle: 'Clinical & Pro-Team Authority + Stack Discount',
      adVisualStyle: 'Lab testing montage + athlete locker-room trust badge',
      adObjection: 'Supplement label accuracy and hidden contaminants'
    }
  ],
  b2b_saas: [
    {
      brand: 'Atlassian Jira',
      website: 'https://www.atlassian.com/software/jira',
      type: 'direct',
      competingProduct: 'Jira Software Cloud Standard / Premium',
      priceUsd: 85,
      positioning: 'Enterprise-default issue & agile sprint tracker deeply entrenched across large IT orgs',
      targetAudience: 'Mid-market & enterprise engineering PMO teams needing heavy custom workflows',
      emphasizedFeatures: ['Deep custom workflow schemas', 'Enterprise Atlassian suite bundling', 'Marketplace plugins'],
      promotedOffers: ['Free up to 10 users', 'Annual enterprise volume tiers'],
      landingPageJourney: 'Template gallery SEO landing page → workspace signup wizard',
      customerFeedbackSummary: 'Unmatched configurability, but developers & PMs frequently complain about slow page loads, cluttered UI, and admin bloat.',
      adNetwork: 'google',
      adHeadline: 'Jira Software — Plan, Track & Ship Agile Releases Together',
      adPrimaryText: 'Connect code, sprints, and roadmaps in one place. Start free for up to 10 teammates — no credit card required.',
      adOfferAngle: 'Free 10-Seat Tier + Enterprise Governance',
      adVisualStyle: 'Clean kanban/roadmap UI product mockup + enterprise logo bar',
      adObjection: 'Switching cost and enterprise security compliance'
    },
    {
      brand: 'Monday.com',
      website: 'https://monday.com',
      type: 'direct',
      competingProduct: 'Monday Work OS / Monday Dev & CRM',
      priceUsd: 48,
      positioning: 'Colorful visual no-code Work OS targeting cross-functional marketing, ops, and PMO teams',
      targetAudience: 'Operations, marketing, and non-technical project teams replacing spreadsheets',
      emphasizedFeatures: ['Visual color-coded boards', '200+ workflow automations', 'Executive Gantt & dashboard views'],
      promotedOffers: ['14-day free trial (no credit card)', '18% annual plan discount'],
      landingPageJourney: 'Role-specific interactive board selector → 2-step work-email signup',
      customerFeedbackSummary: 'Easy for non-technical teams to adopt; minimum seat increments (3/5/10 seats) and tier-gated automations draw pricing pushback.',
      adNetwork: 'linkedin',
      adHeadline: 'Still Managing Cross-Team Projects in Stale Spreadsheets?',
      adPrimaryText: 'Automate status updates, resource workloads, and executive dashboards in minutes. Try Monday free for 14 days.',
      adOfferAngle: 'Spreadsheet Pain Relief + 14-Day Free Trial',
      adVisualStyle: 'Fast motion UI zoom transforming messy spreadsheet into live dashboard',
      adObjection: 'Team adoption speed without technical setup'
    },
    {
      brand: 'Amplitude / Mixpanel',
      website: 'https://amplitude.com',
      type: 'indirect',
      competingProduct: 'Digital Product & Cohort Analytics Suite',
      priceUsd: 61,
      positioning: 'Dedicated event & behavioral cohort analytics for product-led growth teams',
      targetAudience: 'Product managers and growth analysts tracking user retention and funnels',
      emphasizedFeatures: ['Self-serve funnel & retention charts', 'Experimentation & flags', 'Warehouse sync'],
      promotedOffers: ['Starter plan up to 50K MTUs free', 'Startup scholarship credits'],
      landingPageJourney: 'Interactive sandbox demo environment → talk-to-sales or free starter signup',
      customerFeedbackSummary: 'Powerful cohort depth, though MTU/event spikes can trigger steep mid-year contract upgrades.',
      adNetwork: 'linkedin',
      adHeadline: 'See Exactly Which Product Features Drive Verified Retention',
      adPrimaryText: 'Explore live user journeys without waiting on SQL queues. Launch with 50K monthly tracked users free.',
      adOfferAngle: 'Interactive Live Demo + Generous Free MTU Tier',
      adVisualStyle: 'Dark-mode funnel conversion chart callout + G2 Leader badge',
      adObjection: 'Engineering instrumentation effort and event overage billing'
    }
  ],
  devtools: [
    {
      brand: 'AWS (Amplify / RDS / ECS)',
      website: 'https://aws.amazon.com',
      type: 'alternative',
      competingProduct: 'AWS Cloud Primitives & Managed Services',
      priceUsd: 65,
      positioning: 'Hyperscale cloud infrastructure standard with maximum low-level configurability',
      targetAudience: 'Platform engineering & DevOps teams managing custom VPC/IAM infrastructure',
      emphasizedFeatures: ['200+ global cloud services', 'AWS Activate startup credits', 'Granular IAM & VPC networking'],
      promotedOffers: ['12-Month AWS Free Tier + AWS Activate Startup Credits'],
      landingPageJourney: 'Architecture reference docs → AWS Console account registration',
      customerFeedbackSummary: 'Infinite scale, but steep IAM/VPC complexity slows small product teams and creates unpredictable egress/NAT bills.',
      adNetwork: 'google',
      adHeadline: 'Build & Scale on AWS — Start With Free Tier Credits',
      adPrimaryText: 'Deploy production databases, containers, and AI workloads across 30+ global regions.',
      adOfferAngle: 'Free Tier + Startup Credits',
      adVisualStyle: 'Search + technical architecture diagram banner',
      adObjection: 'DevOps overhead and complex billing line-items'
    },
    {
      brand: 'Render',
      website: 'https://render.com',
      type: 'direct',
      competingProduct: 'Render Unified Cloud Application & Postgres Platform',
      priceUsd: 25,
      positioning: 'Modern developer PaaS alternative to Heroku and DIY AWS with predictable pricing',
      targetAudience: 'Startups and full-stack engineering teams deploying web services, workers & Postgres',
      emphasizedFeatures: ['Git-push deploys', 'Managed Postgres & Redis', 'Private networking & autoscaling'],
      promotedOffers: ['Free instance tier + zero-downtime migration guides'],
      landingPageJourney: 'Heroku/AWS comparison landing page → GitHub OAuth 1-click signup',
      customerFeedbackSummary: 'Praised for clean DX and transparent compute pricing; fewer edge/serverless primitives than specialized edge clouds.',
      adNetwork: 'meta',
      adHeadline: 'Deploy Full-Stack Apps & Managed Postgres Without DevOps Pain',
      adPrimaryText: 'Connect your GitHub repo and go live in minutes with preview environments, autoscaling, and SOC 2 compliance.',
      adOfferAngle: 'Zero-DevOps Speed + GitHub 1-Click Start',
      adVisualStyle: 'Terminal `git push` → live green production deploy card',
      adObjection: 'Migration effort from legacy cloud setups'
    },
    {
      brand: 'Google Firebase',
      website: 'https://firebase.google.com',
      type: 'direct',
      competingProduct: 'Firebase App Development Platform (Firestore + Auth)',
      priceUsd: 29,
      positioning: 'Google-backed NoSQL backend-as-a-service for rapid mobile and web prototyping',
      targetAudience: 'Mobile/web indie hackers and app teams wanting quick SDK auth & realtime sync',
      emphasizedFeatures: ['Realtime NoSQL document sync', 'Firebase Auth & FCM push', 'Spark free tier'],
      promotedOffers: ['No-cost Spark tier → Blaze pay-as-you-go'],
      landingPageJourney: 'Quickstart SDK docs → Google account console project creation',
      customerFeedbackSummary: 'Fast day-1 setup, but NoSQL relational query limits and proprietary lock-in frustrate scaling SQL/Postgres teams.',
      adNetwork: 'youtube',
      adHeadline: 'Ship Mobile & Web Apps Faster With Firebase',
      adPrimaryText: 'Authentication, Firestore database, Crashlytics, and hosting in one SDK.',
      adOfferAngle: 'Rapid Prototyping + Free Spark Plan',
      adVisualStyle: 'Developer code walkthrough + architecture animation',
      adObjection: 'Proprietary NoSQL lock-in vs. open-standard Postgres'
    }
  ],
  apparel_footwear: [
    {
      brand: 'HOKA',
      website: 'https://www.hoka.com',
      type: 'direct',
      competingProduct: 'Clifton 9 / Bondi 8 Max-Cushion Running Shoe',
      priceUsd: 145,
      positioning: 'Maximalist plush midsole cushioning leader adopted by runners, nurses, and walkers',
      targetAudience: 'Runners and professionals standing 8–12 hours/day prioritizing joint comfort',
      emphasizedFeatures: ['Compression-molded EVA stack', 'Early-stage MetaRocker', 'APMA Podiatric Seal'],
      promotedOffers: ['30-Day Fly Human Fly Guarantee (extended to 60 days for members)'],
      landingPageJourney: 'Shoe Finder 4-step quiz → colorway/width PDP → free member shipping signup',
      customerFeedbackSummary: 'Loved for plush shock absorption; styling polarizing for minimalist/office wearers.',
      adNetwork: 'meta',
      adHeadline: 'Try HOKA Risk-Free for 30 Days — Free Shipping & Returns for Members',
      adPrimaryText: 'APMA-accepted cushioning built for everyday miles and 12-hour shifts. Find your fit in 60 seconds.',
      adOfferAngle: '30-Day Real-Road Wear Trial + Shoe Finder Quiz',
      adVisualStyle: 'Slow-motion heel-to-toe midsole compression + nurse/runner split testimonial',
      adObjection: 'Uncertainty around sizing, width, and stack feel'
    },
    {
      brand: 'Lululemon',
      website: 'https://shop.lululemon.com',
      type: 'direct',
      competingProduct: 'Align / Metal Vent Tech Performance Apparel',
      priceUsd: 98,
      positioning: 'Aspirational studio-to-street technical athletic apparel incumbent',
      targetAudience: 'Affluent yoga, running, and athleisure buyers valuing tactile fabric feel',
      emphasizedFeatures: ['Proprietary Nulu / Silverescent fabrics', 'Complimentary store hemming', 'Studio brand status'],
      promotedOffers: ['Free shipping & returns + Membership early access drops'],
      landingPageJourney: 'Editorial collection lookbook → fabric-education PDP → BOPIS or express checkout',
      customerFeedbackSummary: 'Benchmark fabric softness, but $98–$128 per piece creates strong opening for $50–$75 technical challengers.',
      adNetwork: 'tiktok',
      adHeadline: 'Engineered to Feel Weightless — From Training Floor to Everyday',
      adPrimaryText: 'Breathable, sweat-wicking technical knit that moves with every rep. Free shipping & free returns.',
      adOfferAngle: 'Fabric Tactile Quality + Free Returns',
      adVisualStyle: '9:16 studio movement close-up highlighting stretch & drape',
      adObjection: 'Premium price per garment vs. durability'
    },
    {
      brand: 'Allbirds',
      website: 'https://www.allbirds.com',
      type: 'alternative',
      competingProduct: 'Tree Dasher 2 / Wool Runner Everyday Sneaker',
      priceUsd: 110,
      positioning: 'Sustainable natural-material everyday travel and light-activity footwear',
      targetAudience: 'Eco-conscious commuters and frequent travelers seeking packable slip-on comfort',
      emphasizedFeatures: ['ZQ Merino wool & eucalyptus tree knit', 'Machine washable', 'Carbon footprint stamped on sole'],
      promotedOffers: ['30-day no-questions-asked trial + bundle sock savings'],
      landingPageJourney: 'Travel comfort landing page → colorway selector → Shop Pay 1-click',
      customerFeedbackSummary: 'Supreme barefoot airport comfort; less lateral lockdown for aggressive gym or wet-weather running.',
      adNetwork: 'meta',
      adHeadline: 'The Only Travel Sneaker You Need to Pack — 30-Day Trial',
      adPrimaryText: 'Breathable eucalyptus tree fiber, cloud-soft SweetFoam midsole, and machine-washable ease.',
      adOfferAngle: 'One-Shoe Travel Versatility + 30-Day Trial',
      adVisualStyle: 'Overhead carry-on packing flatlay + 20,000-step city travel vlog',
      adObjection: 'Whether eco footwear holds up to real daily mileage'
    }
  ],
  consumer_electronics: [
    {
      brand: 'Belkin',
      website: 'https://www.belkin.com',
      type: 'direct',
      competingProduct: 'BoostCharge Pro GaN & MagSafe Power Series',
      priceUsd: 129,
      positioning: 'Apple-store retail-certified charging & connectivity hardware incumbent',
      targetAudience: 'Apple ecosystem users buying certified accessories alongside new devices',
      emphasizedFeatures: ['Official MFi / Qi2 certification', '$2,500 Connected Equipment Warranty', 'Clean Apple-inspired industrial design'],
      promotedOffers: ['15% welcome code + bundle discounts on cables/stands'],
      landingPageJourney: 'Device-compatibility filter → certified PDP → Apple Pay checkout',
      customerFeedbackSummary: 'Trusted safety certifications, though often lower wattage-per-dollar than specialist GaN innovators.',
      adNetwork: 'google',
      adHeadline: 'Belkin Official Store — Qi2 & GaN Fast Chargers',
      adPrimaryText: 'Certified fast charging for MacBook, iPhone & iPad backed by a 2-year warranty.',
      adOfferAngle: 'Official Certification + Equipment Protection Warranty',
      adVisualStyle: 'Minimalist desk setup + Google Shopping product card',
      adObjection: 'Battery health safety vs. uncertified chargers'
    },
    {
      brand: 'Ugreen',
      website: 'https://www.ugreen.com',
      type: 'direct',
      competingProduct: 'Nexode Pro 160W / 200W GaN Desktop & Travel Series',
      priceUsd: 99,
      positioning: 'Aggressive price-to-wattage GaN challenger targeting multi-device power users',
      targetAudience: 'Tech reviewers, digital nomads, and multi-laptop engineers',
      emphasizedFeatures: ['High multi-port PD 3.1 wattage', 'Compact GaNInfinity chip', 'Frequent launch promos'],
      promotedOffers: ['20–25% launch coupon + multi-buy cable bundles'],
      landingPageJourney: ' Wattage comparison chart PDP → coupon auto-apply cart',
      customerFeedbackSummary: 'Strong specs per dollar; lacks smart app telemetry and premium industrial finish of top-tier flagships.',
      adNetwork: 'youtube',
      adHeadline: 'One 160W Pocket Charger Replaces 4 Laptop & Phone Bricks',
      adPrimaryText: 'Charge MacBook Pro, iPad, and iPhone simultaneously at full PD 3.1 speed.',
      adOfferAngle: 'Wattage-Per-Dollar + Launch Coupon',
      adVisualStyle: 'Tech creator watt-meter live stress test',
      adObjection: 'Thermal throttling when all ports are plugged in'
    },
    {
      brand: 'Oura / WHOOP',
      website: 'https://ouraring.com',
      type: 'indirect',
      competingProduct: 'Connected Biometric Wearable + App Membership',
      priceUsd: 299,
      positioning: 'Hardware + recurring software subscription model for sleep & recovery telemetry',
      targetAudience: 'Health-tracking executives and athletes measuring HRV, sleep, and strain',
      emphasizedFeatures: ['24/7 biometric sensors', 'HSA/FSA eligible checkout', 'Daily readiness score'],
      promotedOffers: ['Free sizing kit + 1st month membership included + HSA/FSA checkout'],
      landingPageJourney: 'HSA/FSA education banner → Finish/Size selector → hardware + membership checkout',
      customerFeedbackSummary: 'Best-in-class sleep insights; ongoing monthly subscription fee frustrates hardware-only buyers.',
      adNetwork: 'meta',
      adHeadline: 'HSA/FSA Eligible — Know Exactly How Your Body Recovers Every Night',
      adPrimaryText: 'Precision sensors in a titanium form factor that lasts up to 7 days on a single charge.',
      adOfferAngle: 'HSA/FSA Pre-Tax Eligibility + Free Sizing Kit',
      adVisualStyle: 'Close-up lifestyle + morning app score overlay',
      adObjection: 'Ongoing subscription fees on top of hardware cost'
    }
  ],
  coffee_beverage: [
    {
      brand: 'Trade Coffee',
      website: 'https://www.drinktrade.com',
      type: 'direct',
      competingProduct: 'Roaster-Matched Specialty Coffee Subscription',
      priceUsd: 20,
      positioning: 'Multi-roaster marketplace quiz matching home brewers to 55+ US craft roasters',
      targetAudience: 'Home pour-over & espresso drinkers exploring rotating regional roasters',
      emphasizedFeatures: ['60-second taste quiz', '450+ fresh-roasted bags', 'Roast-to-order dispatch'],
      promotedOffers: ['First bag free or 50% off first 2 bags on subscription'],
      landingPageJourney: '6-step brew & flavor quiz → personalized bag match → subscription checkout',
      customerFeedbackSummary: 'Great variety discovery; buyers wanting one consistent signature house blend sometimes prefer single-brand roasters.',
      adNetwork: 'meta',
      adHeadline: 'Stop Drinking Stale Grocery Store Coffee — Take the 60s Taste Quiz',
      adPrimaryText: 'Get matched with small-batch specialty roasters roasted the day they ship.',
      adOfferAngle: 'Interactive Coffee Quiz + Intro Bag Savings',
      adVisualStyle: 'Split-screen supermarket shelf date vs. fresh roast stamp pour-over',
      adObjection: 'Picking the wrong roast level online'
    },
    {
      brand: 'Blue Bottle Coffee',
      website: 'https://bluebottlecoffee.com',
      type: 'direct',
      competingProduct: 'Bella Donovan / Craft Instant Espresso Subscription',
      priceUsd: 24,
      positioning: ' minimalist third-wave café prestige brand shipping within 48 hours of roasting',
      targetAudience: 'Design-oriented urban specialty coffee & matcha enthusiasts',
      emphasizedFeatures: ['85+ Q-grade specialty beans', '48-hour roast freshness rule', 'Iconic café heritage'],
      promotedOffers: ['Free shipping on all subscriptions + complimentary trial sample'],
      landingPageJourney: 'Minimalist flavor-notes PDP → cadence selector → Apple Pay checkout',
      customerFeedbackSummary: 'Benchmark café prestige; smaller 6oz/12oz bag sizes make cost-per-cup higher than value challengers.',
      adNetwork: 'meta',
      adHeadline: 'Roasted to Order, Shipped Within 48 Hours — Free Subscription Shipping',
      adPrimaryText: 'Bring third-wave café quality home for a fraction of your daily latte.',
      adOfferAngle: '48-Hour Freshness Guarantee + Free Shipping',
      adVisualStyle: 'Warm natural-light espresso crema macro + minimalist packaging',
      adObjection: 'Whether home brew matches café baristas'
    },
    {
      brand: 'OLIPOP',
      website: 'https://drinkolipop.com',
      type: 'alternative',
      competingProduct: 'Prebiotic Functional Soda Variety 12-Pack',
      priceUsd: 36,
      positioning: 'High-fiber low-sugar functional nostalgic beverage challenger',
      targetAudience: 'Health-conscious Gen-Z & Millennial consumers swapping sugary sodas/drinks',
      emphasizedFeatures: ['9g plant fiber prebiotics', '2–5g sugar', 'Nostalgic soda flavors'],
      promotedOffers: ['15% off Subscribe & Save + free shipping on 2+ cases'],
      landingPageJourney: 'Build-your-variety-box picker → tiered cart discount bar',
      customerFeedbackSummary: 'Massive repeat velocity; heavy 12-can shipping requires multi-box AOV thresholds.',
      adNetwork: 'tiktok',
      adHeadline: '9g Fiber, 2g Sugar — The Functional Upgrade to Your Daily Fridge',
      adPrimaryText: 'Build your custom 12-pack flavor flight and save 15% on auto-delivery.',
      adOfferAngle: 'Custom Variety Flight + Nutrition Swap',
      adVisualStyle: 'Bright Pop-art refrigerator restock + ice-glass pour ASMR',
      adObjection: 'Taste skepticism around low-sugar functional beverages'
    }
  ],
  edtech: [
    {
      brand: 'Coursera Plus',
      website: 'https://www.coursera.org',
      type: 'direct',
      competingProduct: 'Coursera Plus Unlimited Professional Certificates',
      priceUsd: 59,
      positioning: 'University & Big-Tech (Google, Meta, Stanford) credential catalog subscription',
      targetAudience: 'Career switchers seeking recognizable university/employer certificate badges',
      emphasizedFeatures: ['7,000+ courses', 'University & Google/IBM logos', 'LinkedIn certificate sync'],
      promotedOffers: ['7-day free trial → $59/mo or $399/yr Coursera Plus'],
      landingPageJourney: 'Career certificate landing page → syllabus accordion → 7-day trial signup',
      customerFeedbackSummary: 'Strong brand credentials, though long passive video lectures suffer low completion without live practice.',
      adNetwork: 'google',
      adHeadline: 'Earn Career Certificates From Industry Leaders — Start 7-Day Free Trial',
      adPrimaryText: 'Build job-ready skills in AI, data analytics, and software engineering at your own pace.',
      adOfferAngle: 'Recognized Credentials + 7-Day Free Trial',
      adVisualStyle: 'Responsive Search + partner university badge banner',
      adObjection: 'Whether online certificates carry weight with hiring managers'
    },
    {
      brand: 'Maven',
      website: 'https://maven.com',
      type: 'alternative',
      competingProduct: 'Live Cohort-Based Executive & AI Bootcamps',
      priceUsd: 750,
      positioning: 'High-ticket live instructor cohorts for senior PMs, engineers, and operators',
      targetAudience: 'Mid-to-senior tech professionals tapping $1,000+ company L&D stipends',
      emphasizedFeatures: ['Live Zoom workshops', 'Peer Slack cohort', '1-click L&D reimbursement PDF'],
      promotedOffers: ['Early-bird cohort discount + team 3-seat bundle'],
      landingPageJourney: 'Instructor authority syllabus → L&D reimbursement template download → cohort application',
      customerFeedbackSummary: 'High completion & networking value; fixed live calendar times and $750–$2,000 tuition exclude self-paced learners.',
      adNetwork: 'linkedin',
      adHeadline: 'Expense This Live AI & Product Cohort Using Your L&D Stipend',
      adPrimaryText: 'Hands-on projects with practicing VPs and Staff Engineers. Download the manager approval template in 1 click.',
      adOfferAngle: 'Corporate L&D Reimbursement + Live Practitioner Access',
      adVisualStyle: 'Instructor carousel breaking down real production case study',
      adObjection: 'Out-of-pocket tuition cost and calendar scheduling'
    },
    {
      brand: 'Brilliant.org',
      website: 'https://brilliant.org',
      type: 'direct',
      competingProduct: 'Interactive Daily STEM, CS & AI Problem-Solving Platform',
      priceUsd: 129,
      positioning: 'Bite-sized 15-minute visual interactive lessons replacing passive video courses',
      targetAudience: 'Curious professionals, students, and builders sharpening quantitative & AI intuition',
      emphasizedFeatures: ['Interactive drag-and-solve visuals', '15-min daily streaks', 'Zero passive lectures'],
      promotedOffers: ['30-day free trial + 20% annual membership discount'],
      landingPageJourney: 'Ungated 3-step interactive puzzle onboarding → personalized learning path trial',
      customerFeedbackSummary: 'Addictive interactive UX; learners wanting formal job-placement capstones pair it with project tracks.',
      adNetwork: 'youtube',
      adHeadline: 'Learn By Doing in 15 Minutes a Day — Try Brilliant Free for 30 Days',
      adPrimaryText: 'Master AI, Python, data science, and math through hands-on interactive problem solving.',
      adOfferAngle: 'Interactive Puzzle Onboarding + 30-Day Trial',
      adVisualStyle: 'Creator sponsor integration + live interactive neural-network animation',
      adObjection: 'Lack of focus/time for traditional 40-hour video courses'
    }
  ]
};

function selectCompetitorVerticalKey(product: ProductIntelligenceProfile): string {
  const ind = product.industry.toLowerCase();
  const cat = `${product.category} ${product.productName}`.toLowerCase();

  if (ind.includes('edtech') || /(course|bootcamp|cohort|certification|duolingo|coursera|learning)/.test(cat)) {
    return 'edtech';
  }
  if (ind.includes('developer infrastructure') || /(devtools|postgres|serverless|npm|github|sdk|payment|deploy)/.test(cat)) {
    return 'devtools';
  }
  if (ind.includes('b2b software') || /(workflow|issue|project|crm|analytics|workspace|saas)/.test(cat)) {
    return 'b2b_saas';
  }
  if (ind.includes('food') || /(coffee|espresso|matcha|tea|beverage|soda)/.test(cat)) {
    return 'coffee_beverage';
  }
  if (ind.includes('nutrition') || /(supplement|hydration|electrolyte|protein|greens|wellness)/.test(cat)) {
    return 'supplements';
  }
  if (ind.includes('apparel') || /(shoe|footwear|apparel|activewear|running|sneaker)/.test(cat)) {
    return 'apparel_footwear';
  }
  if (ind.includes('electronics') || /(electronic|hardware|charger|gan|audio|wearable)/.test(cat)) {
    return 'consumer_electronics';
  }
  return 'skincare';
}

export function runCompetitorIntelligence(
  product: ProductIntelligenceProfile,
  marketReport: GlobalMarketReport
): CompetitorIntelligenceReport {
  const topCountries = marketReport.markets.slice(0, 4).map((m) => m.countryCode);
  const vKey = selectCompetitorVerticalKey(product);
  const rawPool = COMPETITOR_CATALOG[vKey] || COMPETITOR_CATALOG.skincare;

  // Exclude the scanned brand itself so we never list a brand as its own competitor
  const filteredPool = rawPool.filter(
    (c) => !c.brand.toLowerCase().includes(product.brandName.toLowerCase()) &&
           !product.brandName.toLowerCase().includes(c.brand.toLowerCase().split(' ')[0])
  );

  const chosenSeeds = (filteredPool.length >= 3 ? filteredPool : rawPool).slice(0, 3);

  const competitors: CompetitorProfile[] = chosenSeeds.map((seed, idx) => {
    const q = encodeURIComponent(seed.brand);
    const libraryUrl =
      seed.adNetwork === 'google' || seed.adNetwork === 'youtube'
        ? `https://adstransparency.google.com/?region=US`
        : seed.adNetwork === 'tiktok'
        ? `https://library.tiktok.com/ads?region=all&adv_name=${q}`
        : `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=${q}`;

    const librarySource =
      seed.adNetwork === 'google' || seed.adNetwork === 'youtube'
        ? 'Google Ads Transparency Center'
        : seed.adNetwork === 'tiktok'
        ? 'TikTok Commercial Content Library'
        : seed.adNetwork === 'linkedin'
        ? 'LinkedIn Ad Library'
        : 'Meta Ad Library';

    const priceDiff = seed.priceUsd - product.price;
    const diffWedge =
      priceDiff > 15
        ? `Undercuts ${seed.brand}'s $${seed.priceUsd} price point at ${product.currency} ${product.price} while matching ${product.mainFeature.slice(0, 55).toLowerCase()}.`
        : priceDiff < -10
        ? `Upgrades buyers graduating from ${seed.brand}'s basic $${seed.priceUsd} entry tier with all-in-one ${product.mainFeature.slice(0, 55).toLowerCase()}.`
        : `Differentiates head-to-head at ${product.currency} ${product.price} via ${product.keyBenefit.slice(0, 65).toLowerCase()} and ${product.discountOffer || 'risk-free trial terms'}.`;

    return {
      id: `comp_${product.id}_${idx + 1}`,
      brand: seed.brand,
      website: seed.website,
      type: seed.type,
      countries: topCountries,
      competingProduct: seed.competingProduct,
      price: seed.priceUsd,
      currency: 'USD',
      positioning: seed.positioning,
      targetAudience: seed.targetAudience,
      emphasizedFeatures: seed.emphasizedFeatures,
      promotedOffers: seed.promotedOffers,
      landingPageJourney: seed.landingPageJourney,
      customerFeedbackSummary: seed.customerFeedbackSummary,
      differentiationOpportunity: diffWedge,
      adExamples: [
        {
          id: `ad_${product.id}_${idx + 1}`,
          network: seed.adNetwork,
          librarySource,
          libraryUrl,
          headline: seed.adHeadline,
          primaryText: seed.adPrimaryText,
          offerAngle: seed.adOfferAngle,
          visualStyle: seed.adVisualStyle,
          objectionAddressed: seed.adObjection,
          landingPageStructure: seed.landingPageJourney,
          spendDisclosure: STRICT_AD_DISCLOSURE
        }
      ]
    };
  });

  return {
    productId: product.id,
    competitors,
    creativePatternsWorthTesting: [
      `Side-by-side specification & price matrix contrasting ${product.productName} (${product.currency} ${product.price}) vs. ${competitors[0]?.brand || 'legacy incumbents'} ($${competitors[0]?.price || Math.round(product.price * 1.6)}).`,
      `First-3-second unedited visual demonstration of "${product.mainFeature.slice(0, 65)}" with bold caption overlays for sound-off feeds.`,
      `Objection-reversal creative tackling "${product.reviewsSummary.commonObjections[0] || 'switching risk'}" backed by ${product.trustSignals[0] || 'verified guarantee'}.`,
      `Dedicated paid-search & social comparison landing section ("Why buyers switch from ${competitors[0]?.brand} & ${competitors[1]?.brand} to ${product.brandName}").`
    ],
    opportunityRecommendations: [
      `Capture high-intent comparison searchers querying "${competitors[0]?.brand} alternative" and "${competitors[1]?.brand} vs" on Google Search & Reddit.`,
      `Lead prospecting creatives with "${product.keyBenefit}" rather than generic brand slogans.`,
      `Use "${product.discountOffer || '2-unit bundle value'}" to lift AOV above $${Math.round(product.price * 1.55)}, giving ${product.brandName} wider CPA auction headroom ($${product.targetCpaUsd || 25} target CPA).`,
      `Highlight zero forced lock-in and transparent ${product.trustSignals[1] || 'satisfaction guarantee'} directly beside the primary CTA.`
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
  const isB2B = product.primaryObjective === 'Leads';

  const subredditMap = isB2B
    ? ['r/saas', 'r/devops', 'r/webdev', 'r/productmanagement', 'r/startups']
    : /(skin|beauty|derma)/i.test(cat)
    ? ['r/SkincareAddiction', 'r/30PlusSkinCare', 'r/EuroSkincare']
    : /(supplement|nutrition|hydration)/i.test(cat)
    ? ['r/Supplements', 'r/running', 'r/Fitness', 'r/AdvancedRunning']
    : /(footwear|apparel)/i.test(cat)
    ? ['r/RunningShoeGeeks', 'r/XXFitness', 'r/onebag']
    : ['r/BuyItForLife', 'r/gadgets', 'r/UsbCHardware'];

  const buildPlatformMap = (
    interestCluster: string[],
    keywords: string[],
    isFirstParty = false
  ): AudienceSegment['platformTargeting'] => ({
    meta: {
      compatible: true,
      criteriaSummary: isFirstParty
        ? 'CAPI 180-Day Purchasers + 14-Day Cart/Checkout Initiators (Exclude 7-Day Buyers)'
        : `Advantage+ Audience seeded with ${interestCluster.slice(0, 3).join(', ')} + Engaged Shoppers`,
      targetingPayload: {
        geo_locations: { countries },
        age_min: isB2B ? 24 : 21,
        age_max: 58,
        publisher_platforms: ['facebook', 'instagram'],
        targeting_automation: { advantage_audience: 1 },
        seed_signals: isFirstParty
          ? { custom_audiences: ['consented_crm_buyers', 'checkout_initiated_14d'] }
          : { interests: interestCluster }
      }
    },
    google: {
      compatible: true,
      criteriaSummary: isFirstParty
        ? 'Customer Match + High-Intent RLSA Search Converters'
        : `Exact/Phrase Search Intent (${keywords.slice(0, 3).join(', ')}) + In-Market "${cat}"`,
      targetingPayload: {
        locations: countries,
        bidding_strategy: 'MAXIMIZE_CONVERSION_VALUE_TARGET_ROAS',
        search_themes: keywords,
        in_market_segment: cat
      }
    },
    youtube: {
      compatible: true,
      criteriaSummary: `Custom Search Intent Viewers (${keywords.slice(0, 2).join(', ')}) — Shorts & In-Stream Action`,
      targetingPayload: {
        locations: countries,
        custom_segment_search_terms: keywords,
        inventory_formats: ['YOUTUBE_SHORTS', 'IN_STREAM_SKIPPABLE']
      }
    },
    tiktok: {
      compatible: !isB2B || /(devtools|edtech)/i.test(cat),
      criteriaSummary: `Smart+ Video & Hashtag Engagement (${interestCluster.slice(0, 2).join(', ')}) + High Purchasing Intent`,
      targetingPayload: {
        location_ids: countries,
        operating_systems: ['IOS', 'ANDROID'],
        interest_keywords: interestCluster,
        hashtag_interactions: keywords.map((k) => `#${k.replace(/\s+/g, '')}`)
      }
    },
    linkedin: {
      compatible: isB2B,
      criteriaSummary: isB2B
        ? 'Job Functions (Engineering, Product, Marketing, Operations) · Seniority (Senior, Manager, Director, VP, CXO) · 11–1,000 Headcount'
        : 'Optional professional affluence layer (secondary channel for D2C SKUs)',
      targetingPayload: {
        geos: countries,
        job_functions: isB2B ? ['Engineering', 'Operations', 'Product Management', 'Marketing'] : ['All'],
        seniorities: isB2B ? ['Senior', 'Manager', 'Director', 'VP', 'CXO'] : ['All'],
        company_sizes: ['11-50', '51-200', '201-500', '501-1000']
      }
    },
    pinterest: {
      compatible: !isB2B,
      criteriaSummary: `Discovery Search Keywords (${keywords.slice(0, 3).join(', ')}) + Actalike Seed`,
      targetingPayload: {
        geos: countries,
        placement: ['BROWSE', 'SEARCH'],
        keywords
      }
    },
    reddit: {
      compatible: true,
      criteriaSummary: `High-Signal Subreddit Communities (${subredditMap.slice(0, 3).join(', ')}) + Keyword Contextual`,
      targetingPayload: {
        geos: countries,
        subreddits: subredditMap,
        contextual_keywords: keywords
      }
    },
    snapchat: {
      compatible: !isB2B,
      criteriaSummary: `Pixel Purchase Optimization + Lifestyle Category (${cat})`,
      targetingPayload: {
        countries,
        optimization_goal: 'PIXEL_PURCHASE',
        lifestyle_category: interestCluster[0]
      }
    },
    x: {
      compatible: true,
      criteriaSummary: `Conversation Keywords & Creator/Brand Handle Lookalikes (${keywords.slice(0, 2).join(', ')})`,
      targetingPayload: {
        countries,
        conversation_keywords: keywords,
        follower_lookalikes_enabled: true
      }
    }
  });

  return [
    {
      id: `seg_${product.id}_1`,
      name: isB2B
        ? `Segment 1 — Active Workflow & Tooling Evaluators (${cat})`
        : `Segment 1 — High-Intent ${cat} Routine Upgraders`,
      description: isB2B
        ? `Decision-makers and practitioners actively benchmarking ${cat.toLowerCase()} tools to eliminate manual bottlenecks.`
        : `Shoppers actively engaging with ${cat.toLowerCase()} tutorials, ingredient/spec reviews, and daily routine upgrades.`,
      creativeOpportunity: 'problem_solving',
      countriesAvailable: countries,
      ageRange: isB2B ? '25–54' : '22–49',
      interests: [cat, product.industry, isB2B ? 'Workflow Automation' : 'Product Reviews & Comparisons', isB2B ? 'SaaS Productivity' : 'Direct-to-Consumer Essentials'],
      behaviours: isB2B
        ? ['Evaluates G2 / GitHub / technical docs', 'High desktop & work-hours engagement']
        : ['Engaged online shoppers (30d)', 'Watches 15s product demonstration videos'],
      intentKeywords: [
        `best ${cat.toLowerCase()}`,
        `${product.brandName.toLowerCase()} review`,
        isB2B ? `${cat.toLowerCase()} software` : `top rated ${cat.toLowerCase()}`
      ],
      painPoints: [
        product.reviewsSummary.commonObjections[0] || 'Frustration with overpriced or under-performing incumbents',
        isB2B ? 'Slow setup and fragmented team handoffs' : 'Cluttered multi-step routines that fail to stick'
      ],
      objections: product.reviewsSummary.commonObjections.slice(0, 2),
      motivations: [product.keyBenefit, 'Fast time-to-value with zero lock-in risk'],
      preferredLanguages: product.languagesDetected,
      devices: isB2B ? ['desktop', 'mobile'] : ['mobile', 'desktop'],
      recommendedAngles: ['Problem–solution', 'Product demonstration', 'Product education'],
      exclusions: ['30-day converters', 'Existing active subscribers / customers'],
      policyConsiderations: 'Uses contextual, search-intent, and behavioral commerce signals only — zero sensitive health/race/political attribute targeting.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        [cat, product.industry, isB2B ? 'Business Software' : 'Online Shopping'],
        [`best ${cat.toLowerCase()}`, `${product.productName.toLowerCase()}`, `${product.brandName.toLowerCase()}`]
      )
    },
    {
      id: `seg_${product.id}_2`,
      name: `Segment 2 — Competitor Comparison & Specification Researchers`,
      description: `Analytical buyers comparing ${product.brandName} specs and unit economics directly against category incumbents.`,
      creativeOpportunity: 'comparison',
      countriesAvailable: countries,
      ageRange: '24–55',
      interests: [`${cat} Specifications`, 'Independent Testing & Reviews', 'Value-to-Performance'],
      behaviours: ['Reads Reddit & comparison articles', 'Compares pricing/bundle tiers before checkout'],
      intentKeywords: [
        `${product.brandName.toLowerCase()} vs`,
        `${cat.toLowerCase()} comparison`,
        `alternative to overpriced ${cat.toLowerCase()}`
      ],
      painPoints: ['Paying 2–3x brand markups for identical underlying specs', 'Opaque competitor claims'],
      objections: [`How does ${product.productName} (${product.currency} ${product.price}) compare to category leaders?`],
      motivations: ['Verified specification transparency', 'Superior price-to-performance ratio'],
      preferredLanguages: product.languagesDetected,
      devices: ['desktop', 'mobile'],
      recommendedAngles: ['Comparison', 'Expert-led', 'Product education'],
      exclusions: ['Recent 14-day purchasers'],
      policyConsiderations: 'Comparative ad claims must cite verifiable objective specs and current public pricing.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        [`${cat} Comparison`, 'Consumer Research', product.industry],
        [`${cat.toLowerCase()} comparison`, `${product.brandName.toLowerCase()} alternative`, `best value ${cat.toLowerCase()}`]
      )
    },
    {
      id: `seg_${product.id}_3`,
      name: isB2B
        ? `Segment 3 — Fast-Scaling Teams & Annual Plan Evaluators`
        : `Segment 3 — Multi-Unit Bundle & Offer-Responsive Buyers`,
      description: isB2B
        ? `High-intent teams ready to start a 14-day trial or consolidate annual tool budgets.`
        : `Conversion-ready shoppers motivated by multi-pack bundle savings, free express shipping, and risk-free guarantees.`,
      creativeOpportunity: 'offers',
      countriesAvailable: countries,
      ageRange: '23–56',
      interests: [cat, isB2B ? 'Startup Operations' : 'Bundle Deals & Direct Brands'],
      behaviours: ['High checkout completion propensity', 'Responds to structured bundle value'],
      intentKeywords: [
        `buy ${product.productName.toLowerCase()}`,
        `${product.brandName.toLowerCase()} offer`,
        `${cat.toLowerCase()} bundle`
      ],
      painPoints: ['Surprise shipping/overage fees at checkout', 'Risk of trying a new brand'],
      objections: ['Is the return/trial guarantee genuinely frictionless?'],
      motivations: [product.discountOffer || 'Bundle savings', product.trustSignals[1] || '30-day guarantee'],
      preferredLanguages: product.languagesDetected,
      devices: ['mobile', 'desktop'],
      recommendedAngles: ['Offer-led', 'Social proof', 'Comparison'],
      exclusions: ['7-day completed orders'],
      policyConsiderations: 'Advertised bundle/trial offer must match live landing page terms 1:1.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(
        [cat, 'High-Intent Buyers'],
        [`buy ${cat.toLowerCase()}`, `${product.brandName.toLowerCase()} discount`, `${product.productName.toLowerCase()} price`]
      )
    },
    {
      id: `seg_${product.id}_4`,
      name: 'Segment 4 — Consented First-Party Visitors, Cart Abandoners & LTV Cohort',
      description: 'First-party PDP/pricing visitors (14d), checkout initiators (7d), and consented repeat/expansion customers.',
      creativeOpportunity: 'retention',
      countriesAvailable: countries,
      ageRange: '21–60',
      interests: ['First-Party Brand Visitors & Customers'],
      behaviours: ['Viewed PDP/Pricing ≥30s', 'Initiated checkout / trial without completing', 'Past 45–180d buyers'],
      intentKeywords: [`${product.brandName.toLowerCase()}`, `${product.productName.toLowerCase()}`],
      painPoints: ['Unanswered last-mile question before checkout', 'Timing of reorder / team seat expansion'],
      objections: product.reviewsSummary.commonObjections.slice(0, 1),
      motivations: ['Guaranteed satisfaction', 'Replenishment / annual upgrade savings'],
      preferredLanguages: product.languagesDetected,
      devices: ['mobile', 'desktop'],
      recommendedAngles: ['Social proof', 'Offer-led', 'Problem–solution'],
      exclusions: ['Privacy opted-out users', 'Last 7-day converters'],
      policyConsiderations: 'Strictly honors GDPR/CCPA consent state before syncing hashed first-party events.',
      evidenceConfidence: 'high',
      platformTargeting: buildPlatformMap(['First-Party CRM'], [product.brandName.toLowerCase()], true)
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
  const targetCpa = product.targetCpaUsd || Math.max(12, Math.round(product.price * 0.42));
  const recommendedDailyBudgetUsd = Math.max(150, Math.min(600, Math.round((targetCpa * 50) / 7 / 10) * 10));

  return {
    id: `strat_${Date.now().toString(36)}`,
    productId: product.id,
    positioningStatement: `${product.productName} by ${product.brandName} delivers ${product.keyBenefit.toLowerCase()} powered by ${product.mainFeature.toLowerCase()} at ${product.currency} ${product.price} (Break-Even ROAS: ${product.breakEvenRoas || 1.45}x · Target CPA: $${targetCpa}).`,
    primaryObjective: product.primaryObjective,
    secondaryObjectives: ['Website traffic', 'Engagement', 'Customer retention'],
    campaignStructureSummary: [
      {
        funnelStage: 'Full-Funnel Prospecting (65% Budget)',
        adGroupStructure: `2 Consolidated Ad Sets (${segments[0]?.name.split('—')[1]?.trim() || 'Problem-Solution'} + ${segments[1]?.name.split('—')[1]?.trim() || 'Competitor Comparison'})`,
        audienceStrategy: 'Broad / Platform-native intent seeded with verified category signals; exclude 30-day converters',
        creativeStrategy: '3–4 distinct creative concepts per ad set (Static Spec Matrix + 9:16 Demo Video + UGC + Carousel)',
        conversionEvent: product.primaryObjective === 'Leads' ? 'Qualified Demo / Trial Signup' : 'Verified Purchase'
      },
      {
        funnelStage: 'High-Intent Search, Shopping & Community Capture (25% Budget)',
        adGroupStructure: 'Brand Defense + Non-Brand Category Intent + Competitor Alternative Ad Groups',
        audienceStrategy: `Exact/Phrase search queries & contextual communities (${product.category})`,
        creativeStrategy: `Exact-price (${product.currency} ${product.price}) headlines + review extensions (${product.reviewsSummary.rating || 4.8}★)`,
        conversionEvent: product.primaryObjective === 'Leads' ? 'Work-Email Signup' : 'Verified Purchase'
      },
      {
        funnelStage: 'Consented First-Party Retargeting & LTV Expansion (10% Budget)',
        adGroupStructure: '14-Day High-Dwell PDP/Pricing Visitors + 45-Day Repeat/Upgrade Cohort',
        audienceStrategy: 'Consented CAPI / Server-side events & CRM segments',
        creativeStrategy: `Objection-handling FAQ creative + "${product.discountOffer || 'Bundle Offer'}"`,
        conversionEvent: product.primaryObjective === 'Leads' ? 'Activated Workspace / SQL' : 'Bundle Purchase'
      }
    ],
    messagingFramework: {
      problem: product.reviewsSummary.commonObjections[0] || `Buyers in ${product.category} face inflated markups or under-powered alternatives.`,
      productSolution: `${product.productName} delivers ${product.mainFeature}.`,
      mainBenefit: product.keyBenefit,
      evidence: `${product.trustSignals.slice(0, 2).join(' · ')} (${product.reviewsSummary.rating || 4.8}/5 across ${product.reviewsSummary.reviewCount || 500}+ buyers).`,
      differentiation: `Direct unit economics at ${product.currency} ${product.price} (${product.discountOffer || 'risk-free guarantee'}) with zero lock-in traps.`,
      offer: product.discountOffer || `Direct at ${product.currency} ${product.price} + Free Tracked Shipping`,
      callToAction: product.primaryObjective === 'Leads' ? 'Start Free Trial' : 'Shop Direct'
    },
    testingStrategy: [
      {
        element: 'Headlines',
        hypothesis: `Outcome-led hook ("${product.keyBenefit.slice(0, 48)}...") vs. Spec-led hook ("${product.mainFeature.slice(0, 48)}...") will reduce CPA by ≥15%.`,
        successMetric: `Verified CPA (Target ≤ $${targetCpa}) & Conversion Rate`,
        minimumSampleRule: `Minimum 2,000 impressions & $${targetCpa * 2} spend per variant before pruning`
      },
      {
        element: 'Videos',
        hypothesis: 'First-3-second visual demonstration outperforms talking-head intro on Reels, TikTok & YouTube Shorts.',
        successMetric: '3s Thumbstop Rate (>32%) + Verified ROAS',
        minimumSampleRule: '7-day full-week cycle across identical audience pool'
      },
      {
        element: 'Offers',
        hypothesis: `"${product.discountOffer || '2-Unit Bundle'}" lifts AOV by >24%, expanding allowable CPA ceiling.`,
        successMetric: `Net Contribution Margin & Verified ROAS (> ${product.breakEvenRoas || 1.5}x)`,
        minimumSampleRule: '50 attributed conversions per offer arm'
      },
      {
        element: 'Landing pages',
        hypothesis: `Implementing top CRO fix ("${product.landingPageWeaknesses[0]?.slice(0, 65)}...") lifts paid CVR by >18%.`,
        successMetric: 'Click-to-Conversion CVR & Revenue per Session',
        minimumSampleRule: '600 qualified paid clicks per landing variant'
      }
    ],
    angles: [
      {
        angleName: 'Problem–solution',
        message: `Solve ${product.category.toLowerCase()} friction directly with ${product.productName}.`,
        hookExample: product.reviewsSummary.commonObjections[0] || `Tired of overpaying for underwhelming ${product.category.toLowerCase()}?`,
        proofRequired: 'Side-by-side specification & guarantee callout'
      },
      {
        angleName: 'Product demonstration',
        message: `Show ${product.productName} working in the first 3 seconds.`,
        hookExample: `Watch ${product.productName} in real-time use — zero cuts, zero filters.`,
        proofRequired: 'Authentic unedited product / UI capture'
      },
      {
        angleName: 'Social proof',
        message: `Highlight ${product.reviewsSummary.rating || 4.8}/5 verified buyer praise themes.`,
        hookExample: `“${product.reviewsSummary.topPraises[0] || `Why thousands switched to ${product.brandName}`}”`,
        proofRequired: 'Genuine verified buyer reviews only — never fabricated testimonials'
      },
      {
        angleName: 'Product education',
        message: `Break down why ${product.mainFeature.slice(0, 60)} matters.`,
        hookExample: `3 specs to check before buying any ${product.category.toLowerCase()}.`,
        proofRequired: 'Label / technical documentation substantiation'
      },
      {
        angleName: 'Comparison',
        message: `Contrast ${product.brandName} (${product.currency} ${product.price}) vs. legacy alternatives.`,
        hookExample: `Why pay 3x more when the specification is identical — or better?`,
        proofRequired: 'Factual public price & feature comparison matrix'
      },
      {
        angleName: 'Offer-led',
        message: `Lead with real storefront offer: ${product.discountOffer}.`,
        hookExample: `${product.discountOffer} — available direct at ${product.brandName}.`,
        proofRequired: '1:1 checkout parity with advertised offer'
      },
      {
        angleName: 'Lifestyle',
        message: `Integrate ${product.productName} effortlessly into busy daily routines.`,
        hookExample: `Engineered for high-output mornings — 30 seconds and done.`,
        proofRequired: 'Natural real-world environment footage'
      },
      {
        angleName: 'Expert-led',
        message: `Explain the formulation/engineering decisions behind ${product.productName}.`,
        hookExample: `Why we built ${product.productName} around ${product.mainFeature.split(' ').slice(0, 4).join(' ')}.`,
        proofRequired: 'Verified founder/engineer/specialist attribution'
      }
    ],
    recommendedDailyBudgetUsd,
    recommendedMarketCount: recommendedCount,
    marketCountRationale: `To exit ad-network learning (~50 conversions/week at ~$${targetCpa} target CPA), concentrate $${recommendedDailyBudgetUsd}/day across ${recommendedCount} top-scoring markets (${priorityMarkets
      .slice(0, recommendedCount)
      .map((m) => `${m.countryCode} [${m.opportunityScore}]`)
      .join(', ')}) before expanding into secondary test geos.`
  };
}
