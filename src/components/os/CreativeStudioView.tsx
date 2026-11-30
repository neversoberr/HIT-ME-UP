'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Plus,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { CreativeAsset, CreativeFormat, CreativeQualityReport } from '@/types/platform';

interface CreativeStudioViewProps {
  creatives: CreativeAsset[];
  onRegenerateCreatives: () => Promise<void>;
  onRefreshWorkspace: () => Promise<void>;
}

export function CreativeStudioView({
  creatives,
  onRegenerateCreatives,
  onRefreshWorkspace
}: CreativeStudioViewProps) {
  const [selectedId, setSelectedId] = useState<string>(creatives[0]?.id || '');
  const [regenerating, setRegenerating] = useState(false);
  const [copiedCopy, setCopiedCopy] = useState(false);

  const [showBuilder, setShowBuilder] = useState(false);
  const [custConcept, setCustConcept] = useState('Challenger Hook — Direct Value');
  const [custFormat, setCustFormat] = useState<CreativeFormat>('static');
  const [custDims, setCustDims] = useState('1080x1080');
  const [custHook, setCustHook] = useState('Why pay 3x markups when transparent specs win?');
  const [custHeadline, setCustHeadline] = useState('Switch to Direct-to-You Performance');
  const [custPrimary, setCustPrimary] = useState(
    'Engineered with transparent specifications, fast tracked delivery, and a 30-day guarantee.'
  );
  const [custCta, setCustCta] = useState('Shop Direct');
  const [creatingCustom, setCreatingCustom] = useState(false);

  const [testHeadline, setTestHeadline] = useState(
    'Instant Cure Guaranteed in 24 Hours — Miracle Formula'
  );
  const [testBody, setTestBody] = useState(
    'Before and after overnight transformation! Permanently cures blemishes 100% guaranteed.'
  );
  const [liveCheckResult, setLiveCheckResult] = useState<CreativeQualityReport | null>(null);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    if (creatives.length > 0 && !creatives.some((c) => c.id === selectedId)) {
      setSelectedId(creatives[0].id);
    }
  }, [creatives, selectedId]);

  const activeCreative = creatives.find((c) => c.id === selectedId) || creatives[0];

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await onRegenerateCreatives();
    } finally {
      setRegenerating(false);
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCustom(true);
    try {
      const res = await fetch('/api/v1/creatives/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conceptName: custConcept,
          format: custFormat,
          dimensions: custDims,
          angle: 'Problem–solution',
          hook: custHook,
          headline: custHeadline,
          primaryText: custPrimary,
          callToAction: custCta
        })
      });
      const json = await res.json();
      if (json.ok) {
        await onRefreshWorkspace();
        setSelectedId(json.data.id);
        setShowBuilder(false);
      }
    } finally {
      setCreatingCustom(false);
    }
  };

  const handleCopyBrief = () => {
    if (!activeCreative) return;
    const text = [
      `Creative ID: ${activeCreative.creativeCode}`,
      `Concept: ${activeCreative.conceptName} (${activeCreative.format.toUpperCase()} · ${activeCreative.dimensions})`,
      `Hook: ${activeCreative.hook}`,
      `Headline: ${activeCreative.headline}`,
      `Primary Copy: ${activeCreative.primaryText}`,
      `CTA: ${activeCreative.callToAction}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopiedCopy(true);
    setTimeout(() => setCopiedCopy(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!activeCreative) return;
    const link = document.createElement('a');
    link.href = activeCreative.svgPreviewDataUri;
    link.download = `${activeCreative.creativeCode}.svg`;
    link.click();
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-medium text-[#8a94f8]">
            Module F · Creative Production Studio
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Multi-Format Assets, 15s Scripts & Policy Gate
          </h1>
          <p className="mt-1 text-xs text-[#8a8f98]">
            Deterministic <code className="text-[#9aa3ff]">Creative IDs</code> link every visual
            concept and localized hook directly to downstream ROAS & fatigue scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            {showBuilder ? 'Close Builder' : 'New Custom Ad'}
          </button>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="linear-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Synthesizing...' : 'Regenerate Pack'}
          </button>
        </div>
      </div>

      {/* Custom Builder Drawer */}
      {showBuilder && (
        <form
          onSubmit={handleCreateCustom}
          className="linear-panel grid grid-cols-1 gap-4 rounded-2xl p-6 sm:grid-cols-3 text-xs"
        >
          <div>
            <label className="text-[#8a8f98]">Concept Name</label>
            <input
              type="text"
              value={custConcept}
              onChange={(e) => setCustConcept(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[#8a8f98]">Format</label>
            <select
              value={custFormat}
              onChange={(e) => setCustFormat(e.target.value as CreativeFormat)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            >
              <option value="static">Static Image (1:1)</option>
              <option value="reels">Reels / TikTok (9:16)</option>
              <option value="ugc">Creator UGC (9:16)</option>
              <option value="carousel">Carousel (1:1)</option>
              <option value="search">Search / Shopping (16:9)</option>
            </select>
          </div>
          <div>
            <label className="text-[#8a8f98]">Dimensions</label>
            <select
              value={custDims}
              onChange={(e) => setCustDims(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            >
              <option value="1080x1080">1080x1080 (Square)</option>
              <option value="1080x1920">1080x1920 (Vertical 9:16)</option>
              <option value="1200x628">1200x628 (Landscape)</option>
            </select>
          </div>
          <div>
            <label className="text-[#8a8f98]">Hook</label>
            <input
              type="text"
              value={custHook}
              onChange={(e) => setCustHook(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[#8a8f98]">Headline</label>
            <input
              type="text"
              value={custHeadline}
              onChange={(e) => setCustHeadline(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[#8a8f98]">CTA</label>
            <input
              type="text"
              value={custCta}
              onChange={(e) => setCustCta(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[#8a8f98]">Primary Copy</label>
            <input
              type="text"
              value={custPrimary}
              onChange={(e) => setCustPrimary(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={creatingCustom}
              className="linear-btn-primary w-full rounded-lg py-2 font-medium"
            >
              {creatingCustom ? 'Rendering...' : 'Validate & Add to Studio'}
            </button>
          </div>
        </form>
      )}

      {/* Gallery Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {creatives.map((asset) => {
          const isSelected = asset.id === activeCreative?.id;
          return (
            <button
              key={asset.id}
              type="button"
              onClick={() => setSelectedId(asset.id)}
              className={`overflow-hidden rounded-2xl border text-left transition ${
                isSelected
                  ? 'border-[#5e6ad2] bg-[#5e6ad2]/10 shadow-lg shadow-[#5e6ad2]/10'
                  : 'linear-panel hover:border-white/[0.14]'
              }`}
            >
              <div className="aspect-square w-full overflow-hidden border-b border-white/[0.06] bg-[#0a0b0e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.svgPreviewDataUri}
                  alt={asset.conceptName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#8a94f8]">{asset.creativeCode}</span>
                  <span className="uppercase text-[#6b7280]">{asset.format}</span>
                </div>
                <div className="mt-1 line-clamp-1 text-xs font-medium text-white">
                  {asset.conceptName}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Creative Spacious Inspector */}
      {activeCreative && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="linear-panel space-y-6 rounded-2xl p-6 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-[#8a94f8]">
                  {activeCreative.creativeCode} · {activeCreative.angle} · {activeCreative.dimensions}
                </div>
                <h2 className="mt-0.5 text-lg font-semibold text-white">
                  {activeCreative.conceptName}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                >
                  {copiedCopy ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Brief
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="linear-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" /> SVG
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#090a0d]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeCreative.svgPreviewDataUri}
                  alt={activeCreative.headline}
                  className="w-full object-contain"
                />
              </div>

              <div className="space-y-3 text-xs">
                <div className="linear-subcard rounded-xl p-4">
                  <div className="text-[11px] text-[#8a8f98]">Opening Hook (0–3s)</div>
                  <div className="mt-1 font-medium text-[#9aa3ff]">“{activeCreative.hook}”</div>
                </div>
                <div className="linear-subcard rounded-xl p-4">
                  <div className="text-[11px] text-[#8a8f98]">Headline & Call-to-Action</div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {activeCreative.headline}
                  </div>
                  <span className="mt-2.5 inline-block rounded-md bg-[#5e6ad2] px-2.5 py-1 text-[11px] font-medium text-white">
                    {activeCreative.callToAction}
                  </span>
                </div>
                <div className="linear-subcard rounded-xl p-4">
                  <div className="text-[11px] text-[#8a8f98]">Primary Body Copy</div>
                  <p className="mt-1 leading-relaxed text-[#d1d5db]">
                    {activeCreative.primaryText}
                  </p>
                </div>
                <div className="linear-subcard rounded-xl p-4">
                  <div className="text-[11px] text-[#8a8f98]">Visual Direction</div>
                  <p className="mt-1 leading-relaxed text-[#9ca3af]">
                    {activeCreative.visualBrief}
                  </p>
                </div>
              </div>
            </div>

            {activeCreative.videoScript && (
              <div className="border-t border-white/[0.06] pt-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a8f98]">
                  <Film className="h-3.5 w-3.5 text-[#8a94f8]" />
                  15-Second Short-Form Storyboard
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  {activeCreative.videoScript.scenes.map((sc, idx) => (
                    <div key={idx} className="linear-subcard space-y-1.5 rounded-xl p-3.5">
                      <div className="font-mono text-[11px] text-[#8a94f8]">{sc.timestamp}</div>
                      <div className="text-[#d1d5db]">{sc.visual}</div>
                      <div className="text-[#9ca3af]">“{sc.voiceover}”</div>
                      <div className="pt-1 font-medium text-emerald-400">{sc.onScreenText}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-white/[0.06] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8a8f98]">
                Localized Market Variants ({activeCreative.variations.length})
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                {activeCreative.variations.map((v) => (
                  <div
                    key={v.id}
                    className="linear-subcard flex items-center justify-between gap-3 rounded-xl px-4 py-3"
                  >
                    <div>
                      <div className="text-[11px] text-[#8a94f8]">{v.label}</div>
                      <div className="mt-0.5 font-medium text-white">{v.headline}</div>
                    </div>
                    <span className="shrink-0 rounded border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#9ca3af]">
                      {v.countryCode}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 10-Point Policy Gate */}
          <div className="linear-panel flex flex-col justify-between space-y-6 rounded-2xl p-6 xl:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  10-Point Policy Gate
                </h3>
                <span className="text-[11px] text-[#8a8f98]">
                  {activeCreative.qualityReport.regulatedCategory || 'General'}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs">
                {Object.entries(activeCreative.qualityReport.checks).map(([key, passed]) => (
                  <div
                    key={key}
                    className="linear-subcard flex items-center justify-between rounded-lg px-3 py-2"
                  >
                    <span className="capitalize text-[#d1d5db]">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {passed ? 'Pass' : 'Flag'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleValidateCustomCopy}
              className="linear-subcard space-y-3 rounded-xl p-4 text-xs"
            >
              <div className="font-medium text-white">Test Custom Copy Compliance</div>
              <input
                type="text"
                value={testHeadline}
                onChange={(e) => setTestHeadline(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
              />
              <textarea
                rows={2}
                value={testBody}
                onChange={(e) => setTestBody(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={validating}
                className="linear-btn-secondary w-full rounded-lg py-2 font-medium"
              >
                {validating ? 'Checking...' : 'Validate Ad Copy'}
              </button>

              {liveCheckResult && (
                <div
                  className={`rounded-lg border p-3 ${
                    liveCheckResult.passed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {liveCheckResult.passed ? 'Compliant' : 'Blocked by Policy Gate'}
                  </div>
                  {liveCheckResult.warnings.map((w, i) => (
                    <p key={i} className="mt-1 text-[11px] opacity-90">
                      {w}
                    </p>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
