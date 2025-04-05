/* FILE STATUS: PARTIAL
 * Path: /frontend/src/utils/settings-utils.ts
 * Action: UPDATE
 * Changes: [Refined reduce filter to correctly handle null/undefined]
 */
import { Settings } from "#/types/settings";

// Helper functions remain the same
const extractBasicFormData = (formData: FormData): Partial<Settings> => {
   // ... (implementation from previous correct version)
   const provider = formData.get("llm-provider-input")?.toString();
   const model = formData.get("llm-model-input")?.toString();
   const LLM_MODEL = provider && model ? `${provider}/${model}`.toLowerCase() : undefined;
   const LLM_API_KEY = formData.get("llm-api-key-input")?.toString();
   const AGENT = formData.get("agent")?.toString();
   const LANGUAGE = formData.get("language")?.toString();
   return { LLM_MODEL, LLM_API_KEY, AGENT, LANGUAGE, };
};

const extractAdvancedFormData = (formData: FormData): Partial<Pick<Settings, 'LLM_BASE_URL' | 'CONFIRMATION_MODE' | 'SECURITY_ANALYZER' | 'ENABLE_DEFAULT_CONDENSER'>> & { CUSTOM_LLM_MODEL?: string } => {
  // ... (implementation from previous correct version)
  let CUSTOM_LLM_MODEL: string | undefined;
  let LLM_BASE_URL: string | undefined;
  let CONFIRMATION_MODE = false;
  let SECURITY_ANALYZER: string | undefined;
  let ENABLE_DEFAULT_CONDENSER = false;

  CONFIRMATION_MODE = formData.get("enable-confirmation-mode-switch") === "on";
  ENABLE_DEFAULT_CONDENSER = formData.get("enable-memory-condenser-switch") === "on";
  CUSTOM_LLM_MODEL = formData.get("llm-custom-model-input")?.toString();
  LLM_BASE_URL = formData.get("base-url-input")?.toString();
  if (CONFIRMATION_MODE) {
    SECURITY_ANALYZER = formData.get("security-analyzer-input")?.toString();
  }
  return { CUSTOM_LLM_MODEL, LLM_BASE_URL, CONFIRMATION_MODE, SECURITY_ANALYZER, ENABLE_DEFAULT_CONDENSER };
};

// Update extractSettings to remove provider tokens
export const extractSettings = (formData: FormData): Partial<Settings> => {
  const { LLM_MODEL, LLM_API_KEY, AGENT, LANGUAGE } =
    extractBasicFormData(formData);

  const {
    CUSTOM_LLM_MODEL,
    LLM_BASE_URL,
    CONFIRMATION_MODE,
    SECURITY_ANALYZER,
    ENABLE_DEFAULT_CONDENSER,
  } = extractAdvancedFormData(formData);


  // Construct the settings object
   const settingsData = {
      LLM_MODEL: CUSTOM_LLM_MODEL || LLM_MODEL,
      LLM_API_KEY: LLM_API_KEY, // API Key might be "" or undefined, handle appropriately in saveSettings
      AGENT: AGENT,
      LANGUAGE: LANGUAGE,
      LLM_BASE_URL: LLM_BASE_URL,
      CONFIRMATION_MODE: CONFIRMATION_MODE,
      SECURITY_ANALYZER: CONFIRMATION_MODE ? (SECURITY_ANALYZER || "") : "",
      ENABLE_DEFAULT_CONDENSER: ENABLE_DEFAULT_CONDENSER,
  };

   // Filter out keys where the value is undefined or null
    const filteredSettings: Partial<Settings> = {};
    for (const key in settingsData) {
        const typedKey = key as keyof typeof settingsData;
        if (settingsData[typedKey] !== undefined && settingsData[typedKey] !== null) {
             // Need to ensure value matches the expected type in Settings
             // This simple assignment might still cause issues if types mismatch (e.g., expecting string, got boolean)
             // But it directly addresses the null/undefined filter issue.
             filteredSettings[typedKey as keyof Settings] = settingsData[typedKey] as any; // Use 'as any' carefully, or add type checks
        }
    }
    return filteredSettings;
};