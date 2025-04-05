/* FILE STATUS: PARTIAL
 * Path: frontend/src/api/open-hands-axios.ts
 * Action: UPDATE
 * Lines: Added import, added interceptor, removed old token functions
 * Changes: [Added Supabase JWT interceptor][Removed manual token header functions]
 */
import axios from "axios";
// diff --git a/frontend/src/api/open-hands-axios.ts b/frontend/src/api/open-hands-axios.ts
// --- a/frontend/src/api/open-hands-axios.ts
// +++ b/frontend/src/api/open-hands-axios.ts
import { supabase } from '#/lib/supabaseClient'; // Adjust path if needed

export const openHands = axios.create();

// Add a request interceptor to inject the Supabase token
openHands.interceptors.request.use(
  async (config) => {
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    // Remove the old custom GitHub token header if it exists
    // Provider tokens are now handled server-side based on Supabase session
    if (config.headers['X-GitHub-Token']) {
        delete config.headers['X-GitHub-Token'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


// Removed old header functions: setAuthTokenHeader, setGitHubTokenHeader, removeAuthTokenHeader, removeGitHubTokenHeader