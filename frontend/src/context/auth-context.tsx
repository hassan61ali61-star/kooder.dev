/* eslint-disable no-useless-catch */
/* eslint-disable no-lonely-if */
/* eslint-disable no-empty */
/* eslint-disable object-shorthand */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/function-component-definition */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable prettier/prettier */
/* FILE STATUS: UPDATE
 * Path: frontend/src/context/auth-context.tsx
 * Action: UPDATE
 * Changes: [Simplified useEffect for onAuthStateChange, ensuring isLoading is managed by the listener's first event]
 *          [Corrected useCallback dependencies for signOut]
 *          [Used functional state updates for githubProviderToken to avoid unnecessary dependencies]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient'; // Ensure this path is correct
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios'; // Ensure this path is correct

const GITHUB_TOKEN_STORAGE_KEY = 'github_provider_token_test'; // localStorage key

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
  const [isLoading, setIsLoading] = useState(true); // Start true, listener sets to false
  const isMounted = useRef(true);

  // Load GitHub token from localStorage on initial mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (storedToken) {
        // console.log("[AuthProvider] Loaded GitHub provider token from localStorage.");
        setGithubProviderToken(storedToken);
      }
    } catch (e) {
      // console.warn("[AuthProvider] Failed to access localStorage for GitHub token:", e);
    }
  }, []); // Run only once on mount

  useEffect(() => {
    isMounted.current = true;
    // setIsLoading(true) here would cause a flicker if already true.
    // Initial state of isLoading is true, so it's fine.

    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!isMounted.current) return;

      // console.log(`[AuthProvider] onAuthStateChange Event: ${event}`, currentSession);

      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.access_token) {
        setAuthTokenHeader(currentSession.access_token);
        // console.log("[AuthProvider] Axios token header SET from onAuthStateChange.");

        // Handle GitHub provider token based on session/event
        // (Typically on SIGNED_IN or if session is present and token might be needed)
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
          try {
            const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
            if (storedToken) {
              // console.log("[AuthProvider] Found GitHub provider token in localStorage after relevant event.");
              setGithubProviderToken(storedToken);
            } else {
              // If session active but no provider token, ensure it's cleared from state
              setGithubProviderToken(prevToken => {
                if (prevToken && !storedToken) {
                  // console.warn("[AuthProvider] Clearing stale GitHub provider token from state.");
                  return null;
                }
                return prevToken;
              });
            }
          } catch (e) {
            // console.warn("[AuthProvider] Failed to access localStorage for GitHub token:", e);
          }
        }
      } else { // No session or access token
        removeAuthTokenHeader();
        // console.log("[AuthProvider] Axios token header REMOVED from onAuthStateChange.");
        // Clear provider token state if session disappears
        setGithubProviderToken(prevToken => {
          if (prevToken) {
            // console.log("[AuthProvider] Session lost, clearing GitHub provider token from state and localStorage.");
            try {
              localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
            } catch (e) { /* console.warn("Failed to clear token from storage", e); */ }
            return null;
          }
          return prevToken;
        });
      }

      // This ensures isLoading becomes false once the *first* auth event is processed.
      // Subsequent events (like token refresh) won't set it back to true here.
      if (isLoading) { // Check against 'isLoading' captured in the closure
        // console.log("[AuthProvider] Initial auth state processed by listener. Setting isLoading to false.");
        setIsLoading(false);
      }
    });

    // Supabase client's onAuthStateChange should fire with the initial session state.
    // No need for an additional supabase.auth.getSession() call here as per Supabase docs.

    return () => {
      isMounted.current = false;
      // console.log("[AuthProvider] Cleanup: Unsubscribing auth listener.");
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []); // Empty dependency array: effect runs once on mount, cleans up on unmount.

  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    // console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true);

    const defaultScopes: Record<string, string> = {
      github: 'repo admin:repo_hook workflow read:user user:email',
      gitlab: 'api read_user read_api read_repository write_repository'
    };

    // IMPORTANT: Ensure this redirectURL is whitelisted in your Supabase project's auth settings.
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`;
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
        setIsLoading(false);
        throw error;
      }
      // Browser handles redirect; isLoading resolves via listener after redirect.
    } catch (err) {
      setIsLoading(false);
      // console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
      throw err;
    }
  }, [setIsLoading]); // setIsLoading is stable

  const signOut = useCallback(async (): Promise<void> => {
    // console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    setGithubProviderToken(null); // Clear state
    try {
      localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
      // console.log("[AuthProvider] Cleared GitHub provider token from localStorage.");
    } catch (e) {
      // console.warn("[AuthProvider] Failed to clear GitHub token from localStorage on signout:", e);
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      // State (user, session, isLoading) will be cleared/updated by the onAuthStateChange listener.
    } catch (error) {
      // console.error("[AuthProvider] Sign-out Error:", error);
      // If listener fails, isLoading might remain true. Consider a failsafe if problems persist.
      // For now, rely on listener.
      setIsLoading(false); // Fallback if listener is slow or fails after signout error
      throw error;
    }
  }, [setIsLoading, setGithubProviderToken]); // Stable setters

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