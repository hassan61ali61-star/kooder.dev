// frontend/src/state/preview-slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RunningApp {
  port: number;
  isRunning: boolean;
  startedAt: string;
  filePaths?: string[]; // NEW: Add file paths
}

interface PreviewState {
  runningApps: Record<number, RunningApp>; // port -> app info
  activePort: number | null;
  error: string | null;
  shouldAutoNavigate: boolean; // Flag to trigger auto-navigation
}

const initialState: PreviewState = {
  runningApps: {},
  activePort: null,
  error: null,
  shouldAutoNavigate: false,
};

const previewSlice = createSlice({
  name: 'preview',
  initialState,
  reducers: {
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    appStarted: (state, action: PayloadAction<{ 
      port: number; 
      autoNavigate?: boolean;
      filePaths?: string[]; // NEW: Add file paths parameter
    }>) => {
      const { port, autoNavigate = true, filePaths } = action.payload;
      state.runningApps[port] = {
        port,
        isRunning: true,
        startedAt: new Date().toISOString(),
        filePaths, // NEW: Store file paths
      };
      
      // Auto-select first app if none selected
      if (state.activePort === null) {
        state.activePort = port;
      }
      
      // Trigger auto-navigation if requested
      if (autoNavigate) {
        state.shouldAutoNavigate = true;
      }
      
      state.error = null;
    },
    
    appStopped: (state, action: PayloadAction<{ port: number }>) => {
      const { port } = action.payload;
      delete state.runningApps[port];
      
      // If we stopped the active app, select another or null
      if (state.activePort === port) {
        const remainingPorts = Object.keys(state.runningApps).map(Number);
        state.activePort = remainingPorts.length > 0 ? remainingPorts[0] : null;
      }
    },
    
    setActivePort: (state, action: PayloadAction<number | null>) => {
      // Only allow setting active port if the app is actually running
      const port = action.payload;
      if (port === null || state.runningApps[port]) {
        state.activePort = port;
      }
    },
    
    clearAutoNavigate: (state) => {
      state.shouldAutoNavigate = false;
    },
    
    clearAllApps: (state) => {
      state.runningApps = {};
      state.activePort = null;
      state.shouldAutoNavigate = false;
    },
  },
});

export const {
  setError,
  appStarted,
  appStopped,
  setActivePort,
  clearAutoNavigate,
  clearAllApps,
} = previewSlice.actions;

// Selectors
export const selectRunningApps = (state: { preview: PreviewState }) => 
  Object.values(state.preview.runningApps);

export const selectActiveApp = (state: { preview: PreviewState }) => 
  state.preview.activePort ? state.preview.runningApps[state.preview.activePort] : null;

export const selectActivePort = (state: { preview: PreviewState }) => 
  state.preview.activePort;

export const selectShouldAutoNavigate = (state: { preview: PreviewState }) => 
  state.preview.shouldAutoNavigate;

export default previewSlice.reducer;