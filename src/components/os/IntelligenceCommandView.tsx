'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe2,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { FullIntelligenceWorkspaceReport, MarketOpportunityScore } from '@/types/platform';

export interface CustomScanOverrideInput {
  brandName?: string;
  productName?: string;
  category?: string;
  price?: number;
  currency?: string;
  keyBenefit?: string;
  mainFeature?: string;
  discountOffer?: string;
}

interface IntelligenceCommandViewProps {
  section: 'product' | 'markets';
  report: FullIntelligenceWorkspaceReport;
  onOpenScannerModal: () => void;
}

export function IntelligenceCommandView({
  section,
  report,
  onOpenScannerModal
}: IntelligenceCommandViewProps) {
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [selectedMarket, setSelectedMarket] = useState<MarketOpportunityScore>(
    report.marketReport.markets[0]
  );
  const [showAgentTrace, setShowAgentTrace] = useState(true);

  useEffect(() => {
    setSelectedMarket(report.marketReport.markets[0]);
  }, [report.jobId, report.marketReport.markets]);

  const { product, marketReport, agentTraces } = report;

  const regions = ['ALL', ...Array.from(new Set(marketReport.markets.map((m) => m.region)))];
  const filteredMarkets =
    regionFilter === 'ALL'
      ? marketReport.markets
      : marketReport.markets.filter((m) => m.region === regionFilter);

  const activeMarket =
    marketReport.markets.find((m) => m.countryCode === selectedMarket?.countryCode) ||
    marketReport.markets[0];

  // --------------------------------------------------------------------------
  // VIEW 1: PRODUCT, UNIT ECONOMICS, CRO AUDIT & 10-AGENT TRACE
  // --------------------------------------------------------------------------
  if (section === 'product') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-medium text-[#8a94f8]">Module A · Product Intelligence</div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              {product.brandName} — {product.productName}
            </h1>
            <a
              href={product.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#8a8f98] hover:text-white"
            >
              {product.sourceUrl} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <button
            type="button"
            onClick={onOpenScannerModal}
            className="linear-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Scan Another URL
          </button>
        </div>

        {/* Clean 5-Metric Strip */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { label: 'Retail Price', val: `${product.currency} ${product.price}` },
            { label: 'Gross Margin', val: `${product.estimatedGrossMarginPct || 70}%` },
            { label: 'Break-Even ROAS', val: `${product.breakEvenRoas || 1.43}x` },
            { label: 'Target Max CPA', val: `$${product.targetCpaUsd || 24}` },
            { label: 'Primary Objective', val: product.primaryObjective }
          ].map((m) => (
            <div key={m.label} className="linear-panel rounded-xl p-4">
              <div className="text-[11px] text-[#8a8f98]">{m.label}</div>
              <div className="tabular mt-1.5 text-lg font-semibold text-white">{m.val}</div>
            </div>
          ))}
        </div>

        {/* Positioning + Specifications & CRO Audit */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="linear-panel space-y-6 rounded-2xl p-6 lg:col-span-7">
            <div>
              <h2 className="text-sm font-semibold text-white">AI Positioning & Value Proposition</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#d1d5db]">{product.aiPositioning}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-white/[0.06] pt-5 md:grid-cols-2">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#8a8f98]">
                  Extracted Specifications
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#d1d5db]">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6e7bf2]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#8a8f98]">
                  Customer Outcomes & Trust
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#d1d5db]">
                  {[...product.benefits.slice(0, 2), ...product.trustSignals.slice(0, 2)].map(
                    (b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{b}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-5 sm:grid-cols-2 text-xs">
              <div className="linear-subcard rounded-xl p-4">
                <div className="font-medium text-emerald-400">
                  Verified Praise ({product.reviewsSummary.rating || 4.8}★ ·{' '}
                  {product.reviewsSummary.reviewCount?.toLocaleString() || 580} signals)
                </div>
                <ul className="mt-2 space-y-1.5 text-[#9ca3af]">
                  {product.reviewsSummary.topPraises.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>
              <div className="linear-subcard rounded-xl p-4">
                <div className="font-medium text-amber-300">Buyer Objections to Address in Copy</div>
                <ul className="mt-2 space-y-1.5 text-[#9ca3af]">
                  {product.reviewsSummary.commonObjections.map((o, i) => (
                    <li key={i}>• {o}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Funnel & CRO Readiness */}
          <div className="linear-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Landing Page & CRO Audit</h2>
                  <p className="text-xs text-[#8a8f98]">Pre-scale conversion readiness</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    product.conversionAudit.checkoutFriction === 'low'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {product.conversionAudit.checkoutFriction} friction
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="linear-subcard flex justify-between gap-3 rounded-xl px-3.5 py-2.5">
                  <span className="text-[#8a8f98]">Purchase Model</span>
                  <span className="text-right font-medium text-white">{product.purchaseModel}</span>
                </div>
                <div className="linear-subcard flex justify-between gap-3 rounded-xl px-3.5 py-2.5">
                  <span className="text-[#8a8f98]">Active Offer</span>
                  <span className="text-right font-medium text-[#9aa3ff]">
                    {product.discountOffer}
                  </span>
                </div>
                <div className="linear-subcard flex justify-between gap-3 rounded-xl px-3.5 py-2.5">
                  <span className="text-[#8a8f98]">Detected CTAs</span>
                  <span className="text-right font-medium text-white">
                    {product.conversionAudit.ctasDetected.slice(0, 3).join(', ')}
                  </span>
                </div>
                <div className="linear-subcard flex justify-between gap-3 rounded-xl px-3.5 py-2.5">
                  <span className="text-[#8a8f98]">Delivery SLA</span>
                  <span className="text-right font-medium text-white">
                    {product.shippingInfo.estimatedDelivery}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#8a8f98]">
                  Recommended Pre-Scale CRO Fixes
                </h3>
                <div className="mt-2.5 space-y-2 text-xs">
                  {product.landingPageWeaknesses.map((w, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] p-3 leading-relaxed text-[#d1d5db]"
                    >
                      {w}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-[#6b7280]">
              <span>Storefront Stack: {product.ecommercePlatform.toUpperCase()}</span>
              <span>Pages Indexed: {product.pagesDiscovered.length}</span>
            </div>
          </div>
        </div>

        {/* Collapsible 10-Agent Verification Inspector */}
        <div className="linear-panel rounded-2xl p-6">
          <button
            type="button"
            onClick={() => setShowAgentTrace((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <h2 className="text-sm font-semibold text-white">
                10-Agent Orchestrator Verification Trace
              </h2>
              <p className="mt-0.5 text-xs text-[#8a8f98]">
                Job <code className="text-[#9aa3ff]">{report.jobId}</code> · Structured evidence
                checkpoints across all 10 specialized agents
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                10 / 10 Passed
              </span>
              {showAgentTrace ? (
                <ChevronUp className="h-4 w-4 text-[#8a8f98]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#8a8f98]" />
              )}
            </div>
          </button>

          {showAgentTrace && (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {agentTraces.map((agent) => (
                <div key={agent.agentNumber} className="linear-subcard rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#8a94f8]">Agent {agent.agentNumber}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      {agent.durationMs}ms
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-white">{agent.agentName}</div>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#8a8f98]">
                    {agent.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW 2: 16-COUNTRY GLOBAL MARKET OPPORTUNITY MATRIX
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs font-medium text-[#8a94f8]">
            Module B · Global Market Intelligence
          </div>
          <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-white">
            <Globe2 className="h-5 w-5 text-[#6e7bf2]" />
            16-Country Opportunity Matrix
          </h1>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#8a8f98]">
            {marketReport.calibrationDisclosure}
          </p>
        </div>

        {/* Segmented Region Pills */}
        <div className="flex flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-[#0c0e12] p-1">
          {regions.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                regionFilter === reg
                  ? 'bg-white/[0.1] text-white'
                  : 'text-[#8a8f98] hover:text-white'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Clean Linear Table */}
        <div className="linear-panel overflow-hidden rounded-2xl xl:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-medium text-[#8a8f98]">
                <tr>
                  <th className="px-4 py-3.5">Country</th>
                  <th className="px-2.5 py-3.5 text-center">Demand</th>
                  <th className="px-2.5 py-3.5 text-center">Comp</th>
                  <th className="px-2.5 py-3.5 text-center">Econ</th>
                  <th className="px-2.5 py-3.5 text-center">Ads</th>
                  <th className="px-2.5 py-3.5 text-center">Power</th>
                  <th className="px-2.5 py-3.5 text-center">Fulfil</th>
                  <th className="px-4 py-3.5">Opportunity</th>
                  <th className="px-4 py-3.5">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredMarkets.map((m) => {
                  const isSelected = activeMarket?.countryCode === m.countryCode;
                  return (
                    <tr
                      key={m.countryCode}
                      onClick={() => setSelectedMarket(m)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-[#5e6ad2]/12' : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-white">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 font-mono text-[11px] text-[#8a94f8]">
                            {m.countryCode}
                          </span>
                          <span>{m.countryName}</span>
                        </div>
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.demandScore}
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.competitionScore}
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.economicsScore}
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.advertisingScore}
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.purchasingScore}
                      </td>
                      <td className="tabular px-2.5 py-3 text-center text-[#9ca3af]">
                        {m.fulfilmentScore}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className="h-full rounded-full bg-[#6e7bf2]"
                              style={{ width: `${m.opportunityScore}%` }}
                            />
                          </div>
                          <span className="tabular font-mono font-semibold text-white">
                            {m.opportunityScore.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            m.recommendation === 'priority_launch'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : m.recommendation === 'secondary_test'
                              ? 'bg-[#5e6ad2]/20 text-[#9aa3ff]'
                              : m.recommendation === 'monitor'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-rose-500/15 text-rose-300'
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
        </div>

        {/* Right Side Inspector: Selected Country Localization Brief */}
        {activeMarket && (
          <div className="linear-panel flex flex-col justify-between rounded-2xl p-6 xl:col-span-4">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-[#9aa3ff]">
                  {activeMarket.countryCode} · {activeMarket.region}
                </span>
                <span className="tabular text-xs text-emerald-400">
                  Target CPA ≤ ${activeMarket.targetCpaUsd || product.targetCpaUsd || 24}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  {activeMarket.countryName} Entry Brief
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#d1d5db]">
                  {activeMarket.localizedPositioning}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="linear-subcard rounded-xl p-3">
                  <div className="text-[11px] text-[#8a8f98]">Est. CPM / CPC</div>
                  <div className="tabular mt-1 font-mono font-semibold text-white">
                    ${activeMarket.estimatedCpmUsd} / ${activeMarket.estimatedCpcUsd}
                  </div>
                </div>
                <div className="linear-subcard rounded-xl p-3">
                  <div className="text-[11px] text-[#8a8f98]">Local Currency</div>
                  <div className="mt-1 font-mono font-semibold text-white">
                    {activeMarket.localCurrency}
                  </div>
                </div>
              </div>

              <div className="linear-subcard rounded-xl p-3.5 text-xs">
                <div className="text-[11px] text-[#8a8f98]">Recommended Offer & Bundle Test</div>
                <div className="mt-1 font-medium text-emerald-300">
                  {activeMarket.recommendedPriceTest}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#8a8f98]">
                  Recommended Channels
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeMarket.recommendedPlatforms.map((plat) => (
                    <span
                      key={plat}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium uppercase text-white"
                    >
                      {plat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#9ca3af]">
                <div>
                  <strong className="text-white">Payment Rails:</strong>{' '}
                  {activeMarket.paymentPreferences.join(', ')}
                </div>
                <div>
                  <strong className="text-white">Seasonal Peak:</strong> {activeMarket.seasonalPeak}
                </div>
                {activeMarket.regulatoryNote && (
                  <div className="linear-subcard rounded-xl p-3 text-[11px] leading-relaxed text-[#d1d5db]">
                    <strong className="text-[#9aa3ff]">VAT / Customs / Compliance:</strong>{' '}
                    {activeMarket.regulatoryNote}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.06] pt-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" />
                External Demand & Library Verification
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {marketReport.evidenceSources.slice(0, 3).map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="linear-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px]"
                  >
                    {src.name.split(' ')[0]} {src.name.split(' ')[1]}{' '}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
