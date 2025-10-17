import React from 'react';
import toast from 'react-hot-toast';
import type { Integration } from '#/data/integrations';

interface IntegrationCardProps extends Integration {
  connected?: boolean;
  enabled?: boolean;
  onConnect?: (provider: string) => void;
  onDisconnect?: (provider: string) => void;
  onToggleEnabled?: (provider: string, enabled: boolean) => void;
}

export function IntegrationCard({
  id,
  name,
  description,
  logoUrl,
  status,
  action,
  actionText,
  externalUrl,
  connected = false,
  enabled = true,
  onConnect,
  onDisconnect,
  onToggleEnabled,
}: IntegrationCardProps) {
  const handleAction = () => {
    if (action === 'external-link' && externalUrl) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
    } else if (action === 'connect') {
      if (isComingSoon) {
        // Show "Coming soon" toast for coming-soon integrations
        toast(`${name} integration coming soon!`, {
          position: 'top-right',
          style: {
            background: '#454545',
            border: '1px solid #717888',
            color: '#fff',
            borderRadius: '4px',
          },
        });
      } else if (connected && onDisconnect) {
        // Disconnect if already connected
        onDisconnect(id);
      } else if (!connected && onConnect) {
        // Connect if not connected
        onConnect(id);
      }
    }
  };

  const isComingSoon = status === 'coming-soon';
  const isBeta = status === 'beta';

  return (
    <div
      className={`
        relative bg-[#0f0f0f] border rounded-xl p-4 h-full flex flex-col
        transition-all duration-300
        ${
          isComingSoon
            ? 'opacity-70 border-[#151515] bg-[#0a0a0a]'
            : 'border-[#1a1a1a] hover:border-[#333] hover:transform hover:-translate-y-1 hover:shadow-lg hover:bg-[#111111]'
        }
      `}
    >
      {/* Header: Logo, Name, Badge */}
      <div className="flex items-center gap-3 mb-3">
        {/* Logo - No background box */}
        <div className="flex-shrink-0">
          <img
            src={logoUrl}
            alt={`${name} logo`}
            className="w-10 h-10 object-contain"
            onError={(e) => {
              // Fallback if image fails to load
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        {/* Name and Badge */}
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-white truncate">{name}</h3>
            
            {/* Connected Badge */}
            {connected && !isComingSoon && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase rounded bg-green-500/10 text-green-400 border border-green-500/20">
                Connected
              </span>
            )}
            
            {/* Beta Badge */}
            {isBeta && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Beta
              </span>
            )}
            
            {/* Coming Soon Badge */}
            {isComingSoon && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase rounded bg-neutral-800 text-neutral-500 border border-neutral-700">
                Coming Soon
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description - grows to fill space */}
      <p className="text-xs text-neutral-400 leading-relaxed mb-4 line-clamp-2 flex-grow">
        {description}
      </p>

      {/* Enable/Disable Toggle - only shown when connected */}
      {connected && !isComingSoon && onToggleEnabled && (
        <div className="flex items-center justify-between mb-3 px-2 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#252525]">
          <span className="text-xs text-neutral-400">MCP Tools</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleEnabled(id, !enabled);
            }}
            className={`
              relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 ease-in-out
              ${enabled ? 'bg-indigo-500' : 'bg-neutral-700'}
            `}
            role="switch"
            aria-checked={enabled}
          >
            <span
              className={`
                inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out
                ${enabled ? 'translate-x-5' : 'translate-x-1'}
              `}
            />
          </button>
        </div>
      )}

      {/* Action Button - always at bottom */}
      <button
        onClick={handleAction}
        disabled={isComingSoon}
        className={`
          w-full px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 border
          ${
            isComingSoon
              ? 'bg-[#0a0a0a] text-neutral-700 border-[#1a1a1a] cursor-not-allowed'
              : action === 'external-link'
                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/15 hover:border-blue-500/30'
                : connected
                  ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/15 hover:border-red-500/30'
                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/15 hover:border-indigo-500/30'
          }
        `}
      >
        {action === 'external-link' && !isComingSoon && (
          <span className="inline-flex items-center justify-center gap-1.5">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            {actionText}
          </span>
        )}
        {action === 'connect' && connected && !isComingSoon && (
          <span className="inline-flex items-center justify-center gap-1.5">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            Disconnect
          </span>
        )}
        {action === 'connect' && !connected && (
          <span className="inline-flex items-center justify-center gap-1.5">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            {actionText}
          </span>
        )}
      </button>
    </div>
  );
}
