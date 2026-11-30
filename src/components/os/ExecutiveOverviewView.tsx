'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe2,
  Layers,
  Palette,
  Rocket,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import {
  AnalyticsOverview,
  AutomationConfig,
  FullIntelligenceWorkspaceReport,
  UniversalCampaign
} from '@/types/platform';

export type NavSectionId =
  | 'overview'
  | 'product'
  | 'markets'
  | 'competitors'
  | 'audiences_strategy'
  | 'creative_studio'
  | 'campaigns'
  | 'attribution'
  | 'autopilot';

interface ExecutiveOverviewViewProps {
  report: FullIntelligenceWorkspaceReport;
  analytics: AnalyticsOverview;
  campaigns: UniversalCampaign[];
  automationConfig: AutomationConfig;
  scanning: boolean;
  onScanUrl: (url: string) => Promise<void>;
  onOpenScannerModal: () => void;
  onNavigate: (section: NavSectionId) => void;
}

export function ExecutiveOverviewView({
  report,
  analytics,
  campaigns,
  automationConfig,
  scanning,
  onScanUrl,
  onOpenScannerModal,
  onNavigate
}: ExecutiveOverviewViewProps) {
  const [quickUrl, setQuickUrl] = useState('');
  const { product, marketReport, competitorReport, creatives, strategy } = report;
  const activeDailySpend = campaigns
    .filter((c) => c.status === 'active' || c.status === 'validated')
    .reduce((s, c) => s + c.dailyBudget, 0);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickUrl.trim() || scanning) return;
    await onScanUrl(quickUrl.trim());
    setQuickUrl('');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${product.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-intelligence.json`;
    link.click();
  };

  return (
    <div className="space-y-8">
      {/* Spacious Executive Hero + Inline Raycast Bar */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-[#9ca3af]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            10/10 Agents Verified · {product.liveSourceSummary || 'Multi-Source Intelligence'}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {product.brandName}{' '}
            <span className="font-normal text-[#8a8f98]">/ {product.productName}</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#8a8f98]">
            {product.keyBenefit}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5 text-[#8a8f98]" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onOpenScannerModal}
            className="linear-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Analyze Another URL
            <kbd className="ml-1 rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px] text-white/80">
              ⌘K
            </kbd>
          </button>
        </div>
      </div>

      {/* Subtle Inline URL Command Bar */}
      <form
        onSubmit={handleQuickSubmit}
        className="linear-panel flex flex-col gap-2.5 rounded-2xl p-2 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-3 px-3 py-1.5">
          <Globe2 className="h-4 w-4 shrink-0 text-[#6e7bf2]" />
          <input
            type="text"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            placeholder={`Scan any URL (currently viewing ${product.sourceUrl})...`}
            className="w-full bg-transparent text-sm text-white placeholder-[#6b7280] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 px-1">
          <button
            type="button"
            onClick={onOpenScannerModal}
            className="linear-btn-secondary rounded-xl px-3 py-2 text-xs font-medium"
          >
            Presets & Specs
          </button>
          <button
            type="submit"
            disabled={scanning || !quickUrl.trim()}
            className="linear-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-40"
          >
            {scanning ? 'Running 10 Agents...' : 'Run Scan'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>

      {/* 4 Clean Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('attribution')}
          className="linear-panel group rounded-2xl p-5 text-left transition hover:border-white/[0.14]"
        >
          <div className="flex items-center justify-between text-xs text-[#8a8f98]">
            <span>Verified Incremental ROAS</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="tabular text-2xl font-semibold text-white">
              {analytics.totals.verifiedRoas.toFixed(2)}x
            </span>
            <span className="text-xs text-emerald-400">
              Break-even {product.breakEvenRoas || 1.43}x
            </span>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-emerald-400"
              style={{ width: `${Math.min(100, analytics.totals.verifiedRoas * 18)}%` }}
            />
          </div>
          <div className="mt-2.5 text-[11px] text-[#6b7280]">
            ${analytics.totals.verifiedIncrementalRevenue.toLocaleString()} deduplicated vs. $
            {analytics.totals.platformReportedRevenue.toLocaleString()} platform-claimed
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('product')}
          className="linear-panel group rounded-2xl p-5 text-left transition hover:border-white/[0.14]"
        >
          <div className="flex items-center justify-between text-xs text-[#8a8f98]">
            <span>Unit Economics & CPA</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="tabular text-2xl font-semibold text-white">
              ${analytics.totals.cpa.toFixed(2)}
            </span>
            <span className="text-xs text-[#9aa3ff]">
              Target ≤ ${product.targetCpaUsd || 25}
            </span>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-[#6e7bf2]"
              style={{ width: `${product.estimatedGrossMarginPct || 70}%` }}
            />
          </div>
          <div className="mt-2.5 text-[11px] text-[#6b7280]">
            SKU {product.currency} {product.price} · Est. {product.estimatedGrossMarginPct || 70}%
            gross margin
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('markets')}
          className="linear-panel group rounded-2xl p-5 text-left transition hover:border-white/[0.14]"
        >
          <div className="flex items-center justify-between text-xs text-[#8a8f98]">
            <span>Top Global Opportunity</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="tabular text-2xl font-semibold text-white">
              {marketReport.markets[0]?.countryName}
            </span>
            <span className="tabular text-xs text-emerald-400">
              {marketReport.markets[0]?.opportunityScore.toFixed(1)} / 100
            </span>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-[#6e7bf2]"
              style={{ width: `${marketReport.markets[0]?.opportunityScore || 85}%` }}
            />
          </div>
          <div className="mt-2.5 text-[11px] text-[#6b7280]">
            Launch in {strategy.recommendedMarketCount} initial markets ·{' '}
            {marketReport.markets.length} countries scored
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('campaigns')}
          className="linear-panel group rounded-2xl p-5 text-left transition hover:border-white/[0.14]"
        >
          <div className="flex items-center justify-between text-xs text-[#8a8f98]">
            <span>Daily Spend & Governance</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="tabular text-2xl font-semibold text-white">
              ${activeDailySpend.toFixed(0)}/d
            </span>
            <span className="text-xs text-[#8a8f98]">
              Cap ${automationConfig.dailySpendingLimit}/d
            </span>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className={`h-full rounded-full ${
                automationConfig.emergencyStopActive ? 'bg-rose-500' : 'bg-emerald-400'
              }`}
              style={{
                width: `${Math.min(
                  100,
                  (activeDailySpend / Math.max(1, automationConfig.dailySpendingLimit)) * 100
                )}%`
              }}
            />
          </div>
          <div className="mt-2.5 text-[11px] text-[#6b7280]">
            Autopilot Level {automationConfig.automationLevel} · {campaigns.length} platform
            campaigns
          </div>
        </button>
      </div>

      {/* Main Bento Grid Row 1: Global Markets Visual Bars + Strategy & Competitors */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top 6 Global Markets */}
        <div className="linear-panel rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Global Market Opportunity Ranking</h2>
              <p className="mt-0.5 text-xs text-[#8a8f98]">
                Weighted score <code className="text-[#9aa3ff]">0.25D + 0.20C + 0.15E + 0.15A + 0.15P + 0.10F</code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('markets')}
              className="linear-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              All 16 Markets <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {marketReport.markets.slice(0, 6).map((m) => (
              <div key={m.countryCode} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 font-mono text-[11px] font-semibold text-[#9aa3ff]">
                      {m.countryCode}
                    </span>
                    <span className="font-medium text-[#e5e7eb]">{m.countryName}</span>
                    <span className="hidden text-[11px] text-[#6b7280] sm:inline">
                      {m.recommendedPlatforms.slice(0, 3).map((p) => p.toUpperCase()).join(' · ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[#8a8f98]">
                      CPM ${m.estimatedCpmUsd}
                    </span>
                    <span className="tabular w-10 text-right font-mono font-semibold text-white">
                      {m.opportunityScore.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    className={`h-full rounded-full ${
                      m.recommendation === 'priority_launch'
                        ? 'bg-gradient-to-r from-[#5e6ad2] to-emerald-400'
                        : 'bg-[#5e6ad2]/75'
                    }`}
                    style={{ width: `${m.opportunityScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Competitive Position & Funnel Snapshot */}
        <div className="linear-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Competitive Landscape</h2>
                <p className="mt-0.5 text-xs text-[#8a8f98]">
                  Price & funnel benchmark against category peers
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('competitors')}
                className="linear-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Ad Libraries <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {/* Active Scanned Brand Highlight Row */}
              <div className="flex items-center justify-between rounded-xl border border-[#5e6ad2]/35 bg-[#5e6ad2]/10 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#8a94f8]" />
                  <span className="font-semibold text-white">{product.brandName} (You)</span>
                </div>
                <span className="tabular font-mono font-semibold text-[#9aa3ff]">
                  {product.currency} {product.price}
                </span>
              </div>

              {competitorReport.competitors.map((c) => (
                <div
                  key={c.id}
                  className="linear-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-medium text-[#e5e7eb]">{c.brand}</div>
                    <div className="line-clamp-1 text-[11px] text-[#6b7280]">
                      {c.competingProduct}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tabular font-mono font-medium text-white">
                      {c.currency} {c.price}
                    </div>
                    <div className="text-[10px] uppercase text-[#6b7280]">{c.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8a8f98]">Recommended Launch Architecture</span>
              <button
                type="button"
                onClick={() => onNavigate('audiences_strategy')}
                className="text-[#8a94f8] hover:underline"
              >
                Strategy & 9-Network JSON →
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#d1d5db]">
              {strategy.marketCountRationale}
            </p>
          </div>
        </div>
      </div>

      {/* Main Bento Grid Row 2: Creative Studio Strip + Active Campaign Allocation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="linear-panel rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#8a94f8]" />
              <div>
                <h2 className="text-sm font-semibold text-white">Creative Production Pack</h2>
                <p className="text-xs text-[#8a8f98]">
                  Policy-verified multi-format assets & 15s scripts
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('creative_studio')}
              className="linear-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              Open Studio <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {creatives.slice(0, 4).map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onNavigate('creative_studio')}
                className="linear-subcard group overflow-hidden rounded-xl text-left transition hover:border-white/[0.16]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#0a0b0e]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.svgPreviewDataUri}
                    alt={asset.conceptName}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-2.5">
                  <div className="font-mono text-[10px] text-[#8a94f8]">{asset.creativeCode}</div>
                  <div className="mt-0.5 line-clamp-1 text-xs font-medium text-[#e5e7eb]">
                    {asset.conceptName}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="linear-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-emerald-400" />
                <div>
                  <h2 className="text-sm font-semibold text-white">Active Budget Partition</h2>
                  <p className="text-xs text-[#8a8f98]">Zero cross-platform budget duplication</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('campaigns')}
                className="linear-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Campaigns <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {campaigns.slice(0, 4).map((cmp) => (
                <div
                  key={cmp.id}
                  className="linear-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        cmp.status === 'active'
                          ? 'bg-emerald-400'
                          : cmp.status === 'emergency_paused'
                          ? 'bg-rose-500'
                          : 'bg-[#8a94f8]'
                      }`}
                    />
                    <div>
                      <div className="font-medium uppercase text-white">{cmp.platform}</div>
                      <div className="text-[11px] text-[#6b7280]">
                        {cmp.country} · {cmp.objective}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tabular font-mono font-semibold text-white">
                      ${cmp.dailyBudget.toFixed(2)}/d
                    </div>
                    <div className="text-[10px] capitalize text-[#8a8f98]">{cmp.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-[#8a8f98]">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-[#8a94f8]" />9 Universal Ad Adapters Ready
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              Synced
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
