// frontend/src/state/metrics-slice.ts
// Optional enhancement with better typing and potential for tracking individual model usages

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

interface MetricsState {
  cost: number | null;
  usage: TokenUsage | null;
  // Optional: Track individual model usages if needed
  detailedUsages?: Array<TokenUsage & { model?: string }>;
}

const initialState: MetricsState = {
  cost: null,
  usage: null,
  detailedUsages: undefined,
};

const metricsSlice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    setMetrics: (state, action: PayloadAction<Omit<MetricsState, 'detailedUsages'> & { detailedUsages?: MetricsState['detailedUsages'] }>) => {
      state.cost = action.payload.cost;
      state.usage = action.payload.usage;
      if (action.payload.detailedUsages) {
        state.detailedUsages = action.payload.detailedUsages;
      }
    },
    clearMetrics: (state) => {
      state.cost = null;
      state.usage = null;
      state.detailedUsages = undefined;
    },
  },
});

export const { setMetrics, clearMetrics } = metricsSlice.actions;
export default metricsSlice.reducer;