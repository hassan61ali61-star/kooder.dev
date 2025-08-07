Now I made my app support muilti-angents and to give user ability to add model for all the agents or set model for every agent but the model that did that didn't handle storage in the database, I mean I see in the frontend the model is set but when I go to the database this isn't happen and I want you to find the problem(Why the storage not correct, I mean I don't see the stored model).
Second I want to show user the api not to be hidden user should see the api to be able to check it or review it ok.

You have to review the code to see if the other model add somthing that isn't used or needed or isn't hanlded to fix it.

# Instructions:-
1. You have to ask me if you need any other file that related to the current task and not given.


# Files:-
## frontend\src\components\features\agent-config\agent-configuration.tsx:-
'''
// Path: frontend/src/components/features/agent-config/agent-configuration.tsx
// Fixed to not send masked API keys

import React, { useState, useEffect } from 'react';
import { 
  MultiAgentConfig, 
  AGENT_METADATA, 
  MODELS_BY_PROVIDER,
  calculateModelStats,
  AgentName,
  AVAILABLE_AGENTS
} from '#/types/agent-config';
import { BrandButton } from '#/components/features/settings/brand-button';
import { ModalBackdrop } from '#/components/shared/modals/modal-backdrop';

// Eye icons components
const EyeIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
);

const EyeOffIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
    <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
  </svg>
);

interface AgentConfigurationProps {
  config?: MultiAgentConfig;
  onSave: (config: Partial<MultiAgentConfig>) => void;
  isSaving: boolean;
}

export const AgentConfiguration: React.FC<AgentConfigurationProps> = ({ 
  config: initialConfig, 
  onSave, 
  isSaving 
}) => {
  const [configMode, setConfigMode] = useState<'unified' | 'individual'>(
    initialConfig?.configurationMode || 'unified'
  );
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(
    initialConfig?.unifiedProvider || 'anthropic'
  );
  const [selectedModel, setSelectedModel] = useState(
    initialConfig?.unifiedModel || 'claude-sonnet-4-20250514'
  );
  const [apiKeys, setApiKeys] = useState(
    initialConfig?.providerApiKeys || {
      anthropic: '',
      openai: '',
      google: '',
      moonshot: '',
      qwen: '',
      custom: ''
    }
  );
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({
    unified: false,
    anthropic: false,
    openai: false,
    google: false,
    moonshot: false,
    qwen: false,
    custom: false
  });
  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [unifiedApiKey, setUnifiedApiKey] = useState('');
  const [unifiedApiKeyChanged, setUnifiedApiKeyChanged] = useState(false);

  // Initialize agent configs from props
  useEffect(() => {
    if (initialConfig?.agentConfigs) {
      setAgentConfigs(initialConfig.agentConfigs);
    } else {
      // Initialize with defaults
      const defaultConfigs: Record<string, any> = {};
      AVAILABLE_AGENTS.forEach(agent => {
        defaultConfigs[agent] = {
          useDefault: true,
          provider: 'anthropic',
          model: AGENT_METADATA[agent as AgentName].recommendedModel
        };
      });
      setAgentConfigs(defaultConfigs);
    }
    
    // Initialize API keys from config
    if (initialConfig?.providerApiKeys) {
      setApiKeys(initialConfig.providerApiKeys);
    }
    if (initialConfig?.unifiedApiKey) {
      // Don't set the actual key value, just indicate it exists
      setUnifiedApiKey('');
      setUnifiedApiKeyChanged(false);
    }
  }, [initialConfig]);

  // Calculate statistics
  const stats = calculateModelStats({
    configurationMode: configMode,
    unifiedProvider: selectedProvider,
    unifiedModel: selectedModel,
    unifiedApiKey: unifiedApiKey || initialConfig?.unifiedApiKey || null,
    unifiedBaseUrl: null,
    agentConfigs,
    providerApiKeys: apiKeys
  });

  const handleToggleAgentDefault = (agent: string) => {
    setAgentConfigs(prev => ({
      ...prev,
      [agent]: {
        ...prev[agent],
        useDefault: !prev[agent]?.useDefault
      }
    }));
  };

  const handleAgentConfigChange = (agent: string, field: string, value: any) => {
    setAgentConfigs(prev => ({
      ...prev,
      [agent]: {
        ...prev[agent],
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    const configToSave: Partial<MultiAgentConfig> = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      agentConfigs,
      providerApiKeys: apiKeys
    };
    
    // Only send API key if it was changed
    if (unifiedApiKeyChanged && unifiedApiKey) {
      configToSave.unifiedApiKey = unifiedApiKey;
    } else if (unifiedApiKeyChanged && unifiedApiKey === '') {
      // User cleared the API key
      configToSave.unifiedApiKey = null;
    }
    // If not changed, don't send it at all (undefined)
    
    console.log('Saving config:', {
      ...configToSave,
      unifiedApiKey: configToSave.unifiedApiKey ? '***hidden***' : configToSave.unifiedApiKey
    });
    
    onSave(configToSave);
  };

  const handleReset = () => {
    setConfigMode('unified');
    setSelectedProvider('anthropic');
    setSelectedModel('claude-sonnet-4-20250514');
    setApiKeys({ anthropic: '', openai: '', google: '', moonshot: '', qwen: '', custom: '' });
    setUnifiedApiKey('');
    setUnifiedApiKeyChanged(true); // Mark as changed so it clears
    
    // Reset agent configs
    const resetConfigs: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach(agent => {
      resetConfigs[agent] = {
        useDefault: true,
        provider: 'anthropic',
        model: AGENT_METADATA[agent as AgentName].recommendedModel
      };
    });
    setAgentConfigs(resetConfigs);
    setResetModalOpen(false);
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUnifiedApiKeyChange = (value: string) => {
    setUnifiedApiKey(value);
    setUnifiedApiKeyChanged(true);
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-base-secondary border border-tertiary rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Agent Configuration</h2>
          <p className="text-gray-400 text-sm">Choose how to configure AI models for your agents</p>
        </div>

        {/* Mode Selector */}
        <div className="flex gap-2 p-1 bg-neutral-800 rounded-lg mb-6">
          <button
            onClick={() => setConfigMode('unified')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === 'unified'
                ? 'bg-white text-black'  // Changed to black text on white background
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🎯 Unified Configuration
          </button>
          <button
            onClick={() => setConfigMode('individual')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === 'individual'
                ? 'bg-white text-black'  // Changed to black text on white background
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🔧 Individual Configuration
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-neutral-900 rounded-lg mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">4</div>
            <div className="text-xs text-gray-400">Total Agents</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.modelsUsed}</div>
            <div className="text-xs text-gray-400">Models Used</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.apiKeysRequired}</div>
            <div className="text-xs text-gray-400">API Keys Required</div>
          </div>
        </div>

        {/* Configuration Content */}
        {configMode === 'unified' ? (
          <div>
            {/* Info Box */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                All agents will use the same model. Simple setup, perfect for getting started or when all agents need similar capabilities.
              </p>
            </div>

            {/* Global Settings */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-6">Global Model Settings</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">LLM Provider</label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  >
                    <option value="anthropic">Anthropic</option>
                    <option value="openai">OpenAI</option>
                    <option value="google">Google</option>
                    <option value="moonshot">Moonshot</option>
                    <option value="qwen">Qwen</option>
                  </select>
                </div>
                
                <div className="relative">
                  <label className="block text-sm text-gray-300 mb-2">Model</label>
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-left flex justify-between items-center text-white"
                  >
                    <span>{selectedModel}</span>
                    <span>▼</span>
                  </button>
                  
                  {showModelDropdown && (
                    <div className="absolute top-full mt-1 w-full bg-neutral-900 border border-tertiary rounded-lg shadow-lg z-10 p-2 max-h-64 overflow-y-auto">
                      {(MODELS_BY_PROVIDER[selectedProvider as keyof typeof MODELS_BY_PROVIDER] || []).map(model => (
                        <div key={model.id}>
                          <button
                            onClick={() => {
                              setSelectedModel(model.id);
                              setShowModelDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-left rounded hover:bg-neutral-700 flex justify-between items-center text-white ${
                              selectedModel === model.id ? 'bg-primary/20' : ''
                            }`}
                          >
                            <span>{model.name}</span>
                            {model.recommended && (
                              <span className="text-xs px-2 py-0.5 bg-success/20 text-success rounded">
                                Recommended
                              </span>
                            )}
                          </button>
                          {model.info && (
                            <p className="text-xs text-gray-500 px-3 pb-2">{model.info}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  API Key for {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)}
                  {initialConfig?.unifiedApiKey && !unifiedApiKeyChanged && (
                    <span className="ml-2 text-xs text-green-400">(Currently set)</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showApiKeys.unified ? "text" : "password"}
                    value={unifiedApiKey}
                    onChange={(e) => handleUnifiedApiKeyChange(e.target.value)}
                    placeholder={initialConfig?.unifiedApiKey && !unifiedApiKeyChanged ? "API key is set (enter new value to change)" : "Enter your API key"}
                    className="w-full px-3 py-2 pr-10 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  />
                  <button
                    type="button"
                    onClick={() => toggleApiKeyVisibility('unified')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                  >
                    {showApiKeys.unified ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {(unifiedApiKey || initialConfig?.unifiedApiKey) && (
                  <p className="text-xs text-success mt-2">✓ API key is configured</p>
                )}
              </div>
            </div>

            {/* Agent Overview */}
            <h3 className="text-lg font-semibold mb-4">Agent Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agent) => {
                const meta = AGENT_METADATA[agent as AgentName];
                return (
                  <div key={agent} className="bg-neutral-900 border border-tertiary rounded-lg p-4 hover:border-primary transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && (
                              <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-success/20 text-success rounded border border-success/30">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center gap-2 opacity-50">
                      <div className="w-10 h-5 bg-neutral-700 rounded-full relative">
                        <div className="w-4 h-4 bg-gray-500 rounded-full absolute top-0.5 left-0.5" />
                      </div>
                      <span className="text-xs text-gray-500">Override Settings</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            {/* Info Box */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                Configure a specific model for each agent based on their specialized role. Optimize performance by matching models to agent capabilities.
              </p>
            </div>

            {/* API Keys Management */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4 text-white">🔑 API Keys Management</h3>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(apiKeys).map(([provider, key]) => (
                  <div key={provider}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-gray-300">
                        {provider.charAt(0).toUpperCase() + provider.slice(1)} API Key
                      </label>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        key ? 'bg-success/20 text-success' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {key ? 'Configured' : 'Not Set'}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKeys[provider] ? "text" : "password"}
                        value={key || ''}
                        onChange={(e) => setApiKeys(prev => ({ ...prev, [provider]: e.target.value }))}
                        placeholder={`Enter ${provider} API key`}
                        className="w-full px-3 py-2 pr-10 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => toggleApiKeyVisibility(provider)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                      >
                        {showApiKeys[provider] ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Agent Configuration */}
            <h3 className="text-lg font-semibold mb-4 text-white">Individual Agent Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agent) => {
                const meta = AGENT_METADATA[agent as AgentName];
                const agentConfig = agentConfigs[agent] || {};
                const agentProvider = agentConfig.provider || 'anthropic';
                const agentModel = agentConfig.model || meta.recommendedModel;
                return (
                  <div key={agent} className="bg-neutral-900 border border-tertiary rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && (
                              <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleAgentDefault(agent)}
                      className="flex items-center gap-2 mb-4"
                    >
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${
                        agentConfig.useDefault ? 'bg-primary' : 'bg-neutral-700'
                      }`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                          agentConfig.useDefault ? 'translate-x-5' : 'translate-x-0.5'
                        }`} />
                      </div>
                      <span className="text-sm text-gray-300">Use default model</span>
                    </button>
                    
                    <div className={agentConfig.useDefault ? 'opacity-50 pointer-events-none' : ''}>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Provider</label>
                          <select
                            value={agentProvider}
                            onChange={(e) => handleAgentConfigChange(agent, 'provider', e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            <option value="anthropic">Anthropic</option>
                            <option value="openai">OpenAI</option>
                            <option value="google">Google</option>
                            <option value="moonshot">Moonshot</option>
                            <option value="qwen">Qwen</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Model</label>
                          <select
                            value={agentModel}
                            onChange={(e) => handleAgentConfigChange(agent, 'model', e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {(MODELS_BY_PROVIDER[agentProvider as keyof typeof MODELS_BY_PROVIDER] || []).map(model => (
                              <option key={model.id} value={model.id}>{model.name}</option>
                            ))}
                          </select>
                          <p className="text-xs text-success mt-1">
                            Recommended: {meta.recommendedModel.split('-').slice(0, 3).join('-')}
                          </p>
                        </div>
                        
                        <p className="text-xs text-success">
                          ✓ Using {agentProvider.charAt(0).toUpperCase() + agentProvider.slice(1)} API key
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
          </div>
          <div className="flex gap-3">
            <BrandButton
              type="button"
              variant="secondary"
              onClick={() => setResetModalOpen(true)}
              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
            >
              Reset to Defaults
            </BrandButton>
            <BrandButton
              type="button"
              variant="primary"
              onClick={handleSave}
              isDisabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Configuration'}
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Reset Modal */}
      {resetModalOpen && (
        <ModalBackdrop onClose={() => setResetModalOpen(false)}>
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"
          >
            <p className="text-lg font-semibold">Reset Configuration?</p>
            <p className="text-sm text-tertiary-alt">
              Are you sure you want to reset all agent configurations to their default values?
            </p>
            <div className="w-full flex gap-3 mt-4">
              <BrandButton 
                type="button" 
                variant="secondary" 
                className="grow" 
                onClick={() => setResetModalOpen(false)}
              >
                Cancel
              </BrandButton>
              <BrandButton 
                type="button" 
                variant="primary" 
                className="grow" 
                onClick={handleReset}
              >
                Reset
              </BrandButton>
            </div>
          </div>
        </ModalBackdrop>
      )}
    </div>
  );
};
'''
## frontend\src\types\agent-config.ts:-
'''
// Path: frontend/src/types/agent-config.ts
// Updated with current available models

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
export interface AgentConfigApiItem {
  agent_name: string;
  provider: string;
  model: string;
  api_key: string | null;
  base_url: string | null;
  use_default: boolean;
}

export interface GetMultiAgentConfigResponse {
  configuration_mode: string;
  unified_provider: string;
  unified_model: string;
  unified_api_key: string | null;
  unified_base_url: string | null;
  agent_configs: Record<string, AgentConfigApiItem>;
  provider_api_keys: Record<string, string | null>;
}

export interface PostMultiAgentConfig {
  configuration_mode?: string;
  unified_provider?: string;
  unified_model?: string;
  unified_api_key?: string | null;
  unified_base_url?: string | null;
  agent_configs?: Record<string, AgentConfigApiItem>;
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

// Agent metadata - keeping YOUR original models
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

// Available models by provider - YOUR original models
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
  ],
  moonshot: [
    {
      id: "moonshot/kimi-k2-0711-preview",
      name: "kimi-k2-0711-preview",
      info: "Most cost-effective for Medium tasks",
    },
  ],
  Qwen: [
    {
      id: "dashscope/qwen3-coder-plus-2025-07-22",
      name: "qwen3-coder-plus-2025-07-22",
      info: "Most cost-effective for Medium tasks",
    },
  ],
};

// Helper function
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === "unified") {
    return {
      modelsUsed: 1,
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
    apiKeysRequired: uniqueProviders.size,
  };
};
'''
## frontend\src\routes\account-settings.tsx:-
'''
/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: UPDATED
 * Path: frontend/src/routes/account-settings.tsx
 * Action: REPLACE
 * Changes: [Replaced LLM Configuration with Multi-Agent Configuration Link]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios';
import { BrandButton } from "#/components/features/settings/brand-button";
import { SettingsDropdownInput } from "#/components/features/settings/settings-dropdown-input";
import { SettingsSwitch } from "#/components/features/settings/settings-switch";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { useConfig } from "#/hooks/query/use-config";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context";
import { AvailableLanguages } from "#/i18n";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { PostSettings } from "#/types/settings";

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<any>;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-base-secondary border border-tertiary rounded-xl p-6 hover:border-tertiary-light transition-all duration-200 ${className}`}>
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-tertiary-alt mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ status, text }: { status: 'connected' | 'active' | 'set' | 'info'; text: string }) => {
  const colors = {
    connected: 'bg-success/20 text-success border-success/30',
    active: 'bg-primary/20 text-primary border-primary/30',
    set: 'bg-success/20 text-success border-success/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Arrow Icon Component (simple SVG)
const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

function AccountSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
    isLoading: isLoadingSettings,
    isDefault: isUsingDefaultSettings,
  } = useSettings();
  const { data: config } = useConfig();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  const isFetching = isLoadingSettings || isFetchingSettings;
  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings;

  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const onSubmit = (formData: FormData) => {
      const languageLabel = formData.get("language-input")?.toString();
      const languageValue = AvailableLanguages.find(({ label }) => label === languageLabel)?.value;
      const userConsentsToAnalytics = formData.get("enable-analytics-switch")?.toString() === "on";
      const enableSoundNotifications = formData.get("enable-sound-notifications-switch")?.toString() === "on";

      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
      };

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to save settings");
          },
      });
  };

  const handleReset = () => {
      const resetPayload: Partial<PostSettings> = {
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
          // Note: LLM settings are now handled in the multi-agent configuration page
      };

      saveSettings(resetPayload, {
          onSuccess: () => {
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              if (formRef.current) formRef.current.reset();
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
      try { 
          await signOut(); 
          posthog.reset(); 
      }
      catch (error) {
         console.error("Logout failed:", error); 
         displayErrorToast("Logout failed. Please try again.");
      }
  };

  if (isFetching) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="large" />
        </div>
      );
  }

  return (
      <>
          <form
              key={JSON.stringify(currentSettings)}
              data-testid="account-settings-form"
              ref={formRef}
              onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}
              className="space-y-6"
          >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                {/* === Multi-Agent Configuration Link Card === */}
                {!shouldHandleSpecialSaasCase && (
                    <SettingsCard
                        title="AI Agent Configuration"  // Changed title
                        description="Configure AI models for your agents"
                        className="lg:col-span-2"
                    >
                        <Link to="/settings/agent-config">  {/* Updated link */}
                            <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary hover:border-primary transition-all duration-200 group cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <StatusBadge status="info" text="4 Agents" />
                                            <StatusBadge status="active" text="Unified Mode" />
                                            {currentSettings.LLM_API_KEY === "**********" && (
                                                <StatusBadge status="set" text="API Key Configured" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm text-white font-medium mb-1">
                                                Multi-Agent Configuration
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                Configure individual models for each agent or use a unified configuration for all agents. 
                                                Optimize performance by matching models to agent capabilities.
                                            </p>
                                        </div>
                                    </div>
                                    <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors flex-shrink-0" />
                                </div>
                            </div>
                        </Link>
                        
                        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <p className="text-xs text-blue-400 flex items-start gap-2">
                                <span className="flex-shrink-0">💡</span>
                                <span>
                                    Choose between unified configuration (one model for all agents) or individual configuration 
                                    (specific model per agent). Manage API keys and optimize based on your needs.
                                </span>
                            </p>
                        </div>
                    </SettingsCard>
                )}
                
                  {/* === Account & Connections Card === */}
                  <SettingsCard
                      title="Account & Connections"
                      description="Manage your account and connected services"
                  >
                      <div className="space-y-4">
                          {isSaas && config?.APP_SLUG && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">GitHub Integration</span>
                                      <StatusBadge status="connected" text="Available" />
                                  </div>
                                  <Link to={`https://github.com/apps/${config.APP_SLUG}/installations/new`} target="_blank" rel="noreferrer noopener">
                                      <BrandButton type="button" variant="secondary" className="w-full">
                                          Configure GitHub App Repositories
                                      </BrandButton>
                                  </Link>
                              </div>
                          )}

                          {user?.identities && user.identities.length > 0 && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">Connected Accounts</span>
                                      <StatusBadge status="active" text="Active" />
                                  </div>
                                  <div className="space-y-1">
                                      {user.identities.map((id) => (
                                          <div key={id.provider} className="text-sm text-gray-300 capitalize">
                                              {id.provider} (as {id.identity_data?.user_name || id.identity_data?.email || '...'})
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          )}

                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={handleLogout} 
                              className="w-full hover:bg-red-600/20 hover:border-red-600 hover:text-red-500 border-neutral-600"
                          >
                              Logout
                          </BrandButton>
                      </div>
                  </SettingsCard>

                  {/* === Preferences Card === */}
                  <SettingsCard
                      title="Preferences"
                      description="Customize your workspace experience"
                  >
                      <div className="space-y-4">
                          <div className="w-full max-w-md">
                              <SettingsDropdownInput
                                  testId="language-input"
                                  key={`language-${currentSettings.LANGUAGE}`}
                                  name="language-input" 
                                  label="Language"
                                  items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                                  defaultSelectedKey={currentSettings.LANGUAGE}
                                  isClearable={false}
                              />
                          </div>

                          <div className="space-y-3">
                              <SettingsSwitch
                                  testId="enable-analytics-switch"
                                  key={`analytics-${isAnalyticsEnabled}`}
                                  name="enable-analytics-switch"
                                  defaultIsToggled={isAnalyticsEnabled ?? false}
                              > 
                                  Enable analytics 
                              </SettingsSwitch>
                              <SettingsSwitch
                                  testId="enable-sound-notifications-switch"
                                  key={`sound-${currentSettings.ENABLE_SOUND_NOTIFICATIONS}`}
                                  name="enable-sound-notifications-switch"
                                  defaultIsToggled={!!currentSettings.ENABLE_SOUND_NOTIFICATIONS}
                              > 
                                  Enable sound notifications 
                              </SettingsSwitch>
                          </div>
                      </div>
                  </SettingsCard>
              </div>

              {/* === Action Bar === */}
              <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                          <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
                      </div>
                      <div className="flex items-center gap-3">
                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={() => setResetSettingsModalIsOpen(true)}
                              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
                          >
                              Reset to defaults
                          </BrandButton>
                          <BrandButton 
                              type="submit" 
                              variant="primary" 
                              isDisabled={isSavingSettings}
                          >
                              {isSavingSettings ? "Saving..." : "Save Changes"}
                          </BrandButton>
                      </div>
                  </div>
              </div>
          </form>

          {/* === Reset Confirmation Modal === */}
          {resetSettingsModalIsOpen && (
              <ModalBackdrop onClose={() => setResetSettingsModalIsOpen(false)}>
                  <div data-testid="reset-modal" onClick={(e) => e.stopPropagation()} className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"> 
                      <p className="text-lg font-semibold">Reset Settings?</p> 
                      <p className="text-sm text-tertiary-alt">Are you sure you want to reset all settings to their default values?</p> 
                      <div className="w-full flex gap-3 mt-4"> 
                          <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetSettingsModalIsOpen(false)}>Cancel</BrandButton> 
                          <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>Reset</BrandButton> 
                      </div> 
                  </div>
              </ModalBackdrop>
          )}
      </>
  );
}

export default AccountSettings;
'''
## frontend\src\routes\settings.tsx:-
'''
// Path: frontend/src/routes/settings.tsx
// Updated with "Agent Configuration" tab name

import { NavLink, Outlet } from "react-router";
import SettingsIcon from "#/icons/settings.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";

function SettingsScreen() {
  const { data: config } = useConfig();
  const isSaas = config?.APP_MODE === "saas";
  const billingIsEnabled = config?.FEATURE_FLAGS.ENABLE_BILLING;

  // Define navigation tabs
  const navTabs = [
    { to: "/settings", text: "Account Settings", end: true },
    { to: "/settings/agent-config", text: "Agent Configuration", end: false }, // Changed text
  ];

  // Add billing tab if enabled
  if (isSaas && billingIsEnabled) {
    navTabs.push({ to: "/settings/billing", text: "Credits & Billing", end: false });
  }

  return (
    <main
      data-testid="settings-screen"
      className="bg-background min-h-screen"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <SettingsIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-gray-400">Customize your workspace and preferences</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          data-testid="settings-navbar"
          className="flex items-center gap-1 mb-8 bg-neutral-800 rounded-xl p-1 max-w-fit"
        >
          {navTabs.map(({ to, text, end }) => (
            <NavLink
              end={end}
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-white text-black shadow-sm"  // Fixed: black text on white background
                    : "text-gray-400 hover:text-white hover:bg-neutral-700/50"
                )
              }
            >
              {text}
            </NavLink>
          ))}
        </nav>

        {/* Content */}
        <div className="w-full">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default SettingsScreen;
'''
## frontend\src\hooks\query\use-agent-config.ts:-
'''
// Path: frontend/src/hooks/query/use-agent-config.ts
// React Query hooks for agent configuration

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentConfigService } from '#/services/agent-config';
import { MultiAgentConfig } from '#/types/agent-config';
import { displaySuccessToast, displayErrorToast } from '#/utils/custom-toast-handlers';

/**
 * Hook to fetch agent configuration
 */
export const useAgentConfig = () => {
  return useQuery<MultiAgentConfig, Error>({
    queryKey: ['agent-config'],
    queryFn: () => agentConfigService.getAgentConfig(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
  });
};

/**
 * Hook to update agent configuration
 */
export const useUpdateAgentConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation<void, Error, Partial<MultiAgentConfig>>({
    mutationFn: (config) => agentConfigService.updateAgentConfig(config),
    onSuccess: () => {
      // Invalidate and refetch agent config
      queryClient.invalidateQueries({ queryKey: ['agent-config'] });
      // Also invalidate settings query as they're related
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      displaySuccessToast('Agent configuration saved successfully');
    },
    onError: (error) => {
      console.error('Error updating agent configuration:', error);
      displayErrorToast('Failed to save agent configuration');
    },
  });
};

/**
 * Hook to fetch agent metadata
 */
export const useAgentMetadata = () => {
  return useQuery({
    queryKey: ['agent-metadata'],
    queryFn: () => agentConfigService.getAgentMetadata(),
    staleTime: 1000 * 60 * 60, // 1 hour (metadata doesn't change often)
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });
};

'''
## frontend\src\routes\agent-config.tsx:-
'''
// Path: frontend/src/routes/agent-config.tsx
// Renamed route file for agent configuration page

import React from 'react';
import { useAgentConfig, useUpdateAgentConfig } from '#/hooks/query/use-agent-config';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { AgentConfiguration } from '#/components/features/agent-config/agent-configuration';
import { useAuth } from '#/context/auth-context';

function AgentConfigRoute() {
  const { user } = useAuth();
  const { data: config, isLoading, error } = useAgentConfig();
  const { mutate: updateConfig, isPending } = useUpdateAgentConfig();

  // Check authentication
  if (!user) {
    return (
      <div className="flex justify-center items-center py-12">
        <p className="text-gray-400">Please log in to configure agent models</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Error loading agent configuration</p>
        <p className="text-gray-400 text-sm mt-2">{error.message}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <AgentConfiguration 
      config={config}
      onSave={updateConfig}
      isSaving={isPending}
    />
  );
}

export default AgentConfigRoute;
'''
## frontend\src\services\agent-config.ts:-
'''
// Path: frontend/src/services/agent-config.ts
// Service for agent configuration API calls with proper types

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
    const agentConfigs: Record<string, AgentModelConfig> = {};
    
    // Map each agent config with proper types
    Object.entries(response.agent_configs).forEach(([agent, config]) => {
      agentConfigs[agent] = {
        agentName: config.agent_name,
        provider: config.provider,
        model: config.model,
        apiKey: config.api_key,
        baseUrl: config.base_url,
        useDefault: config.use_default
      };
    });

    return {
      configurationMode: response.configuration_mode as 'unified' | 'individual',
      unifiedProvider: response.unified_provider,
      unifiedModel: response.unified_model,
      unifiedApiKey: response.unified_api_key,
      unifiedBaseUrl: response.unified_base_url,
      agentConfigs: agentConfigs,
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
      const apiAgentConfigs: Record<string, AgentConfigApiItem> = {};
      
      Object.entries(config.agentConfigs).forEach(([agent, agentConfig]) => {
        apiAgentConfigs[agent] = {
          agent_name: agentConfig.agentName,
          provider: agentConfig.provider,
          model: agentConfig.model,
          api_key: agentConfig.apiKey,
          base_url: agentConfig.baseUrl,
          use_default: agentConfig.useDefault
        };
      });
      
      payload.agent_configs = apiAgentConfigs;
    }
    
    if (config.providerApiKeys) {
      payload.provider_api_keys = config.providerApiKeys;
    }
    
    return payload;
  }
}

export const agentConfigService = new AgentConfigService();
'''
## frontend\src\services\settings.ts:-
'''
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
};

/**
 * Get the default settings
 */
export const getDefaultSettings = (): Settings => DEFAULT_SETTINGS;
'''
## openhands\server\settings.py:-
'''
# Path: openhands/server/settings.py
# Keep exactly as your original - NO multi_agent_config field

from __future__ import annotations
from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (excluding provider tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security
            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()

# Keep POST and GET models as they were originally
class POSTSettingsModel(BaseModel):
    """Settings fields updatable via POST requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None

    model_config = {
        'extra': 'ignore'
    }

class GETSettingsModel(BaseModel):
    """Settings fields returned via GET requests (excluding tokens)."""
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    IS_NEW_USER: bool | None = None

    model_config = {
        'arbitrary_types_allowed': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None
'''
## openhands\server\routes\agent_config.py:-
'''
# Path: openhands/server/routes/agent_config.py
# Final fixed version with proper storage

from fastapi import APIRouter, Request, status, Depends, HTTPException
from pydantic import SecretStr, ValidationError
import json

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.agent_config import (
    MultiAgentConfig, 
    AgentModelConfig,
    GETMultiAgentConfig,
    POSTMultiAgentConfig,
    AVAILABLE_AGENTS,
    AGENT_METADATA
)
from openhands.server.shared import SettingsStoreImpl, config

app = APIRouter(prefix='/api')

@app.get('/agent-config')
async def get_agent_config(
    user_id: str = Depends(require_user)
) -> GETMultiAgentConfig:
    """Get multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Try to get raw settings
        try:
            raw_settings = await settings_store.get_raw_settings()
            logger.debug(f"GET: raw_settings keys: {list(raw_settings.keys()) if raw_settings else 'None'}")
        except (NotImplementedError, AttributeError):
            logger.info("get_raw_settings not implemented, using defaults")
            raw_settings = {}
        
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            logger.debug(f"GET: Found stored multi_agent_config with unified_api_key: {'set' if config_data.get('unified_api_key') else 'not set'}")
            multi_agent_config = MultiAgentConfig(**config_data)
        else:
            logger.debug("GET: No stored config, using defaults")
            multi_agent_config = MultiAgentConfig()
        
        # Convert to GET model - properly handle SecretStr
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": multi_agent_config.unified_api_key.get_secret_value() if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Log what we're returning
        logger.debug(f"GET: Returning unified_api_key: {'set' if response_data['unified_api_key'] else 'not set'}")
        
        # Process agent configs
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent_config.agent_name,
                "provider": agent_config.provider,
                "model": agent_config.model,
                "api_key": agent_config.api_key.get_secret_value() if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = key.get_secret_value() if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}", exc_info=True)
        # Return default config on error
        default_config = MultiAgentConfig()
        return GETMultiAgentConfig(
            configuration_mode=default_config.configuration_mode,
            unified_provider=default_config.unified_provider,
            unified_model=default_config.unified_model,
            unified_api_key=None,
            unified_base_url=None,
            agent_configs={},
            provider_api_keys={}
        )

@app.post('/agent-config', status_code=status.HTTP_200_OK)
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    
    logger.info(f"POST /api/agent-config called for user: {user_id}")
    
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        # Log what we received (mask sensitive data)
        logger.debug(f"Received unified_api_key: {'***' + config_update.unified_api_key[-4:] if config_update.unified_api_key and len(config_update.unified_api_key) > 4 else config_update.unified_api_key}")
        logger.debug(f"Received unified_model: {config_update.unified_model}")
        logger.debug(f"Received configuration_mode: {config_update.configuration_mode}")
        
        # Use existing settings store
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        
        # Get existing config
        try:
            raw_settings = await settings_store.get_raw_settings()
        except (NotImplementedError, AttributeError):
            raw_settings = {}
        
        # Initialize or load existing config
        if raw_settings and "multi_agent_config" in raw_settings:
            config_data = raw_settings["multi_agent_config"]
            multi_agent_config = MultiAgentConfig(**config_data)
            logger.debug("Loaded existing multi_agent_config")
        else:
            multi_agent_config = MultiAgentConfig()
            logger.debug("Created new default multi_agent_config")
        
        # Update configuration
        if config_update.configuration_mode is not None:
            multi_agent_config.configuration_mode = config_update.configuration_mode
        
        # Update unified settings
        if config_update.unified_provider is not None:
            multi_agent_config.unified_provider = config_update.unified_provider
        if config_update.unified_model is not None:
            multi_agent_config.unified_model = config_update.unified_model
            
        # Handle API key properly
        if config_update.unified_api_key is not None:
            # Check if it's a masked value from frontend
            if config_update.unified_api_key == "******" or config_update.unified_api_key.startswith("***"):
                # Don't update if it's masked - keep existing
                logger.debug("Received masked API key, keeping existing value")
            elif config_update.unified_api_key == "":
                multi_agent_config.unified_api_key = None
                logger.debug("Clearing API key")
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
                logger.debug(f"Setting new API key (last 4 chars: ...{config_update.unified_api_key[-4:] if len(config_update.unified_api_key) > 4 else '****'})")
                
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
        # Update agent configs
        if config_update.agent_configs:
            for agent_name, agent_data in config_update.agent_configs.items():
                if agent_name in AVAILABLE_AGENTS:
                    agent_config = AgentModelConfig(
                        agent_name=agent_name,
                        provider=agent_data.get("provider", "anthropic"),
                        model=agent_data.get("model", "claude-sonnet-4-20250514"),
                        api_key=SecretStr(agent_data["api_key"]) if agent_data.get("api_key") else None,
                        base_url=agent_data.get("base_url"),
                        use_default=agent_data.get("use_default", True)
                    )
                    multi_agent_config.set_agent_config(agent_name, agent_config)
        
        # Update provider API keys
        if config_update.provider_api_keys:
            for provider, key in config_update.provider_api_keys.items():
                if key == "":
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Save configuration
        config_dict = multi_agent_config.model_dump(mode='json', context={'expose_secrets': True})
        
        # Log what we're about to save
        logger.debug(f"Saving config with unified_api_key: {'set' if config_dict.get('unified_api_key') else 'not set'}")
        logger.debug(f"Saving config with unified_model: {config_dict.get('unified_model')}")
        
        # Try to use update_agent_config if available
        try:
            await settings_store.update_agent_config(config_dict)
            logger.info(f"Successfully updated agent config via update_agent_config")
        except (NotImplementedError, AttributeError):
            logger.info("update_agent_config not available, using fallback")
            
            # Fallback: update raw settings directly
            if not raw_settings:
                raw_settings = {}
            raw_settings["multi_agent_config"] = config_dict
            
            if hasattr(settings_store, 'supabase_client'):
                resp = await (
                    settings_store.supabase_client.table(settings_store.table_name)
                    .upsert(
                        {"user_id": user_id, "settings": raw_settings},
                        on_conflict="user_id"
                    )
                    .execute()
                )
                
                if hasattr(resp, 'error') and resp.error:
                    logger.error(f"Supabase error: {resp.error}")
                    raise RuntimeError(f"Failed to update: {resp.error}")
                    
                logger.info("Successfully updated via Supabase direct")
            else:
                logger.error("No suitable storage method available")
                raise RuntimeError("Storage backend doesn't support agent configuration")
        
        # Verify it was saved
        try:
            verify_raw = await settings_store.get_raw_settings()
            if verify_raw and "multi_agent_config" in verify_raw:
                saved_config = verify_raw["multi_agent_config"]
                logger.info(f"Verification: Config saved with unified_api_key: {'set' if saved_config.get('unified_api_key') else 'not set'}")
                logger.info(f"Verification: Config saved with unified_model: {saved_config.get('unified_model')}")
            else:
                logger.warning("Verification: multi_agent_config not found in saved data!")
        except Exception as e:
            logger.warning(f"Could not verify save: {e}")
        
        return {'message': 'Agent configuration updated successfully'}
        
    except ValidationError as e:
        logger.error(f"Validation error: {e.errors()}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid configuration data: {e.errors()}"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error updating agent configuration: {str(e)}',
        )

@app.get('/agent-metadata')
async def get_agent_metadata(
    user_id: str = Depends(require_user)
) -> dict:
    """Get metadata about available agents."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    return {
        "agents": AVAILABLE_AGENTS,
        "metadata": AGENT_METADATA
    }
'''
## openhands\storage\settings\supabase_settings_store.py:-
'''
# Path: openhands/storage/settings/supabase_settings_store.py
# Updated to support agent configuration storage

from __future__ import annotations

import json
from typing import Any, Dict, Optional

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client to store and retrieve settings.
    """

    def __init__(self, client: AsyncClient, user_id: str):
        """
        Initialize the store with the Supabase async client and user ID.
        
        Args:
            client: The Supabase AsyncClient instance
            user_id: The user ID to associate with settings data
        """
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str
    ) -> SupabaseSettingsStore:
        """
        Create a new SupabaseSettingsStore instance.
        
        Args:
            config: The application configuration
            user_id: The user ID to associate with settings
            
        Returns:
            A new SupabaseSettingsStore instance
        """
        logger.debug(f"Creating SupabaseSettingsStore instance for user_id: {user_id}")
        
        from openhands.server.shared import get_supabase
        
        client = await get_supabase()
        if client is None:
            logger.error("Failed to get Supabase client via get_supabase()")
            raise RuntimeError("Supabase client not available")
            
        return SupabaseSettingsStore(client, user_id)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for the current user.
        
        Returns:
            Settings object if found, None otherwise
        """
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .maybe_single()
                    .execute()
                )
                
                if resp is None:
                    logger.error(f"Supabase query returned None instead of a response object")
                    return None
                    
                if not resp.data:
                    logger.info(f"No settings found for user_id: {self.user_id}")
                    return None
                    
                if not isinstance(resp.data, dict) or "settings" not in resp.data or resp.data["settings"] is None:
                    logger.warning(f"Invalid settings data format for user_id: {self.user_id}")
                    return None
                    
                settings_data = resp.data["settings"]
                
                # Filter out non-Settings fields like multi_agent_config
                if isinstance(settings_data, dict):
                    # Remove multi_agent_config if present as it's not part of Settings model
                    settings_data_copy = settings_data.copy()
                    settings_data_copy.pop('multi_agent_config', None)
                    
                    try:
                        settings = Settings(**settings_data_copy)
                        return settings
                    except Exception as e:
                        logger.error(f"Error loading settings: {e}", exc_info=True)
                        return None
                else:
                    logger.error(f"Settings data is not a dictionary: {type(settings_data)}")
                    return None
                    
            except Exception as query_error:
                logger.error(f"Error executing Supabase query: {query_error}", exc_info=True)
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            return None

    async def store(self, settings: Settings) -> None:
        """
        Store settings in Supabase for the current user.
        """
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings to preserve any extra fields like multi_agent_config
            existing_raw = await self.get_raw_settings()
            
            # Convert settings to dict
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            # Merge with existing raw data to preserve multi_agent_config
            if existing_raw:
                # Preserve multi_agent_config if it exists
                if 'multi_agent_config' in existing_raw:
                    settings_dict['multi_agent_config'] = existing_raw['multi_agent_config']
            
            logger.debug(f"Storing settings for user_id: {self.user_id} to table: {self.table_name}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to store settings: {resp.error}")
            
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise

    async def get_raw_settings(self) -> dict | None:
        """
        Get raw settings data from Supabase (including non-Settings fields like multi_agent_config).
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot get raw settings: No user_id provided")
            return {}

        try:
            logger.debug(f"Getting raw settings for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in get_raw_settings() method")
                return {}
                
            resp = await (
                self.supabase_client.table(self.table_name)
                .select("settings")
                .eq("user_id", self.user_id)
                .maybe_single()
                .execute()
            )
            
            if resp is None or not resp.data:
                logger.info(f"No raw settings found for user_id: {self.user_id}")
                return {}
                
            if not isinstance(resp.data, dict) or "settings" not in resp.data:
                logger.warning(f"Invalid raw settings data format for user_id: {self.user_id}")
                return {}
                
            return resp.data["settings"] if resp.data["settings"] else {}
                
        except Exception as e:
            logger.error(f"Error getting raw settings from Supabase: {e}", exc_info=True)
            return {}

    async def update_agent_config(self, agent_config: dict) -> None:
        """
        Update only the agent configuration part of settings.
        This method is needed by the agent_config route.
        """
        if not self.user_id:
            logger.warning("Cannot update agent config: No user_id provided")
            return

        try:
            logger.debug(f"Updating agent config for user_id: {self.user_id}")
            
            if not self.supabase_client:
                logger.error("Supabase client is None in update_agent_config() method")
                raise RuntimeError("Supabase client not available")

            # Get existing raw settings
            existing_raw = await self.get_raw_settings() or {}
            
            # Update the multi_agent_config field
            existing_raw['multi_agent_config'] = agent_config
            
            # Store back the complete settings
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": existing_raw},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to update agent config: {resp.error}")
            
            logger.debug(f"Successfully updated agent config for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error updating agent config in Supabase: {e}", exc_info=True)
            raise
'''
## openhands\server\agent_config.py:-
'''
# Path: openhands/server/agent_config.py
# Fixed with proper nullable types

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field, SecretStr

# Define available agents in the system
AVAILABLE_AGENTS = ["Kooder", "Executor", "Designer", "General_Executor"]

# Agent roles and descriptions with YOUR original models
AGENT_METADATA = {
    "Kooder": {
        "role": "Main Orchestrator",
        "icon_letter": "K",
        "is_main": True,
        "recommended_model": "o3-2025-04-16",
        "color_gradient": "from-blue-600 to-blue-800"
    },
    "Executor": {
        "role": "Task Execution", 
        "icon_letter": "E",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-green-600 to-green-800"
    },
    "Designer": {
        "role": "UI/UX Design",
        "icon_letter": "D", 
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-orange-600 to-orange-800"
    },
    "General_Executor": {
        "role": "General Tasks",
        "icon_letter": "G",
        "is_main": False,
        "recommended_model": "claude-sonnet-4-20250514",
        "color_gradient": "from-pink-600 to-pink-800"
    }
}

class AgentModelConfig(BaseModel):
    """Configuration for a single agent's model settings"""
    agent_name: str = Field(..., description="Name of the agent")
    provider: str = Field(default="anthropic", description="LLM provider")
    model: str = Field(..., description="Model identifier")
    api_key: Optional[SecretStr] = Field(default=None, description="API key for this specific agent")
    base_url: Optional[str] = Field(default=None, description="Custom base URL if needed")
    use_default: bool = Field(default=True, description="Whether to use the default/unified model")
    
    class Config:
        json_encoders = {
            SecretStr: lambda v: v.get_secret_value() if v else None
        }

class MultiAgentConfig(BaseModel):
    """Configuration for multi-agent system"""
    configuration_mode: Literal["unified", "individual"] = Field(
        default="unified",
        description="Configuration mode: unified (all agents use same model) or individual"
    )
    
    # Global/unified settings (used when configuration_mode is "unified")
    unified_provider: str = Field(default="anthropic", description="Default provider for all agents")
    unified_model: str = Field(default="claude-sonnet-4-20250514", description="Default model for all agents")
    unified_api_key: Optional[SecretStr] = Field(default=None, description="Default API key")
    unified_base_url: Optional[str] = Field(default=None, description="Default base URL")
    
    # Individual agent configurations (used when configuration_mode is "individual")
    agent_configs: Dict[str, AgentModelConfig] = Field(
        default_factory=dict,
        description="Individual configuration for each agent"
    )
    
    # API keys for different providers (shared across agents)
    provider_api_keys: Dict[str, Optional[SecretStr]] = Field(
        default_factory=lambda: {
            "anthropic": None,
            "openai": None,
            "google": None,
            "moonshot": None,
            "qwen": None,
            "custom": None
        },
        description="API keys for different providers"
    )
    
    def get_agent_config(self, agent_name: str) -> AgentModelConfig:
        """Get configuration for a specific agent"""
        if self.configuration_mode == "unified" or agent_name not in self.agent_configs:
            # Return unified configuration
            return AgentModelConfig(
                agent_name=agent_name,
                provider=self.unified_provider,
                model=self.unified_model,
                api_key=self.unified_api_key,
                base_url=self.unified_base_url,
                use_default=True
            )
        return self.agent_configs[agent_name]
    
    def set_agent_config(self, agent_name: str, config: AgentModelConfig) -> None:
        """Set configuration for a specific agent"""
        self.agent_configs[agent_name] = config
    
    def get_active_models_count(self) -> int:
        """Get count of unique models being used"""
        if self.configuration_mode == "unified":
            return 1
        
        unique_models = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if not config.use_default:
                unique_models.add(f"{config.provider}/{config.model}")
            else:
                unique_models.add(f"{self.unified_provider}/{self.unified_model}")
        return len(unique_models)
    
    def get_required_api_keys(self) -> List[str]:
        """Get list of providers that need API keys"""
        if self.configuration_mode == "unified":
            return [self.unified_provider]
        
        providers = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if config.use_default:
                providers.add(self.unified_provider)
            else:
                providers.add(config.provider)
        return list(providers)

# GET and POST models for API
class GETMultiAgentConfig(BaseModel):
    """Response model for GET /api/agent-config"""
    configuration_mode: str
    unified_provider: str
    unified_model: str
    unified_api_key: Optional[str]  # Will contain actual value or None
    unified_base_url: Optional[str]
    agent_configs: Dict[str, dict]
    provider_api_keys: Dict[str, Optional[str]]  # Will contain actual values
    
class POSTMultiAgentConfig(BaseModel):
    """Request model for POST /api/agent-config"""
    configuration_mode: Optional[str] = None
    unified_provider: Optional[str] = None
    unified_model: Optional[str] = None
    unified_api_key: Optional[str] = None
    unified_base_url: Optional[str] = None
    agent_configs: Optional[Dict[str, dict]] = None
    # FIX: Allow null values in the dictionary
    provider_api_keys: Optional[Dict[str, Optional[str]]] = None
'''
## openhands\server\routes\settings.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: UPDATE
# Changes: [Correctly assign IS_NEW_USER based on model definition, minor log adjustment]

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user # Use dependency to ensure user is authenticated
# Import simplified settings models (without tokens)
from openhands.server.settings import Settings, GETSettingsModel, POSTSettingsModel # Ensure these are updated
from openhands.server.shared import SettingsStoreImpl, config # Assuming shared holds config

app = APIRouter(prefix='/api')

# Helper to convert Settings to GETSettingsModel (without token info)
def _to_get_model(settings: Settings) -> GETSettingsModel:

     get_model_data = settings.model_dump(exclude={'secrets_store'}, exclude_none=False)

     # LLM API Key masking is handled by GETSettingsModel serializer
     get_model_data['llm_api_key'] = settings.llm_api_key

     # Filter out any fields not present in GETSettingsModel definition
     valid_get_fields = GETSettingsModel.model_fields.keys()
     filtered_get_data = {k: v for k, v in get_model_data.items() if k in valid_get_fields}



     try:
         model_instance = GETSettingsModel(**filtered_get_data)
         # Log the final serialized output (as it will be sent)
         return model_instance
     except Exception as e:
         raise HTTPException(status_code=500, detail="Error preparing settings response")


# Helper to convert POSTSettingsModel to Settings instance ready for storage
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     update_data = post_model.model_dump(exclude_unset=True)

     if existing_settings:
         base_data = existing_settings.model_dump()
     else:
         default_settings_obj = Settings.from_config() or Settings()
         # Ensure IS_NEW_USER from base default is captured if needed, though it's set later
         # base_data = default_settings_obj.model_dump(exclude_defaults=False) # Use exclude_defaults=False to see all defaults
         base_data = default_settings_obj.model_dump()

     # Merge update_data onto base_data
     merged_data = {**base_data, **update_data}

     # Handle llm_api_key specifically
     if 'llm_api_key' in update_data:
         api_key_value = update_data['llm_api_key']
         if api_key_value is None:
             merged_data['llm_api_key'] = None
         elif api_key_value == "":
             merged_data['llm_api_key'] = SecretStr("")
         else:
             merged_data['llm_api_key'] = SecretStr(str(api_key_value)) if api_key_value else None # Handle potential empty string case edge?


     # IS_NEW_USER is NOT updated via POST, it's determined by load state.
     # Keep the value from base_data (which reflects existing state or initial default None).
     if 'IS_NEW_USER' in base_data:
        merged_data['IS_NEW_USER'] = base_data['IS_NEW_USER']
     else:
        merged_data['IS_NEW_USER'] = None


     try:
         final_settings = Settings(**merged_data)
         return final_settings
     except Exception as e:
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error processing settings data.")


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        loaded_settings: Settings | None = await settings_store.load()

        if loaded_settings is None:
             settings_to_return = Settings.from_config() or Settings()
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object
             settings_to_return.IS_NEW_USER = True
             # ==============================
        else:
             settings_to_return = loaded_settings
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object loaded from DB
             settings_to_return.IS_NEW_USER = False # Mark as not new if loaded
             # ==============================

        # Convert to the GET model for the response
        get_model = _to_get_model(settings_to_return)
        return get_model

    except HTTPException as e:
         raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading settings',
        )


