// frontend/src/routes/auth/callback.tsx

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '#/lib/supabaseClient';

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthCallback = async () => {
      // Get the code from the URL
      const hash = window.location.hash;
      const query = window.location.search;
      
      try {
        // Process the authentication response from Supabase
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error in auth callback:', error);
          // Redirect to login with error
          navigate('/login?error=auth_error');
          return;
        }
        
        if (data?.session) {
          // Successfully authenticated
          console.log('Authentication successful');
          navigate('/');
        } else {
          // No session, handle according to hash or query data
          if (hash.includes('access_token') || query.includes('code=')) {
            // There's an auth process ongoing, wait for it to complete
            console.log('Auth process ongoing, waiting for completion...');
          } else {
            // No auth process detected, redirect to login
            navigate('/login');
          }
        }
      } catch (error) {
        console.error('Exception in auth callback:', error);
        navigate('/login?error=unknown');
      }
    };

    handleAuthCallback();
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
      <p className="text-white">Completing authentication...</p>
    </div>
  );
}