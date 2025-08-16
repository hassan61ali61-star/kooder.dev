// frontend/src/state/metrics-slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  cache_read_tokens: number;
  cache_write_tokens: number;
}

interface AgentMetrics {
  agent_name: string;
  model_name: string;
  cost: number;
  usage: TokenUsage | null;
  call_count: number;
  last_updated: string;
}

interface MetricsState {
  // Global totals
  total_cost: number;
  total_usage: TokenUsage | null;
  
  // Per-agent metrics
  agents: Record<string, AgentMetrics>;
  
  // Active agent (currently making calls)
  active_agent: string | null;
  
  // Backwards compatibility
  cost: number | null;
  usage: TokenUsage | null;
}

const initialState: MetricsState = {
  // Global totals
  total_cost: 0,
  total_usage: null,
  
  // Per-agent metrics
  agents: {},
  
  // Active agent
  active_agent: null,
  
  // Backwards compatibility
  cost: null,
  usage: null,
};

const metricsSlice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    // Backwards compatible action
    setMetrics: (state, action: PayloadAction<{
      cost: number | null;
      usage: TokenUsage | null;
      agent_name?: string;
      model_name?: string;
    }>) => {
      const { cost, usage, agent_name, model_name } = action.payload;
      
      console.log("🔍Debug agent_metrics: setMetrics called with:", {
        cost,
        hasUsage: !!usage,
        agent_name,
        model_name,
      });
      
      // Update backwards compatible fields
      state.cost = cost;
      state.usage = usage;
      
      // Update global totals
      if (cost !== null) {
        state.total_cost = cost;
      }
      if (usage !== null) {
        state.total_usage = usage;
      }
      
      // If agent info is provided, update per-agent metrics
      if (agent_name && cost !== null) {
        console.log(`🔍Debug agent_metrics: Updating metrics for agent: ${agent_name}`);
        
        if (!state.agents[agent_name]) {
          console.log(`🔍Debug agent_metrics: Creating new entry for agent: ${agent_name}`);
          state.agents[agent_name] = {
            agent_name,
            model_name: model_name || 'unknown',
            cost: 0,
            usage: null,
            call_count: 0,
            last_updated: new Date().toISOString(),
          };
        }
        
        const previousCost = state.agents[agent_name].cost;
        state.agents[agent_name].cost = cost;
        state.agents[agent_name].usage = usage;
        state.agents[agent_name].model_name = model_name || state.agents[agent_name].model_name;
        state.agents[agent_name].call_count += 1;
        state.agents[agent_name].last_updated = new Date().toISOString();
        state.active_agent = agent_name;
        
        console.log(`🔍Debug agent_metrics: Updated ${agent_name} - cost: ${previousCost} -> ${cost}, calls: ${state.agents[agent_name].call_count}`);
        console.log("🔍Debug agent_metrics: All agents:", Object.keys(state.agents));
      } else {
        console.log("🔍Debug agent_metrics: No agent_name or cost is null, skipping per-agent update");
      }
    },
    
    // New action for updating specific agent metrics
    updateAgentMetrics: (state, action: PayloadAction<{
      agent_name: string;
      model_name: string;
      cost: number;
      usage: TokenUsage;
    }>) => {
      const { agent_name, model_name, cost, usage } = action.payload;
      
      console.log(`🔍Debug agent_metrics: updateAgentMetrics called for ${agent_name}`, {
        model_name,
        cost,
        usage,
      });
      
      if (!state.agents[agent_name]) {
        console.log(`🔍Debug agent_metrics: Creating new agent entry for ${agent_name}`);
        state.agents[agent_name] = {
          agent_name,
          model_name,
          cost: 0,
          usage: null,
          call_count: 0,
          last_updated: new Date().toISOString(),
        };
      }
      
      const agent = state.agents[agent_name];
      const previousCost = agent.cost;
      agent.cost = cost;
      agent.usage = usage;
      agent.model_name = model_name;
      agent.call_count += 1;
      agent.last_updated = new Date().toISOString();
      
      console.log(`🔍Debug agent_metrics: ${agent_name} updated - cost: ${previousCost} -> ${cost}, total calls: ${agent.call_count}`);
      
      // Recalculate totals
      state.total_cost = Object.values(state.agents).reduce((sum, a) => sum + a.cost, 0);
      console.log(`🔍Debug agent_metrics: Total cost across all agents: ${state.total_cost}`);
      
      // Update total usage (sum of all agents)
      const totalUsage: TokenUsage = {
        prompt_tokens: 0,
        completion_tokens: 0,
        cache_read_tokens: 0,
        cache_write_tokens: 0,
      };
      
      Object.values(state.agents).forEach(agent => {
        if (agent.usage) {
          totalUsage.prompt_tokens += agent.usage.prompt_tokens;
          totalUsage.completion_tokens += agent.usage.completion_tokens;
          totalUsage.cache_read_tokens += agent.usage.cache_read_tokens;
          totalUsage.cache_write_tokens += agent.usage.cache_write_tokens;
        }
      });
      
      state.total_usage = totalUsage;
      state.active_agent = agent_name;
      
      // Update backwards compatible fields
      state.cost = state.total_cost;
      state.usage = state.total_usage;
      
      console.log("🔍Debug agent_metrics: Current agents in state:", {
        agents: Object.keys(state.agents),
        costs: Object.entries(state.agents).map(([name, agent]) => `${name}: $${agent.cost.toFixed(4)}`),
      });
    },
    
    // Clear all metrics
    clearMetrics: (state) => {
      console.log("🔍Debug agent_metrics: Clearing all metrics");
      state.total_cost = 0;
      state.total_usage = null;
      state.agents = {};
      state.active_agent = null;
      state.cost = null;
      state.usage = null;
    },
    
    // Set active agent
    setActiveAgent: (state, action: PayloadAction<string | null>) => {
      console.log(`🔍Debug agent_metrics: Setting active agent to: ${action.payload}`);
      state.active_agent = action.payload;
    },
  },
});

export const { setMetrics, updateAgentMetrics, clearMetrics, setActiveAgent } = metricsSlice.actions;
export default metricsSlice.reducer;