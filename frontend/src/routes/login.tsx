/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/login.tsx
 * Action: UPDATE
 * Changes: [Added Google button first, commented GitLab button, commented terms/privacy]
 */
import React from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context'; // Use the updated context
import GoogleButton from '#/components/features/login/GoogleButton'; // Import Google button
import { GitHubButton } from '#/components/features/login/GitHubButton'; // GitHub button
// import { GitLabButton } from '#/components/features/login/GitLabButton'; // GitLab button - commented out
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner'; // Import spinner

// --- Placeholder Buttons (If needed, ensure they use useAuth().signIn) ---
const PlaceholderOAuthButton: React.FC<{provider: 'github' | 'gitlab' | 'google', label: string, icon?: React.ReactNode}> = ({ provider, label, icon }) => {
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

        {/* Auth Buttons - Google first, then GitHub */}
        <div className="mt-8 space-y-4">
           {/* Google button first */}
           <GoogleButton />

           {/* GitHub button second */}
           <GitHubButton />
           
           {/* GitLab button - commented out for now */}
           {/* <GitLabButton /> */}
           
           {/* Placeholder buttons if needed */}
           {/* <PlaceholderGitHubButton /> */}
           {/* <PlaceholderGitLabButton /> */}
        </div>
        
         {/* Terms - Commented out */}
         {/* <p className="mt-6 text-center text-xs text-gray-500">
             By continuing, you agree to our <a href="/terms" className="underline">Terms</a> & <a href="/privacy" className="underline">Privacy</a>.
         </p> */}
      </div>
    </div>
  );
}