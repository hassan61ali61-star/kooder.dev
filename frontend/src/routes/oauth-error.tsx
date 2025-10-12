import { useEffect } from "react";
import { useSearchParams } from "react-router";

/**
 * OAuth Error Page
 * 
 * This page is shown in the OAuth popup after failed authorization.
 * It displays the error and automatically closes the popup.
 */
export default function OAuthError() {
  const [searchParams] = useSearchParams();
  const provider = searchParams.get("provider") || "provider";
  const error = searchParams.get("error") || "unknown_error";

  useEffect(() => {
    // Send error message to parent window (opener)
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(
        {
          type: "oauth_error",
          provider: provider,
          error: error,
        },
        window.location.origin
      );
    }

    // Close popup after 3 seconds to allow user to read error
    setTimeout(() => {
      window.close();
    }, 3000);
  }, [provider, error]);

  const errorMessages: Record<string, string> = {
    token_exchange_failed: "Failed to exchange authorization code for token",
    state_mismatch: "Invalid state parameter (potential security issue)",
    missing_code: "Authorization code not received",
    unknown_error: "An unknown error occurred",
  };

  const errorMessage = errorMessages[error] || errorMessages.unknown_error;

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
      <div className="text-center max-w-md px-4">
        <div className="mb-4">
          <svg
            className="w-16 h-16 mx-auto text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold text-white mb-2">
          Connection Failed
        </h1>
        <p className="text-neutral-400 mb-2">
          Failed to connect {provider.charAt(0).toUpperCase() + provider.slice(1)} to your account.
        </p>
        <p className="text-red-400 text-sm mb-4">
          {errorMessage}
        </p>
        <p className="text-neutral-500 text-sm">
          This window will close automatically...
        </p>
      </div>
    </div>
  );
}
