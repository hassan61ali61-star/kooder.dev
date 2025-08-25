# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.

### Context
I'm building a developer tool called **Kooder.dev** that needs to integrate with GitHub. I have a partially implemented authentication system using Supabase and GitHub OAuth, but need help completing the integration properly.

### Current Situation
- **Frontend**: React application with Supabase authentication partially implemented
- **Backend**: FastAPI server with middleware for Supabase JWT verification
- **Authentication Method**: GitHub OAuth App (NOT GitHub App)
- **Goal**: Users should log in via GitHub OAuth through Supabase, and my app should be able to access their GitHub repositories using their OAuth token

### Technical Stack
- **Frontend**: React, TypeScript, Vite, Supabase Client SDK
- **Backend**: Python FastAPI, Supabase Python SDK
- **Authentication Provider**: Supabase Auth with GitHub OAuth provider
- **Integration**: GitHub OAuth App already created with Client ID: `Ov23lizmeOn6OnQIRQLY`

---

## Task Description

### Primary Objective
Complete the Supabase authentication implementation with GitHub OAuth integration, ensuring that:
1. Users can sign in using their GitHub account through Supabase
2. The application receives and stores GitHub OAuth tokens for API access
3. Both frontend and backend can use these tokens to interact with GitHub's API

### Specific Requirements

#### 1. **Supabase Setup Tasks**
- Set up GitHub OAuth provider in Supabase dashboard
- Configure redirect URLs correctly
- Ensure provider tokens are returned with authentication

#### 2. **Frontend Implementation Tasks**
Create/complete these missing files:

```typescript
// frontend/src/lib/supabaseClient.ts
- Initialize Supabase client with proper configuration
- Set detectSessionInUrl: true for OAuth callback handling
- Export typed client for use across the application
```

```tsx
// frontend/src/components/features/login/GitHubButton.tsx
// frontend/src/components/features/login/GitLabButton.tsx
- Create OAuth button components that use the useAuth() hook
- Call signIn('github') with proper scopes
```

```tsx
// frontend/src/components/shared/loading-spinner.tsx
- Create a reusable loading spinner component
```

#### 3. **Backend Implementation Tasks**
Create/complete these missing files:

```python
# openhands/server/shared.py
- Implement get_supabase() function to return AsyncClient
- Initialize and store global Supabase client
- Add conversation_manager initialization
```

#### 4. **OAuth Token Flow Tasks**
Ensure the complete flow works:
1. User clicks "Sign in with GitHub"
2. Redirects to GitHub OAuth consent page
3. Returns to `/auth/callback` with tokens
4. Supabase JWT contains user info
5. GitHub provider token is accessible for API calls
6. Frontend sends GitHub token via `X-GitHub-Token` header
7. Backend validates Supabase JWT and extracts GitHub token

### Key Decisions Needed

1. **Token Storage Strategy**:
   - Should GitHub tokens be stored in localStorage (current approach)?
   - Or should they be stored server-side in database?

2. **Repository Access Scope**:
   - Current scopes: `repo admin:repo_hook workflow read:user user:email read:org`
   - Are these appropriate for the application's needs?

3. **Token Refresh Strategy**:
   - How to handle GitHub token expiration?
   - Should we implement automatic token refresh?

### Success Criteria
- [ ] User can successfully sign in with GitHub
- [ ] GitHub OAuth token is available in both frontend and backend
- [ ] Backend can make authenticated requests to GitHub API
- [ ] Frontend can display user's GitHub repositories
- [ ] Tokens persist across page refreshes
- [ ] Proper error handling for authentication failures

### Current Issues to Fix
1. Provider token might not be returned from Supabase (check Supabase settings)
2. Token passing between frontend and backend needs verification
3. Some TypeScript/Python imports are incorrect or missing

### Deliverables Expected
1. Complete, working authentication flow
2. All missing files created with proper implementation
3. Step-by-step setup instructions for Supabase configuration
4. Testing checklist to verify the integration works

### Additional Context
- The application name is Kooder.dev
- It's meant to help developers build with access from their GitHub account
- Using Supabase for authentication and database
- The OAuth App is already created in GitHub settings
- Need to maintain security best practices for token handling


