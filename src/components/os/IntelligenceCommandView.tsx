'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe2,
  Layers,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Zap
} from 'lucide-react';
import { FullIntelligenceWorkspaceReport, MarketOpportunityScore } from '@/types/platform';

interface IntelligenceCommandViewProps {
  report: FullIntelligenceWorkspaceReport;
  scanning: boolean;
  onScanUrl: (url: string) => Promise<void>;
}

const PRESET_URLS = [
  {
    label: 'Vitamin C Serum (Blueprint Demo)',
    url: 'https://example.com/product'
  },
  {
    label: 'B2B Cloud Analytics SaaS',
    url: 'https://cloudpulse-analytics.io/platform'
  },
  {
    label: 'Performance Recovery Drink',
    url: 'https://hydraforge-nutrition.com/products/electrolyte-pack'
  }
];

export function IntelligenceCommandView({
  report,
  scanning,
  onScanUrl
}: IntelligenceCommandViewProps) {
  const [urlInput, setUrlInput] = useState(report.product.sourceUrl);
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [selectedMarket, setSelectedMarket] = useState<MarketOpportunityScore>(
    report.marketReport.markets[0]
  );

  const { product, marketReport, agentTraces } = report;

  const regions = ['ALL', ...Array.from(new Set(marketReport.markets.map((m) => m.region)))];
  const filteredMarkets =
    regionFilter === 'ALL'
      ? marketReport.markets
      : marketReport.markets.filter((m) => m.region === regionFilter);

  const activeMarket =
    marketReport.markets.find((m) => m.countryCode === selectedMarket?.countryCode) ||
    marketReport.markets[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || scanning) return;
    await onScanUrl(urlInput.trim());
  };

  return (
    <div className="space-y-6">
      {/* URL Intelligence Scanner Hero */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/95 to-orange-950/20 p-6 shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-300">
              <Sparkles className="h-3.5 w-3.5" />
              One URL. One AI System. 10 Specialized Agents.
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Website & Global Market Intelligence Scanner
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-400">
              Enter any e-commerce product page, Shopify store, or B2B landing page URL. The Central
              Orchestrator extracts product economics, audits conversion readiness, scores 16 global
              markets, maps competitors, builds compliant audiences, and generates localized creatives.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5">
              Scan Mode:{' '}
              <strong className="text-emerald-400">
                {product.scanMode === 'live_html_ai'
                  ? 'Live HTML + OpenAI'
                  : product.scanMode === 'live_html_deterministic'
                  ? 'Live HTML + Built-in Engine'
                  : 'Blueprint Reference Profile'}
              </strong>
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://yourstore.com/products/flagship-item"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
          <button
            type="submit"
            disabled={scanning}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            {scanning ? 'Running 10-Agent Pipeline...' : 'Run Full AI Intelligence'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Quick test URLs:</span>
          {PRESET_URLS.map((preset) => (
            <button
              key={preset.url}
              type="button"
              disabled={scanning}
              onClick={() => {
                setUrlInput(preset.url);
                onScanUrl(preset.url);
              }}
              className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-300 transition hover:border-orange-500/50 hover:text-orange-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* 10-Agent Central Orchestrator Execution Trace */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Central Orchestrator — 10-Agent Verification Pipeline
            </h3>
            <p className="text-xs text-slate-400">
              Job ID <code className="text-orange-300">{report.jobId}</code> · Every agent validates
              structured outputs and blocks fabricated claims before passing downstream.
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
            10 / 10 Agents Verified
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {agentTraces.map((agent) => (
            <div
              key={agent.agentNumber}
              className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5 transition hover:border-slate-700"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-orange-400">
                  #{agent.agentNumber}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {agent.durationMs}ms
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-100">{agent.agentName}</div>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{agent.summary}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {agent.outputHighlights.slice(0, 2).map((hl, i) => (
                  <span
                    key={i}
                    className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-300 border border-slate-800"
                  >
                    {hl}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Module A: Structured Product Intelligence Profile */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                Module A · Website & Product Intelligence
              </span>
              <h3 className="mt-1 text-xl font-bold text-white">
                {product.brandName} — {product.productName}
              </h3>
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-orange-300"
              >
                {product.sourceUrl}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {product.currency} {product.price}
              </div>
              <div className="text-xs text-emerald-400">
                {product.discountOffer || 'Standard Direct Pricing'}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-orange-500/20 bg-orange-500/5 p-3.5 text-sm text-slate-200">
            <span className="font-semibold text-orange-300">AI Positioning Statement: </span>
            {product.aiPositioning}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase text-slate-500">Category</div>
              <div className="mt-1 text-sm font-semibold text-slate-100">{product.category}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase text-slate-500">Purchase Model</div>
              <div className="mt-1 text-sm font-semibold text-slate-100">
                {product.purchaseModel}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase text-slate-500">Primary Objective</div>
              <div className="mt-1 text-sm font-semibold text-emerald-400">
                {product.primaryObjective}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase text-slate-500">Platform Stack</div>
              <div className="mt-1 text-sm font-semibold capitalize text-slate-100">
                {product.ecommercePlatform}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Extracted Features & Active Proofs
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {product.features.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-orange-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Customer Benefits & Trust Signals
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {[...product.benefits.slice(0, 2), ...product.trustSignals.slice(0, 3)].map(
                  (b, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>{b}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Conversion & Landing Page Audit */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Landing Page & Funnel Audit
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  product.conversionAudit.checkoutFriction === 'low'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-amber-500/10 text-amber-300'
                }`}
              >
                Friction: {product.conversionAudit.checkoutFriction.toUpperCase()}
              </span>
            </div>
            <h4 className="mt-1 text-base font-semibold text-white">
              Conversion Readiness & Weaknesses
            </h4>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between rounded-lg bg-slate-950/70 px-3 py-2 border border-slate-800">
                <span className="text-slate-400">Detected CTAs</span>
                <span className="font-medium text-slate-200">
                  {product.conversionAudit.ctasDetected.slice(0, 3).join(', ')}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-950/70 px-3 py-2 border border-slate-800">
                <span className="text-slate-400">Reviews & Social Proof</span>
                <span className="font-medium text-slate-200">
                  {product.reviewsSummary.rating
                    ? `${product.reviewsSummary.rating}/5 (${product.reviewsSummary.reviewCount} reviews)`
                    : 'Not structured in JSON-LD'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-950/70 px-3 py-2 border border-slate-800">
                <span className="text-slate-400">Shipping Coverage</span>
                <span className="font-medium text-slate-200">
                  {product.shippingInfo.regions.join(', ')}
                </span>
              </div>
            </div>

            <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              Pre-Scale Landing Page Fixes
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              {product.landingPageWeaknesses.map((w, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-rose-500/20 bg-rose-950/20 px-3 py-2 text-slate-300"
                >
                  {w}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Pages Crawled: {product.pagesDiscovered.length}</span>
            <span>Languages: {product.languagesDetected.join(', ').toUpperCase()}</span>
          </div>
        </div>
      </section>

      {/* Module B: Global Market Opportunity Scoring Matrix */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module B · Global Market Intelligence (16 Countries Scored)
            </span>
            <h3 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-orange-400" />
              Country-by-Country Opportunity Matrix
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Weighted Decision Model:{' '}
              <code className="rounded bg-slate-950 px-2 py-0.5 text-orange-300 border border-slate-800">
                {marketReport.formula}
              </code>{' '}
              — {marketReport.calibrationDisclosure}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  regionFilter === reg
                    ? 'bg-orange-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase">
                <tr>
                  <th className="px-3.5 py-3">Market</th>
                  <th className="px-2.5 py-3 text-center" title="Demand (25%)">
                    D .25
                  </th>
                  <th className="px-2.5 py-3 text-center" title="Competition Ease (20%)">
                    C .20
                  </th>
                  <th className="px-2.5 py-3 text-center" title="Economics (15%)">
                    E .15
                  </th>
                  <th className="px-2.5 py-3 text-center" title="Ad Environment (15%)">
                    A .15
                  </th>
                  <th className="px-2.5 py-3 text-center" title="Purchasing Power (15%)">
                    P .15
                  </th>
                  <th className="px-2.5 py-3 text-center" title="Fulfilment (10%)">
                    F .10
                  </th>
                  <th className="px-3 py-3 text-right">Score</th>
                  <th className="px-3.5 py-3">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                {filteredMarkets.map((m) => {
                  const isSelected = activeMarket?.countryCode === m.countryCode;
                  return (
                    <tr
                      key={m.countryCode}
                      onClick={() => setSelectedMarket(m)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-orange-500/10' : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="px-3.5 py-2.5 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-orange-300">
                            {m.countryCode}
                          </span>
                          <span>{m.countryName}</span>
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">{m.demandScore}</td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">
                        {m.competitionScore}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">
                        {m.economicsScore}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">
                        {m.advertisingScore}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">
                        {m.purchasingScore}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-slate-300">
                        {m.fulfilmentScore}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-white">
                        {m.opportunityScore.toFixed(1)}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            m.recommendation === 'priority_launch'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : m.recommendation === 'secondary_test'
                              ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                              : m.recommendation === 'monitor'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {m.recommendation.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Country Localization Drilldown */}
          {activeMarket && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-orange-500/20 px-2 py-0.5 font-mono text-xs font-bold text-orange-300">
                    {activeMarket.countryCode} · {activeMarket.region}
                  </span>
                  <span className="text-xs text-slate-400">
                    Confidence: <strong className="text-slate-200">{activeMarket.evidenceConfidence}</strong>
                  </span>
                </div>
                <h4 className="mt-2 text-lg font-bold text-white">
                  {activeMarket.countryName} Localization Brief
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {activeMarket.localizedPositioning}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <div className="text-slate-400">Est. CPM / CPC</div>
                    <div className="mt-0.5 font-semibold text-white">
                      ${activeMarket.estimatedCpmUsd} / ${activeMarket.estimatedCpcUsd}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <div className="text-slate-400">Price Test Point</div>
                    <div className="mt-0.5 font-semibold text-emerald-400">
                      {activeMarket.recommendedPriceTest}
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Recommended Ad Networks
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {activeMarket.recommendedPlatforms.map((plat) => (
                      <span
                        key={plat}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium uppercase text-orange-200"
                      >
                        {plat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500">Payment Preferences: </span>
                    {activeMarket.paymentPreferences.join(', ')}
                  </div>
                  <div>
                    <span className="text-slate-500">Seasonal Demand Peak: </span>
                    {activeMarket.seasonalPeak}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800 pt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                  Priority Launch Shortlist
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Launch first in{' '}
                  <strong className="text-white">{marketReport.bestCountries.join(', ')}</strong>;
                  hold spend in{' '}
                  <span className="text-rose-300">
                    {marketReport.countriesToAvoid.join(', ') || 'low-fulfilment regions'}
                  </span>{' '}
                  until local fulfilment is verified.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Evidence Sources & Research Gaps */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Layers className="h-3.5 w-3.5 text-orange-400" />
              Verified Public Intelligence Sources
            </h4>
            <div className="mt-2.5 space-y-2">
              {marketReport.evidenceSources.map((src, i) => (
                <div key={i} className="flex items-start justify-between gap-2 text-xs">
                  <div>
                    <span className="font-medium text-slate-200">{src.name}</span>
                    <span className="ml-2 text-slate-400">— {src.note}</span>
                  </div>
                  <span className="shrink-0 rounded bg-slate-900 px-2 py-0.5 text-[10px] uppercase text-slate-400 border border-slate-800">
                    {src.type}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Explicit Research Gaps (Pre-Scale Validation Required)
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
              {marketReport.researchGaps.map((gap, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
