/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary:
 *   • baseURL now respects VITE_BACKEND_BASE_URL or falls back to window.location.origin.
 *   • Automatic silent token-refresh & single-retry on 401.
 *   • Always injects fresh Supabase JWT + GitHub token per request.
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test';

// ──────────────────────────────────────────────────────────────────────────
// Axios instance
// ──────────────────────────────────────────────────────────────────────────
export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false, // we use bearer tokens, not cookies
});

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
export function setAuthTokenHeader(token: string | null) {
  if (token) {
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete openHands.defaults.headers.common.Authorization;
  }
}

export function removeAuthTokenHeader() {
  delete openHands.defaults.headers.common.Authorization;
}

// ──────────────────────────────────────────────────────────────────────────
// REQUEST interceptor – inject most-recent tokens
// ──────────────────────────────────────────────────────────────────────────
openHands.interceptors.request.use(async (config) => {
  // 1) Supabase JWT
  if (!config.headers?.Authorization) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) config.headers!.Authorization = `Bearer ${token}`;
  }

  // 2) GitHub provider token
  const ghToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
  if (ghToken) config.headers!['X-GitHub-Token'] = ghToken;
  else delete (config.headers as any)['X-GitHub-Token'];

  return config;
});

// ──────────────────────────────────────────────────────────────────────────
// RESPONSE interceptor – single retry after silent refresh
// ──────────────────────────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue: ((t?: string) => void)[] = [];

function queueRequest<T = any>(cb: (t?: string) => void) {
  refreshQueue.push(cb);
}

function runQueue(token?: string) {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
}

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalCfg = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalCfg._retry) {
      originalCfg._retry = true;

      if (isRefreshing) {
        // another request is already refreshing – wait
        return new Promise<AxiosResponse>((resolve) => {
          queueRequest((newToken) => {
            if (newToken) originalCfg.headers!.Authorization = `Bearer ${newToken}`;
            resolve(openHands(originalCfg));
          });
        });
      }

      // start refresh
      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        if (refreshErr || !data.session) throw refreshErr || new Error('refresh failed');

        const newToken = data.session.access_token;
        setAuthTokenHeader(newToken);

        // retry queued requests
        runQueue(newToken);
        return openHands(originalCfg);
      } catch (refreshError) {
        // refresh failed → force logout
        removeAuthTokenHeader();
        runQueue(); // flush queue with no token
        await supabase.auth.signOut();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // anything else
    return Promise.reject(error);
  },
);
