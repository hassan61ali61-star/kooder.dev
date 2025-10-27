import React from 'react';
import { Link } from 'react-router';
import { XCircle, AlertTriangle } from 'lucide-react';

interface OAuthReconnectBannerProps {
  providersNeedingReconnection: string[];
  onDismiss?: () => void;
}

export function OAuthReconnectBanner({ 
  providersNeedingReconnection,
  onDismiss 
}: OAuthReconnectBannerProps) {
  if (providersNeedingReconnection.length === 0) {
    return null;
  }

  const providerNames = providersNeedingReconnection.map(p => {
    // Capitalize first letter
    return p.charAt(0).toUpperCase() + p.slice(1);
  }).join(', ');

  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4 flex items-start gap-3">
      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
      
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-1">
          OAuth Connection Expired
        </h3>
        <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
          The following integrations require reconnection: <strong>{providerNames}</strong>
        </p>
        <Link
          to="/settings/mcp"
          className="inline-flex items-center px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-md transition-colors"
        >
          Reconnect Now
        </Link>
      </div>
      
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200 transition-colors"
          aria-label="Dismiss"
        >
          <XCircle className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
