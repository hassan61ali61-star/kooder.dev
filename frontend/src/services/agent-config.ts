// Path: frontend/src/services/agent-config.ts
// Fixed service with proper error handling and mapping

import OpenHands from '#/api/open-hands';
import { 
  MultiAgentConfig, 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig,
  AgentModelConfig,
  AgentConfigApiItem
} from '#/types/agent-config';

class AgentConfigService {
  /**
   * Get the current multi-agent configuration
   */
  async getAgentConfig(): Promise<MultiAgentConfig> {
    try {
      const response = await OpenHands.getAgentConfig();
      // Map snake_case API response to camelCase frontend types
      return this.mapApiResponseToFrontend(response);
    } catch (error) {
      console.error('Error fetching agent configuration:', error);
      // Return default config on error
      return {
        configurationMode: 'unified',
        unifiedProvider: 'anthropic',
        unifiedModel: 'claude-sonnet-4-20250514',
        unifiedApiKey: null,
        unifiedBaseUrl: null,
        unifiedReasoningEffort: 'high',
        agentConfigs: {},
        providerApiKeys: {
          anthropic: null,
          openai: null,
          google: null,
          // moonshot: null,
          // qwen: null,
          custom: null
        }
      };
    }
  }

  /**
   * Update the multi-agent configuration
   */
  async updateAgentConfig(config: Partial<MultiAgentConfig>): Promise<void> {
    try {
      const apiPayload = this.mapFrontendToApiPayload(config);
      console.log('Sending to API:', {
        ...apiPayload,
        unified_api_key: apiPayload.unified_api_key ? '[HIDDEN]' : null,
        provider_api_keys: apiPayload.provider_api_keys ? '[HIDDEN]' : null
      });
      await OpenHands.updateAgentConfig(apiPayload);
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
      const response = await OpenHands.getAgentMetadata();
      return response;
    } catch (error) {
      console.error('Error fetching agent metadata:', error);
      throw error;
    }
  }

  /**
   * Map API response to frontend types
   */
  private mapApiResponseToFrontend(response: GetMultiAgentConfigResponse): MultiAgentConfig {
    const agentConfigs: Record<string, AgentModelConfig> = {};
    
    // Map each agent config with proper types
    if (response.agent_configs) {
      Object.entries(response.agent_configs).forEach(([agent, config]) => {
        agentConfigs[agent] = {
          agentName: agent, // Use the key as agentName if not provided
          provider: config.provider || 'anthropic',
          model: config.model || 'claude-sonnet-4-20250514',
          apiKey: config.api_key || null,
          baseUrl: config.base_url || null,
          useDefault: config.use_default !== undefined ? config.use_default : true,
          reasoningEffort: config.reasoning_effort || null
        };
      });
    }

    return {
      configurationMode: (response.configuration_mode as 'unified' | 'individual') || 'unified',
      unifiedProvider: response.unified_provider || 'anthropic',
      unifiedModel: response.unified_model || 'claude-sonnet-4-20250514',
      unifiedApiKey: response.unified_api_key || null,
      unifiedBaseUrl: response.unified_base_url || null,
      unifiedReasoningEffort: response.unified_reasoning_effort || 'high',
      agentConfigs: agentConfigs,
      providerApiKeys: response.provider_api_keys || {
        anthropic: null,
        openai: null,
        google: null,
        // moonshot: null,
        // qwen: null,
        custom: null
      }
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
    
    // Handle API key - only send if explicitly set (not undefined)
    if (config.unifiedApiKey !== undefined) {
      payload.unified_api_key = config.unifiedApiKey;
    }
    
    if (config.unifiedBaseUrl !== undefined) {
      payload.unified_base_url = config.unifiedBaseUrl;
    }
    
    if (config.unifiedReasoningEffort !== undefined) {
      payload.unified_reasoning_effort = config.unifiedReasoningEffort;
    }
    
    if (config.agentConfigs) {
      const apiAgentConfigs: Record<string, AgentConfigApiItem> = {};
      
      Object.entries(config.agentConfigs).forEach(([agent, agentConfig]) => {
        // Ensure we have all required fields
        apiAgentConfigs[agent] = {
          agent_name: agent, // Use the key as agent_name
          provider: agentConfig.provider || 'anthropic',
          model: agentConfig.model || 'claude-sonnet-4-20250514',
          api_key: agentConfig.apiKey || null,
          base_url: agentConfig.baseUrl || null,
          use_default: agentConfig.useDefault !== undefined ? agentConfig.useDefault : true,
          reasoning_effort: agentConfig.reasoningEffort || null
        };
      });
      
      payload.agent_configs = apiAgentConfigs;
    }
    
    if (config.providerApiKeys !== undefined) {
      payload.provider_api_keys = config.providerApiKeys;
    }
    
    return payload;
  }
}

export const agentConfigService = new AgentConfigService();