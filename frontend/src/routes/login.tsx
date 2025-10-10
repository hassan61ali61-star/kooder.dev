import React, { useState } from 'react';
import { useLocation, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '#/context/auth-context';
import GoogleButton from '#/components/features/login/GoogleButton';
import { GitHubButton } from '#/components/features/login/GitHubButton';
import KooderLogo from '#/assets/branding/kooder.svg?react';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { displayErrorToast } from '#/utils/custom-toast-handlers';

export default function Login() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  // WAITLIST DISABLED: Commenting out email approval check
  // const [email, setEmail] = useState('');
  // const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  // const [approvalStatus, setApprovalStatus] = useState<{
  //   checked: boolean;
  //   approved: boolean;
  //   message: string;
  //   status?: string;
  // } | null>(null);

  const callbackError = searchParams.get('error');
  const callbackErrorDesc = searchParams.get('error_description');

  // WAITLIST DISABLED: Email approval check no longer required
  // Check email approval before showing OAuth
  // const checkEmailApproval = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   
  //   if (!email || !/\S+@\S+\.\S+/.test(email)) {
  //     displayErrorToast('Please enter a valid email address');
  //     return;
  //   }

  //   setIsCheckingEmail(true);
  //   
  //   try {
  //     // Check if email is approved
  //     const response = await fetch(`/api/waitlist/status?email=${encodeURIComponent(email)}`);
  //     const data = await response.json();

  //     if (response.ok) {
  //       if (data.can_sign_in) {
  //         // Email is approved, show OAuth buttons
  //         setApprovalStatus({
  //           checked: true,
  //           approved: true,
  //           message: 'Email verified! You can now sign in.',
  //           status: 'approved'
  //         });
  //         
  //         // Store email for later reference
  //         sessionStorage.setItem('approved_email', email);
  //       } else {
  //         // Email is pending
  //         setApprovalStatus({
  //           checked: true,
  //           approved: false,
  //           message: 'Your access request is pending approval. We\'ll email you once approved.',
  //           status: 'pending'
  //         });
  //       }
  //     } else if (response.status === 404) {
  //       // Email not in waitlist
  //       setApprovalStatus({
  //         checked: true,
  //         approved: false,
  //         message: 'Email not found. Please request access first.',
  //         status: 'not_found'
  //       });
  //     } else {
  //       throw new Error('Failed to check approval status');
  //     }
  //   } catch (error) {
  //     console.error('Error checking email:', error);
  //     displayErrorToast('Failed to check email status. Please try again.');
  //   } finally {
  //     setIsCheckingEmail(false);
  //   }
  // };

  // If user is logged in, redirect
  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (user) {
    const from = location.state?.from?.pathname || "/";
    return <Navigate to={from} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm">
        <div className="text-center">
          <div className="mx-auto w-32">
            <KooderLogo width={128} height={88} />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            {/* WAITLIST DISABLED: Always show "Sign In" */}
            Sign In
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {/* WAITLIST DISABLED: Always show sign-in method message */}
            Choose your sign-in method
          </p>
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

        {/* WAITLIST DISABLED: Email check form commented out */}
        {/* Step 1: Email Check */}
        {/* {!approvalStatus?.checked && (
          <form onSubmit={checkEmailApproval} className="mt-8 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={isCheckingEmail}
              className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isCheckingEmail ? (
                <>
                  <LoadingSpinner size="small" />
                  <span className="ml-2">Checking...</span>
                </>
              ) : (
                'Continue'
              )}
            </button>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Don't have access yet?{' '}
                <a href="/waitlist" className="text-blue-400 hover:text-blue-300">
                  Request access
                </a>
              </p>
            </div>
          </form>
        )} */}

        {/* WAITLIST DISABLED: Show OAuth buttons directly without approval check */}
        {/* Step 2A: Show OAuth if approved */}
        {/* {approvalStatus?.checked && approvalStatus.approved && ( */}
          <>
            {/* <div className="mt-4 p-3 bg-green-900/30 border border-green-700 rounded-md">
              <p className="text-sm text-green-300">
                ✓ {approvalStatus.message}
              </p>
              <p className="text-xs text-green-400 mt-1">
                Signing in as: {email}
              </p>
            </div> */}

            <div className="mt-6 space-y-4">
              <GoogleButton />
              <GitHubButton />
            </div>

            {/* <button
              onClick={() => {
                setApprovalStatus(null);
                setEmail('');
                sessionStorage.removeItem('approved_email');
              }}
              className="w-full text-sm text-gray-400 hover:text-white transition-colors"
            >
              Use a different email
            </button> */}
          </>
        {/* )} */}

        {/* WAITLIST DISABLED: Unapproved message section commented out */}
        {/* Step 2B: Show message if not approved */}
        {/* {approvalStatus?.checked && !approvalStatus.approved && (
          <>
            <div className={`mt-4 p-4 border rounded-md ${
              approvalStatus.status === 'pending' 
                ? 'bg-yellow-900/30 border-yellow-700' 
                : 'bg-red-900/30 border-red-700'
            }`}>
              <p className={`text-sm font-medium ${
                approvalStatus.status === 'pending' 
                  ? 'text-yellow-300' 
                  : 'text-red-300'
              }`}>
                {approvalStatus.status === 'pending' ? '⏳ Pending Approval' : '❌ Access Required'}
              </p>
              <p className={`text-sm mt-2 ${
                approvalStatus.status === 'pending' 
                  ? 'text-yellow-400' 
                  : 'text-red-400'
              }`}>
                {approvalStatus.message}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {approvalStatus.status === 'not_found' && (
                <a
                  href="/waitlist"
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Request Access
                </a>
              )}

              <button
                onClick={() => {
                  setApprovalStatus(null);
                  setEmail('');
                }}
                className="w-full text-sm text-gray-400 hover:text-white transition-colors"
              >
                Try a different email
              </button>
            </div>
          </>
        )} */}
      </div>
    </div>
  );
}