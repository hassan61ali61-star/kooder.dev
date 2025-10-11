import React from "react";
import { ProviderConnectButton, type OAuthProvider } from "./ProviderConnectButton";

export interface ProviderStatus {
  connected: boolean;
  username?: string;
  email?: string;
  lastConnected?: string;
}

interface ProviderCardProps {
  provider: OAuthProvider;
  name: string;
  description: string;
  icon?: React.ReactNode;
  status?: ProviderStatus;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

export function ProviderCard({
  provider,
  name,
  description,
  icon,
  status,
  onConnect,
  onDisconnect,
  onError,
}: ProviderCardProps) {
  const isConnected = status?.connected ?? false;

  return (
    <div className="rounded-lg border border-neutral-700 bg-neutral-900 p-6 shadow-sm">
      {/* Provider Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {icon && <div className="flex h-10 w-10 items-center justify-center">{icon}</div>}
          <div>
            <h3 className="text-lg font-semibold text-neutral-100">{name}</h3>
            <p className="mt-1 text-sm text-neutral-400">{description}</p>
          </div>
        </div>
        
        {/* Connection Status Badge */}
        {isConnected && (
          <div className="flex items-center gap-2 rounded-full bg-green-900/30 px-3 py-1 text-xs font-medium text-green-400 border border-green-700">
            <div className="h-2 w-2 rounded-full bg-green-500"></div>
            Connected
          </div>
        )}
      </div>

      {/* Connected Info */}
      {isConnected && status && (
        <div className="mt-4 rounded-md bg-neutral-800 p-3">
          {status.username && (
            <div className="text-sm text-neutral-300">
              <span className="font-medium">Username:</span> {status.username}
            </div>
          )}
          {status.email && (
            <div className="mt-1 text-sm text-neutral-300">
              <span className="font-medium">Email:</span> {status.email}
            </div>
          )}
          {status.lastConnected && (
            <div className="mt-1 text-xs text-neutral-500">
              Last connected: {new Date(status.lastConnected).toLocaleString()}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-4">
        {!isConnected ? (
          <ProviderConnectButton
            provider={provider}
            label={name}
            icon={icon}
            onConnect={onConnect}
            onError={onError}
            className="w-full"
          />
        ) : (
          <button
            type="button"
            onClick={onDisconnect}
            className="w-full rounded-lg border border-red-700 bg-red-900/30 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/50"
            aria-label={`Disconnect from ${name}`}
          >
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}
