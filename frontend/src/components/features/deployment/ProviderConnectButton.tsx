import React from "react";
import { useOAuthConnection } from "#/hooks/use-oauth-connection";

export type OAuthProvider = "netlify" | "figma" | "stripe" | "supabase";

interface ProviderConnectButtonProps {
  provider: OAuthProvider;
  label: string;
  icon?: React.ReactNode;
  className?: string;
  onConnect?: () => void;
  onError?: (error: Error) => void;
}

export function ProviderConnectButton({
  provider,
  label,
  icon,
  className = "",
  onConnect,
  onError,
}: ProviderConnectButtonProps) {
  const { connect, isConnecting } = useOAuthConnection({
    provider,
    onSuccess: onConnect,
    onError,
  });

  const handleConnect = async () => {
    await connect();
  };

  const buttonLabel = isConnecting ? "Connecting..." : `Connect ${label}`;

  return (
    <button
      type="button"
      onClick={handleConnect}
      disabled={isConnecting}
      className={`flex items-center justify-center gap-2 rounded-lg border border-neutral-600 bg-neutral-800 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      aria-label={`Connect to ${label}`}
    >
      {icon && <span className="h-4 w-4 flex-shrink-0">{icon}</span>}
      <span>{buttonLabel}</span>
    </button>
  );
}
