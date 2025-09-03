/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: UPDATED
 * Path: frontend/src/routes/account-settings.tsx
 * Action: REPLACE
 * Changes: [Replaced LLM Configuration with Multi-Agent Configuration Link]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios';
import { BrandButton } from "#/components/features/settings/brand-button";
import { SettingsDropdownInput } from "#/components/features/settings/settings-dropdown-input";
import { SettingsSwitch } from "#/components/features/settings/settings-switch";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { useConfig } from "#/hooks/query/use-config";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context";
import { AvailableLanguages } from "#/i18n";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { PostSettings } from "#/types/settings";
import { AVAILABLE_AGENTS } from "#/types/agent-config";

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<Record<string, unknown>>;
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
const StatusBadge = ({ status, text }: { status: 'connected' | 'active' | 'set' | 'info'; text: string }) => {
  const colors = {
    connected: 'bg-success/20 text-success border-success/30',
    active: 'bg-primary/20 text-primary border-primary/30',
    set: 'bg-success/20 text-success border-success/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Arrow Icon Component (simple SVG)
const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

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
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  const isFetching = isLoadingSettings || isFetchingSettings;
  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings;

  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const onSubmit = (formData: FormData) => {
      const languageLabel = formData.get("language-input")?.toString();
      const languageValue = AvailableLanguages.find(({ label }) => label === languageLabel)?.value;
      const userConsentsToAnalytics = formData.get("enable-analytics-switch")?.toString() === "on";
      const enableSoundNotifications = formData.get("enable-sound-notifications-switch")?.toString() === "on";

      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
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
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
          // Note: LLM settings are now handled in the multi-agent configuration page
      };

      saveSettings(resetPayload, {
          onSuccess: () => {
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              if (formRef.current) formRef.current.reset();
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
      try { 
          await signOut(); 
          posthog.reset(); 
      }
      catch (error) {
         // eslint-disable-next-line no-console
         console.error("Logout failed:", error); 
         displayErrorToast("Logout failed. Please try again.");
      }
  };

  if (isFetching) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="large" />
        </div>
      );
  }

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
                  
                {/* === Multi-Agent Configuration Link Card === */}
                {!shouldHandleSpecialSaasCase && (
                    <SettingsCard
                        title="AI Agent Configuration"  // Changed title
                        description="Configure AI models for your agents"
                        className="lg:col-span-2"
                    >
                        <Link to="/settings/agent-config">  {/* Updated link */}
                            <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary hover:border-primary transition-all duration-200 group cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <StatusBadge status="info" text={`${AVAILABLE_AGENTS.length} Agents`} />
                                            <StatusBadge status="active" text="Unified Mode" />
                                            {currentSettings.LLM_API_KEY === "**********" && (
                                                <StatusBadge status="set" text="API Key Configured" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm text-white font-medium mb-1">
                                                Multi-Agent Configuration
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                Configure individual models for each agent or use a unified configuration for all agents. 
                                                Optimize performance by matching models to agent capabilities.
                                            </p>
                                        </div>
                                    </div>
                                    <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors flex-shrink-0" />
                                </div>
                            </div>
                        </Link>
                        
                        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <p className="text-xs text-blue-400 flex items-start gap-2">
                                <span className="flex-shrink-0">💡</span>
                                <span>
                                    Choose between unified configuration (one model for all agents) or individual configuration 
                                    (specific model per agent). Manage API keys and optimize based on your needs.
                                </span>
                            </p>
                        </div>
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