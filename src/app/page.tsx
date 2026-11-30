'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertOctagon,
  BarChart3,
  Bot,
  Command,
  Compass,
  Database,
  Globe2,
  Layers,
  LayoutDashboard,
  Menu,
  PackageSearch,
  Palette,
  Rocket,
  Search,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import {
  AdvertisingPlatform,
  AnalyticsOverview,
  AutomationConfig,
  ConnectedAdAccount,
  FullIntelligenceWorkspaceReport,
  OptimizationDecision,
  PlatformHierarchyMapping,
  UniversalCampaign
} from '@/types/platform';
import {
  CustomScanOverrideInput,
  IntelligenceCommandView
} from '@/components/os/IntelligenceCommandView';
import { ResearchStrategyView } from '@/components/os/ResearchStrategyView';
import { CreativeStudioView } from '@/components/os/CreativeStudioView';
import { CampaignIntegrationsView } from '@/components/os/CampaignIntegrationsView';
import {
  AnalyticsAutomationAdminView,
  AutomationAuditLogItem,
  WorkspaceSubscriptionState
} from '@/components/os/AnalyticsAutomationAdminView';
import { SupabaseAuthModal } from '@/components/os/SupabaseAuthModal';
import { CommandScannerModal } from '@/components/os/CommandScannerModal';
import {
  ExecutiveOverviewView,
  NavSectionId
} from '@/components/os/ExecutiveOverviewView';

interface WorkspaceApiData {
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  subscription: WorkspaceSubscriptionState;
  latestReport: FullIntelligenceWorkspaceReport;
  reportsHistorySummary: {
    jobId: string;
    brandName: string;
    productName: string;
    sourceUrl: string;
    category: string;
    price: number;
    currency: string;
    createdAt: string;
  }[];
  campaigns: UniversalCampaign[];
  connectedAccounts: ConnectedAdAccount[];
  automationConfig: AutomationConfig;
  analytics: AnalyticsOverview;
  optimizationDecisions: OptimizationDecision[];
  automationLogs: AutomationAuditLogItem[];
  integrationMatrix: Record<AdvertisingPlatform, PlatformHierarchyMapping>;
}

const SIDEBAR_GROUPS: {
  label: string;
  items: {
    id: NavSectionId;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: (ws: WorkspaceApiData) => string | undefined;
  }[];
}[] = [
  {
    label: 'Command',
    items: [
      {
        id: 'overview',
        title: 'Executive Overview',
        icon: LayoutDashboard
      }
    ]
  },
  {
    label: 'Intelligence',
    items: [
      {
        id: 'product',
        title: 'Product & Funnel',
        icon: PackageSearch
      },
      {
        id: 'markets',
        title: 'Global Markets',
        icon: Globe2,
        badge: (ws) => `${ws.latestReport.marketReport.markets.length}`
      },
      {
        id: 'competitors',
        title: 'Competitors & Ads',
        icon: Compass,
        badge: (ws) => `${ws.latestReport.competitorReport.competitors.length}`
      },
      {
        id: 'audiences_strategy',
        title: 'Audiences & Strategy',
        icon: Users
      }
    ]
  },
  {
    label: 'Execution',
    items: [
      {
        id: 'creative_studio',
        title: 'Creative Studio',
        icon: Palette,
        badge: (ws) => `${ws.latestReport.creatives.length}`
      },
      {
        id: 'campaigns',
        title: 'Campaigns & Networks',
        icon: Rocket,
        badge: (ws) =>
          `${ws.campaigns.filter((c) => c.status === 'active').length}/${ws.campaigns.length}`
      }
    ]
  },
  {
    label: 'Operations',
    items: [
      {
        id: 'attribution',
        title: 'Attribution & ROAS',
        icon: BarChart3,
        badge: (ws) => `${ws.analytics.totals.verifiedRoas}x`
      },
      {
        id: 'autopilot',
        title: 'Autopilot & Billing',
        icon: Bot,
        badge: (ws) => `L${ws.automationConfig.automationLevel}`
      }
    ]
  }
];

