'use client';

import React, { useState } from 'react';
import {
  CheckCircle,
  Compass,
  Eye,
  ShieldCheck,
  Target,
  Users
} from 'lucide-react';
import {
  AdvertisingPlatform,
  AdvertisingStrategyPlan,
  AudienceSegment,
  CompetitorIntelligenceReport
} from '@/types/platform';

interface ResearchStrategyViewProps {
  competitorReport: CompetitorIntelligenceReport;
  audienceSegments: AudienceSegment[];
  strategy: AdvertisingStrategyPlan;
}

const PLATFORMS: AdvertisingPlatform[] = [
  'meta',
  'google',
  'youtube',
  'tiktok',
  'linkedin',
  'pinterest',
  'reddit',
  'snapchat',
  'x'
];

export function ResearchStrategyView({
  competitorReport,
  audienceSegments,
  strategy
}: ResearchStrategyViewProps) {
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>(
    audienceSegments[0]?.id || ''
  );
  const [selectedPlatform, setSelectedPlatform] = useState<AdvertisingPlatform>('meta');

  const activeSegment =
    audienceSegments.find((s) => s.id === selectedSegmentId) || audienceSegments[0];

  const activePlatformTranslation = activeSegment?.platformTargeting[selectedPlatform];

  return (
    <div className="space-y-6">
      {/* Module C: Competitor & Ad Library Intelligence */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module C · Competitor & Public Ad Library Intelligence
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Eye className="h-5 w-5 text-orange-400" />
              Competitive Landscape & Ad Creative Deconstruction
            </h2>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-300 max-w-xl">
            <strong>Strict Evidence Policy:</strong> {competitorReport.strictTransparencyNote}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {competitorReport.competitors.map((comp) => (
            <div
              key={comp.id}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium uppercase text-orange-300">
                    {comp.type} competitor
                  </span>
                  <span className="font-mono text-sm font-bold text-white">
                    {comp.currency} {comp.price}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{comp.brand}</h3>
                <div className="text-xs text-slate-400">
                  {comp.competingProduct} · Markets: {comp.countries.join(', ')}
                </div>

                <p className="mt-3 text-xs text-slate-300">
                  <strong className="text-slate-100">Positioning:</strong> {comp.positioning}
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  <strong className="text-slate-100">Funnel Journey:</strong>{' '}
                  {comp.landingPageJourney}
                </p>

                <div className="mt-3 rounded-lg border border-orange-500/20 bg-orange-500/5 p-2.5 text-xs text-orange-200">
                  <strong>Counter-Positioning Wedge:</strong> {comp.differentiationOpportunity}
                </div>

                {comp.adExamples.map((ad) => (
                  <div
                    key={ad.id}
                    className="mt-3 rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="uppercase font-semibold text-sky-300">{ad.network}</span>
                      <span>{ad.librarySource}</span>
                    </div>
                    <div className="mt-1 font-semibold text-white">“{ad.headline}”</div>
                    <p className="mt-1 text-slate-300">{ad.primaryText}</p>
                    <div className="mt-2 text-[11px] text-slate-400">
                      Style: {ad.visualStyle} · Spend/ROAS: <em>{ad.spendDisclosure}</em>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Creative Patterns Worth Testing
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              {competitorReport.creativePatternsWorthTesting.map((pat, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
                  <span>{pat}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Strategic Differentiation Opportunities
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              {competitorReport.opportunityRecommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Module D: Compliant Audience Intelligence + 9-Platform Targeting Translator */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module D · Policy-Compliant Audience Intelligence
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-400" />
              Customer Segments & 9-Network Targeting Translator
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Zero Sensitive Health / Race / Politics / Religion Inference
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-4">
          {audienceSegments.map((seg) => {
            const active = seg.id === activeSegment?.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSelectedSegmentId(seg.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-orange-500 bg-orange-500/10'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-slate-900 px-2 py-0.5 font-medium uppercase text-orange-300">
                    {seg.creativeOpportunity.replace('_', ' ')}
                  </span>
                  <span className="text-slate-400">Ages {seg.ageRange}</span>
                </div>
                <div className="mt-2 text-sm font-bold text-white">{seg.name}</div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{seg.description}</p>
                <div className="mt-3 text-[11px] text-slate-400">
                  Markets: {seg.countriesAvailable.join(', ')}
                </div>
              </button>
            );
          })}
        </div>

        {activeSegment && (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 space-y-3 text-xs">
              <h3 className="text-base font-bold text-white">{activeSegment.name}</h3>
              <p className="text-slate-300">{activeSegment.description}</p>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="font-semibold uppercase text-slate-400">Core Interests</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {activeSegment.interests.map((it, i) => (
                      <span
                        key={i}
                        className="rounded bg-slate-900 px-2 py-0.5 text-slate-200 border border-slate-800"
                      >
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-semibold uppercase text-slate-400">Search Intent</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {activeSegment.intentKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="rounded bg-slate-900 px-2 py-0.5 text-sky-300 border border-slate-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <div className="font-semibold uppercase text-slate-400">Buyer Objections</div>
                  <ul className="mt-1 space-y-1 text-slate-300">
                    {activeSegment.objections.map((ob, i) => (
                      <li key={i}>• {ob}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold uppercase text-slate-400">Required Exclusions</div>
                  <ul className="mt-1 space-y-1 text-rose-300">
                    {activeSegment.exclusions.map((ex, i) => (
                      <li key={i}>• {ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2.5 text-emerald-300">
                <strong>Policy Guardrail:</strong> {activeSegment.policyConsiderations}
              </div>
            </div>

            {/* 9-Platform Native Payload Viewer */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Platform-Specific Targeting Translation
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    activePlatformTranslation?.compatible
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {activePlatformTranslation?.compatible ? 'Native Fit' : 'Low Fit — Optional'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPlatform(p)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase transition ${
                      selectedPlatform === p
                        ? 'bg-orange-500 text-slate-950'
                        : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {activePlatformTranslation && (
                <div className="mt-4">
                  <p className="text-xs text-slate-300">
                    {activePlatformTranslation.criteriaSummary}
                  </p>
                  <pre className="mt-3 max-h-52 overflow-auto rounded-lg border border-slate-800 bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
                    {JSON.stringify(activePlatformTranslation.targetingPayload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Module E: Advertising Strategy & Testing Engine */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module E · Full-Funnel Advertising Strategy Engine
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Compass className="h-5 w-5 text-orange-400" />
              Campaign Architecture, Messaging & Statistical Testing Plan
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-300">
              Recommended Daily Budget:{' '}
              <strong className="text-white">${strategy.recommendedDailyBudgetUsd}/day</strong>
            </span>
            <span className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-300">
              Initial Markets:{' '}
              <strong className="text-orange-300">{strategy.recommendedMarketCount}</strong>
            </span>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300">
          <strong className="text-white">Budget & Market Concentration Rationale:</strong>{' '}
          {strategy.marketCountRationale}
        </p>

        {/* Funnel Structure */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {strategy.campaignStructureSummary.map((stage, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs space-y-2"
            >
              <div className="font-bold text-sm text-orange-300">{stage.funnelStage}</div>
              <div>
                <span className="text-slate-500">Ad Group Setup: </span>
                <span className="text-slate-200">{stage.adGroupStructure}</span>
              </div>
              <div>
                <span className="text-slate-500">Audience: </span>
                <span className="text-slate-200">{stage.audienceStrategy}</span>
              </div>
              <div>
                <span className="text-slate-500">Creatives: </span>
                <span className="text-slate-200">{stage.creativeStrategy}</span>
              </div>
              <div>
                <span className="text-slate-500">Optimization Event: </span>
                <span className="font-semibold text-emerald-400">{stage.conversionEvent}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 8 Creative Angles + Testing Matrix */}
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Target className="h-3.5 w-3.5 text-orange-400" />8 Strategic Creative Angles
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {strategy.angles.map((ang, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs"
                >
                  <div className="font-semibold text-white">{ang.angleName}</div>
                  <div className="mt-1 text-orange-300">“{ang.hookExample}”</div>
                  <div className="mt-1 text-[11px] text-slate-400">Proof: {ang.proofRequired}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Structured A/B Testing Roadmap
            </h4>
            <div className="mt-3 space-y-2 text-xs">
              {strategy.testingStrategy.map((t, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{t.element}</span>
                    <span className="text-[11px] text-emerald-400">{t.successMetric}</span>
                  </div>
                  <p className="mt-0.5 text-slate-300">{t.hypothesis}</p>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Rule: {t.minimumSampleRule}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
