import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { useAuth } from '#/context/auth-context';
import OpenHands from '#/api/open-hands';

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading: authIsLoading, session } = useAuth();
  const [message, setMessage] = useState<string>('Finalizing authentication...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const handleCallback = async () => {
      // Wait for auth to settle
      if (authIsLoading) return;
      
      if (!session) {
        setError('Failed to establish session');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
        return;
      }
      
      // Check for pending GitHub App installation
      const pendingInstallationId = sessionStorage.getItem('pending_installation_id');
      if (pendingInstallationId) {
        try {
          setMessage('Linking GitHub installation...');
          await OpenHands.bindGitHubInstallation({
            installation_id: Number(pendingInstallationId),
          });
          sessionStorage.removeItem('pending_installation_id');
        } catch (e) {
          console.error('Failed to bind installation:', e);
        }
      }
      
      // Auto-add new users to waitlist
      try {
        setMessage('Setting up your account...');
        console.log('🔍 Auto-adding user to waitlist if needed:', session.user.email);
        
        const waitlistResponse = await fetch('/api/waitlist/auto-add', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: session.user.email,
            use_case: 'New user signup'
          })
        });
        
        if (waitlistResponse.ok) {
          const waitlistData = await waitlistResponse.json();
          console.log('✅ Auto-waitlist result:', waitlistData);
        } else {
          console.warn('⚠️ Auto-waitlist failed, continuing...');
        }
      } catch (error) {
        console.error('Error auto-adding to waitlist:', error);
        // Continue regardless - don't block auth flow
      }
      
      // Check approval status before redirecting
      try {
        setMessage('Checking account approval...');
        const response = await fetch('/api/conversations', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.status === 403) {
          // User is authenticated but not approved
          const errorData = await response.json();
          console.log('User not approved:', errorData);
          
          // Redirect to pending approval page with user info
          navigate(`/pending-approval?email=${encodeURIComponent(session.user.email || '')}&message=${encodeURIComponent(errorData.message || 'Account pending approval')}`, { replace: true });
          return;
        } else if (!response.ok) {
          console.warn('Approval check failed, allowing access (fail open)');
        }
      } catch (error) {
        console.error('Error checking approval status:', error);
        // Fail open - if we can't check approval, allow access
      }
      
      // Get redirect path
      const redirectPath = sessionStorage.getItem('authRedirectPath') || '/';
      sessionStorage.removeItem('authRedirectPath');
      
      setMessage('Success! Redirecting...');
      navigate(redirectPath, { replace: true });
    };
    
    // Add timeout to prevent infinite loading
    timeoutId = setTimeout(() => {
      if (authIsLoading) {
        setError('Authentication timeout');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
      }
    }, 10000);
    
    handleCallback();
    
    return () => clearTimeout(timeoutId);
  }, [authIsLoading, session, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <LoadingSpinner size="large" />
      <p className="mt-4 text-lg">{message}</p>
      {error && (
        <p className="mt-2 text-red-500 bg-red-900/20 border border-red-800 px-4 py-2 rounded">
          {error}
        </p>
      )}
    </div>
  );
};

export default AuthCallback;