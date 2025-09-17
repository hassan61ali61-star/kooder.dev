/* eslint-disable @typescript-eslint/no-shadow */
/* FILE STATUS: NEW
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
