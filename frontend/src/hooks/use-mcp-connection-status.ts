import { useQuery } from "@tanstack/react-query";
import { useAuth } from "#/context/auth-context";

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:3000";

// Supported OAuth providers and non-OAuth MCP integrations
const OAUTH_PROVIDERS = ["figma", "linear", "netlify", "notion", "stripe", "supabase", "vercel", "sentry", "context7"] as const;
type OAuthProvider = typeof OAUTH_PROVIDERS[number];

interface ConnectionStatus {
  provider: string;
  connected: boolean;
  enabled: boolean;  // Whether MCP tools are enabled for this provider
  user_info?: Record<string, any>;
  connected_at?: number;
}

/**
 * Hook to check connection status for all MCP integrations.
 * Returns a map of provider -> {connected, enabled}.
 * 
 * This hook queries the backend OAuth status endpoint for each supported provider,
 * including both OAuth providers (Figma, Notion, etc.) and non-OAuth integrations (Context7).
 */
export function useMcpConnectionStatus() {
  const { session } = useAuth();

  const query = useQuery({
    queryKey: ["mcp-connection-status"],
    queryFn: async () => {
      const statusMap: Record<string, { connected: boolean; enabled: boolean }> = {};

      // Query each provider's connection status
      await Promise.all(
        OAUTH_PROVIDERS.map(async (provider) => {
          try {
            const headers: HeadersInit = {
              "Content-Type": "application/json",
            };

            if (session?.access_token) {
              headers["Authorization"] = `Bearer ${session.access_token}`;
            }

            const response = await fetch(
              `${BACKEND_BASE_URL}/api/oauth/status/${provider}`,
              {
                method: "GET",
                credentials: "include",
                headers,
              }
            );

            if (response.ok) {
              const data: ConnectionStatus = await response.json();
              statusMap[provider] = {
                connected: data.connected,
                enabled: data.enabled ?? true,  // Default to true if not present
              };
            } else {
              // If status check fails, assume not connected
              statusMap[provider] = { connected: false, enabled: true };
            }
          } catch (error) {
            // On error, assume not connected
            statusMap[provider] = { connected: false, enabled: true };
          }
        })
      );

      return statusMap;
    },
    enabled: !!session?.access_token,
    staleTime: 1000 * 10, // 10 seconds - allow quick refresh after OAuth connections
    gcTime: 1000 * 60 * 10, // 10 minutes
    retry: 1,
    refetchOnWindowFocus: true, // Refetch when user returns to tab after OAuth
    meta: {
      disableToast: true, // Don't show error toasts for status checks
    },
  });

  return query;
}
