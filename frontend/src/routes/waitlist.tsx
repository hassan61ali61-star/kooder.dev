import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { BrandButton } from "#/components/features/settings/brand-button";
import {
  displaySuccessToast,
  displayErrorToast,
} from "#/utils/custom-toast-handlers";
import WaitlistService from "#/api/waitlist";

export default function Waitlist() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [projectType, setProjectType] = useState("");
  const [useCase, setUseCase] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill email if passed via query params
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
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

    if (!referralSource) {
      setError("Please select how you heard about us.");
      setIsLoading(false);
      return;
    }

    if (!projectType) {
      setError("Please select your project type.");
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
        useCase.trim() || undefined,
        referralSource,
        projectType
      );

      if (response.already_exists) {
        displaySuccessToast("You're already on the waitlist! We'll notify you once approved.");
        // Go to pending page
        setTimeout(() => navigate('/waitlist-pending'), 1500);
      } else {
        displaySuccessToast("Successfully joined the waitlist! We'll review your request shortly.");
        // Clear form and go to pending page
        setEmail("");
        setReferralSource("");
        setProjectType("");
        setUseCase("");
        setTimeout(() => navigate('/waitlist-pending'), 1500);
      }
      
    } catch (error) {
      let message = "Failed to join the waitlist. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      setError(message);
      displayErrorToast(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-8 rounded-xl bg-neutral-900/50 p-10 backdrop-blur-sm shadow-2xl border border-neutral-700">
        <div className="text-center">
          <div className="mx-auto w-32 transition-transform hover:scale-105">
            <KooderLogo width={128} height={88} />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Request Access
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Join our waitlist and we'll notify you when you're approved
          </p>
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
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="referral-source"
              className="block text-sm font-medium text-gray-300"
            >
              How did you hear about us?
            </label>
            <select
              id="referral-source"
              name="referral-source"
              required
              value={referralSource}
              onChange={(e) => setReferralSource(e.target.value)}
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 pr-10 text-white shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
              }}
            >
              <option value="" disabled>Select an option...</option>
              <option value="linkedin">LinkedIn</option>
              <option value="x-twitter">X (Twitter)</option>
              <option value="product-hunt">Product Hunt</option>
              <option value="hacker-news">Hacker News</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="project-type"
              className="block text-sm font-medium text-gray-300"
            >
              What type of project will you work on?
            </label>
            <select
              id="project-type"
              name="project-type"
              required
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 pr-10 text-white shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
              }}
            >
              <option value="" disabled>Select an option...</option>
              <option value="new-project">Building a new project</option>
              <option value="existing-project">Working on existing project</option>
              <option value="both">Both new and existing projects</option>
            </select>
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
              className="mt-1 block w-full appearance-none rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200"
              placeholder="e.g., Refactoring legacy code, generating unit tests, building new features..."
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
              {isLoading ? "Submitting..." : "Request Access"}
            </BrandButton>
          </div>

          <div className="text-center mt-4">
            <p className="text-xs text-gray-500 mb-2">
              Already have access?
            </p>
            <a
              href="/login"
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Sign In →
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}