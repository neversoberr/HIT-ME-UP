'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { CreativeAsset, CreativeQualityReport } from '@/types/platform';

interface CreativeStudioViewProps {
  creatives: CreativeAsset[];
  onRegenerateCreatives: () => Promise<void>;
}

export function CreativeStudioView({
  creatives,
  onRegenerateCreatives
}: CreativeStudioViewProps) {
  const [selectedId, setSelectedId] = useState<string>(creatives[0]?.id || '');
  const [regenerating, setRegenerating] = useState(false);
  const [testHeadline, setTestHeadline] = useState(
    'Instant Cure Guaranteed in 24 Hours — Miracle Serum'
  );
  const [testBody, setTestBody] = useState(
    'Before and after overnight transformation! Permanently cures dark spots 100% guaranteed.'
  );
  const [liveCheckResult, setLiveCheckResult] = useState<CreativeQualityReport | null>(null);
  const [validating, setValidating] = useState(false);

  const activeCreative = creatives.find((c) => c.id === selectedId) || creatives[0];

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await onRegenerateCreatives();
    } finally {
      setRegenerating(false);
    }
  };

  const handleValidateCustomCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidating(true);
    try {
      const res = await fetch('/api/v1/creatives/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: testHeadline,
          primaryText: testBody,
          dimensions: activeCreative?.dimensions || '1080x1080',
          format: activeCreative?.format || 'static'
        })
      });
      const json = await res.json();
      if (json.ok) {
        setLiveCheckResult(json.data as CreativeQualityReport);
      }
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Module F · AI Creative Production Studio
            </span>
            <h2 className="mt-1 text-xl font-bold text-white flex items-center gap-2">
              <Palette className="h-5 w-5 text-orange-400" />
              Multi-Format Ad Assets, Video Scripts, 25 Localized Variants & Policy Gate
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Every asset carries a deterministic <code className="text-orange-300">Creative ID</code>{' '}
              linking visual concepts, hooks, and localized variations directly to downstream ROAS &
              fatigue telemetry.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Synthesizing Pack...' : 'Regenerate Creative Pack'}
          </button>
        </div>

        {/* Asset Cards Selector */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {creatives.map((asset) => {
            const isSelected = asset.id === activeCreative?.id;
            return (
              <div
                key={asset.id}
                onClick={() => setSelectedId(asset.id)}
                className={`cursor-pointer overflow-hidden rounded-xl border transition ${
                  isSelected
                    ? 'border-orange-500 bg-orange-500/10 shadow-lg shadow-orange-950/30'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-900 border-b border-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.svgPreviewDataUri}
                    alt={asset.conceptName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-orange-300">
                      {asset.creativeCode}
                    </span>
                    <span className="uppercase text-slate-400">{asset.format}</span>
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs font-bold text-white">
                    {asset.conceptName}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{asset.dimensions}</span>
                    <span className="text-emerald-400">
                      {asset.qualityReport.passed ? '10/10 Passed' : 'Review'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Creative Inspector */}
      {activeCreative && (
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Ad Copy + Preview + 10-Point Quality Gate */}
          <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-orange-400">
                  {activeCreative.creativeCode} · {activeCreative.angle}
                </span>
                <h3 className="text-lg font-bold text-white">{activeCreative.conceptName}</h3>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                Status: {activeCreative.status.toUpperCase()} · {activeCreative.variations.length}{' '}
                Localized Variants
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeCreative.svgPreviewDataUri}
                  alt={activeCreative.headline}
                  className="w-full object-contain"
                />
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] uppercase text-slate-500">Scroll-Stopping Hook</div>
                  <div className="mt-1 font-semibold text-orange-300">“{activeCreative.hook}”</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] uppercase text-slate-500">Headline & CTA</div>
                  <div className="mt-1 font-bold text-sm text-white">{activeCreative.headline}</div>
                  <span className="mt-2 inline-block rounded bg-orange-500 px-2.5 py-1 text-[11px] font-bold text-slate-950">
                    {activeCreative.callToAction}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] uppercase text-slate-500">Primary Ad Copy</div>
                  <p className="mt-1 leading-relaxed text-slate-200">
                    {activeCreative.primaryText}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] uppercase text-slate-500">Art Direction Brief</div>
                  <p className="mt-1 text-slate-400">{activeCreative.visualBrief}</p>
                </div>
              </div>
            </div>

            {/* Scene-by-Scene Video Script */}
            {activeCreative.videoScript && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-300">
                  <Film className="h-4 w-4" />
                  {activeCreative.videoScript.durationSeconds}s Short-Form Video Production Script
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  {activeCreative.videoScript.scenes.map((sc, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 space-y-1.5"
                    >
                      <div className="font-mono text-[11px] font-bold text-orange-400">
                        {sc.timestamp}
                      </div>
                      <div className="text-slate-200">
                        <strong className="text-slate-400">Visual:</strong> {sc.visual}
                      </div>
                      <div className="text-slate-300">
                        <strong className="text-slate-400">VO:</strong> “{sc.voiceover}”
                      </div>
                      <div className="rounded bg-slate-950 px-2 py-1 text-[11px] text-emerald-300">
                        Overlay: {sc.onScreenText}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Localized Multi-Market Variations */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Multi-Market & Hook Variations (Showing 8 of {activeCreative.variations.length})
              </h4>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                {activeCreative.variations.slice(0, 8).map((v) => (
                  <div
                    key={v.id}
                    className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-white">{v.headline}</div>
                      <div className="text-[11px] text-slate-400">Hook: {v.hook}</div>
                    </div>
                    <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-orange-300">
                      {v.countryCode}/{v.languageCode}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 10-Point Creative Quality & Regulated Policy Validator */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col justify-between space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                10-Point Creative Quality & Compliance Gate
              </span>
              <h3 className="mt-1 text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                Asset Policy Verification
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Regulated Category Detected:{' '}
                <strong className="text-orange-300">
                  {activeCreative.qualityReport.regulatedCategory || 'General Commerce'}
                </strong>
              </p>

              <div className="mt-4 grid grid-cols-1 gap-1.5 text-xs">
                {Object.entries(activeCreative.qualityReport.checks).map(([key, passed]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2"
                  >
                    <span className="capitalize text-slate-300">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {passed ? 'PASS' : 'BLOCKED'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Policy Sandbox Tester */}
            <form
              onSubmit={handleValidateCustomCopy}
              className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-300">
                <Sparkles className="h-3.5 w-3.5" />
                Test Custom Ad Copy Against Policy Gate
              </div>
              <input
                type="text"
                value={testHeadline}
                onChange={(e) => setTestHeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                placeholder="Headline to test..."
              />
              <textarea
                rows={2}
                value={testBody}
                onChange={(e) => setTestBody(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                placeholder="Primary copy to test..."
              />
              <button
                type="submit"
                disabled={validating}
                className="w-full rounded-lg bg-slate-800 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                {validating ? 'Running Compliance Agent...' : 'Run 10-Point Policy Check'}
              </button>

              {liveCheckResult && (
                <div
                  className={`rounded-lg border p-3 text-xs ${
                    liveCheckResult.passed
                      ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    {liveCheckResult.passed
                      ? 'APPROVED — Safe for Ad Networks'
                      : 'BLOCKED — Policy Violation Detected'}
                  </div>
                  {liveCheckResult.warnings.length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-[11px]">
                      {liveCheckResult.warnings.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
