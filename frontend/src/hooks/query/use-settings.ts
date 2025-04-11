/* eslint-disable arrow-body-style */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable object-shorthand */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-settings.ts
 * Action: REPLACE
 * Changes: [Removed token logic, Adjusted type mapping, Uses exported Settings type]
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";
import posthog from "posthog-js";
import OpenHands from "#/api/open-hands";
// CHANGE: Import exported Settings type
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
// CHANGE: Import updated ApiSettings type
import { ApiSettings } from "#/types/settings";

// Map API response (ApiSettings) to frontend state type (Settings)
const mapApiSettingsToFrontend = (apiSettings: ApiSettings): Settings => {
  // Provide defaults for any field that might be null/undefined from the API
  return {
    LLM_MODEL: apiSettings.llm_model ?? DEFAULT_SETTINGS.LLM_MODEL,
    LLM_BASE_URL: apiSettings.llm_base_url ?? DEFAULT_SETTINGS.LLM_BASE_URL,
    AGENT: apiSettings.agent ?? DEFAULT_SETTINGS.AGENT,
    LANGUAGE: apiSettings.language ?? DEFAULT_SETTINGS.LANGUAGE,
    CONFIRMATION_MODE: apiSettings.confirmation_mode ?? DEFAULT_SETTINGS.CONFIRMATION_MODE,
    SECURITY_ANALYZER: apiSettings.security_analyzer ?? DEFAULT_SETTINGS.SECURITY_ANALYZER,
    LLM_API_KEY: apiSettings.llm_api_key, // Keep as is (masked or null)
    REMOTE_RUNTIME_RESOURCE_FACTOR: apiSettings.remote_runtime_resource_factor ?? DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR,
    ENABLE_DEFAULT_CONDENSER: apiSettings.enable_default_condenser ?? DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
    ENABLE_SOUND_NOTIFICATIONS: apiSettings.enable_sound_notifications ?? DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
    USER_CONSENTS_TO_ANALYTICS: apiSettings.user_consents_to_analytics, // Keep null if that's the API value
    // CHANGE: Map IS_NEW_USER, defaulting to false if null/undefined
    IS_NEW_USER: apiSettings.IS_NEW_USER ?? false,
  };
};


const getSettingsQueryFn = async (): Promise<Settings | null> => {
  try {
    const apiSettings = await OpenHands.getSettings();
    if (!apiSettings) {
         // Handle case where API returns nothing (e.g. 204 or error handled upstream)
         console.log("Settings API returned no data, returning null.");
         return null;
    }
    return mapApiSettingsToFrontend(apiSettings);
  } catch (error: any) {
    // Handle 404 specifically - indicates no settings saved yet
    // Check error structure based on your API client (axios error vs fetch etc.)
    const status = error?.response?.status || (error.message?.includes('404') ? 404 : null);
    if (status === 404) {
      console.log("Settings not found (404), returning null.");
      return null; // Return null to indicate no settings exist
    }
    // Re-throw other errors
    console.error("Error fetching settings:", error);
    throw error;
  }
};

export const useSettings = () => {
  const queryClient = useQueryClient();
  // Get user session status from query cache (adjust query key if different)
  const sessionQuery = queryClient.getQueryState(['supabase_session']); // Example key
  const isAuthenticated = sessionQuery?.status === 'success' && sessionQuery?.data;

  const query = useQuery<Settings | null, Error>({
    queryKey: ['settings'],
    queryFn: getSettingsQueryFn,
    // Only fetch settings if the user is authenticated
    enabled: !!isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 404 || status === 401 || status === 403) {
        return false; // Don't retry these expected failures
      }
      return failureCount < 2; // Retry other errors twice
    },
    meta: {
      disableToast: true, // Keep if needed by your toast setup
    },
  });

  // Effect for posthog
  React.useEffect(() => {
    if (query.isSuccess && query.data) {
      // Check if settings differ significantly from defaults to consider configured
      const settingsAreSet = query.data.LLM_MODEL !== DEFAULT_SETTINGS.LLM_MODEL ||
                             query.data.AGENT !== DEFAULT_SETTINGS.AGENT; // Add more checks if needed
      if (settingsAreSet) {
        posthog.capture('user_settings_configured');
      }
    }
  }, [query.data, query.isSuccess]);

  // Determine effective settings (fetched or default)
  // If query succeeded but returned null (404), use defaults.
  // If query is loading or errored (and not 404), maybe still use defaults temporarily?
  const effectiveSettings = query.isSuccess ? (query.data ?? DEFAULT_SETTINGS) : DEFAULT_SETTINGS;
  const isDefault = query.isSuccess && query.data === null;

  return {
    ...query,
    data: effectiveSettings, // Always return a Settings object (fetched or default)
    isDefault: isDefault, // Flag indicating if defaults are being used because none were fetched
  };
};