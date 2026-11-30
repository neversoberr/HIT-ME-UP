'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bot,
  CheckCircle2,
  CreditCard,
  Play,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import {
  AnalyticsOverview,
  AutomationConfig,
  AutomationLevel,
  OptimizationDecision,
  SubscriptionTier
} from '@/types/platform';

export interface WorkspaceSubscriptionState {
  tier: SubscriptionTier;
  monthlyPriceUsd: number;
  status: string;
  usageThisMonth: {
    productScans: number;
    researchJobs: number;
    creativeGenerations: number;
    campaignPublishes: number;
  };
}

export interface AutomationAuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

interface AnalyticsAutomationAdminViewProps {
  section: 'attribution' | 'autopilot';
  analytics: AnalyticsOverview;
  optimizationDecisions: OptimizationDecision[];
  automationConfig: AutomationConfig;
  automationLogs: AutomationAuditLogItem[];
  subscription: WorkspaceSubscriptionState;
  supabaseConfigured: boolean;
  onRefreshWorkspace: () => Promise<void>;
}

const PLAN_OPTIONS: { tier: SubscriptionTier; label: string; monthlyPriceUsd: number }[] = [
  { tier: 'starter', label: 'Starter', monthlyPriceUsd: 29 },
  { tier: 'growth', label: 'Growth', monthlyPriceUsd: 99 },
  { tier: 'professional', label: 'Professional', monthlyPriceUsd: 299 },
  { tier: 'enterprise', label: 'Enterprise', monthlyPriceUsd: 999 }
];

