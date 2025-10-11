import { useState, useCallback } from "react";
import type { OAuthProvider } from "#/components/features/deployment/ProviderConnectButton";
import { useAuth } from "#/context/auth-context";

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:3000";

interface UseOAuthConnectionOptions {
  provider: OAuthProvider;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseOAuthConnectionReturn {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isConnecting: boolean;
  error: Error | null;
}

/**
 * Hook for managing OAuth connections to deployment providers.
 * 
 * Handles the OAuth authorization flow by opening the provider's authorization URL
 * in a popup window and waiting for the callback.
 */
export function useOAuthConnection({
  provider,
  onSuccess,
  onError,
}: UseOAuthConnectionOptions): UseOAuthConnectionReturn {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { session } = useAuth();

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      // Get authorization URL from backend
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      
      // Add Authorization header if session token is available
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const response = await fetch(`${BACKEND_BASE_URL}/api/oauth/authorize/${provider}`, {
        method: "GET",
        credentials: "include", // Include cookies for session
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to get authorization URL for ${provider}`);
      }

      const data = await response.json();
      const authUrl = data.authorization_url;

      if (!authUrl) {
        throw new Error("No authorization URL returned from server");
      }

      // Open OAuth popup
      const popup = openOAuthPopup(authUrl);

      if (!popup) {
        throw new Error("Failed to open OAuth popup. Please allow popups for this site.");
      }

      // Wait for OAuth callback
      await waitForOAuthCallback(popup);

      // Success! Token should now be stored in settings
      onSuccess?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
    } finally {
      setIsConnecting(false);
    }
  }, [provider, onSuccess, onError, session]);

  const disconnect = useCallback(async () => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      
      // Add Authorization header if session token is available
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const response = await fetch(`${BACKEND_BASE_URL}/api/oauth/disconnect/${provider}`, {
        method: "POST",
        credentials: "include",
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to disconnect from ${provider}`);
      }

      onSuccess?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
    }
  }, [provider, onSuccess, onError, session]);

  return {
    connect,
    disconnect,
    isConnecting,
    error,
  };
}

/**
 * Open OAuth authorization URL in a centered popup window.
 */
function openOAuthPopup(url: string): Window | null {
  const width = 600;
  const height = 700;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`;

  return window.open(url, "oauth_popup", features);
}

/**
 * Wait for OAuth callback to complete.
 * Monitors the popup window and resolves when it closes (indicating success)
 * or rejects if it fails.
 */
function waitForOAuthCallback(popup: Window): Promise<void> {
  return new Promise((resolve, reject) => {
    const checkInterval = setInterval(() => {
      try {
        // Check if popup is closed
        if (popup.closed) {
          clearInterval(checkInterval);
          clearTimeout(timeout);
          
          // Assume success if popup was closed (callback completed)
          // The backend will have stored the token
          resolve();
        }

        // Try to access popup location to detect redirect to callback
        // This will throw if on different origin (during OAuth flow)
        // but will succeed if back on our domain (after callback)
        try {
          const popupOrigin = new URL(popup.location.href).origin;
          const ourOrigin = window.location.origin;
          
          if (popupOrigin === ourOrigin && popup.location.pathname.includes("/oauth/callback")) {
            // Callback completed successfully
            popup.close();
            clearInterval(checkInterval);
            clearTimeout(timeout);
            resolve();
          }
        } catch {
          // Cross-origin error, still in OAuth flow
          // Continue waiting
        }
      } catch (err) {
        // Popup might be inaccessible
        // Continue waiting unless it's closed
        if (popup.closed) {
          clearInterval(checkInterval);
          clearTimeout(timeout);
          resolve();
        }
      }
    }, 500);

    // Timeout after 5 minutes
    const timeout = setTimeout(() => {
      clearInterval(checkInterval);
      if (!popup.closed) {
        popup.close();
      }
      reject(new Error("OAuth authorization timed out"));
    }, 5 * 60 * 1000);
  });
}
