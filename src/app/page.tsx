'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Compass,
  Database,
  Globe2,
  OctagonAlert,
  Palette,
  Rocket,
  Sparkles
} from 'lucide-react';
import {
  AdvertisingPlatform,
  AnalyticsOverview,
  AutomationConfig,
  ConnectedAdAccount,
  FullIntelligenceWorkspaceReport,
  OptimizationDecision,
  PlatformHierarchyMapping,
  SubscriptionTier,
  UniversalCampaign
} from '@/types/platform';
import { IntelligenceCommandView } from '@/components/os/IntelligenceCommandView';
import { ResearchStrategyView } from '@/components/os/ResearchStrategyView';
import { CreativeStudioView } from '@/components/os/CreativeStudioView';
import { CampaignIntegrationsView } from '@/components/os/CampaignIntegrationsView';
import { AnalyticsAutomationAdminView } from '@/components/os/AnalyticsAutomationAdminView';
import { SupabaseAuthModal } from '@/components/os/SupabaseAuthModal';

type ActiveTab =
  | 'intelligence'
  | 'research_strategy'
  | 'creative_studio'
  | 'campaigns_integrations'
  | 'analytics_governance';

interface WorkspaceApiPayload {
  organization: { id: string; name: string; slug: string; defaultCurrency: string };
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
  latestReport: FullIntelligenceWorkspaceReport;
  campaigns: UniversalCampaign[];
  connectedAccounts: ConnectedAdAccount[];
  automationConfig: AutomationConfig;
  analytics: AnalyticsOverview;
  optimizationDecisions: OptimizationDecision[];
  automationLogs: {
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    detail: string;
  }[];
  integrationMatrix: Record<AdvertisingPlatform, PlatformHierarchyMapping>;
}

export default function AIAdsIntelligenceOSPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('intelligence');
  const [workspace, setWorkspace] = useState<WorkspaceApiPayload | null>(null);
  const [supabaseStatus, setSupabaseStatus] = useState<{
    configured: boolean;
    url?: string | null;
    urlHost?: string | null;
  }>({ configured: false, url: null });
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    const res = await fetch('/api/v1/workspace', { cache: 'no-store' });
    const json = await res.json();
    if (json.ok) {
      setWorkspace(json.data as WorkspaceApiPayload);
      if (json.supabase) setSupabaseStatus(json.supabase);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  const handleScanUrl = async (url: string) => {
    setScanning(true);
    setToast(null);
    try {
      const res = await fetch('/api/v1/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const json = await res.json();
      if (!json.ok) {
        setToast(json.error || 'URL scan failed.');
      } else {
        await fetchWorkspace();
        setToast(
          `10-Agent Intelligence Pipeline completed for ${json.data.report.product.productName} (${json.data.report.marketReport.markets.length} markets scored).`
        );
      }
    } finally {
      setScanning(false);
    }
  };

  const handleRegenerateCreatives = async () => {
    await fetch('/api/v1/creatives/generate', { method: 'POST' });
    await fetchWorkspace();
    setToast('Synthesized fresh multi-format creative pack with 10-point policy verification.');
  };

  const handleQuickEmergencyToggle = async () => {
    if (!workspace) return;
    const nextState = !workspace.automationConfig.emergencyStopActive;
    await fetch('/api/v1/automation/pause-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: nextState })
    });
    await fetchWorkspace();
    setToast(
      nextState
        ? 'EMERGENCY STOP ACTIVATED: Paused campaigns & halted autonomous budget scaling.'
        : 'Emergency stop released: Campaigns moved to Paused state for manual review.'
    );
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'intelligence',
      label: 'URL & Global Markets',
      subtitle: 'Modules A, B & 10 Agents',
      icon: Globe2
    },
    {
      id: 'research_strategy',
      label: 'Competitors, Audience & Strategy',
      subtitle: 'Modules C, D & E',
      icon: Compass
    },
    {
      id: 'creative_studio',
      label: 'Creative Production Studio',
      subtitle: 'Module F · Copy, Video & Policy',
      icon: Palette
    },
    {
      id: 'campaigns_integrations',
      label: 'Campaigns & 9 Ad Networks',
      subtitle: 'Module G & Universal OAuth',
      icon: Rocket
    },
    {
      id: 'analytics_governance',
      label: 'Attribution, Optimizer & SaaS',
      subtitle: 'ROAS, Safety Caps, Billing & Admin',
      icon: BarChart3
    }
  ];

  if (loading || !workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 border border-orange-500/30">
            <Sparkles className="h-6 w-6 animate-pulse text-orange-400" />
          </div>
          <div className="text-lg font-bold text-white">
            Initializing AI Ads Intelligence Operating System...
          </div>
          <p className="text-xs text-slate-400">
            Booting 10-Agent Orchestrator, Market Scoring Engine & Universal Ad Adapters
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Global Command Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-slate-950 font-black text-sm shadow-lg shadow-orange-500/20">
              AI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">
                  AI Ads Intelligence
                </h1>
                <span className="hidden sm:inline-block rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase text-orange-300">
                  Global AI Advertising OS
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Org: <strong className="text-slate-200">{workspace.organization.name}</strong> ·
                Active Product:{' '}
                <strong className="text-orange-300">
                  {workspace.latestReport.product.productName}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* External Supabase Status Pill */}
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-orange-500/50"
            >
              <Database className="h-3.5 w-3.5 text-orange-400" />
              <span>
                Supabase:{' '}
                <strong
                  className={
                    supabaseStatus.configured ? 'text-emerald-400' : 'text-amber-300'
                  }
                >
                  {supabaseStatus.configured ? 'Connected' : 'Configure Keys'}
                </strong>
              </span>
            </button>

            {/* Automation Level Badge */}
            <button
              type="button"
              onClick={() => setActiveTab('analytics_governance')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-700"
            >
              Level <strong className="text-orange-300">{workspace.automationConfig.automationLevel}</strong>{' '}
              · Cap <strong className="text-emerald-400">${workspace.automationConfig.dailySpendingLimit}/d</strong>
            </button>

            {/* Emergency Kill Switch */}
            <button
              type="button"
              onClick={handleQuickEmergencyToggle}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                workspace.automationConfig.emergencyStopActive
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'border border-rose-500/40 bg-rose-950/40 text-rose-300 hover:bg-rose-900/50'
              }`}
            >
              <OctagonAlert className="h-3.5 w-3.5" />
              {workspace.automationConfig.emergencyStopActive
                ? 'EMERGENCY PAUSED (CLICK TO RELEASE)'
                : 'Emergency Stop'}
            </button>
          </div>
        </div>

        {/* Module Navigation Tabs */}
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto pb-2 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2 text-left transition ${
                    isActive
                      ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/15'
                      : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-slate-950' : 'text-orange-400'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-bold leading-tight">{item.label}</div>
                    <div
                      className={`text-[10px] ${
                        isActive ? 'text-slate-900/80 font-medium' : 'text-slate-500'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Emergency Stop Active Banner */}
      {workspace.automationConfig.emergencyStopActive && (
        <div className="border-b border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-center text-xs text-rose-200">
          <strong>ORGANIZATION EMERGENCY STOP ACTIVE:</strong> All new campaign launches and
          autonomous budget increases are blocked, and pause commands have been dispatched to
          connected ad networks (provider auction settlement delays may take a few minutes).
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="mx-auto mt-4 max-w-[1520px] px-4 sm:px-6">
          <div className="flex items-center justify-between rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-2.5 text-xs text-orange-200">
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-4 text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main OS Workspace Content */}
      <main className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6">
        {activeTab === 'intelligence' && (
          <IntelligenceCommandView
            report={workspace.latestReport}
            scanning={scanning}
            onScanUrl={handleScanUrl}
          />
        )}

        {activeTab === 'research_strategy' && (
          <ResearchStrategyView
            competitorReport={workspace.latestReport.competitorReport}
            audienceSegments={workspace.latestReport.audienceSegments}
            strategy={workspace.latestReport.strategy}
          />
        )}

        {activeTab === 'creative_studio' && (
          <CreativeStudioView
            creatives={workspace.latestReport.creatives}
            onRegenerateCreatives={handleRegenerateCreatives}
          />
        )}

        {activeTab === 'campaigns_integrations' && (
          <CampaignIntegrationsView
            campaigns={workspace.campaigns}
            accounts={workspace.connectedAccounts}
            integrationMatrix={workspace.integrationMatrix}
            dailySpendingLimit={workspace.automationConfig.dailySpendingLimit}
            emergencyStopActive={workspace.automationConfig.emergencyStopActive}
            onRefreshWorkspace={fetchWorkspace}
          />
        )}

        {activeTab === 'analytics_governance' && (
          <AnalyticsAutomationAdminView
            analytics={workspace.analytics}
            automationConfig={workspace.automationConfig}
            optimizationDecisions={workspace.optimizationDecisions}
            automationLogs={workspace.automationLogs}
            subscription={workspace.subscription}
            onRefreshWorkspace={fetchWorkspace}
          />
        )}
      </main>

      <SupabaseAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        supabaseStatus={supabaseStatus}
      />
    </div>
  );
}
