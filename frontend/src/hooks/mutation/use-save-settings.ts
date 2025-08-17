/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/mutation/use-save-settings.ts
 * Action: REPLACE
 * Changes: [Fixed MCP_CONFIG comparison and tracking]
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import posthog from "posthog-js";
import OpenHands from '#/api/open-hands';
// Import frontend type (uppercase keys) and API type (snake_case keys)
import { PostSettings, PostApiSettings } from '#/types/settings';
import { useSettings } from '../query/use-settings';

// Helper function maps frontend structure to API structure
const mapFrontendToApi = (frontendSettings: Partial<PostSettings>): Partial<PostApiSettings> => {
    const llmApiKeyToSend = frontendSettings.LLM_API_KEY === ""
        ? ""
        : frontendSettings.LLM_API_KEY?.trim()
            ? frontendSettings.LLM_API_KEY.trim()
            : undefined;

    // Explicitly define the target type
    const apiSettings: Partial<PostApiSettings> = {
        llm_model: frontendSettings.LLM_MODEL,
        llm_base_url: frontendSettings.LLM_BASE_URL,
        agent: frontendSettings.AGENT,
        language: frontendSettings.LANGUAGE,
        confirmation_mode: frontendSettings.CONFIRMATION_MODE,
        security_analyzer: frontendSettings.SECURITY_ANALYZER,
        llm_api_key: llmApiKeyToSend,
        // Ensure type compatibility: remoteRuntimeResourceFactor is number | undefined
        remote_runtime_resource_factor: frontendSettings.REMOTE_RUNTIME_RESOURCE_FACTOR,
        enable_default_condenser: frontendSettings.ENABLE_DEFAULT_CONDENSER,
        enable_sound_notifications: frontendSettings.ENABLE_SOUND_NOTIFICATIONS,
        user_consents_to_analytics: frontendSettings.USER_CONSENTS_TO_ANALYTICS,
        mcp_config: frontendSettings.mcp_config, // Note: PostSettings uses lowercase
    };

    // Clean undefined values from the API payload
    Object.keys(apiSettings).forEach(key => {
        if (apiSettings[key as keyof PostApiSettings] === undefined) {
            delete apiSettings[key as keyof PostApiSettings];
        }
    });
    return apiSettings;
};

export const useSaveSettings = () => {
  const queryClient = useQueryClient();
  const { data: currentSettings } = useSettings();

  // Expose a mutate function that accepts the frontend type (Partial<PostSettings>)
  return useMutation<void, Error, Partial<PostSettings>>({
    mutationFn: async (settings: Partial<PostSettings>) => {
      // Track MCP configuration changes with posthog
      // Note: currentSettings has MCP_CONFIG (uppercase), settings has mcp_config (lowercase)
      // Compare using JSON.stringify since both are MCPConfig objects
      if (
        settings.mcp_config &&
        JSON.stringify(currentSettings?.MCP_CONFIG) !== JSON.stringify(settings.mcp_config)
      ) {
        const hasMcpConfig = !!settings.mcp_config;
        const sseServersCount = settings.mcp_config?.sse_servers?.length || 0;
        const stdioServersCount = settings.mcp_config?.stdio_servers?.length || 0;

        // Track MCP configuration usage
        posthog.capture("mcp_config_updated", {
          has_mcp_config: hasMcpConfig,
          sse_servers_count: sseServersCount,
          stdio_servers_count: stdioServersCount,
        });
      }

      // Map and send to API
      const apiPayload = mapFrontendToApi(settings);
      await OpenHands.saveSettings(apiPayload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      // console.error("Error saving settings (useSaveSettings hook):", error);
    },
  });
};