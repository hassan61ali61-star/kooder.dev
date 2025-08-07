// Path: frontend/src/services/agent-config.ts
// Fixed field name mapping

import OpenHands from '#/api/open-hands';
import { 
  MultiAgentConfig, 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig 
} from '#/types/agent-config';

class AgentConfigService {
  /**
   * Get the current multi-agent configuration
   */
  async getAgentConfig(): Promise<MultiAgentConfig> {
    try {
      const response = await OpenHands.getAgentConfig();
      return this.mapApiResponseToFrontend(response);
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
   * Map frontend types to API payload - FIXED
   */
  private mapFrontendToApiPayload(config: Partial<MultiAgentConfig>): PostMultiAgentConfig {
    const payload: PostMultiAgentConfig = {};
    
    // Map configuration mode
    if (config.configurationMode !== undefined) {
      payload.configuration_mode = config.configurationMode;
    }
    
    // Map unified settings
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
    
    // Map agent configs - FIXED to use snake_case
    if (config.agentConfigs) {
      payload.agent_configs = Object.entries(config.agentConfigs).reduce((acc, [agent, agentConfig]) => {
        acc[agent] = {
          agent_name: agentConfig.agentName || agent,
          provider: agentConfig.provider,
          model: agentConfig.model,
          api_key: agentConfig.apiKey,
          base_url: agentConfig.baseUrl,
          use_default: agentConfig.useDefault
        };
        return acc;
      }, {} as Record<string, any>);
    }
    
    // Map provider API keys
    if (config.providerApiKeys) {
      payload.provider_api_keys = config.providerApiKeys;
    }
    
    return payload;
  }
}

export const agentConfigService = new AgentConfigService();