'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  CreditCard,
  OctagonAlert,
  Shield,
  Sliders
} from 'lucide-react';
import {
  AnalyticsOverview,
  AutomationConfig,
  AutomationLevel,
  OptimizationDecision,
  SubscriptionTier
} from '@/types/platform';

interface AnalyticsAutomationAdminViewProps {
  analytics: AnalyticsOverview;
  automationConfig: AutomationConfig;
  optimizationDecisions: OptimizationDecision[];
  automationLogs: {
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    detail: string;
  }[];
  subscription: {
    tier: SubscriptionTier;
    status: string;
    monthlyPriceUsd: number;
    usageThisMonth: {
      productScans: number;
      researchJobs: number;
      creativeGenerations: number;
      campaignPublishes: number;
    };
  };
  onRefreshWorkspace: () => Promise<void>;
}

interface AdminSnapshot {
  kpis: {
    totalRegisteredCustomers: number;
    activeSubscriptions: number;
    monthlyRecurringRevenueUsd: number;
    monthlyChurnPct: number;
    aiApiConsumptionUsd: number;
    grossMarginPct: number;
    failedJobs24h: number;
    integrationErrors24h: number;
  };
  infrastructureHealth: Record<string, string>;
}

const PLANS: {
  tier: SubscriptionTier;
  name: string;
  price: string;
  desc: string;
  perks: string[];
}[] = [
  {
    tier: 'starter',
    name: 'Starter',
    price: '$29/mo',
    desc: 'Solo founders testing product-market fit',
    perks: ['10 URL product scans/mo', 'Competitor discovery', 'Basic AI copy & creatives', '1 workspace']
  },
  {
    tier: 'growth',
    name: 'Growth',
    price: '$99/mo',
    desc: 'Scaling D2C & multi-channel advertisers',
    perks: ['16-country market scoring', 'Expanded ad library analysis', 'Multiple ad accounts', 'Cross-platform analytics']
  },
  {
    tier: 'professional',
    name: 'Professional',
    price: '$299/mo',
    desc: 'Full 10-agent automation & Creative Studio',
    perks: ['Full 10-Agent Orchestrator', 'Video scripts + 25 variants', 'Autonomous optimizer + spend caps', 'Multi-user RBAC']
  },
  {
    tier: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    desc: 'Global brands & agencies with custom SLAs',
    perks: ['Custom spend governance', 'Approval workflows', 'Dedicated queues & API access', 'Enterprise compliance SLA']
  }
];

