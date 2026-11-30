'use client';

import React, { useState } from 'react';
import { CheckCircle2, Database, KeyRound, LogIn, UserPlus, X } from 'lucide-react';
import { getBrowserSupabaseClient } from '@/lib/supabase/client';

interface SupabaseAuthModalProps {
  open: boolean;
  onClose: () => void;
  supabaseConfigured: boolean;
  supabaseMode: string;
}

export function SupabaseAuthModal({
  open,
  onClose,
  supabaseConfigured,
  supabaseMode
}: SupabaseAuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getBrowserSupabaseClient();
    if (!client) {
      setStatusMsg(
        'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to enable live Supabase Auth.'
      );
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    try {
      if (mode === 'signin') {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) setStatusMsg(error.message);
        else setStatusMsg(`Signed in as ${data.user?.email} via Supabase Auth.`);
      } else {
        const { data, error } = await client.auth.signUp({ email, password });
        if (error) setStatusMsg(error.message);
        else setStatusMsg(`Created Supabase user ${data.user?.email}.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#0e1015] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-[#8a94f8]" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                Supabase Auth & PostgreSQL RLS
              </h3>
              <p className="text-xs text-[#8a8f98]">{supabaseMode}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8a8f98] hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div
            className={`rounded-xl border p-3.5 ${
              supabaseConfigured
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200'
                : 'border-white/[0.08] bg-white/[0.03] text-[#d1d5db]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {supabaseConfigured
                ? 'Live External Supabase Connected'
                : 'External Supabase Ready (No Local SQLite Fallback)'}
            </div>
            <p className="mt-1 leading-relaxed text-[#9ca3af]">
              Run <code className="text-[#9aa3ff]">supabase/migrations/0001_ai_ads_engine.sql</code>{' '}
              in your Supabase SQL Editor and add{' '}
              <code className="text-[#9aa3ff]">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
              <code className="text-[#9aa3ff]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{' '}
              <code className="text-[#9aa3ff]">SUPABASE_SERVICE_ROLE_KEY</code> to{' '}
              <code>.env.local</code>.
            </p>
          </div>

          <div className="flex gap-1.5 rounded-xl border border-white/[0.07] bg-[#090a0d] p-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-lg py-2 font-medium transition ${
                mode === 'signin' ? 'bg-[#5e6ad2] text-white' : 'text-[#8a8f98] hover:text-white'
              }`}
            >
              <LogIn className="mr-1.5 inline h-3.5 w-3.5" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 rounded-lg py-2 font-medium transition ${
                mode === 'signup' ? 'bg-[#5e6ad2] text-white' : 'text-[#8a8f98] hover:text-white'
              }`}
            >
              <UserPlus className="mr-1.5 inline h-3.5 w-3.5" /> Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <div>
              <label className="text-[#8a8f98]">Workspace Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@company.com"
                className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#090a0d] px-3.5 py-2.5 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[#8a8f98]">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#090a0d] px-3.5 py-2.5 text-white focus:border-[#5e6ad2] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="linear-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-medium"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {loading
                ? 'Authenticating...'
                : mode === 'signin'
                ? 'Sign In with Supabase'
                : 'Register Workspace Account'}
            </button>
          </form>

          {statusMsg && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[#d1d5db]">
              {statusMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
