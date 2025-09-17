// frontend/src/routes/login.tsx - COMPLETE REPLACEMENT
import React, { useState } from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context';
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { displayErrorToast } from '#/utils/custom-toast-handlers';

export default function Login() {
  const { user, isLoading: isAuthLoading, signIn } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [checkingApproval, setCheckingApproval] = useState(false);
  const [emailForCheck, setEmailForCheck] = useState('');
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);

  const callbackError = searchParams.get('error');
  const callbackErrorDesc = searchParams.get('error_description');

  // If user is already logged in, check their approval status
  React.useEffect(() => {
    if (user && !isAuthLoading) {
      checkUserApproval();
    }
  }, [user, isAuthLoading]);

  const checkUserApproval = async () => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'GET',
        credentials: 'include'
      });
      
      if (response.ok) {
        // User is approved, redirect to app
        const from = location.state?.from?.pathname || "/";
        window.location.href = from;
      } else if (response.status === 403) {
        // User is authenticated but not approved
        window.location.href = '/waitlist-pending';
      }
    } catch (error) {
      console.error('Error checking approval:', error);
    }
  };

  const handleAuthClick = async (provider: 'google' | 'github') => {
    // For new signups, we should check if they're pre-approved
    setShowEmailPrompt(true);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailForCheck) return;

    setCheckingApproval(true);
    
    try {
      // Check if email is approved for signup
      const response = await fetch(`/api/waitlist/check-approval?email=${encodeURIComponent(emailForCheck)}`);
      const data = await response.json();
      
      if (data.approved) {
        // Email is approved, proceed with OAuth
        signIn('google'); // or github
      } else if (data.in_waitlist) {
        // In waitlist but not approved
        displayErrorToast('Your request is still pending approval. Please wait for approval email.');
        window.location.href = '/waitlist-pending';
      } else {
        // Not in waitlist
        displayErrorToast('Please join the waitlist first to get access.');
        window.location.href = '/waitlist';
      }
    } catch (error) {
      displayErrorToast('Error checking approval status. Please try again.');
    } finally {
      setCheckingApproval(false);
    }
  };

  const handleDirectSignIn = (provider: 'google' | 'github') => {
    // For users who know they're approved
    signIn(provider);
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <LoadingSpinner size="large" />
        <p className="text-white ml-4">Checking access...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm">
        <div className="text-center">
          <div className="mx-auto w-32">
            <KooderLogo width={128} height={88} />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">Welcome to Kooder</h2>
          <p className="mt-2 text-sm text-gray-400">Sign in or join the waitlist</p>
        </div>

        {callbackError && (
          <div className="my-4 p-3 bg-red-900/30 border border-red-700 rounded-md text-center">
            <p className="text-sm font-medium text-red-400">Login Failed</p>
            <p className="text-xs text-red-500 mt-1">{callbackErrorDesc || callbackError}</p>
          </div>
        )}

        {!showEmailPrompt ? (
          <div className="mt-8 space-y-4">
            <div className="space-y-2">
              <p className="text-xs text-gray-500 text-center mb-4">
                Already have approved access?
              </p>
              <button
                onClick={() => handleDirectSignIn('google')}
                className="w-full flex items-center justify-center px-4 py-3 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  {/* Google icon SVG */}
                </svg>
                Sign in with Google
              </button>
              
              <button
                onClick={() => handleDirectSignIn('github')}
                className="w-full flex items-center justify-center px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  {/* GitHub icon SVG */}
                </svg>
                Sign in with GitHub
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-neutral-900 text-gray-400">New to Kooder?</span>
              </div>
            </div>

            <button
              onClick={() => window.location.href = '/waitlist'}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Join the Waitlist
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Enter your email to continue
              </label>
              <input
                type="email"
                value={emailForCheck}
                onChange={(e) => setEmailForCheck(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                placeholder="you@example.com"
                required
                disabled={checkingApproval}
              />
            </div>
            
            <button
              type="submit"
              disabled={checkingApproval || !emailForCheck}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {checkingApproval ? 'Checking...' : 'Continue'}
            </button>
            
            <button
              type="button"
              onClick={() => setShowEmailPrompt(false)}
              className="w-full text-sm text-gray-400 hover:text-white transition-colors"
            >
              Back
            </button>
          </form>
        )}
      </div>
    </div>
  );
}