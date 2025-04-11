/* eslint-disable @typescript-eslint/no-unused-vars */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/utils/settings-utils.ts
 * Action: UPDATE
 * Changes: [Remove PROVIDER_TOKENS extraction]
 */
import { Settings } from "#/types/settings"; // Ensure this type is updated (no tokens)

// Keep basic form data extraction if used elsewhere, otherwise remove
const extractBasicFormData = (formData: FormData): Partial<Settings> => {
  const provider = formData.get("llm-provider-input")?.toString();
  const model = formData.get("llm-model-input")?.toString();

  const llmModel =
    provider && model ? `${provider}/${model}`.toLowerCase() : undefined;
  const llmApiKey = formData.get("llm-api-key-input")?.toString(); // Keep as string
  const agent = formData.get("agent-input")?.toString();
  const languageLabel = formData.get("language-input")?.toString();
  // Map label back to value if necessary, assuming AvailableLanguages is accessible
  // const languageValue = AvailableLanguages.find(l => l.label === languageLabel)?.value;
  // For simplicity, assume dropdown value is the language code, or handle mapping
  const language = languageLabel; // Adjust if mapping needed

  return {
    LLM_MODEL: llmModel,
    LLM_API_KEY: llmApiKey, // Keep as string, handle SecretStr conversion later if needed
    AGENT: agent,
    LANGUAGE: language,
  };
};

// Keep advanced form data extraction if used
const extractAdvancedFormData = (formData: FormData): Partial<Settings> => {
  const keys = Array.from(formData.keys());
  const isUsingAdvancedOptions =
    keys.includes("use-advanced-options") ||
    formData.get("advanced-settings-switch") === "on"; // Check switch name

  let customLlmModel: string | undefined;
  let llmBaseUrl: string | undefined;
  let confirmationMode = false;
  let securityAnalyzer: string | undefined;
  let enableDefaultCondenser = false; // Default to false if switch not present/off
  let enableSoundNotifications = false; // Default to false

  if (isUsingAdvancedOptions) {
    customLlmModel = formData.get("llm-custom-model-input")?.toString();
    llmBaseUrl = formData.get("base-url-input")?.toString();
    // Check confirmation mode switch by its name/value if it has one
    confirmationMode = formData.get("enable-confirmation-mode-switch") === "on"; // Adjust name if different

    if (confirmationMode) {
      securityAnalyzer = formData.get("security-analyzer-input")?.toString();
    }
    enableDefaultCondenser =
      formData.get("enable-memory-condenser-switch") === "on";
  }
  // Sound notifications might be outside advanced toggle
  enableSoundNotifications =
    formData.get("enable-sound-notifications-switch") === "on";

  return {
    LLM_MODEL: customLlmModel, // Custom model overrides basic if provided
    LLM_BASE_URL: llmBaseUrl,
    CONFIRMATION_MODE: confirmationMode,
    SECURITY_ANALYZER: securityAnalyzer,
    ENABLE_DEFAULT_CONDENSER: enableDefaultCondenser,
    ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications, // Include sound notifications
  };
};

// Main extraction function, simplified
export const extractSettings = (formData: FormData): Partial<Settings> => {
  const basicSettings = extractBasicFormData(formData);
  const advancedSettings = extractAdvancedFormData(formData);

  // REMOVE provider token extraction
  // const githubToken = formData.get("github-token")?.toString();
  // ... etc ...
  // const providerTokens: Record<string, string> = {};

  // Combine basic and advanced, letting advanced override basic where applicable
  const combinedSettings: Partial<Settings> = {
    ...basicSettings,
    ...advancedSettings,
    // Override LLM_MODEL if custom model was provided in advanced
    LLM_MODEL: advancedSettings.LLM_MODEL || basicSettings.LLM_MODEL,
    // Ensure other potential overrides are handled if necessary
  };

  // REMOVE PROVIDER_TOKENS from return
  // combinedSettings.PROVIDER_TOKENS = providerTokens;

  // Extract other fields directly if not covered by helpers
  const userConsentsToAnalytics =
    formData.get("enable-analytics-switch")?.toString() === "on";
  combinedSettings.USER_CONSENTS_TO_ANALYTICS = userConsentsToAnalytics;

  // Handle remote runtime resource factor if present
  const rawRemoteRuntime = formData.get("runtime-settings-input")?.toString();
  // Assuming REMOTE_RUNTIME_OPTIONS is [{ key: 1, label: '...' }, ...]
  // This mapping should ideally happen closer to the API call (useSaveSettings)
  // const remoteRuntimeFactor = REMOTE_RUNTIME_OPTIONS.find(opt => opt.label === rawRemoteRuntime)?.key;
  // combinedSettings.REMOTE_RUNTIME_RESOURCE_FACTOR = remoteRuntimeFactor; // Pass raw label or map later

  return combinedSettings;
};
