/* FILE STATUS: UPDATE (2025-07-03)
 * Path: frontend/src/lib/supabaseClient.ts
 * Summary:
 *   • Removes invalid ‘tokenRefreshBufferInSeconds’.
 *   • Keeps auto-refresh, persistSession, detectSessionInUrl.
 *   • Uses production URL from VITE_SUPABASE_URL (no localhost fallback).
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ──────────────────────────────────────────────────────────────────────────
// Environment variables (injected by Vite / Docker)
// ──────────────────────────────────────────────────────────────────────────
const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl); // Debug log
console.log('Supabase Key exists:', !!supabaseAnonKey); // Debug log

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase Init] ❌  Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
  throw new Error('Supabase configuration is missing');
}

// ──────────────────────────────────────────────────────────────────────────
// Supabase client
// ──────────────────────────────────────────────────────────────────────────
export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,   // Supabase will renew ~5 min before expiry
      persistSession:   true,   // stored in localStorage
      detectSessionInUrl: true, // handles /auth/callback
    },
  },
);

console.log("[Supabase Init] ✅  Supabase client initialised");
