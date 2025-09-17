/* eslint-disable @typescript-eslint/no-shadow */
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { BrandButton } from "#/components/features/settings/brand-button";
import {
  displaySuccessToast,
  displayErrorToast,
} from "#/utils/custom-toast-handlers";
import WaitlistService from "#/api/waitlist";
import { useAuth } from "#/context/auth-context";

export default function Waitlist() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, session } = useAuth();
  const [email, setEmail] = useState("");
  const [useCase, setUseCase] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState<"authenticated" | "access" | "error" | null>(null);

  // Check URL params and set appropriate message
  useEffect(() => {
    const message = searchParams.get('message');
    if (message) {
      setShowMessage(true);
      setMessageType(message as "authenticated" | "access" | "error");
    }
    
    // Pre-fill email if user is authenticated or if stored in session
    if (user?.email) {
      setEmail(user.email);
    } else {
      const pendingEmail = sessionStorage.getItem("pending_user_email");
      if (pendingEmail) {
        setEmail(pendingEmail);
        sessionStorage.removeItem("pending_user_email");
      }
    }
  }, [searchParams, user]);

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
    
    // Use case is optional but recommended
    if (useCase && useCase.trim().length < 10) {
      setError("Please provide a bit more detail about your use case (at least 10 characters).");
      setIsLoading(false);
      return;
    }

    try {
      const response = await WaitlistService.submitToWaitlist(
        email, 
        useCase.trim() || undefined
      );

      if (response.already_exists) {
        displaySuccessToast("You're already on the waitlist! We'll keep you updated.");
      } else {
        displaySuccessToast("Successfully joined the waitlist! We will be in touch.");
      }

      setEmail("");
      setUseCase("");

      // Navigate to pending page
      setTimeout(() => {
        navigate('/waitlist-pending');
      }, 1500);
      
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

  const renderMessage = () => {
    if (!showMessage || !messageType) return null;

    const messages = {
      authenticated: {
        title: "🎉 Account Created Successfully!",
        text: "Welcome to Kooder! Please join our waitlist to request access.",
        style: "bg-green-900/50 border-green-700 text-green-300"
      },
      access: {
        title: "🔐 Access Required",
        text: "Your account needs approval. Please join our waitlist.",
        style: "bg-blue-900/50 border-blue-700 text-blue-300"
      },
      error: {
        title: "⚠️ Authentication Complete",
        text: "There was an issue checking your access. Please join the waitlist.",
        style: "bg-yellow-900/50 border-yellow-700 text-yellow-300"
      }
    };

    const msg = messages[messageType];
    return (
      <div className={`mt-4 p-4 border rounded-lg ${msg.style}`}>
        <p className="text-sm font-semibold">{msg.title}</p>
        <p className="text-sm mt-1">{msg.text}</p>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm animate-fade-in shadow-2xl border border-neutral-700">
        <div className="text-center">
          <div className="mx-auto w-32 transition-transform hover:scale-105">
            <KooderLogo width={128} height={88} />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Join the Waitlist
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {user ? "Complete your access request" : "Get on the list. We're granting access to Kooder daily."}
          </p>

          {renderMessage()}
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
              disabled={!!user?.email} // Disable if we have authenticated user email
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="you@example.com"
            />
            {user?.email && (
              <p className="mt-1 text-xs text-gray-500">
                Using your authenticated email address
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="use-case"
              className="block text-sm font-medium text-gray-300"
            >
              How do you plan to use Kooder? 
              <span className="text-gray-500 ml-1 text-xs">(Optional but helps us prioritize)</span>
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
              onClick={() => {
                // If user is authenticated, go home. Otherwise, go to login
                navigate(user ? "/" : "/login");
              }}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {user ? "Return Home" : "Back to Login"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}