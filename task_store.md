now I'll give you some of my files to see what need to be adjsuted and what not needs adjustemtnes and any file needs adjustments adjust is.
Now how the flow works,  When new user try to singup it sign up and then send him to  the waitlist it show him message to return to login and when I click on it he find him self signed up and hi have access to the main page fo the application as signed up/logined user, Ensure I'm explained it write,  the part that  didn't handled  now i want you to see if the best way for the flow,  does it should check user when he try to singup if he in the database and approved to let is signup instead of let him signup and not able to access the conversations or give it messaeg that tell him you are not approved don't allow him to sinup unless he is in the waitlist and approved.
Second when user joined waitlist and in the  wasitlist  not see return to login it should be redirect to ethe '/' route not '/login'.

My Expectations:-
First, you will review the current flow to define what is right and what is wrong and what needed to me remove or replaced.
Second, What is the right flow and what needed to be applied to be the correct solution.
Third, Start to apply the adjustements to the files.

Instrucitons:-
1. If you need any files from my current files tell me.

Files:-
frontend\src\routes\waitlist-pending.tsx:-
'''
import { useNavigate } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react";

export default function WaitlistPending() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-lg space-y-8 rounded-xl bg-neutral-900/50 p-10 text-center">
        <KooderLogo className="mx-auto h-12 w-auto" />

        <h2 className="text-3xl font-bold text-white">
          Thank You for Joining!
        </h2>

        <div className="space-y-4 text-gray-300">
          <p>Your request has been received and is pending approval.</p>
          <p>We'll email you once your account is approved.</p>

          <div className="mt-8 p-4 bg-blue-900/30 border border-blue-700 rounded-lg">
            <p className="text-blue-300">
              ⏳ Approval typically takes 24-48 hours
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/login')}
          className="mt-6 text-sm text-gray-400 hover:text-white transition-colors"
        >
          Return to Login
        </button>
      </div>
    </div>
  );
}
'''
frontend\src\routes\auth-callback.tsx:-
'''
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "#/context/auth-context";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { cn } from "#/utils/utils";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { user, session } = useAuth();
  const [status, setStatus] = useState
    | "loading"
    | "linking"
    | "success"
    | "failure"
    | "timeout"
    | "waitlist"
  >("loading");
  const [message, setMessage] = useState("Finalizing authentication...");

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleAuth = async () => {
      try {
        // Set timeout for the entire auth process
        timeoutId = setTimeout(() => {
          setStatus("timeout");
          setMessage("Authentication timeout");
        }, 30000);

        // Wait for auth to settle
        if (!session) {
          return;
        }

        if (!session.user) {
          setStatus("failure");
          setMessage("Failed to establish session");
          clearTimeout(timeoutId);
          return;
        }

        // Check for pending GitHub installation
        const pendingInstallation = sessionStorage.getItem("github_app_pending_installation");
        if (pendingInstallation) {
          setStatus("linking");
          setMessage("Linking GitHub installation...");

          const { installationId } = JSON.parse(pendingInstallation);

          try {
            const response = await fetch("/api/github/installation", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: Bearer ${session.access_token},
              },
              body: JSON.stringify({ installation_id: installationId }),
            });

            if (!response.ok) {
              throw new Error(HTTP ${response.status});
            }

            sessionStorage.removeItem("github_app_pending_installation");
          } catch (error) {
            console.error("Failed to bind installation:", error);
            setMessage("Failed to bind installation: " + (error as Error).message);
          }
        }

        // WAITLIST ENABLED: Check access permissions
        setMessage("Checking access permissions...");
        try {
          const response = await fetch("/api/conversations", {
            headers: { Authorization: Bearer ${session.access_token} },
          });

          if (response.ok) {
            // User has access, redirect to main app
            setStatus("success");
            setMessage("Success! Redirecting...");
            clearTimeout(timeoutId);
            setTimeout(() => navigate("/"), 1000);
            return;
          } else {
            // User doesn't have access, redirect to waitlist with message
            setStatus("waitlist");
            setMessage("Please join our waitlist for access");
            clearTimeout(timeoutId);
            setTimeout(() => navigate("/waitlist?message=access"), 1000);
            return;
          }
        } catch (error) {
          console.error("Error checking access:", error);
          setStatus("waitlist");
          setMessage("Please join our waitlist for access");
          clearTimeout(timeoutId);
          setTimeout(() => navigate("/waitlist?message=access"), 1000);
        }

      } catch (error) {
        console.error("Auth callback error:", error);
        setStatus("failure");
        setMessage("Authentication failed: " + (error as Error).message);
        clearTimeout(timeoutId);
      }
    };

    if (user && session) {
      handleAuth();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [user, session, navigate]);

  const getStatusColor = () => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "failure":
      case "timeout":
        return "text-red-600";
      case "waitlist":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const renderStatusContent = () => {
    switch (status) {
      case "success":
        return (
          <div className="text-center space-y-4">
            <div className="text-green-600 text-lg font-semibold">✅ Success!</div>
            <p>Redirecting to your dashboard...</p>
          </div>
        );

      case "waitlist":
        return (
          <div className="text-center space-y-4">
            <div className="text-blue-600 text-lg font-semibold">📝 Join Waitlist</div>
            <p>Thanks for signing up! Please join our waitlist and we'll send you access soon.</p>
          </div>
        );

      case "failure":
        return (
          <div className="text-center space-y-4">
            <div className="text-red-600 text-lg font-semibold">❌ Authentication Failed</div>
            <p>{message}</p>
            <Link 
              to="/login" 
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Try Again
            </Link>
          </div>
        );

      case "timeout":
        return (
          <div className="text-center space-y-4">
            <div className="text-red-600 text-lg font-semibold">⏰ Timeout</div>
            <p>Authentication took too long. Please try again.</p>
            <Link 
              to="/login" 
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Back to Login
            </Link>
          </div>
        );

      default:
        return (
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            <p>{message}</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <KooderLogo className="mx-auto h-12 w-auto text-white" />
          <h2 className="mt-6 text-3xl font-extrabold text-white">
            Authentication
          </h2>
        </div>
        <div className={cn("bg-gray-800 rounded-lg p-6 text-white", getStatusColor())}>
          {renderStatusContent()}
        </div>
      </div>
    </div>
  );
}
'''
frontend\src\routes\waitlist.tsx:-
'''
/* eslint-disable @typescript-eslint/no-shadow /
/ FILE STATUS: NEW
 * Path: frontend/src/routes/waitlist.tsx
 * Action: CREATE
 */
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react"; // Adjust path if needed
import { BrandButton } from "#/components/features/settings/brand-button"; // Assuming this exists
import {
  displaySuccessToast,
  displayErrorToast,
} from "#/utils/custom-toast-handlers"; // Assuming this exists
import WaitlistService from "#/api/waitlist";

export default function Waitlist() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [useCase, setUseCase] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMessage, setShowMessage] = useState(false);

  // Check if user came from auth callback
  useEffect(() => {
    if (searchParams.get('message') === 'access') {
      setShowMessage(true);
    }
  }, [searchParams]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    // Basic validation
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }
    if (!useCase.trim()) {
      setError("Please describe your use case.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await WaitlistService.submitToWaitlist(email, useCase.trim() || undefined);

      if (response.already_exists) {
        displaySuccessToast("You're already on the waitlist! We'll keep you updated.");
      } else {
        displaySuccessToast("Successfully joined the waitlist! We will be in touch.");
      }

      setEmail("");
      setUseCase("");

      // CRITICAL: Redirect to a pending page or login after submission
      setTimeout(() => {
        navigate('/waitlist-pending'); // Create this page
        // OR force logout and redirect to login
        // await supabase.auth.signOut();
        // navigate('/login');
      }, 2000);
    } catch (error) {
      let message = "Failed to join the waitlist. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      // Check if it's an axios error with response data
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as any;
        if (axiosError.response?.data?.message) {
          message = axiosError.response.data.message;
        }
      }
      setError(message);
      displayErrorToast(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm animate-fade-in shadow-2xl border border-neutral-700">
        <div className="text-center">
          <div className="mx-auto w-32 transition-transform hover:scale-105">
            <KooderLogo width={128} height={88} /> {/* Adjust size */}
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Join the Waitlist
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Get on the list. We're granting access to Kooder daily.
          </p>

          {showMessage && (
            <div className="mt-4 p-4 bg-blue-900/50 border border-blue-700 rounded-lg">
              <p className="text-blue-300 text-sm text-center">
                🎉 Thanks for signing up! Please join our waitlist and we'll send you access soon.
              </p>
            </div>
          )}
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-300"
            >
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

          <div>
            <label
              htmlFor="use-case"
              className="block text-sm font-medium text-gray-300"
            >
              How do you plan to use Kooder? (Optional)
            </label>
            <textarea
              id="use-case"
              name="use-case"
              rows={4}
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
              placeholder="e.g., Refactoring legacy code, generating unit tests, onboarding new developers..."
            />
          </div>

          {error && (
            <p className="text-center text-sm text-red-400 bg-red-900/30 border border-red-800 rounded px-3 py-2">
              {error}
            </p>
          )}

          <div>
            {/* Use your BrandButton component */}
            <BrandButton
              type="submit"
              variant="primary"
              className="w-full"
              isDisabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Join Waitlist"}
            </BrandButton>
          </div>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => navigate(-1)} // Go back to previous page
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

'''
frontend\src\routes\login.tsx:-
'''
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
      console.log([Login Page] Calling signIn for ${provider});
      // Don't need await here as it just redirects
      signIn(provider);
      // No need to set isSigningIn false, page will redirect
    } catch (err: any) {
      console.error([Login Page] Error calling signIn for ${provider}:, err);
      setError(err.message || Failed to initiate sign in with ${provider}.);
      setIsSigningIn(false); // Stop local loading on error
    }
  };

  return (
     <>
      <button type="button" onClick={handleAuth} disabled={isLoading || isSigningIn} /* ... styling ... / >
        {/ ... icon ... */}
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
    console.log([Login Page] User already authenticated. Redirecting to ${from});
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

        {/* Auth Buttons - Google first, then GitHub /}
        <div className="mt-8 space-y-4">
           {/ Google button first */}
           <GoogleButton />

           {/* GitHub button second */}
           <GitHubButton />

           {/* GitLab button - commented out for now /}
           {/ <GitLabButton /> */}

           {/* Placeholder buttons if needed /}
           {/ <PlaceholderGitHubButton /> /}
           {/ <PlaceholderGitLabButton /> */}
        </div>

         {/* Terms - Commented out /}
         {/ <p className="mt-6 text-center text-xs text-gray-500">
             By continuing, you agree to our <a href="/terms" className="underline">Terms</a> & <a href="/privacy" className="underline">Privacy</a>.
         </p> */}
      </div>
    </div>
  );
}
'''
openhands\server\routes\waitlist.py:-
'''
from fastapi import APIRouter, Request, status, HTTPException
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
from openhands.server.data_models.waitlist import WaitlistDataModel, WaitlistResponse
from openhands.storage.waitlist_store import get_waitlist_store
from openhands.utils.async_utils import call_sync_from_async

app = APIRouter(prefix='/api')

@app.post('/waitlist', response_model=WaitlistResponse)
async def submit_waitlist_email(waitlist_data: WaitlistDataModel) -> JSONResponse:
    """Submit email to waitlist.

    This function stores the provided email in the waitlist database.

    To submit email to waitlist:
    sh
    curl -X POST "http://localhost:3000/api/waitlist" \
         -H "Content-Type: application/json" \
         -d '{"email": "test@example.com", "source": "website"}'
    

    Args:
        waitlist_data (WaitlistDataModel): The waitlist data containing email and optional metadata.

    Returns:
        JSONResponse: Success/failure response with waitlist data.

    Raises:
        HTTPException: If there's an error submitting the email.
    """
    try:
        waitlist_store = get_waitlist_store()

        # Prepare metadata with use_case if provided
        metadata = waitlist_data.metadata or {}
        if waitlist_data.use_case:
            metadata['use_case'] = waitlist_data.use_case

        result = await waitlist_store.add_email_to_waitlist(
            email=waitlist_data.email,
            source=waitlist_data.source or 'website',
            metadata=metadata if metadata else None
        )

        logger.info(f"Waitlist submission result: {result}")

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=result
        )

    except Exception as e:
        logger.error(f'Error submitting email to waitlist: {e}')

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'message': 'Failed to submit email to waitlist',
                'already_exists': False,
                'data': None
            }
        )

@app.post('/waitlist/auto-add')
async def auto_add_to_waitlist(waitlist_data: WaitlistDataModel, request: Request) -> JSONResponse:
    """Auto-add authenticated users to waitlist if they're not already there.

    This endpoint is called during the authentication flow to ensure all new users
    are added to the waitlist with 'pending' status by default.

    Args:
        waitlist_data (WaitlistDataModel): The waitlist data containing email and use_case.
        request (Request): The FastAPI request object containing auth info.

    Returns:
        JSONResponse: Response indicating if user was added or already exists.
    """
    try:
        # Get user info from request state (set by auth middleware)
        user_id = getattr(request.state, 'user_id', None)
        if not user_id:
            logger.warning("Auto-add to waitlist called without authenticated user")
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={'error': 'Authentication required'}
            )

        waitlist_store = get_waitlist_store()

        # Check if user is already in waitlist
        is_approved = await waitlist_store.is_email_approved(waitlist_data.email)

        # If user is already approved, no need to add again
        if is_approved:
            logger.info(f"User {waitlist_data.email} is already approved - no waitlist action needed")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User already approved',
                    'added': False,
                    'status': 'approved'
                }
            )

        # Try to add to waitlist (this will handle duplicates correctly)
        result = await waitlist_store.add_email_to_waitlist(
            email=waitlist_data.email,
            source='auth_callback',
            metadata={
                'use_case': waitlist_data.use_case or 'New user signup',
                'user_id': user_id
            }
        )

        if result.get('already_exists'):
            logger.info(f"User {waitlist_data.email} already in waitlist with pending status")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User already in waitlist',
                    'added': False,
                    'status': 'pending'
                }
            )
        else:
            logger.info(f"Auto-added {waitlist_data.email} to waitlist")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User added to waitlist',
                    'added': True,
                    'status': 'pending'
                }
            )

    except Exception as e:
        logger.error(f'Error auto-adding email to waitlist: {e}')

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'message': 'Failed to auto-add email to waitlist',
                'added': False,
                'error': str(e)
            }
        )

@app.get('/waitlist/status')
async def get_waitlist_status(email: str, request: Request) -> JSONResponse:
    """Get waitlist status for a specific email.

    Args:
        email (str): The email address to check.
        request (Request): The FastAPI request object containing auth info.

    Returns:
        JSONResponse: Response containing the waitlist status ('pending', 'approved') or 404 if not found.
    """
    try:
        # Require authentication
        user_id = getattr(request.state, 'user_id', None)
        if not user_id:
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={'error': 'Authentication required'}
            )

        waitlist_store = get_waitlist_store()

        # Check if user is approved
        is_approved = await waitlist_store.is_email_approved(email)

        if is_approved:
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={'email': email, 'status': 'approved'}
            )

        # Check if user exists in waitlist (pending)
        from openhands.storage.database import get_database
        db = await get_database()

        async with db.get_connection() as conn:
            result = await conn.fetchrow(
                "SELECT email, approval_status FROM waitlist WHERE email = $1", 
                email
            )

            if result:
                return JSONResponse(
                    status_code=status.HTTP_200_OK,
                    content={'email': email, 'status': result['approval_status'] or 'pending'}
                )
            else:
                # User not found in waitlist
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={'error': 'Email not found in waitlist', 'email': email}
                )

    except Exception as e:
        logger.error(f'Error checking waitlist status for {email}: {e}')

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to check waitlist status'}
        )

@app.get('/waitlist/count')
async def get_waitlist_count() -> JSONResponse:
    """Get total number of emails in waitlist.

    Returns:
        JSONResponse: Response containing the count of waitlist emails.
    """
    try:
        waitlist_store = get_waitlist_store()
        count = await waitlist_store.get_waitlist_count()

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={'count': count}
        )

    except Exception as e:
        logger.error(f'Error getting waitlist count: {e}')

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to get waitlist count'}
        )
'''
frontend\src\routes.ts:-
'''
// Path: frontend/src/routes.ts
// Updated routes configuration with model configuration route

import {
  type RouteConfig,
  layout,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  // Add top-level routes for login outside the main authenticated layout
  route("login", "routes/login.tsx"),
  route("waitlist", "routes/waitlist.tsx"),
  route("waitlist-pending", "routes/waitlist-pending.tsx"),

  route("auth/callback", "routes/auth-callback.tsx"),
  route("github-app/callback", "routes/github-app-callback.tsx"),

  // Existing authenticated layout
  layout("routes/_oh/route.tsx", [
    index("routes/_oh._index/route.tsx"),
    route("settings", "routes/settings.tsx", [
      index("routes/account-settings.tsx"),
      route("mcp", "routes/mcp-settings.tsx"),
      route("billing", "routes/billing.tsx"),
      route("agent-config", "routes/agent-config.tsx"), // <-- NEW ROUTE for multi-agent configuration
    ]),
    route("conversations/:conversationId", "routes/_oh.app/route.tsx", [
      route("changes", "routes/editor.tsx"),
      index("routes/_oh.app._index/route.tsx"),
      route("browser", "routes/_oh.app.browser.tsx"),
      route("jupyter", "routes/_oh.app.jupyter.tsx"),
      route("served", "routes/_oh.app.served/route.tsx"),
    ]),
  ]),
  // Add other top-level routes if necessary
] satisfies RouteConfig;
'''
openhands\storage\waitlist_store.py:-
'''
import os
from typing import Optional, Dict, Any
from datetime import datetime

from supabase import create_client, Client
from openhands.core.logger import openhands_logger as logger

class WaitlistStore:
    """Handles all waitlist-related database operations."""

    def init(self):
        self.supabase_url = os.environ.get('SUPABASE_URL', '')
        self.supabase_key = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')

        if not self.supabase_url or not self.supabase_key:
            logger.error("Supabase credentials not configured for waitlist")
            raise ValueError("Waitlist system requires Supabase configuration")

        self.client: Client = create_client(self.supabase_url, self.supabase_key)

    async def add_email_to_waitlist(
        self,
        email: str,
        source: str = 'website',
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Add email to waitlist."""
        try:
            # Check if email already exists
            existing_response = self.client.table('waitlist')\
                .select('*')\
                .eq('email', email)\
                .execute()

            if existing_response.data and len(existing_response.data) > 0:
                logger.info(f"Email {email} already exists in waitlist")
                return {
                    'message': 'Email already registered',
                    'already_exists': True,
                    'data': existing_response.data[0]
                }

            # Extract use_case from metadata if provided
            use_case = None
            if metadata and isinstance(metadata, dict):
                use_case = metadata.get('use_case')

            # Insert new email - match the database schema
            waitlist_data = {
                'email': email,
                'use_case': use_case,  # Changed from metadata to use_case
                'created_at': datetime.utcnow().isoformat()
            }

            response = self.client.table('waitlist').insert(waitlist_data).execute()

            logger.info(f"Added email {email} to waitlist from source {source}")

            return {
                'message': 'Successfully added to waitlist',
                'already_exists': False,
                'data': response.data[0] if response.data else waitlist_data
            }

        except Exception as e:
            logger.error(f"Error adding email {email} to waitlist: {e}")
            raise

    async def get_waitlist_count(self) -> int:
        """Get total number of emails in waitlist."""
        try:
            response = self.client.table('waitlist')\
                .select('id', count='exact')\
                .execute()

            return response.count or 0

        except Exception as e:
            logger.error(f"Error getting waitlist count: {e}")
            raise

    async def get_waitlist_emails(
        self,
        limit: int = 100,
        offset: int = 0
    ) -> list[Dict[str, Any]]:
        """Get waitlist emails with pagination."""
        try:
            response = self.client.table('waitlist')\
                .select('*')\
                .order('created_at', desc=True)\
                .limit(limit)\
                .offset(offset)\
                .execute()

            return response.data or []

        except Exception as e:
            logger.error(f"Error getting waitlist emails: {e}")
            raise

    async def check_email_exists(self, email: str) -> bool:
        """Check if email exists in waitlist."""
        try:
            response = self.client.table('waitlist')\
                .select('id')\
                .eq('email', email)\
                .execute()

            return bool(response.data and len(response.data) > 0)

        except Exception as e:
            logger.error(f"Error checking email {email}: {e}")
            raise

    async def is_email_approved(self, email: str) -> bool:
        """Check if email is approved for access."""
        try:
            response = self.client.table('waitlist')\
                .select('approved')\
                .eq('email', email)\
                .execute()

            if response.data and len(response.data) > 0:
                # CRITICAL: Only return True if approved is explicitly TRUE
                # Not NULL, not missing, but TRUE
                approved = response.data[0].get('approved', False)
                logger.debug(f"Email {email} approval status: {approved}")
                return approved is True  # Explicit True check

            logger.debug(f"Email {email} not found in waitlist")
            return False  # Not in waitlist = not approved

        except Exception as e:
            logger.error(f"Error checking approval for email {email}: {e}")
            return False  # CRITICAL FIX: Fail closed on errors, not open!

# Singleton instance
_waitlist_store: Optional[WaitlistStore] = None

def get_waitlist_store() -> WaitlistStore:
    """Get singleton instance of WaitlistStore."""
    global _waitlist_store
    if _waitlist_store is None:
        _waitlist_store = WaitlistStore()
    return _waitlist_store
'''
openhands\server\middleware.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE
from openhands.storage.waitlist_store import get_waitlist_store  # WAITLIST ENABLED

# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

    client = await get_global_supabase()
    if client is None:
        logger.error("_get_supabase (middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient):
        logger.error(
            f"_get_supabase (middleware): Incorrect global client type: {type(client)}. Expected AsyncClient."
        )
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    # logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client

# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            # logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            # logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response

# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
# ---------------------------------------------------------------------------
class InMemoryRateLimiter:
    """Basic in‑memory rate limiter."""

    def init(self, requests: int = 50, seconds: int = 5, sleep_seconds: int = 0):
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def call(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        # logger.debug(
        #     f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        # )
        if request_count > self.requests * 2:
            logger.warning(f"Rate limit exceeded (block): {key}, count: {request_count}/{self.requests*2}")
            return False
        elif request_count > self.requests:
            if self.sleep_seconds > 0:
                logger.warning(
                    f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}. "
                    f"Sleeping for {self.sleep_seconds}s."
                )
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}")
                return False
        return True

class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies rate limiting."""

    def init(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().init(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if not self.is_rate_limited_request(request):
            # logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        # logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            # logger.debug(
            #     f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
            #     f"{request.client.host if request.client else 'unknown'}"
            # )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        # logger.debug(
        #     f"RateLimitMiddleware: Request passed rate limit check for client: "
        #     f"{request.client.host if request.client else 'unknown'}"
        # )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )

# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")

        received_headers = dict(request.headers)
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            # logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

        requires_auth = self._requires_auth(request)
        if token is None:
            if requires_auth:
                logger.warning(f"{log_prefix} Auth required, but no token found. Returning 401.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": "Authentication required"}
                )
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        # logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            # logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            # logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            # logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

            if not user:
                logger.warning(f"{log_prefix} Supabase token verification failed for token: {token[:10]}...")
                if requires_auth:
                    return JSONResponse(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        content={"error": "Invalid or expired token"},
                    )
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

            user_id = str(user.id)
            user_email = user.email
            # logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            # Waitlist approval check - ENABLED
            # --------------------------------------------------------------
            if user_email and requires_auth:
                try:
                    waitlist_store = get_waitlist_store()
                    is_approved = await waitlist_store.is_email_approved(user_email)

                    if not is_approved:
                        logger.warning(f"{log_prefix} User {user_email} authenticated but not approved in waitlist")
                        return JSONResponse(
                            status_code=status.HTTP_403_FORBIDDEN,
                            content={
                                "error": "Account pending approval",
                                "message": "Your account is authenticated but pending approval. Please wait for admin approval.",
                                "user_email": user_email,
                                "approval_status": "pending"
                            }
                        )

                    logger.debug(f"{log_prefix} User {user_email} is approved for access")

                except Exception as e:
                    logger.error(f"{log_prefix} Error checking waitlist approval for {user_email}: {e}")
                    # If there's an error checking approval, allow access (fail open)
                    # This prevents breaking the system if DB is down
                    pass

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        # logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        # logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["GET", "POST"],
            "/api/agent-config": ["GET", "POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]

# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
import uuid

class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = str(uuid.uuid4())[:8]
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} started")

        # Add verification log
        logger.debug(f"🐬verify_fixes: AttachConversationMiddleware processing {method} {path}")

        # Skip if we shouldn't attach
        if not self._should_attach(request):
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            return response

        sid = getattr(request.state, "sid", "N/A")

        # CRITICAL FIX: NO DETACHING FOR HTTP REQUESTS
        # Only WebSocket disconnect should detach conversations
        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)

            if attachment_success:
                logger.debug(f"🐬verify_fixes: Successfully attached conversation {sid} for {method} request")
            else:
                logger.warning(f"🐬verify_fixes: Failed to attach conversation {sid} for {method} request")
                # Allow downstream handlers to run (for container creation)

            # Call next handler
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")

            # CRITICAL VERIFICATION LOG
            logger.debug(f"🐬verify_fixes: {method} request completed for {sid} - NOT DETACHING (fix applied)")

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # Verification that we're NOT detaching
            if hasattr(request.state, "conversation"):
                logger.debug(f"🐬verify_fixes: Conversation {sid} remains attached after {method} request (correct behavior)")
            # REMOVED: Do NOT detach after HTTP requests!
            # Detaching should only happen on WebSocket disconnect
            # The conversation reference in request.state will be garbage collected
            pass

        return response

    # Keep all other methods unchanged (_should_attach, _attach_conversation, etc.)
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources
        user_id = None

        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state

        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")

        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id

        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Get user_id from multiple sources
        user_id = getattr(request.state, "attach_user_id", None)

        if not user_id:
            user_id = getattr(request.state, "user_id", None)

        # If still no user_id, try Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]

                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            request.state.user_id = user_id
            except Exception as e:
                logger.warning(f"{log_prefix} Failed to extract user_id from token: {e}")

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            # logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                # logger.debug(f"{log_prefix} Conversation object removed from request state.")
'''
frontend\src\routes\_oh\route.tsx:-
'''
/* eslint-disable prettier/prettier /
/ eslint-disable react/button-has-type /
/ FILE STATUS: PARTIAL
 * Path: frontend/src/routes/_oh/route.tsx
 * Action: UPDATE
 * Changes: [Use new AuthContext, conditional Header/Sidebar, remove old WaitlistModal, add useGithubToken hook]
 */
import React from "react";
import {
  useRouteError,
  isRouteErrorResponse,
  Outlet,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom"; // Use react-router-dom
import { useTranslation } from "react-i18next";
import i18n from "#/i18n";
// REMOVE: import { useGitHubAuthUrl } from "#/hooks/use-github-auth-url";
// REMOVE: import { useIsAuthed } from "#/hooks/query/use-is-authed";
import { useConfig } from "#/hooks/query/use-config";
import { Sidebar } from "#/components/features/sidebar/sidebar";
// REMOVE: import { WaitlistModal } from "#/components/features/waitlist/waitlist-modal"; // Remove old modal
import { Header } from "#/components/layout/header"; // ADD Header for unauth state
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context"; // Use NEW AuthContext
import { useMigrateUserConsent } from "#/hooks/use-migrate-user-consent";
import { useBalance } from "#/hooks/query/use-balance"; // Keep if billing related
import { displaySuccessToast } from "#/utils/custom-toast-handlers";
import { LoadingSpinner } from "#/components/shared/loading-spinner"; // For loading state

export function ErrorBoundary() {
  const error = useRouteError();
  // console.error("Routing Error Boundary:", error); // Log the error

  // Simple error display
  let status = "Error";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    status = ${error.status} ${error.statusText};
    try {
      // Try to parse data if it's JSON
      message =
        typeof error.data === "string"
          ? error.data
          : JSON.stringify(error.data);
    } catch {
      // Fallback if data is not stringifiable
      message = "Could not display error details.";
    }
  } else if (error instanceof Error) {
    status = "Application Error";
    message = error.message;
    // Optionally log stack trace in development
    if (process.env.NODE_ENV === "development") {
      // console.error(error.stack);
      message += \n\nStack Trace:\n${error.stack};
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-2xl font-bold text-red-500 mb-4">{status}</h1>
      <p className="text-lg mb-4">Oops! Something went wrong.</p>
      <pre className="bg-neutral-800 p-4 rounded-md text-sm text-left overflow-auto max-w-full">
        {message}
      </pre>
      <button
        onClick={() => window.location.replace("/")} // Hard refresh to home
        className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
      >
        Go Home
      </button>
    </div>
  );
}

export default function MainAppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isLoading: isAuthLoading, session } = useAuth(); // Use new auth context state
  const { data: settings } = useSettings();
  const { error: balanceError, isFetching: isFetchingBalance } = useBalance(); // Keep if needed
  const { migrateUserConsent } = useMigrateUserConsent();
  const { t } = useTranslation();
  const { isLoading: isConfigLoading } = useConfig();

  React.useEffect(() => {
    if (settings?.LANGUAGE) {
      i18n.changeLanguage(settings.LANGUAGE);
    }
  }, [settings?.LANGUAGE]);

  // Consent Modal Logic - commented out since modal usage is commented
  // React.useEffect(() => {
  //   // Only show consent modal if settings are loaded and consent is null
  //   if (settings && settings.USER_CONSENTS_TO_ANALYTICS === null) {
  //     // Also ensure user is authenticated before showing
  //     if (user) {
  //       setConsentFormIsOpen(true);
  //     }
  //   } else {
  //     setConsentFormIsOpen(false);
  //   }
  // }, [settings, user]);

  React.useEffect(() => {
    migrateUserConsent({
      handleAnalyticsWasPresentInLocalStorage: () => {
        // setConsentFormIsOpen(false);
      },
    });
  }, [migrateUserConsent]);

  // Billing-related logic
  React.useEffect(() => {
    if (balanceError?.status === 402 && pathname !== "/") {
      // console.warn("Balance error 402, redirecting to /");
      navigate("/");
    } else if (
      !isFetchingBalance &&
      searchParams.get("free_credits") === "success"
    ) {
      displaySuccessToast(t("BILLING$YOURE_IN"));
      searchParams.delete("free_credits");
      navigate(pathname, { replace: true });
    }
  }, [balanceError, pathname, isFetchingBalance, navigate, searchParams, t]);

  const isAuthenticated = !!user && !!session;

  // Show loading indicator
  if (isAuthLoading || isConfigLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-muted">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Check if current route needs styling (only home page should have styling)
  const needsStyling = pathname === "/";
  const isAppRoute = pathname.startsWith("/app");

  return (
    <div
      data-testid="root-layout"
      className={${isAppRoute ? "bg-black" : "bg-background sm:bg-muted"} h-screen flex flex-col md:flex-row md:min-w-[1024px] overflow-hidden}
    >
      {isAuthenticated ? (
        <div className="flex flex-row w-full h-full p-2 gap-2">
          <Sidebar />
          <main
            id="root-outlet"
            className={flex-1 h-full relative overflow-auto ${
              needsStyling
                ? "bg-background rounded-lg border border-border"
                : ""
            }}
          >
            <Outlet />
          </main>
        </div>
      ) : (
        <div className="flex flex-col w-full h-full">
          <Header />
          <div className="p-2 pt-0 flex-grow h-full overflow-hidden">
            <main
              id="root-outlet"
              className="h-full relative overflow-auto bg-background rounded-lg border border-border"
            >
              <Outlet />
            </main>
          </div>
        </div>
      )}
      {/* 
      {isAuthenticated && config?.APP_MODE === "oss" && consentFormIsOpen && (
        <AnalyticsConsentFormModal
          onClose={() => {
            setConsentFormIsOpen(false);
          }}
        />
      )} */}

      {/* {isAuthenticated &&
        config?.FEATURE_FLAGS.ENABLE_BILLING &&
        config?.APP_MODE === "saas" &&
        settings?.IS_NEW_USER && <SetupPaymentModal />} */}
    </div>
  );
}

'''

frontend\src\api\waitlist.ts:-
'''
/* FILE STATUS: NEW
 * Path: frontend/src/api/waitlist.ts
 * Action: CREATE
 * Purpose: API service for waitlist operations
 */
import { openHands } from './open-hands-axios';

export interface WaitlistData {
  email: string;
  source?: string;
  metadata?: Record<string, any>;
}

export interface WaitlistResponse {
  message: string;
  already_exists: boolean;
  data?: Record<string, any>;
}

export interface WaitlistCountResponse {
  count: number;
}

class WaitlistService {
  /**
   * Submit email to waitlist
   */
  static async submitToWaitlist(
    email: string,
    useCase?: string,
  ): Promise<WaitlistResponse> {
    const payload: WaitlistData = {
      email,
      source: 'website',
      metadata: useCase ? { use_case: useCase } : undefined,
    };

    const { data } = await openHands.post<WaitlistResponse>(
      '/api/waitlist',
      payload,
    );
    return data;
  }

  /**
   * Get waitlist count
   */
  static async getWaitlistCount(): Promise<number> {
    const { data } = await openHands.get<WaitlistCountResponse>(
      '/api/waitlist/count',
    );
    return data.count;
  }
}

export default WaitlistService;
'''

frontend/src/context/auth-context.tsx:-
'''
/* FILE STATUS: UPDATE
 * Path: frontend/src/context/auth-context.tsx
 * Action: UPDATE
 * Changes: [Added 'read:org' to GitHub scopes to potentially help with listing installations]
 */
import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Session, User, Provider } from '@supabase/supabase-js';
import { supabase } from '#/lib/supabaseClient';
import { setAuthTokenHeader, removeAuthTokenHeader } from '#/api/open-hands-axios';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  githubProviderToken: string | null;
  isLoading: boolean;
  signIn: (provider: Provider, options?: { redirectTo?: string; scopes?: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [githubProviderToken] = useState<string | null>(null); // legacy, keep surface stable
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    // No provider token storage anymore
  }, []);

  useEffect(() => {
    isMounted.current = true;
    console.log("[AuthProvider] useEffect for onAuthStateChange mounting.");

    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!isMounted.current) {
        console.log("[AuthProvider] onAuthStateChange: Unmounted, skipping update.");
        return;
      }
      console.log(`[AuthProvider] onAuthStateChange Event: ${event}`, currentSession);
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.access_token) {
        setAuthTokenHeader(currentSession.access_token);
        console.log("[AuthProvider] Axios token header SET.");
        // Ignore provider_token; we rely on GitHub App installations only.
      } else { 
        removeAuthTokenHeader();
        console.log("[AuthProvider] Axios token header REMOVED.");
        // No provider token to clear
      }
      if (isLoading) {
           console.log("[AuthProvider] Initial auth state processed by listener. Setting isLoading to false.");
           setIsLoading(false);
      }
    });
    
    return () => {
      isMounted.current = false;
      console.log("[AuthProvider] Cleanup: Unsubscribing auth listener.");
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [isLoading]);

  const signIn = useCallback(async (provider: Provider, options?: { redirectTo?: string; scopes?: string }): Promise<void> => {
    console.log(`[AuthProvider] signIn called for provider: ${provider}`);
    setIsLoading(true);

    const defaultScopes: Record<string, string> = {
        // identity only – no repo, no org scopes
        github: 'read:user user:email',
        gitlab: 'read_user'
    };
    const redirectUrl = options?.redirectTo || `${window.location.origin}/auth/callback`;
    console.log(`[AuthProvider] Using redirect URL: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          scopes: options?.scopes || defaultScopes[provider as keyof typeof defaultScopes] || '',
        },
      });
      if (error) {
        console.error(`[AuthProvider] Supabase signInWithOAuth error for ${provider}:`, error);
        setIsLoading(false);
        throw error;
      }
    } catch(err) {
        setIsLoading(false);
        console.error("[AuthProvider] Unexpected error during signIn initiation:", err);
        throw err;
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    console.log("[AuthProvider] signOut called.");
    setIsLoading(true);
    removeAuthTokenHeader();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[AuthProvider] Supabase signOut error:", error);
        setIsLoading(false);
        throw error;
      }
      console.log("[AuthProvider] Supabase signOut successful. Listener will update state.");
    } catch (error) {
      console.error("[AuthProvider] Unexpected Sign-out Error:", error);
      setIsLoading(false);
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user,
    session,
    githubProviderToken,
    isLoading,
    signIn,
    signOut
  }), [user, session, githubProviderToken, isLoading, signIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
'''