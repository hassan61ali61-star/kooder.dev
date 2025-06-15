Task:- I want to solve the authantication problem in my app, because after time like 30 minutes or hour(I'm not sure exactly but it show user as he isn't authatnicated and user has to reload to page to continue). I want to solve this problem. Now I'm running this app in production and users use it and I want to solve this problem to not casue any problems with user by getting a bad experience. And I want you to solve the localhost usage in the files because now we work in production.

Instructions:-

I just give you some files and you must if you need any files to inspect them to detect the source of the problem tell me.

Console logs:-
'''
[Axios Interceptor] Attaching X-GitHub-Token header.
hook.js:608 [Axios Response Interceptor Error] 401 /api/conversations/accd1c99636a415ea9a853c519f72cbf
overrideMethod @ hook.js:608Understand this error
hook.js:608 [Axios] Received 401 Unauthorized. Potential session expiry.
overrideMethod @ hook.js:608Understand this warning
2open-hands-axios-AipIzE55.js:13 [Axios Interceptor] Attaching X-GitHub-Token header.
hook.js:608 [Axios Response Interceptor Error] 401 /api/settings
overrideMethod @ hook.js:608Understand this error
hook.js:608 [Axios] Received 401 Unauthorized. Potential session expiry.
overrideMethod @ hook.js:608Understand this warning
auth-context-kQSXzEJu.js:1 [AuthProvider] onAuthStateChange Event: TOKEN_REFRESHED Object
open-hands-axios-AipIzE55.js:13 [Axios] Setting Authorization header.
auth-context-kQSXzEJu.js:1 [AuthProvider] Axios token header SET.
auth-context-kQSXzEJu.js:1 [AuthProvider] Provider token not in session, but found in localStorage. Using stored token.
hook.js:608 [Axios Response Interceptor Error] 401 /api/conversations/accd1c99636a415ea9a853c519f72cbf
'''

Backend logs


Some Frontend files:-

'''

frontend\src\lib\supabaseClient.ts:-

'''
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
'''

frontend\src\routes\auth-callback.tsx:-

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

frontend\src\context\auth-context.tsx:-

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

frontend\src\api\open-hands-axios.ts:-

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

frontend\src\api\open-hands.ts:-
'''
/* FILE STATUS: COMPLETE
 * Path: frontend/src/api/open-hands.ts
 * Action: UPDATE
 * Changes: [Removed old auth/user API methods, Imported SuggestedTask type]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask, // <-- Added this import
} from "./open-hands.types"; // Ensure types exist or are adjusted
import { openHands } from "./open-hands-axios";
// Ensure types match updated backend models (no tokens)
import { ApiSettings, PostApiSettings } from "#/types/settings";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // REMOVED OLD AUTH METHODS

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined, // Assuming branch selection happens later or differently
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200; // Or check response body if needed
  }

  // === Billing (Keep if needed) ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API (Keep, relies on backend using provider tokens) ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }

  // === GitLab API (Add similar methods if needed) ===
  // static async getGitLabRepositories(...) { ... }
  // static async searchGitLabRepositories(...) { ... }
}

export default OpenHands;

'''

frontend\src\context\ModalContext.tsx:-
'''
/* FILE STATUS: NEW
 * Path: frontend/src/context/ModalContext.tsx
 * Action: CREATE
 */

import React, { createContext, useContext, useState } from "react";

interface ModalContextType {
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const value = {
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
  };

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}

'''

frontend\src\context\ws-client-provider.tsx:-
'''
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable prefer-template */
/* eslint-disable object-shorthand */
/* eslint-disable consistent-return */
/* eslint-disable no-console */
// Path: frontend/src/context/ws-client-provider.tsx
import React from "react";
import { io, Socket } from "socket.io-client";
import EventLogger from "#/utils/event-logger";
import { handleAssistantMessage } from "#/services/actions";
import { showChatError } from "#/utils/error-handler";
import { useRate } from "#/hooks/use-rate";
import { OpenHandsParsedEvent } from "#/types/core";
import {
  AssistantMessageAction,
  UserMessageAction,
} from "#/types/core/actions";

// Type guards for event handling
const isOpenHandsEvent = (event: unknown): event is OpenHandsParsedEvent =>
  typeof event === "object" &&
  event !== null &&
  "id" in event &&
  "source" in event &&
  "message" in event &&
  "timestamp" in event;

const isUserMessage = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "user" &&
  event.type === "message";

const isAssistantMessage = (
  event: OpenHandsParsedEvent,
): event is AssistantMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "agent" &&
  event.type === "message";

const isMessageAction = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction | AssistantMessageAction =>
  isUserMessage(event) || isAssistantMessage(event);

export enum WsClientProviderStatus {
  CONNECTING,
  CONNECTED,
  DISCONNECTED,
}

interface UseWsClient {
  status: WsClientProviderStatus;
  isLoadingMessages: boolean;
  events: Record<string, unknown>[];
  send: (event: Record<string, unknown>) => void;
}