# Files:-
## frontend\src\routes\auth-callback.tsx:-
'''
/* eslint-disable react/function-component-definition */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
/* eslint-disable react/self-closing-comp */
/* FILE STATUS: UPDATE
 * Path: frontend/src/routes/auth-callback.tsx
 * Action: UPDATE
 * Changes: [Greatly simplified: relies on AuthProvider and Supabase SDK to handle hash.]
 *          [Shows loading and redirects after a short delay, assuming session is established by then.]
 */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { useAuth } from '#/context/auth-context'; // Import useAuth

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading: authIsLoading, session, githubProviderToken } = useAuth(); // Use auth context
  const [message, setMessage] = useState<string>('Finalizing authentication...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('[AuthCallback] Mounted. Waiting for authentication to complete...');
    console.log(`[AuthCallback] Current auth state: isLoading=${authIsLoading}, session=${session ? 'exists' : 'null'}, providerToken=${githubProviderToken ? 'exists' : 'null'}`);

    // The Supabase SDK's `detectSessionInUrl:true` and `AuthProvider`'s `onAuthStateChange`
    // should handle processing the tokens from the URL hash automatically.
    // We wait for the auth state to settle.

    const timeoutDuration = 5000; // Max wait time: 5 seconds
    let navigationTimer: NodeJS.Timeout | null = null;

    const checkAuthStateAndRedirect = () => {
        // If auth is still loading after a delay, something might be slow or stuck.
        // If session is established, we can redirect.
        // Provider token check is secondary here, main session is key.
        if (!authIsLoading) { // AuthProvider has finished its initial loading
            if (session) {
                console.log('[AuthCallback] Session established. Provider token status:', githubProviderToken ? 'Available' : 'Not available in AuthContext');
                setMessage('Authentication successful! Redirecting...');
                const redirectPath = sessionStorage.getItem('authRedirectPath') || '/';
                sessionStorage.removeItem('authRedirectPath');
                console.log(`[AuthCallback] Navigating to: ${redirectPath}`);
                navigate(redirectPath, { replace: true });
            } else {
                console.error('[AuthCallback] Authentication process completed, but no session established.');
                setError('Failed to establish a session. Please try logging in again.');
                setMessage('Authentication failed.');
                // Optional: Redirect to login after showing error
                setTimeout(() => navigate('/login?error=session_not_established', { replace: true }), 3000);
            }
        } else {
            // Auth is still loading, wait or timeout
            console.log('[AuthCallback] Auth is still loading. Will check again or timeout.');
        }
    };

    // Give AuthProvider some time to process the session from the URL
    const initialDelayTimer = setTimeout(() => {
        console.log('[AuthCallback] Initial delay over. Checking auth state.');
        checkAuthStateAndRedirect(); // Check immediately after delay

        // If still loading, set a longer timeout for navigation or error
        if (authIsLoading && !session) {
            setMessage('Still finalizing... this might take a moment.');
            navigationTimer = setTimeout(() => {
                console.warn('[AuthCallback] Timeout waiting for authentication. Current state:', { authIsLoading, session });
                if (!session) { // If still no session after timeout
                    setError('Authentication timed out. Please try logging in again.');
                    setMessage('Authentication timed out.');
                    setTimeout(() => navigate('/login?error=callback_timeout_long', { replace: true }), 3000);
                } else { // Session established just in time
                    checkAuthStateAndRedirect();
                }
            }, timeoutDuration - 500); // Subtract initial delay
        }
    }, 500); // Initial short delay (e.g., 500ms) for SDK to process hash

    return () => {
      clearTimeout(initialDelayTimer);
      if (navigationTimer) {
        clearTimeout(navigationTimer);
      }
      console.log('[AuthCallback] Unmounted.');
    };
  // Depend on authIsLoading, session, githubProviderToken to re-evaluate if they change.
  // navigate is stable.
  }, [authIsLoading, session, githubProviderToken, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <LoadingSpinner size="large" />
      <p className="mt-4 text-lg">{message}</p>
      {error && (
         <p className="mt-2 text-red-500 bg-red-900/20 border border-red-800 px-4 py-2 rounded">
             Error: {error}
         </p>
      )}
    </div>
  );
};

export default AuthCallback;
'''
## frontend\src\routes\login.tsx:-
'''
/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/login.tsx
 * Action: UPDATE
 * Changes: [Ensure buttons call client-side signIn]
 */
import React from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context'; // Use the updated context
import { GitHubButton } from '#/components/features/login/GitHubButton'; // Assume this uses useAuth().signIn
import { GitLabButton } from '#/components/features/login/GitLabButton'; // Assume this uses useAuth().signIn
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner'; // Import spinner

// --- Placeholder Buttons (If needed, ensure they use useAuth().signIn) ---
const PlaceholderOAuthButton: React.FC<{provider: 'github' | 'gitlab', label: string, icon?: React.ReactNode}> = ({ provider, label, icon }) => {
  const { signIn, isLoading } = useAuth(); // Get signIn from context
  const [error, setError] = React.useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = React.useState(false); // Local loading for button click

  const handleAuth = async () => {
    setError(null);
    setIsSigningIn(true);
    try {
      console.log(`[Login Page] Calling signIn for ${provider}`);
      // Don't need await here as it just redirects
      signIn(provider);
      // No need to set isSigningIn false, page will redirect
    } catch (err: any) {
      console.error(`[Login Page] Error calling signIn for ${provider}:`, err);
      setError(err.message || `Failed to initiate sign in with ${provider}.`);
      setIsSigningIn(false); // Stop local loading on error
    }
  };

  return (
     <>
      <button type="button" onClick={handleAuth} disabled={isLoading || isSigningIn} /* ... styling ... */ >
        {/* ... icon ... */}
        {(isLoading || isSigningIn) ? 'Redirecting...' : label}
      </button>
       {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
     </>
  );
};
// ... (PlaceholderGitHubButton, PlaceholderGitLabButton using PlaceholderOAuthButton) ...
// --- End Placeholder Buttons ---

export default function Login() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams(); // To read error params

  const callbackError = searchParams.get('error');
  const callbackErrorDesc = searchParams.get('error_description');

  // If user is logged in (or auth is still loading), redirect away from login
  if (isAuthLoading) {
      return (
          <div className="flex items-center justify-center h-screen bg-black"><LoadingSpinner size="large" /></div>
      );
  }
  if (user) {
    const from = location.state?.from?.pathname || "/";
    console.log(`[Login Page] User already authenticated. Redirecting to ${from}`);
    return <Navigate to={from} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm">
        {/* ... Logo and Title ... */}
        <div className="text-center">
           <div className="mx-auto w-32"><KooderLogo width={128} height={88} /></div>
           <h2 className="mt-6 text-3xl font-bold text-white">Sign in</h2>
           <p className="mt-2 text-sm text-gray-400">Connect your account</p>
        </div>

        {/* Display callback errors */}
        {callbackError && (
           <div className="my-4 p-3 bg-red-900/30 border border-red-700 rounded-md text-center">
             <p className="text-sm font-medium text-red-400">Login Failed</p>
             <p className="text-xs text-red-500 mt-1">{callbackErrorDesc || callbackError}</p>
           </div>
        )}

        {/* Auth Buttons */}
        <div className="mt-8 space-y-4">
           {/* Use actual buttons or placeholders */}
           <GitHubButton />
           <GitLabButton />
           {/* <PlaceholderGitHubButton /> */}
           {/* <PlaceholderGitLabButton /> */}
        </div>
         {/* Terms */}
         <p className="mt-6 text-center text-xs text-gray-500">
             By continuing, you agree to our <a href="/terms" className="underline">Terms</a> & <a href="/privacy" className="underline">Privacy</a>.
         </p>
      </div>
    </div>
  );
}
'''
## frontend\src\components\features\login\GoogleButton.tsx:-
'''
import { OAuthButton } from "./OAuthButton";

export default function GoogleButton() {
  // Google SVG icon
  const googleIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 48 48"
    >
      <path
        fill="#4285F4"
        d="M24 9.5c3.14 0 5.68 1.07 7.77 2.83l5.73-5.72C33.82 3.55 29.27 1.5 24 1.5 14.81 1.5 7.25 7.55 4.7 15.75l6.91 5.32C13.26 14.41 18.18 9.5 24 9.5z"
      />
      <path
        fill="#34A853"
        d="M46.98 24.5c0-1.39-.12-2.73-.35-4H24v8h13.04c-.56 2.69-2.27 4.94-4.56 6.48l6.92 5.32c3.97-3.67 6.26-9.07 6.26-15.8z"
      />
      <path
        fill="#FBBC05"
        d="M10.65 28.67c-1.14-3.22-1.14-6.73 0-9.95l-6.91-5.32C2.33 16.9 1.5 20.35 1.5 24s.83 7.1 2.24 10.6l6.91-5.93z"
      />
      <path
        fill="#EA4335"
        d="M24 46.5c5.27 0 9.82-1.86 13.12-4.98l-6.92-5.32c-1.89 1.27-4.18 2.01-6.2 2.01-5.82 0-10.74-4.91-11.38-10.8l-6.91 5.32C7.25 40.45 14.81 46.5 24 46.5z"
      />
    </svg>
  );

  return (
    <OAuthButton
      provider="google"
      label="Continue with Google"
      icon={googleIcon}
    />
  );
}

'''
## frontend\src\components\features\login\OAuthButton.tsx:-
'''
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/login/OAuthButton.tsx
 * Action: UPDATE
 * Lines: Added import, updated handleAuth
 * Changes: [Use new AuthContext signIn][Removed local loading/error state (handled by context)]
 */
// frontend/src/components/features/login/OAuthButton.tsx

import React from "react";
// diff --git a/frontend/src/components/features/login/OAuthButton.tsx b/frontend/src/components/features/login/OAuthButton.tsx
// --- a/frontend/src/components/features/login/OAuthButton.tsx
// +++ b/frontend/src/components/features/login/OAuthButton.tsx
import { useAuth } from "#/context/auth-context"; // Adjust path if needed
import type { Provider } from "@supabase/supabase-js";

interface OAuthButtonProps {
  provider: Provider;
  label: string;
  icon: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function OAuthButton({
  provider,
  label,
  icon,
  className = "",
  disabled = false,
  onClick,
}: OAuthButtonProps) {
  // Removed local error/loading state, use context's state
  const { signIn, isLoading } = useAuth(); // Assuming context provides error

  const handleAuth = async () => {
    // Call the onClick handler if provided (for analytics, etc.)
    if (onClick) onClick();

    // No need for try/catch here if errors are handled globally or context provides error state
    // Loading state is now managed by the AuthContext
    await signIn(provider);
  };

  // Determine button state based on context loading state
  const isButtonDisabled = disabled || isLoading;
  const buttonLabel = isLoading ? "Connecting..." : label;

  return (
    <>
      <button
        type="button"
        onClick={handleAuth}
        disabled={isButtonDisabled}
        className={`flex w-full items-center justify-center rounded-lg border border-tertiary bg-secondary px-4 py-3 text-primary hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        aria-label={label} // Added aria-label for accessibility
      >
        <span className="mr-3 h-5 w-5 flex-shrink-0">{icon}</span>{" "}
        {/* Added flex-shrink-0 */}
        <span className="flex-grow text-center">{buttonLabel}</span>{" "}
        {/* Centered text */}
      </button>
      {/* Optionally display global auth error from context if available */}
      {/* authError && (
        <div className="mt-2 px-4 py-2 text-center text-sm text-red-500 bg-red-950/50 border border-red-900 rounded-lg">
          {authError.message}
        </div>
      )*/}
    </>
  );
}

'''
## frontend\src\api\open-hands-axios.ts:-
'''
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

'''
## frontend\src\lib\supabaseClient.ts:-
'''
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

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase Init] ❌  Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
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

'''
## frontend\src\context\auth-context.tsx:-
'''
/* FILE STATUS: UPDATE
 * Path: frontend/src/context/auth-context.tsx
 * Action: UPDATE
 * Changes: [Added 'read:org' to GitHub scopes to potentially help with listing installations]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient';
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios';

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  githubProviderToken: string | null;
  isLoading: boolean;
  signIn: (provider: Provider, options?: { redirectTo?: string; scopes?: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [githubProviderToken, setGithubProviderToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
    if (storedToken) {
      console.log("[AuthProvider] Loaded GitHub provider token from localStorage on mount.");
      setGithubProviderToken(storedToken);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    console.log("[AuthProvider] useEffect for onAuthStateChange mounting.");

    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!isMounted.current) {
        console.log("[AuthProvider] onAuthStateChange: Unmounted, skipping update.");
        return;
      }
      console.log(`[AuthProvider] onAuthStateChange Event: ${event}`, currentSession);
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.access_token) {
        setAuthTokenHeader(currentSession.access_token);
        console.log("[AuthProvider] Axios token header SET.");
        const sessionProviderToken = currentSession.provider_token;
        if (sessionProviderToken) {
          console.log("[AuthProvider] Provider token FOUND in session object:", sessionProviderToken.substring(0,10) + "...");
          setGithubProviderToken(sessionProviderToken);
          try {
            localStorage.setItem(GITHUB_TOKEN_STORAGE_KEY, sessionProviderToken);
            console.log("[AuthProvider] Provider token from session stored in localStorage.");
          } catch (e) {
            console.warn("[AuthProvider] Failed to store provider token from session into localStorage:", e);
          }
        } else {
          const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
          if (storedToken) {
             console.log("[AuthProvider] Provider token not in session, but found in localStorage. Using stored token.");
             setGithubProviderToken(storedToken);
          } else {
             console.warn("[AuthProvider] Provider token NOT found in session object or localStorage after SIGNED_IN/TOKEN_REFRESHED.");
             setGithubProviderToken(prevToken => {
                if (prevToken) {
                    console.log("[AuthProvider] Clearing stale GitHub provider token from state as it's not in new session.");
                    return null;
                }
                return prevToken;
             });
          }
        }
      } else { 
        removeAuthTokenHeader();
        console.log("[AuthProvider] Axios token header REMOVED.");
        setGithubProviderToken(prevToken => {
          if (prevToken) {
            console.log("[AuthProvider] Session lost, clearing GitHub provider token from state and localStorage.");
            try {
              localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
            } catch (e) { console.warn("[AuthProvider] Failed to clear token from localStorage on session loss", e); }
            return null;
          }
          return prevToken;
        });
      }
      if (isLoading) {
           console.log("[AuthProvider] Initial auth state processed by listener. Setting isLoading to false.");
           setIsLoading(false);
      }
    });
    
    return () => {
      isMounted.current = false;
      console.log("[AuthProvider] Cleanup: Unsubscribing auth listener.");
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [isLoading]);

  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true);

    const defaultScopes: Record<string, string> = {
        // Added read:org here
        github: 'repo admin:repo_hook workflow read:user user:email read:org',
        gitlab: 'api read_user read_api read_repository write_repository'
    };
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`;
    console.log(`[AuthProvider] Using redirect URL: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          scopes: options?.scopes || defaultScopes[provider as keyof typeof defaultScopes] || '',
        },
      });
      if (error) {
        console.error(`[AuthProvider] Supabase signInWithOAuth error for ${provider}:`, error);
        setIsLoading(false);
        throw error;
      }
    } catch(err) {
        setIsLoading(false);
        console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
        throw err;
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    setGithubProviderToken(null);
    try {
      localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
      console.log("[AuthProvider] Cleared GitHub provider token from localStorage on signout.");
    } catch (e) {
      console.warn("[AuthProvider] Failed to clear GitHub token from localStorage on signout:", e);
    }
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[AuthProvider] Supabase signOut error:", error);
        setIsLoading(false);
        throw error;
      }
      console.log("[AuthProvider] Supabase signOut successful. Listener will update state.");
    } catch (error) {
      console.error("[AuthProvider] Unexpected Sign-out Error:", error);
      setIsLoading(false);
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    githubProviderToken,
    isLoading,
    signIn,
    signOut
  }), [user, session, githubProviderToken, isLoading, signIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
'''
## frontend\src\context\auth-context.tsx:-
'''
import SupabaseClient from './SupabaseClient'
import type { GenericSchema, SupabaseClientOptions } from './lib/types'

export * from '@supabase/auth-js'
export type { User as AuthUser, Session as AuthSession } from '@supabase/auth-js'
export {
  type PostgrestResponse,
  type PostgrestSingleResponse,
  type PostgrestMaybeSingleResponse,
  PostgrestError,
} from '@supabase/postgrest-js'
export {
  FunctionsHttpError,
  FunctionsFetchError,
  FunctionsRelayError,
  FunctionsError,
  type FunctionInvokeOptions,
  FunctionRegion,
} from '@supabase/functions-js'
export * from '@supabase/realtime-js'
export { default as SupabaseClient } from './SupabaseClient'
export type { SupabaseClientOptions, QueryResult, QueryData, QueryError } from './lib/types'

/**
 * Creates a new Supabase Client.
 */
export const createClient = <
  Database = any,
  SchemaName extends string & keyof Database = 'public' extends keyof Database
    ? 'public'
    : string & keyof Database,
  Schema extends GenericSchema = Database[SchemaName] extends GenericSchema
    ? Database[SchemaName]
    : any
>(
  supabaseUrl: string,
  supabaseKey: string,
  options?: SupabaseClientOptions<SchemaName>
): SupabaseClient<Database, SchemaName, Schema> => {
  return new SupabaseClient<Database, SchemaName, Schema>(supabaseUrl, supabaseKey, options)
}
'''

