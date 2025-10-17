import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import { useSettings } from "#/hooks/query/use-settings";
import { useDeleteMcpServer } from "#/hooks/mutation/use-delete-mcp-server";
import { useAddMcpServer } from "#/hooks/mutation/use-add-mcp-server";
import { useUpdateMcpServer } from "#/hooks/mutation/use-update-mcp-server";
import { I18nKey } from "#/i18n/declaration";
import { MCPServerList } from "#/components/features/settings/mcp-settings/mcp-server-list";
import { MCPServerForm } from "#/components/features/settings/mcp-settings/mcp-server-form";
import { ConfirmationModal } from "#/components/shared/modals/confirmation-modal";
import { BrandButton } from "#/components/features/settings/brand-button";
import { MCPConfig } from "#/types/settings";
import { IntegrationCarousel } from "#/components/features/settings/mcp-settings/integration-carousel";
import { integrations } from "#/data/integrations";
import { useMcpConnectionStatus } from "#/hooks/use-mcp-connection-status";
import { useMcpOAuth } from "#/hooks/use-mcp-oauth";
import { useAuth } from "#/context/auth-context";

type MCPServerType = "sse" | "stdio" | "shttp";

interface MCPServerConfig {
  id: string;
  type: MCPServerType;
  name?: string;
  url?: string;
  api_key?: string;
  command?: string;
  args?: string[];
  env?: Record<string, string>;
}

