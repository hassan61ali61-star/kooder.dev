import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_SETTINGS } from "#/services/settings";
import OpenHands from "#/api/open-hands";
import { PostSettings, PostApiSettings } from "#/types/settings";
import { useSettings } from "../query/use-settings";

// Function to prepare and send the adjusted settings payload to the backend
const saveSettingsMutationFn = async (settings: Partial<PostSettings>) => {
  const resetLlmApiKey = settings.LLM_API_KEY === "";

  // Prepare API-compatible settings object
  const apiSettings: Partial<PostApiSettings> = {
    llm_model: settings.LLM_MODEL,
    llm_base_url: settings.LLM_BASE_URL,
    agent: settings.AGENT || DEFAULT_SETTINGS.AGENT,
    language: settings.LANGUAGE || DEFAULT_SETTINGS.LANGUAGE,
    confirmation_mode: settings.CONFIRMATION_MODE,
    security_analyzer: settings.SECURITY_ANALYZER,
    llm_api_key: resetLlmApiKey
      ? ""
      : settings.LLM_API_KEY?.trim() || undefined,
    remote_runtime_resource_factor: settings.REMOTE_RUNTIME_RESOURCE_FACTOR,
    enable_default_condenser: settings.ENABLE_DEFAULT_CONDENSER,
    enable_sound_notifications: settings.ENABLE_SOUND_NOTIFICATIONS,
    user_consents_to_analytics: settings.user_consents_to_analytics,
    // REMOVED: provider_tokens
    // REMOVED: unset_github_token
    // REMOVED: sandbox_base_container_image
    // REMOVED: sandbox_runtime_container_image
  };

  // Filter out undefined values to avoid sending them to the backend
  const filteredApiSettings = Object.fromEntries(
    Object.entries(apiSettings).filter(([_, v]) => v !== undefined)
  );

  // Send settings to backend
  await OpenHands.saveSettings(filteredApiSettings);
};

// Custom hook to update settings and handle cache updates
export const useSaveSettings = () => {
  const queryClient = useQueryClient();
  const { data: currentSettings } = useSettings();

  return useMutation({
    mutationFn: async (settings: Partial<PostSettings>) => {
      const newSettings = {
        ...(currentSettings || {}),
        ...settings,
        // Explicitly strip deprecated fields if present
        // provider_tokens: undefined,
        // unset_github_token: undefined,
        // GITHUB_TOKEN_IS_SET: undefined,
      };

      // Reset LLM settings block if all relevant fields are undefined
      if (
        settings.LLM_API_KEY === undefined &&
        settings.LLM_BASE_URL === undefined &&
        settings.LLM_MODEL === undefined &&
        'LLM_API_KEY' in newSettings
      ) {
        delete newSettings.LLM_API_KEY;
        delete newSettings.LLM_BASE_URL;
        delete newSettings.LLM_MODEL;
      }

      // Execute mutation
      await saveSettingsMutationFn(newSettings);
    },
    onSuccess: async () => {
      // Invalidate settings cache
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    meta: {
      disableToast: true,
    },
  });
};
