import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';

export function getBrowserSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';

  if (
    !url.startsWith('https://') ||
    url.includes('your-project-ref.supabase.co') ||
    anonKey.length < 20 ||
    anonKey === 'your-supabase-anon-key'
  ) {
    return null;
  }

  return createBrowserClient(url, anonKey);
}
