'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Command,
  Globe2,
  SlidersHorizontal,
  Sparkles,
  X
} from 'lucide-react';
import { CustomScanOverrideInput } from '@/components/os/IntelligenceCommandView';

interface CommandScannerModalProps {
  open: boolean;
  onClose: () => void;
  scanning: boolean;
  currentUrl: string;
  onScanUrl: (url: string, override?: CustomScanOverrideInput) => Promise<void>;
}

const QUICK_TARGETS = [
  {
    name: 'The Ordinary — Niacinamide 10% + Zinc 1%',
    tag: 'D2C Skincare · $12',
    url: 'https://theordinary.com/en-us/niacinamide-10-zinc-1-serum'
  },
  {
    name: 'AG1 — Daily Foundational Nutrition',
    tag: 'Subscription Wellness · $79',
    url: 'https://drinkag1.com/products/ag1-daily-nutrition'
  },
  {
    name: 'Linear — Product & Issue Tracking',
    tag: 'B2B SaaS · Leads',
    url: 'https://linear.app/features'
  },
  {
    name: 'On Running — Cloudmonster 2',
    tag: 'Performance Footwear · $170',
    url: 'https://www.on-running.com/en-us/products/cloudmonster-2'
  },
  {
    name: 'Vercel / Next.js Repository',
    tag: 'Live GitHub REST API',
    url: 'https://github.com/vercel/next.js'
  },
  {
    name: 'Stripe Official Node SDK',
    tag: 'Live NPM Registry API',
    url: 'https://www.npmjs.com/package/stripe'
  }
];

export function CommandScannerModal({
  open,
  onClose,
  scanning,
  currentUrl,
  onScanUrl
}: CommandScannerModalProps) {
  const [url, setUrl] = useState(currentUrl);
  const [showCustom, setShowCustom] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [keyBenefit, setKeyBenefit] = useState('');
  const [mainFeature, setMainFeature] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setUrl('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const triggerScan = async (targetUrl: string) => {
    const clean = targetUrl.trim();
    if (!clean || scanning) return;
    const override: CustomScanOverrideInput | undefined = showCustom
      ? {
          brandName: brandName || undefined,
          productName: productName || undefined,
          category: category || undefined,
          price: price ? Number(price) : undefined,
          currency: currency || undefined,
          keyBenefit: keyBenefit || undefined,
          mainFeature: mainFeature || undefined
        }
      : undefined;

    await onScanUrl(clean, override);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[11vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0e1014] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Raycast-style top input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerScan(url || currentUrl);
          }}
          className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#5e6ad2]/15 text-[#8a94f8]">
            <Sparkles className="h-4 w-4" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste any product, SaaS, GitHub, or NPM URL to run 10-agent analysis..."
            className="flex-1 bg-transparent text-sm text-white placeholder-[#6b7280] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowCustom((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              showCustom
                ? 'bg-[#5e6ad2]/20 text-[#9aa3ff] border border-[#5e6ad2]/40'
                : 'linear-btn-secondary'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Specs
          </button>
          <button
            type="submit"
            disabled={scanning}
            className="linear-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium disabled:opacity-50"
          >
            {scanning ? 'Analyzing...' : 'Analyze'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6b7280] hover:bg-white/[0.05] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {/* Optional Custom Override Fields */}
        {showCustom && (
          <div className="grid grid-cols-1 gap-3 border-b border-white/[0.07] bg-white/[0.015] p-4 sm:grid-cols-3 text-xs">
            <div>
              <label className="text-[#8a8f98]">Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. Eight Sleep"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[#8a8f98]">Product Name</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Pod 4 Ultra"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-[#8a8f98]">Price</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="199"
                  className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[#8a8f98]">Curr</label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  maxLength={3}
                  className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-2.5 py-2 font-mono text-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[#8a8f98]">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Smart Sleep Tech"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[#8a8f98]">Key Outcome / Benefit</label>
              <input
                type="text"
                value={keyBenefit}
                onChange={(e) => setKeyBenefit(e.target.value)}
                placeholder="Autopilot thermal sleep optimization"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[#8a8f98]">Core Technical Spec</label>
              <input
                type="text"
                value={mainFeature}
                onChange={(e) => setMainFeature(e.target.value)}
                placeholder="Dual-zone hydro cooling + HRV sensors"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#090a0d] px-3 py-2 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Quick Presets List */}
        <div className="p-2.5">
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#6b7280]">
            Instant Multi-Vertical & Live API Targets
          </div>
          <div className="mt-1 space-y-0.5">
            {QUICK_TARGETS.map((item) => (
              <button
                key={item.url}
                type="button"
                disabled={scanning}
                onClick={() => triggerScan(item.url)}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.045]"
              >
                <div className="flex items-center gap-3">
                  <Globe2 className="h-4 w-4 text-[#6b7280] transition group-hover:text-[#8a94f8]" />
                  <div>
                    <div className="text-xs font-medium text-[#e5e7eb] group-hover:text-white">
                      {item.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#6b7280]">{item.url}</div>
                  </div>
                </div>
                <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#9ca3af]">
                  {item.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0a0b0e] px-4 py-2.5 text-[11px] text-[#6b7280]">
          <div className="flex items-center gap-1.5">
            <Command className="h-3 w-3" />
            <span>Press Enter to run 10-agent pipeline · Esc to close</span>
          </div>
          <span>Zero budget spent during intelligence scan</span>
        </div>
      </div>
    </div>
  );
}
