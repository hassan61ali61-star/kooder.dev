/* FILE STATUS: NEW
 * Path: frontend/src/components/features/login/GitLabButton.tsx
 * Action: CREATE
 */
import React from 'react';
import { OAuthButton } from './OAuthButton'; // Adjust path if needed

interface GitLabButtonProps {
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function GitLabButton({ className, disabled, onClick }: GitLabButtonProps) {
  // Placeholder for GitLab SVG Icon - Replace with actual SVG
  const gitlabIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="currentColor"
       // Add path data for GitLab logo here
       // Example path (replace with accurate one):
      d="M23.81 7.51l-1.69-5.13a1.18 1.18 0 00-1.1-.8H3a1.18 1.18 0 00-1.1.8L.19 7.51a1.18 1.18 0 00.29 1.32l11 11.61a.59.59 0 00.9 0l11-11.61a1.18 1.18 0 00.33-1.32zM8.28 14.3l-1.8-5.5L12 15.15l5.52-6.35-1.8 5.5z"
    >
     {/* Correct GitLab SVG path data needed here */}
     <path d="M23.81 7.51l-1.69-5.13a1.18 1.18 0 00-1.1-.8H3a1.18 1.18 0 00-1.1.8L.19 7.51a1.18 1.18 0 00.29 1.32l11 11.61a.59.59 0 00.9 0l11-11.61a1.18 1.18 0 00.33-1.32zM8.28 14.3l-1.8-5.5L12 15.15l5.52-6.35-1.8 5.5z" />
    </svg>
  );

  return (
    <OAuthButton
      provider="gitlab"
      label="Continue with GitLab"
      icon={gitlabIcon}
      className={className}
      disabled={disabled}
      onClick={onClick}
    />
  );
}