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