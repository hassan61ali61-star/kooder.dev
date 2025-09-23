// Path: frontend/src/components/features/agent-config/agent-configuration.tsx
// Fixed type mismatch for providerApiKeys (nullables → strings) and wired to new verified-models helpers.

import React, { useState, useEffect } from "react";
import {
  MultiAgentConfig,
  AGENT_METADATA,
  calculateModelStats,
  AgentName,
  AVAILABLE_AGENTS,
  REASONING_LEVELS,
} from "#/types/agent-config";

import {
  PROVIDER_LABELS,
  ALL_PROVIDER_IDS,
  getProvidersForAgent,
  getModelsForAgentProvider,
  getDefaultModelForAgentProvider,
  type ProviderId,
} from "#/utils/verified-models";

import { BrandButton } from "#/components/features/settings/brand-button";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";

// Icons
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

// normalize null → "" for safer local state typing
const normalizeProviderApiKeys = (input?: Record<string, string | null>): Record<string, string> => {
  if (!input) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) out[k] = v ?? "";
  return out;
};

// Create an initializer function for agentConfigs
const initializeAgentConfigs = (config?: MultiAgentConfig) => {
  if (config?.agentConfigs) {
    const configs: Record<string, any> = {};
    Object.entries(config.agentConfigs).forEach(([agent, cfg]) => {
      configs[agent] = { ...(cfg || {}), agentName: agent };
    });
    return configs;
  }
  const defaults: Record<string, any> = {};
  AVAILABLE_AGENTS.forEach((agent) => {
    const meta = AGENT_METADATA[agent as AgentName];
    defaults[agent] = {
      agentName: agent,
      useDefault: true,
      provider: "anthropic",
      model: meta.recommendedModel,
      reasoningEffort: "high",
    };
  });
  return defaults;
};

