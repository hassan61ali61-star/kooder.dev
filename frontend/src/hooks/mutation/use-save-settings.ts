/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/mutation/use-save-settings.ts
 * Action: REPLACE
 * Changes: [Reinforce mutation function types, ensure internal mapping]
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import OpenHands from '#/api/open-hands';
// Import frontend type (uppercase keys) and API type (snake_case keys)
import { PostSettings, PostApiSettings } from '#/types/settings';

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
    };

    // Clean undefined values from the API payload
    Object.keys(apiSettings).forEach(key => {
        if (apiSettings[key as keyof PostApiSettings] === undefined) {
            delete apiSettings[key as keyof PostApiSettings];
        }
    });
    return apiSettings;
};

// The actual mutation function called by react-query
const saveSettingsMutationFnInternal = async (frontendSettings: Partial<PostSettings>) => {
    const apiPayload = mapFrontendToApi(frontendSettings);
    // console.log("Sending settings to API:", apiPayload);
    await OpenHands.saveSettings(apiPayload); // This expects PostApiSettings (snake_case)
};

export const useSaveSettings = () => {
  const queryClient = useQueryClient();

  // Expose a mutate function that accepts the frontend type (Partial<PostSettings>)
  return useMutation<void, Error, Partial<PostSettings>>({
    // Internally, call the function that performs mapping and API call
    mutationFn: saveSettingsMutationFnInternal,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      //  console.error("Error saving settings (useSaveSettings hook):", error);
    },
  });
};