import { useState, useCallback } from "react";
import { useAuth } from "#/context/auth-context";

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:3000";

interface UseMcpOAuthOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseMcpOAuthReturn {
  connect: (provider: string) => Promise<void>;
  disconnect: (provider: string) => Promise<void>;
  isConnecting: boolean;
  error: Error | null;
}

/**
 * Hook for managing OAuth connections to MCP integration providers.
 * 
 * Handles the OAuth authorization flow by redirecting to the provider's authorization URL
 * (full page redirect, similar to Claude's approach).
 * 
 * For non-OAuth providers (like Context7), directly enables/disables the integration
 * without requiring OAuth authentication.
 * 
 * After the OAuth callback completes, the user is redirected back to the MCP settings page
 * with success/error query parameters.
 */
export function useMcpOAuth({
  onSuccess,
  onError,
}: UseMcpOAuthOptions): UseMcpOAuthReturn {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { session } = useAuth();

  const connect = useCallback(async (provider: string) => {
    if (!provider) {
      const error = new Error("Provider is required for OAuth connection");
      setError(error);
      onError?.(error);
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Handle non-OAuth providers (like Context7)
      const NON_OAUTH_PROVIDERS = ['context7'];
      if (NON_OAUTH_PROVIDERS.includes(provider)) {
        const headers: HeadersInit = {
          "Content-Type": "application/json",
        };
        
        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }

        const response = await fetch(`${BACKEND_BASE_URL}/api/oauth/enable/${provider}`, {
          method: "POST",
          credentials: "include",
          headers,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || `Failed to enable ${provider}`);
        }

        // Success! Call onSuccess callback
        onSuccess?.();
        setIsConnecting(false);
        return;
      }

      // Handle OAuth providers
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

      // Redirect current page to authorization URL (like Claude does)
      window.location.href = authUrl;
      
      // Note: Execution stops here as page redirects
      // Backend callback will redirect back to /settings/mcp with oauth_success/oauth_error params
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
      setIsConnecting(false);
    }
  }, [onSuccess, onError, session]);

  const disconnect = useCallback(async (provider: string) => {
    if (!provider) {
      const error = new Error("Provider is required for OAuth disconnection");
      setError(error);
      onError?.(error);
      return;
    }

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
  }, [onSuccess, onError, session]);

  return {
    connect,
    disconnect,
    isConnecting,
    error,
  };
}
