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
 * Changes: [Attempt to extract provider_token from session object within onAuthStateChange]
 *          [Store provider_token in localStorage if found in session]
 *          [Simplify isLoading logic, ensure it's set to false after initial auth state determination]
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

  // Attempt to load provider token from localStorage on initial mount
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

    // Initialize loading to true only if it's not already false from a previous run or initial state
    // This handles potential fast re-renders, though the main effect should only run once.
    // setIsLoading(true); // isLoading is true by default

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

        // Try to get provider_token from the session object itself
        // This is where Supabase might place it after an OAuth login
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
          // If not in session, check localStorage (might have been set by AuthCallback if it ever succeeded, or from previous session)
          const storedToken = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
          if (storedToken) {
             // If current session is active but provider_token is not in session,
             // we might still want to use the one from localStorage if it's relevant
             // This depends on your app's logic for how long a provider token is valid/useful
             console.log("[AuthProvider] Provider token not in session, but found in localStorage. Using stored token.");
             setGithubProviderToken(storedToken);
          } else {
             console.warn("[AuthProvider] Provider token NOT found in session object or localStorage after SIGNED_IN/TOKEN_REFRESHED.");
             // If the session is active but we have no provider token, clear any stale one
             setGithubProviderToken(prevToken => {
                if (prevToken) {
                    console.log("[AuthProvider] Clearing stale GitHub provider token from state as it's not in new session.");
                    return null;
                }
                return prevToken;
             });
          }
        }
      } else { // No session or access token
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

      // Crucial: Set isLoading to false AFTER the first auth event is processed.
      if (isLoading) {
           console.log("[AuthProvider] Initial auth state processed by listener. Setting isLoading to false.");
           setIsLoading(false);
      }
    });
    
    // Check initial session state when AuthProvider mounts
    // The listener above will also handle this due to `INITIAL_SESSION` event,
    // but calling getSession ensures we try to load it actively.
    // However, Supabase docs suggest onAuthStateChange is sufficient.
    // Let's rely on onAuthStateChange firing with INITIAL_SESSION.
    // If issues persist, uncommenting getSession might be a fallback.
    /*
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
        if (!isMounted.current) return;
        console.log("[AuthProvider] Initial getSession() call result:", initialSession);
        // The onAuthStateChange listener should ideally handle setting the session
        // and isLoading state. If not, this is a fallback.
        if (!session && initialSession) { // If onAuthStateChange hasn't fired yet but we have a session
             // Manually trigger similar logic to onAuthStateChange if needed,
             // or trust onAuthStateChange to fire shortly.
        }
        if (isLoading && !initialSession) { // If no initial session from getSession and listener hasn't fired
            // console.log("[AuthProvider] getSession finished, no active session, listener will confirm. Setting loading false if still true.");
            // setIsLoading(false); // Risky, listener should be source of truth
        }
    });
    */

    return () => {
      isMounted.current = false;
      console.log("[AuthProvider] Cleanup: Unsubscribing auth listener.");
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [isLoading]); // isLoading dependency helps ensure it's set to false correctly

  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true); // Indicate loading during redirect phase

    const defaultScopes: Record<string, string> = {
        github: 'repo admin:repo_hook workflow read:user user:email',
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
  }, []); // setIsLoading is stable, window.location.origin is fine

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
        // State (user, session) should be cleared by onAuthStateChange listener
        // If error, listener might not clear, ensure isLoading is false
        setIsLoading(false);
        throw error;
      }
      console.log("[AuthProvider] Supabase signOut successful. Listener will update state.");
      // Rely on onAuthStateChange to set isLoading to false eventually.
    } catch (error) {
      console.error("[AuthProvider] Unexpected Sign-out Error:", error);
      setIsLoading(false); // Ensure loading stops on error
      throw error;
    }
  }, []); // setIsLoading, setGithubProviderToken are stable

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