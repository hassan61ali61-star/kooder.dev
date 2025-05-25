Task:- I want to solve the authantication problem in my app, because after time like 30 minutes or hour(I'm not sure exactly but it show user as he isn't authatnicated and user has to reload to page to continue). I want to solve this problem. Now I'm running this app in production and users use it and I want to solve this problem to not casue any problems with user by getting a bad experience. And I want you to solve the localhost usage in the files because now we work in production.
# Instructions:-
I just give you some files and you must if you need any files to inspect them to detect the source of the problem tell me.
# Some Frontend files:-
'''
## frontend\src\lib\supabaseClient.ts:-
'''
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

'''
## frontend\src\routes\auth-callback.tsx:-
'''
/* eslint-disable react/function-component-definition */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
/* eslint-disable react/self-closing-comp */
/* FILE STATUS: NEW
 * Path: frontend/src/routes/auth-callback.tsx
 * Action: CREATE
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '#/components/shared/loading-spinner'; // Adjust path if needed
import { supabase } from '#/lib/supabaseClient'; // Adjust path if needed

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test';

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation(); // Use location to get hash
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('Processing authentication...');
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 5; // Retry a few times in case hash isn't immediately available

  useEffect(() => {
    const processAuth = () => {
      setMessage(`Processing attempt ${retryCount + 1}...`);
      console.log(`[AuthCallback] Attempt ${retryCount + 1} - Hash: ${location.hash}`);

      // Check for explicit error parameters from Supabase redirect
      const searchParams = new URLSearchParams(location.search);
      const errorParam = searchParams.get('error');
      const errorDescParam = searchParams.get('error_description');

      if (errorParam) {
          console.error(`[AuthCallback] Error from Supabase redirect: ${errorParam} - ${errorDescParam}`);
          setError(`Authentication failed: ${errorDescParam || errorParam}`);
          setMessage("Authentication failed.");
          // Redirect to login after showing error briefly
          setTimeout(() => navigate('/login?error=callback_failed'), 3000);
          return;
      }


      // Parse the hash fragment
      const hashParams = new URLSearchParams(location.hash.substring(1)); // Remove '#'
      const providerToken = hashParams.get('provider_token');
      const accessToken = hashParams.get('access_token'); // Supabase session token
      const refreshToken = hashParams.get('refresh_token');
      const errorHash = hashParams.get('error');
      const errorDescHash = hashParams.get('error_description');

      console.log(`[AuthCallback] Parsed Hash - provider_token: ${providerToken ? 'FOUND' : 'MISSING'}`);
      console.log(`[AuthCallback] Parsed Hash - access_token: ${accessToken ? 'FOUND' : 'MISSING'}`);
      console.log(`[AuthCallback] Parsed Hash - refresh_token: ${refreshToken ? 'FOUND' : 'MISSING'}`);

       if (errorHash) {
           console.error(`[AuthCallback] Error in hash: ${errorHash} - ${errorDescHash}`);
           setError(`Authentication failed: ${errorDescHash || errorHash}`);
           setMessage("Authentication failed.");
           setTimeout(() => navigate('/login?error=callback_failed'), 3000);
           return;
       }

      // We primarily need the provider_token for this test.
      // The access/refresh tokens are handled by the Supabase SDK's onAuthStateChange listener.
      if (providerToken) {
        console.log('[AuthCallback] GitHub Provider Token FOUND in hash:', providerToken);
        setMessage('Provider token found! Storing...');
        try {
          // Store the token in localStorage (FOR TEST ONLY)
          localStorage.setItem(GITHUB_TOKEN_STORAGE_KEY, providerToken);
          console.log('[AuthCallback] GitHub provider token stored in localStorage.');

          // Also print to backend logs via a simple API call (optional test)
          // fetch('/api/debug/log-token', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token: providerToken}) });

          setMessage('Authentication successful! Redirecting...');

          // Redirect to the intended page or home
          const redirectPath = sessionStorage.getItem('authRedirectPath') || '/';
          sessionStorage.removeItem('authRedirectPath'); // Clean up
          console.log(`[AuthCallback] Redirecting to: ${redirectPath}`);
          // Use replace to avoid callback being in history
          navigate(redirectPath, { replace: true });

        } catch (e) {
          console.error("[AuthCallback] Failed to store provider token:", e);
          setError('Failed to store authentication details. Please try logging in again.');
          setMessage("Storage error.");
           setTimeout(() => navigate('/login?error=storage_failed'), 3000);
        }
      } else if (accessToken) {
           // If no provider token, but we have Supabase tokens, maybe it wasn't GitHub/GitLab?
           // Or maybe the provider token isn't always included?
           // The onAuthStateChange listener should handle session establishment anyway.
           console.warn("[AuthCallback] Access token found, but NO provider token in hash. Session should establish via listener.");
           setMessage("Processing session... Redirecting soon.");
            const redirectPath = sessionStorage.getItem('authRedirectPath') || '/';
            sessionStorage.removeItem('authRedirectPath');
            console.log(`[AuthCallback] Redirecting (no provider token found) to: ${redirectPath}`);
           // Give listener time to fire before redirecting
           setTimeout(() => navigate(redirectPath, { replace: true }), 500);
      }
      else if (retryCount < maxRetries) {
           // Hash might not be available immediately, retry after a short delay
           console.warn(`[AuthCallback] No tokens found in hash on attempt ${retryCount + 1}. Retrying...`);
           setMessage(`Processing... (Attempt ${retryCount + 2})`);
           setTimeout(() => setRetryCount(retryCount + 1), 300); // Retry after 300ms
      }
      else {
         // If no tokens found after retries
         console.error('[AuthCallback] No provider token or access token found in hash after retries.');
         setError('Authentication failed: Necessary details not found after redirect.');
         setMessage("Authentication timed out or failed.");
          setTimeout(() => navigate('/login?error=callback_timeout'), 3000);
      }
    };

    processAuth();

  }, [navigate, location.hash, retryCount]); // Re-run if hash changes or retryCount increments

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
## frontend\src\context\auth-context.tsx:-
'''
/* eslint-disable no-useless-catch */
/* eslint-disable no-lonely-if */
/* eslint-disable no-empty */
/* eslint-disable object-shorthand */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/function-component-definition */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/context/auth-context.tsx
 * Action: REPLACE
 * Changes: [Implement client-side signIn, add githubProviderToken state, load/clear from localStorage]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient'; // Ensure this path is correct
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios'; // Ensure this path is correct

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test'; // localStorage key