@app.post('/settings', status_code=status.HTTP_200_OK)
async def store_settings(
    settings_update: POSTSettingsModel, # Receive the simplified POST model
    user_id: str = Depends(require_user), # Require authentication
) -> dict[str, str]:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        existing_settings = await settings_store.load()

        updated_settings = _from_post_model(settings_update, existing_settings)
        # Ensure IS_NEW_USER isn't accidentally changed during update merge
        if existing_settings:
            updated_settings.IS_NEW_USER = existing_settings.IS_NEW_USER # Preserve original load status
        else:
            updated_settings.IS_NEW_USER = False # If creating new, they are no longer new after this save



        # Update sandbox config if needed
        if hasattr(updated_settings, 'remote_runtime_resource_factor') and \
           updated_settings.remote_runtime_resource_factor is not None:
            if hasattr(config, 'sandbox') and config.sandbox and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                 config.sandbox.remote_runtime_resource_factor = (
                     updated_settings.remote_runtime_resource_factor
                 )



        await settings_store.store(updated_settings)
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error storing settings: {e}',
        ) from e
'''
## openhands\server\app.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include, Added prompt enhancement router]
#  */

import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router
from openhands.server.routes.billing import app as billing_api_router
from openhands.server.routes.enhance_prompt import app as enhance_prompt_api_router
from openhands.server.routes import agent_config as agent_config_routes


from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan

# Lifespan manager (no changes needed here assuming conversation_manager is correct)
@asynccontextmanager
async def _lifespan(app: FastAPI):
    # Use getattr to safely access __aenter__ if conversation_manager exists
    cm = getattr(shared, 'conversation_manager', None)
    if cm and hasattr(cm, '__aenter__'):
         async with cm: # Use async with if available
             yield
    else:
        yield # Proceed without manager context if not applicable

# Create FastAPI app instance
app = FastAPI(
    title='OpenHands',
    description='OpenHands: Code Less, Make More',
    version=__version__,
    lifespan=_lifespan,
)

# Health check endpoint
@app.get('/health')
async def health():
    return {'status': 'OK'} # Return JSON for health checks usually

# Include all the necessary routers
app.include_router(public_api_router)
app.include_router(files_api_router)
app.include_router(security_api_router)
app.include_router(feedback_api_router)
app.include_router(conversation_api_router)
app.include_router(manage_conversation_api_router)
app.include_router(settings_router)
app.include_router(github_api_router)
app.include_router(trajectory_router)
app.include_router(billing_api_router)
app.include_router(enhance_prompt_api_router)
app.include_router(agent_config_routes.app)

'''
## frontend\src\api\open-hands.ts:-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD AGENT CONFIGURATION METHODS
 * Changes: [Added agent configuration API methods]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";
import { 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig 
} from "#/types/agent-config";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined,
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200;
  }

  // === Agent Configuration ===
  static async getAgentConfig(): Promise<GetMultiAgentConfigResponse> {
    const { data } =
      await openHands.get<GetMultiAgentConfigResponse>("/api/agent-config");
    return data;
  }

  static async updateAgentConfig(config: PostMultiAgentConfig): Promise<void> {
    await openHands.post("/api/agent-config", config);
  }

  static async getAgentMetadata(): Promise<{
    agents: string[];
    metadata: Record<string, any>;
  }> {
    const { data } = await openHands.get<{
      agents: string[];
      metadata: Record<string, any>;
    }>("/api/agent-metadata");
    return data;
  }

  // === Prompt Enhancement ===
  static async enhancePrompt(message: string): Promise<Response> {
    const response = await fetch("/api/enhance-prompt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response;
  }

  // === Billing ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }
}

export default OpenHands;
'''