## openhands\server\middleware.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

    client = await get_global_supabase()
    if client is None:
        logger.error("_get_supabase (middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient):
        logger.error(
            f"_get_supabase (middleware): Incorrect global client type: {type(client)}. Expected AsyncClient."
        )
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    # logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client



# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            # logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            # logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
# ---------------------------------------------------------------------------
class InMemoryRateLimiter:
    """Basic in‑memory rate limiter."""

    def __init__(self, requests: int = 50, seconds: int = 5, sleep_seconds: int = 0):
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        # logger.debug(
        #     f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        # )
        if request_count > self.requests * 2:
            logger.warning(f"Rate limit exceeded (block): {key}, count: {request_count}/{self.requests*2}")
            return False
        elif request_count > self.requests:
            if self.sleep_seconds > 0:
                logger.warning(
                    f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}. "
                    f"Sleeping for {self.sleep_seconds}s."
                )
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}")
                return False
        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies rate limiting."""

    def __init__(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if not self.is_rate_limited_request(request):
            # logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        # logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            # logger.debug(
            #     f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
            #     f"{request.client.host if request.client else 'unknown'}"
            # )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        # logger.debug(
        #     f"RateLimitMiddleware: Request passed rate limit check for client: "
        #     f"{request.client.host if request.client else 'unknown'}"
        # )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")

        received_headers = dict(request.headers)
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            # logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

        requires_auth = self._requires_auth(request)
        if token is None:
            if requires_auth:
                logger.warning(f"{log_prefix} Auth required, but no token found. Returning 401.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": "Authentication required"}
                )
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        # logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            # logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            # logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            # logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

            if not user:
                logger.warning(f"{log_prefix} Supabase token verification failed for token: {token[:10]}...")
                if requires_auth:
                    return JSONResponse(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        content={"error": "Invalid or expired token"},
                    )
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

            user_id = str(user.id)
            # logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        # logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        # logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["POST"],
            "/api/agent-config": ["GET", "POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]

# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
import uuid

class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = str(uuid.uuid4())[:8]
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        
        logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} started")
        
        # Add verification log
        logger.debug(f"🐬verify_fixes: AttachConversationMiddleware processing {method} {path}")

        # Skip if we shouldn't attach
        if not self._should_attach(request):
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            return response

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: NO DETACHING FOR HTTP REQUESTS
        # Only WebSocket disconnect should detach conversations
        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if attachment_success:
                logger.debug(f"🐬verify_fixes: Successfully attached conversation {sid} for {method} request")
            else:
                logger.warning(f"🐬verify_fixes: Failed to attach conversation {sid} for {method} request")
                # Allow downstream handlers to run (for container creation)
            
            # Call next handler
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            
            # CRITICAL VERIFICATION LOG
            logger.debug(f"🐬verify_fixes: {method} request completed for {sid} - NOT DETACHING (fix applied)")

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # Verification that we're NOT detaching
            if hasattr(request.state, "conversation"):
                logger.debug(f"🐬verify_fixes: Conversation {sid} remains attached after {method} request (correct behavior)")
            # REMOVED: Do NOT detach after HTTP requests!
            # Detaching should only happen on WebSocket disconnect
            # The conversation reference in request.state will be garbage collected
            pass

        return response

    # Keep all other methods unchanged (_should_attach, _attach_conversation, etc.)
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Get user_id from multiple sources
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If still no user_id, try Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            request.state.user_id = user_id
            except Exception as e:
                logger.warning(f"{log_prefix} Failed to extract user_id from token: {e}")

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            # logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                # logger.debug(f"{log_prefix} Conversation object removed from request state.")
'''
## openhands\integrations\provider.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/integrations/provider.py
# Action: UPDATE
# Changes: [Adjust SecretStore validation if affected by Settings changes and update ProviderHandler initialization and methods]

from __future__ import annotations

from enum import Enum
from types import MappingProxyType
from typing import Annotated, Any, Coroutine, Literal, overload

from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    WithJsonSchema,
    field_serializer,
    model_validator,
)
from pydantic.json import pydantic_encoder

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.action import Action
from openhands.events.action.commands import CmdRunAction
from openhands.events.stream import EventStream
from openhands.integrations.github.github_service import GithubServiceImpl
from openhands.integrations.gitlab.gitlab_service import GitLabServiceImpl
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    User,
)

class ProviderType(Enum):
    GITHUB = 'github'
    GITLAB = 'gitlab'

class ProviderToken(BaseModel):
    token: SecretStr | None = Field(default=None)
    user_id: str | None = Field(default=None)

    model_config = {
        'frozen': True,  # Makes the entire model immutable
        'validate_assignment': True,
    }

    @classmethod
    def from_value(cls, token_value: ProviderToken | dict[str, str]) -> ProviderToken:
        """Factory method to create a ProviderToken from various input types"""
        if isinstance(token_value, ProviderToken):
            return token_value
        elif isinstance(token_value, dict):
            token_str = token_value.get('token')
            user_id = token_value.get('user_id')
            return cls(token=SecretStr(token_str), user_id=user_id)
        else:
            raise ValueError('Unsupport Provider token type')

PROVIDER_TOKEN_TYPE = MappingProxyType[ProviderType, ProviderToken]
CUSTOM_SECRETS_TYPE = MappingProxyType[str, SecretStr]
PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Annotated[
    PROVIDER_TOKEN_TYPE,
    WithJsonSchema({'type': 'object', 'additionalProperties': {'type': 'string'}}),
]
class SecretStore(BaseModel):
    provider_tokens: PROVIDER_TOKEN_TYPE_WITH_JSON_SCHEMA = Field(
        default_factory=lambda: MappingProxyType({})
    )

    model_config = {
        'frozen': True,
        'validate_assignment': True,
        'arbitrary_types_allowed': True,
    }

    @field_serializer('provider_tokens')
    def provider_tokens_serializer(
        self, provider_tokens: PROVIDER_TOKEN_TYPE, info: SerializationInfo
    ):
        tokens = {}
        expose_secrets = info.context and info.context.get('expose_secrets', False)
        for token_type, provider_token in provider_tokens.items():
            if not provider_token or not provider_token.token:
                continue
            token_type_str = (
                token_type.value if isinstance(token_type, ProviderType) else str(token_type)
            )
            tokens[token_type_str] = {
                'token': provider_token.token.get_secret_value()
                if expose_secrets
                else pydantic_encoder(provider_token.token),
                'user_id': provider_token.user_id,
            }
        return tokens

    @model_validator(mode='before')
    @classmethod
    def convert_dict_to_mappingproxy(cls, data: Any) -> Any:
        """Custom deserializer to convert dictionary into MappingProxyType"""
        if not isinstance(data, dict):
            # If data is not a dict (e.g., already a SecretStore or None), return it as is.
            return data

        new_data = {}

        if 'provider_tokens' in data:
            tokens = data['provider_tokens']
            if isinstance(tokens, dict):
                converted_tokens = {}
                for key, value in tokens.items():
                    try:
                        provider_type = ProviderType(key) if isinstance(key, str) else key
                        # Ensure value is a dict before passing to from_value
                        if isinstance(value, dict):
                            converted_tokens[provider_type] = ProviderToken.from_value(value)
                        else:
                            logger.warning(f"Skipping invalid provider token value for key '{key}': {value}")
                    except ValueError:
                        logger.warning(f"Skipping invalid provider type key: '{key}'")
                        continue
                    except Exception as e:
                        logger.warning(f"Error converting provider token for key '{key}': {e}")
                        continue
                new_data['provider_tokens'] = MappingProxyType(converted_tokens)
            elif isinstance(tokens, MappingProxyType):
                new_data['provider_tokens'] = tokens
            else:
                logger.warning(f"Invalid 'provider_tokens' format found: {type(tokens)}. Initializing empty.")
                new_data['provider_tokens'] = MappingProxyType({})
        elif 'provider_tokens' not in new_data:
            new_data['provider_tokens'] = MappingProxyType({})

        return new_data

# ProviderHandler initialization now happens in middleware/routes using tokens from request.state
class ProviderHandler:
    def __init__(
        self,
        provider_tokens: PROVIDER_TOKEN_TYPE,  # Expect tokens directly
        # Remove external auth fields if no longer used
        # external_auth_id: str | None = None,
        # external_auth_token: SecretStr | None = None,
        # external_token_manager: bool = False,
    ):
        if not isinstance(provider_tokens, MappingProxyType):
            raise TypeError(
                f'provider_tokens must be a MappingProxyType, got {type(provider_tokens).__name__}'
            )

        self.service_class_map: dict[ProviderType, type[GitService]] = {
            ProviderType.GITHUB: GithubServiceImpl,
            ProviderType.GITLAB: GitLabServiceImpl,
        }

        # Store tokens internally
        self._provider_tokens = provider_tokens
        # Store user ID if needed by services (assuming it's consistent across tokens)
        self.user_id = next((pt.user_id for pt in provider_tokens.values() if pt.user_id), None)

    @property
    def provider_tokens(self) -> PROVIDER_TOKEN_TYPE:
        """Read-only access to provider tokens."""
        return self._provider_tokens

    def _get_service(self, provider: ProviderType) -> GitService:
        """Helper method to instantiate a service for a given provider"""
        if provider not in self.provider_tokens:
            raise ValueError(f"Token for provider {provider.value} not available.")
        token_info = self.provider_tokens[provider]
        service_class = self.service_class_map[provider]
        # Initialize service - adjust parameters as needed by service implementations
        # Pass the primary user ID if required by the service for logging/context
        return service_class(
            token=token_info.token,
            user_id=self.user_id,  # Pass primary user ID
            # Removed external auth fields
        )

    async def get_user(self) -> User:
        """Get user information from the first available provider."""
        for provider in self.provider_tokens:
            try:
                service = self._get_service(provider)
                return await service.get_user()  # Service fetches its own user details
            except AuthenticationError:
                logger.warning(f"Auth error fetching user details from {provider.value}")
                continue  # Try next provider
            except Exception as e:
                logger.error(f"Error fetching user details from {provider.value}: {e}")
                continue  # Try next provider
        raise AuthenticationError('Could not fetch user details from any provider.')

    async def _get_latest_provider_token(self, provider: ProviderType) -> SecretStr | None:
        """
        Placeholder/Needs Review: Token refresh logic is typically handled by Supabase.
        This method might be deprecated unless there's a specific need to manually refresh
        or validate tokens outside the Supabase flow.
        """
        logger.warning("_get_latest_provider_token called, review if token refresh is handled by Supabase.")
        if provider in self.provider_tokens:
            # Returning current token, assuming Supabase keeps it fresh
            return self.provider_tokens[provider].token
        return None

    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[True],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[str, str]]: ...
    @overload
    def get_env_vars(
        self,
        expose_secrets: Literal[False],
        providers: list[ProviderType] | None = ...,
        get_latest: bool = False,
    ) -> Coroutine[Any, Any, dict[ProviderType, SecretStr]]: ...

    async def get_env_vars(
        self,
        expose_secrets: bool = False,
        providers: list[ProviderType] | None = None,
        get_latest: bool = False,  # get_latest might be ignored now
    ) -> dict[ProviderType, SecretStr] | dict[str, str]:
        """
        Retrieves provider tokens from the handler instance.
        Used for exporting tokens to runtime environments.
        """
        if not self.provider_tokens:
            return {}

        env_vars: dict[ProviderType, SecretStr] = {}
        all_providers = list(self.provider_tokens.keys())
        provider_list = providers if providers else all_providers

        for provider in provider_list:
            if provider in self.provider_tokens:
                token_info = self.provider_tokens[provider]
                # Ignore get_latest flag for now, assume Supabase handles refresh
                if token_info and token_info.token:
                    env_vars[provider] = token_info.token

        if not expose_secrets:
            return env_vars
        return self.expose_env_vars(env_vars)

    def expose_env_vars(self, env_secrets: dict[ProviderType, SecretStr]) -> dict[str, str]:
        """
        Return string values instead of typed values for environment secrets.
        Called just before exporting secrets to runtime, or setting secrets in the event stream.
        """
        exposed_envs = {}
        for provider, token in env_secrets.items():
            env_key = ProviderHandler.get_provider_env_key(provider)
            exposed_envs[env_key] = token.get_secret_value()
        return exposed_envs

    @classmethod
    def check_cmd_action_for_provider_token_ref(cls, event: Action) -> list[ProviderType]:
        """
        Detect if agent run action is using a provider token (e.g. $GITHUB_TOKEN).
        Returns a list of providers which are called by the agent.
        """
        if not isinstance(event, CmdRunAction):
            return []
        called_providers = []
        for provider in ProviderType:
            env_key = ProviderHandler.get_provider_env_key(provider)
            # Check both upper and lower case just in case
            if env_key.upper() in event.command or f'${env_key.upper()}' in event.command or \
               env_key.lower() in event.command or f'${env_key.lower()}' in event.command:
                called_providers.append(provider)
        return called_providers

    @classmethod
    def get_provider_env_key(cls, provider: ProviderType) -> str:
        """
        Map ProviderType value to the environment variable name in the runtime.
        Uses uppercase convention for environment variables.
        """
        return f'{provider.value.upper()}_TOKEN'

'''
## openhands\integrations\service_types.py:-
'''
from enum import Enum
from typing import Protocol

from pydantic import BaseModel, SecretStr


class TaskType(str, Enum):
    MERGE_CONFLICTS = 'MERGE_CONFLICTS'
    FAILING_CHECKS = 'FAILING_CHECKS'
    UNRESOLVED_COMMENTS = 'UNRESOLVED_COMMENTS'
    OPEN_ISSUE = 'OPEN_ISSUE'
    OPEN_PR = 'OPEN_PR'


class SuggestedTask(BaseModel):
    task_type: TaskType
    repo: str
    issue_number: int
    title: str


class User(BaseModel):
    id: int
    login: str
    avatar_url: str
    company: str | None = None
    name: str | None = None
    email: str | None = None


class Repository(BaseModel):
    id: int
    full_name: str
    stargazers_count: int | None = None
    link_header: str | None = None


class AuthenticationError(ValueError):
    """Raised when there is an issue with GitHub authentication."""

    pass


class UnknownException(ValueError):
    """Raised when there is an issue with GitHub communcation."""

    pass


class GitService(Protocol):
    """Protocol defining the interface for Git service providers"""

    def __init__(
        self,
        user_id: str,
        token: SecretStr | None = None,
        # external_auth_id: str | None = None,
        external_auth_token: SecretStr | None = None,
        external_token_manager: bool = False,
    ) -> None:
        """Initialize the service with authentication details"""
        ...

    async def get_latest_token(self) -> SecretStr | None:
        """Get latest working token of the user"""
        ...

    async def get_user(self) -> User:
        """Get the authenticated user's information"""
        ...

    async def search_repositories(
        self,
        query: str,
        per_page: int,
        sort: str,
        order: str,
    ) -> list[Repository]:
        """Search for repositories"""
        ...

    async def get_repositories(
        self,
        page: int,
        per_page: int,
        sort: str,
        installation_id: int | None,
    ) -> list[Repository]:
        """Get repositories for the authenticated user"""