export function AnalyticsAutomationAdminView({
  analytics,
  automationConfig,
  optimizationDecisions,
  automationLogs,
  subscription,
  onRefreshWorkspace
}: AnalyticsAutomationAdminViewProps) {
  const [dailyCap, setDailyCap] = useState(automationConfig.dailySpendingLimit);
  const [monthlyCap, setMonthlyCap] = useState(automationConfig.monthlySpendingLimit);
  const [maxStepPct, setMaxStepPct] = useState(automationConfig.maxBudgetIncreasePct);
  const [maxCpa, setMaxCpa] = useState(automationConfig.maxCpaLimit);
  const [savingGov, setSavingGov] = useState(false);
  const [adminData, setAdminData] = useState<AdminSnapshot | null>(null);
  const [switchingPlan, setSwitchingPlan] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/admin')
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setAdminData(j.data as AdminSnapshot);
      })
      .catch(() => {});
  }, []);

  const updateAutomationSettings = async (patch: Partial<AutomationConfig>) => {
    setSavingGov(true);
    try {
      await fetch('/api/v1/automation/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      await onRefreshWorkspace();
    } finally {
      setSavingGov(false);
    }
  };

  const triggerEmergencyStop = async (active: boolean) => {
    setSavingGov(true);
    try {
      await fetch('/api/v1/automation/pause-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active })
      });
      await onRefreshWorkspace();
    } finally {
      setSavingGov(false);
    }
  };

  const handlePlanChange = async (tier: SubscriptionTier) => {
    setSwitchingPlan(tier);
    try {
      await fetch('/api/v1/billing/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      });
      await onRefreshWorkspace();
    } finally {
      setSwitchingPlan(null);
    }
  };

  const { totals } = analytics;

  return (
    <div className="space-y-6">
      {/* Performance & Multi-Touch Attribution Analytics */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Performance & Deduplicated Attribution Engine
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-orange-400" />
              Verified Incremental Revenue vs. Platform-Reported Claims
            </h2>
            <p className="mt-1 text-xs text-slate-400">{analytics.attributionDisclosure}</p>
          </div>
        </div>

        {/* Exact Blueprint Formulas KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">Total Spend</div>
            <div className="mt-1 font-mono text-base font-bold text-white">
              ${totals.spend.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">Platform Rev</div>
            <div className="mt-1 font-mono text-base font-bold text-slate-300">
              ${totals.platformReportedRevenue.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
            <div className="text-[10px] uppercase text-emerald-400">Verified Rev</div>
            <div className="mt-1 font-mono text-base font-bold text-emerald-300">
              ${totals.verifiedIncrementalRevenue.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
            <div className="text-[10px] uppercase text-emerald-400">Verified ROAS</div>
            <div className="mt-1 font-mono text-base font-bold text-emerald-300">
              {totals.verifiedRoas.toFixed(2)}x
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">CTR (Clk/Imp)</div>
            <div className="mt-1 font-mono text-base font-bold text-white">
              {totals.ctr.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">CPC / CPM</div>
            <div className="mt-1 font-mono text-sm font-bold text-white">
              ${totals.cpc.toFixed(2)} / ${totals.cpm.toFixed(1)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">CPA (Spd/Conv)</div>
            <div className="mt-1 font-mono text-base font-bold text-orange-300">
              ${totals.cpa.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] uppercase text-slate-500">CVR / AOV</div>
            <div className="mt-1 font-mono text-sm font-bold text-white">
              {totals.cvr.toFixed(2)}% / ${totals.aov.toFixed(0)}
            </div>
          </div>
        </div>

        {/* Multi-Touch Attribution + Platform & Creative Performance */}
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              5 Attribution Models Comparison
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {analytics.attributionModels.map((m) => (
                <div
                  key={m.model}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                >
                  <span className="font-medium text-slate-200">{m.label}</span>
                  <span className="font-mono text-slate-300">
                    ${m.attributedRevenue.toLocaleString()} ·{' '}
                    <strong className="text-emerald-400">{m.roas.toFixed(2)}x</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Performance by Ad Network
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {analytics.byPlatform.map((row) => (
                <div
                  key={row.platform}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                >
                  <div>
                    <span className="font-bold uppercase text-white">{row.platform}</span>
                    <span className="ml-2 text-slate-400">${row.spend} spend</span>
                  </div>
                  <div className="font-mono text-right">
                    <span className="text-slate-300">CPA ${row.cpa.toFixed(2)}</span> ·{' '}
                    <strong className="text-emerald-400">{row.roas.toFixed(2)}x</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Creative ID Attribution & Fatigue Monitor
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {analytics.byCreative.map((cr) => (
                <div
                  key={cr.creativeCode}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono text-[11px] text-orange-300">{cr.creativeCode}</div>
                    <div className="text-slate-200 font-medium">{cr.conceptName}</div>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className="text-emerald-400">{cr.roas.toFixed(2)}x ROAS</div>
                    <div
                      className={
                        cr.fatigueScore > 65 ? 'text-rose-400' : 'text-slate-400'
                      }
                    >
                      Fatigue: {cr.fatigueScore}/100
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Autonomous Advertising Optimizer & Spend Governance */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Autonomous Optimization & Safety Controls
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Bot className="h-5 w-5 text-orange-400" />3 Automation Levels, Hard Spend Caps &
              Emergency Kill Switch
            </h2>
          </div>

          <button
            type="button"
            disabled={savingGov}
            onClick={() => triggerEmergencyStop(!automationConfig.emergencyStopActive)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              automationConfig.emergencyStopActive
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-rose-600 text-white hover:bg-rose-500'
            }`}
          >
            <OctagonAlert className="h-4 w-4" />
            {automationConfig.emergencyStopActive
              ? 'Release Emergency Stop (Move to Paused)'
              : 'EMERGENCY PAUSE ALL CAMPAIGNS'}
          </button>
        </div>

        {/* 3 Automation Levels */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              level: 1 as AutomationLevel,
              title: 'Level 1 — Recommendations Only',
              desc: 'AI analyzes telemetry and proposes optimizations; human strategist approves every change.'
            },
            {
              level: 2 as AutomationLevel,
              title: 'Level 2 — Semi-Automatic',
              desc: 'AI prepares new creative drafts, pauses broken/high-CPA losers, and queues scale steps for approval.'
            },
            {
              level: 3 as AutomationLevel,
              title: 'Level 3 — Controlled Autonomous',
              desc: 'AI scales verified winners within max step %, rotates fatigued ads, and enforces hard spend caps.'
            }
          ].map((item) => {
            const active = automationConfig.automationLevel === item.level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => updateAutomationSettings({ automationLevel: item.level })}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-orange-500 bg-orange-500/10'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white">{item.title}</span>
                  {active && (
                    <span className="rounded bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-400">{item.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Hard Financial Guardrails + Rule Decisions */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 space-y-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-slate-300">
              <Sliders className="h-4 w-4 text-orange-400" />
              Financial Safety Guardrails
            </div>
            <div>
              <label className="text-slate-400">Daily Organization Spend Cap ($)</label>
              <input
                type="number"
                value={dailyCap}
                onChange={(e) => setDailyCap(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="text-slate-400">Monthly Spend Cap ($)</label>
              <input
                type="number"
                value={monthlyCap}
                onChange={(e) => setMonthlyCap(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-slate-400">Max Scale Step (%)</label>
                <input
                  type="number"
                  value={maxStepPct}
                  onChange={(e) => setMaxStepPct(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-slate-400">Max CPA Ceiling ($)</label>
                <input
                  type="number"
                  value={maxCpa}
                  onChange={(e) => setMaxCpa(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-white"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={savingGov}
              onClick={() =>
                updateAutomationSettings({
                  dailySpendingLimit: dailyCap,
                  monthlySpendingLimit: monthlyCap,
                  maxBudgetIncreasePct: maxStepPct,
                  maxCpaLimit: maxCpa
                })
              }
              className="w-full rounded-lg bg-orange-500 py-2 font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-50"
            >
              Save Spend Governance Caps
            </button>
          </div>

          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-950/80 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Live Autonomous Rule Evaluations (7 Blueprint Optimization Rules)
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              {optimizationDecisions.map((dec) => (
                <div
                  key={dec.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white">
                      {dec.campaignName} ({dec.platform.toUpperCase()})
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        dec.executionStatus === 'executed'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : dec.executionStatus === 'paused_emergency'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {dec.executionStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-orange-300 font-medium">
                    Trigger: {dec.conditionTriggered} → {dec.proposedAction}
                  </div>
                  <p className="mt-1 text-slate-400">{dec.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Trail */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Immutable Governance & Automation Audit Log
          </h4>
          <div className="mt-2.5 max-h-40 overflow-y-auto space-y-1.5 text-xs">
            {automationLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-900/70 px-3 py-1.5"
              >
                <div>
                  <span className="font-semibold text-orange-300">{log.actor}:</span>{' '}
                  <strong className="text-white">{log.action}</strong> —{' '}
                  <span className="text-slate-300">{log.detail}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SaaS Billing Plans + Internal Platform Owner Admin Console */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                SaaS Subscription & Usage Metering
              </span>
              <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-orange-400" />
                Commercial Pricing Tiers (Stripe Ready)
              </h2>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase text-emerald-300">
              Current: {subscription.tier}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((pl) => {
              const isCurrent = subscription.tier === pl.tier;
              return (
                <div
                  key={pl.tier}
                  className={`rounded-xl border p-4 flex flex-col justify-between text-xs ${
                    isCurrent
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-slate-800 bg-slate-950/70'
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm text-white">{pl.name}</div>
                    <div className="mt-1 text-lg font-extrabold text-orange-300">{pl.price}</div>
                    <p className="mt-1 text-[11px] text-slate-400">{pl.desc}</p>
                    <ul className="mt-3 space-y-1 text-[11px] text-slate-300">
                      {pl.perks.map((pk, idx) => (
                        <li key={idx}>• {pk}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent || switchingPlan === pl.tier}
                    onClick={() => handlePlanChange(pl.tier)}
                    className={`mt-4 w-full rounded-lg py-2 font-semibold transition ${
                      isCurrent
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-orange-500 text-slate-950 hover:bg-orange-400'
                    }`}
                  >
                    {isCurrent ? 'Active Plan' : 'Select Tier'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Internal Platform Admin Console */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Internal SaaS Owner View
            </span>
            <h3 className="mt-1 text-lg font-bold text-white flex items-center gap-2">
              <Shield className="h-5 w-5 text-sky-400" />
              Platform Admin & Telemetry
            </h3>

            {adminData && (
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-slate-400">Platform MRR</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-emerald-400">
                    ${adminData.kpis.monthlyRecurringRevenueUsd.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-slate-400">Active Orgs</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-white">
                    {adminData.kpis.activeSubscriptions} / {adminData.kpis.totalRegisteredCustomers}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-slate-400">AI API Cost / Margin</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-white">
                    ${adminData.kpis.aiApiConsumptionUsd} ({adminData.kpis.grossMarginPct}%)
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-slate-400">Monthly Churn</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-sky-300">
                    {adminData.kpis.monthlyChurnPct}%
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                Workspace Metered Consumption
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>URL Product Scans</span>
                  <strong className="font-mono">{subscription.usageThisMonth.productScans}</strong>
                </div>
                <div className="flex justify-between">
                  <span>10-Agent Research Jobs</span>
                  <strong className="font-mono">{subscription.usageThisMonth.researchJobs}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Creatives Synthesized</span>
                  <strong className="font-mono">
                    {subscription.usageThisMonth.creativeGenerations}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Campaigns Published</span>
                  <strong className="font-mono">
                    {subscription.usageThisMonth.campaignPublishes}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
