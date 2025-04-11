/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/account-settings.tsx
 * Action: REPLACE
 * Changes: [Fixed AxiosError type mismatch, Defined modelsAndProviders, Added missing type/testId props, Corrected button variant]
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
import { DEFAULT_SETTINGS } from "#/services/settings";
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
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
  } = useSettings();
  const { data: config } = useConfig();
  const {
    data: resources,
    isFetching: isFetchingResources,
    isSuccess: isSuccessfulResources,
  } = useAIConfigOptions();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  const isFetching = isFetchingSettings || isFetchingResources;
  const isSuccess = isSuccessfulSettings && isSuccessfulResources;

  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings = settings; // Already handles fallback to DEFAULT_SETTINGS in useSettings hook

  const determineWhetherToToggleAdvancedSettings = React.useCallback(() => {
    if (shouldHandleSpecialSaasCase) return true;
    // Now check currentSettings which is guaranteed non-null
    if (isSuccess && currentSettings && resources?.models) {
        return (
            isCustomModel(resources.models, currentSettings.LLM_MODEL) ||
            currentSettings.LLM_BASE_URL !== DEFAULT_SETTINGS.LLM_BASE_URL ||
            currentSettings.CONFIRMATION_MODE !== DEFAULT_SETTINGS.CONFIRMATION_MODE ||
            currentSettings.ENABLE_DEFAULT_CONDENSER !== DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER
        );
    }
    return false;
  }, [shouldHandleSpecialSaasCase, isSuccess, currentSettings, resources?.models]);


  const isLLMKeySet = currentSettings.LLM_API_KEY === "**********";
  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [llmConfigMode, setLlmConfigMode] = React.useState<'basic' | 'advanced'>("basic");
  const [confirmationModeIsEnabled, setConfirmationModeIsEnabled] = React.useState(false);

  React.useEffect(() => {
      if (currentSettings && isSuccess) {
          const advanced = determineWhetherToToggleAdvancedSettings();
          setLlmConfigMode(advanced ? "advanced" : "basic");
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      }
  }, [currentSettings, isSuccess, determineWhetherToToggleAdvancedSettings]);

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  // FIX: Define modelsAndProviders inside the component scope
  const modelsAndProviders = React.useMemo(
      () => organizeModelsAndProviders(resources?.models || []),
      [resources?.models]
  );


  const onSubmit = (formData: FormData) => {
      // --- Extract form data ---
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

      let llmApiKey: string | null | undefined;
      if (llmApiKeyInput === "") llmApiKey = ""; // Explicit clear
      else if (llmApiKeyInput) llmApiKey = llmApiKeyInput; // New value
      else llmApiKey = undefined; // Leave unchanged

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
          LLM_API_KEY: finalLlmApiKey,
          AGENT: formData.get("agent-input")?.toString(),
          SECURITY_ANALYZER: confirmationModeIsEnabled
              ? formData.get("security-analyzer-input")?.toString() || null
              : undefined,
          // FIX 1: Assign number | undefined directly
          REMOTE_RUNTIME_RESOURCE_FACTOR: remoteRuntimeResourceFactor,
          CONFIRMATION_MODE: confirmationModeIsEnabled,
      };

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
              // FIX 1 (Error Handling): Check error type
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to save settings");
          },
      });
  };

  const handleReset = () => {
      const resetPayload: Partial<PostSettings> = {
          LLM_MODEL: DEFAULT_SETTINGS.LLM_MODEL,
          LLM_BASE_URL: DEFAULT_SETTINGS.LLM_BASE_URL,
          AGENT: DEFAULT_SETTINGS.AGENT,
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          LLM_API_KEY: "",
          CONFIRMATION_MODE: DEFAULT_SETTINGS.CONFIRMATION_MODE,
          SECURITY_ANALYZER: DEFAULT_SETTINGS.SECURITY_ANALYZER,
          // FIX 1 again: Ensure type is number | undefined
          REMOTE_RUNTIME_RESOURCE_FACTOR: DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR ?? undefined,
          ENABLE_DEFAULT_CONDENSER: DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
      };

      if (shouldHandleSpecialSaasCase) {
          delete resetPayload.LLM_API_KEY; delete resetPayload.LLM_BASE_URL; delete resetPayload.LLM_MODEL;
      }

      saveSettings(resetPayload, {
          onSuccess: () => {
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              if (formRef.current) formRef.current.reset();
          },
          onError: (error) => {
              // FIX 2 (Error Handling): Check error type
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
      try { await signOut(); posthog.reset(); }
      catch (error) { console.error("Logout failed:", error); displayErrorToast("Logout failed. Please try again."); }
  };

  if (isFetching || !currentSettings) {
      return <div className="flex grow p-4 justify-center items-center"><LoadingSpinner size="large" /></div>;
  }

  const onToggleAdvancedMode = (isToggled: boolean) => {
      setLlmConfigMode(isToggled ? "advanced" : "basic");
      if (!isToggled) {
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      }
  };

  const modelsReady = !isFetchingResources && isSuccessfulResources && modelsAndProviders;

  return (
      <>
          <form
              key={JSON.stringify(currentSettings)}
              data-testid="account-settings-form"
              ref={formRef}
              onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}
              className="flex flex-col grow overflow-auto text-white"
          >
              <div className="flex flex-col gap-12 px-11 py-9">
                  {/* === LLM Settings Section === */}
                  {!shouldHandleSpecialSaasCase && modelsReady && (
                      <section data-testid="llm-settings-section" className="flex flex-col gap-6">
                          <div className="flex items-center gap-7">
                              <h2 className="text-[28px] leading-8 tracking-[-0.02em] font-bold">LLM Settings</h2>
                              <SettingsSwitch
                                  testId="advanced-settings-switch" // Added testId
                                  defaultIsToggled={llmConfigMode === 'advanced'}
                                  onToggle={onToggleAdvancedMode}
                              >
                                  Advanced
                              </SettingsSwitch>
                          </div>
                          {llmConfigMode === 'basic' ? (
                              <ModelSelector
                                  models={modelsAndProviders} // Pass defined variable
                                  currentModel={currentSettings.LLM_MODEL}
                              />
                          ) : (
                              <>
                                  {/* FIX 4: Add type="text" */}
                                  <SettingsInput
                                      testId="llm-custom-model-input" // Added testId
                                      name="llm-custom-model-input"
                                      label="Custom Model"
                                      type="text" // Added type
                                      defaultValue={currentSettings.LLM_MODEL || ""}
                                      className="w-[680px]"
                                  />
                                  {/* FIX 5: Add type="text" */}
                                  <SettingsInput
                                      testId="base-url-input" // Added testId
                                      name="base-url-input"
                                      label="Base URL"
                                      type="text" // Added type
                                      defaultValue={currentSettings.LLM_BASE_URL || ""}
                                      className="w-[680px]"
                                  />
                              </>
                          )}
                          <SettingsInput
                              testId="llm-api-key-input" // Added testId
                              name="llm-api-key-input"
                              label="API Key"
                              type="password"
                              className="w-[680px]"
                              placeholder={isLLMKeySet ? "<hidden>" : "Enter your API key"}
                              defaultValue={isLLMKeySet ? "" : undefined} // Don't prefill password fields unless intended
                          />
                          {/* FIX 6: Add testId */}
                          <HelpLink
                              testId="llm-api-key-help-link"
                              text="Don't know your API key?"
                              linkText="Click here for instructions"
                              href="https://docs.all-hands.dev/modules/usage/llms"
                          />
                          {llmConfigMode === 'advanced' && (
                              <>
                                  {/* FIX 7: Add testId */}
                                  <SettingsDropdownInput
                                      testId="agent-input"
                                      name="agent-input" label="Agent"
                                      items={resources?.agents.map(a => ({ key: a, label: a })) || []}
                                      defaultSelectedKey={currentSettings.AGENT}
                                      isClearable={false}
                                  />
                                  {isSaas && (
                                      /* FIX 8: Add testId */
                                      <SettingsDropdownInput
                                          testId="runtime-settings-input"
                                          name="runtime-settings-input"
                                          label={<>Runtime Settings (<a href="mailto:contact@all-hands.dev">contact for access</a>)</>}
                                          items={REMOTE_RUNTIME_OPTIONS}
                                          defaultSelectedKey={(currentSettings.REMOTE_RUNTIME_RESOURCE_FACTOR ?? 1).toString()}
                                          isDisabled
                                          isClearable={false}
                                      />
                                  )}
                                  <SettingsSwitch
                                      testId="enable-confirmation-mode-switch" // Added testId
                                      onToggle={setConfirmationModeIsEnabled}
                                      defaultIsToggled={confirmationModeIsEnabled}
                                      isBeta
                                  >
                                      Enable confirmation mode
                                  </SettingsSwitch>
                                  <SettingsSwitch
                                      testId="enable-memory-condenser-switch" // Added testId
                                      name="enable-memory-condenser-switch"
                                      defaultIsToggled={!!currentSettings.ENABLE_DEFAULT_CONDENSER}
                                  >
                                      Enable memory condensation
                                  </SettingsSwitch>
                                  {confirmationModeIsEnabled && (
                                      <div>
                                          {/* FIX 9: Add testId */}
                                          <SettingsDropdownInput
                                              testId="security-analyzer-input"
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
                      {/* FIX 11: Revert variant to secondary or primary */}
                      <BrandButton type="button" variant="secondary" onClick={handleLogout}>Logout</BrandButton>
                      {/* Or add specific danger classes:
                      <BrandButton type="button" variant="secondary" onClick={handleLogout} className="text-red-500 border-red-500 hover:bg-red-900/20 hover:border-red-600">Logout</BrandButton>
                       */}
                  </section>
                  {/* === Additional Settings Section === */}
                  <section className="flex flex-col gap-6">
                      <h2 className="text-[28px] leading-8 tracking-[-0.02em] font-bold">Additional Settings</h2>
                      {/* FIX 10: Add testId */}
                      <SettingsDropdownInput
                          testId="language-input"
                          name="language-input" label="Language"
                          items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                          defaultSelectedKey={currentSettings.LANGUAGE}
                          isClearable={false}
                      />
                      <SettingsSwitch
                          testId="enable-analytics-switch" // Added testId
                          name="enable-analytics-switch"
                          defaultIsToggled={isAnalyticsEnabled ?? false}
                      > Enable analytics </SettingsSwitch>
                      <SettingsSwitch
                          testId="enable-sound-notifications-switch" // Added testId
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