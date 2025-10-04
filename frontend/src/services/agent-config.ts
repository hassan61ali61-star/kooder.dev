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
      // IMPORTANT: Surface errors so React Query can apply correct retry logic (incl. 503 backoff).
      // Where possible, annotate the error with status and retryAfterMs for hook-level retryDelay.
      const anyErr: any = error ?? {};
      try {
        const status = anyErr?.status ?? anyErr?.response?.status;
        const retryAfter = anyErr?.response?.headers?.get?.('Retry-After');
        const wrapped = new Error(anyErr?.message || 'Failed to fetch agent configuration');
        (wrapped as any).status = status;
        if (retryAfter && !Number.isNaN(Number(retryAfter))) {
          (wrapped as any).retryAfterMs = Number(retryAfter) * 1000;
        }
        throw wrapped;
      } catch {
        throw error as Error;
      }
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
        provider_api_keys: apiPayload.provider_api_keys ? '[HIDDEN]' : null
      });
      await OpenHands.updateAgentConfig(apiPayload);
    } catch (error) {
      console.error('Error updating agent configuration:', error);
      // Annotate error for retry (503) and respect Retry-After if present
      const anyErr: any = error ?? {};
      try {
        const status = anyErr?.status ?? anyErr?.response?.status;
        const retryAfter = anyErr?.response?.headers?.get?.('Retry-After');
        const wrapped = new Error(anyErr?.message || 'Failed to update agent configuration');
        (wrapped as any).status = status;
        if (retryAfter && !Number.isNaN(Number(retryAfter))) {
          (wrapped as any).retryAfterMs = Number(retryAfter) * 1000;
        }
        throw wrapped;
      } catch {
        throw error as Error;
      }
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