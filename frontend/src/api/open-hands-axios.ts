/* FILE STATUS: REWRITE (2025-07-03)
 * Path: frontend/src/api/open-hands-axios.ts
 * Summary: Fixed token refresh race conditions
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { supabase } from '#/lib/supabaseClient';

export const openHands = axios.create({
  baseURL:
    import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '') ||
    window.location.origin,
  withCredentials: false,
});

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

// REQUEST interceptor - always get fresh token
openHands.interceptors.request.use(async (config) => {
  // Always get fresh session to avoid expired tokens
  try {
    const { data, error } = await supabase.auth.getSession();
    
    // If session is expired, refresh it
    if (error || !data.session) {
      const refreshResult = await supabase.auth.refreshSession();
      if (refreshResult.data?.session?.access_token) {
        config.headers!.Authorization = `Bearer ${refreshResult.data.session.access_token}`;
      }
    } else if (data.session?.access_token) {
      config.headers!.Authorization = `Bearer ${data.session.access_token}`;
    }
  } catch (e) {
    console.error('[Axios] Failed to get/refresh session:', e);
  }

  // Remove GitHub token header (not needed in P1)
  if (config.headers) {
    delete (config.headers as any)['X-GitHub-Token'];
  }

  return config;
});

// RESPONSE interceptor - handle 401s
let isRefreshing = false;
let refreshQueue: ((token?: string) => void)[] = [];

openHands.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalConfig = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Only retry on 401 and if not already retried
    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      if (isRefreshing) {
        // Wait for ongoing refresh
        return new Promise<AxiosResponse>((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              originalConfig.headers!.Authorization = `Bearer ${token}`;
              resolve(openHands(originalConfig));
            } else {
              reject(error);
            }
          });
        });
      }

      isRefreshing = true;

      try {
        const { data, error: refreshErr } = await supabase.auth.refreshSession();
        
        if (refreshErr || !data.session) {
          throw refreshErr || new Error('Session refresh failed');
        }

        const newToken = data.session.access_token;
        
        // Process queued requests
        refreshQueue.forEach(cb => cb(newToken));
        refreshQueue = [];
        
        // Retry original request
        originalConfig.headers!.Authorization = `Bearer ${newToken}`;
        return openHands(originalConfig);
        
      } catch (refreshError) {
    // Refresh failed - but don't auto-redirect
    refreshQueue.forEach(cb => cb(undefined));
    refreshQueue = [];
    
    // Only sign out if user was previously authenticated
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      await supabase.auth.signOut();
    }
    
    // Don't redirect - let the component handle the 401
    console.warn('Auth refresh failed:', refreshError);
    
    return Promise.reject(refreshError);
  } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);