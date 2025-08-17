/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/services/settings.ts
 * Action: REPLACE
 * Changes: [Added 'export' keyword to Settings type]
 */

// CHANGE: Add 'export' before the type definition
export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string;
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null;
  // REMOVE: GITHUB_TOKEN_IS_SET field (obsolete)
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  // REMOVE: PROVIDER_TOKENS field (obsolete)
  IS_NEW_USER?: boolean;
  MCP_CONFIG: {
    sse_servers: [],
    stdio_servers: [],
  },
};

export const LATEST_SETTINGS_VERSION = 5;

// Ensure DEFAULT_SETTINGS matches the updated Settings type
export const DEFAULT_SETTINGS: Settings = {
  LLM_MODEL: "anthropic/claude-3-5-sonnet-20241022", // Check if this model ID is still valid/preferred
  LLM_BASE_URL: "",
  AGENT: "CodeActAgent",
  LANGUAGE: "en",
  LLM_API_KEY: null,
  CONFIRMATION_MODE: false,
  SECURITY_ANALYZER: "",
  REMOTE_RUNTIME_RESOURCE_FACTOR: 1,
  ENABLE_DEFAULT_CONDENSER: true,
  ENABLE_SOUND_NOTIFICATIONS: false,
  USER_CONSENTS_TO_ANALYTICS: null, // Default to null to trigger consent modal
  // REMOVE: PROVIDER_TOKENS: { github: "", gitlab: "" },
  IS_NEW_USER: true, // Keep IS_NEW_USER if needed
  MCP_CONFIG: {
    sse_servers: [],
    stdio_servers: [],
  },
};

/**
 * Get the default settings
 */
export const getDefaultSettings = (): Settings => DEFAULT_SETTINGS;