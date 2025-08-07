// Path: frontend/src/components/features/agent-config/agent-configuration.tsx
// Updated with simple API key validation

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
    unified: true,
    anthropic: true,
    openai: true,
    google: true,
    moonshot: true,
    qwen: true,
    custom: true
  });
  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [unifiedApiKey, setUnifiedApiKey] = useState('');
  const [unifiedApiKeyChanged, setUnifiedApiKeyChanged] = useState(false);

  // Helper function to get the first available model for a provider
  const getDefaultModelForProvider = (provider: string): string => {
    if (!provider) return 'claude-sonnet-4-20250514';
    
    const normalizedProvider = provider.toLowerCase();
    const models = MODELS_BY_PROVIDER[normalizedProvider as keyof typeof MODELS_BY_PROVIDER];
    
    if (models && models.length > 0) {
      const recommendedModel = models.find(m => m.recommended);
      return recommendedModel ? recommendedModel.id : models[0].id;
    }
    
    return 'claude-sonnet-4-20250514';
  };

  // Simple validation: Get required providers and check API keys
  const getRequiredProviders = (): Set<string> => {
    const required = new Set<string>();
    
    if (configMode === 'unified') {
      required.add(selectedProvider);
    } else {
      // Check which providers are actually being used
      Object.values(agentConfigs).forEach(config => {
        if (config.useDefault) {
          required.add(selectedProvider); // Uses unified provider
        } else {
          required.add(config.provider);
        }
      });
    }
    
    return required;
  };

  // Check which API keys are missing
  const getMissingApiKeys = (): string[] => {
    const required = getRequiredProviders();
    const missing: string[] = [];
    
    required.forEach(provider => {
      // Check if API key exists for this provider
      const hasKey = configMode === 'unified' && provider === selectedProvider
        ? (unifiedApiKey || initialConfig?.unifiedApiKey)
        : (apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]);
      
      if (!hasKey) {
        missing.push(provider);
      }
    });
    
    return missing;
  };

  // Initialize agent configs from props with proper agentName field
  useEffect(() => {
    if (initialConfig?.agentConfigs) {
      const configs: Record<string, any> = {};
      Object.entries(initialConfig.agentConfigs).forEach(([agent, config]) => {
        configs[agent] = {
          ...config,
          agentName: agent
        };
      });
      setAgentConfigs(configs);
    } else {
      const defaultConfigs: Record<string, any> = {};
      AVAILABLE_AGENTS.forEach(agent => {
        defaultConfigs[agent] = {
          agentName: agent,
          useDefault: true,
          provider: 'anthropic',
          model: AGENT_METADATA[agent as AgentName].recommendedModel
        };
      });
      setAgentConfigs(defaultConfigs);
    }
    
    if (initialConfig?.providerApiKeys) {
      setApiKeys(initialConfig.providerApiKeys);
    }
    if (initialConfig?.unifiedApiKey) {
      setUnifiedApiKey(initialConfig.unifiedApiKey);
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
        agentName: agent,
        useDefault: !prev[agent]?.useDefault
      }
    }));
  };

  const handleAgentConfigChange = (agent: string, field: string, value: any) => {
    setAgentConfigs(prev => {
      const updatedConfig = {
        ...prev[agent],
        agentName: agent,
        [field]: value
      };
      
      // When provider changes, update model to a valid one for that provider
      if (field === 'provider') {
        const newModel = getDefaultModelForProvider(value);
        updatedConfig.model = newModel;
      }
      
      return {
        ...prev,
        [agent]: updatedConfig
      };
    });
  };

  const handleSave = () => {
    // Check for missing API keys and warn user
    const missingKeys = getMissingApiKeys();
    if (missingKeys.length > 0) {
      const providerNames = missingKeys
        .filter(p => p) // Filter out null/undefined
        .map(p => p.charAt(0).toUpperCase() + p.slice(1))
        .join(', ');
      if (!confirm(`⚠️ Missing API keys for: ${providerNames}\n\nAgents using these providers will fail at runtime.\n\nDo you want to save anyway?`)) {
        return;
      }
    }
    
    // Ensure all agent configs have agentName field and valid models
    const processedAgentConfigs: Record<string, any> = {};
    Object.entries(agentConfigs).forEach(([agent, config]) => {
      const normalizedProvider = (config.provider || 'anthropic').toLowerCase();
      const availableModels = MODELS_BY_PROVIDER[normalizedProvider as keyof typeof MODELS_BY_PROVIDER] || [];
      const isValidModel = availableModels.some(m => m.id === config.model);
      
      if (!isValidModel && !config.useDefault) {
        console.warn(`Invalid model ${config.model} for provider ${config.provider}, using default`);
        config.model = getDefaultModelForProvider(config.provider);
      }
      
      processedAgentConfigs[agent] = {
        ...config,
        agentName: agent
      };
    });

    const configToSave: Partial<MultiAgentConfig> = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      agentConfigs: processedAgentConfigs,
      providerApiKeys: apiKeys
    };
    
    if (unifiedApiKeyChanged && unifiedApiKey) {
      configToSave.unifiedApiKey = unifiedApiKey;
    } else if (unifiedApiKeyChanged && unifiedApiKey === '') {
      configToSave.unifiedApiKey = null;
    }
    
    onSave(configToSave);
  };

  const handleReset = () => {
    setConfigMode('unified');
    setSelectedProvider('anthropic');
    setSelectedModel('claude-sonnet-4-20250514');
    setApiKeys({ anthropic: '', openai: '', google: '', moonshot: '', qwen: '', custom: '' });
    setUnifiedApiKey('');
    setUnifiedApiKeyChanged(true);
    
    const resetConfigs: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach(agent => {
      resetConfigs[agent] = {
        agentName: agent,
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

  const handleUnifiedProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    const newModel = getDefaultModelForProvider(provider);
    setSelectedModel(newModel);
  };

  // Get missing API keys for display
  const missingApiKeys = getMissingApiKeys();
  const requiredProviders = Array.from(getRequiredProviders());

  return (
    <div className="space-y-6">
      {/* Configuration Status Alert */}
      {missingApiKeys.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-yellow-500 text-xl">⚠️</span>
            <div>
              <h3 className="text-yellow-400 font-semibold mb-1">API Keys Required</h3>
              <p className="text-yellow-300/80 text-sm">
                The following providers need API keys: {missingApiKeys.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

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
                ? 'bg-white text-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🎯 Unified Configuration
          </button>
          <button
            onClick={() => setConfigMode('individual')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === 'individual'
                ? 'bg-white text-black'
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
                    onChange={(e) => handleUnifiedProviderChange(e.target.value)}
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
                      {(MODELS_BY_PROVIDER[selectedProvider?.toLowerCase() as keyof typeof MODELS_BY_PROVIDER] || []).map(model => (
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
                  API Key for {selectedProvider ? selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1) : 'Provider'}
                  {missingApiKeys.includes(selectedProvider) && (
                    <span className="text-yellow-400 ml-2">⚠️ Required</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showApiKeys.unified ? "text" : "password"}
                    value={unifiedApiKey}
                    onChange={(e) => handleUnifiedApiKeyChange(e.target.value)}
                    placeholder="Enter your API key"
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

            {/* Required API Keys Section - Only show what's needed */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4 text-white">
                🔑 Required API Keys 
                <span className="text-sm font-normal text-gray-400 ml-2">
                  (Only showing providers in use)
                </span>
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {requiredProviders.map((provider) => (
                  <div key={provider}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-gray-300">
                        {provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : 'Provider'} API Key
                      </label>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        (apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]) 
                          ? 'bg-success/20 text-success' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {(apiKeys[provider] || initialConfig?.providerApiKeys?.[provider]) ? 'Configured' : 'Required'}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKeys[provider] ? "text" : "password"}
                        value={apiKeys[provider] || ''}
                        onChange={(e) => setApiKeys(prev => ({ ...prev, [provider]: e.target.value }))}
                        placeholder={`Enter ${provider ? provider : 'provider'} API key`}
                        className={`w-full px-3 py-2 pr-10 bg-base-primary border ${
                          missingApiKeys.includes(provider) ? 'border-yellow-600' : 'border-tertiary'
                        } rounded-lg focus:border-primary focus:outline-none text-sm text-white`}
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
                const agentProvider = agentConfig.useDefault 
                  ? selectedProvider 
                  : (agentConfig.provider || 'anthropic');
                const agentProviderLower = agentProvider.toLowerCase();
                const agentModel = agentConfig.model || meta.recommendedModel;
                
                // Get available models for this provider
                const availableModels = MODELS_BY_PROVIDER[agentProviderLower as keyof typeof MODELS_BY_PROVIDER] || [];
                
                // Check if this agent's provider has API key
                const hasApiKey = agentConfig.useDefault 
                  ? (apiKeys[selectedProvider] || initialConfig?.providerApiKeys?.[selectedProvider])
                  : (apiKeys[agentProvider] || initialConfig?.providerApiKeys?.[agentProvider]);
                
                return (
                  <div key={agent} className={`bg-neutral-900 border ${
                    !hasApiKey ? 'border-yellow-600/50' : 'border-tertiary'
                  } rounded-lg p-4`}>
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
                      {!hasApiKey && (
                        <span className="text-xs text-yellow-400">⚠️</span>
                      )}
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
                            value={agentConfig.provider || 'anthropic'}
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
                            {availableModels.length > 0 ? (
                              availableModels.map(model => (
                                <option key={model.id} value={model.id}>{model.name}</option>
                              ))
                            ) : (
                              <option value={agentModel}>{agentModel}</option>
                            )}
                          </select>
                          <p className="text-xs text-success mt-1">
                            Recommended: {meta.recommendedModel.split('-').slice(0, 3).join('-')}
                          </p>
                        </div>
                        
                        <p className={`text-xs ${hasApiKey ? 'text-success' : 'text-yellow-400'}`}>
                          {hasApiKey 
                            ? `✓ Using ${agentProvider ? agentProvider.charAt(0).toUpperCase() + agentProvider.slice(1) : 'Provider'} API key`
                            : `⚠️ ${agentProvider ? agentProvider.charAt(0).toUpperCase() + agentProvider.slice(1) : 'Provider'} API key required`
                          }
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
            <div className={`w-2 h-2 rounded-full ${
              missingApiKeys.length > 0 ? 'bg-yellow-500 animate-pulse' : 'bg-success'
            }`} />
            <span className="text-sm text-tertiary-alt">
              {missingApiKeys.length > 0 
                ? `⚠️ Missing API keys for: ${missingApiKeys.filter(p => p).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}`
                : '✅ Configuration is ready'
              }
            </span>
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