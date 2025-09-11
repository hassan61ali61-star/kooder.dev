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
      
      // Check waitlist status and handle appropriately
      let waitlistStatus: 'not_found' | 'pending' | 'approved' = 'not_found';
      
      try {
        setMessage('Checking account status...');
        console.log('🔍 Checking waitlist status for:', session.user.email);
        
        // First, check if user is in waitlist
        const checkResponse = await fetch(`/api/waitlist/status?email=${encodeURIComponent(session.user.email)}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (checkResponse.ok) {
          const statusData = await checkResponse.json();
          waitlistStatus = statusData.status === 'approved' ? 'approved' : 'pending';
          console.log('✅ User found in waitlist:', { status: waitlistStatus, email: session.user.email });
        } else if (checkResponse.status === 404) {
          // User not in waitlist - try to auto-add them
          waitlistStatus = 'not_found';
          console.log('User not in waitlist, auto-adding...');
          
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
            waitlistStatus = 'pending'; // They're now pending after auto-add
          } else {
            console.warn('⚠️ Auto-waitlist failed');
            // Redirect new users to join waitlist page
            navigate(`/join-waitlist?email=${encodeURIComponent(session.user.email)}`);
            return;
          }
        } else {
          console.warn('Failed to check waitlist status');
        }
      } catch (error) {
        console.error('Error checking waitlist status:', error);
        // If we can't check, assume they need to join waitlist
        navigate(`/join-waitlist?email=${encodeURIComponent(session.user.email)}`);
        return;
      }
      
      // Handle based on waitlist status
      if (waitlistStatus === 'approved') {
        // User is approved - proceed to app
        setMessage('Access approved! Redirecting...');
      } else if (waitlistStatus === 'pending') {
        // User is pending - redirect to pending approval page
        console.log('User pending approval:', session.user.email);
        navigate(`/pending-approval?email=${encodeURIComponent(session.user.email || '')}&message=${encodeURIComponent('Your account is authenticated but pending admin approval.')}`, { replace: true });
        return;
      } else {
        // Should not reach here as we handle not_found above
        navigate(`/join-waitlist?email=${encodeURIComponent(session.user.email)}`);
        return;
      }
      
      // Double-check approval status with API call for approved users
      try {
        setMessage('Verifying access permissions...');
        const response = await fetch('/api/conversations', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.status === 403) {
          // Even approved users getting 403 - something's wrong
          const errorData = await response.json();
          console.log('Approved user getting 403:', errorData);
          
          navigate(`/pending-approval?email=${encodeURIComponent(session.user.email || '')}&message=${encodeURIComponent('There seems to be an issue with your account approval. Please contact support.')}`, { replace: true });
          return;
        }
        // If response is ok or any non-403 error, proceed to app
      } catch (error) {
        console.error('Error verifying access:', error);
        // For approved users, fail open - continue to app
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