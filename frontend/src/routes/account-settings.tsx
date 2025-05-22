/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/account-settings.tsx
 * Action: UPDATE
 * Changes: [Added extensive console logging for state, form data, payloads, and results]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios'; // Import AxiosError
import { BrandButton } from "#/components/features/settings/brand-button";
import { HelpLink } from "#/components/features/settings/help-link";
import { SettingsDropdownInput } from "#/components/features/settings/settings-dropdown-input";
import { SettingsInput } from "#/components/features/settings/settings-input";
import { SettingsSwitch } from "#/components/features/settings/settings-switch";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { ModelSelector } from "#/components/shared/modals/settings/model-selector";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { useAIConfigOptions } from "#/hooks/query/use-ai-config-options";
import { useConfig } from "#/hooks/query/use-config";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context";
import { AvailableLanguages } from "#/i18n";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings"; // Ensure Settings type is imported
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { isCustomModel } from "#/utils/is-custom-model";
import { organizeModelsAndProviders } from "#/utils/organize-models-and-providers"; // Ensure this import is present
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { PostSettings } from "#/types/settings";

const REMOTE_RUNTIME_OPTIONS = [
  { key: 1, label: "1x (2 core, 8G)" },
  { key: 2, label: "2x (4 core, 16G)" },
];

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