const WsClientContext = React.createContext<UseWsClient>({
  status: WsClientProviderStatus.DISCONNECTED,
  isLoadingMessages: true,
  events: [],
  send: () => {
    throw new Error("not connected");
  },
});

interface ErrorArg {
  message?: string;
  data?: ErrorArgData | unknown;
}

interface ErrorArgData {
  msg_id: string;
}

export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === "object";
  const isString = (val: unknown): val is string => typeof val === "string";
  if (isObject(data) && "message" in data && isString(data.message)) {
    if (data.message === "websocket error" || data.message === "timeout") {
      return;
    }
    let msgId: string | undefined;
    let metadata: Record<string, unknown> = {};

    if ("data" in data && isObject(data.data)) {
      if ("msg_id" in data.data && isString(data.data.msg_id)) {
        msgId = data.data.msg_id;
      }
      metadata = data.data as Record<string, unknown>;
    }

    showChatError({
      message: data.message,
      source: "websocket",
      metadata,
      msgId,
    });
  }
}

interface WsClientProviderProps {
  conversationId: string;
  userId?: string; // Add userId prop
}

export function WsClientProvider({
  conversationId,
  userId,
  children,
}: React.PropsWithChildren<WsClientProviderProps>) {
  const sioRef = React.useRef<Socket | null>(null);
  const [status, setStatus] = React.useState(
    WsClientProviderStatus.DISCONNECTED,
  );
  const [events, setEvents] = React.useState<Record<string, unknown>[]>([]);
  const lastEventRef = React.useRef<Record<string, unknown> | null>(null);
  const messageRateHandler = useRate({ threshold: 250 });

  function send(event: Record<string, unknown>) {
    if (!sioRef.current) {
      EventLogger.error("WebSocket is not connected.");
      return;
    }
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.info("WebSocket connected successfully.");
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      lastEventRef.current = event;
    }

    handleAssistantMessage(event);
  }

  function handleDisconnect(reason: string) {
    console.warn(`WebSocket disconnected. Reason: ${reason}`);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) {
      return;
    }
    if (lastEventRef.current?.id) {
      sio.io.opts.query = sio.io.opts.query || {};
      sio.io.opts.query.latest_event_id = lastEventRef.current.id;
    }
  }

  function handleError(error: unknown) {
    console.error("WebSocket connection error:", error);
    console.error(
      "WS: Connection URL:",
      window.location.protocol + "//" + window.location.host,
    );
    console.error("WS: Origin:", window.location.origin);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    updateStatusWhenErrorMessagePresent(error);
  }

  // Reset last event when conversation changes
  React.useEffect(() => {
    lastEventRef.current = null;
  }, [conversationId]);

  // WebSocket connection effect
  React.useEffect(() => {
    if (!conversationId) {
      console.warn("WS: No conversation ID provided, cannot connect.");
      return;
    }

    // Check if userId is available - if not, log a warning
    if (!userId) {
      console.warn("WS: No user ID provided, connection may fail.");
    } else {
      console.info(
        `WS: Setting up WebSocket connection for user ${userId} and conversation ${conversationId}`,
      );
    }

    setStatus(WsClientProviderStatus.CONNECTING);

    const lastEvent = lastEventRef.current;
    const query: Record<string, any> = {
      latest_event_id: lastEvent?.id ?? -1,
      conversation_id: conversationId,
    };

    // Add user_id to query parameters if available
    if (userId) {
      query.user_id = userId;
    }

    const baseUrl = window.location.protocol + "//" + window.location.host;
    console.info(`WS: Connecting to ${baseUrl} with query:`, query);

    // Disconnect previous socket if exists
    if (sioRef.current) {
      console.info("WS: Disconnecting previous socket instance.");
      sioRef.current.disconnect();
    }

    // Create new Socket.IO instance
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      path: "/socket.io",
      query: query,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    // Attach event listeners
    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    newSio.on("disconnect", handleDisconnect);

    sioRef.current = newSio;

    return () => {
      // Clean up on unmount or when dependencies change
      if (newSio) {
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        newSio.off("disconnect", handleDisconnect);

        newSio.disconnect();
      }
      sioRef.current = null;
    };
  }, [conversationId, userId]); // Add userId to dependency array

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events],
  );

  return (
    <WsClientContext.Provider value={value}>
      {children}
    </WsClientContext.Provider>
  );
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  return context;
}

'''

Some Backend files:-

'''

openhands\server\app.py:-

'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include]
#  */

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
from openhands.server.routes.billing import app as billing_api_router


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
app.include_router(billing_api_router)

'''

openhands\server\listen.py:-

'''

# FILE STATUS: COMPLETE
# Path: openhands/server/listen.py
# Action: REPLACE
# Changes: [Updated Socket.IO initialization and import order]

import socketio # type: ignore

from openhands.server.app import app as base_app
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    SupabaseAuthMiddleware,
    InMemoryRateLimiter,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles
from openhands.core.logger import openhands_logger as logger

