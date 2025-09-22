// Path: frontend/src/types/agent-config.ts

export type ConfigurationMode = "unified" | "individual";

export interface AgentMetadata {
  role: string;
  iconLetter: string;
  isMain: boolean;
  recommendedModel: string; // just a hint for UI
  colorGradient: string;
}

// A user's chosen config per agent (selection), not the allowlist.
export interface AgentModelConfig {
  agentName: string;
  provider: string; // ProviderId, but keep string to be tolerant to future values
  model: string;
  apiKey: string | null;
  baseUrl: string | null;
  useDefault: boolean; // uses unified provider/model if true
  reasoningEffort?: string | null; // reasoning level: low, medium, high, minimal, none
}

export interface MultiAgentConfig {
  configurationMode: ConfigurationMode;
  unifiedProvider: string;
  unifiedModel: string;
  unifiedApiKey: string | null;
  unifiedBaseUrl: string | null;
  unifiedReasoningEffort?: string | null;
  agentConfigs: Record<string, AgentModelConfig>;
  providerApiKeys: Record<string, string | null>;
}

// API request/response types
export interface AgentConfigApiItem {
  agent_name: string;
  provider: string;
  model: string;
  api_key: string | null;
  base_url: string | null;
  use_default: boolean;
  reasoning_effort?: string | null;
}

export interface GetMultiAgentConfigResponse {
  configuration_mode: string;
  unified_provider: string;
  unified_model: string;
  unified_api_key: string | null;
  unified_base_url: string | null;
  unified_reasoning_effort?: string | null;
  agent_configs: Record<string, AgentConfigApiItem>;
  provider_api_keys: Record<string, string | null>;
}

export interface PostMultiAgentConfig {
  configuration_mode?: string;
  unified_provider?: string;
  unified_model?: string;
  unified_api_key?: string | null;
  unified_base_url?: string | null;
  unified_reasoning_effort?: string | null;
  agent_configs?: Record<string, AgentConfigApiItem>;
  provider_api_keys?: Record<string, string | null>;
}

// Available agents in the system
export const AVAILABLE_AGENTS = [
  "Kooder",
  "Executor",
  "Designer",
  "CodeSeeker",
  "Reviewer",
] as const;

export type AgentName = (typeof AVAILABLE_AGENTS)[number];

// Reasoning effort levels
export const REASONING_LEVELS = [
  { id: "high", label: "High", description: "Maximum reasoning capability" },
  { id: "medium", label: "Medium", description: "Balanced reasoning performance" },
  { id: "low", label: "Low", description: "Basic reasoning capabilities" },
  { id: "minimal", label: "Minimal", description: "Reduced reasoning effort" },
  { id: "none", label: "None", description: "No special reasoning" },
] as const;

export type ReasoningLevel = typeof REASONING_LEVELS[number]["id"];

// Agent metadata (kept as before)
export const AGENT_METADATA: Record<AgentName, AgentMetadata> = {
  Kooder: {
    role: "Main Orchestrator",
    iconLetter: "K",
    isMain: true,
    recommendedModel: "claude-sonnet-4-20250514",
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
  CodeSeeker: {
    role: "Code Seeker",
    iconLetter: "C",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-purple-600 to-purple-800",
  },
  Reviewer: {
    role: "Code Review & Analysis",
    iconLetter: "R",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-red-600 to-red-800",
  },
};

// Helper for UI stats
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === "unified") {
    return { modelsUsed: 1, apiKeysRequired: 1 };
  }

  const uniqueProviders = new Set<string>();
  const agentConfigs = config.agentConfigs || {};
  const customAgents = Object.values(agentConfigs).filter((c) => c && !c.useDefault);

  Object.values(agentConfigs).forEach((agentConfig) => {
    if (agentConfig) {
      uniqueProviders.add(agentConfig.useDefault ? config.unifiedProvider : agentConfig.provider);
    }
  });

  return {
    modelsUsed: Math.max(1, customAgents.length),
    apiKeysRequired: uniqueProviders.size,
  };
};
