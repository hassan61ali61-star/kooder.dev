// frontend/src/components/features/metrics/EnhancedMetricsModal.tsx
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '#/store';

interface EnhancedMetricsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Agent color mapping
const agentColors: Record<string, { bg: string; border: string; text: string }> = {
  'KooderAgent': { bg: 'bg-blue-500/10', border: 'border-blue-500', text: 'text-blue-400' },
  'ExecutorAgent': { bg: 'bg-green-500/10', border: 'border-green-500', text: 'text-green-400' },
  'Designer': { bg: 'bg-purple-500/10', border: 'border-purple-500', text: 'text-purple-400' },
  'General_Executor': { bg: 'bg-orange-500/10', border: 'border-orange-500', text: 'text-orange-400' },
};

export const EnhancedMetricsModal: React.FC<EnhancedMetricsModalProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'per-agent' | 'timeline'>('overview');
  
  // Get REAL metrics from Redux store
  const metrics = useSelector((state: RootState) => state.metrics);
  
  if (!isOpen) return null;

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  const calculatePercentage = (value: number, total: number): string => {
    if (!total || total === 0) return '0';
    return ((value / total) * 100).toFixed(1);
  };

  // Check if we have any agent data
  const hasAgentData = metrics.agents && Object.keys(metrics.agents).length > 0;
  
  // Fallback to legacy display if no agent data
  if (!hasAgentData) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-[#1a1a1a] border border-[#333] rounded-lg w-[90%] max-w-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">Metrics Information</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
          
          {/* Legacy single-agent display */}
          {(metrics.cost !== null || metrics.usage !== null) ? (
            <div className="space-y-4">
              {metrics.cost !== null && (
                <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                  <span className="text-lg font-semibold">Total Cost (USD):</span>
                  <span className="font-semibold">${metrics.cost.toFixed(4)}</span>
                </div>
              )}
              
              {metrics.usage !== null && (
                <>
                  <div className="flex justify-between items-center pb-2">
                    <span>Total Input Tokens:</span>
                    <span className="font-semibold">
                      {metrics.usage.prompt_tokens.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                    <span className="text-neutral-400">Cache Hit:</span>
                    <span className="text-right">
                      {metrics.usage.cache_read_tokens.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                    <span className="text-neutral-400">Cache Write:</span>
                    <span className="text-right">
                      {metrics.usage.cache_write_tokens.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                    <span>Total Output Tokens:</span>
                    <span className="font-semibold">
                      {metrics.usage.completion_tokens.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-semibold">Total Tokens:</span>
                    <span className="font-bold">
                      {(
                        metrics.usage.prompt_tokens +
                        metrics.usage.completion_tokens
                      ).toLocaleString()}
                    </span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="rounded-md p-4 text-center">
              <p className="text-neutral-400">No metrics data available</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Multi-agent display
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#1a1a1a] border border-[#333] rounded-lg w-[90%] max-w-4xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="border-b border-[#333] p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">Multi-Agent Metrics</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
        
        {/* Tabs */}
        <div className="border-b border-[#333] flex">
          {(['overview', 'per-agent', 'timeline'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab 
                  ? 'text-[#00e7c1] border-b-2 border-[#00e7c1]' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
            </button>
          ))}
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Total Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#222] rounded-lg p-4">
                  <div className="text-gray-400 text-xs uppercase mb-1">Total Cost</div>
                  <div className="text-2xl font-bold text-white">
                    ${metrics.total_cost?.toFixed(4) || '0.0000'}
                  </div>
                </div>
                <div className="bg-[#222] rounded-lg p-4">
                  <div className="text-gray-400 text-xs uppercase mb-1">Active Agents</div>
                  <div className="text-2xl font-bold text-white">
                    {Object.keys(metrics.agents).length}
                  </div>
                </div>
                <div className="bg-[#222] rounded-lg p-4">
                  <div className="text-gray-400 text-xs uppercase mb-1">Total Tokens</div>
                  <div className="text-2xl font-bold text-white">
                    {metrics.total_usage ? 
                      formatNumber(metrics.total_usage.prompt_tokens + metrics.total_usage.completion_tokens) : 
                      '0'
                    }
                  </div>
                </div>
                <div className="bg-[#222] rounded-lg p-4">
                  <div className="text-gray-400 text-xs uppercase mb-1">API Calls</div>
                  <div className="text-2xl font-bold text-white">
                    {Object.values(metrics.agents).reduce((sum, a) => sum + a.call_count, 0)}
                  </div>
                </div>
              </div>
              
              {/* Cost Distribution */}
              <div className="bg-[#222] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">Cost Distribution by Agent</h3>
                <div className="space-y-3">
                  {Object.values(metrics.agents).map((agent) => {
                    const percentage = calculatePercentage(agent.cost, metrics.total_cost);
                    const colors = agentColors[agent.agent_name] || agentColors['KooderAgent'];
                    
                    return (
                      <div key={agent.agent_name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className={`font-medium ${colors.text}`}>
                            {agent.agent_name}
                          </span>
                          <span className="text-gray-400">
                            ${agent.cost.toFixed(4)} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-[#333] rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${colors.bg} ${colors.border} border`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'per-agent' && (
            <div className="space-y-4">
              {Object.values(metrics.agents).map((agent) => {
                const colors = agentColors[agent.agent_name] || agentColors['KooderAgent'];
                
                return (
                  <div 
                    key={agent.agent_name} 
                    className={`${colors.bg} ${colors.border} border rounded-lg p-4`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className={`text-lg font-semibold ${colors.text}`}>
                          {agent.agent_name}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          Model: {agent.model_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-white">
                          ${agent.cost.toFixed(4)}
                        </div>
                        <div className="text-xs text-gray-400">
                          {agent.call_count} calls
                        </div>
                      </div>
                    </div>
                    
                    {agent.usage && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-3 border-t border-[#333]">
                        <div>
                          <div className="text-xs text-gray-400">Input</div>
                          <div className="text-sm font-medium text-white">
                            {formatNumber(agent.usage.prompt_tokens)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">Output</div>
                          <div className="text-sm font-medium text-white">
                            {formatNumber(agent.usage.completion_tokens)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">Cache Hit</div>
                          <div className="text-sm font-medium text-white">
                            {formatNumber(agent.usage.cache_read_tokens)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">Cache Write</div>
                          <div className="text-sm font-medium text-white">
                            {formatNumber(agent.usage.cache_write_tokens)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <div className="bg-[#222] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">Agent Activity Timeline</h3>
                <div className="space-y-2">
                  {Object.values(metrics.agents)
                    .sort((a, b) => new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime())
                    .map((agent) => {
                      const colors = agentColors[agent.agent_name] || agentColors['KooderAgent'];
                      const isActive = agent.agent_name === metrics.active_agent;
                      
                      return (
                        <div 
                          key={agent.agent_name} 
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            isActive ? colors.bg : 'bg-[#1a1a1a]'
                          } ${colors.border} border`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${
                              isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
                            }`} />
                            <div>
                              <span className={`font-medium ${colors.text}`}>
                                {agent.agent_name}
                              </span>
                              {isActive && (
                                <span className="ml-2 text-xs text-green-400">Active</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-400">
                              {new Date(agent.last_updated).toLocaleTimeString()}
                            </div>
                            <div className="text-xs text-gray-500">
                              {agent.call_count} calls
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};