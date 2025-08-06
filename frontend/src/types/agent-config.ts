/* eslint-disable prettier/prettier */
// Path: frontend/src/types/agent-config.ts
// Agent configuration type definitions - NO IMPORTS, NO SERVICE CODE

export type ConfigurationMode = "unified" | "individual";

export interface AgentMetadata {
  role: string;
  iconLetter: string;
  isMain: boolean;
  recommendedModel: string;
  colorGradient: string;
}

export interface AgentModelConfig {
  agentName: string;
  provider: string;
  model: string;
  apiKey: string | null;
  baseUrl: string | null;
  useDefault: boolean;
}

export interface MultiAgentConfig {
  configurationMode: ConfigurationMode;
  unifiedProvider: string;
  unifiedModel: string;
  unifiedApiKey: string | null;
  unifiedBaseUrl: string | null;
  agentConfigs: Record<string, AgentModelConfig>;
  providerApiKeys: Record<string, string | null>;
}

// API request/response types
export interface GetMultiAgentConfigResponse {
  configuration_mode: string;
  unified_provider: string;
  unified_model: string;
  unified_api_key: string | null;
  unified_base_url: string | null;
  agent_configs: Record<string, any>;
  provider_api_keys: Record<string, string | null>;
}

export interface PostMultiAgentConfig {
  configuration_mode?: string;
  unified_provider?: string;
  unified_model?: string;
  unified_api_key?: string | null;
  unified_base_url?: string | null;
  agent_configs?: Record<string, any>;
  provider_api_keys?: Record<string, string | null>;
}

// Model option interface
export interface ModelOption {
  id: string;
  name: string;
  info: string;
  recommended?: boolean;
}

// Available agents in the system
export const AVAILABLE_AGENTS = [
  "Kooder",
  "Executor",
  "Designer",
  "General_Executor",
] as const;
export type AgentName = (typeof AVAILABLE_AGENTS)[number];

// Agent metadata
export const AGENT_METADATA: Record<AgentName, AgentMetadata> = {
  Kooder: {
    role: "Main Orchestrator",
    iconLetter: "K",
    isMain: true,
    recommendedModel: "o3-2025-04-16",
    colorGradient: "from-blue-600 to-blue-800",
  },
  Executor: {
    role: "Task Execution",
    iconLetter: "E",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-green-600 to-green-800",
  },
  Designer: {
    role: "UI/UX Design",
    iconLetter: "D",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-orange-600 to-orange-800",
  },
  General_Executor: {
    role: "General Tasks",
    iconLetter: "G",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-pink-600 to-pink-800",
  },
};

// Available models by provider - with proper typing
export const MODELS_BY_PROVIDER: Record<string, ModelOption[]> = {
  anthropic: [
    {
      id: "claude-opus-4-1-20250805",
      name: "claude-opus-4-1-20250805",
      info: "Higher cost, best for complex tasks",
    },
    {
      id: "claude-sonnet-4-20250514",
      name: "claude-sonnet-4-20250514",
      info: "Best balance of speed, cost, and capability",
      recommended: true,
    },
  ],
  openai: [
    {
    id: "o3-2025-04-16",
    name: "o3-2025-04-16",
    info: "Best model for following instructions",
    recommended: true,
    },
    {
      id: "o4-mini",
      name: "o4-mini",
      info: "Good for Medium tasks",
    },
  ],
  google: [
    {
      id: "gemini-2.5-pro",
      name: "gemini-2.5-pro",
      info: "Latest Gemini model",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
  moonshot: [
    {
      id: "moonshot/kimi-k2-0711-preview",
      name: "kimi-k2-0711-preview",
      info: "Most cost-effective for Medium tasks",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
  Qwen: [
    {
      id: "dashscope/qwen3-coder-plus-2025-07-22",
      name: "qwen3-coder-plus-2025-07-22",
      info: "Most cost-effective for Medium tasks",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
};

// Helper function
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === "unified") {
    return {
      modelsUsed: 1,
      estimatedCost: "~$0.02",
      apiKeysRequired: 1,
    };
  }

  const uniqueProviders = new Set<string>();
  const customAgents = Object.values(config.agentConfigs).filter(
    (c) => !c.useDefault,
  );

  Object.values(config.agentConfigs).forEach((agentConfig) => {
    uniqueProviders.add(
      agentConfig.useDefault ? config.unifiedProvider : agentConfig.provider,
    );
  });

  return {
    modelsUsed: Math.max(1, customAgents.length),
    estimatedCost: customAgents.length > 2 ? "~$0.04" : "~$0.03",
    apiKeysRequired: uniqueProviders.size,
  };
};
