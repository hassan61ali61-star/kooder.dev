/* FILE STATUS: UPDATE
 * Path: frontend/src/lib/supabaseClient.ts
 * Action: UPDATE
 * Changes: [Added explicit auth options to createClient for clarity and robustness]
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Get Supabase URL and anon key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Log error if any credentials are missing
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase Init] ❌ Missing Supabase credentials. Check your environment variables.');
}

// Create Supabase client
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true, // Important for OAuth callbacks and session recovery
  },
});

// Log client initialization status
if (supabase) {
  console.log('[Supabase Init] ✅ Supabase client initialized successfully with explicit auth options.');
} else {
  console.error('[Supabase Init] ❌ Failed to initialize Supabase client.');
}