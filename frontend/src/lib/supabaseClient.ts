/* eslint-disable prettier/prettier */
/* FILE STATUS: UPDATED WITH LOGGING FOR INIT CHECK
 * Path: frontend/src/lib/supabaseClient.ts
 * Action: Added logs to verify Supabase client initialization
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
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Log client initialization status
if (supabase) {
  console.log('[Supabase Init] ✅ Supabase client initialized successfully.');
} else {
  console.error('[Supabase Init] ❌ Failed to initialize Supabase client.');
}
