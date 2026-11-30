'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Link2,
  Lock,
  Pause,
  Play,
  Plus,
  Rocket,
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
          text: `Created ${json.data.campaigns.length} platform campaigns totaling $${totalDailyBudget}/day — zero cross-platform budget duplication.`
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
          text: `Campaign ${action.toUpperCase()} executed cleanly.`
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
            ? `Authorized ${integrationMatrix[platform]?.displayName} via AES-256-GCM encrypted OAuth vault.`
            : `Disconnected ${integrationMatrix[platform]?.displayName}.`
        });
        await onRefreshWorkspace();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-medium text-[#8a94f8]">
            Module G · Campaign Execution & Network Adapters
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Anti-Duplication Campaign Builder & 9 Ad Networks
          </h1>
        </div>
        <div className="tabular rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-[#d1d5db]">
          Daily Safety Cap: <strong className="text-emerald-400">${dailySpendingLimit}/day</strong>
        </div>
      </div>

      {actionMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs ${
            actionMessage.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          {actionMessage.text}
        </div>
      )}

      {/* Builder Card */}
      <form
        onSubmit={handleCreateCampaignGroup}
        className="linear-panel grid grid-cols-1 gap-6 rounded-2xl p-6 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div className="sm:col-span-2">
              <label className="text-[#8a8f98]">Campaign Group Name</label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#090a0d] px-3.5 py-2.5 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[#8a8f98]">Target Country ISO</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value.toUpperCase())}
                maxLength={2}
                className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#090a0d] px-3.5 py-2.5 font-mono text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8a8f98]">Consolidated Daily Budget (USD)</span>
              <span className="tabular font-mono text-sm font-semibold text-white">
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
              className="mt-2.5 w-full accent-[#5e6ad2]"
            />
          </div>

          <div>
            <div className="text-xs text-[#8a8f98]">Target Ad Networks</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(Object.keys(integrationMatrix) as AdvertisingPlatform[]).map((p) => {
                const active = selectedPlatforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#5e6ad2] text-white'
                        : 'linear-btn-secondary'
                    }`}
                  >
                    {integrationMatrix[p].displayName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="linear-subcard flex flex-col justify-between rounded-xl p-5 lg:col-span-4">
          <div>
            <div className="text-xs font-medium text-emerald-400">
              Partitioned Spend (Zero Duplication)
            </div>
            <div className="mt-3 space-y-2 text-xs">
              {previewSplit.map((item) => (
                <div
                  key={item.platform}
                  className="flex items-center justify-between border-b border-white/[0.05] pb-2"
                >
                  <span className="uppercase text-[#d1d5db]">{item.platform}</span>
                  <span className="tabular font-mono text-white">
                    {item.pct}% → <strong>${item.usd.toFixed(2)}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={creating || emergencyStopActive}
            className="linear-btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Building Hierarchy...' : 'Create Campaign Group'}
          </button>
        </div>
      </form>

      {/* Campaigns Table */}
      <div className="linear-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-medium text-[#8a8f98]">
              <tr>
                <th className="px-5 py-3.5">Campaign & Native 3-Tier Object Hierarchy</th>
                <th className="px-3 py-3.5">Network</th>
                <th className="px-3 py-3.5">Market</th>
                <th className="px-3 py-3.5 text-right">Daily Spend</th>
                <th className="px-3 py-3.5">State</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {campaigns.map((cmp) => (
                <tr key={cmp.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-white">{cmp.name}</div>
                    <div className="mt-0.5 text-[11px] text-[#6b7280]">
                      {cmp.hierarchy.objectLabels[0]}: {cmp.hierarchy.topLevelName} →{' '}
                      {cmp.hierarchy.objectLabels[1]}: {cmp.hierarchy.midLevelName} →{' '}
                      <span className="text-[#9aa3ff]">{cmp.hierarchy.leafName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-medium uppercase text-[#d1d5db]">
                    {cmp.platform}
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[#9ca3af]">{cmp.country}</td>
                  <td className="tabular px-3 py-3.5 text-right font-mono font-semibold text-white">
                    ${cmp.dailyBudget.toFixed(2)}
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        cmp.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : cmp.status === 'emergency_paused'
                          ? 'bg-rose-500/20 text-rose-300'
                          : cmp.status === 'validated'
                          ? 'bg-[#5e6ad2]/20 text-[#9aa3ff]'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {cmp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {cmp.status !== 'active' ? (
                      <button
                        type="button"
                        disabled={busyId === cmp.id || emergencyStopActive}
                        onClick={() =>
                          handleCampaignAction(
                            cmp.id,
                            cmp.status === 'paused' ? 'resume' : 'publish'
                          )
                        }
                        className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium disabled:opacity-40"
                      >
                        {cmp.status === 'paused' ? (
                          <>
                            <Play className="h-3 w-3 text-emerald-400" /> Resume
                          </>
                        ) : (
                          <>
                            <Rocket className="h-3 w-3 text-[#8a94f8]" /> Publish
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === cmp.id}
                        onClick={() => handleCampaignAction(cmp.id, 'pause')}
                        className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium"
                      >
                        <Pause className="h-3 w-3 text-amber-300" /> Pause
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 9 Ad Network OAuth Grid */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">
            Universal AdvertisingProvider OAuth Vault (AES-256-GCM)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((acct) => {
            const spec = integrationMatrix[acct.platform];
            const isConnected = acct.status === 'connected';
            return (
              <div
                key={acct.id}
                className="linear-panel flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">{acct.displayName}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isConnected
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-white/[0.05] text-[#8a8f98]'
                      }`}
                    >
                      {isConnected && <CheckCircle2 className="h-3 w-3" />}
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>

                  {spec && (
                    <div className="mt-3 space-y-1 text-[11px] text-[#8a8f98]">
                      <div>
                        {spec.topLevelObject} → {spec.midLevelObject} → {spec.leafObject}
                      </div>
                      <div>API: {spec.campaignApi}</div>
                    </div>
                  )}

                  {acct.accountName && (
                    <div className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5 font-mono text-[11px] text-emerald-300">
                      {acct.accountName} ({acct.externalAccountId})
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                  <span className="text-[11px] text-[#6b7280]">
                    {acct.oauthConfiguredInEnv ? 'Live OAuth Keys' : 'Sandbox Ready'}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === acct.platform}
                    onClick={() => handleIntegrationToggle(acct.platform, !isConnected)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      isConnected ? 'linear-btn-secondary' : 'linear-btn-primary'
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <Unlink className="h-3.5 w-3.5" /> Disconnect
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" /> Connect OAuth
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
