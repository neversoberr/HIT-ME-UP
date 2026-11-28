import { createBrowserClient, createServerClient } from '@supabase/ssr';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export interface SupabaseConnectionStatus {
  configured: boolean;
  url: string | null;
  hasAnonKey: boolean;
  hasServiceRoleKey: boolean;
  mode: 'external_supabase' | 'awaiting_supabase_credentials';
}

export function getSupabaseStatus(): SupabaseConnectionStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

  const isRealUrl =
    url.startsWith('https://') &&
    !url.includes('your-project-ref.supabase.co') &&
    anonKey.length > 20 &&
    anonKey !== 'your-supabase-anon-key';

  return {
    configured: isRealUrl,
    url: isRealUrl ? url : null,
    hasAnonKey: anonKey.length > 20 && anonKey !== 'your-supabase-anon-key',
    hasServiceRoleKey: serviceKey.length > 20 && serviceKey !== 'your-supabase-service-role-key',
    mode: isRealUrl ? 'external_supabase' : 'awaiting_supabase_credentials'
  };
}

export function createSupabaseBrowser(): SupabaseClient | null {
  const status = getSupabaseStatus();
  if (!status.configured || !status.url) return null;
  return createBrowserClient(status.url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

export async function createSupabaseServer(): Promise<SupabaseClient | null> {
  const status = getSupabaseStatus();
  if (!status.configured || !status.url) return null;

  const cookieStore = await cookies();
  return createServerClient(status.url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options?: Record<string, unknown>;
        }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2]);
          });
        } catch {
          // Server component read-only context
        }
      }
    }
  });
}

export function createSupabaseAdmin(): SupabaseClient | null {
  const status = getSupabaseStatus();
  if (!status.configured || !status.url || !status.hasServiceRoleKey) return null;
  return createClient(status.url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