'''
## openhands\integrations\github\github_service.py:-
'''
import json
import os
from typing import Any

import httpx
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    SuggestedTask,
    TaskType,
    UnknownException,
    User,
)
from openhands.utils.import_utils import get_impl


class GitHubService(GitService):
    BASE_URL = 'https://api.github.com'
    token: SecretStr | None = None
    refresh = False

    def __init__(
        self,
        user_id: str,  # GitHub user ID from Supabase metadata
        external_auth_id: str | None = None,  # Supabase User ID
        external_auth_token: SecretStr | None = None,  # Supabase Access Token
        # IMPORTANT: This 'token' MUST be the provider-specific token (GitHub)
        # extracted by SupabaseAuthMiddleware and passed via ProviderHandler.
        token: SecretStr | None = None,
        external_token_manager: bool = False,
    ):
        self.user_id = user_id
        self.external_auth_id = external_auth_id
        self.external_auth_token = external_auth_token
        self.external_token_manager = external_token_manager

        if token:
            self.token = token
        else:
            logger.warning(f"{self.__class__.__name__} initialized without a provider token.")
            self.token = None

    async def _get_github_headers(self) -> dict:
        """Construct the headers using the stored provider token."""
        if not self.token:
            logger.error(f"{self.__class__.__name__}: Cannot make API call without a provider token.")
            raise AuthenticationError(f'Missing {self.__class__.__name__} token')

        return {
            'Authorization': f'Bearer {self.token.get_secret_value()}',
            'Accept': 'application/vnd.github.v3+json',
        }

    def _has_token_expired(self, status_code: int) -> bool:
        return status_code == 401

    async def _fetch_data(
        self, url: str, params: dict | None = None
    ) -> tuple[Any, dict]:
        try:
            async with httpx.AsyncClient() as client:
                github_headers = await self._get_github_headers()
                response = await client.get(url, headers=github_headers, params=params)
                if self.refresh and self._has_token_expired(response.status_code):
                    github_headers = await self._get_github_headers()
                    response = await client.get(url, headers=github_headers, params=params)

                response.raise_for_status()
                headers = {}
                if 'Link' in response.headers:
                    headers['Link'] = response.headers['Link']

                return response.json(), headers

        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise AuthenticationError('Invalid Github token')
            logger.warning(f'Status error on GH API: {e}')
            raise UnknownException('Unknown error')

        except httpx.HTTPError as e:
            logger.warning(f'HTTP error on GH API: {e}')
            raise UnknownException('Unknown error')

    async def get_user(self) -> User:
        url = f'{self.BASE_URL}/user'
        response, _ = await self._fetch_data(url)

        return User(
            id=response.get('id'),
            login=response.get('login'),
            avatar_url=response.get('avatar_url'),
            company=response.get('company'),
            name=response.get('name'),
            email=response.get('email'),
        )

    async def get_repositories(
        self, page: int, per_page: int, sort: str, installation_id: int | None
    ) -> list[Repository]:
        params = {'page': str(page), 'per_page': str(per_page)}
        if installation_id:
            url = f'{self.BASE_URL}/user/installations/{installation_id}/repositories'
            response, headers = await self._fetch_data(url, params)
            response = response.get('repositories', [])
        else:
            url = f'{self.BASE_URL}/user/repos'
            params['sort'] = sort
            response, headers = await self._fetch_data(url, params)

        next_link: str = headers.get('Link', '')
        repos = [
            Repository(
                id=repo.get('id'),
                full_name=repo.get('full_name'),
                stargazers_count=repo.get('stargazers_count'),
                link_header=next_link,
            )
            for repo in response
        ]
        return repos

    async def get_installation_ids(self) -> list[int]:
        url = f'{self.BASE_URL}/user/installations'
        response, _ = await self._fetch_data(url)
        installations = response.get('installations', [])
        return [i['id'] for i in installations]

    async def search_repositories(
        self, query: str, per_page: int, sort: str, order: str
    ) -> list[Repository]:
        url = f'{self.BASE_URL}/search/repositories'
        params = {'q': query, 'per_page': per_page, 'sort': sort, 'order': order}

        response, _ = await self._fetch_data(url, params)
        repos = response.get('items', [])

        repos = [
            Repository(
                id=repo.get('id'),
                full_name=repo.get('full_name'),
                stargazers_count=repo.get('stargazers_count'),
            )
            for repo in repos
        ]

        return repos

    async def execute_graphql_query(
        self, query: str, variables: dict[str, Any]
    ) -> dict[str, Any]:
        """Execute a GraphQL query against the GitHub API."""
        try:
            async with httpx.AsyncClient() as client:
                github_headers = await self._get_github_headers()
                response = await client.post(
                    f'{self.BASE_URL}/graphql',
                    headers=github_headers,
                    json={'query': query, 'variables': variables},
                )
                response.raise_for_status()

                result = response.json()
                if 'errors' in result:
                    raise UnknownException(
                        f"GraphQL query error: {json.dumps(result['errors'])}"
                    )

                return result

        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise AuthenticationError('Invalid Github token')

            logger.warning(f'Status error on GH API: {e}')
            raise UnknownException('Unknown error')

        except httpx.HTTPError as e:
            logger.warning(f'HTTP error on GH API: {e}')
            raise UnknownException('Unknown error')

    async def get_suggested_tasks(self) -> list[SuggestedTask]:
        """Get suggested tasks for the authenticated user across all repositories.

        Returns:
        - PRs authored by the user.
        - Issues assigned to the user.
        """
        user = await self.get_user()
        login = user.login

        query = """
        query GetUserTasks($login: String!) {
          user(login: $login) {
            pullRequests(first: 100, states: [OPEN], orderBy: {field: UPDATED_AT, direction: DESC}) {
              nodes {
                number
                title
                repository {
                  nameWithOwner
                }
                mergeable
                commits(last: 1) {
                  nodes {
                    commit {
                      statusCheckRollup {
                        state
                      }
                    }
                  }
                }
                reviews(first: 100, states: [CHANGES_REQUESTED, COMMENTED]) {
                  nodes {
                    state
                  }
                }
              }
            }
            issues(first: 100, states: [OPEN], filterBy: {assignee: $login}, orderBy: {field: UPDATED_AT, direction: DESC}) {
              nodes {
                number
                title
                repository {
                  nameWithOwner
                }
              }
            }
          }
        }
        """

        variables = {'login': login}

        try:
            response = await self.execute_graphql_query(query, variables)
            data = response['data']['user']
            tasks: list[SuggestedTask] = []

            for pr in data['pullRequests']['nodes']:
                repo_name = pr['repository']['nameWithOwner']
                task_type = TaskType.OPEN_PR

                if pr['mergeable'] == 'CONFLICTING':
                    task_type = TaskType.MERGE_CONFLICTS
                elif (
                    pr['commits']['nodes']
                    and pr['commits']['nodes'][0]['commit']['statusCheckRollup']
                    and pr['commits']['nodes'][0]['commit']['statusCheckRollup']['state']
                    == 'FAILURE'
                ):
                    task_type = TaskType.FAILING_CHECKS
                elif any(
                    review['state'] in ['CHANGES_REQUESTED', 'COMMENTED']
                    for review in pr['reviews']['nodes']
                ):
                    task_type = TaskType.UNRESOLVED_COMMENTS

                tasks.append(
                    SuggestedTask(
                        task_type=task_type,
                        repo=repo_name,
                        issue_number=pr['number'],
                        title=pr['title'],
                    )
                )

            for issue in data['issues']['nodes']:
                repo_name = issue['repository']['nameWithOwner']
                tasks.append(
                    SuggestedTask(
                        task_type=TaskType.OPEN_ISSUE,
                        repo=repo_name,
                        issue_number=issue['number'],
                        title=issue['title'],
                    )
                )

            return tasks
        except Exception:
            return []


