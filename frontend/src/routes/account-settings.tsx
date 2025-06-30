/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/account-settings.tsx
 * Action: UPDATE
 * Changes: [Added API Key visibility toggle with eye icon]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios';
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
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { isCustomModel } from "#/utils/is-custom-model";
import { organizeModelsAndProviders } from "#/utils/organize-models-and-providers";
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

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<any>;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-base-secondary border border-tertiary rounded-xl p-6 hover:border-tertiary-light transition-all duration-200 ${className}`}>
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-tertiary-alt mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ status, text }: { status: 'connected' | 'active' | 'set'; text: string }) => {
  const colors = {
    connected: 'bg-success/20 text-success border-success/30',
    active: 'bg-primary/20 text-primary border-primary/30',
    set: 'bg-success/20 text-success border-success/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Custom API Key Input Component with Toggle
const ApiKeyInput = ({ 
  testId, 
  name, 
  label, 
  className = "", 
  placeholder,
  currentValue = "",
  isKeySet = false
}: {
  testId: string;
  name: string;
  label: string;
  className?: string;
  placeholder?: string;
  currentValue?: string;
  isKeySet?: boolean;
}) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [isEditing, setIsEditing] = React.useState(false);

  // Check if the current value is masked (contains asterisks or is the hidden placeholder)
  const isMaskedValue = currentValue === "**********" || currentValue?.includes("*") || false;
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (!isEditing) {
      setIsEditing(true);
    }
  };

  const handleFocus = () => {
    if (isMaskedValue && !isEditing) {
      setIsEditing(true);
      setValue(""); // Clear the field when user starts editing a masked value
    }
  };

  // Determine what to show in the input
  let displayValue = "";
  let displayPlaceholder = placeholder;

  if (isEditing) {
    // User is actively editing - show their input
    displayValue = value;
    displayPlaceholder = "Enter new API key";
  } else if (isMaskedValue && isKeySet) {
    // Show masked value from backend
    displayValue = currentValue;
    displayPlaceholder = "";
  } else if (currentValue && !isMaskedValue) {
    // Show real value (if backend ever sends it)
    displayValue = currentValue;
    displayPlaceholder = "";
  } else {
    // No value set
    displayValue = "";
    displayPlaceholder = placeholder || "Enter your API key";
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
        {isMaskedValue && !isEditing && (
          <span className="ml-2 text-xs text-yellow-400">
            (API key is set but hidden for security - click to change)
          </span>
        )}
      </label>
      <div className="relative">
        <input
          data-testid={testId}
          name={name}
          type={showPassword ? "text" : "password"}
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={displayPlaceholder}
          className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent pr-10"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
              <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>
      {isMaskedValue && !isEditing && (
        <p className="text-xs text-gray-400 mt-1">
          Your API key is securely stored. The dots you see are for security - your real key is not displayed.
        </p>
      )}
    </div>
  );
};

function AccountSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
    isLoading: isLoadingSettings,
    isDefault: isUsingDefaultSettings,
  } = useSettings();
  const { data: config } = useConfig();
  const {
    data: resources,
    isFetching: isFetchingResources,
    isSuccess: isSuccessfulResources,
  } = useAIConfigOptions();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  React.useEffect(() => {
    // Console logging removed for production
  }, [settings, isLoadingSettings, isFetchingSettings, isFetched, isSuccessfulSettings, isUsingDefaultSettings]);

  const isFetching = isLoadingSettings || isFetchingResources;
  const isSuccess = isSuccessfulSettings && isSuccessfulResources;

  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings;

  const determineWhetherToToggleAdvancedSettings = React.useCallback(() => {
    if (shouldHandleSpecialSaasCase) {
        return false; // Changed from true to false to default to basic mode
    }
    if (isSuccess && currentSettings && resources?.models) {
        const customModel = isCustomModel(resources.models, currentSettings.LLM_MODEL);
        const baseUrlChanged = currentSettings.LLM_BASE_URL !== DEFAULT_SETTINGS.LLM_BASE_URL;
        const confirmationModeChanged = currentSettings.CONFIRMATION_MODE !== DEFAULT_SETTINGS.CONFIRMATION_MODE;
        const condenserChanged = currentSettings.ENABLE_DEFAULT_CONDENSER !== DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER;
        return customModel || baseUrlChanged || confirmationModeChanged || condenserChanged;
    }
    return false;
  }, [shouldHandleSpecialSaasCase, isSuccess, currentSettings, resources?.models]);

  const isLLMKeySet = currentSettings.LLM_API_KEY === "**********";
  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [llmConfigMode, setLlmConfigMode] = React.useState<'basic' | 'advanced'>("basic");
  const [confirmationModeIsEnabled, setConfirmationModeIsEnabled] = React.useState(false);

  React.useEffect(() => {
      // Always force basic mode on load, regardless of settings complexity
      setLlmConfigMode("basic");
      
      if (currentSettings && isFetched && !isUsingDefaultSettings) {
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      } else if (isUsingDefaultSettings) {
         setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
      }
  }, [currentSettings, isFetched, isUsingDefaultSettings]);

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const modelsAndProviders = React.useMemo(
      () => organizeModelsAndProviders(resources?.models || []),
      [resources?.models]
  );

  const onSubmit = (formData: FormData) => {
      const rawFormData: Record<string, string | undefined> = {};
       formData.forEach((value, key) => {
           rawFormData[key] = value.toString();
       });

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
      const securityAnalyzerInput = formData.get("security-analyzer-input")?.toString() || null;

      let llmApiKey: string | null | undefined;
      if (llmApiKeyInput === "") llmApiKey = "";
      else if (llmApiKeyInput) llmApiKey = llmApiKeyInput;
      else llmApiKey = undefined;

      const finalLlmModel = shouldHandleSpecialSaasCase ? undefined : customLlmModel || basicLlmModel || currentSettings.LLM_MODEL;
      const finalLlmBaseUrl = shouldHandleSpecialSaasCase ? undefined : llmBaseUrl;
      const finalLlmApiKey = shouldHandleSpecialSaasCase ? undefined : llmApiKey;

      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_DEFAULT_CONDENSER: enableMemoryCondenser,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
          LLM_MODEL: finalLlmModel,
          LLM_BASE_URL: finalLlmBaseUrl,
          LLM_API_KEY: finalLlmApiKey,
          AGENT: agentInput,
          SECURITY_ANALYZER: confirmationModeIsEnabled ? securityAnalyzerInput : null,
          REMOTE_RUNTIME_RESOURCE_FACTOR: remoteRuntimeResourceFactor,
          CONFIRMATION_MODE: confirmationModeIsEnabled,
      };

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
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
               setLlmConfigMode("basic");
               setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
      try { await signOut(); posthog.reset(); }
      catch (error) {
         console.error("Logout failed:", error); displayErrorToast("Logout failed. Please try again.");
         }
  };

  if (isFetching) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="large" />
        </div>
      );
  }

  const onToggleAdvancedMode = (isToggled: boolean) => {
      const newMode = isToggled ? "advanced" : "basic";
      setLlmConfigMode(newMode);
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
              className="space-y-6"
          >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* === LLM Configuration Card === */}
                  {!shouldHandleSpecialSaasCase && (
                      <SettingsCard
                          title="LLM Configuration"
                          description="Configure your AI model settings and preferences"
                          className="lg:col-span-2"
                      >
                          {modelsReady ? (
                              <div className="space-y-6">
                                  <div className="flex items-center justify-between">
                                      <span className="text-sm font-medium text-gray-300">Configuration Mode</span>
                                      <SettingsSwitch
                                          testId="advanced-settings-switch"
                                          key={`advanced-switch-${llmConfigMode}`}
                                          defaultIsToggled={llmConfigMode === 'advanced'}
                                          onToggle={onToggleAdvancedMode}
                                      >
                                          Advanced
                                      </SettingsSwitch>
                                  </div>

                                  {llmConfigMode === 'basic' ? (
                                      <div className="space-y-6">
                                          <ModelSelector
                                              key={`model-selector-${currentSettings.LLM_MODEL}`}
                                              models={modelsAndProviders}
                                              currentModel={currentSettings.LLM_MODEL}
                                          />
                                          <ApiKeyInput
                                              testId="llm-api-key-input"
                                              name="llm-api-key-input"
                                              label="API Key"
                                              className="w-full max-w-2xl"
                                              placeholder="Enter your API key"
                                              currentValue={currentSettings.LLM_API_KEY || ""}
                                              isKeySet={isLLMKeySet}
                                          />
                                          {isLLMKeySet && (
                                              <div className="p-3 bg-success/10 border border-success/20 rounded-lg max-w-2xl">
                                                  <div className="flex items-center justify-between">
                                                      <span className="text-sm text-success">API Key Status</span>
                                                      <StatusBadge status="set" text="Configured" />
                                                  </div>
                                              </div>
                                          )}
                                          <HelpLink
                                              testId="llm-api-key-help-link"
                                              text="Don't know your API key?"
                                              linkText="Click here for instructions"
                                              href="https://docs.all-hands.dev/modules/usage/installation#getting-an-api-key"
                                          />
                                      </div>
                                  ) : (
                                      <div className="space-y-6">
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                              <SettingsInput
                                                  testId="llm-custom-model-input"
                                                  key={`custom-model-${currentSettings.LLM_MODEL}`}
                                                  name="llm-custom-model-input"
                                                  label="Custom Model"
                                                  type="text"
                                                  defaultValue={currentSettings.LLM_MODEL || ""}
                                                  className="w-full"
                                                  placeholder="vendor/model-name-variant"
                                              />
                                              <ApiKeyInput
                                                  testId="llm-api-key-input"
                                                  name="llm-api-key-input"
                                                  label="API Key"
                                                  className="w-full"
                                                  placeholder="Enter your API key"
                                                  currentValue={currentSettings.LLM_API_KEY || ""}
                                                  isKeySet={isLLMKeySet}
                                              />
                                          </div>
                                          <SettingsInput
                                              testId="base-url-input"
                                              key={`base-url-${currentSettings.LLM_BASE_URL}`}
                                              name="base-url-input"
                                              label="Base URL"
                                              type="text"
                                              defaultValue={currentSettings.LLM_BASE_URL || ""}
                                              className="w-full max-w-2xl"
                                              placeholder="https://api.example.com/v1"
                                          />
                                          {isLLMKeySet && (
                                              <div className="p-3 bg-success/10 border border-success/20 rounded-lg max-w-2xl">
                                                  <div className="flex items-center justify-between">
                                                      <span className="text-sm text-success">API Key Status</span>
                                                      <StatusBadge status="set" text="Configured" />
                                                  </div>
                                              </div>
                                          )}
                                          <HelpLink
                                              testId="llm-api-key-help-link"
                                              text="Don't know your API key?"
                                              linkText="Click here for instructions"
                                              href="https://docs.all-hands.dev/modules/usage/installation#getting-an-api-key"
                                          />
                                      </div>
                                  )}

                                  {llmConfigMode === 'advanced' && (
                                      <div className="space-y-4 pt-4 border-t border-tertiary">
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                              <div className="w-full">
                                                  <SettingsDropdownInput
                                                      testId="agent-input"
                                                      key={`agent-${currentSettings.AGENT}`}
                                                      name="agent-input" 
                                                      label="Agent"
                                                      items={resources?.agents.map(a => ({ key: a, label: a })) || []}
                                                      defaultSelectedKey={currentSettings.AGENT}
                                                      isClearable={false}
                                                  />
                                              </div>
                                              {isSaas && (
                                                  <div className="w-full">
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
                                                  </div>
                                              )}
                                          </div>
                                          <div className="space-y-3">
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
                                              {confirmationModeIsEnabled && (
                                                  <div key="security-analyzer-div" className="w-full max-w-md">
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
                                          </div>
                                      </div>
                                  )}
                              </div>
                          ) : (
                              <div className="flex justify-center items-center p-8">
                                  <LoadingSpinner size={"small"}/> 
                                  <span className="ml-2 text-tertiary-alt">Loading LLM options...</span>
                              </div>
                          )}
                      </SettingsCard>
                  )}

                  {/* === Account & Connections Card === */}
                  <SettingsCard
                      title="Account & Connections"
                      description="Manage your account and connected services"
                  >
                      <div className="space-y-4">
                          {isSaas && config?.APP_SLUG && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">GitHub Integration</span>
                                      <StatusBadge status="connected" text="Available" />
                                  </div>
                                  <Link to={`https://github.com/apps/${config.APP_SLUG}/installations/new`} target="_blank" rel="noreferrer noopener">
                                      <BrandButton type="button" variant="secondary" className="w-full">
                                          Configure GitHub App Repositories
                                      </BrandButton>
                                  </Link>
                              </div>
                          )}

                          {user?.identities && user.identities.length > 0 && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">Connected Accounts</span>
                                      <StatusBadge status="active" text="Active" />
                                  </div>
                                  <div className="space-y-1">
                                      {user.identities.map((id) => (
                                          <div key={id.provider} className="text-sm text-gray-300 capitalize">
                                              {id.provider} (as {id.identity_data?.user_name || id.identity_data?.email || '...'})
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          )}

                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={handleLogout} 
                              className="w-full hover:bg-red-600/20 hover:border-red-600 hover:text-red-500 border-neutral-600"
                          >
                              Logout
                          </BrandButton>
                      </div>
                  </SettingsCard>

                  {/* === Preferences Card === */}
                  <SettingsCard
                      title="Preferences"
                      description="Customize your workspace experience"
                  >
                      <div className="space-y-4">
                          <div className="w-full max-w-md">
                              <SettingsDropdownInput
                                  testId="language-input"
                                  key={`language-${currentSettings.LANGUAGE}`}
                                  name="language-input" 
                                  label="Language"
                                  items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                                  defaultSelectedKey={currentSettings.LANGUAGE}
                                  isClearable={false}
                              />
                          </div>

                          <div className="space-y-3">
                              <SettingsSwitch
                                  testId="enable-analytics-switch"
                                  key={`analytics-${isAnalyticsEnabled}`}
                                  name="enable-analytics-switch"
                                  defaultIsToggled={isAnalyticsEnabled ?? false}
                              > 
                                  Enable analytics 
                              </SettingsSwitch>
                              <SettingsSwitch
                                  testId="enable-sound-notifications-switch"
                                  key={`sound-${currentSettings.ENABLE_SOUND_NOTIFICATIONS}`}
                                  name="enable-sound-notifications-switch"
                                  defaultIsToggled={!!currentSettings.ENABLE_SOUND_NOTIFICATIONS}
                              > 
                                  Enable sound notifications 
                              </SettingsSwitch>
                          </div>
                      </div>
                  </SettingsCard>
              </div>

              {/* === Action Bar === */}
              <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                          <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
                      </div>
                      <div className="flex items-center gap-3">
                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={() => setResetSettingsModalIsOpen(true)}
                              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
                          >
                              Reset to defaults
                          </BrandButton>
                          <BrandButton 
                              type="submit" 
                              variant="primary" 
                              isDisabled={isSavingSettings}
                          >
                              {isSavingSettings ? "Saving..." : "Save Changes"}
                          </BrandButton>
                      </div>
                  </div>
              </div>
          </form>

          {/* === Reset Confirmation Modal === */}
          {resetSettingsModalIsOpen && (
              <ModalBackdrop onClose={() => setResetSettingsModalIsOpen(false)}>
                  <div data-testid="reset-modal" onClick={(e) => e.stopPropagation()} className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"> 
                      <p className="text-lg font-semibold">Reset Settings?</p> 
                      <p className="text-sm text-tertiary-alt">Are you sure you want to reset all settings to their default values?</p> 
                      <div className="w-full flex gap-3 mt-4"> 
                          <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetSettingsModalIsOpen(false)}>Cancel</BrandButton> 
                          <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>Reset</BrandButton> 
                      </div> 
                  </div>
              </ModalBackdrop>
          )}
      </>
  );
}

export default AccountSettings;