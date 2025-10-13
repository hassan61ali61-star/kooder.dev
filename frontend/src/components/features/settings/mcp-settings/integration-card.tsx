import React from 'react';
import toast from 'react-hot-toast';
import type { Integration } from '#/data/integrations';

interface IntegrationCardProps extends Integration {}

export function IntegrationCard({
  name,
  description,
  logoUrl,
  status,
  action,
  actionText,
  externalUrl,
}: IntegrationCardProps) {
  const handleAction = () => {
    if (action === 'external-link' && externalUrl) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
    } else {
      // Show "Coming soon" toast for all connect buttons
      toast(`${name} integration coming soon!`, {
        position: 'top-right',
        style: {
          background: '#454545',
          border: '1px solid #717888',
          color: '#fff',
          borderRadius: '4px',
        },
      });
    }
  };

  const isComingSoon = status === 'coming-soon';
  const isBeta = status === 'beta';

  return (
    <div
      className={`
        relative bg-[#0f0f0f] border rounded-xl p-5
        transition-all duration-300
        ${
          isComingSoon
            ? 'opacity-70 border-[#151515] bg-[#0a0a0a]'
            : 'border-[#1a1a1a] hover:border-[#333] cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#111111]'
        }
      `}
    >
      {/* Header: Logo, Name, Badge, Button */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          {/* Logo */}
          <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-black border border-[#1a1a1a] flex-shrink-0 overflow-hidden">
            <img
              src={logoUrl}
              alt={`${name} logo`}
              className="w-8 h-8 object-contain"
              onError={(e) => {
                // Fallback if image fails to load
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          {/* Name and Badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-semibold text-white">{name}</h3>
            
            {/* Beta Badge */}
            {isBeta && (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Beta
              </span>
            )}
            
            {/* Coming Soon Badge */}
            {isComingSoon && (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded bg-neutral-800 text-neutral-500 border border-neutral-700">
                Coming Soon
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAction}
          disabled={isComingSoon}
          className={`
            px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border flex-shrink-0
            ${
              isComingSoon
                ? 'bg-[#0a0a0a] text-neutral-700 border-[#1a1a1a] cursor-not-allowed'
                : action === 'external-link'
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/15 hover:border-blue-500/30'
                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/15 hover:border-indigo-500/30'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {action === 'external-link' && !isComingSoon && (
            <span className="inline-flex items-center gap-1">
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
          {action === 'connect' && (
            <span className="inline-flex items-center gap-1">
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

      {/* Description */}
      <p className="text-sm text-neutral-400 leading-relaxed">{description}</p>
    </div>
  );
}
