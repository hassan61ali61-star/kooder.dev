/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/login.tsx
 * Action: COMPLETE FILE
 * Changes: Complete login page with OAuth buttons
 */
import React from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context';
import GoogleButton from '#/components/features/login/GoogleButton';
import { GitHubButton } from '#/components/features/login/GitHubButton';
// import { GitLabButton } from '#/components/features/login/GitLabButton'; // GitLab button - commented out
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner';

// --- Placeholder Buttons (If needed, ensure they use useAuth().signIn) ---
const PlaceholderOAuthButton: React.FC<{
  provider: 'github' | 'gitlab' | 'google',
  label: string,
  icon?: React.ReactNode
}> = ({ provider, label, icon }) => {
  const { signIn, isLoading } = useAuth();
  const [error, setError] = React.useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = React.useState(false);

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
      setIsSigningIn(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAuth}
        disabled={isLoading || isSigningIn}
        className="w-full flex items-center justify-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-white bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {icon && <span className="mr-2">{icon}</span>}
        {(isLoading || isSigningIn) ? 'Redirecting...' : label}
      </button>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </>
  );
};

// Specific placeholder buttons if needed
const PlaceholderGitHubButton = () => (
  <PlaceholderOAuthButton 
    provider="github" 
    label="Continue with GitHub"
    icon={
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
      </svg>
    }
  />
);

const PlaceholderGitLabButton = () => (
  <PlaceholderOAuthButton 
    provider="gitlab" 
    label="Continue with GitLab"
    icon={
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    }
  />
);

export default function Login() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const callbackError = searchParams.get('error');
  const callbackErrorDesc = searchParams.get('error_description');

  // If user is logged in (or auth is still loading), redirect away from login
  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <LoadingSpinner size="large" />
      </div>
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
        {/* Logo and Title */}
        <div className="text-center">
          <div className="mx-auto w-32">
            <KooderLogo width={128} height={88} />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">Sign in</h2>
          <p className="mt-2 text-sm text-gray-400">Connect your account</p>
        </div>

        {/* Display callback errors */}
        {callbackError && (
          <div className="my-4 p-3 bg-red-900/30 border border-red-700 rounded-md text-center">
            <p className="text-sm font-medium text-red-400">Login Failed</p>
            <p className="text-xs text-red-500 mt-1">
              {callbackErrorDesc || callbackError}
            </p>
          </div>
        )}

        {/* Auth Buttons - Google first, then GitHub */}
        <div className="mt-8 space-y-4">
          {/* Google button first */}
          <GoogleButton />

          {/* GitHub button second */}
          <GitHubButton />

          {/* GitLab button - commented out for now */}
          {/* <GitLabButton /> */}

          {/* Placeholder buttons if the actual components are missing */}
          {/* <PlaceholderGitHubButton /> */}
          {/* <PlaceholderGitLabButton /> */}
        </div>

        {/* Terms - Commented out */}
        {/* <p className="mt-6 text-center text-xs text-gray-500">
          By continuing, you agree to our{' '}
          <a href="/terms" className="underline">Terms</a> &{' '}
          <a href="/privacy" className="underline">Privacy</a>.
        </p> */}
      </div>
    </div>
  );
}