export const AgentConfiguration: React.FC<AgentConfigurationProps> = ({
  config: initialConfig,
  onSave,
  isSaving,
}) => {
  const [configMode, setConfigMode] = useState<"unified" | "individual">(
    initialConfig?.configurationMode || "unified",
  );
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  // Unified selections
  const [selectedProvider, setSelectedProvider] = useState<string>(
    initialConfig?.unifiedProvider || "anthropic",
  );
  const [selectedModel, setSelectedModel] = useState<string>(
    initialConfig?.unifiedModel || "claude-sonnet-4-20250514",
  );
  const [unifiedReasoningEffort, setUnifiedReasoningEffort] = useState<string>(
    initialConfig?.unifiedReasoningEffort || "high",
  );

  // Initialize state directly from props using initializer functions
  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>(
    () => initializeAgentConfigs(initialConfig)
  );
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(
    () => normalizeProviderApiKeys(initialConfig?.providerApiKeys)
  );
  const [unifiedApiKey, setUnifiedApiKey] = useState(
    initialConfig?.unifiedApiKey || ""
  );

  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({
    unified: true,
  });

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [unifiedApiKeyChanged, setUnifiedApiKeyChanged] = useState(false);

  // helpers wired to new catalog
  const getDefaultModelForProvider = (agent: AgentName, provider: string): string => {
    const prov = (provider || "anthropic").toLowerCase() as ProviderId;
    return getDefaultModelForAgentProvider(agent, prov) || "claude-sonnet-4-20250514";
    };
  const getRequiredProviders = (): Set<string> => {
    const required = new Set<string>();
    if (configMode === "unified") {
      required.add(selectedProvider);
    } else {
      Object.values(agentConfigs).forEach((cfg: any) => {
        if (cfg.useDefault) required.add(selectedProvider);
        else if (cfg.provider) required.add(String(cfg.provider));
      });
    }
    return required;
  };
  const getMissingApiKeys = (): string[] => {
    const required = getRequiredProviders();
    const missing: string[] = [];
    required.forEach((provider) => {
      let hasKey = "";
      
      if (configMode === "unified" && provider === selectedProvider) {
        // In unified mode, check unified key
        hasKey = unifiedApiKey || initialConfig?.unifiedApiKey || "";
      } else {
        // In individual mode, check provider-specific key first, then fallback to unified key if same provider
        hasKey = apiKeys[provider] || initialConfig?.providerApiKeys?.[provider] || "";
        
        // If no provider-specific key and this provider matches unified provider, use unified key
        if (!hasKey && provider === (initialConfig?.unifiedProvider || selectedProvider)) {
          hasKey = initialConfig?.unifiedApiKey || "";
        }
      }
      
      if (!hasKey) missing.push(provider);
    });
    return missing;
  };



  // Stats calculation with proper state initialization
  const stats = React.useMemo(() => {
    const configData: MultiAgentConfig = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      unifiedApiKey: unifiedApiKey || initialConfig?.unifiedApiKey || null,
      unifiedBaseUrl: null,
      unifiedReasoningEffort: unifiedReasoningEffort,
      agentConfigs: agentConfigs,
      providerApiKeys: apiKeys,
    };
    
    return calculateModelStats(configData);
  }, [configMode, selectedProvider, selectedModel, unifiedApiKey, unifiedReasoningEffort, agentConfigs, apiKeys, initialConfig]);

  // UI handlers
  const handleToggleAgentDefault = (agent: string) => {
    setAgentConfigs((prev) => ({
      ...prev,
      [agent]: { 
        ...prev[agent], 
        agentName: agent, 
        useDefault: !prev[agent].useDefault,
      },
    }));
  };

  const handleAgentConfigChange = (agent: AgentName, field: string, value: any) => {
    setAgentConfigs((prev) => {
      const currentConfig = prev[agent];
      const updated = { 
        ...currentConfig, 
        agentName: agent, 
        [field]: value,
      };

      if (field === "provider") {
        const newModel = getDefaultModelForProvider(agent, value);
        updated.model = newModel;
      }

      if (field === "model" && updated.provider) {
        const prov = (updated.provider as string).toLowerCase() as ProviderId;
        const options = getModelsForAgentProvider(agent, prov);
        if (!options.some((m) => m.id === value)) {
          updated.model = getDefaultModelForProvider(agent, prov);
        }
      }

      return { ...prev, [agent]: updated };
    });
  };

  const handleSave = () => {
    const missing = getMissingApiKeys();
    if (missing.length > 0) {
      const names = missing
        .filter(Boolean)
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join(", ");
      if (
        !confirm(
          `⚠️ Missing API keys for: ${names}\n\nAgents using these providers will fail at runtime.\n\nSave anyway?`,
        )
      ) {
        return;
      }
    }

    const processed: Record<string, any> = {};
    Object.entries(agentConfigs).forEach(([agent, cfg]) => {
      const a = agent as AgentName;
      let provider = (cfg.provider || "anthropic") as string;
      let model = cfg.model;

      if (!cfg.useDefault) {
        const prov = provider.toLowerCase() as ProviderId;
        const models = getModelsForAgentProvider(a, prov);
        if (!models.some((m) => m.id === model)) {
          model = getDefaultModelForAgentProvider(a, prov);
        }
      }

      // Create processed config - exclude api_key to let system use provider keys
      const { api_key, ...processedConfig } = cfg;
      
      // Only include api_key if it's truly agent-specific and different from provider key
      const hasProviderKey = apiKeys[provider.toLowerCase()];
      const agentSpecificKey = api_key && api_key !== apiKeys[provider.toLowerCase()];
      
      processed[agent] = { 
        ...processedConfig, 
        agentName: agent, 
        provider, 
        model,
        ...(agentSpecificKey && !hasProviderKey ? { api_key } : {})
      };
    });

    const payload: Partial<MultiAgentConfig> = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      unifiedReasoningEffort: unifiedReasoningEffort,
      agentConfigs: processed,
      providerApiKeys: apiKeys,
    };

    if (unifiedApiKeyChanged) {
      payload.unifiedApiKey = unifiedApiKey || null;
    }

    onSave(payload);
  };

  const handleReset = () => {
    setConfigMode("unified");
    setSelectedProvider("anthropic");
    setSelectedModel("claude-sonnet-4-20250514");
    setApiKeys({});
    setUnifiedApiKey("");
    setUnifiedApiKeyChanged(true);

    const reset: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach((agent) => {
      reset[agent] = {
        agentName: agent,
        useDefault: true,
        provider: "anthropic",
        model: AGENT_METADATA[agent as AgentName].recommendedModel,
      };
    });
    setAgentConfigs(reset);
    setResetModalOpen(false);
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUnifiedApiKeyChange = (v: string) => {
    setUnifiedApiKey(v);
    setUnifiedApiKeyChanged(true);
  };

  const handleUnifiedProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    // pick a sensible default model (use Kooder's allowlist for unified picker)
    const def = getDefaultModelForAgentProvider("Kooder", provider as ProviderId) || "";
    setSelectedModel(def || selectedModel);
  };

  const missingApiKeys = getMissingApiKeys();
  const requiredProviders = Array.from(getRequiredProviders());

  // Provider list for Unified mode (dynamic from catalog)
  const unifiedProviderIds = ALL_PROVIDER_IDS.filter((p) => p !== "custom");

  return (
    <div className="space-y-6">
      {/* Missing keys alert */}
      {missingApiKeys.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-yellow-500 text-xl">⚠️</span>
            <div>
              <h3 className="text-yellow-400 font-semibold mb-1">API Keys Required</h3>
              <p className="text-yellow-300/80 text-sm">
                Providers need keys:{" "}
                {missingApiKeys.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(", ")}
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

        {/* Mode selector */}
        <div className="flex gap-2 p-1 bg-neutral-800 rounded-lg mb-6">
          <button
            onClick={() => setConfigMode("unified")}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === "unified" ? "bg-white text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            🎯 Unified Configuration
          </button>
          <button
            onClick={() => setConfigMode("individual")}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === "individual" ? "bg-white text-black" : "text-gray-400 hover:text-white"
            }`}
          >
            🔧 Individual Configuration
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-neutral-900 rounded-lg mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{AVAILABLE_AGENTS.length}</div>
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

        {/* Content */}
        {configMode === "unified" ? (
          <div>
            {/* Info */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">All agents will use the same model. Simple setup.</p>
            </div>

            {/* Unified settings */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-6">Global Model Settings</h3>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">LLM Provider</label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => handleUnifiedProviderChange(e.target.value)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  >
                    {unifiedProviderIds.map((pid) => (
                      <option key={pid} value={pid}>
                        {PROVIDER_LABELS[pid]}
                      </option>
                    ))}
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
                      {getModelsForAgentProvider("Kooder", selectedProvider as ProviderId).map((model) => (
                        <div key={model.id}>
                          <button
                            onClick={() => {
                              setSelectedModel(model.id);
                              setShowModelDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-left rounded hover:bg-neutral-700 flex justify-between items-center text-white ${
                              selectedModel === model.id ? "bg-primary/20" : ""
                            }`}
                          >
                            <span>{model.name}</span>
                            {model.recommended && (
                              <span className="text-xs px-2 py-0.5 bg-success/20 text-success rounded">
                                Recommended
                              </span>
                            )}
                          </button>
                          {model.info && <p className="text-xs text-gray-500 px-3 pb-2">{model.info}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Reasoning Level</label>
                  <select
                    value={unifiedReasoningEffort}
                    onChange={(e) => setUnifiedReasoningEffort(e.target.value)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  >
                    {REASONING_LEVELS.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  API Key for {selectedProvider ? selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1) : "Provider"}
                  {missingApiKeys.includes(selectedProvider) && <span className="text-yellow-400 ml-2">⚠️ Required</span>}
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
                    onClick={() => toggleApiKeyVisibility("unified")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                  >
                    {showApiKeys.unified ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {(unifiedApiKey || initialConfig?.unifiedApiKey) && <p className="text-xs text-success mt-2">✓ API key is configured</p>}
              </div>
            </div>

            {/* Agent overview */}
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
                            {meta.isMain && <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-success/20 text-success rounded border border-success/30">Active</span>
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
          // Individual configuration
          <div>
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                Configure a specific model for each agent. The provider/model dropdowns are filtered to that agent’s allowlist.
              </p>
            </div>

            {/* Required API Keys (only providers used) */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4 text-white">
                🔑 Required API Keys <span className="text-sm font-normal text-gray-400 ml-2">(Only showing providers in use)</span>
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {requiredProviders.map((provider) => (
                  <div key={provider}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-gray-300">
                        {provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API Key
                      </label>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          (() => {
                            const hasProviderKey = apiKeys[provider] || initialConfig?.providerApiKeys?.[provider];
                            const hasUnifiedKey = provider === (initialConfig?.unifiedProvider || selectedProvider) ? initialConfig?.unifiedApiKey : null;
                            return (hasProviderKey || hasUnifiedKey) ? "bg-success/20 text-success" : "bg-red-500/20 text-red-400";
                          })()
                        }`}
                      >
                        {(() => {
                          const hasProviderKey = apiKeys[provider] || initialConfig?.providerApiKeys?.[provider];
                          const hasUnifiedKey = provider === (initialConfig?.unifiedProvider || selectedProvider) ? initialConfig?.unifiedApiKey : null;
                          return (hasProviderKey || hasUnifiedKey) ? "Configured" : "Required";
                        })()}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKeys[provider] ? "text" : "password"}
                        value={apiKeys[provider] || ""}
                        onChange={(e) => setApiKeys((prev) => ({ ...prev, [provider]: e.target.value }))}
                        placeholder={`Enter ${provider || "provider"} API key`}
                        className={`w-full px-3 py-2 pr-10 bg-base-primary border ${
                          missingApiKeys.includes(provider) ? "border-yellow-600" : "border-tertiary"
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

            {/* Agent cards */}
            <h3 className="text-lg font-semibold mb-4 text-white">Individual Agent Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agentName) => {
                const agent = agentName as AgentName;
                const meta = AGENT_METADATA[agent];
                const agentConfig = agentConfigs[agent] || {};
                const provider = agentConfig.useDefault ? selectedProvider : (agentConfig.provider || "anthropic");
                const provId = (provider.toLowerCase() as ProviderId);

                const providerOptions = getProvidersForAgent(agent);
                const modelOptions = getModelsForAgentProvider(agent, provId);

                const hasApiKey = (() => {
                  if (agentConfig.useDefault) {
                    // Using default/unified configuration
                    return apiKeys[selectedProvider] || initialConfig?.providerApiKeys?.[selectedProvider] || initialConfig?.unifiedApiKey;
                  } else {
                    // Individual agent configuration
                    const hasProviderKey = apiKeys[provId] || initialConfig?.providerApiKeys?.[provId];
                    const hasUnifiedKey = provId === (initialConfig?.unifiedProvider || selectedProvider) ? initialConfig?.unifiedApiKey : null;
                    return hasProviderKey || hasUnifiedKey;
                  }
                })();

                return (
                  <div key={agent} className={`bg-neutral-900 border ${!hasApiKey ? "border-yellow-600/50" : "border-tertiary"} rounded-lg p-4`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      {!hasApiKey && <span className="text-xs text-yellow-400">⚠️</span>}
                    </div>

                    <button onClick={() => handleToggleAgentDefault(agent)} className="flex items-center gap-2 mb-4">
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${agentConfig.useDefault ? "bg-primary" : "bg-neutral-700"}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${agentConfig.useDefault ? "translate-x-5" : "translate-x-0.5"}`} />
                      </div>
                      <span className="text-sm text-gray-300">Use default model</span>
                    </button>

                    <div className={agentConfig.useDefault ? "opacity-50 pointer-events-none" : ""}>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Provider</label>
                          <select
                            value={provider}
                            onChange={(e) => handleAgentConfigChange(agent, "provider", e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {providerOptions.map((pid) => (
                              <option key={pid} value={pid}>
                                {PROVIDER_LABELS[pid]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Model</label>
                          <select
                            value={agentConfig.model || meta.recommendedModel}
                            onChange={(e) => handleAgentConfigChange(agent, "model", e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {modelOptions.length > 0 ? (
                              modelOptions.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))
                            ) : (
                              <option value={agentConfig.model || meta.recommendedModel}>
                                {agentConfig.model || meta.recommendedModel}
                              </option>
                            )}
                          </select>
                          <p className="text-xs text-success mt-1">Recommended: {meta.recommendedModel}</p>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Reasoning Level</label>
                          <select
                            value={agentConfig.reasoningEffort || "high"}
                            onChange={(e) => handleAgentConfigChange(agent, "reasoningEffort", e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {REASONING_LEVELS.map((level) => (
                              <option key={level.id} value={level.id}>
                                {level.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <p className={`text-xs ${hasApiKey ? "text-success" : "text-yellow-400"}`}>
                          {hasApiKey
                            ? `✓ Using ${provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API key`
                            : `⚠️ ${provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API key required`}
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

      {/* Action bar */}
      <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${missingApiKeys.length > 0 ? "bg-yellow-500 animate-pulse" : "bg-success"}`} />
            <span className="text-sm text-tertiary-alt">
              {missingApiKeys.length > 0
                ? `⚠️ Missing API keys for: ${missingApiKeys
                    .filter((p) => p)
                    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                    .join(", ")}`
                : "✅ Configuration is ready"}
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
            <BrandButton type="button" variant="primary" onClick={handleSave} isDisabled={isSaving}>
              {isSaving ? "Saving..." : "Save Configuration"}
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Reset modal */}
      {resetModalOpen && (
        <ModalBackdrop onClose={() => setResetModalOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"
          >
            <p className="text-lg font-semibold">Reset Configuration?</p>
            <p className="text-sm text-tertiary-alt">Are you sure you want to reset all agent configurations to their default values?</p>
            <div className="w-full flex gap-3 mt-4">
              <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetModalOpen(false)}>
                Cancel
              </BrandButton>
              <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>
                Reset
              </BrandButton>
            </div>
          </div>
        </ModalBackdrop>
      )}
    </div>
  );
};
