// frontend/src/state/preview-slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RunningApp {
  port: number;
  isRunning: boolean;
  startedAt: string;
  filePaths?: string[]; // Add file paths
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
      filePaths?: string[]; // Add file paths parameter
      clearExisting?: boolean; // Add option to clear existing apps
    }>) => {
      const { port, autoNavigate = true, filePaths, clearExisting = true } = action.payload;
      
      // IMPORTANT: Clear all existing apps when a new one starts (refresh behavior)
      if (clearExisting) {
        state.runningApps = {};
      }
      
      state.runningApps[port] = {
        port,
        isRunning: true,
        startedAt: new Date().toISOString(),
        filePaths, // Store file paths
      };
      
      // Always set the new app as active
      state.activePort = port;
      
      // Trigger auto-navigation if requested
      if (autoNavigate) {
        state.shouldAutoNavigate = true;
      }
      
      state.error = null;
      
      // Debug logging
      console.log('Preview Slice - App Started:', {
        port,
        filePaths,
        hasFiles: !!(filePaths && filePaths.length > 0),
        fileCount: filePaths?.length || 0,
      });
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