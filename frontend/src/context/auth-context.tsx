/* FILE STATUS: COMPLETE
 * Path: frontend/src/context/auth-context.tsx
 * Action: REPLACE
 */
import React, { createContext, useContext, useEffect, useState, useMemo, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Session, User, Provider } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean; // Added loading state
  signIn: (provider: Provider) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start loading

  useEffect(() => {
    setIsLoading(true); // Set loading true when effect runs

    // Fetch current session on mount
    const fetchSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error("Error fetching session:", error);
          setSession(null);
          setUser(null);
          return;
        }
        setSession(data.session);
        setUser(data.session?.user ?? null);
      } catch (fetchError) {
         console.error("Exception fetching session:", fetchError);
         setSession(null);
         setUser(null);
      } finally {
        setIsLoading(false); // Set loading false after fetch attempt
      }
    };

    fetchSession();

    // Listen to auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false); // Update loading state on auth change
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (provider: Provider) => {
    setIsLoading(true); // Set loading before sign-in attempt
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Ensure this redirect URL is configured in your Supabase dashboard
          // for both GitHub and GitLab providers.
          redirectTo: `${window.location.origin}/`,
          // Request specific scopes if needed, e.g., for repo access
          // scopes: provider === 'github' ? 'repo user' : 'read_user read_api',
        },
      });
      if (error) {
        console.error("Sign-in error:", error);
        setIsLoading(false); // Reset loading on error
        throw error;
      }
      // Supabase handles the redirect, loading state will be updated by onAuthStateChange
    } catch(e) {
       console.error("Sign-in exception:", e);
       setIsLoading(false); // Reset loading on exception
       throw e;
    }
  };

  const signOut = async () => {
    setIsLoading(true); // Set loading before sign-out attempt
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Sign-out error:", error);
        throw error;
      }
      // State updates (user, session) handled by onAuthStateChange
    } catch(e) {
      console.error("Sign-out exception:", e);
      throw e;
    } finally {
      // Explicitly set user/session to null immediately for faster UI update
      // although onAuthStateChange will also trigger.
      setUser(null);
      setSession(null);
      setIsLoading(false); // Reset loading after sign-out attempt
    }
  };

  // Memoize the context value
  const value = useMemo(() => ({ user, session, isLoading, signIn, signOut }), [user, session, isLoading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};