interface AuthContextType {
  user: User | null;
  session: Session | null;
  githubProviderToken: string | null; // Add state for the provider token
  isLoading: boolean;
  // Use supabase-js signInWithOAuth directly
  signIn: (provider: Provider, options?: { redirectTo?: string; scopes?: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [githubProviderToken, setGithubProviderToken] = useState<string | null>(null); // State for token
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useRef(true);

  // --- Load GitHub token from localStorage on initial mount ---
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (storedToken) {
        // console.log("[AuthProvider] Loaded GitHub provider token from localStorage.");
        setGithubProviderToken(storedToken);
      } else {
        // console.log("[AuthProvider] No GitHub provider token found in localStorage.");
      }
    } catch (e) {
      // console.warn("[AuthProvider] Failed to access localStorage for GitHub token:", e);
    }
  }, []); // Run only once on mount

  useEffect(() => {
    isMounted.current = true;
    // console.log("[AuthProvider] Mounting & Initializing session check.");
    setIsLoading(true); // Ensure loading is true at start of effect

    // Check session first
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!isMounted.current) return;
        if (error) // console.error("[AuthProvider] Initial getSession Error:", error.message);

        // console.log("[AuthProvider] Initial getSession:", data.session ? "Session found." : "No session.");
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.access_token) {
          setAuthTokenHeader(data.session.access_token);
        } else {
          removeAuthTokenHeader();
        }
      })
      .finally(() => {
         // Set loading false after getSession completes, before listener runs
         if (isMounted.current) {
             // console.log("[AuthProvider] Initial getSession finished. Setting loading false.");
             setIsLoading(false);
         }
      });

    // Listener handles subsequent changes AND initial session from hash redirect
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted.current) return;
      // console.log("[AuthProvider] onAuthStateChange Event:", event);

      // Update session and user state
      setSession(session);
      setUser(session?.user ?? null);

      // Update Axios header
      if (session?.access_token) {
        setAuthTokenHeader(session.access_token);
        // console.log("[AuthProvider] Axios token header SET from onAuthStateChange.");
         // *** Check for provider token ONLY on SIGNED_IN ***
         // This assumes the callback component has ALREADY stored it
         if (event === 'SIGNED_IN') {
             // console.log("[AuthProvider] SIGNED_IN event: Checking localStorage for provider token.");
             try {
                 const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
                 if (storedToken) {
                     // console.log("[AuthProvider] Found provider token in localStorage after SIGNED_IN.");
                     setGithubProviderToken(storedToken);
                 } else {
                      // This might happen if the callback failed or user logs in via email etc.
                      // console.warn("[AuthProvider] SIGNED_IN but no provider token found in localStorage. Clearing state.");
                      // Ensure token state is cleared if user signs in via non-OAuth method
                      if(githubProviderToken) setGithubProviderToken(null);
                 }
             } catch (e) {
                 // console.warn("[AuthProvider] Failed to access localStorage post-SIGNED_IN:", e);
             }
         }
      } else {
        removeAuthTokenHeader();
        // console.log("[AuthProvider] Axios token header REMOVED from onAuthStateChange.");
        // Clear provider token state if session disappears
        if (githubProviderToken) {
            // console.log("[AuthProvider] Session lost, clearing provider token state.");
            setGithubProviderToken(null);
             try { // Also clear from storage on session loss
                  localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
                  // console.log("[AuthProvider] Cleared provider token from localStorage.");
             } catch(e) { 
              // console.warn("Failed to clear token from storage", e); 
              }
        }
      }

      // If initial loading was ongoing, listener marks it complete
      if (isLoading) {
           // console.log("[AuthProvider] First onAuthStateChange event received. Setting loading false.");
           setIsLoading(false);
      }
    });

    return () => {
      isMounted.current = false;
      // console.log("[AuthProvider] Cleanup: Unsubscribing listener.");
      authListener.subscription.unsubscribe();
    };
  }, []); // Remove isLoading dependency

  // --- Client-Side signIn ---
  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    // console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true); // Indicate loading during redirect phase

    // Define default scopes
    const defaultScopes: Record<string, string> = {
        github: 'repo admin:repo_hook workflow read:user user:email',
        gitlab: 'api read_user read_api read_repository write_repository'
    };

    // Determine the redirect URL (must match Supabase dashboard settings)
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`; // Default callback path
    // console.log(`[AuthProvider] Using redirect URL: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          scopes: options?.scopes || defaultScopes[provider as keyof typeof defaultScopes] || '',
        },
      });
      if (error) {
        // console.error(`[AuthProvider] Supabase signInWithOAuth error for ${provider}:`, error);
        setIsLoading(false); // Stop loading on immediate error
        throw error;
      }
      // Redirect is handled by Supabase/browser, loading state will resolve via listener
      // console.log(`[AuthProvider] signInWithOAuth initiated for ${provider}. Waiting for redirect...`);
      // No explicit return needed for Promise<void>
    } catch(err) {
        setIsLoading(false); // Ensure loading stops on unexpected error
        // console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
        throw err; // Re-throw
    }
  }, []); // No dependencies needed if using window.location.origin

  // --- signOut ---
  const signOut = useCallback(async (): Promise<void> => {
    // console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    // Clear stored provider token immediately on sign out attempt
    setGithubProviderToken(null);
    try {
      localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
      // console.log("[AuthProvider] Cleared GitHub provider token from localStorage.");
    } catch (e) {
      // console.warn("[AuthProvider] Failed to clear GitHub token from localStorage on signout:", e);
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      // console.log("[AuthProvider] signOut successful via Supabase.");
      // State (user, session) cleared by listener
    } catch (error) {
      // console.error("[AuthProvider] Sign-out Error:", error);
      // Don't reset loading here, listener will handle state change
      throw error; // Re-throw error
    } finally {
        // Although listener handles state, ensure loading becomes false if listener doesn't fire
        // Use a small delay to allow listener precedence
        setTimeout(() => {
            if (isMounted.current && isLoading) {
                // console.log("[AuthProvider] Forcing loading=false after signOut timeout.");
                setIsLoading(false);
            }
        }, 500);
    }
  }, [isLoading, githubProviderToken]); // Include isLoading and githubProviderToken

  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    githubProviderToken, // Expose the token
    isLoading,
    signIn,
    signOut
  }), [user, session, githubProviderToken, isLoading, signIn, signOut]); // Add token to dependencies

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
## frontend\src\api\open-hands-axios.ts:-
'''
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
'''
'''

# Some Backend files:-
'''
## openhands\server\app.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/app.py
# Action: REPLACE
# Changes: [Import and include the correct auth router from routes/auth.py]

import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router


from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan

# Lifespan manager (no changes needed here assuming conversation_manager is correct)
@asynccontextmanager
async def _lifespan(app: FastAPI):
    # Use getattr to safely access __aenter__ if conversation_manager exists
    cm = getattr(shared, 'conversation_manager', None)
    if cm and hasattr(cm, '__aenter__'):
         async with cm: # Use async with if available
             yield
    else:
        yield # Proceed without manager context if not applicable

# Create FastAPI app instance
app = FastAPI(
    title='OpenHands',
    description='OpenHands: Code Less, Make More',
    version=__version__,
    lifespan=_lifespan,
)

# Health check endpoint
@app.get('/health')
async def health():
    return {'status': 'OK'} # Return JSON for health checks usually

# Include all the necessary routers
app.include_router(public_api_router)
app.include_router(files_api_router)
app.include_router(security_api_router)
app.include_router(feedback_api_router)
app.include_router(conversation_api_router)
app.include_router(manage_conversation_api_router)
app.include_router(settings_router)
app.include_router(github_api_router)
app.include_router(trajectory_router)


'''
## openhands\server\listen.py:-
'''


'''
'''