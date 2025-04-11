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