github_service_cls = os.environ.get(
    'OPENHANDS_GITHUB_SERVICE_CLS',
    'openhands.integrations.github.github_service.GitHubService',
)
GithubServiceImpl = get_impl(GitHubService, github_service_cls)

'''
## openhands\integrations\gitlab\gitlab_service.py:-
'''
import os
from typing import Any

import httpx
from pydantic import SecretStr

from openhands.integrations.service_types import (
    AuthenticationError,
    GitService,
    Repository,
    UnknownException,
    User,
)
from openhands.utils.import_utils import get_impl


class GitLabService(GitService):
    BASE_URL = 'https://gitlab.com/api/v4'
    token: SecretStr = SecretStr('')
    refresh = False

    def __init__(
        self,
        user_id: str,
        external_auth_id: str | None = None,        
        external_auth_token: SecretStr | None = None,
        token: SecretStr | None = None,
        external_token_manager: bool = False,
    ):
        self.user_id = user_id
        self.external_token_manager = external_token_manager

        if token:
            self.token = token

    async def _get_gitlab_headers(self) -> dict:
        """
        Retrieve the GitLab Token to construct the headers
        """
        if self.user_id and not self.token:
            self.token = await self.get_latest_token()

        return {
            'Authorization': f'Bearer {self.token.get_secret_value()}',
        }

    def _has_token_expired(self, status_code: int) -> bool:
        return status_code == 401

    async def get_latest_token(self) -> SecretStr | None:
        return self.token

    async def _fetch_data(
        self, url: str, params: dict | None = None
    ) -> tuple[Any, dict]:
        try:
            async with httpx.AsyncClient() as client:
                gitlab_headers = await self._get_gitlab_headers()
                response = await client.get(url, headers=gitlab_headers, params=params)
                if self.refresh and self._has_token_expired(response.status_code):
                    await self.get_latest_token()
                    gitlab_headers = await self._get_gitlab_headers()
                    response = await client.get(
                        url, headers=gitlab_headers, params=params
                    )

                response.raise_for_status()
                headers = {}
                if 'Link' in response.headers:
                    headers['Link'] = response.headers['Link']

                return response.json(), headers

        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise AuthenticationError('Invalid GitLab token')
            raise UnknownException('Unknown error')

        except httpx.HTTPError:
            raise UnknownException('Unknown error')

    async def get_user(self) -> User:
        url = f'{self.BASE_URL}/user'
        response, _ = await self._fetch_data(url)

        return User(
            id=response.get('id'),
            username=response.get('username'),
            avatar_url=response.get('avatar_url'),
            name=response.get('name'),
            email=response.get('email'),
            company=response.get('organization'),
            login=response.get('username'),
        )

    async def search_repositories(
        self, query: str, per_page: int = 30, sort: str = 'updated', order: str = 'desc'
    ):
        url = f'{self.BASE_URL}/search'
        params = {
            'scope': 'projects',
            'search': query,
            'per_page': per_page,
            'order_by': sort,
            'sort': order,
        }
        response, headers = await self._fetch_data(url, params)
        return response, headers

    async def get_repositories(
        self, page: int, per_page: int, sort: str, installation_id: int | None
    ) -> list[Repository]:
        return []


