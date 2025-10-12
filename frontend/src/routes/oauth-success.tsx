import { useEffect } from "react";
import { useSearchParams } from "react-router";

/**
 * OAuth Success Page
 * 
 * This page is shown in the OAuth popup after successful authorization.
 * It automatically closes the popup and signals to the parent window.
 */
export default function OAuthSuccess() {
  const [searchParams] = useSearchParams();
  const provider = searchParams.get("provider") || "provider";

  useEffect(() => {
    // Send success message to parent window (opener)
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(
        {
          type: "oauth_success",
          provider: provider,
        },
        window.location.origin
      );
    }

    // Close popup after a short delay
    setTimeout(() => {
      window.close();
    }, 500);
  }, [provider]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
      <div className="text-center">
        <div className="mb-4">
          <svg
            className="w-16 h-16 mx-auto text-green-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold text-white mb-2">
          Successfully Connected!
        </h1>
        <p className="text-neutral-400">
          {provider.charAt(0).toUpperCase() + provider.slice(1)} has been connected to your account.
        </p>
        <p className="text-neutral-500 text-sm mt-4">
          This window will close automatically...
        </p>
      </div>
    </div>
  );
}
