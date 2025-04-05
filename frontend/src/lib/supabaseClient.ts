/* FILE STATUS: FIXED
 * Path: frontend/src/lib/supabaseClient.ts
 * Action: UPDATED to fix TS errors
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Get Supabase URL and anon key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Log error if any credentials are missing
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase Init] Missing Supabase credentials. Check your environment variables.');
}

// Create and export Supabase client
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);
console.log('[Supabase Init] Supabase client initialized successfully.');