gitlab_service_cls = os.environ.get(
    'OPENHANDS_GITLAB_SERVICE_CLS',
    'openhands.integrations.gitlab.gitlab_service.GitLabService',
)
GitLabServiceImpl = get_impl(GitLabService, gitlab_service_cls)
'''
## openhands\integrations\utils.py:-
'''
from pydantic import SecretStr

from openhands.integrations.github.github_service import GitHubService
from openhands.integrations.gitlab.gitlab_service import GitLabService
from openhands.integrations.provider import ProviderType


async def validate_provider_token(token: SecretStr) -> ProviderType | None:
    """
    Determine whether a token is for GitHub or GitLab by attempting to get user info
    from both services.

    Args:
        token: The token to check

    Returns:
        'github' if it's a GitHub token
        'gitlab' if it's a GitLab token
        None if the token is invalid for both services
    """
    # Try GitHub first
    try:
        github_service = GitHubService(token=token)
        await github_service.get_user()
        return ProviderType.GITHUB
    except Exception:
        pass

    # Try GitLab next
    try:
        gitlab_service = GitLabService(token=token)
        await gitlab_service.get_user()
        return ProviderType.GITLAB
    except Exception:
        pass

    return None
'''
## openhands\server\routes\github.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/routes/github.py
# Action: REPLACE
# Changes: [Changed type hints from GithubServiceImpl to GitService protocol]

from fastapi import APIRouter, Depends, status, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import SecretStr

# Import the implementation if needed by the dependency function logic (optional here)
# from openhands.integrations.github.github_service import GithubServiceImpl
# CHANGE: Import the protocol/interface instead for type hinting
from openhands.integrations.service_types import (
    AuthenticationError,
    Repository,
    SuggestedTask,
    UnknownException,
    GitService, # Import the GitService protocol
)
from openhands.integrations.provider import ProviderType # Keep ProviderType if used
# Updated auth imports
from openhands.server.auth import (
     get_token_for_provider, # Might not be needed if service init is simple
     require_user,
     require_github_token,
)
from openhands.core.logger import openhands_logger as logger
# Import the actual implementation class for instantiation inside the dependency
from openhands.integrations.github.github_service import GithubServiceImpl

# Dependency to get a configured GitHub service instance
async def get_github_service(
    # request: Request, # Inject request only if absolutely needed (e.g. for state)
    user_id: str = Depends(require_user), # Ensure user is authenticated
    github_token: SecretStr = Depends(require_github_token) # Ensure GitHub token exists
# CHANGE: Return type hint to the protocol
) -> GitService:
     """Dependency that provides an initialized GitService instance for GitHub."""
     try:
         # Instantiate the specific implementation class
         service = GithubServiceImpl(
             token=github_token,
             user_id=user_id # Pass Supabase ID if service needs it
         )
         # Return the instance which conforms to the GitService protocol
         return service
     except Exception as e:
          logger.error(f"Failed to initialize GithubServiceImpl for user {user_id}: {e}", exc_info=True)
          raise HTTPException(
              status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
              detail="Failed to initialize GitHub service."
          )

app = APIRouter(prefix='/api/github')

@app.get('/repositories', response_model=list[Repository])
async def get_github_repositories(
    page: int = 1,
    per_page: int = 10,
    sort: str = 'pushed',
    installation_id: int | None = None,
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Fetches repositories accessible by the authenticated user's GitHub token."""
    try:
        repos: list[Repository] = await client.get_repositories(
            page, per_page, sort, installation_id
        )
        return repos
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_repositories: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting repositories.")

@app.get('/installations', response_model=list[int])
async def get_github_installation_ids(
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Fetches GitHub App installation IDs accessible by the user."""
    # Ensure the implementation supports this method (check GitService protocol)
    if not hasattr(client, 'get_installation_ids'):
         logger.error("get_installation_ids method not found on the resolved GitService implementation.")
         raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Functionality not available.")
    try:
        installations_ids: list[int] = await client.get_installation_ids()
        return installations_ids
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_installation_ids: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_installation_ids: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_installation_ids: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting installations.")

@app.get('/search/repositories', response_model=list[Repository])
async def search_github_repositories(
    query: str,
    per_page: int = 5,
    sort: str = 'stars',
    order: str = 'desc',
    # CHANGE: Type hint to GitService
    client: GitService = Depends(get_github_service),
):
    """Searches public and private GitHub repositories accessible by the user."""
    if not query or not query.strip():
         raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Search query cannot be empty.")
    try:
        repos: list[Repository] = await client.search_repositories(
            query, per_page, sort, order
        )
        return repos
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in search_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in search_repositories: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in search_repositories: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred searching repositories.")

@app.get('/suggested-tasks', response_model=list[SuggestedTask])
async def get_suggested_tasks(
     # CHANGE: Type hint to GitService
     client: GitService = Depends(get_github_service),
):
    """Gets suggested tasks (Pull Requests, Issues) for the authenticated user."""
    # Ensure the implementation supports this method (check GitService protocol)
    if not hasattr(client, 'get_suggested_tasks'):
         logger.error("get_suggested_tasks method not found on the resolved GitService implementation.")
         raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Functionality not available.")
    try:
        tasks: list[SuggestedTask] = await client.get_suggested_tasks()
        return tasks
    except AuthenticationError as e:
         logger.warning(f"GitHub auth error in get_suggested_tasks: {e}")
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except UnknownException as e:
         logger.error(f"GitHub unknown error in get_suggested_tasks: {e}")
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except Exception as e:
         logger.error(f"Unexpected error in get_suggested_tasks: {e}", exc_info=True)
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="An unexpected error occurred getting suggested tasks.")
'''
## openhands\server\auth.py:-
'''
# FILE STATUS: PARTIAL
# Path: openhands/server/auth.py
# Action: UPDATE
# Changes: [Focus get_github_token on reading header]

from fastapi import Request, HTTPException, status, Header
from pydantic import SecretStr
from typing import Optional
from types import MappingProxyType

from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderType, ProviderToken
from openhands.core.logger import openhands_logger as logger

def get_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE:
    """Get provider tokens populated by middleware (from headers)."""
    # Middleware now populates this from X-Provider-Token headers
    tokens = getattr(request.state, 'provider_tokens', None)
    if tokens and not isinstance(tokens, MappingProxyType):
         logger.error(f"provider_tokens invalid type: {type(tokens)}")
         return MappingProxyType({})
    return tokens if tokens else MappingProxyType({})

def get_user_id(request: Request) -> str | None:
    """Get user ID from verified Supabase JWT."""
    user_id = getattr(request.state, 'user_id', None)
    return user_id

def get_token_for_provider(request: Request, provider: ProviderType) -> ProviderToken | None:
     """Gets a specific ProviderToken object populated by middleware."""
     provider_tokens = get_provider_tokens(request)
     return provider_tokens.get(provider)

def get_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr | None:
    """Get GitHub token primarily from X-GitHub-Token header."""
    # 1. Check header provided by frontend interceptor
    if x_github_token and x_github_token.strip():
        logger.debug("GitHub token found in X-GitHub-Token header.")
        return SecretStr(x_github_token)

    # 2. Fallback check in request state (if middleware somehow still put it there)
    # This is less likely with the current middleware logic but safe to keep.
    github_provider_token = get_token_for_provider(request, ProviderType.GITHUB)
    if github_provider_token and github_provider_token.token and github_provider_token.token.get_secret_value():
        logger.debug("GitHub token found in request.state.provider_tokens (fallback).")
        return github_provider_token.token

    logger.debug("GitHub token not found in X-GitHub-Token header or state.")
    return None

async def require_user(request: Request) -> str: # ... keep implementation ...
    user_id = get_user_id(request); # ...
    if not user_id: raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user_id
async def require_provider_tokens(request: Request) -> PROVIDER_TOKEN_TYPE: # ... keep implementation ...
    tokens = get_provider_tokens(request); # ...
    if not tokens: raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Provider token not available or account not linked.")
    return tokens
async def require_github_token(request: Request, x_github_token: Optional[str] = Header(None)) -> SecretStr: # ... keep implementation ...
    token = get_github_token(request, x_github_token); # ...
    if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitHub token not available or invalid.")
    return token
# async def require_gitlab_token(request: Request) -> SecretStr: # ... keep implementation ...
#     token = get_gitlab_token(request); # ...
#     if not token or not token.get_secret_value(): raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="GitLab token not available or invalid.")
#     return token
'''