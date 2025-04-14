/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/api/open-hands-axios.ts
 * Action: REPLACE
 * Changes: [Added interceptor to inject X-GitHub-Token from localStorage]
 */
import axios from 'axios';
import { supabase } from '#/lib/supabaseClient'; // Import supabase client

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test';

export const openHands = axios.create({
  baseURL: `${window.location.protocol}//${import.meta.env.VITE_BACKEND_BASE_URL || window?.location.host}`,
});
// Function to set Supabase JWT (used by AuthProvider)
export const setAuthTokenHeader = (token: string | null) => {
  if (token) {
    console.log("[Axios] Setting Authorization header.");
    openHands.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    console.log("[Axios] Removing Authorization header.");
    delete openHands.defaults.headers.common.Authorization;
  }
};

// Function to remove Supabase JWT (used by AuthProvider)
export const removeAuthTokenHeader = () => {
  console.log("[Axios] Removing Authorization header (explicit call).");
  delete openHands.defaults.headers.common.Authorization;
};

// --- Axios Request Interceptor ---
openHands.interceptors.request.use(
  async (config) => {
    // 1. Ensure Supabase JWT is attached (if available)
    // This part is usually handled by the AuthProvider calling setAuthTokenHeader,
    // but we can add a check here as a fallback or for robustness.
    if (!config.headers.Authorization) {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (token) {
            console.log("[Axios Interceptor] Attaching Supabase JWT.");
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    // 2. Attach GitHub Provider Token from localStorage (FOR TEST)
    try {
      const githubToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (githubToken) {
        console.log("[Axios Interceptor] Attaching X-GitHub-Token header.");
        // Ensure you are not overwriting existing headers unintentionally
        config.headers['X-GitHub-Token'] = githubToken;
      } else {
          // Optionally remove the header if token doesn't exist to prevent sending old ones
          delete config.headers['X-GitHub-Token'];
      }
    } catch (e) {
      console.warn("[Axios Interceptor] Failed to read GitHub token from localStorage:", e);
    }

    // Log headers before sending (optional, for debugging)
    // console.log('[Axios Request Headers]', config.headers);

    return config;
  },
  (error) => {
    console.error("[Axios Request Interceptor Error]", error);
    return Promise.reject(error);
  }
);

// --- Axios Response Interceptor (Optional: For handling 401s etc.) ---
openHands.interceptors.response.use(
  (response) => response, // Pass through successful responses
  async (error) => {
    console.error("[Axios Response Interceptor Error]", error.response?.status, error.config?.url);
    if (error.response?.status === 401) {
      console.warn("[Axios] Received 401 Unauthorized. Potential session expiry.");
      // Attempt to refresh token? Supabase client might handle this automatically.
      // Or trigger logout?
      // Example: await supabase.auth.signOut(); window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);