# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.


# My Problem:-
Now I have a problem in the user token many times user get meesage that tell him there is a problem in his token and backend show a problem in middleware or when he try to get any request for user.


# Task:-
I want you to see where is the problem is it in the backend or frontend if there is any local storage needed to be fixed or anything not work for production because I run this in production.


# logs:-
## Part of Console logs:-
'''

'''

## part of my backend logs:-
'''

'''

# Task:-
I want you to review my agent_controller first to see if it handles this or not and then look at the new_agent_controller to see if it handle it or not and then give me the complete solution to solve this problem entirly.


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
## aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:-
'''

'''
## aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:-
'''

'''