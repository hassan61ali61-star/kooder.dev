// frontend/src/types/settings.ts
// Add these new fields to the existing types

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

// Frontend State Settings Type
export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null;
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null;
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  IS_NEW_USER?: boolean;
  MCP_CONFIG?: MCPConfig;
  // Deployment tokens (masked for frontend) - NEW
  deployment_tokens?: {
    vercel?: string;
  };
  // Agent Tools Settings - NEW
  APP_TESTING_ENABLED: boolean;
  HIGH_POWER_MODEL_ENABLED: boolean;
  MAX_AUTONOMY_ENABLED: boolean;
  WEB_SEARCH_ENABLED: boolean;
  REVIEWER_ENABLED: boolean;
  DESIGNER_ENABLED: boolean;
  IMAGE_GENERATION_ENABLED: boolean;
  // ADD THESE TWO NEW FIELDS:
  MODE: 'GP' | 'EP' | 'NP';
  TASK_COMPLEXITY: 'simple' | 'medium' | 'complex' | null;
};

// Type matching the backend GET /api/settings response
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
  // Deployment tokens - NEW
  deployment_tokens?: {
    vercel?: string;
  };
  // Agent Tools Settings - NEW
  app_testing_enabled: boolean | null;
  high_power_model_enabled: boolean | null;
  max_autonomy_enabled: boolean | null;
  web_search_enabled: boolean | null;
  reviewer_enabled: boolean | null;
  designer_enabled: boolean | null;
  image_generation_enabled: boolean | null;
  // ADD THESE TWO NEW FIELDS:
  mode: 'GP' | 'EP' | 'NP' | null;
  task_complexity: 'simple' | 'medium' | 'complex' | null;
};

// Type matching the frontend POST /api/settings request body
export type PostSettings = Partial<{
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null;
  REMOTE_RUNTIME_RESOURCE_FACTOR?: number | null;
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  mcp_config?: MCPConfig;
  // Deployment tokens - NEW
  deployment_tokens?: {
    vercel?: string;
  };
  // Agent Tools Settings - NEW
  APP_TESTING_ENABLED: boolean;
  HIGH_POWER_MODEL_ENABLED: boolean;
  MAX_AUTONOMY_ENABLED: boolean;
  WEB_SEARCH_ENABLED: boolean;
  REVIEWER_ENABLED: boolean;
  IMAGE_GENERATION_ENABLED: boolean;
  DESIGNER_ENABLED: boolean;
  // ADD THESE TWO NEW FIELDS:
  MODE: 'GP' | 'EP' | 'NP';
  TASK_COMPLEXITY: 'simple' | 'medium' | 'complex' | null;
}>;

// Type matching the backend POST /api/settings request body
export type PostApiSettings = Partial<{
  llm_model: string;
  llm_base_url: string;
  agent: string;
  language: string;
  llm_api_key: string | null;
  confirmation_mode: boolean;
  security_analyzer: string | null;
  remote_runtime_resource_factor: number | null;
  enable_default_condenser: boolean;
  enable_sound_notifications: boolean;
  user_consents_to_analytics: boolean | null;
  mcp_config?: MCPConfig;
  // Deployment tokens - NEW
  deployment_tokens?: {
    vercel?: string;
  };
  // Agent Tools Settings - NEW
  app_testing_enabled: boolean;
  high_power_model_enabled: boolean;
  max_autonomy_enabled: boolean;
  web_search_enabled: boolean;
  reviewer_enabled: boolean;
  designer_enabled: boolean;
  image_generation_enabled: boolean;
  // ADD THESE TWO NEW FIELDS:
  mode: 'GP' | 'EP' | 'NP';
  task_complexity: 'simple' | 'medium' | 'complex' | null;
}>;