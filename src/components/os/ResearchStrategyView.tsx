'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import {
  AdvertisingPlatform,
  AdvertisingStrategyPlan,
  AudienceSegment,
  CompetitorIntelligenceReport
} from '@/types/platform';

interface ResearchStrategyViewProps {
  section: 'competitors' | 'audiences_strategy';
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
  section,
  competitorReport,
  audienceSegments,
  strategy
}: ResearchStrategyViewProps) {
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>(
    audienceSegments[0]?.id || ''
  );
  const [selectedPlatform, setSelectedPlatform] = useState<AdvertisingPlatform>('meta');
  const [copiedPayload, setCopiedPayload] = useState(false);

  useEffect(() => {
    setSelectedSegmentId(audienceSegments[0]?.id || '');
  }, [audienceSegments]);

  const activeSegment =
    audienceSegments.find((s) => s.id === selectedSegmentId) || audienceSegments[0];

  const activePlatformTranslation = activeSegment?.platformTargeting[selectedPlatform];

  const copyPayloadJson = () => {
    if (!activePlatformTranslation) return;
    navigator.clipboard?.writeText(
      JSON.stringify(activePlatformTranslation.targetingPayload, null, 2)
    );
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  // --------------------------------------------------------------------------
  // VIEW 1: COMPETITOR & PUBLIC AD LIBRARY INTELLIGENCE
  // --------------------------------------------------------------------------
  if (section === 'competitors') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="text-xs font-medium text-[#8a94f8]">
              Module C · Competitor & Ad Library Intelligence
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Category Benchmarks & Public Ad Deconstruction
            </h1>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-2 text-xs text-emerald-300 max-w-lg">
            {competitorReport.strictTransparencyNote}
          </div>
        </div>

        {/* 3 Spacious Competitor Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {competitorReport.competitors.map((comp) => (
            <div
              key={comp.id}
              className="linear-panel flex flex-col justify-between rounded-2xl p-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium uppercase text-[#9ca3af]">
                    {comp.type}
                  </span>
                  <span className="tabular font-mono text-base font-semibold text-white">
                    {comp.currency} {comp.price}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">{comp.brand}</h2>
                    <a
                      href={comp.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#8a8f98] hover:text-white"
                    >
                      Site <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="mt-0.5 text-xs text-[#9aa3ff]">{comp.competingProduct}</p>
                </div>

                <div className="space-y-2.5 border-t border-white/[0.06] pt-4 text-xs leading-relaxed text-[#d1d5db]">
                  <p>
                    <span className="text-[#8a8f98]">Positioning: </span>
                    {comp.positioning}
                  </p>
                  <p>
                    <span className="text-[#8a8f98]">Funnel Flow: </span>
                    {comp.landingPageJourney}
                  </p>
                  <p className="text-[#9ca3af]">
                    <span className="text-[#8a8f98]">Buyer Pushback: </span>
                    {comp.customerFeedbackSummary}
                  </p>
                </div>

                <div className="rounded-xl border border-[#5e6ad2]/30 bg-[#5e6ad2]/10 p-3.5 text-xs leading-relaxed text-[#e0e4ff]">
                  <strong className="text-[#9aa3ff]">Counter-Positioning Wedge: </strong>
                  {comp.differentiationOpportunity}
                </div>

                {comp.adExamples.map((ad) => (
                  <div key={ad.id} className="linear-subcard rounded-xl p-4 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold uppercase text-emerald-400">{ad.network}</span>
                      {ad.libraryUrl ? (
                        <a
                          href={ad.libraryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#8a94f8] hover:underline"
                        >
                          {ad.librarySource} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[#8a8f98]">{ad.librarySource}</span>
                      )}
                    </div>
                    <div className="mt-2 font-semibold text-white">“{ad.headline}”</div>
                    <p className="mt-1 leading-relaxed text-[#9ca3af]">{ad.primaryText}</p>
                    <div className="mt-2.5 text-[11px] text-[#6b7280]">
                      {ad.visualStyle} · {ad.offerAngle}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="linear-panel rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white">Creative Formats Worth Testing</h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#d1d5db]">
              {competitorReport.creativePatternsWorthTesting.map((pat, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a94f8]" />
                  <span>{pat}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="linear-panel rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white">Market-Capture Opportunities</h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#d1d5db]">
              {competitorReport.opportunityRecommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW 2: AUDIENCE SEGMENTS, 9-NETWORK TRANSLATOR & STRATEGY ROADMAP
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs font-medium text-[#8a94f8]">
            Modules D & E · Audiences & Full-Funnel Strategy
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Compliant Segments, 9-Network Payloads & Testing Plan
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Zero Sensitive Personal Attribute Inference
        </span>
      </div>

      {/* 4 Segment Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {audienceSegments.map((seg) => {
          const active = seg.id === activeSegment?.id;
          return (
            <button
              key={seg.id}
              type="button"
              onClick={() => setSelectedSegmentId(seg.id)}
              className={`rounded-2xl border p-5 text-left transition ${
                active
                  ? 'border-[#5e6ad2] bg-[#5e6ad2]/12'
                  : 'linear-panel hover:border-white/[0.14]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase text-[#8a94f8]">
                  {seg.creativeOpportunity.replace('_', ' ')}
                </span>
                <span className="text-[#8a8f98]">Ages {seg.ageRange}</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-white">{seg.name}</div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#8a8f98]">
                {seg.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Segment Detail + 9-Platform JSON Translator */}
      {activeSegment && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="linear-panel space-y-4 rounded-2xl p-6 text-xs lg:col-span-5">
            <h2 className="text-base font-semibold text-white">{activeSegment.name}</h2>
            <p className="leading-relaxed text-[#9ca3af]">{activeSegment.description}</p>

            <div className="space-y-3 border-t border-white/[0.06] pt-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#8a8f98]">
                  Interest & Context Signals
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeSegment.interests.map((it, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[#e5e7eb]"
                    >
                      {it}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#8a8f98]">
                  High-Intent Search Queries
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeSegment.intentKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-[#5e6ad2]/30 bg-[#5e6ad2]/10 px-2.5 py-1 text-[#9aa3ff]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="text-[11px] font-medium uppercase text-[#8a8f98]">Objections</div>
                  <ul className="mt-1.5 space-y-1 text-[#d1d5db]">
                    {activeSegment.objections.map((ob, i) => (
                      <li key={i}>• {ob}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-[11px] font-medium uppercase text-[#8a8f98]">Exclusions</div>
                  <ul className="mt-1.5 space-y-1 text-rose-300">
                    {activeSegment.exclusions.map((ex, i) => (
                      <li key={i}>• {ex}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 9-Platform Native Payload Viewer */}
          <div className="linear-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">
                  9-Network Native Targeting Payload
                </h3>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      activePlatformTranslation?.compatible
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {activePlatformTranslation?.compatible ? 'Primary Fit' : 'Secondary Fit'}
                  </span>
                  <button
                    type="button"
                    onClick={copyPayloadJson}
                    className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs"
                  >
                    {copiedPayload ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy JSON
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-[#0a0b0e] p-1">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPlatform(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium uppercase transition ${
                      selectedPlatform === p
                        ? 'bg-[#5e6ad2] text-white'
                        : 'text-[#8a8f98] hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {activePlatformTranslation && (
                <div className="mt-4">
                  <p className="text-xs text-[#d1d5db]">
                    {activePlatformTranslation.criteriaSummary}
                  </p>
                  <pre className="mt-3 max-h-60 overflow-auto rounded-xl border border-white/[0.06] bg-[#090a0d] p-4 font-mono text-[11px] leading-relaxed text-[#a5b4fc]">
                    {JSON.stringify(activePlatformTranslation.targetingPayload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Strategy Engine: Funnel Stages & Testing Hypotheses */}
      <div className="linear-panel space-y-6 rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-white">
              Full-Funnel Architecture & Statistical A/B Roadmap
            </h2>
            <p className="mt-0.5 text-xs text-[#8a8f98]">{strategy.marketCountRationale}</p>
          </div>
          <div className="tabular rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-white">
            ${strategy.recommendedDailyBudgetUsd}/day · {strategy.recommendedMarketCount} Markets
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {strategy.campaignStructureSummary.map((stage, idx) => (
            <div key={idx} className="linear-subcard space-y-2 rounded-xl p-4 text-xs">
              <div className="font-semibold text-[#9aa3ff]">{stage.funnelStage}</div>
              <p className="text-[#d1d5db]">{stage.adGroupStructure}</p>
              <p className="text-[#8a8f98]">{stage.creativeStrategy}</p>
              <div className="pt-1 text-[11px] font-medium text-emerald-400">
                Goal: {stage.conversionEvent}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-5 md:grid-cols-2">
          {strategy.testingStrategy.map((t, i) => (
            <div key={i} className="linear-subcard rounded-xl p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{t.element} Experiment</span>
                <span className="text-[11px] text-emerald-400">{t.successMetric}</span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#d1d5db]">{t.hypothesis}</p>
              <div className="mt-2 text-[11px] text-[#6b7280]">{t.minimumSampleRule}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
