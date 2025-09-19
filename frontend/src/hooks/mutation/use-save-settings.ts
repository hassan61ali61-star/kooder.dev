// frontend/src/hooks/mutation/use-save-settings.ts
// Update the mapFrontendToApi function to include agent tools fields

import { useMutation, useQueryClient } from '@tanstack/react-query';
import posthog from "posthog-js";
import OpenHands from '#/api/open-hands';
import { PostSettings, PostApiSettings } from '#/types/settings';

// Helper function maps frontend structure to API structure
const mapFrontendToApi = (frontendSettings: Partial<PostSettings>): Partial<PostApiSettings> => {
    const llmApiKeyToSend = frontendSettings.LLM_API_KEY === ""
        ? ""
        : frontendSettings.LLM_API_KEY?.trim()
            ? frontendSettings.LLM_API_KEY.trim()
            : undefined;

    const apiSettings: Partial<PostApiSettings> = {
        llm_model: frontendSettings.LLM_MODEL,
        llm_base_url: frontendSettings.LLM_BASE_URL,
        agent: frontendSettings.AGENT,
        language: frontendSettings.LANGUAGE,
        confirmation_mode: frontendSettings.CONFIRMATION_MODE,
        security_analyzer: frontendSettings.SECURITY_ANALYZER,
        llm_api_key: llmApiKeyToSend,
        remote_runtime_resource_factor: frontendSettings.REMOTE_RUNTIME_RESOURCE_FACTOR,
        enable_default_condenser: frontendSettings.ENABLE_DEFAULT_CONDENSER,
        enable_sound_notifications: frontendSettings.ENABLE_SOUND_NOTIFICATIONS,
        user_consents_to_analytics: frontendSettings.USER_CONSENTS_TO_ANALYTICS,
        mcp_config: frontendSettings.mcp_config, // Note: PostSettings uses lowercase
        // ADD: Deployment tokens mapping
        deployment_tokens: frontendSettings.deployment_tokens,
        // ADD: Agent Tools Settings mapping
        app_testing_enabled: frontendSettings.APP_TESTING_ENABLED,
        high_power_model_enabled: frontendSettings.HIGH_POWER_MODEL_ENABLED,
        max_autonomy_enabled: frontendSettings.MAX_AUTONOMY_ENABLED,
        web_search_enabled: frontendSettings.WEB_SEARCH_ENABLED,
        image_generation_enabled: frontendSettings.IMAGE_GENERATION_ENABLED,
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

  return useMutation<void, Error, Partial<PostSettings>>({
    mutationFn: async (settings: Partial<PostSettings>) => {
      console.log('=== useSaveSettings DEBUG: mutationFn called ===');
      console.log('Input settings:', JSON.stringify(settings, null, 2));
      console.log('Input settings.deployment_tokens:', settings.deployment_tokens);
      
      // Track MCP configuration changes
      if (settings.mcp_config !== undefined) {
        const hasMcpConfig = !!settings.mcp_config;
        const sseServersCount = settings.mcp_config?.sse_servers?.length || 0;
        const stdioServersCount = settings.mcp_config?.stdio_servers?.length || 0;

        posthog.capture("mcp_config_updated", {
          has_mcp_config: hasMcpConfig,
          sse_servers_count: sseServersCount,
          stdio_servers_count: stdioServersCount,
        });
      }

      // Track Agent Tools configuration changes
      const agentToolsFields = [
        'APP_TESTING_ENABLED',
        'HIGH_POWER_MODEL_ENABLED', 
        'MAX_AUTONOMY_ENABLED',
        'WEB_SEARCH_ENABLED',
        'IMAGE_GENERATION_ENABLED'
      ] as const;

      const agentToolsUpdated = agentToolsFields.some(field => settings[field] !== undefined);
      
      if (agentToolsUpdated) {
        posthog.capture("agent_tools_updated", {
          app_testing: settings.APP_TESTING_ENABLED,
          high_power_model: settings.HIGH_POWER_MODEL_ENABLED,
          max_autonomy: settings.MAX_AUTONOMY_ENABLED,
          web_search: settings.WEB_SEARCH_ENABLED,
          image_generation: settings.IMAGE_GENERATION_ENABLED,
        });
      }

      // Map and send to API
      console.log('About to call mapFrontendToApi...');
      const apiPayload = mapFrontendToApi(settings);
      console.log('Mapped API payload:', JSON.stringify(apiPayload, null, 2));
      console.log('Mapped apiPayload.deployment_tokens:', apiPayload.deployment_tokens);
      
      console.log('About to call OpenHands.saveSettings...');
      await OpenHands.saveSettings(apiPayload);
      console.log('OpenHands.saveSettings completed successfully');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      // console.error("Error saving settings (useSaveSettings hook):", error);
    },
  });
};