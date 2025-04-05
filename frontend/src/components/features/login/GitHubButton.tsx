/* FILE STATUS: REFERENCE
 * Path: frontend/src/components/features/login/GitHubButton.tsx
 * Action: REFERENCE_ONLY
 * Purpose: Confirming no changes needed here based on current issue.
 */
import React from 'react';
import { OAuthButton } from './OAuthButton'; // Adjust path if needed
import GitHubLogo from '#/assets/branding/github-logo.svg?react'; // Adjust path if needed

interface GitHubButtonProps {
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function GitHubButton({ className, disabled, onClick }: GitHubButtonProps) {
  // This component correctly passes the onClick prop down.
  // The actual signIn logic is attached in the LoginPage component.
  return (
    <OAuthButton
      provider="github"
      label="Continue with GitHub"
      icon={<GitHubLogo width={20} height={20} />}
      className={className}
      disabled={disabled}
      onClick={onClick} // Pass the onClick handler received from LoginPage
    />
  );
}