export function AnalyticsAutomationAdminView({
  section,
  analytics,
  optimizationDecisions,
  automationConfig,
  automationLogs,
  subscription,
  supabaseConfigured,
  onRefreshWorkspace
}: AnalyticsAutomationAdminViewProps) {
  const [limitInput, setLimitInput] = useState<number>(automationConfig.dailySpendingLimit);
  const [maxCpaInput, setMaxCpaInput] = useState<number>(automationConfig.maxCpaLimit);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setLimitInput(automationConfig.dailySpendingLimit);
    setMaxCpaInput(automationConfig.maxCpaLimit);
  }, [automationConfig.dailySpendingLimit, automationConfig.maxCpaLimit]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleSimulateBatch = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/analytics/simulate', { method: 'POST' });
      const json = await res.json();
      if (json.ok) {
        showToast('Ingested & deduplicated a fresh 7-day attribution telemetry batch.');
        await onRefreshWorkspace();
      }
    } finally {
      setBusy(false);
    }
  };

  const updateAutopilotSettings = async (
    newLevel?: AutomationLevel,
    newLimit?: number,
    newMaxCpa?: number
  ) => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/automation/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          automationLevel: newLevel ?? automationConfig.automationLevel,
          dailySpendingLimit: newLimit ?? limitInput,
          maxCpaLimit: newMaxCpa ?? maxCpaInput
        })
      });
      const json = await res.json();
      if (json.ok) {
        showToast(
          `Governance updated: Level ${json.data.automationLevel} · $${json.data.dailySpendingLimit}/day cap · Max CPA $${json.data.maxCpaLimit}.`
        );
        await onRefreshWorkspace();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleExecuteCycle = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/optimization/execute', { method: 'POST' });
      const json = await res.json();
      if (json.ok) {
        showToast(
          `Executed Level ${automationConfig.automationLevel} optimization cycle across ${optimizationDecisions.length} evaluated campaigns.`
        );
        await onRefreshWorkspace();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmergencyStop = async (activate: boolean) => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/automation/pause-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: activate })
      });
      const json = await res.json();
      if (json.ok) {
        showToast(
          activate
            ? 'Emergency Stop engaged: all active campaigns paused immediately.'
            : 'Emergency Stop released: campaigns remain paused for manual review.'
        );
        await onRefreshWorkspace();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTierSwitch = async (tier: SubscriptionTier) => {
    setBusy(true);
    try {
      const res = await fetch('/api/v1/billing/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      });
      const json = await res.json();
      if (json.ok) {
        showToast(`Switched workspace plan to ${tier.toUpperCase()}.`);
        await onRefreshWorkspace();
      }
    } finally {
      setBusy(false);
    }
  };

  // --------------------------------------------------------------------------
  // VIEW 1: DEDUPLICATED ATTRIBUTION, MULTI-TOUCH MODELS & CREATIVE FATIGUE
  // --------------------------------------------------------------------------
  if (section === 'attribution') {
    const { totals } = analytics;
    const inflationPct =
      totals.verifiedIncrementalRevenue > 0
        ? Math.round(
            ((totals.platformReportedRevenue - totals.verifiedIncrementalRevenue) /
              totals.verifiedIncrementalRevenue) *
              100
          )
        : 0;

    return (
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-medium text-[#8a94f8]">
              Module H · Unified Attribution & Creative Fatigue
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Deduplicated Storefront Revenue vs. Ad-Platform Claims
            </h1>
            <p className="mt-1 max-w-3xl text-xs text-[#8a8f98]">
              {analytics.attributionDisclosure}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSimulateBatch}
            className="linear-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            Simulate +7d Telemetry
          </button>
        </div>

        {toast && (
          <div className="rounded-xl border border-[#5e6ad2]/40 bg-[#5e6ad2]/15 px-4 py-3 text-xs text-white">
            {toast}
          </div>
        )}

        {/* 6 Clean KPI Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total Spend', val: `$${totals.spend.toLocaleString()}` },
            {
              label: 'Verified Revenue',
              val: `$${totals.verifiedIncrementalRevenue.toLocaleString()}`
            },
            {
              label: 'Platform Claimed',
              val: `$${totals.platformReportedRevenue.toLocaleString()} (+${inflationPct}%)`
            },
            { label: 'Verified ROAS', val: `${totals.verifiedRoas}x` },
            { label: 'Average CPA', val: `$${totals.cpa}` },
            { label: 'CTR / CVR', val: `${totals.ctr}% / ${totals.cvr}%` }
          ].map((kpi) => (
            <div key={kpi.label} className="linear-panel rounded-2xl p-4">
              <div className="text-[11px] text-[#8a8f98]">{kpi.label}</div>
              <div className="tabular mt-1.5 font-mono text-lg font-semibold text-white">
                {kpi.val}
              </div>
            </div>
          ))}
        </div>

        {/* Attribution Models + Channel Breakdown */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="linear-panel space-y-4 rounded-2xl p-6 lg:col-span-5">
            <h2 className="text-sm font-semibold text-white">
              Multi-Touch Attribution Model Comparison
            </h2>
            <div className="space-y-3 text-xs">
              {analytics.attributionModels.map((m) => (
                <div
                  key={m.model}
                  className="linear-subcard flex items-center justify-between rounded-xl px-4 py-3"
                >
                  <div>
                    <div className="font-medium text-white">{m.label}</div>
                    <div className="text-[11px] text-[#8a8f98]">
                      Attributed: ${m.attributedRevenue.toLocaleString()}
                    </div>
                  </div>
                  <span className="tabular font-mono text-sm font-semibold text-emerald-400">
                    {m.roas}x ROAS
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="linear-panel overflow-hidden rounded-2xl lg:col-span-7">
            <div className="border-b border-white/[0.06] px-5 py-4 text-xs font-semibold text-white">
              Channel Breakdown (Platform Claimed vs. Verified Revenue)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] text-[11px] text-[#8a8f98]">
                  <tr>
                    <th className="px-5 py-3">Platform</th>
                    <th className="px-3 py-3 text-right">Spend</th>
                    <th className="px-3 py-3 text-right">Claimed Rev</th>
                    <th className="px-3 py-3 text-right">Verified Rev</th>
                    <th className="px-3 py-3 text-right">CPA</th>
                    <th className="px-5 py-3 text-right">Verified ROAS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {analytics.byPlatform.map((row) => (
                    <tr key={row.platform} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3 font-medium uppercase text-white">
                        {row.platform}
                      </td>
                      <td className="tabular px-3 py-3 text-right font-mono text-[#d1d5db]">
                        ${row.spend.toLocaleString()}
                      </td>
                      <td className="tabular px-3 py-3 text-right font-mono text-[#8a8f98]">
                        ${row.platformRevenue.toLocaleString()}
                      </td>
                      <td className="tabular px-3 py-3 text-right font-mono font-semibold text-emerald-400">
                        ${row.verifiedRevenue.toLocaleString()}
                      </td>
                      <td className="tabular px-3 py-3 text-right font-mono text-[#d1d5db]">
                        ${row.cpa}
                      </td>
                      <td className="tabular px-5 py-3 text-right font-mono font-semibold text-white">
                        {row.roas}x
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Creative Fatigue Matrix */}
        <div className="linear-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <TrendingUp className="h-4 w-4 text-[#8a94f8]" />
              Creative ID Performance & Fatigue Diagnostics
            </h2>
            <span className="text-xs text-[#8a8f98]">
              Linked deterministically via Creative Code
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {analytics.byCreative.map((cr) => (
              <div key={cr.creativeCode} className="linear-subcard rounded-xl p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#8a94f8]">{cr.creativeCode}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      cr.fatigueScore >= 72
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {cr.fatigueScore >= 72 ? 'fatigued' : 'healthy'}
                  </span>
                </div>
                <div className="mt-1.5 font-medium text-white line-clamp-1">
                  {cr.conceptName}
                </div>
                <div className="tabular mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
                  <div>
                    <span className="text-[#8a8f98]">ROAS</span>
                    <div className="font-mono font-semibold text-white">{cr.roas}x</div>
                  </div>
                  <div>
                    <span className="text-[#8a8f98]">CTR</span>
                    <div className="font-mono font-semibold text-white">{cr.ctr}%</div>
                  </div>
                  <div>
                    <span className="text-[#8a8f98]">Fatigue</span>
                    <div
                      className={`font-mono font-semibold ${
                        cr.fatigueScore >= 72 ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {cr.fatigueScore}/100
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW 2: AUTOPILOT GOVERNANCE, BILLING & SYSTEM AUDIT LOGS
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-medium text-[#8a94f8]">
            Modules I, J & K · Autonomous Governance, Billing & Ops
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            3-Level Autopilot Guardrails, Emergency Stop & Workspace Billing
          </h1>
        </div>
        <button
          type="button"
          disabled={busy || automationConfig.emergencyStopActive}
          onClick={handleExecuteCycle}
          className="linear-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5" />
          Run Optimizer Cycle
        </button>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#5e6ad2]/40 bg-[#5e6ad2]/15 px-4 py-3 text-xs text-white">
          {toast}
        </div>
      )}

      {/* Autopilot + Emergency Stop */}
      <div className="linear-panel space-y-6 rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#8a94f8]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Autonomous Budget & Creative Optimizer
              </h2>
              <p className="text-xs text-[#8a8f98]">
                Max +{automationConfig.maxBudgetIncreasePct}% step · Max CPA $
                {automationConfig.maxCpaLimit} · Bounded by ${automationConfig.dailySpendingLimit}
                /day safety cap
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => handleEmergencyStop(!automationConfig.emergencyStopActive)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              automationConfig.emergencyStopActive
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
            }`}
          >
            <AlertOctagon className="h-4 w-4" />
            {automationConfig.emergencyStopActive
              ? 'Release Emergency Stop'
              : 'Engage Emergency Stop'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8">
            {(
              [
                {
                  level: 1 as AutomationLevel,
                  title: 'Level 1 · Recommendations',
                  desc: 'Surface diagnostics only; zero automated spend edits.'
                },
                {
                  level: 2 as AutomationLevel,
                  title: 'Level 2 · Safety Guardrails',
                  desc: 'Auto-pause high-CPA spenders & queue scale steps.'
                },
                {
                  level: 3 as AutomationLevel,
                  title: 'Level 3 · Controlled Autopilot',
                  desc: 'Scale verified winners within daily spending cap.'
                }
              ] as const
            ).map((lvl) => {
              const active = automationConfig.automationLevel === lvl.level;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  disabled={busy}
                  onClick={() => updateAutopilotSettings(lvl.level, limitInput, maxCpaInput)}
                  className={`rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-[#5e6ad2] bg-[#5e6ad2]/12'
                      : 'linear-subcard hover:border-white/[0.14]'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{lvl.title}</div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#8a8f98]">{lvl.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="linear-subcard space-y-3 rounded-xl p-4 lg:col-span-4 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-[#8a8f98]">Daily Cap ($)</label>
                <input
                  type="number"
                  min={50}
                  max={25000}
                  value={limitInput}
                  onChange={(e) => setLimitInput(Number(e.target.value))}
                  className="tabular mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-2.5 py-1.5 font-mono text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#8a8f98]">Max CPA ($)</label>
                <input
                  type="number"
                  min={5}
                  max={5000}
                  value={maxCpaInput}
                  onChange={(e) => setMaxCpaInput(Number(e.target.value))}
                  className="tabular mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-2.5 py-1.5 font-mono text-white focus:outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                updateAutopilotSettings(automationConfig.automationLevel, limitInput, maxCpaInput)
              }
              className="linear-btn-primary w-full rounded-lg py-2 font-medium"
            >
              Save Guardrails
            </button>
          </div>
        </div>

        {/* Optimization Decisions */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {optimizationDecisions.map((dec) => (
            <div
              key={dec.id}
              className="linear-subcard flex flex-col justify-between space-y-3 rounded-xl p-4 text-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono uppercase text-[#8a94f8]">{dec.platform}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                      dec.executionStatus === 'executed'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : dec.executionStatus === 'paused_emergency'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {dec.executionStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="font-semibold text-white">{dec.campaignName}</div>
                <div className="text-[11px] text-[#9aa3ff]">{dec.conditionTriggered}</div>
                <p className="leading-relaxed text-[#9ca3af]">{dec.explanation}</p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#090a0d] p-2.5 text-[11px] font-medium text-emerald-300">
                {dec.proposedAction}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Billing + Audit Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="linear-panel space-y-5 rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <CreditCard className="h-4 w-4 text-[#8a94f8]" />
              Workspace Subscription & Usage Metering
            </h3>
            <span className="text-xs text-emerald-400 uppercase font-medium">
              {subscription.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PLAN_OPTIONS.map((plan) => {
              const isCurrent = subscription.tier === plan.tier;
              return (
                <div
                  key={plan.tier}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-xs ${
                    isCurrent ? 'border-[#5e6ad2] bg-[#5e6ad2]/12' : 'linear-subcard'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">{plan.label}</div>
                    <div className="tabular mt-1 font-mono text-base font-semibold text-white">
                      ${plan.monthlyPriceUsd}
                      <span className="text-[10px] font-normal text-[#8a8f98]">/mo</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent || busy}
                    onClick={() => handleTierSwitch(plan.tier)}
                    className={`mt-3 w-full rounded-lg py-1.5 text-[11px] font-medium ${
                      isCurrent ? 'bg-emerald-500/15 text-emerald-300' : 'linear-btn-secondary'
                    }`}
                  >
                    {isCurrent ? 'Active Plan' : 'Switch'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            {[
              { label: 'URL Scans', val: subscription.usageThisMonth.productScans },
              { label: 'Research Runs', val: subscription.usageThisMonth.researchJobs },
              { label: 'Creatives', val: subscription.usageThisMonth.creativeGenerations },
              { label: 'Publishes', val: subscription.usageThisMonth.campaignPublishes }
            ].map((u) => (
              <div key={u.label} className="linear-subcard rounded-xl p-3.5">
                <div className="text-[11px] text-[#8a8f98]">{u.label}</div>
                <div className="tabular mt-1 font-mono text-base font-semibold text-white">
                  {u.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="linear-panel space-y-4 rounded-2xl p-6 lg:col-span-5 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Activity className="h-4 w-4 text-emerald-400" />
              Immutable Audit Trail
            </h3>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {supabaseConfigured ? 'Supabase Synced' : 'Runtime Active'}
            </span>
          </div>

          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {automationLogs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="linear-subcard space-y-1 rounded-xl px-3.5 py-2.5 text-[11px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{log.action}</span>
                  <span className="text-[#6b7280]">{log.actor}</span>
                </div>
                <p className="text-[#9ca3af] leading-relaxed">{log.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
