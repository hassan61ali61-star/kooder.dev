/* eslint-disable arrow-body-style */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable object-shorthand */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-settings.ts
 * Action: REPLACE
 * Changes: [Fixed MCP_CONFIG mapping to handle undefined from API]
 */
import { useQuery } from "@tanstack/react-query";
import React from "react";
import posthog from "posthog-js";
import OpenHands from "#/api/open-hands";
// CHANGE: Import exported Settings type
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
// CHANGE: Import updated ApiSettings type
import { ApiSettings } from "#/types/settings";
import { useAuth } from "#/context/auth-context"; // Import auth context

// Map API response (ApiSettings) to frontend state type (Settings)
const mapApiSettingsToFrontend = (apiSettings: ApiSettings): Settings => {
  // console.log("[useSettings] Mapping API settings to frontend:", apiSettings);

  // Provide defaults for any field that might be null/undefined from the API
  return {
    LLM_MODEL: apiSettings.llm_model ?? DEFAULT_SETTINGS.LLM_MODEL,
    LLM_BASE_URL: apiSettings.llm_base_url ?? DEFAULT_SETTINGS.LLM_BASE_URL,
    AGENT: apiSettings.agent ?? DEFAULT_SETTINGS.AGENT,
    LANGUAGE: apiSettings.language ?? DEFAULT_SETTINGS.LANGUAGE,
    CONFIRMATION_MODE: apiSettings.confirmation_mode ?? DEFAULT_SETTINGS.CONFIRMATION_MODE,
    // Ensure null is handled correctly if analyzer is optional
    SECURITY_ANALYZER: apiSettings.security_analyzer === "" ? DEFAULT_SETTINGS.SECURITY_ANALYZER : (apiSettings.security_analyzer ?? DEFAULT_SETTINGS.SECURITY_ANALYZER),
    LLM_API_KEY: apiSettings.llm_api_key, // Keep as is (masked or null)
    REMOTE_RUNTIME_RESOURCE_FACTOR: apiSettings.remote_runtime_resource_factor ?? DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR,
    ENABLE_DEFAULT_CONDENSER: apiSettings.enable_default_condenser ?? DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
    ENABLE_SOUND_NOTIFICATIONS: apiSettings.enable_sound_notifications ?? DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
    USER_CONSENTS_TO_ANALYTICS: apiSettings.user_consents_to_analytics, // Keep null if that's the API value
    // FIX: Handle undefined mcp_config from API by providing default
    MCP_CONFIG: apiSettings.mcp_config ?? DEFAULT_SETTINGS.MCP_CONFIG,
    // CHANGE: Map IS_NEW_USER, defaulting to false if null/undefined
    IS_NEW_USER: apiSettings.IS_NEW_USER ?? false, // Default to false if missing
  };
};


const getSettingsQueryFn = async (): Promise<Settings | null> => {
  // console.log("[useSettings] Executing settings query function: OpenHands.getSettings()");
  try {
    const apiSettings = await OpenHands.getSettings();
    // console.log("[useSettings] API settings received:", apiSettings);

    if (!apiSettings) {
         // Handle case where API returns nothing (e.g. 204 or specific error handled upstream)
         // This case might not happen if the backend route always returns defaults or 404/500
         // console.log("[useSettings] Settings API returned no data (or null/undefined), returning null.");
         return null;
    }

    // Assuming apiSettings is the structured object from the backend GET model
    const mappedSettings = mapApiSettingsToFrontend(apiSettings);
    // console.log("[useSettings] Mapped settings:", mappedSettings);
    return mappedSettings;
  } catch (error: any) {
    // Handle 404 specifically - indicates no settings saved yet for this user
    const status = error?.response?.status || (error.message?.includes('404') ? 404 : null);
    // console.error("[useSettings] Error fetching settings:", error, "Status:", status);

    if (status === 404) {
      // console.log("[useSettings] Settings not found (404), queryFn returning null.");
      return null; // Return null to indicate no settings exist for this user
    }
    // Re-throw other errors so react-query handles them (sets isError=true)
    throw error;
  }
};

