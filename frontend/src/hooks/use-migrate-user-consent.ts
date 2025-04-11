/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/use-migrate-user-consent.ts
 * Action: REPLACE
 * Changes: [Corrected key casing to USER_CONSENTS_TO_ANALYTICS]
 */
import React from "react";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { useSaveSettings } from "./mutation/use-save-settings";
// Import the correct type if needed for clarity, though not strictly necessary here
// import { PostSettings } from "#/types/settings";

export const useMigrateUserConsent = () => {
  // saveUserSettings expects Partial<PostSettings> (uppercase keys)
  const { mutate: saveUserSettings } = useSaveSettings();

  /**
   * Migrate user consent from localStorage to the settings store on the server.
   */
  const migrateUserConsent = React.useCallback(
    async (args?: { handleAnalyticsWasPresentInLocalStorage: () => void }) => {
      const userAnalyticsConsent = localStorage.getItem("analytics-consent");

      if (userAnalyticsConsent) {
        args?.handleAnalyticsWasPresentInLocalStorage?.(); // Optional chaining

        const consentValue = userAnalyticsConsent === "true";

        // FIX: Use uppercase key USER_CONSENTS_TO_ANALYTICS
        await saveUserSettings(
          { USER_CONSENTS_TO_ANALYTICS: consentValue }, // Changed key case
          {
            onSuccess: () => {
              handleCaptureConsent(consentValue);
              // Remove from localStorage only after successful save
              localStorage.removeItem("analytics-consent");
            },
            onError: (error) => {
                // Handle potential errors during migration save
                console.error("Failed to migrate analytics consent:", error);
                // Decide if you want to leave the item in localStorage on error
            }
          },
        );

      }
    },
    [saveUserSettings], // Add saveUserSettings as dependency
  );

  return { migrateUserConsent };
};