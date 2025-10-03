// frontend/src/hooks/query/use-settings.ts
// Update the mapApiSettingsToFrontend function to include agent tools fields

import { useQuery } from "@tanstack/react-query";
import React from "react";
import posthog from "posthog-js";
import OpenHands from "#/api/open-hands";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { ApiSettings } from "#/types/settings";
import { useAuth } from "#/context/auth-context";

// Map API response (ApiSettings) to frontend state type (Settings)
const mapApiSettingsToFrontend = (apiSettings: ApiSettings): Settings => {
  return {
    LLM_MODEL: apiSettings.llm_model ?? DEFAULT_SETTINGS.LLM_MODEL,
    LLM_BASE_URL: apiSettings.llm_base_url ?? DEFAULT_SETTINGS.LLM_BASE_URL,
    AGENT: apiSettings.agent ?? DEFAULT_SETTINGS.AGENT,
    LANGUAGE: apiSettings.language ?? DEFAULT_SETTINGS.LANGUAGE,
    CONFIRMATION_MODE: apiSettings.confirmation_mode ?? DEFAULT_SETTINGS.CONFIRMATION_MODE,
    SECURITY_ANALYZER: apiSettings.security_analyzer === "" ? DEFAULT_SETTINGS.SECURITY_ANALYZER : (apiSettings.security_analyzer ?? DEFAULT_SETTINGS.SECURITY_ANALYZER),
    LLM_API_KEY: apiSettings.llm_api_key,
    REMOTE_RUNTIME_RESOURCE_FACTOR: apiSettings.remote_runtime_resource_factor ?? DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR,
    ENABLE_DEFAULT_CONDENSER: apiSettings.enable_default_condenser ?? DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
    ENABLE_SOUND_NOTIFICATIONS: apiSettings.enable_sound_notifications ?? DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
    USER_CONSENTS_TO_ANALYTICS: apiSettings.user_consents_to_analytics,
    MCP_CONFIG: apiSettings.mcp_config ?? DEFAULT_SETTINGS.MCP_CONFIG,
    IS_NEW_USER: apiSettings.IS_NEW_USER ?? false,
    // ADD: Deployment tokens mapping (masked from backend)
    deployment_tokens: apiSettings.deployment_tokens,
    // ADD THESE TWO NEW MAPPINGS:
    MODE: apiSettings.mode ?? DEFAULT_SETTINGS.MODE,
    TASK_COMPLEXITY: apiSettings.task_complexity ?? DEFAULT_SETTINGS.TASK_COMPLEXITY,
    // Agent Tools Settings mapping
    APP_TESTING_ENABLED: apiSettings.app_testing_enabled ?? DEFAULT_SETTINGS.APP_TESTING_ENABLED,
    HIGH_POWER_MODEL_ENABLED: apiSettings.high_power_model_enabled ?? DEFAULT_SETTINGS.HIGH_POWER_MODEL_ENABLED,
    MAX_AUTONOMY_ENABLED: apiSettings.max_autonomy_enabled ?? DEFAULT_SETTINGS.MAX_AUTONOMY_ENABLED,
    WEB_SEARCH_ENABLED: apiSettings.web_search_enabled ?? DEFAULT_SETTINGS.WEB_SEARCH_ENABLED,
    REVIEWER_ENABLED: apiSettings.reviewer_enabled ?? DEFAULT_SETTINGS.REVIEWER_ENABLED,
    IMAGE_GENERATION_ENABLED: apiSettings.image_generation_enabled ?? DEFAULT_SETTINGS.IMAGE_GENERATION_ENABLED,
    DESIGNER_ENABLED: apiSettings.designer_enabled ?? DEFAULT_SETTINGS.DESIGNER_ENABLED,
  };
};

const getSettingsQueryFn = async (): Promise<Settings | null> => {
  try {
    const apiSettings = await OpenHands.getSettings();

    if (!apiSettings) {
      return null;
    }

    const mappedSettings = mapApiSettingsToFrontend(apiSettings);
    return mappedSettings;
  } catch (error: any) {
    const status = error?.response?.status || (error.message?.includes('404') ? 404 : null);

    if (status === 404) {
      return null;
    }
    throw error;
  }
};

export const useSettings = () => {
  const { user, session, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user && !!session;

  const queryEnabled = !isAuthLoading && isAuthenticated;

  const query = useQuery({
    queryKey: ['settings'],
    queryFn: getSettingsQueryFn,
    enabled: queryEnabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;

      if (status === 404 || status === 401 || status === 403) {
        return false;
      }
      const shouldRetry = failureCount < 2;
      return shouldRetry;
    },
    meta: {
      disableToast: true,
    },
  });

  React.useEffect(() => {
    if (query.isSuccess && query.data) {
      const settingsAreSet = query.data.LLM_MODEL !== DEFAULT_SETTINGS.LLM_MODEL ||
                             query.data.AGENT !== DEFAULT_SETTINGS.AGENT;
      if (settingsAreSet) {
        posthog.capture('user_settings_configured');
      }
    }
  }, [query.data, query.isSuccess]);

  let effectiveSettings: Settings;
  let isDefaultUsed = false;

  if (query.status === 'success') {
    effectiveSettings = query.data ?? DEFAULT_SETTINGS;
    isDefaultUsed = query.data === null;
  } else {
    effectiveSettings = DEFAULT_SETTINGS;
    isDefaultUsed = true;
  }

  return {
    ...query,
    data: effectiveSettings,
    isDefault: isDefaultUsed,
  };
};