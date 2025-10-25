/* FILE STATUS: REWRITE (2025-09-25)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary: Robust token attach + safe single-flight refresh + query fallback for conversation endpoints
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';
import { t0, dt, diag } from '#/utils/diag';

// ---------------------- axios instance ----------------------
export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : ''),
  withCredentials: false,
});

// ---------------------- helpers ----------------------
async function getAccessToken(): Promise<string | null> {
  const start = t0();
  try {
    const { data } = await supabase.auth.getSession();
    diag("getSession", { ms: dt(start), context: "axios_interceptor" });
    return data.session?.access_token ?? null;
  } catch {
    diag("getSession", { ms: dt(start), context: "axios_interceptor", error: true });
    return null;
  }
}

function ensureAuthHeader(cfg: AxiosRequestConfig, token: string) {
  cfg.headers = cfg.headers ?? {};
  (cfg.headers as any).Authorization = `Bearer ${token}`;
}

function maybeAppendQueryToken(cfg: AxiosRequestConfig, token: string) {
  // Only for GET /api/conversations/:sid/...
  if (!cfg.method || cfg.method.toUpperCase() !== 'GET') return;
  const url = cfg.url ?? '';
  // Match '/api/conversations/<sid>' or '/api/conversations/<sid>/...'
  const isConvGet = /^\/?api\/conversations\/[^/]+(\/.*)?$/.test(
    url.replace(/^\//, '')
  );
  if (!isConvGet) return;

  // Add token as query param (backend supports this fallback)
  const params = new URLSearchParams(cfg.params as any);
  if (!params.get('token')) {
    params.set('token', token);
  }
  cfg.params = Object.fromEntries(params.entries());
}

// ---------------------- request interceptor ----------------------
// Attach the latest token before every request (no proactive refresh here to avoid races).
openHands.interceptors.request.use(
  async (config) => {
    // Remove legacy headers we don't want to forward
    if (config.headers) {
      delete (config.headers as any)['X-GitHub-Token'];
    }

    // Mark request start time for timing
    (config.headers as any)['x-diag-start'] = t0();

    const token = await getAccessToken();
    if (token) {
      ensureAuthHeader(config, token);
      // Add query fallback for conversation GET endpoints
      maybeAppendQueryToken(config, token);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------- response interceptor (401 handling) ----------------------
let isRefreshing = false;
let refreshQueue: Array<(token?: string) => void> = [];

async function refreshAuth(): Promise<string | null> {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session?.access_token) return null;
    return data.session.access_token;
  } catch {
    return null;
  }
}

openHands.interceptors.response.use(
  (res) => {
    // Log request timing on success
    const startTime = (res.config.headers as any)?.['x-diag-start'];
    if (startTime) {
      const url = res.config.url || 'unknown';
      diag("axios_response", { 
        ms: dt(startTime), 
        url, 
        status: res.status,
        method: res.config.method?.toUpperCase() 
      });
    }
    return res;
  },
  async (error: AxiosError) => {
    // Log request timing on error
    const startTime = (error.config?.headers as any)?.['x-diag-start'];
    if (startTime) {
      const url = error.config?.url || 'unknown';
      diag("axios_response", { 
        ms: dt(startTime), 
        url, 
        status: error.response?.status || 'ERROR',
        method: error.config?.method?.toUpperCase(),
        error: true
      });
    }

    const original = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    // Retry a single time on 503 (Service Unavailable - e.g., Supabase cold start)
    if (status === 503 && original && !original._retry) {
      original._retry = true;
      
      // Wait 1 second as suggested by Retry-After header
      await new Promise(r => setTimeout(r, 1000));
      
      // Retry with fresh token
      const token = await getAccessToken();
      if (token) {
        ensureAuthHeader(original, token);
        maybeAppendQueryToken(original, token);
      }
      return openHands(original);
    }

    // Retry a single time on 401
    if (status === 401 && original && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        // Wait for the ongoing refresh
        return new Promise<AxiosResponse>((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              ensureAuthHeader(original, token);
              // also add query fallback in case this is a conv GET call
              maybeAppendQueryToken(original, token);
              resolve(openHands(original));
            } else {
              reject(error);
            }
          });
        });
      }

      isRefreshing = true;
      try {
        const newToken = await refreshAuth();
        // Wake up waiters
        refreshQueue.forEach((cb) => cb(newToken ?? undefined));
        refreshQueue = [];

        if (!newToken) {
          // If refresh failed, sign out only if user currently has a session
          const { data } = await supabase.auth.getSession();
          if (data.session) {
            await supabase.auth.signOut();
          }
          return Promise.reject(error);
        }

        // Retry the original request with the new token
        ensureAuthHeader(original, newToken);
        maybeAppendQueryToken(original, newToken);
        return openHands(original);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ---------------------- optional exported helpers ----------------------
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
