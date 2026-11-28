'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Link2,
  Lock,
  Pause,
  Play,
  PlusCircle,
  Rocket,
  Split,
  Unlink
} from 'lucide-react';
import {
  AdvertisingPlatform,
  ConnectedAdAccount,
  PlatformHierarchyMapping,
  UniversalCampaign
} from '@/types/platform';

interface CampaignIntegrationsViewProps {
  campaigns: UniversalCampaign[];
  accounts: ConnectedAdAccount[];
  integrationMatrix: Record<AdvertisingPlatform, PlatformHierarchyMapping>;
  dailySpendingLimit: number;
  emergencyStopActive: boolean;
  onRefreshWorkspace: () => Promise<void>;
}

const DEFAULT_WEIGHTS: Record<AdvertisingPlatform, number> = {
  meta: 40,
  google: 30,
  tiktok: 20,
  pinterest: 10,
  youtube: 0,
  linkedin: 0,
  reddit: 0,
  snapchat: 0,
  x: 0
};

export function CampaignIntegrationsView({
  campaigns,
  accounts,
  integrationMatrix,
  dailySpendingLimit,
  emergencyStopActive,
  onRefreshWorkspace
}: CampaignIntegrationsViewProps) {
  const [campaignName, setCampaignName] = useState('Global Scale Wave — Verified ROAS');
  const [totalDailyBudget, setTotalDailyBudget] = useState<number>(300);
  const [country, setCountry] = useState('US');
  const [selectedPlatforms, setSelectedPlatforms] = useState<AdvertisingPlatform[]>([
    'meta',
    'google',
    'tiktok',
    'pinterest'
  ]);
  const [creating, setCreating] = useState(false);
  const [actionMessage, setActionMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const togglePlatform = (p: AdvertisingPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  // Live preview of anti-duplication budget split
  const weightTotal = selectedPlatforms.reduce((acc, p) => acc + (DEFAULT_WEIGHTS[p] || 15), 0);
  const previewSplit = selectedPlatforms.map((p) => {
    const rawPct = ((DEFAULT_WEIGHTS[p] || 15) / weightTotal) * 100;
    const pct = Math.round(rawPct * 10) / 10;
    const usd = Math.round(((totalDailyBudget * rawPct) / 100) * 100) / 100;
    return { platform: p, pct, usd };
  });

  const handleCreateCampaignGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/v1/campaigns/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignName,
          totalDailyBudgetUsd: Number(totalDailyBudget),
          country,
          platforms: selectedPlatforms
        })
      });
      const json = await res.json();
      if (!json.ok) {
        setActionMessage({ type: 'err', text: json.error || 'Failed to build campaign group' });
      } else {
        setActionMessage({
          type: 'ok',
          text: `Created cross-platform campaign group (${json.data.campaigns.length} platform hierarchies) totaling exactly $${totalDailyBudget}/day — zero budget duplication.`
        });
        await onRefreshWorkspace();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleCampaignAction = async (
    campaignId: string,
    action: 'publish' | 'pause' | 'resume'
  ) => {
    setBusyId(campaignId);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/v1/campaigns/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId })
      });
      const json = await res.json();
      if (!json.ok) {
        setActionMessage({ type: 'err', text: json.error || `Action ${action} failed` });
      } else {
        setActionMessage({
          type: 'ok',
          text: `Campaign ${action.toUpperCase()} succeeded.`
        });
        await onRefreshWorkspace();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleIntegrationToggle = async (
    platform: AdvertisingPlatform,
    connect: boolean
  ) => {
    setBusyId(platform);
    setActionMessage(null);
    try {
      const res = await fetch(
        `/api/v1/integrations/${connect ? 'connect' : 'disconnect'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform })
        }
      );
      const json = await res.json();
      if (!json.ok) {
        setActionMessage({ type: 'err', text: json.error || 'Integration update failed' });
      } else {
        setActionMessage({
          type: 'ok',
          text: connect
            ? `Connected ${integrationMatrix[platform]?.displayName} via OAuth state check + AES-256-GCM encrypted token vault.`
            : `Disconnected ${integrationMatrix[platform]?.displayName}.`
        });
        await onRefreshWorkspace();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {actionMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            actionMessage.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
          }`}
        >
          {actionMessage.text}
        </div>
      )}

      {/* Module G: Anti-Duplication Cross-Platform Campaign Builder */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module G · Global Cross-Platform Campaign Builder
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Split className="h-5 w-5 text-orange-400" />
              Anti-Duplication Budget Engine & Native Object Mapper
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Prevents accidental N× overspend: your total daily budget is mathematically
              partitioned across selected networks and mapped to each network’s native 3-tier
              hierarchy.
            </p>
          </div>
          <span className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-300">
            Org Safety Cap: <strong className="text-emerald-400">${dailySpendingLimit}/day</strong>
          </span>
        </div>

        <form
          onSubmit={handleCreateCampaignGroup}
          className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3"
        >
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400">Campaign Group Name</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400">Target Country ISO</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value.toUpperCase())}
                  maxLength={2}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Total Consolidated Daily Budget (USD)</span>
                <span className="font-mono text-sm font-bold text-orange-300">
                  ${totalDailyBudget} / day
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={Math.max(1000, dailySpendingLimit)}
                step={10}
                value={totalDailyBudget}
                onChange={(e) => setTotalDailyBudget(Number(e.target.value))}
                className="mt-2 w-full accent-orange-500"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400">
                Select Advertising Networks (Universal <code className="text-orange-300">AdvertisingProvider</code>)
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(integrationMatrix) as AdvertisingPlatform[]).map((p) => {
                  const active = selectedPlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition ${
                        active
                          ? 'bg-orange-500 text-slate-950'
                          : 'border border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {integrationMatrix[p].displayName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Budget Allocation Proof Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Zero-Duplication Split Preview
              </div>
              <div className="mt-3 space-y-2 text-xs">
                {previewSplit.map((item) => (
                  <div
                    key={item.platform}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                  >
                    <span className="font-medium uppercase text-slate-200">{item.platform}</span>
                    <span className="font-mono text-slate-300">
                      {item.pct}% → <strong className="text-white">${item.usd.toFixed(2)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={creating || emergencyStopActive}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-orange-400 disabled:opacity-50"
            >
              <PlusCircle className="h-4 w-4" />
              {creating ? 'Validating & Building...' : 'Build Validated Campaign Group'}
            </button>
          </div>
        </form>

        {/* Active & Draft Campaigns Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Campaign & Native 3-Tier Hierarchy</th>
                <th className="px-3 py-3">Platform</th>
                <th className="px-3 py-3">Country</th>
                <th className="px-3 py-3 text-right">Daily Budget</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Execution Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
              {campaigns.map((cmp) => (
                <tr key={cmp.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{cmp.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {cmp.hierarchy.objectLabels[0]}: <span className="text-slate-300">{cmp.hierarchy.topLevelName}</span>{' '}
                      → {cmp.hierarchy.objectLabels[1]}: <span className="text-slate-300">{cmp.hierarchy.midLevelName}</span>{' '}
                      → {cmp.hierarchy.objectLabels[2]}: <span className="text-orange-300">{cmp.hierarchy.leafName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 uppercase font-semibold text-slate-200">
                    {cmp.platform}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-300">{cmp.country}</td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-white">
                    ${cmp.dailyBudget.toFixed(2)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        cmp.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : cmp.status === 'emergency_paused'
                          ? 'bg-rose-500/20 text-rose-300'
                          : cmp.status === 'validated'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {cmp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {cmp.status !== 'active' && (
                        <button
                          type="button"
                          disabled={busyId === cmp.id || emergencyStopActive}
                          onClick={() =>
                            handleCampaignAction(
                              cmp.id,
                              cmp.status === 'paused' ? 'resume' : 'publish'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-40"
                        >
                          {cmp.status === 'paused' ? (
                            <>
                              <Play className="h-3 w-3" /> Resume
                            </>
                          ) : (
                            <>
                              <Rocket className="h-3 w-3" /> Publish
                            </>
                          )}
                        </button>
                      )}
                      {cmp.status === 'active' && (
                        <button
                          type="button"
                          disabled={busyId === cmp.id}
                          onClick={() => handleCampaignAction(cmp.id, 'pause')}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/30"
                        >
                          <Pause className="h-3 w-3" /> Pause
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Universal AdvertisingProvider OAuth Integrations Matrix */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Universal AdvertisingProvider Layer
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Lock className="h-5 w-5 text-emerald-400" />9 Ad Network OAuth Connectors & API Matrix
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Tokens are encrypted with AES-256-GCM before database storage and verified for scopes
              before any live campaign mutation.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((acct) => {
            const spec = integrationMatrix[acct.platform];
            const isConnected = acct.status === 'connected';
            return (
              <div
                key={acct.id}
                className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-white">{acct.displayName}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isConnected
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isConnected && <CheckCircle2 className="h-3 w-3" />}
                      {acct.status.replace('_', ' ')}
                    </span>
                  </div>

                  {spec && (
                    <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                      <div>
                        <strong className="text-slate-300">Hierarchy:</strong>{' '}
                        {spec.topLevelObject} → {spec.midLevelObject} → {spec.leafObject}
                      </div>
                      <div>
                        <strong className="text-slate-300">Research:</strong> {spec.researchSource}
                      </div>
                      <div>
                        <strong className="text-slate-300">Execution API:</strong>{' '}
                        {spec.campaignApi}
                      </div>
                    </div>
                  )}

                  {acct.accountName && (
                    <div className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-2.5 py-1.5 text-[11px] text-emerald-300">
                      Account: <strong>{acct.accountName}</strong> ({acct.externalAccountId})
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    {acct.oauthConfiguredInEnv ? 'Live OAuth Keys Set' : 'Adapter Sandbox Ready'}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === acct.platform}
                    onClick={() => handleIntegrationToggle(acct.platform, !isConnected)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isConnected
                        ? 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-500/50 hover:text-rose-300'
                        : 'bg-orange-500 text-slate-950 hover:bg-orange-400'
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <Unlink className="h-3.5 w-3.5" /> Disconnect
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" /> Authorize OAuth
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