function MCPSettingsScreen() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const { data: settings, isLoading } = useSettings();
  const { mutate: deleteMcpServer } = useDeleteMcpServer();
  const { mutate: addMcpServer } = useAddMcpServer();
  const { mutate: updateMcpServer } = useUpdateMcpServer();

  const [view, setView] = useState<"list" | "add" | "edit">("list");
  const [editingServer, setEditingServer] = useState<MCPServerConfig | null>(
    null,
  );
  const [confirmationModalIsVisible, setConfirmationModalIsVisible] =
    useState(false);
  const [serverToDelete, setServerToDelete] = useState<string | null>(null);

  // OAuth connection status and handlers
  const { data: connectionStatus, refetch: refetchConnectionStatus } = useMcpConnectionStatus();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Track which provider was just connected for success toast
  const [lastConnectedProvider, setLastConnectedProvider] = useState<string | null>(null);
  
  // Create OAuth hook (provider is passed to connect/disconnect methods)
  const mcpOAuth = useMcpOAuth({
    onSuccess: () => {
      // Show success toast for non-OAuth providers (like Context7)
      if (lastConnectedProvider) {
        toast.success(`Successfully connected ${lastConnectedProvider}!`, {
          position: 'top-right',
        });
        setLastConnectedProvider(null);
      }
      refetchConnectionStatus();
    },
    onError: (error) => {
      setLastConnectedProvider(null);
      toast.error(error.message, {
        position: 'top-right',
      });
    },
  });

  // Handle OAuth callback (success or error)
  useEffect(() => {
    const oauthSuccess = searchParams.get("oauth_success");
    const oauthError = searchParams.get("oauth_error");
    const provider = searchParams.get("provider");

    if (oauthSuccess === "true" && provider) {
      toast.success(`Successfully connected ${provider}!`, {
        position: 'top-right',
      });
      // Refresh connection status
      refetchConnectionStatus();
      // Clean URL parameters
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("oauth_success");
      newSearchParams.delete("provider");
      setSearchParams(newSearchParams, { replace: true });
    } else if (oauthError && provider) {
      const errorMessages: Record<string, string> = {
        invalid_state: "OAuth state validation failed. Please try again.",
        not_configured: "OAuth is not configured for this provider.",
        token_exchange_failed: "Failed to exchange authorization code. Please try again.",
      };
      const message = errorMessages[oauthError] || `Failed to connect ${provider}. Please try again.`;
      toast.error(message, {
        position: 'top-right',
      });
      // Clean URL parameters
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("oauth_error");
      newSearchParams.delete("provider");
      setSearchParams(newSearchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, refetchConnectionStatus]);

  const mcpConfig: MCPConfig = settings?.MCP_CONFIG || {
    sse_servers: [],
    stdio_servers: [],
    shttp_servers: [],
  };

  // Convert servers to a unified format for display
  const allServers: MCPServerConfig[] = [
    ...mcpConfig.sse_servers.map((server, index) => ({
      id: `sse-${index}`,
      type: "sse" as const,
      url: typeof server === "string" ? server : server.url,
      api_key: typeof server === "object" ? server.api_key : undefined,
    })),
    ...mcpConfig.stdio_servers.map((server, index) => ({
      id: `stdio-${index}`,
      type: "stdio" as const,
      name: server.name,
      command: server.command,
      args: server.args,
      env: server.env,
    })),
    ...mcpConfig.shttp_servers.map((server, index) => ({
      id: `shttp-${index}`,
      type: "shttp" as const,
      url: typeof server === "string" ? server : server.url,
      api_key: typeof server === "object" ? server.api_key : undefined,
    })),
  ];

  const handleAddServer = (serverConfig: MCPServerConfig) => {
    addMcpServer(serverConfig, {
      onSuccess: () => {
        setView("list");
      },
    });
  };

  const handleEditServer = (serverConfig: MCPServerConfig) => {
    updateMcpServer(
      {
        serverId: serverConfig.id,
        server: serverConfig,
      },
      {
        onSuccess: () => {
          setView("list");
        },
      },
    );
  };

  const handleDeleteServer = (serverId: string) => {
    deleteMcpServer(serverId, {
      onSuccess: () => {
        setConfirmationModalIsVisible(false);
      },
    });
  };

  const handleEditClick = (server: MCPServerConfig) => {
    setEditingServer(server);
    setView("edit");
  };

  const handleDeleteClick = (serverId: string) => {
    setServerToDelete(serverId);
    setConfirmationModalIsVisible(true);
  };

  const handleConfirmDelete = () => {
    if (serverToDelete) {
      handleDeleteServer(serverToDelete);
      setServerToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setConfirmationModalIsVisible(false);
    setServerToDelete(null);
  };

  // Handle OAuth connection
  const handleConnect = (provider: string) => {
    // Store provider name for success toast (used by non-OAuth providers like Context7)
    setLastConnectedProvider(provider);
    // Trigger OAuth flow - this will redirect the page for OAuth providers
    // For non-OAuth providers (Context7), this will enable directly and call onSuccess
    mcpOAuth.connect(provider);
  };

  // Handle OAuth disconnection
  const handleDisconnect = async (provider: string) => {
    // Provider is now passed directly to the disconnect method
    await mcpOAuth.disconnect(provider);
    // Refresh connection status
    refetchConnectionStatus();
    toast.success(`Disconnected ${provider}`, {
      position: 'top-right',
    });
  };

  // Handle MCP toggle enable/disable
  const handleToggleEnabled = async (provider: string, enabled: boolean) => {
    const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:3000";
    
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const response = await fetch(
        `${BACKEND_BASE_URL}/api/oauth/toggle-enabled/${provider}?enabled=${enabled}`,
        {
          method: "POST",
          credentials: "include",
          headers,
        }
      );

      if (response.ok) {
        // Refresh connection status to reflect the change
        refetchConnectionStatus();
        toast.success(
          enabled ? `${provider} MCP tools enabled` : `${provider} MCP tools disabled`,
          { position: 'top-right' }
        );
      } else {
        throw new Error("Failed to toggle MCP status");
      }
    } catch (error) {
      toast.error(`Failed to ${enabled ? 'enable' : 'disable'} ${provider}`, {
        position: 'top-right',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="px-11 py-9 flex flex-col gap-5">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 rounded w-1/4 mb-4" />
          <div className="h-4 bg-gray-300 rounded w-1/2 mb-8" />
          <div className="h-10 bg-gray-300 rounded w-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-11 py-9 flex flex-col gap-5">
      {view === "list" && (
        <>
          {/* Built-in Integrations Section */}
          <div className="mb-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white mb-2">
                Built-in Integrations
              </h2>
              <p className="text-sm text-neutral-400">
                Connect to external services through MCP servers
              </p>
            </div>

            {/* Integration Carousel */}
            <IntegrationCarousel
              integrations={integrations}
              connectionStatus={connectionStatus || {}}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onToggleEnabled={handleToggleEnabled}
            />
          </div>

          {/* Divider */}
          <div className="border-t border-neutral-800 my-4" />

          {/* MCP Servers Section */}
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-white mb-2">
              MCP Servers
            </h2>
            <p className="text-sm text-neutral-400 mb-4">
              Manage Model Context Protocol server connections
            </p>
          </div>

          <BrandButton
            testId="add-mcp-server-button"
            type="button"
            variant="primary"
            onClick={() => setView("add")}
            isDisabled={isLoading}
          >
            {t(I18nKey.SETTINGS$MCP_ADD_SERVER)}
          </BrandButton>
          <MCPServerList
            servers={allServers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        </>
      )}

      {view === "add" && (
        <MCPServerForm
          mode="add"
          existingServers={allServers}
          onSubmit={handleAddServer}
          onCancel={() => setView("list")}
        />
      )}

      {view === "edit" && editingServer && (
        <MCPServerForm
          mode="edit"
          server={editingServer}
          existingServers={allServers}
          onSubmit={handleEditServer}
          onCancel={() => {
            setView("list");
            setEditingServer(null);
          }}
        />
      )}

      {confirmationModalIsVisible && (
        <ConfirmationModal
          text={t(I18nKey.SETTINGS$MCP_CONFIRM_DELETE)}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
}

export default MCPSettingsScreen;