export const useSettings = () => {
  const { user, session, isLoading: isAuthLoading } = useAuth(); // Use auth context directly
  const isAuthenticated = !!user && !!session;

  // console.log("[useSettings] Hook rendered. Auth state:", {
  //   isAuthLoading,
  //   isAuthenticated,
  //   userId: user?.id,
  //   hasSession: !!session
  // });

  // Determine if the query should be enabled
  // Don't enable until auth is resolved AND user is authenticated
  const queryEnabled = !isAuthLoading && isAuthenticated;
  // console.log(`[useSettings] Query enabled state: ${queryEnabled} (AuthLoading: ${isAuthLoading}, Authenticated: ${isAuthenticated})`);

  const query = useQuery({
    queryKey: ['settings'], // Query key should usually be stable, doesn't need user ID if auth token handles it
    queryFn: getSettingsQueryFn,
    // Only fetch settings if auth is resolved and user is authenticated
    enabled: queryEnabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      // console.log(`[useSettings] Settings query retry check - failureCount: ${failureCount}, status: ${status}`);

      if (status === 404 || status === 401 || status === 403) {
        // console.log(`[useSettings] No retry for status: ${status}`);
        return false; // Don't retry these expected failures
      }
      const shouldRetry = failureCount < 2;
      // console.log(`[useSettings] Retrying (attempt ${failureCount + 1}): ${shouldRetry}`);
      return shouldRetry; // Retry other errors twice
    },
    meta: {
      disableToast: true, // Keep if needed by your toast setup
    },
  });

  // console.log("[useSettings] Tanstack query state:", {
  //   status: query.status, // 'pending', 'error', 'success'
  //   isFetching: query.isFetching,
  //   isStale: query.isStale,
  //   error: query.error,
  //   dataUpdatedAt: query.dataUpdatedAt,
  //   // data: query.data // Logging full data might be verbose
  //   dataPresent: query.data !== undefined && query.data !== null,
  //   dataIsNull: query.data === null,
  // });

  // Effect for posthog
  React.useEffect(() => {
    // Ensure data exists and is not null before checking against defaults
    if (query.isSuccess && query.data) {
      // console.log("[useSettings] Posthog effect: Query successful with data.");
      // Check if settings differ significantly from defaults to consider configured
      const settingsAreSet = query.data.LLM_MODEL !== DEFAULT_SETTINGS.LLM_MODEL ||
                             query.data.AGENT !== DEFAULT_SETTINGS.AGENT; // Add more checks if needed
      if (settingsAreSet) {
        // console.log("[useSettings] Posthog capture: user_settings_configured");
        posthog.capture('user_settings_configured');
      } else {
         // console.log("[useSettings] Posthog effect: Settings match defaults, not capturing.");
      }
    } else if (query.isSuccess && query.data === null) {
         // console.log("[useSettings] Posthog effect: Query successful but data is null (using defaults), not capturing.");
    }
  }, [query.data, query.isSuccess]);

  // Determine effective settings (fetched or default)
  let effectiveSettings: Settings;
  let isDefaultUsed = false;

  if (query.status === 'success') {
    // Query succeeded: Use fetched data if available (not null), otherwise use defaults
    effectiveSettings = query.data ?? DEFAULT_SETTINGS;
    isDefaultUsed = query.data === null; // Flag defaults being used because API returned null (404)
    // console.log(`[useSettings] Query success. Using ${isDefaultUsed ? 'DEFAULT' : 'FETCHED'} settings.`);
  } else {
    // Query is pending or errored: Use defaults temporarily
    effectiveSettings = DEFAULT_SETTINGS;
    isDefaultUsed = true; // Flag defaults are being used because query hasn't succeeded yet
    // console.log(`[useSettings] Query status is ${query.status}. Using DEFAULT settings temporarily.`);
  }

  return {
    ...query,
    data: effectiveSettings, // Always return a Settings object (fetched or default)
    // Flag indicating if defaults are being used because no settings were found (404)
    // or if the query is still pending/erroring
    isDefault: isDefaultUsed,
  };
};