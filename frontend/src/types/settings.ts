/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/types/settings.ts
 * Action: VERIFY/UPDATE
 * Changes: [Ensure PostSettings uses lowercase mcp_config]
 */

export type Provider = "github" | "gitlab";

export type MCPSSEServer = {
  url: string;
  api_key?: string;
};

export type MCPStdioServer = {
  name: string;
  command: string;
  args?: string[];
  env?: Record<string, string>;
};

export type MCPConfig = {
  sse_servers: (string | MCPSSEServer)[];
  stdio_servers: MCPStdioServer[];
  shttp_servers: (string | MCPSHTTPServer)[];
};

export type MCPSHTTPServer = {
  url: string;
  api_key?: string;
};

// Frontend State Settings Type (No tokens)
export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null; // Allow null
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null; // Allow null
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  IS_NEW_USER?: boolean;
  MCP_CONFIG?: MCPConfig;  // UPPERCASE in Settings
};

// Type matching the backend GET /api/settings response (No tokens)
export type ApiSettings = {
  llm_model: string | null;
  llm_base_url: string | null;
  agent: string | null;
  language: string | null;
  llm_api_key: string | null;
  confirmation_mode: boolean | null;
  security_analyzer: string | null;
  remote_runtime_resource_factor: number | null;
  enable_default_condenser: boolean | null;
  enable_sound_notifications: boolean | null;
  user_consents_to_analytics: boolean | null;
  IS_NEW_USER?: boolean | null;
  mcp_config?: {
    sse_servers: (string | MCPSSEServer)[];
    stdio_servers: MCPStdioServer[];
    shttp_servers: (string | MCPSHTTPServer)[];
  };
};

// Type matching the frontend POST /api/settings request body (No tokens)
// Represents fields the user can potentially change via the form
export type PostSettings = Partial<{ // Use Partial - frontend might only send changed fields
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null; // '', value, or undefined
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null;
  // CHANGE: Allow number, null, or undefined (via Partial)
  REMOTE_RUNTIME_RESOURCE_FACTOR?: number | null;
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  mcp_config?: MCPConfig;  // LOWERCASE in PostSettings - this is what we send to save
}>;

// Type matching the backend POST /api/settings request body it expects (No tokens)
// Should align closely with PostSettings, backend handles mapping if needed
export type PostApiSettings = Partial<{ // Use Partial
  llm_model: string;
  llm_base_url: string;
  agent: string;
  language: string;
  llm_api_key: string | null; // '', value, or undefined
  confirmation_mode: boolean;
  security_analyzer: string | null;
  // CHANGE: Allow number or null from frontend (undefined removed by mapping)
  remote_runtime_resource_factor: number | null;
  enable_default_condenser: boolean;
  enable_sound_notifications: boolean;
  user_consents_to_analytics: boolean | null;
  mcp_config?: MCPConfig;
}>;