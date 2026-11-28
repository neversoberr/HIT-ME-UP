'use client';

import React, { useState } from 'react';
import { CheckCircle2, Database, KeyRound, X } from 'lucide-react';

interface SupabaseStatus {
  configured: boolean;
  url?: string | null;
  urlHost?: string | null;
}

interface SupabaseAuthModalProps {
  open: boolean;
  onClose: () => void;
  supabaseStatus: SupabaseStatus;
}

export function SupabaseAuthModal({
  open,
  onClose,
  supabaseStatus
}: SupabaseAuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/v1/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName })
      });
      const json = await res.json();
      if (!json.ok) {
        setStatusMsg(json.error || 'Authentication failed');
      } else {
        setStatusMsg(
          mode === 'register'
            ? 'Supabase user registered! Check email confirmation if enabled in your Supabase project.'
            : 'Signed in via external Supabase Auth.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-orange-400" />
            <h3 className="text-lg font-bold text-white">
              External Supabase Auth & RLS Connection
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Supabase Project Status:</span>
            {supabaseStatus.configured ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Connected ({supabaseStatus.url || supabaseStatus.urlHost || 'External Supabase'})
              </span>
            ) : (
              <span className="font-semibold text-amber-300">
                Awaiting Environment Keys (.env.local)
              </span>
            )}
          </div>
          <p className="text-slate-400 leading-relaxed">
            Configured strictly for <strong>External Supabase PostgreSQL + Auth + RLS</strong> (no
            local SQLite fallback). Set{' '}
            <code className="text-orange-300">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
            <code className="text-orange-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{' '}
            <code className="text-orange-300">SUPABASE_SERVICE_ROLE_KEY</code>, then execute{' '}
            <code className="text-emerald-300">
              supabase/migrations/20261128000001_ai_ads_intelligence_schema.sql
            </code>{' '}
            in your Supabase SQL Editor.
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-lg py-2 font-semibold ${
                mode === 'login'
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-lg py-2 font-semibold ${
                mode === 'register'
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'register' && (
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="work@company.com"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white"
          />

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            {busy
              ? 'Communicating with Supabase...'
              : mode === 'login'
              ? 'Sign In with Supabase Auth'
              : 'Register Workspace Account'}
          </button>

          {statusMsg && (
            <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-slate-200">
              {statusMsg}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
