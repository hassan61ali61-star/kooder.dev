// frontend/src/services/settings.ts
// Add the agent tools fields to Settings type and DEFAULT_SETTINGS

import { MCPSSEServer, MCPStdioServer, MCPSHTTPServer } from '#/types/settings';

export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string;
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null;
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  IS_NEW_USER?: boolean;
  MCP_CONFIG: {
    sse_servers: (string | MCPSSEServer)[];
    stdio_servers: MCPStdioServer[];
    shttp_servers: (string | MCPSHTTPServer)[];
  };
  // ADD THESE TWO NEW FIELDS:
  MODE: 'GP' | 'EP' | 'NP';
  TASK_COMPLEXITY: 'simple' | 'medium' | 'complex' | null;
  // Agent Tools Settings
  APP_TESTING_ENABLED: boolean;
  HIGH_POWER_MODEL_ENABLED: boolean;
  MAX_AUTONOMY_ENABLED: boolean;
  WEB_SEARCH_ENABLED: boolean;
  REVIEWER_ENABLED: boolean;
  DESIGNER_ENABLED: boolean;
  IMAGE_GENERATION_ENABLED: boolean;
  // Deployment tokens for various deployment services
  deployment_tokens?: {
    vercel?: string;
    // Future services can be added here (aws, netlify, etc.)
  };
};

export const LATEST_SETTINGS_VERSION = 5;

// Ensure DEFAULT_SETTINGS matches the updated Settings type
export const DEFAULT_SETTINGS: Settings = {
  LLM_MODEL: "anthropic/claude-3-5-sonnet-20241022",
  LLM_BASE_URL: "",
  AGENT: "CodeActAgent",
  LANGUAGE: "en",
  LLM_API_KEY: null,
  CONFIRMATION_MODE: false,
  SECURITY_ANALYZER: "",
  REMOTE_RUNTIME_RESOURCE_FACTOR: 1,
  ENABLE_DEFAULT_CONDENSER: true,
  ENABLE_SOUND_NOTIFICATIONS: false,
  USER_CONSENTS_TO_ANALYTICS: null,
  IS_NEW_USER: true,
  MCP_CONFIG: {
    sse_servers: [],
    stdio_servers: [],
    shttp_servers: [],
  },
  // ADD THESE TWO NEW DEFAULTS:
  MODE: 'GP',  // Default to General mode
  TASK_COMPLEXITY: 'medium',  // Default to medium complexity
  // Agent Tools Settings defaults
  APP_TESTING_ENABLED: true,
  HIGH_POWER_MODEL_ENABLED: false,
  MAX_AUTONOMY_ENABLED: false,
  WEB_SEARCH_ENABLED: true,  // Default to enabled
  IMAGE_GENERATION_ENABLED: false,
  REVIEWER_ENABLED: false,
  DESIGNER_ENABLED: true,
  // Deployment tokens default to empty
  deployment_tokens: {},
};

/**
 * Get the default settings
 */
export const getDefaultSettings = (): Settings => DEFAULT_SETTINGS;