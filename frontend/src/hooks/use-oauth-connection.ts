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

    // Open popup immediately to avoid popup blockers
    // (must be in direct response to user click)
    const popup = openOAuthPopup("about:blank");
    
    if (!popup) {
      setIsConnecting(false);
      const error = new Error("Failed to open OAuth popup. Please allow popups for this site.");
      setError(error);
      onError?.(error);
      return;
    }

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
        popup.close(); // Close popup on error
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to get authorization URL for ${provider}`);
      }

      const data = await response.json();
      const authUrl = data.authorization_url;

      if (!authUrl) {
        popup.close(); // Close popup on error
        throw new Error("No authorization URL returned from server");
      }

      // Navigate popup to authorization URL
      popup.location.href = authUrl;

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
 * Listens for postMessage from oauth-success or oauth-error pages.
 * Also monitors popup closure (user canceled).
 */
function waitForOAuthCallback(popup: Window): Promise<void> {
  return new Promise((resolve, reject) => {
    let isResolved = false;

    // Listen for postMessage from OAuth success/error pages
    const messageHandler = (event: MessageEvent) => {
      // Verify message is from our origin
      if (event.origin !== window.location.origin) {
        return;
      }

      // Check for OAuth success/error messages
      if (event.data?.type === "oauth_success") {
        if (!isResolved) {
          isResolved = true;
          cleanup();
          resolve();
        }
      } else if (event.data?.type === "oauth_error") {
        if (!isResolved) {
          isResolved = true;
          cleanup();
          reject(new Error(event.data.error || "OAuth authorization failed"));
        }
      }
    };

    // Check if popup is closed (user canceled)
    const checkInterval = setInterval(() => {
      if (popup.closed && !isResolved) {
        isResolved = true;
        cleanup();
        // If popup closed without success message, assume user canceled
        reject(new Error("Authorization canceled by user"));
      }
    }, 500);

    // Timeout after 5 minutes
    const timeout = setTimeout(() => {
      if (!isResolved) {
        isResolved = true;
        cleanup();
        if (!popup.closed) {
          popup.close();
        }
        reject(new Error("OAuth authorization timed out"));
      }
    }, 5 * 60 * 1000);

    // Cleanup function
    const cleanup = () => {
      window.removeEventListener("message", messageHandler);
      clearInterval(checkInterval);
      clearTimeout(timeout);
    };

    // Add message listener
    window.addEventListener("message", messageHandler);
  });
}
