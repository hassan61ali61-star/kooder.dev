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