function AccountSettings() {
//   console.log("[AccountSettings] Component rendering...");
  const {
    data: settings, // Note: This is 'effectiveSettings' from the hook (fetched or default)
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
    isLoading: isLoadingSettings, // Use isLoading for initial load state
    isDefault: isUsingDefaultSettings, // Check if defaults are active
  } = useSettings();
  const { data: config } = useConfig();
  const {
    data: resources,
    isFetching: isFetchingResources,
    isSuccess: isSuccessfulResources,
  } = useAIConfigOptions();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  // Log initial settings state from useSettings
  React.useEffect(() => {
    // console.log("[AccountSettings] Initial settings state from useSettings:", {
    //     settings: settings, // This is the 'effective' settings object
    //     isLoading: isLoadingSettings,
    //     isFetching: isFetchingSettings,
    //     isFetched: isFetched,
    //     isSuccess: isSuccessfulSettings,
    //     isDefaultUsed: isUsingDefaultSettings,
    // });
  }, [settings, isLoadingSettings, isFetchingSettings, isFetched, isSuccessfulSettings, isUsingDefaultSettings]); // Re-log if these change significantly


  const isFetching = isLoadingSettings || isFetchingResources; // Use isLoadingSettings for initial check
  const isSuccess = isSuccessfulSettings && isSuccessfulResources;

  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings; // Alias for clarity, already handles fallback

  const determineWhetherToToggleAdvancedSettings = React.useCallback(() => {
    // console.log("[AccountSettings] Determining advanced settings toggle...");
    if (shouldHandleSpecialSaasCase) {
        // console.log("[AccountSettings] SaaS special case: Forcing advanced.");
        return true;
    }
    // Ensure currentSettings and resources are available
    if (isSuccess && currentSettings && resources?.models) {
        const customModel = isCustomModel(resources.models, currentSettings.LLM_MODEL);
        const baseUrlChanged = currentSettings.LLM_BASE_URL !== DEFAULT_SETTINGS.LLM_BASE_URL;
        const confirmationModeChanged = currentSettings.CONFIRMATION_MODE !== DEFAULT_SETTINGS.CONFIRMATION_MODE;
        const condenserChanged = currentSettings.ENABLE_DEFAULT_CONDENSER !== DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER;
        // console.log("[AccountSettings] Advanced checks:", { customModel, baseUrlChanged, confirmationModeChanged, condenserChanged });
        return customModel || baseUrlChanged || confirmationModeChanged || condenserChanged;
    }
    // console.log("[AccountSettings] Advanced checks: Not enough data or not successful fetch.");
    return false;
  }, [shouldHandleSpecialSaasCase, isSuccess, currentSettings, resources?.models]);


  const isLLMKeySet = currentSettings.LLM_API_KEY === "**********";
  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [llmConfigMode, setLlmConfigMode] = React.useState<'basic' | 'advanced'>("basic");
  const [confirmationModeIsEnabled, setConfirmationModeIsEnabled] = React.useState(false);

  // Effect to initialize/update local state based on fetched settings
  React.useEffect(() => {
    //   console.log("[AccountSettings] Effect: Updating local state based on settings...");
      // Ensure settings are actually fetched and not just defaults from initial load
      if (currentSettings && isFetched && !isUsingDefaultSettings) {
          const advanced = determineWhetherToToggleAdvancedSettings();
        //   console.log(`[AccountSettings] Effect: Setting llmConfigMode to ${advanced ? 'advanced' : 'basic'}`);
          setLlmConfigMode(advanced ? "advanced" : "basic");
        //   console.log(`[AccountSettings] Effect: Setting confirmationModeIsEnabled to ${!!currentSettings.CONFIRMATION_MODE}`);
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      } else if (isUsingDefaultSettings) {
        //  console.log("[AccountSettings] Effect: Using default settings, setting modes to basic/default.");
         setLlmConfigMode("basic");
         setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
      } else {
        //  console.log("[AccountSettings] Effect: Settings not ready or still fetching, waiting.");
      }
  }, [currentSettings, isFetched, isUsingDefaultSettings, determineWhetherToToggleAdvancedSettings]);

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const modelsAndProviders = React.useMemo(
      () => organizeModelsAndProviders(resources?.models || []),
      [resources?.models]
  );


  const onSubmit = (formData: FormData) => {
    //   console.log("[AccountSettings] onSubmit triggered.");
      // --- Log Raw Form Data ---
      const rawFormData: Record<string, string | undefined> = {};
       formData.forEach((value, key) => {
           rawFormData[key] = value.toString();
       });
    //    console.log("[AccountSettings] Raw FormData:", rawFormData);

      // --- Extract and Log Form Data ---
      const languageLabel = formData.get("language-input")?.toString();
      const languageValue = AvailableLanguages.find(({ label }) => label === languageLabel)?.value;
      const llmProvider = formData.get("llm-provider-input")?.toString();
      const llmModel = formData.get("llm-model-input")?.toString();
      const basicLlmModel = llmProvider && llmModel ? `${llmProvider}/${llmModel}`.toLowerCase() : undefined;
      const customLlmModel = formData.get("llm-custom-model-input")?.toString().trim() || undefined;
      const rawRemoteRuntimeResourceFactor = formData.get("runtime-settings-input")?.toString();
      const remoteRuntimeResourceFactor: number | undefined = REMOTE_RUNTIME_OPTIONS.find(
          ({ label }) => label === rawRemoteRuntimeResourceFactor
      )?.key ?? undefined;
      const userConsentsToAnalytics = formData.get("enable-analytics-switch")?.toString() === "on";
      const enableMemoryCondenser = formData.get("enable-memory-condenser-switch")?.toString() === "on";
      const enableSoundNotifications = formData.get("enable-sound-notifications-switch")?.toString() === "on";
      const llmBaseUrl = formData.get("base-url-input")?.toString().trim() || undefined;
      const llmApiKeyInput = formData.get("llm-api-key-input")?.toString();
      const agentInput = formData.get("agent-input")?.toString();
      const securityAnalyzerInput = formData.get("security-analyzer-input")?.toString() || null; // Default to null if empty

      let llmApiKey: string | null | undefined;
      if (llmApiKeyInput === "") llmApiKey = ""; // Explicit clear
      else if (llmApiKeyInput) llmApiKey = llmApiKeyInput; // New value
      else llmApiKey = undefined; // Leave unchanged (don't send to backend)

    //   console.log("[AccountSettings] Extracted Form Values:", {
    //       languageValue, basicLlmModel, customLlmModel, remoteRuntimeResourceFactor,
    //       userConsentsToAnalytics, enableMemoryCondenser, enableSoundNotifications,
    //       llmBaseUrl, llmApiKeyInput, llmApiKey, agentInput, securityAnalyzerInput,
    //       confirmationModeIsEnabled // Local state used here
    //   });

      const finalLlmModel = shouldHandleSpecialSaasCase ? undefined : customLlmModel || basicLlmModel || currentSettings.LLM_MODEL; // Fallback
      const finalLlmBaseUrl = shouldHandleSpecialSaasCase ? undefined : llmBaseUrl;
      const finalLlmApiKey = shouldHandleSpecialSaasCase ? undefined : llmApiKey;

      // --- Create payload using frontend keys (PostSettings) ---
      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_DEFAULT_CONDENSER: enableMemoryCondenser,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
          LLM_MODEL: finalLlmModel,
          LLM_BASE_URL: finalLlmBaseUrl,
          LLM_API_KEY: finalLlmApiKey, // Will be undefined if unchanged, "" if cleared, or value if set
          AGENT: agentInput,
          // Use state for confirmation mode, send analyzer only if confirmation is enabled
          SECURITY_ANALYZER: confirmationModeIsEnabled ? securityAnalyzerInput : null, // Send null if confirmation off
          REMOTE_RUNTIME_RESOURCE_FACTOR: remoteRuntimeResourceFactor,
          CONFIRMATION_MODE: confirmationModeIsEnabled,
      };

    //   console.log("[AccountSettings] Constructed settingsToUpdate payload for mutation:", settingsToUpdate);

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
            //   console.log("[AccountSettings] saveSettings onSuccess callback.");
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
            //   console.error("[AccountSettings] saveSettings onError callback:", error);
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to save settings");
          },
      });
  };

  const handleReset = () => {
    //   console.log("[AccountSettings] handleReset triggered.");
      const resetPayload: Partial<PostSettings> = {
          LLM_MODEL: DEFAULT_SETTINGS.LLM_MODEL,
          LLM_BASE_URL: DEFAULT_SETTINGS.LLM_BASE_URL,
          AGENT: DEFAULT_SETTINGS.AGENT,
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          LLM_API_KEY: "", // Explicitly clear API key on reset
          CONFIRMATION_MODE: DEFAULT_SETTINGS.CONFIRMATION_MODE,
          SECURITY_ANALYZER: DEFAULT_SETTINGS.SECURITY_ANALYZER,
          REMOTE_RUNTIME_RESOURCE_FACTOR: DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR ?? undefined,
          ENABLE_DEFAULT_CONDENSER: DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
          // Reset analytics consent? Maybe not - keep user's choice? Set to null to re-prompt?
          // USER_CONSENTS_TO_ANALYTICS: null,
      };

      if (shouldHandleSpecialSaasCase) {
        //   console.log("[AccountSettings] handleReset: Applying SaaS restrictions.");
          delete resetPayload.LLM_API_KEY; delete resetPayload.LLM_BASE_URL; delete resetPayload.LLM_MODEL;
      }

    //   console.log("[AccountSettings] Constructed resetPayload for mutation:", resetPayload);

      saveSettings(resetPayload, {
          onSuccess: () => {
            //   console.log("[AccountSettings] handleReset onSuccess callback.");
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              // Reset form fields visually after successful save
              if (formRef.current) formRef.current.reset();
               // Re-apply default state locally after reset
            //    console.log("[AccountSettings] Resetting local state after successful reset.");
               setLlmConfigMode("basic");
               setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
          },
          onError: (error) => {
            //   console.error("[AccountSettings] handleReset onError callback:", error);
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
    //   console.log("[AccountSettings] handleLogout triggered.");
      try { await signOut(); posthog.reset(); }
      catch (error) {
         console.error("Logout failed:", error); displayErrorToast("Logout failed. Please try again.");
         }
  };

  if (isFetching) { // Check if *initial* data is loading
    //   console.log("[AccountSettings] Rendering LoadingSpinner...");
      return <div className="flex grow p-4 justify-center items-center"><LoadingSpinner size="large" /></div>;
  }

   // This condition might be too strict if defaults are acceptable initially
   // if (!currentSettings && !isFetching) {
   //    console.error("[AccountSettings] Settings are null/undefined even after fetching completed.");
   //    return <div className="text-red-500 p-4">Error: Could not load settings data. Please refresh.</div>;
   // }

  const onToggleAdvancedMode = (isToggled: boolean) => {
      const newMode = isToggled ? "advanced" : "basic";
    //   console.log(`[AccountSettings] Toggling advanced mode -> ${newMode}`);
      setLlmConfigMode(newMode);
      if (!isToggled) {
          // Reset confirmation mode only if toggling OFF advanced mode
        //    console.log(`[AccountSettings] Toggling OFF advanced: Resetting confirmation mode to ${!!currentSettings.CONFIRMATION_MODE}`);
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      }
  };

  const modelsReady = !isFetchingResources && isSuccessfulResources && modelsAndProviders;
//   console.log(`[AccountSettings] Models ready state: ${modelsReady}`);

  return (
      <>
          {/* Use key to force re-render when settings change, ensuring defaults are applied correctly */}
          <form
              key={JSON.stringify(currentSettings)}
              data-testid="account-settings-form"
              ref={formRef}
              onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}
              className="flex flex-col grow overflow-auto text-white"
          >
              {/* Rest of the form JSX */}
              <div className="flex flex-col gap-12 px-11 py-9">
                  {/* === LLM Settings Section === */}
                  {!shouldHandleSpecialSaasCase && modelsReady && (
                      <section data-testid="llm-settings-section" className="flex flex-col gap-6">
                          <div className="flex items-center gap-7">
                              <h2 className="text-[28px] leading-8 tracking-[-0.02em] font-bold">LLM Settings</h2>
                              <SettingsSwitch
                                  testId="advanced-settings-switch"
                                  // Ensure key changes if default toggled state changes
                                  key={`advanced-switch-${llmConfigMode}`}
                                  defaultIsToggled={llmConfigMode === 'advanced'}
                                  onToggle={onToggleAdvancedMode}
                              >
                                  Advanced
                              </SettingsSwitch>
                          </div>
                          {llmConfigMode === 'basic' ? (
                              <ModelSelector
                                  key={`model-selector-${currentSettings.LLM_MODEL}`} // Key ensures update
                                  models={modelsAndProviders} // Pass defined variable
                                  currentModel={currentSettings.LLM_MODEL}
                              />
                          ) : (
                              <>
                                  <SettingsInput
                                      testId="llm-custom-model-input"
                                      key={`custom-model-${currentSettings.LLM_MODEL}`}
                                      name="llm-custom-model-input"
                                      label="Custom Model"
                                      type="text"
                                      defaultValue={currentSettings.LLM_MODEL || ""}
                                      className="w-[680px]"
                                      placeholder="vendor/model-name-variant"
                                  />
                                  <SettingsInput
                                      testId="base-url-input"
                                      key={`base-url-${currentSettings.LLM_BASE_URL}`}
                                      name="base-url-input"
                                      label="Base URL"
                                      type="text"
                                      defaultValue={currentSettings.LLM_BASE_URL || ""}
                                      className="w-[680px]"
                                      placeholder="https://api.example.com/v1"
                                  />
                              </>
                          )}
                          <SettingsInput
                              testId="llm-api-key-input"
                              key={`api-key-${isLLMKeySet}`}
                              name="llm-api-key-input"
                              label="API Key"
                              type="password"
                              className="w-[680px]"
                              placeholder={isLLMKeySet ? "<hidden>" : "Enter your API key"}
                              // Don't set defaultValue for password, let placeholder guide
                              // defaultValue={isLLMKeySet ? "" : undefined}
                          />
                          <HelpLink
                              testId="llm-api-key-help-link"
                              text="Don't know your API key?"
                              linkText="Click here for instructions"
                  href="https://docs.all-hands.dev/modules/usage/installation#getting-an-api-key"
                          />
                          {llmConfigMode === 'advanced' && (
                              <>
                                  <SettingsDropdownInput
                                      testId="agent-input"
                                      key={`agent-${currentSettings.AGENT}`}
                                      name="agent-input" label="Agent"
                                      items={resources?.agents.map(a => ({ key: a, label: a })) || []}
                                      defaultSelectedKey={currentSettings.AGENT}
                                      isClearable={false}
                                  />
                                  {isSaas && (
                                      <SettingsDropdownInput
                                          testId="runtime-settings-input"
                                          key={`runtime-${currentSettings.REMOTE_RUNTIME_RESOURCE_FACTOR}`}
                                          name="runtime-settings-input"
                                          label={<>Runtime Settings (<a href="mailto:contact@all-hands.dev">contact for access</a>)</>}
                                          items={REMOTE_RUNTIME_OPTIONS}
                                          defaultSelectedKey={(currentSettings.REMOTE_RUNTIME_RESOURCE_FACTOR ?? 1).toString()}
                                          isDisabled
                                          isClearable={false}
                                      />
                                  )}
                                  <SettingsSwitch
                                      testId="enable-confirmation-mode-switch"
                                      key={`confirm-mode-${confirmationModeIsEnabled}`}
                                      onToggle={setConfirmationModeIsEnabled}
                                      defaultIsToggled={confirmationModeIsEnabled}
                                      isBeta
                                  >
                                      Enable confirmation mode
                                  </SettingsSwitch>
                                  <SettingsSwitch
                                      testId="enable-memory-condenser-switch"
                                      key={`condenser-${currentSettings.ENABLE_DEFAULT_CONDENSER}`}
                                      name="enable-memory-condenser-switch"
                                      defaultIsToggled={!!currentSettings.ENABLE_DEFAULT_CONDENSER}
                                  >
                                      Enable memory condensation
                                  </SettingsSwitch>
                                  {/* Conditional rendering based on LOCAL state confirmationModeIsEnabled */}
                                  {confirmationModeIsEnabled && (
                                      <div key="security-analyzer-div">
                                          <SettingsDropdownInput
                                              testId="security-analyzer-input"
                                              key={`analyzer-${currentSettings.SECURITY_ANALYZER ?? 'none'}`}
                                              name="security-analyzer-input"
                                              label="Security Analyzer"
                                              items={resources?.securityAnalyzers.map(a => ({ key: a, label: a })) || []}
                                              defaultSelectedKey={currentSettings.SECURITY_ANALYZER || ""}
                                              isClearable
                                              showOptionalTag
                                          />
                                      </div>
                                  )}
                              </>
                          )}
                      </section>
                  )}
                  {!shouldHandleSpecialSaasCase && !modelsReady && (
                     <div className="flex justify-center items-center p-4"> <LoadingSpinner size={"small"}/> Loading LLM options...</div>
                  )}

                  {/* === Account & Connections Section === */}
                  <section className="flex flex-col gap-6">
                      <h2 className="text-[28px] leading-8 tracking-[-0.02em] font-bold">Account & Connections</h2>
                      {isSaas && config?.APP_SLUG && ( <Link to={`https://github.com/apps/${config.APP_SLUG}/installations/new`} target="_blank" rel="noreferrer noopener"> <BrandButton type="button" variant="secondary">Configure GitHub App Repositories</BrandButton> </Link> )}
                      {user?.identities && user.identities.length > 0 && ( <div className="mt-2"> <p className="text-sm text-gray-400 mb-2">Connected Accounts:</p> <ul className="space-y-1"> {user.identities.map((id) => ( <li key={id.provider} className="text-sm text-gray-300 capitalize"> {id.provider} (as {id.identity_data?.user_name || id.identity_data?.email || '...'}) </li> ))} </ul> </div> )}
                      <BrandButton type="button" variant="secondary" onClick={handleLogout} className="hover:bg-red-900/20 hover:border-red-600 hover:text-red-500 border-neutral-600">Logout</BrandButton>
                  </section>
                  {/* === Additional Settings Section === */}
                  <section className="flex flex-col gap-6">
                      <h2 className="text-[28px] leading-8 tracking-[-0.02em] font-bold">Additional Settings</h2>
                      <SettingsDropdownInput
                          testId="language-input"
                          key={`language-${currentSettings.LANGUAGE}`}
                          name="language-input" label="Language"
                          items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                          defaultSelectedKey={currentSettings.LANGUAGE}
                          isClearable={false}
                      />
                      <SettingsSwitch
                          testId="enable-analytics-switch"
                          key={`analytics-${isAnalyticsEnabled}`}
                          name="enable-analytics-switch"
                          defaultIsToggled={isAnalyticsEnabled ?? false}
                      > Enable analytics </SettingsSwitch>
                      <SettingsSwitch
                          testId="enable-sound-notifications-switch"
                          key={`sound-${currentSettings.ENABLE_SOUND_NOTIFICATIONS}`}
                          name="enable-sound-notifications-switch"
                          defaultIsToggled={!!currentSettings.ENABLE_SOUND_NOTIFICATIONS}
                      > Enable sound notifications </SettingsSwitch>
                  </section>
              </div>
              {/* === Footer === */}
              <footer className="flex gap-6 p-6 justify-end border-t border-t-tertiary mt-auto sticky bottom-0 bg-base-secondary">
                  <BrandButton type="button" variant="secondary" onClick={() => setResetSettingsModalIsOpen(true)}>Reset to defaults</BrandButton>
                  <BrandButton type="submit" variant="primary" isDisabled={isSavingSettings}>{isSavingSettings ? "Saving..." : "Save Changes"}</BrandButton>
              </footer>
          </form>
          {/* === Reset Confirmation Modal === */}
          {resetSettingsModalIsOpen && (
              <ModalBackdrop onClose={() => setResetSettingsModalIsOpen(false)}>
                  <div data-testid="reset-modal" onClick={(e) => e.stopPropagation()} className="bg-neutral-800 p-6 rounded-xl flex flex-col gap-4 border border-neutral-700 max-w-sm text-white"> <p className="text-lg font-semibold">Reset Settings?</p> <p className="text-sm text-neutral-300">Are you sure you want to reset all settings to their default values?</p> <div className="w-full flex gap-3 mt-4"> <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetSettingsModalIsOpen(false)}>Cancel</BrandButton> <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>Reset</BrandButton> </div> </div>
              </ModalBackdrop>
          )}
      </>
  );
}

export default AccountSettings;