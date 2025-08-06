// Path: frontend/src/types/agent-config.ts
// New file for agent configuration types

export type ConfigurationMode = 'unified' | 'individual';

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

// Available agents in the system
export const AVAILABLE_AGENTS = ['Kooder', 'Executor', 'Designer', 'General_Executor'] as const;
export type AgentName = typeof AVAILABLE_AGENTS[number];

// Agent metadata
export const AGENT_METADATA: Record<AgentName, AgentMetadata> = {
  Kooder: {
    role: 'Main Orchestrator',
    iconLetter: 'K',
    isMain: true,
    recommendedModel: 'claude-3-opus-20240229',
    colorGradient: 'from-blue-600 to-blue-800'
  },
  Executor: {
    role: 'Task Execution',
    iconLetter: 'E',
    isMain: false,
    recommendedModel: 'gpt-4o',
    colorGradient: 'from-green-600 to-green-800'
  },
  Designer: {
    role: 'UI/UX Design',
    iconLetter: 'D',
    isMain: false,
    recommendedModel: 'claude-3-opus-20240229',
    colorGradient: 'from-orange-600 to-orange-800'
  },
  General_Executor: {
    role: 'General Tasks',
    iconLetter: 'G',
    isMain: false,
    recommendedModel: 'claude-3-haiku-20240307',
    colorGradient: 'from-pink-600 to-pink-800'
  }
};

// Available models by provider
export const MODELS_BY_PROVIDER = {
  anthropic: [
    { 
      id: 'claude-3-opus-20240229', 
      name: 'claude-3-opus-20240229', 
      info: 'Higher cost, best for complex tasks' 
    },
    { 
      id: 'claude-3-5-sonnet-20241022', 
      name: 'claude-3-5-sonnet-20241022', 
      info: 'Best balance of speed, cost, and capability',
      recommended: true 
    },
    { 
      id: 'claude-3-haiku-20240307', 
      name: 'claude-3-haiku-20240307', 
      info: 'Most cost-effective for simple tasks' 
    }
  ],
  openai: [
    { 
      id: 'gpt-4o', 
      name: 'gpt-4o', 
      info: 'Latest optimized GPT-4',
      recommended: true 
    },
    { 
      id: 'gpt-4-turbo', 
      name: 'gpt-4-turbo', 
      info: 'Fast GPT-4 variant' 
    },
    { 
      id: 'gpt-3.5-turbo', 
      name: 'gpt-3.5-turbo', 
      info: 'Cost-effective for simple tasks' 
    }
  ],
  google: [
    { 
      id: 'gemini-pro-1.5', 
      name: 'gemini-pro-1.5', 
      info: 'Latest Gemini model' 
    },
    { 
      id: 'gemini-pro', 
      name: 'gemini-pro', 
      info: 'Standard Gemini model' 
    },
    { 
      id: 'gemini-flash', 
      name: 'gemini-flash', 
      info: 'Fast, lightweight model' 
    }
  ]
};

// Helper functions
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === 'unified') {
    return {
      modelsUsed: 1,
      estimatedCost: '~$0.02',
      apiKeysRequired: 1
    };
  }
  
  const uniqueProviders = new Set<string>();
  const customAgents = Object.values(config.agentConfigs).filter(c => !c.useDefault);
  
  Object.values(config.agentConfigs).forEach(agentConfig => {
    uniqueProviders.add(agentConfig.useDefault ? config.unifiedProvider : agentConfig.provider);
  });
  
  return {
    modelsUsed: Math.max(1, customAgents.length),
    estimatedCost: customAgents.length > 2 ? '~$0.04' : '~$0.03',
    apiKeysRequired: uniqueProviders.size
  };
};

// Path: frontend/src/services/agent-config.ts
// New service for agent configuration API calls

import axios from 'axios';
import { 
  MultiAgentConfig, 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig 
} from '#/types/agent-config';

class AgentConfigService {
  private readonly baseUrl = '/api';

  /**
   * Get the current multi-agent configuration
   */
  async getAgentConfig(): Promise<MultiAgentConfig> {
    try {
      const response = await axios.get<GetMultiAgentConfigResponse>(
        `${this.baseUrl}/agent-config`
      );
      
      // Map snake_case API response to camelCase frontend types
      return this.mapApiResponseToFrontend(response.data);
    } catch (error) {
      console.error('Error fetching agent configuration:', error);
      throw error;
    }
  }

  /**
   * Update the multi-agent configuration
   */
  async updateAgentConfig(config: Partial<MultiAgentConfig>): Promise<void> {
    try {
      const apiPayload = this.mapFrontendToApiPayload(config);
      await axios.post(`${this.baseUrl}/agent-config`, apiPayload);
    } catch (error) {
      console.error('Error updating agent configuration:', error);
      throw error;
    }
  }

  /**
   * Get agent metadata
   */
  async getAgentMetadata(): Promise<any> {
    try {
      const response = await axios.get(`${this.baseUrl}/agent-metadata`);
      return response.data;
    } catch (error) {
      console.error('Error fetching agent metadata:', error);
      throw error;
    }
  }

  /**
   * Map API response to frontend types
   */
  private mapApiResponseToFrontend(response: GetMultiAgentConfigResponse): MultiAgentConfig {
    return {
      configurationMode: response.configuration_mode as 'unified' | 'individual',
      unifiedProvider: response.unified_provider,
      unifiedModel: response.unified_model,
      unifiedApiKey: response.unified_api_key,
      unifiedBaseUrl: response.unified_base_url,
      agentConfigs: Object.entries(response.agent_configs).reduce((acc, [agent, config]) => {
        acc[agent] = {
          agentName: config.agent_name,
          provider: config.provider,
          model: config.model,
          apiKey: config.api_key,
          baseUrl: config.base_url,
          useDefault: config.use_default
        };
        return acc;
      }, {} as Record<string, any>),
      providerApiKeys: response.provider_api_keys
    };
  }

  /**
   * Map frontend types to API payload
   */
  private mapFrontendToApiPayload(config: Partial<MultiAgentConfig>): PostMultiAgentConfig {
    const payload: PostMultiAgentConfig = {};
    
    if (config.configurationMode !== undefined) {
      payload.configuration_mode = config.configurationMode;
    }
    
    if (config.unifiedProvider !== undefined) {
      payload.unified_provider = config.unifiedProvider;
    }
    
    if (config.unifiedModel !== undefined) {
      payload.unified_model = config.unifiedModel;
    }
    
    if (config.unifiedApiKey !== undefined) {
      payload.unified_api_key = config.unifiedApiKey;
    }
    
    if (config.unifiedBaseUrl !== undefined) {
      payload.unified_base_url = config.unifiedBaseUrl;
    }
    
    if (config.agentConfigs) {
      payload.agent_configs = Object.entries(config.agentConfigs).reduce((acc, [agent, agentConfig]) => {
        acc[agent] = {
          agent_name: agentConfig.agentName,
          provider: agentConfig.provider,
          model: agentConfig.model,
          api_key: agentConfig.apiKey,
          base_url: agentConfig.baseUrl,
          use_default: agentConfig.useDefault
        };
        return acc;
      }, {} as Record<string, any>);
    }
    
    if (config.providerApiKeys) {
      payload.provider_api_keys = config.providerApiKeys;
    }
    
    return payload;
  }
}

export const agentConfigService = new AgentConfigService();