# Import Socket.IO server instance from shared module
# This is critical - we now use the pre-initialized sio from shared.py 
# instead of creating a new one here
from openhands.server.shared import sio

# Add debug ping handler
@sio.event
async def debug_ping(sid, data):
    """Simple ping handler to test Socket.IO connection."""
    # logger.info(f"Received ping from {sid}")
    return {"status": "ok", "message": "pong", "sid": sid}

# Mount static files
try:
    base_app.mount(
        '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
    )
    # logger.info("Mounted static files from './frontend/build'")
except Exception as e:
    logger.error(f"Error mounting static files: {e}")

# Add middleware
base_app.add_middleware(CacheControlMiddleware)
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(requests=50, seconds=5, sleep_seconds=0),
)
base_app.add_middleware(SupabaseAuthMiddleware)
base_app.add_middleware(AttachConversationMiddleware)

# Import socket event handlers AFTER all setup is complete
from openhands.server import listen_socket  # noqa

# Create the ASGI application with Socket.IO
app = socketio.ASGIApp(
    sio, 
    other_asgi_app=base_app,
    socketio_path='/socket.io'
)

# logger.info("ASGI application created with Socket.IO server mounted at /socket.io path")
'''

openhands\server\middleware.py:-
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
#  CORS middleware
# ---------------------------------------------------------------------------
class LocalhostCORSMiddleware(CORSMiddleware):
    """Allows localhost/127.0.0.1 origins."""

    def __init__(self, app: ASGIApp, **kwargs) -> None:
        origins = kwargs.pop("allow_origins", [])
        super().__init__(app, allow_origins=origins, **kwargs)
        self._allow_origins = origins

    def is_allowed_origin(self, origin: str) -> bool:
        if origin:
            try:
                parsed = urlparse(origin)
                hostname = parsed.hostname or ""
                if hostname in ["localhost", "127.0.0.1"]:
                    # logger.debug(f"LocalhostCORSMiddleware: Allowing localhost origin: {origin}")
                    return True
            except ValueError:
                # logger.debug(f"LocalhostCORSMiddleware: Ignoring invalid origin format: {origin}")
                pass
        return super().is_allowed_origin(origin)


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
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]


# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        # logger.debug(f"{log_prefix} AttachConversationMiddleware: Processing request")

        # ---------- decide if we should attach ----------
        if not self._should_attach(request):
            # logger.debug(f"{log_prefix} AttachConversationMiddleware: Attachment not required. Skipping.")
            return await call_next(request)

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: Changed flow to always continue to call_next, regardless of attachment success
        # logger.debug(f"{log_prefix} AttachConversationMiddleware: Will attempt attachment for SID={sid}")

        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if not attachment_success:
                logger.warning(f"{log_prefix} AttachConversationMiddleware: Attach failed or conversation missing.")
                # IMPORTANT: Do NOT return 404 here - allow downstream handlers to run
                # This enables container creation/initialization to happen
            else:
                logger.debug(f"{log_prefix} AttachConversationMiddleware: Successfully attached conversation.")
            
            # ALWAYS call next handler - even if attachment failed
            # This allows runtime handlers to potentially create missing containers
            response = await call_next(request)

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # detach if attached
            if getattr(request.state, "conversation", None):
                # logger.debug(f"{log_prefix} AttachConversationMiddleware: Detaching conversation post‑response.")
                await self._detach_session(request)

        # logger.debug(
        #     f"{log_prefix} AttachConversationMiddleware: Finished. Response status: "
        #     f"{response.status_code if response else 'N/A'}"
        # )
        return response

    # --------------------------- helpers --------------------------- #
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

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

        # Try to get user_id from different sources, with fallbacks
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
            # logger.debug(f"{log_prefix} _should_attach: Got user_id={user_id} from request.state")
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
            # logger.debug(f"{log_prefix} _should_attach: Got user_id={user_id} from query parameters")
        
        # 3. For WebSocket connections or other special cases, log what we have
        else:
            logger.debug(f"{log_prefix} _should_attach: No user_id available from standard sources")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        # logger.debug(
        #     f"{log_prefix} _should_attach: Will attach SID={conversation_id}, UserID={user_id}"
        # )
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id (with better fallback handling)."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Try to get user_id from multiple possible sources
        # 1. Check attach_user_id first (set by _should_attach)
        # 2. Fall back to user_id (set by SupabaseAuthMiddleware)
        # 3. Try to extract from headers if available
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If we still don't have a user_id, check Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                # Try to get user from Supabase directly
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    # Try to get Supabase client
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            # Store it for future use
                            request.state.user_id = user_id
                            # logger.debug(
                            #     f"{log_prefix} Extracted user_id={user_id} from Authorization header"
                            # )
            except Exception as e:
                logger.warning(
                    f"{log_prefix} Failed to extract user_id from token: {e}"
                )

        # logger.debug(
        #     f"{log_prefix} AttachConversationMiddleware._attach_conversation: Using UserID={user_id}"
        # )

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
            # logger.debug(f"{log_prefix} Successfully attached conversation to request state.")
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