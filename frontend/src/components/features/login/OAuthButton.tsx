/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/login/OAuthButton.tsx
 * Action: UPDATE
 * Lines: Added import, updated handleAuth
 * Changes: [Use new AuthContext signIn][Removed local loading/error state (handled by context)]
 */
// frontend/src/components/features/login/OAuthButton.tsx

import React from 'react';
// diff --git a/frontend/src/components/features/login/OAuthButton.tsx b/frontend/src/components/features/login/OAuthButton.tsx
// --- a/frontend/src/components/features/login/OAuthButton.tsx
// +++ b/frontend/src/components/features/login/OAuthButton.tsx
import { useAuth } from '#/context/auth-context'; // Adjust path if needed
import type { Provider } from '@supabase/supabase-js';

interface OAuthButtonProps {
  provider: Provider;
  label: string;
  icon: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function OAuthButton({
  provider,
  label,
  icon,
  className = '',
  disabled = false,
  onClick
}: OAuthButtonProps) {
  // Removed local error/loading state, use context's state
  const { signIn, isLoading } = useAuth(); // Assuming context provides error

  const handleAuth = async () => {
    // Call the onClick handler if provided (for analytics, etc.)
    if (onClick) onClick();

    // No need for try/catch here if errors are handled globally or context provides error state
    // Loading state is now managed by the AuthContext
    await signIn(provider);
  };

  // Determine button state based on context loading state
  const isButtonDisabled = disabled || isLoading;
  const buttonLabel = isLoading ? 'Connecting...' : label;

  return (
    <>
      <button
        type="button"
        onClick={handleAuth}
        disabled={isButtonDisabled}
        className={`flex w-full items-center justify-center rounded-lg border border-tertiary bg-secondary px-4 py-3 text-primary hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        aria-label={label} // Added aria-label for accessibility
      >
        <span className="mr-3 h-5 w-5 flex-shrink-0">{icon}</span> {/* Added flex-shrink-0 */}
        <span className="flex-grow text-center">{buttonLabel}</span> {/* Centered text */}
      </button>
      {/* Optionally display global auth error from context if available */}
      {/* authError && (
        <div className="mt-2 px-4 py-2 text-center text-sm text-red-500 bg-red-950/50 border border-red-900 rounded-lg">
          {authError.message}
        </div>
      )*/}
    </>
  );
}