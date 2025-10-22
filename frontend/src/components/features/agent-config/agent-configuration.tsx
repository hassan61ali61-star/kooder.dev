// Path: frontend/src/components/features/agent-config/agent-configuration.tsx
// Redesigned with two-tab approach matching theme system

import React, { useState } from "react";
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
  UNIFIED_MODE_PROVIDER_IDS,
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

const InfoIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"/>
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

// Custom Dropdown Component with right-aligned badges
interface DropdownOption {
  id: string;
  name: string;
  recommended?: boolean;
}

interface CustomDropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  size?: "default" | "small";
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  value,
  options,
  onChange,
  disabled = false,
  className = "",
  size = "default",
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.id === value);
  const paddingClass = size === "small" ? "px-2 py-1.5" : "px-3 py-2.5";
  const textSizeClass = size === "small" ? "text-sm" : "text-base";

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full ${paddingClass} bg-gray-800 border border-border rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-white transition-colors flex items-center justify-between ${textSizeClass} ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
        style={{ backgroundColor: "#1a1c1e", color: "white" }}
      >
        <span className="truncate">{selectedOption?.name || value}</span>
        <ChevronDownIcon className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div
          className="absolute z-50 w-full mt-1 bg-gray-800 border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto"
          style={{ backgroundColor: "#1a1c1e" }}
        >
          {options.map((option) => {
            const isSelected = option.id === value;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={`w-full ${paddingClass} text-left transition-colors flex items-center justify-between ${textSizeClass}`}
                style={{ 
                  color: "white",
                  backgroundColor: isSelected ? "#374151" : "transparent"
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = "#374151";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                }}
              >
                <span className="truncate">{option.name}</span>
                {option.recommended && (
                  <span className="ml-2 text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded flex-shrink-0">
                    Recommended
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface AgentConfigurationProps {
  config?: MultiAgentConfig;
  onSave: (config: Partial<MultiAgentConfig>) => void;
  isSaving: boolean;
}

type TabMode = "unified" | "individual";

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
  // Tab state
  const [activeTab, setActiveTab] = useState<TabMode>("unified");
  
  // Unified mode state
  const [selectedProvider, setSelectedProvider] = useState<string>(
    initialConfig?.unifiedProvider || "anthropic",
  );
  const [selectedModel, setSelectedModel] = useState<string>(
    initialConfig?.unifiedModel || "claude-sonnet-4-20250514",
  );
  const [unifiedReasoningEffort, setUnifiedReasoningEffort] = useState<string>(
    initialConfig?.unifiedReasoningEffort || "high",
  );

  // Agent configurations
  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>(
    () => initializeAgentConfigs(initialConfig)
  );
  
  // API Keys
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(
    () => normalizeProviderApiKeys(initialConfig?.providerApiKeys)
  );

  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Helper functions
  const getDefaultModelForProvider = (agent: AgentName, provider: string): string => {
    const prov = (provider || "anthropic").toLowerCase() as ProviderId;
    return getDefaultModelForAgentProvider(agent, prov) || "claude-sonnet-4-20250514";
  };

  const getRequiredProviders = (): Set<string> => {
    const required = new Set<string>();
    required.add((selectedProvider || "").toLowerCase());
    
    Object.values(agentConfigs).forEach((cfg: any) => {
      if (!cfg.useDefault && cfg.provider) {
        required.add(String(cfg.provider).toLowerCase());
      }
    });
    return required;
  };

  const getMissingApiKeys = (): string[] => {
    const required = getRequiredProviders();
    const missing: string[] = [];
    required.forEach((provider) => {
      const p = (provider || "").toLowerCase();
      const hasKey = apiKeys[p] || initialConfig?.providerApiKeys?.[p] || "";
      if (!hasKey) missing.push(p);
    });
    return missing;
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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

  const handleUnifiedProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    const def = getDefaultModelForAgentProvider("Kooder", provider as ProviderId) || "";
    setSelectedModel(def || selectedModel);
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

      const { api_key, ...processedConfig } = cfg;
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
      configurationMode: "unified", // Keep for compatibility
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      unifiedReasoningEffort: unifiedReasoningEffort,
      agentConfigs: processed,
      providerApiKeys: apiKeys,
    };

    onSave(payload);
  };

  const handleReset = () => {
    setSelectedProvider("anthropic");
    setSelectedModel("claude-sonnet-4-20250514");
    setUnifiedReasoningEffort("high");
    setApiKeys({});

    const reset: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach((agent) => {
      reset[agent] = {
        agentName: agent,
        useDefault: true,
        provider: "anthropic",
        model: AGENT_METADATA[agent as AgentName].recommendedModel,
        reasoningEffort: "high",
      };
    });
    setAgentConfigs(reset);
    setResetModalOpen(false);
  };

  const missingApiKeys = getMissingApiKeys();
  const stats = React.useMemo(() => {
    const configData: MultiAgentConfig = {
      configurationMode: "unified",
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      unifiedBaseUrl: null,
      unifiedReasoningEffort: unifiedReasoningEffort,
      agentConfigs: agentConfigs,
      providerApiKeys: apiKeys,
    };
    return calculateModelStats(configData);
  }, [selectedProvider, selectedModel, unifiedReasoningEffort, agentConfigs, apiKeys]);

  // Count agents needing setup
  const agentsNeedingSetup = AVAILABLE_AGENTS.filter((agent) => {
    const cfg = agentConfigs[agent];
    return !cfg || (!cfg.model && !cfg.useDefault);
  }).length;

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex items-center gap-1 border-b border-border">
        <button
          onClick={() => setActiveTab("unified")}
          className={`px-6 py-3 text-sm font-medium transition-all relative ${
            activeTab === "unified"
              ? "text-foreground"
              : "text-gray-500 hover:text-gray-400"
          }`}
        >
          Unified Configuration
          {activeTab === "unified" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("individual")}
          className={`px-6 py-3 text-sm font-medium transition-all relative ${
            activeTab === "individual"
              ? "text-foreground"
              : "text-gray-500 hover:text-gray-400"
          }`}
        >
          Individual Agents
          {activeTab === "individual" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "unified" ? (
        <UnifiedConfigTab
          selectedProvider={selectedProvider}
          selectedModel={selectedModel}
          unifiedReasoningEffort={unifiedReasoningEffort}
          apiKeys={apiKeys}
          showApiKeys={showApiKeys}
          agentConfigs={agentConfigs}
          onProviderChange={handleUnifiedProviderChange}
          onModelChange={setSelectedModel}
          onReasoningChange={setUnifiedReasoningEffort}
          onApiKeyChange={(provider, value) => setApiKeys(prev => ({ ...prev, [provider]: value }))}
          onToggleApiKeyVisibility={toggleApiKeyVisibility}
          missingApiKeys={missingApiKeys}
          initialConfig={initialConfig}
        />
      ) : (
        <IndividualAgentsTab
          agentConfigs={agentConfigs}
          apiKeys={apiKeys}
          showApiKeys={showApiKeys}
          selectedProvider={selectedProvider}
          onToggleDefault={handleToggleAgentDefault}
          onConfigChange={handleAgentConfigChange}
          onToggleApiKeyVisibility={toggleApiKeyVisibility}
          onApiKeyChange={(provider, value) => 
            setApiKeys((prev) => ({ ...prev, [provider]: value }))
          }
          initialConfig={initialConfig}
        />
      )}

      {/* Action Bar */}
      <div className="sticky bottom-0 bg-background-subtle border border-border rounded-lg p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${missingApiKeys.length > 0 ? "bg-yellow-500 animate-pulse" : "bg-green-500"}`} />
            <span className="text-sm text-gray-400">
              {missingApiKeys.length > 0
                ? `Missing API keys for: ${missingApiKeys
                    .filter((p) => p)
                    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                    .join(", ")}`
                : "Configuration is ready"}
            </span>
          </div>
          <div className="flex gap-3">
            <BrandButton
              type="button"
              variant="secondary"
              onClick={() => setResetModalOpen(true)}
              className="border-gray-700 hover:border-red-600 hover:text-red-500"
            >
              Reset
            </BrandButton>
            <BrandButton type="button" variant="primary" onClick={handleSave} isDisabled={isSaving}>
              {isSaving ? "Saving..." : "Save All Changes"}
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Reset Modal */}
      {resetModalOpen && (
        <ModalBackdrop onClose={() => setResetModalOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-background-subtle p-6 rounded-xl flex flex-col gap-4 border border-border max-w-sm"
          >
            <p className="text-lg font-semibold text-foreground">Reset Configuration?</p>
            <p className="text-sm text-gray-400">Are you sure you want to reset all agent configurations to their default values?</p>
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

// Unified Config Tab Component
interface UnifiedConfigTabProps {
  selectedProvider: string;
  selectedModel: string;
  unifiedReasoningEffort: string;
  apiKeys: Record<string, string>;
  showApiKeys: Record<string, boolean>;
  agentConfigs: Record<string, any>;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  onReasoningChange: (effort: string) => void;
  onApiKeyChange: (provider: string, value: string) => void;
  onToggleApiKeyVisibility: (provider: string) => void;
  missingApiKeys: string[];
  initialConfig?: MultiAgentConfig;
}

const UnifiedConfigTab: React.FC<UnifiedConfigTabProps> = ({
  selectedProvider,
  selectedModel,
  unifiedReasoningEffort,
  apiKeys,
  showApiKeys,
  agentConfigs,
  onProviderChange,
  onModelChange,
  onReasoningChange,
  onApiKeyChange,
  onToggleApiKeyVisibility,
  missingApiKeys,
  initialConfig,
}) => {
  // Calculate affected agents
  const affectedAgents = AVAILABLE_AGENTS.map((agent) => {
    const cfg = agentConfigs[agent];
    const isUsingDefault = !cfg || cfg.useDefault;
    const isDisabled = cfg && cfg.disabled;
    const isUnconfigured = !cfg || !cfg.model;
    
    return {
      name: agent,
      meta: AGENT_METADATA[agent as AgentName],
      status: isDisabled ? "disabled" : isUnconfigured ? "new" : isUsingDefault ? "active" : "custom",
    };
  });

  const activeCount = affectedAgents.filter(a => a.status === "active" || a.status === "new").length;
  const skippedCount = affectedAgents.filter(a => a.status === "disabled" || a.status === "custom").length;

  return (
    <div className="space-y-6">
      {/* Split Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[60%,40%] gap-6">
        {/* Left: Default Configuration */}
        <div className="bg-background-subtle border border-border rounded-lg p-6 space-y-5">
          <h3 className="text-lg font-semibold text-foreground mb-4">Default Configuration</h3>

          {/* Provider */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Provider</label>
            <select
              value={selectedProvider}
              onChange={(e) => onProviderChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-800 border border-border rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-white transition-colors"
              style={{ backgroundColor: "#1a1c1e", color: "white" }}
            >
              {UNIFIED_MODE_PROVIDER_IDS.map((pid) => (
                <option key={pid} value={pid} className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>
                  {PROVIDER_LABELS[pid]}
                </option>
              ))}
            </select>
          </div>

          {/* Model */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Model</label>
            <CustomDropdown
              value={selectedModel}
              onChange={onModelChange}
              options={getModelsForAgentProvider("Kooder", selectedProvider as ProviderId)}
            />
          </div>

          {/* Reasoning Level */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Reasoning Level</label>
            <select
              value={unifiedReasoningEffort}
              onChange={(e) => onReasoningChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-800 border border-border rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-white transition-colors"
              style={{ backgroundColor: "#1a1c1e", color: "white" }}
            >
              {REASONING_LEVELS.map((level) => (
                <option key={level.id} value={level.id} className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
              API Key
              {missingApiKeys.includes(selectedProvider) && (
                <span className="text-yellow-500 ml-2">⚠️ Required</span>
              )}
            </label>
            <div className="relative">
              <input
                type={showApiKeys[selectedProvider] ? "text" : "password"}
                value={apiKeys[selectedProvider] || ""}
                onChange={(e) => onApiKeyChange(selectedProvider, e.target.value)}
                placeholder="Enter your API key"
                className="w-full px-3 py-2.5 pr-10 bg-gray-800 border border-border rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-white"
                style={{ backgroundColor: "#1a1c1e", color: "white" }}
              />
              <button
                type="button"
                onClick={() => onToggleApiKeyVisibility(selectedProvider)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
              >
                {showApiKeys[selectedProvider] ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
              </button>
            </div>
            {(apiKeys[selectedProvider] || initialConfig?.providerApiKeys?.[selectedProvider]) && 
              <p className="text-xs text-green-500 mt-2">Encrypted and stored securely</p>}
          </div>
        </div>

        {/* Right: Affected Agents */}
        <div className="bg-background-subtle border border-border rounded-lg p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-foreground mb-1">Affected Agents</h3>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-blue-400 font-medium">{activeCount} will be updated</span>
              {skippedCount > 0 && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-gray-500">{skippedCount} skipped</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1.5 max-h-[500px] overflow-y-auto">
            {affectedAgents.slice(0, 6).map((agent) => {
              const bgColor = agent.status === "new" ? "rgba(59, 130, 246, 0.1)" : "hsl(240 3% 8%)";
              const borderColor = agent.status === "new" ? "rgba(59, 130, 246, 0.3)" : "hsl(240, 3.7%, 15.9%)";
              
              return (
              <div
                key={agent.name}
                className="flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors"
                style={{ 
                  backgroundColor: bgColor,
                  borderColor: borderColor,
                  opacity: agent.status === "disabled" ? 0.5 : 1
                }}
              >
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 font-bold text-sm`}
                  style={{
                    background: agent.meta.colorGradient.replace("from-", "").replace("to-", "").split(" ")[0],
                    opacity: 0.2,
                  }}
                >
                  <span className="text-foreground" style={{ opacity: 5 }}>
                    {agent.meta.iconLetter}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{agent.name}</div>
                  <div
                    className={`text-[11px] truncate ${
                      agent.status === "new" ? "text-blue-500" : "text-gray-500"
                    }`}
                  >
                    {agent.status === "new" ? "Will be configured" : agent.meta.role}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  {agent.status === "active" && <CheckIcon className="w-4 h-4 text-blue-400" />}
                  {agent.status === "new" && (
                    <span className="text-[10px] px-2 py-0.5 bg-blue-500/20 text-blue-500 rounded font-medium">
                      NEW
                    </span>
                  )}
                  {agent.status === "disabled" && (
                    <span className="text-gray-500">−</span>
                  )}
                </div>
              </div>
              );
            })}
          </div>

          {affectedAgents.length > 6 && (
            <div className="mt-4 pt-3 border-t border-border text-xs text-gray-500 text-center">
              6 of {affectedAgents.length} agents shown
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Individual Agents Tab Component
interface IndividualAgentsTabProps {
  agentConfigs: Record<string, any>;
  apiKeys: Record<string, string>;
  showApiKeys: Record<string, boolean>;
  selectedProvider: string;
  onToggleDefault: (agent: string) => void;
  onConfigChange: (agent: AgentName, field: string, value: any) => void;
  onToggleApiKeyVisibility: (provider: string) => void;
  onApiKeyChange: (provider: string, value: string) => void;
  initialConfig?: MultiAgentConfig;
}

const IndividualAgentsTab: React.FC<IndividualAgentsTabProps> = ({
  agentConfigs,
  apiKeys,
  showApiKeys,
  selectedProvider,
  onToggleDefault,
  onConfigChange,
  onToggleApiKeyVisibility,
  onApiKeyChange,
  initialConfig,
}) => {
  // Calculate required providers based on agent configurations
  const getRequiredProvidersForIndividual = (): Set<string> => {
    const required = new Set<string>();
    Object.values(agentConfigs).forEach((cfg: any) => {
      if (cfg.useDefault) {
        required.add((selectedProvider || "").toLowerCase());
      } else if (cfg.provider) {
        required.add(String(cfg.provider).toLowerCase());
      }
    });
    return required;
  };

  const requiredProviders = Array.from(getRequiredProvidersForIndividual());

  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="flex gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <span className="text-blue-500">ℹ️</span>
        <p className="text-sm text-blue-400">
          Configure a specific model for each agent. The provider/model dropdowns are filtered to that agent's allowlist.
        </p>
      </div>

      {/* Required API Keys Section */}
      <div className="bg-background-subtle border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-foreground">
          🔑 Required API Keys <span className="text-sm font-normal text-gray-500 ml-2">(Only showing providers in use)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requiredProviders.map((provider) => {
            const p = (provider || "").toLowerCase();
            const hasProviderKey = apiKeys[p] || initialConfig?.providerApiKeys?.[p];
            
            return (
              <div key={provider}>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm text-gray-300">
                    {provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Provider"} API Key
                  </label>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      hasProviderKey ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {hasProviderKey ? "Configured" : "Required"}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showApiKeys[provider] ? "text" : "password"}
                    value={apiKeys[p] || ""}
                    onChange={(e) => onApiKeyChange(p, e.target.value)}
                    placeholder={`Enter ${provider || "provider"} API key`}
                    className={`w-full px-3 py-2 pr-10 bg-gray-800 border ${
                      !hasProviderKey ? "border-yellow-600" : "border-border"
                    } rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-sm text-white`}
                    style={{ backgroundColor: "#1a1c1e", color: "white" }}
                  />
                  <button
                    type="button"
                    onClick={() => onToggleApiKeyVisibility(provider)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                  >
                    {showApiKeys[provider] ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agent Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {AVAILABLE_AGENTS.map((agentName) => {
          const agent = agentName as AgentName;
          const meta = AGENT_METADATA[agent];
          const agentConfig = agentConfigs[agent] || {};
          const provider = agentConfig.useDefault ? selectedProvider : (agentConfig.provider || "anthropic");
          const provId = (provider.toLowerCase() as ProviderId);

          const providerOptions = getProvidersForAgent(agent);
          const modelOptions = getModelsForAgentProvider(agent, provId);

          const hasApiKey = agentConfig.useDefault
            ? apiKeys[selectedProvider] || initialConfig?.providerApiKeys?.[selectedProvider]
            : apiKeys[provId] || initialConfig?.providerApiKeys?.[provId];

          const isUnconfigured = !agentConfig.model && !agentConfig.useDefault;
          
          // Use neutral gray border for all cards (same as Default Configuration panel)
          const borderColor = isUnconfigured 
            ? "rgba(59, 130, 246, 0.3)" // blue-500/30 for unconfigured only
            : "hsl(240, 3.7%, 15.9%)"; // same border color as Default Configuration panel

          return (
            <div
              key={agent}
              className="bg-background-subtle rounded-lg p-5 transition-all duration-200 hover:transform hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] border"
              style={{ borderColor }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg bg-gradient-to-br ${meta.colorGradient}`}
                  >
                    {meta.iconLetter}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground flex items-center gap-2">
                      {agent}
                      {meta.isMain && (
                        <span className="text-[10px] px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded font-medium">
                          MAIN
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{meta.role}</div>
                  </div>
                </div>

                {/* Toggle Switch */}
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agentConfig.useDefault}
                    onChange={() => onToggleDefault(agent)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:bg-blue-500 relative transition-colors">
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${agentConfig.useDefault ? "translate-x-5" : "translate-x-0.5"}`} />
                  </div>
                </label>
              </div>

              {isUnconfigured && !agentConfig.useDefault ? (
                /* Unconfigured State */
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
                    <span className="text-3xl">{meta.iconLetter}</span>
                  </div>
                  <div className="text-sm font-medium text-blue-500 mb-1">Not Configured</div>
                  <div className="text-xs text-gray-500 mb-4">Click to set up</div>
                  <button
                    onClick={() => onToggleDefault(agent)}
                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm"
                  >
                    Configure Agent
                  </button>
                </div>
              ) : (
                /* Configured State */
                <div className={agentConfig.useDefault ? "opacity-50 pointer-events-none" : ""}>
                  <div className="space-y-3 mb-4">
                    {/* Provider */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Provider</label>
                      <select
                        value={provider}
                        onChange={(e) => onConfigChange(agent, "provider", e.target.value)}
                        disabled={agentConfig.useDefault}
                        className="w-full bg-gray-800 border border-border rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        style={{ backgroundColor: "#1a1c1e", color: "white" }}
                      >
                        {providerOptions.map((pid) => (
                          <option key={pid} value={pid} className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>
                            {PROVIDER_LABELS[pid]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Model */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Model</label>
                      <CustomDropdown
                        value={agentConfig.model || meta.recommendedModel}
                        onChange={(value) => onConfigChange(agent, "model", value)}
                        disabled={agentConfig.useDefault}
                        options={modelOptions.length > 0 ? modelOptions : [{ id: agentConfig.model || meta.recommendedModel, name: agentConfig.model || meta.recommendedModel }]}
                        size="small"
                      />
                    </div>

                    {/* Reasoning */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Reasoning</label>
                      <select
                        value={agentConfig.reasoningEffort || "high"}
                        onChange={(e) => onConfigChange(agent, "reasoningEffort", e.target.value)}
                        disabled={agentConfig.useDefault}
                        className="w-full bg-gray-800 border border-border rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        style={{ backgroundColor: "#1a1c1e", color: "white" }}
                      >
                        <option value="low" className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>Low</option>
                        <option value="medium" className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>Medium</option>
                        <option value="high" className="bg-gray-800 text-white" style={{ backgroundColor: "#1a1c1e", color: "white" }}>High</option>
                      </select>
                    </div>
                  </div>

                  {/* Advanced Settings Button */}
                  <button
                    disabled={agentConfig.useDefault}
                    className="w-full px-3 py-2 text-sm text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors font-medium"
                  >
                    Advanced Settings
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
