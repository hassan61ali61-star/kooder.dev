/* eslint-disable react/function-component-definition */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
/* FILE STATUS: NEW
 * Path: frontend/src/routes/login.tsx
 * Action: CREATE
 */
// import React from "react";
// import { useLocation, Navigate } from "react-router-dom"; // Use react-router-dom
// import { useAuth } from "#/context/auth-context";
// import { GitHubButton } from "#/components/features/login/GitHubButton"; // Assuming this exists and is adapted
// import { GitLabButton } from "#/components/features/login/GitLabButton"; // Assuming this exists and is adapted
// import KooderLogo from "#/assets/branding/kooder.svg?react"; // Adjust path if needed


// export default function Login() {
//   const { user, isLoading: isAuthLoading } = useAuth();
//   const location = useLocation();

//   // If user is already logged in, redirect them from the login page
//   // Redirect to the home page or intended page from state
//   if (user) {
//     // Check location state for a 'from' property to redirect back after login
//     const from = location.state?.from?.pathname || "/";
//     return <Navigate to={from} replace />;
//   }

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8">
//       <div className="w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm animate-fade-in shadow-2xl border border-neutral-700">
//         <div className="text-center">
//           <div className="mx-auto w-32 transition-transform hover:scale-105">
//             <KooderLogo width={128} height={88} /> {/* Adjust size */}
//           </div>
//           <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
//             Sign in to All Hands
//           </h2>
//           <p className="mt-2 text-sm text-gray-400">
//             Connect your GitHub or GitLab account to continue.
//           </p>
//         </div>

//         {isAuthLoading && (
//           <div className="text-center text-gray-400">Loading...</div>
//         )}

//         {!isAuthLoading && (
//           <div className="mt-8 space-y-4">

//             <GitHubButton />
//             <GitLabButton />

//             {/* Optional: Add terms of service link */}
//             <p className="mt-6 text-center text-xs text-gray-500">
//               By continuing, you agree to our{" "}
//               <a
//                 href="/terms"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="underline hover:text-gray-400"
//               >
//                 Terms of Service
//               </a>{" "}
//               and{" "}
//               <a
//                 href="/privacy"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="underline hover:text-gray-400"
//               >
//                 Privacy Policy
//               </a>
//               .
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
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