export default function AIAdvertisingIntelligenceOSPage() {
  const [workspace, setWorkspace] = useState<WorkspaceApiData | null>(null);
  const [supabaseState, setSupabaseState] = useState<{
    configured: boolean;
    mode: string;
  }>({ configured: false, mode: 'external_supabase_ready' });
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSectionId>('overview');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/workspace', { cache: 'no-store' });
      const json = await res.json();
      if (json.ok) {
        setWorkspace(json.data as WorkspaceApiData);
        if (json.supabase) {
          setSupabaseState(json.supabase);
        }
        setErrorBanner(null);
      } else {
        setErrorBanner(json.error || 'Failed to load workspace');
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  // Global Cmd+K / Ctrl+K shortcut for Raycast-style URL Command Scanner
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setScannerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleRunScan = async (url: string, customOverride?: CustomScanOverrideInput) => {
    setIsScanning(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/v1/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, customOverride })
      });
      const json = await res.json();
      if (!json.ok) {
        setErrorBanner(json.error || 'Website intelligence scan failed');
      } else {
        await loadWorkspace();
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Scan request failed');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectReport = async (jobId: string) => {
    const res = await fetch('/api/v1/research/select', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId })
    });
    const json = await res.json();
    if (json.ok) {
      await loadWorkspace();
    }
  };

  const handleRegenerateCreatives = async () => {
    const res = await fetch('/api/v1/creatives/generate', { method: 'POST' });
    const json = await res.json();
    if (json.ok) {
      await loadWorkspace();
    }
  };

  const handleQuickEmergencyToggle = async () => {
    if (!workspace) return;
    await fetch('/api/v1/automation/pause-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !workspace.automationConfig.emergencyStopActive })
    });
    await loadWorkspace();
  };

  if (loadingInitial || !workspace || !workspace.latestReport) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#08090a] px-4 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111318] text-[#8a94f8] shadow-xl">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <h1 className="mt-4 text-sm font-medium text-white">
          Initializing AI Ads Intelligence
        </h1>
        <p className="mt-1 text-xs text-[#8a8f98]">
          Loading 10-agent intelligence workspace...
        </p>
      </div>
    );
  }

  const activeReport = workspace.latestReport;
  const emergencyActive = workspace.automationConfig.emergencyStopActive;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div className="space-y-6">
        {/* Brand Identity */}
        <div className="flex items-center justify-between px-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5e6ad2] text-white shadow-sm shadow-[#5e6ad2]/40">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-tight text-white">
                AI Ads Intelligence
              </div>
              <div className="text-[10px] text-[#6b7280]">{workspace.organization.name}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-[#8a8f98] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Raycast Quick Trigger in Sidebar */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setScannerOpen(true);
          }}
          className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-[#9ca3af] transition hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-[#8a94f8]" />
            <span>Scan URL or Product...</span>
          </span>
          <kbd className="inline-flex items-center gap-0.5 rounded border border-white/[0.1] bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-[#8a8f98]">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>

        {/* Navigation Groups */}
        <nav className="space-y-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 text-[10px] font-medium uppercase tracking-wider text-[#6b7280]">
                {group.label}
              </div>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  const badge = item.badge?.(workspace);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-white/[0.08] text-white'
                          : 'text-[#8a8f98] hover:bg-white/[0.04] hover:text-[#e5e7eb]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            active ? 'text-[#8a94f8]' : 'text-[#6b7280]'
                          }`}
                        />
                        <span>{item.title}</span>
                      </span>
                      {badge && (
                        <span
                          className={`tabular rounded px-1.5 py-0.5 font-mono text-[10px] ${
                            active
                              ? 'bg-[#5e6ad2]/25 text-[#b4bcff]'
                              : 'text-[#6b7280]'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Workspace Footer */}
      <div className="space-y-2 border-t border-white/[0.06] pt-3">
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#8a8f98] transition hover:bg-white/[0.04] hover:text-white"
        >
          <span className="inline-flex items-center gap-2">
            <Database
              className={`h-3.5 w-3.5 ${
                supabaseState.configured ? 'text-emerald-400' : 'text-[#8a94f8]'
              }`}
            />
            <span>Supabase Auth & DB</span>
          </span>
          <span
            className={`h-2 w-2 rounded-full ${
              supabaseState.configured ? 'bg-emerald-400' : 'bg-[#5e6ad2]'
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#08090a] text-[#f3f4f6]">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0b0c0f] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-white/[0.1] bg-[#0b0c0f]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Slim Glass Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#08090a]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-white/[0.08] p-1.5 text-[#8a8f98] hover:text-white lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Active Scanned Product Switcher */}
              <div className="flex items-center gap-2 min-w-0">
                <span className="hidden text-xs text-[#6b7280] sm:inline">Workspace:</span>
                <select
                  aria-label="Active Product Workspace"
                  value={activeReport.jobId}
                  onChange={(e) => handleSelectReport(e.target.value)}
                  className="max-w-[220px] sm:max-w-[340px] truncate rounded-lg border border-white/[0.08] bg-[#101217] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#5e6ad2] focus:outline-none"
                >
                  {workspace.reportsHistorySummary.map((h) => (
                    <option key={h.jobId} value={h.jobId}>
                      {h.brandName} — {h.productName} ({h.currency} {h.price})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Scan URL Button */}
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="linear-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>New Scan</span>
                <kbd className="ml-1 hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                  ⌘K
                </kbd>
              </button>

              {/* Emergency Stop Quick Pill */}
              <button
                type="button"
                onClick={handleQuickEmergencyToggle}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  emergencyActive
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-white/[0.08] bg-white/[0.03] text-[#9ca3af] hover:border-rose-500/40 hover:text-rose-200'
                }`}
              >
                <AlertOctagon className="h-3.5 w-3.5 text-rose-400" />
                <span className="hidden md:inline">
                  {emergencyActive ? 'STOP ACTIVE' : 'Kill Switch'}
                </span>
              </button>
            </div>
          </div>

          {emergencyActive && (
            <div className="border-t border-rose-500/30 bg-rose-950/60 px-4 py-1.5 text-center text-xs text-rose-200">
              Emergency Stop Active — All live ad campaigns and autonomous scaling actions are
              paused.
            </div>
          )}
        </header>

        {/* Spacious Focused Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          {errorBanner && (
            <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {errorBanner}
            </div>
          )}

          {activeNav === 'overview' && (
            <ExecutiveOverviewView
              report={activeReport}
              campaigns={workspace.campaigns}
              analytics={workspace.analytics}
              automationConfig={workspace.automationConfig}
              scanning={isScanning}
              onScanUrl={async (u) => handleRunScan(u)}
              onOpenScannerModal={() => setScannerOpen(true)}
              onNavigate={setActiveNav}
            />
          )}

          {(activeNav === 'product' || activeNav === 'markets') && (
            <IntelligenceCommandView
              section={activeNav}
              report={activeReport}
              onOpenScannerModal={() => setScannerOpen(true)}
            />
          )}

          {(activeNav === 'competitors' || activeNav === 'audiences_strategy') && (
            <ResearchStrategyView
              section={activeNav}
              competitorReport={activeReport.competitorReport}
              audienceSegments={activeReport.audienceSegments}
              strategy={activeReport.strategy}
            />
          )}

          {activeNav === 'creative_studio' && (
            <CreativeStudioView
              creatives={activeReport.creatives}
              onRegenerateCreatives={handleRegenerateCreatives}
              onRefreshWorkspace={loadWorkspace}
            />
          )}

          {activeNav === 'campaigns' && (
            <CampaignIntegrationsView
              key={activeReport.jobId}
              campaigns={workspace.campaigns}
              accounts={workspace.connectedAccounts}
              integrationMatrix={workspace.integrationMatrix}
              dailySpendingLimit={workspace.automationConfig.dailySpendingLimit}
              emergencyStopActive={emergencyActive}
              onRefreshWorkspace={loadWorkspace}
            />
          )}

          {(activeNav === 'attribution' || activeNav === 'autopilot') && (
            <AnalyticsAutomationAdminView
              section={activeNav}
              analytics={workspace.analytics}
              optimizationDecisions={workspace.optimizationDecisions}
              automationConfig={workspace.automationConfig}
              automationLogs={workspace.automationLogs}
              subscription={workspace.subscription}
              supabaseConfigured={supabaseState.configured}
              onRefreshWorkspace={loadWorkspace}
            />
          )}
        </main>
      </div>

      {/* Raycast-Style URL Command Scanner Modal */}
      <CommandScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        scanning={isScanning}
        currentUrl={activeReport.product.sourceUrl}
        onScanUrl={handleRunScan}
      />

      {/* External Supabase Auth & Setup Modal */}
      <SupabaseAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        supabaseConfigured={supabaseState.configured}
        supabaseMode={supabaseState.mode}
      />
    </div>
  );
}
