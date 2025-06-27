# Backend Implementation Task: Preview System for Kooder Workspace

## 🎯 **Objective**
Implement a backend system that tracks running web applications and provides this information to the frontend.

## 📋 **Requirements**

### **1. Agent Signal Input**
- Agents will use the existing `AppIsRunning` action to signal when they start/stop servers
- The action should accept at minimum:
  - `app_is_running`: boolean (true = started, false = stopped)
  - `port`: optional integer (the port number when starting)

### **2. API Endpoint**
Provide an endpoint that returns currently running applications:
- Path: `GET /api/conversations/{conversation_id}/running-apps`
- Response should include for each app:
  - Port number
  - Preview URL using format: `https://{port}.kooder.dev`

### **3. Real-time Updates**
When the list of running apps changes, broadcast an update through the EXISTING WebSocket connection (do not create new connections).

## 🏗️ **Constraints & Context**

### **Technical Constraints**
- Must use the existing WebSocket infrastructure (available via `Session.send()`)
- Must integrate with existing agent session architecture
- No external dependencies beyond Python standard library
- No background scanning or monitoring needed

### **Architecture Context**
- Each conversation has a `Session` which has an `AgentSession`
- AgentSession has `planner_event_stream` and `executor_event_stream`
- Both agent types can start servers, so monitor both streams
- The conversation object is available in API request handlers via `request.state.conversation`

### **Simplicity Requirements**
- Trust agent signals - no verification needed
- If agent says app is running, it's running
- If agent says app stopped, remove ALL apps (agent will re-signal any still running)
- No process detection, port scanning, or HTTP checks required

## ✅ **Success Criteria**
1. Frontend can get list of running apps via API
2. Frontend receives updates when apps start/stop
3. Preview URLs use the `https://{port}.kooder.dev` format
4. Zero new WebSocket connections created
5. Minimal code and complexity

## 📝 **Integration Points**
You'll need to:
1. Create the preview tracking service
2. Create the API route
3. Integrate with AgentSession to monitor events
4. Ensure the Session can broadcast preview updates
5. Make the preview tracker accessible to API handlers

## 💡 **Implementation Freedom**
You have full freedom to:
- Design the internal data structures
- Choose how to organize the code
- Decide on class/method names
- Implement error handling as you see fit
- Add logging where appropriate

The only requirement is that it meets the functional requirements with minimal complexity.


<frontend_files>

# frontend/src/state/preview-slice.ts:-
'''
// frontend/src/state/preview-slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PreviewInfo } from '#/api/open-hands.types';

interface PreviewState {
  previews: PreviewInfo[];
  activePreviewIndex: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: PreviewState = {
  previews: [],
  activePreviewIndex: null,
  loading: false,
  error: null,
};

const previewSlice = createSlice({
  name: 'preview',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPreviews: (state, action: PayloadAction<PreviewInfo[]>) => {
      state.previews = action.payload;
      // Auto-select first app if none selected and apps are available
      if (action.payload.length > 0 && state.activePreviewIndex === null) {
        state.activePreviewIndex = 0;
      } else if (action.payload.length === 0) {
        state.activePreviewIndex = null;
      }
    },
    setActivePreviewIndex: (state, action: PayloadAction<number | null>) => {
      state.activePreviewIndex = action.payload;
    },
    addPreview: (state, action: PayloadAction<PreviewInfo>) => {
      const existingIndex = state.previews.findIndex(
        (app) => app.port === action.payload.port
      );
      if (existingIndex === -1) {
        state.previews.push(action.payload);
        // Auto-select if it's the first app
        if (state.previews.length === 1) {
          state.activePreviewIndex = 0;
        }
      } else {
        // Update existing app
        state.previews[existingIndex] = action.payload;
      }
    },
    removePreview: (state, action: PayloadAction<number>) => {
      const portToRemove = action.payload;
      const indexToRemove = state.previews.findIndex(
        (app) => app.port === portToRemove
      );
      
      if (indexToRemove !== -1) {
        state.previews.splice(indexToRemove, 1);
        
        // Adjust active index if needed
        if (state.activePreviewIndex === indexToRemove) {
          // If we removed the active preview, select the first available or null
          state.activePreviewIndex = state.previews.length > 0 ? 0 : null;
        } else if (state.activePreviewIndex !== null && state.activePreviewIndex > indexToRemove) {
          // Shift active index down if we removed an app before the active one
          state.activePreviewIndex -= 1;
        }
      }
    },
    clearPreviews: (state) => {
      state.previews = [];
      state.activePreviewIndex = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setPreviews,
  setActivePreviewIndex,
  addPreview,
  removePreview,
  clearPreviews,
} = previewSlice.actions;

export default previewSlice.reducer;
'''
# frontend/src/components/features/preview/Preview.tsx:-
'''
// frontend/src/components/features/preview/Preview.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaArrowRight, FaRedo, FaExternalLinkAlt } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { PortDropdown } from './PortDropdown';
import { useWsClient } from '#/context/ws-client-provider';
import { useConversation } from '#/context/conversation-context';
import OpenHands from '#/api/open-hands';
import { PreviewInfo } from '#/api/open-hands.types';
import { RootState } from '#/store';
import {
  setPreviews,
  setActivePreviewIndex,
  setLoading,
  setError,
} from '#/state/preview-slice';

export function Preview() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasSelectedPreview = useRef(false);
  
  // Use Redux instead of context
  const dispatch = useDispatch();
  const { previews, activePreviewIndex, loading, error } = useSelector(
    (state: RootState) => state.preview
  );
  
  const { events, send } = useWsClient();
  const { conversationId } = useConversation();
  
  const [isPortDropdownOpen, setIsPortDropdownOpen] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const retryCountRef = useRef(0);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxRetries = 5;
  const retryDelay = 3000;

  // Helper to create a "kooder:3000" style URL for the input
  const getFriendlyUrl = (fullUrl: string) => {
    try {
      const url = new URL(fullUrl);
      return `kooder:${url.port}`;
    } catch {
      return 'kooder:';
    }
  };

  // Function to extract path and querystring from a full URL
  const getPathAndQuery = (fullUrl: string) => {
    try {
      const url = new URL(fullUrl);
      return `${url.pathname}${url.search}${url.hash}`;
    } catch (error) {
      return '/';
    }
  };

  // Fetch running apps from the API
  const fetchRunningApps = useCallback(async () => {
    if (!conversationId) {
      dispatch(setError('No conversation ID available'));
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));
    
    try {
      const apps = await OpenHands.getRunningApps(conversationId);
      dispatch(setPreviews(apps));
      retryCountRef.current = 0;
    } catch (err: any) {
      console.error('Failed to fetch running applications:', err);
      dispatch(setError(err.message || "Failed to load running applications."));
      
      if (retryCountRef.current < maxRetries) {
        retryCountRef.current++;
        retryTimeoutRef.current = setTimeout(fetchRunningApps, retryDelay);
      }
    } finally {
      dispatch(setLoading(false));
    }
  }, [conversationId, dispatch]);

  // Listen for WebSocket events related to running apps
  useEffect(() => {
    if (!events.length) return;
    
    const latestEvent = events[events.length - 1];
    if (latestEvent && typeof latestEvent === 'object') {
      // Handle app start/stop events
      if ('type' in latestEvent && latestEvent.type === 'app_status_update') {
        const appEvent = latestEvent as any;
        if (appEvent.apps && Array.isArray(appEvent.apps)) {
          const previewInfos: PreviewInfo[] = appEvent.apps.map((app: any) => ({
            port: app.port || 3000,
            ready: app.ready !== false,
            baseUrl: app.baseUrl || `http://localhost:${app.port}`,
            process: app.process || app.name || `App on port ${app.port}`,
            pid: app.pid,
            host: app.host || 'localhost',
            command: app.command,
            framework: app.framework,
            detected_at: app.detected_at,
            container_port: app.container_port,
          }));
          dispatch(setPreviews(previewInfos));
          dispatch(setError(null));
        }
      }
      
      // Handle individual app events
      if ('observation' in latestEvent && latestEvent.observation === 'cmd_output') {
        const cmdEvent = latestEvent as any;
        const content = cmdEvent.content || '';
        
        // Look for server start patterns and refresh apps list
        const serverPatterns = [
          /server.*(?:running|listening|started).*(?:port|:)\s*(\d+)/i,
          /listening.*(?:port|:)\s*(\d+)/i,
          /development server.*(\d+)/i,
          /local:\s*http:\/\/.*:(\d+)/i,
        ];
        
        const hasServerStart = serverPatterns.some(pattern => pattern.test(content));
        if (hasServerStart) {
          // Delay to allow server to fully start
          setTimeout(fetchRunningApps, 2000);
        }
      }
    }
  }, [events, dispatch, fetchRunningApps]);

  // Initial fetch and periodic refresh
  useEffect(() => {
    fetchRunningApps();
    
    // Set up periodic refresh
    const interval = setInterval(fetchRunningApps, 10000); // Refresh every 10 seconds
    
    return () => {
      clearInterval(interval);
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [fetchRunningApps]);

  // The currently active Preview info
  const activePreview = activePreviewIndex !== null ? previews[activePreviewIndex] : undefined;

  // Keep a local copy of the displayed URL in <input> and for <iframe>
  const [url, setUrl] = useState<string>(activePreview ? getFriendlyUrl(activePreview.baseUrl) : 'kooder:');
  const [route, setRoute] = useState<string>('/');
  const [iframeUrl, setIframeUrl] = useState<string>(activePreview ? activePreview.baseUrl : '');

  // Update URL or reset when activePreview changes
  useEffect(() => {
    if (activePreview) {
      setUrl(getFriendlyUrl(activePreview.baseUrl));
      setIframeUrl(activePreview.baseUrl);
      setRoute(getPathAndQuery(activePreview.baseUrl));
    } else {
      setUrl('kooder:');
      setIframeUrl('');
      setRoute('/');
    }
  }, [activePreview]);

  // Validate if user tries to type in the address bar
  const validateUrl = useCallback((value: string) => {
    if (value === '') return false;
    try {
      return value.startsWith('kooder:');
    } catch {
      return false;
    }
  }, []);

  // This reloads just the iframe's URL
  const reloadIframe = () => {
    setRefreshKey(prev => prev + 1);
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  // Back and forward for the iframe
  const handleGoBack = () => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.history.back();
        setCanGoForward(true);
      } catch (error) {
        console.error('Error navigating back:', error);
      }
    }
  };

  const handleGoForward = () => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.history.forward();
      } catch (error) {
        console.error('Error navigating forward:', error);
      }
    }
  };

  // Track changes inside the iframe, e.g. user navigates
  const handleIframeLoad = () => {
    if (iframeRef.current) {
      try {
        const frameWindow = iframeRef.current.contentWindow;
        if (frameWindow) {
          const currentUrl = frameWindow.location.href;
          setRoute(getPathAndQuery(currentUrl));
          setCanGoBack(frameWindow.history.length > 1);
          setCanGoForward(false);
        }
      } catch (err) {
        // Cross-origin restrictions might prevent access
        console.debug('Cannot access iframe history due to cross-origin restrictions');
      }
    }
  };

  // If iframe fails to load
  const handleIframeError = () => {
    console.error('Failed to load preview at:', iframeUrl);
    dispatch(setError('Failed to load preview'));
  };

  // Callback when user selects a port from the PortDropdown
  const handlePortSelect = (index: number) => {
    dispatch(setActivePreviewIndex(index));
    setIsPortDropdownOpen(false);
    hasSelectedPreview.current = true;
    const selectedApp = previews[index];
    if (selectedApp) {
      setIframeUrl(selectedApp.baseUrl);
      setRoute(getPathAndQuery(selectedApp.baseUrl));
      setUrl(getFriendlyUrl(selectedApp.baseUrl));
    }
  };

  // Open in new tab
  const openInNewTab = () => {
    if (iframeUrl) {
      window.open(iframeUrl, '_blank');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* If user clicks outside the dropdown, close it */}
      {isPortDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsPortDropdownOpen(false)}
        />
      )}

      {/* Address Bar - Always visible */}
      <div className="bg-background p-2 flex items-center gap-1.5 border-b border-border">
        {/* Go Back */}
        <button
          onClick={handleGoBack}
          disabled={!canGoBack || previews.length === 0}
          className={`p-2 rounded hover:bg-accent ${(!canGoBack || previews.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go back"
        >
          <FaArrowLeft size={16} className="text-muted-foreground" />
        </button>

        {/* Go Forward */}
        <button
          onClick={handleGoForward}
          disabled={!canGoForward || previews.length === 0}
          className={`p-2 rounded hover:bg-accent ${(!canGoForward || previews.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go forward"
        >
          <FaArrowRight size={16} className="text-muted-foreground" />
        </button>
        
        {/* Reload iframe */}
        <button
          onClick={reloadIframe}
          disabled={previews.length === 0}
          className={`p-2 rounded hover:bg-accent ${previews.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Reload the preview"
        >
          <FaRedo size={16} className="text-muted-foreground" />
        </button>

        {/* Open in new tab */}
        <button
          onClick={openInNewTab}
          disabled={!iframeUrl || previews.length === 0}
          className={`p-2 rounded hover:bg-accent ${(!iframeUrl || previews.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Open in new tab"
        >
          <FaExternalLinkAlt size={16} className="text-muted-foreground" />
        </button>

        {/* Address bar - Always visible, shows placeholder when no apps */}
        <div className="flex items-center flex-grow bg-muted border border-border text-muted-foreground rounded-full hover:bg-accent focus-within:bg-background focus-within:border-blue-500 focus-within:text-foreground">
          {previews.length > 0 ? (
            <>
              <PortDropdown
                activePreviewIndex={activePreviewIndex !== null ? activePreviewIndex : 0}
                setActivePreviewIndex={handlePortSelect}
                isDropdownOpen={isPortDropdownOpen}
                setIsDropdownOpen={setIsPortDropdownOpen}
                setHasSelectedPreview={(value: boolean) => {
                  hasSelectedPreview.current = value;
                }}
                previews={previews}
              />
              {/* Our address input field */}
              <input
                ref={inputRef}
                className="bg-transparent outline-none px-3 py-1 text-sm flex-1"
                type="text"
                value={route}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && validateUrl(url)) {
                    const port = url.replace('kooder:', '');
                    const newUrl = `http://localhost:${port}${route}`;
                    setIframeUrl(newUrl);
                    inputRef.current?.blur();
                  }
                }}
                onChange={(e) => setRoute(e.target.value)}
                placeholder="/path"
              />
            </>
          ) : (
            /* Placeholder address bar when no apps */
            <div className="flex items-center px-3 py-1 text-sm flex-1">
              <span className="text-gray-400">kooder:</span>
              <span className="ml-1 text-muted-foreground italic">No running applications</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Preview Content */}
      <div className="flex-1 border-t border-border">
        {loading && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading previews...</p>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <p className="text-red-500 mb-2">{error}</p>
              <button 
                onClick={() => {
                  dispatch(setError(null));
                  fetchRunningApps();
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* No apps placeholder - show preview interface with helpful message */}
        {!loading && !error && previews.length === 0 && (
          <div className="flex w-full h-full justify-center items-center bg-background relative">
            {/* Subtle background pattern to indicate it's a preview area */}
            <div className="absolute inset-0 opacity-5">
              <div className="w-full h-full" 
                   style={{
                     backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23666' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                   }}>
              </div>
            </div>
            
            <div className="text-center z-10 max-w-md mx-auto px-6">
              <div className="mb-4">
                <svg 
                  className="mx-auto h-16 w-16 text-muted-foreground/50" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={1.5} 
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
                  />
                </svg>
              </div>
              
              <h3 className="text-lg font-medium text-foreground mb-2">
                Preview Ready
              </h3>
              
              <p className="text-muted-foreground mb-4">
                Start a web server in your project and it will automatically appear here.
              </p>
              
              <div className="text-sm text-muted-foreground/75 space-y-1">
                <p>Supported frameworks:</p>
                <p className="font-mono text-xs">
                  React • Vue • Django • Flask • Express • Streamlit
                </p>
              </div>
              
              <div className="mt-6 p-3 bg-muted/50 rounded-lg border border-border/50">
                <p className="text-xs text-muted-foreground">
                  💡 Try: <code className="bg-background px-1 py-0.5 rounded text-blue-600">npm start</code> or <code className="bg-background px-1 py-0.5 rounded text-blue-600">python manage.py runserver</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Active app preview */}
        {previews.length > 0 && activePreview?.ready && (
          <iframe
            key={refreshKey}
            ref={iframeRef}
            className="border-none w-full h-full bg-background"
            src={iframeUrl}
            onError={handleIframeError}
            onLoad={handleIframeLoad}
            allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi; clipboard-read; clipboard-write"
            sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-modals allow-downloads"
            title="Application Preview"
          />
        )}

        {/* App loading state */}
        {previews.length > 0 && !activePreview?.ready && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-muted-foreground">Starting application...</p>
              {activePreview && (
                <p className="text-sm text-muted-foreground/75 mt-1">
                  {activePreview.process} on port {activePreview.port}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
'''
# frontend/src/api/open-hands.types.ts (preview types section):-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.types.ts
 * Action: ADD PREVIEW TYPES
 * Changes: [Added PreviewInfo, RunningAppsResponse, and AppStatusResponse interfaces for preview functionality]
 */
import { ProjectStatus } from "#/components/features/conversation-panel/conversation-state-indicator";

export interface ErrorResponse {
  error: string;
}

export interface SaveFileSuccessResponse {
  message: string;
}

export interface FileUploadSuccessResponse {
  message: string;
  uploaded_files: string[];
  skipped_files: { name: string; reason: string }[];
}

export interface FeedbackBodyResponse {
  message: string;
  feedback_id: string;
  password: string;
}

export interface FeedbackResponse {
  statusCode: number;
  body: FeedbackBodyResponse;
}

export interface Feedback {
  version: string;
  email: string;
  token: string;
  polarity: "positive" | "negative";
  permissions: "public" | "private";
  trajectory: unknown[];
}

export interface GetConfigResponse {
  APP_MODE: "saas" | "oss";
  APP_SLUG?: string;
  GITHUB_CLIENT_ID: string;
  POSTHOG_CLIENT_KEY: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  FEATURE_FLAGS: {
    ENABLE_BILLING: boolean;
    HIDE_LLM_SETTINGS: boolean;
  };
}

export interface GetVSCodeUrlResponse {
  vscode_url: string | null;
  error?: string;
}

export interface GetTrajectoryResponse {
  trajectory: unknown[] | null;
  error?: string;
}

export interface Conversation {
  conversation_id: string;
  title: string;
  selected_repository: string | null;
  last_updated_at: string;
  created_at: string;
  status: ProjectStatus;
}

export interface ResultSet<T> {
  results: T[];
  next_page_id: string | null;
}

// === Preview / Running Apps Types ===
export interface PreviewInfo {
  port: number;
  ready: boolean;
  baseUrl: string;
  host?: string;
  process?: string;
  pid?: number;
  command?: string;
  framework?: string;
  detected_at?: number;
  container_port?: number; // For Docker environments
}

export interface RunningAppsResponse {
  apps: PreviewInfo[];
  count: number;
  error?: string;
}

export interface AppStatusResponse {
  port: number;
  ready: boolean;
  baseUrl: string | null;
  process?: string;
  pid?: number;
  command?: string;
  framework?: string;
  error?: string;
}

// === GitHub Types ===
export interface GitHubRepository {
  id: number;
  full_name: string;
  stargazers_count?: number | null;
  html_url?: string;
  description?: string | null;
  link_header?: string | null;
}

export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company?: string | null;
  name?: string | null;
  email?: string | null;
}

// Corresponds to TaskType enum in Python
export enum TaskType {
  MERGE_CONFLICTS = "MERGE_CONFLICTS",
  FAILING_CHECKS = "FAILING_CHECKS",
  UNRESOLVED_COMMENTS = "UNRESOLVED_COMMENTS",
  OPEN_ISSUE = "OPEN_ISSUE",
  OPEN_PR = "OPEN_PR",
}

// Corresponds to SuggestedTask model in Python
export interface SuggestedTask {
  task_type: TaskType;
  repo: string;
  issue_number: number;
  title: string;
}
'''
# frontend/src/api/open-hands.ts (preview methods section):-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD PREVIEW METHODS
 * Changes: [Added preview functionality methods to existing OpenHands class]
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
  // Add preview types
  PreviewInfo,
  RunningAppsResponse,
  AppStatusResponse,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";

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

  // === Preview / Running Apps ===
  static async getRunningApps(conversationId: string): Promise<PreviewInfo[]> {
    const url = `/api/conversations/${conversationId}/running-apps`;
    try {
      const { data } = await openHands.get<RunningAppsResponse>(url);
      return data.apps || [];
    } catch (error: any) {
      // Handle specific error cases
      if (error.response?.status === 404) {
        return []; // No running apps found
      }
      if (error.response?.status === 500) {
        throw new Error("Runtime not initialized or unavailable");
      }
      throw new Error(`Failed to fetch running apps: ${error.message}`);
    }
  }

  static async getAppStatus(
    conversationId: string,
    port: number,
  ): Promise<AppStatusResponse> {
    const url = `/api/conversations/${conversationId}/running-apps/${port}/status`;
    try {
      const { data } = await openHands.get<AppStatusResponse>(url);
      return data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return {
          port,
          ready: false,
          baseUrl: null,
          error: "App not found on this port",
        };
      }
      throw new Error(`Failed to get app status for port ${port}: ${error.message}`);
    }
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
# frontend/src/routes/_oh.app/hooks/use-handle-ws-events.ts:-
'''
// frontend/src/routes/_oh.app/hooks/use-handle-ws-events.ts
import React from "react";
import { useDispatch } from "react-redux";
import { useWsClient } from "#/context/ws-client-provider";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { addErrorMessage } from "#/state/chat-slice";
import { setPreviews, addPreview, removePreview } from "#/state/preview-slice";
import { AgentState } from "#/types/agent-state";
import { ErrorObservation } from "#/types/core/observations";
import { useEndSession } from "../../../hooks/use-end-session";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { PreviewInfo } from "#/api/open-hands.types";

interface ServerError {
  error: boolean | string;
  message: string;
  [key: string]: unknown;
}

const isServerError = (data: object): data is ServerError => "error" in data;

const isErrorObservation = (data: object): data is ErrorObservation =>
  "observation" in data && data.observation === "error";

export const useHandleWSEvents = () => {
  const { events, send } = useWsClient();
  const endSession = useEndSession();
  const dispatch = useDispatch();

  React.useEffect(() => {
    if (!events.length) {
      return;
    }
    const event = events[events.length - 1];

    if (isServerError(event)) {
      if (event.error_code === 401) {
        displayErrorToast("Session expired.");
        endSession();
        return;
      }

      if (typeof event.error === "string") {
        displayErrorToast(event.error);
      } else {
        displayErrorToast(event.message);
      }
      return;
    }

    if (event.type === "error") {
      const message: string = `${event.message}`;
      if (message.startsWith("Agent reached maximum")) {
        // We set the agent state to paused here - if the user clicks resume, it auto updates the max iterations
        send(generateAgentStateChangeEvent(AgentState.PAUSED));
      }
    }

    if (isErrorObservation(event)) {
      dispatch(
        addErrorMessage({
          id: event.extras?.error_id,
          message: event.message,
        }),
      );
    }

    // Handle preview-related WebSocket events
    if (typeof event === 'object' && event !== null) {
      // Handle app status updates
      if ('type' in event && event.type === 'app_status_update') {
        const appEvent = event as any;
        if (appEvent.apps && Array.isArray(appEvent.apps)) {
          const previewInfos: PreviewInfo[] = appEvent.apps.map((app: any) => ({
            port: app.port || 3000,
            ready: app.ready !== false,
            baseUrl: app.baseUrl || `http://localhost:${app.port || 3000}`,
            process: app.process || app.name || `App on port ${app.port}`,
            pid: app.pid,
            host: app.host || 'localhost',
            command: app.command,
            framework: app.framework,
            detected_at: app.detected_at,
            container_port: app.container_port,
          }));
          dispatch(setPreviews(previewInfos));
        }
      }
      
      // Handle individual app started events
      if ('type' in event && event.type === 'app_started') {
        const appEvent = event as any;
        if (appEvent.app) {
          const newApp: PreviewInfo = {
            port: appEvent.app.port || 3000,
            ready: true,
            baseUrl: appEvent.app.baseUrl || `http://localhost:${appEvent.app.port || 3000}`,
            process: appEvent.app.process || appEvent.app.name || `App on port ${appEvent.app.port}`,
            pid: appEvent.app.pid,
            host: appEvent.app.host || 'localhost',
            command: appEvent.app.command,
            framework: appEvent.app.framework,
            detected_at: appEvent.app.detected_at,
            container_port: appEvent.app.container_port,
          };
          dispatch(addPreview(newApp));
        }
      }
      
      // Handle individual app stopped events
      if ('type' in event && event.type === 'app_stopped') {
        const appEvent = event as any;
        if (appEvent.port) {
          dispatch(removePreview(appEvent.port));
        }
      }
      
      // Handle command output that might indicate server starts
      if ('observation' in event && event.observation === 'cmd_output') {
        const cmdEvent = event as any;
        const content = cmdEvent.content || '';
        
        // Look for common patterns that indicate a server has started
        const serverPatterns = [
          /server.*(?:running|listening|started).*(?:port|:)\s*(\d+)/i,
          /listening.*(?:port|:)\s*(\d+)/i,
          /development server.*(\d+)/i,
          /local:\s*http:\/\/.*:(\d+)/i,
          /server.*http:\/\/.*:(\d+)/i
        ];
        
        for (const pattern of serverPatterns) {
          const match = content.match(pattern);
          if (match && match[1]) {
            const port = parseInt(match[1], 10);
            if (port && port > 1000 && port < 65535) {
              // Detected a server start, but we should wait for the backend to send proper app_status_update
              console.log(`Detected potential server on port ${port} from command output`);
              // The backend monitoring will pick this up and send proper events
            }
          }
        }
      }
    }
  }, [events.length, send, endSession, dispatch]);
};
'''
# frontend/src/store.ts (showing preview reducer integration):-
'''
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import agentReducer from "./state/agent-slice";
import browserReducer from "./state/browser-slice";
import chatReducer from "./state/chat-slice";
import codeReducer from "./state/code-slice";
import fileStateReducer from "./state/file-state-slice";
import initialQueryReducer from "./state/initial-query-slice";
import commandReducer from "./state/command-slice";
import { jupyterReducer } from "./state/jupyter-slice";
import securityAnalyzerReducer from "./state/security-analyzer-slice";
import statusReducer from "./state/status-slice";
import metricsReducer from "./state/metrics-slice";
import previewReducer from "./state/preview-slice"; // Add this import

export const rootReducer = combineReducers({
  fileState: fileStateReducer,
  initialQuery: initialQueryReducer,
  browser: browserReducer,
  chat: chatReducer,
  code: codeReducer,
  cmd: commandReducer,
  agent: agentReducer,
  jupyter: jupyterReducer,
  securityAnalyzer: securityAnalyzerReducer,
  status: statusReducer,
  metrics: metricsReducer,
  preview: previewReducer, // Add this line
});

const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppStore = typeof store;
export type AppDispatch = typeof store.dispatch;

export default store;
'''
</frontend_files>

<backend_files>
# openhands\server\app.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include]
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
'''

# openhands\server\routes\conversation.py:-
'''
from fastapi import APIRouter, Request, status
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
from openhands.runtime.base import Runtime

app = APIRouter(prefix='/api/conversations/{conversation_id}')


@app.get('/config')
async def get_remote_runtime_config(request: Request):
    """Retrieve the runtime configuration.

    Currently, this is the session ID and runtime ID (if available).
    """
    runtime = request.state.conversation.runtime
    runtime_id = runtime.runtime_id if hasattr(runtime, 'runtime_id') else None
    session_id = runtime.sid if hasattr(runtime, 'sid') else None
    return JSONResponse(
        content={
            'runtime_id': runtime_id,
            'session_id': session_id,
        }
    )


@app.get('/vscode-url')
async def get_vscode_url(request: Request):
    """Get the VSCode URL.

    This endpoint allows getting the VSCode URL.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        runtime: Runtime = request.state.conversation.runtime
        # logger.info(f'Runtime type: {type(runtime)}')
        # logger.info(f'Runtime VSCode URL: {runtime.vscode_url}')
        return JSONResponse(
            status_code=status.HTTP_200_OK, content={'vscode_url': runtime.vscode_url}
        )
    except Exception as e:
        logger.error(f'Error getting VSCode URL: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'vscode_url': None,
                'error': f'Error getting VSCode URL: {e}',
            },
        )


@app.get('/web-hosts')
async def get_hosts(request: Request):
    """Get the hosts used by the runtime.

    This endpoint allows getting the hosts used by the runtime.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        if not hasattr(request.state, 'conversation'):
            return JSONResponse(
                status_code=500,
                content={'error': 'No conversation found in request state'},
            )

        if not hasattr(request.state.conversation, 'runtime'):
            return JSONResponse(
                status_code=500, content={'error': 'No runtime found in conversation'}
            )

        runtime: Runtime = request.state.conversation.runtime
        # logger.info(f'Runtime type: {type(runtime)}')
        # logger.info(f'Runtime hosts: {runtime.web_hosts}')
        return JSONResponse(status_code=200, content={'hosts': runtime.web_hosts})
    except Exception as e:
        logger.error(f'Error getting runtime hosts: {e}')
        return JSONResponse(
            status_code=500,
            content={
                'hosts': None,
                'error': f'Error getting runtime hosts: {e}',
            },
        )
'''
# openhands\server\session\agent_session.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/session/agent_session.py
#  * Action: REPLACE
#  * Changes: [Updated _create_controller to accept and pass other_agent_streams.
#  *           Modified start method to provide other_agent_streams when creating controllers.]
#  */
import asyncio
import time
from logging import LoggerAdapter
from types import MappingProxyType
from typing import Callable, cast, List, Optional, Dict

from openhands.controller import AgentController
from openhands.controller.agent import Agent
from openhands.controller.state.state import State
from openhands.core.config import AgentConfig, AppConfig, LLMConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema.agent import AgentState
from openhands.events.action import ChangeAgentStateAction, MessageAction
from openhands.events.event import EventSource
from openhands.events.stream import EventStream 
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE, ProviderHandler
from openhands.memory.memory import Memory
from openhands.microagent.microagent import BaseMicroAgent
from openhands.runtime import DockerRuntime
from openhands.runtime.base import Runtime
# from openhands.runtime.impl.remote.remote_runtime import RemoteRuntime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import EXECUTOR, call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

WAIT_TIME_BEFORE_CLOSE = 90
WAIT_TIME_BEFORE_CLOSE_INTERVAL = 5


class AgentSession:
    sid: str
    user_id: str | None
    file_store: FileStore
    
    # Event Streams for different agents
    planner_event_stream: EventStream
    executor_event_stream: EventStream
    
    # Controllers for different agents
    planner_controller: Optional[AgentController] = None
    executor_controller: Optional[AgentController] = None
    
    # Shared components
    memory: Optional[Memory] = None
    runtime: Optional[Runtime] = None
    security_analyzer: Optional[SecurityAnalyzer] = None # TODO: How will this interact with multiple streams? For now, primary.

    # Primary stream/controller for some session-level ops (e.g. initial messages, overall state)
    # In this setup, Planner is considered the primary.
    event_stream: EventStream # Alias to planner_event_stream
    controller: Optional[AgentController] = None # Alias to planner_controller

    _starting: bool = False
    _started_at: float = 0
    _closed: bool = False
    loop: Optional[asyncio.AbstractEventLoop] = None
    logger: LoggerAdapter
    _status_callback: Optional[Callable]

    def __init__(
        self,
        sid: str,
        user_id: str | None,
        file_store: FileStore,
        status_callback: Optional[Callable] = None,
    ):
        self.sid = sid
        self.user_id = user_id
        self.file_store = file_store
        self._status_callback = status_callback
        
        self.logger = OpenHandsLoggerAdapter(
            extra={'session_id': sid, 'user_id': user_id or 'global'}
        )

        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="KooderAgent")
        self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")

        # Alias primary stream/controller for convenience and minimal changes to some existing logic
        self.event_stream = self.planner_event_stream 
        # self.controller will be aliased after planner_controller is created in start()

        self.loop = asyncio.get_event_loop() # Get loop in init

    async def start(
        self,
        runtime_name: str,
        config: AppConfig,
        planner_agent: Agent, # Specific agent instance for the planner
        executor_agent: Agent, # Specific agent instance for the executor
        max_iterations: int,
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        max_budget_per_task: Optional[float] = None,
        agent_to_llm_config: Optional[dict[str, LLMConfig]] = None,
        agent_configs: Optional[dict[str, AgentConfig]] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
        initial_message: Optional[MessageAction] = None,
    ):
        if self.planner_controller or self.executor_controller or self.runtime:
            raise RuntimeError(
                'Session already started. You need to close this session and start a new one.'
            )

        if self._closed:
            self.logger.warning('Session closed before starting')
            return
        
        self._starting = True
        started_at_wall = time.time()
        started_at_perf = time.perf_counter()
        self._started_at = started_at_wall
        
        self.logger.info(f"🔍kooder_debugging: AgentSession.start() initiated for sid={self.sid}")
        
        finished_planner_setup = False
        finished_executor_setup = False
        runtime_connected = False
        
        # List of all event streams for shared components
        all_event_streams = [self.planner_event_stream, self.executor_event_stream]
        self.logger.info(f"🔍kooder_debugging: Created {len(all_event_streams)} event streams")

        try:
            # Security Analyzer might need to subscribe to multiple streams or a combined one.
            # For now, let's assume it's tied to the primary (planner) stream if it's used.
            # self._create_security_analyzer(config.security.security_analyzer, self.planner_event_stream)

            # Runtime creation timing
            t_runtime_start = time.perf_counter()
            self.logger.info(f"🔍kooder_debugging: Starting runtime creation...")
            
            # Runtime needs to listen to events from all agents that can issue commands.
            # The `agent` parameter here is for sandbox plugin configuration. Planner's plugins are used.
            runtime_connected = await self._create_runtime(
                runtime_name=runtime_name,
                config=config,
                agent=planner_agent, 
                event_streams=all_event_streams, # Pass all streams
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
            )
            runtime_init_duration = time.perf_counter() - t_runtime_start
            self.logger.info(f"🔍kooder_debugging: Runtime creation finished in {runtime_init_duration:.3f}s, connected={runtime_connected}")
            self.logger.info(
                '[Performance] Runtime initialization finished in %.3f seconds',
                runtime_init_duration,
            )

            if runtime_connected and self.runtime:
                # Memory creation timing
                t_memory_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting memory creation...")
                
                # Memory needs to listen to recall actions from all agents.
                memory_creation_task = self._create_memory(
                    event_streams=all_event_streams, # Pass all streams
                    selected_repository=selected_repository,
                    repo_directory=selected_repository.split('/')[-1] if selected_repository else None,
                )
                
                # Controller creation timing
                t_controllers_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Starting controller creation...")
                
                # Create Planner Controller
                # For Phase 1, state restoration is global and applies to Planner.
                planner_initial_state = self._maybe_restore_state()
                
                # Define other_agent_streams for Planner
                planner_other_streams = {"ExecutorAgent": self.executor_event_stream}
                
                t_planner_start = time.perf_counter()
                planner_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=planner_agent,
                    event_stream=self.planner_event_stream, # Planner's own stream
                    confirmation_mode=config.security.confirmation_mode,
                    max_iterations=max_iterations, # Max iterations is per-session for now
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=planner_initial_state, # Planner gets potentially restored state
                    controller_id_suffix="KooderAgent", # Use agent name for suffix
                    other_agent_streams=planner_other_streams # Pass other streams
                )

                # Create Executor Controller
                # Executor starts with a fresh state in Phase 1.
                # Define other_agent_streams for Executor
                executor_other_streams = {"KooderAgent": self.planner_event_stream}
                
                t_executor_start = time.perf_counter()
                executor_controller_task = call_sync_from_async(
                    self._create_controller,
                    agent=executor_agent,
                    event_stream=self.executor_event_stream, # Executor's own stream
                    confirmation_mode=config.security.confirmation_mode, # Use global config for now
                    max_iterations=max_iterations,
                    max_budget_per_task=max_budget_per_task,
                    agent_to_llm_config=agent_to_llm_config,
                    agent_configs=agent_configs,
                    initial_state=None, # Executor starts fresh
                    controller_id_suffix="ExecutorAgent", # Use agent name for suffix
                    other_agent_streams=executor_other_streams # Pass other streams
                )
                
                self.logger.info(f"🔍kooder_debugging: Planner controller task created in {time.perf_counter() - t_planner_start:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Executor controller task created in {time.perf_counter() - t_executor_start:.3f}s")
                
                # Wait for all components
                t_gather_start = time.perf_counter()
                self.logger.info(f"🔍kooder_debugging: Waiting for memory and controllers to complete...")
                
                # Wait for memory and both controllers
                created_memory, created_planner_controller, created_executor_controller = await asyncio.gather(
                    memory_creation_task,
                    planner_controller_task,
                    executor_controller_task,
                )
                
                gather_duration = time.perf_counter() - t_gather_start
                memory_duration = time.perf_counter() - t_memory_start
                controllers_duration = time.perf_counter() - t_controllers_start
                
                self.logger.info(f"🔍kooder_debugging: Memory creation completed in {memory_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Controllers creation completed in {controllers_duration:.3f}s")
                self.logger.info(f"🔍kooder_debugging: Async gather completed in {gather_duration:.3f}s")
                
                self.logger.info(
                    '[Performance] Controllers & Memory ready in %.3f seconds',
                    controllers_duration,
                )

                self.memory = created_memory
                self.planner_controller = created_planner_controller
                self.executor_controller = created_executor_controller
                
                # Alias primary controller
                self.controller = self.planner_controller 
                finished_planner_setup = True
                finished_executor_setup = True
                self.logger.info(f"🔍kooder_debugging: All components initialized successfully")

            else: # Runtime not connected
                self.memory = None
                self.planner_controller = None
                self.executor_controller = None
                self.logger.warning(
                    'Runtime did not connect. Controllers and Memory will not be initialized.'
                )
                self.logger.info(f"🔍kooder_debugging: Runtime not connected - skipping memory and controller initialization")

            if not self._closed: # If session not closed during setup
                # Initial message handling
                t_initial_msg_start = time.perf_counter()
                # Initial message and state change go to the primary agent (Planner)
                if initial_message:
                    self.planner_event_stream.add_event(initial_message, EventSource.USER)
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.RUNNING, ''),
                        EventSource.ENVIRONMENT,
                    )
                    self.logger.info(f"🔍kooder_debugging: Added initial message to planner stream")
                else:
                    self.planner_event_stream.add_event(
                        ChangeAgentStateAction(AgentState.AWAITING_USER_INPUT, ''),
                        EventSource.ENVIRONMENT,
                    )
                    self.logger.info(f"🔍kooder_debugging: Set planner to awaiting user input")
                
                initial_msg_duration = time.perf_counter() - t_initial_msg_start
                self.logger.info(f"🔍kooder_debugging: Initial message handling completed in {initial_msg_duration:.3f}s")
        finally:
            self._starting = False
            total_start_duration = time.perf_counter() - started_at_perf
            success = (
                runtime_connected
                and finished_planner_setup
                and finished_executor_setup
                and bool(self.memory)
            )
            self.logger.info(f"🔍kooder_debugging: AgentSession.start() COMPLETE | success={success} | total={total_start_duration:.3f}s")
            self.logger.info(
                '[Performance] AgentSession start complete | success=%s | total=%.3f seconds',
                success,
                total_start_duration,
            )

    async def close(self):
        self.logger.warning(f"==> AgentSession.close() called for sid={self.sid}")
        if self._closed:
            return
        self._closed = True
        self.logger.info(f"Closing AgentSession {self.sid}...")

        while self._starting and should_continue():
            self.logger.debug(f'Waiting for AgentSession {self.sid} initialization to finish before closing...')
            await asyncio.sleep(WAIT_TIME_BEFORE_CLOSE_INTERVAL)
            if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE:
                self.logger.error(f'Waited too long for AgentSession {self.sid} initialization to finish.')
                break
        
        # Close event streams
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()

        # Close controllers
        controllers_to_close = {
            "planner_controller": self.planner_controller,
            "executor_controller": self.executor_controller,
        }
        for name, controller_instance in controllers_to_close.items():
            if controller_instance:
                try:
                    end_state = controller_instance.get_state() # This is a State object
                    if end_state:
                         # State saving path needs to be controller-specific if states are separate
                         # For now, using session_id (self.sid) means they might overwrite or use the same file
                         # if not managed carefully. The `agent_name` in State helps differentiate if loaded.
                         # However, AgentSession._maybe_restore_state currently only loads one state file.
                         # This needs to be addressed if separate state persistence per agent is required.
                         # For Phase 2A, let's assume state saving is still primarily for the Planner via self.sid.
                         if name == "planner_controller": # Only save planner's state for now, or make it controller_id specific
                            end_state.save_to_session(self.sid, self.file_store, self.user_id) 
                    await controller_instance.close()
                    self.logger.debug(f"Closed {name} for session {self.sid}")
                except Exception as e:
                    self.logger.error(f"Error closing {name} for session {self.sid}: {e}", exc_info=True)

        if self.runtime:
            await call_sync_from_async(self.runtime.close) # Assuming runtime.close() can be sync
            self.logger.debug(f"Closed runtime for session {self.sid}")


        if self.security_analyzer:
            await self.security_analyzer.close()
            self.logger.debug(f"Closed security_analyzer for session {self.sid}")
        
        self.logger.info(f"AgentSession {self.sid} closed.")

    def _create_security_analyzer(self, security_analyzer_name: Optional[str], event_stream_for_analyzer: EventStream):
        # Associates security analyzer with a specific stream (e.g., primary/planner)
        if security_analyzer_name:
            self.logger.debug(f'Using security analyzer: {security_analyzer_name} on stream for {event_stream_for_analyzer.agent_name}')
            self.security_analyzer = options.SecurityAnalyzers.get(
                security_analyzer_name, SecurityAnalyzer
            )(event_stream_for_analyzer) # Pass the specific stream

    async def _create_runtime(
        self,
        runtime_name: str,
        config: AppConfig,
        agent: Agent, # Agent for plugin configuration
        event_streams: List[EventStream], # List of streams for runtime to subscribe to
        git_provider_tokens: Optional[PROVIDER_TOKEN_TYPE] = None,
        selected_repository: Optional[str] = None,
        selected_branch: Optional[str] = None,
    ) -> bool:
        if self.runtime:
            raise RuntimeError('Runtime already created')

        provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({}))
        )
        env_vars = await provider_handler.get_env_vars(expose_secrets=True)
        
        # Runtime is initialized with ALL event_streams it needs to listen to
        self.runtime = DockerRuntime( # Assuming DockerRuntime, adjust if other types
            config=config,
            event_streams=event_streams, 
            user_id=self.user_id,
            sid=self.sid,
            plugins=agent.sandbox_plugins, # Plugins from one representative agent (e.g., Planner)
            status_callback=self._status_callback,
            headless_mode=False, 
            attach_to_existing=False,
            env_vars=env_vars,
        )
        
        try:
            await self.runtime.connect()
        except AgentRuntimeUnavailableError as e:
            self.logger.error(f'Runtime initialization failed: {e}')
            if self._status_callback:
                self._status_callback('error', 'STATUS$ERROR_RUNTIME_DISCONNECTED', str(e))
            return False

        if selected_repository and git_provider_tokens:
            await call_sync_from_async(
                self.runtime.clone_repo, git_provider_tokens, selected_repository, selected_branch
            )
            await call_sync_from_async(self.runtime.maybe_run_setup_script)
        return True

    def _create_controller(
        self,
        agent: Agent, 
        event_stream: EventStream, # Specific event stream for this controller
        confirmation_mode: bool,
        max_iterations: int,
        max_budget_per_task: Optional[float],
        agent_to_llm_config: Optional[dict[str, LLMConfig]],
        agent_configs: Optional[dict[str, AgentConfig]],
        initial_state: Optional[State], # Can be None for fresh state
        controller_id_suffix: str = "", # To make controller SID unique if needed for logging/tracking
        other_agent_streams: Optional[Dict[str, EventStream]] = None # New parameter
    ) -> AgentController:
        if not self.runtime: # Ensure runtime is up
            raise RuntimeError('Runtime must be initialized before agent controllers')

        # Construct a unique ID for this controller instance, e.g., "session123-KooderAgent"
        # This sid is passed to AgentController and can be used for its State's session_id if states are per-controller.
        controller_instance_id = f"{self.sid}-{controller_id_suffix}" 

        # Controller is initialized with ITS OWN agent-specific event_stream
        controller = AgentController(
            sid=controller_instance_id, # Pass unique ID for this controller 
            agent=agent,
            event_stream=event_stream, 
            max_iterations=max_iterations,
            max_budget_per_task=max_budget_per_task,
            agent_to_llm_config=agent_to_llm_config,
            agent_configs=agent_configs,
            confirmation_mode=confirmation_mode,
            headless_mode=False, 
            status_callback=self._status_callback,
            initial_state=initial_state, # Use provided initial state
            other_agent_streams=other_agent_streams or {} # Pass other streams here
        )
        self.logger.info(f"Created controller ({controller_instance_id}) for agent: {agent.name} using its event stream (agent: {event_stream.agent_name})")
        return controller

    async def _create_memory(
        self, 
        event_streams: List[EventStream], # List of streams for memory to subscribe to
        selected_repository: Optional[str], 
        repo_directory: Optional[str]
    ) -> Memory:
        # Memory is initialized with ALL event_streams it needs to listen to
        memory = Memory(
            event_streams=event_streams, 
            sid=self.sid, # Memory is session-global for now
            status_callback=self._status_callback,
        )

        if self.runtime:
            memory.set_runtime_info(self.runtime)
            microagents: list[BaseMicroAgent] = await call_sync_from_async(
                self.runtime.get_microagents_from_selected_repo, selected_repository
            )
            memory.load_user_workspace_microagents(microagents)
            if selected_repository and repo_directory:
                memory.set_repository_info(selected_repository, repo_directory)
        
        stream_names = [s.agent_name for s in event_streams if s.agent_name]
        self.logger.info(f"Created memory instance listening to event streams for agents: {stream_names}")
        return memory

    def _maybe_restore_state(self) -> Optional[State]:
        restored_state = None
        try:
            # For Phase 2A, this still loads a single session-global state file.
            # This state is intended for the Planner. Executor starts fresh.
            # If agent-specific state files are needed, this logic (and State.restore_from_session pathing)
            # would need to use a controller-specific ID.
            restored_state = State.restore_from_session(self.sid, self.file_store, self.user_id)
            if restored_state:
                self.logger.info(f'Restored global state from session: {self.sid}. This will be used for KooderAgent.')
        except FileNotFoundError:
             self.logger.info(f'No global state file found for session {self.sid}. KooderAgent will start with a fresh state.')
        except Exception as e:
            # It's normal for state to not be found on first run.
            # Check primary stream (Planner's) for existing events to decide if warning is needed.
            if self.planner_event_stream.get_latest_event_id() > -1:
                self.logger.warning(f'Global state could not be restored for session {self.sid}: {e}', exc_info=True)
            else:
                self.logger.debug(f'No prior events in Planner\'s stream, no global state to restore for session {self.sid}.')
        return restored_state

    def get_state(self) -> Optional[AgentState]:
        # Returns the state of the primary (Planner) controller
        if self.planner_controller and self.planner_controller.state:
            return self.planner_controller.state.agent_state
        # Fallback logic if planner_controller isn't ready or has no state
        if time.time() > self._started_at + WAIT_TIME_BEFORE_CLOSE and not self._starting :
            return AgentState.ERROR
        return AgentState.LOADING # Default if no controller state available yet

    def is_closed(self) -> bool:
        return self._closed
'''

# openhands\server\session\session.py:-
'''

import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

from openhands.events.action.plan import PlanResponseAction
import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig, LLMConfig
from openhands.core.config.condenser_config import (
    LLMSummarizingCondenserConfig,
)
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema import AgentState
from openhands.events.action import MessageAction, NullAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    AgentStateChangedObservation,
    CmdOutputObservation,
    NullObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.events.stream import EventStreamSubscriber, EventStream
from openhands.llm.llm import LLM
from openhands.server.session.agent_session import AgentSession
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.settings import Settings
from openhands.storage.files import FileStore
from openhands.core.logger import openhands_logger as logger

ROOM_KEY = 'room:{sid}'


class Session:
    sid: str
    sio: socketio.AsyncServer | None
    last_active_ts: int = 0
    is_alive: bool = True
    agent_session: AgentSession
    loop: asyncio.AbstractEventLoop
    config: AppConfig
    file_store: FileStore
    user_id: str | None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        config: AppConfig,
        file_store: FileStore,
        sio: socketio.AsyncServer | None,
        user_id: str | None,
    ):
        self.sid = sid
        self.sio = sio
        self.last_active_ts = int(time.time())
        self.file_store = file_store
        self.logger = OpenHandsLoggerAdapter(extra={'session_id': sid, 'user_id': user_id or 'global'})
        self.agent_session = AgentSession(
            sid,
            user_id,
            file_store,
            status_callback=self.queue_status_message,
        )
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # If server needs to react to Executor events for UI, subscribe here too:
        self.agent_session.executor_event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent"
        )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
        self.logger.warning(f"==> Session.close() called for sid={self.sid}")
        self.logger.info(f"Closing server session {self.sid}")
        if self.sio:
            try:
                await self.sio.emit(
                    'oh_event',
                    event_to_dict(
                        AgentStateChangedObservation('', AgentState.STOPPED.value, '')
                    ),
                    to=ROOM_KEY.format(sid=self.sid),
                )
            except Exception as e:
                self.logger.error(
                    f"Error emitting STOPPED event during session close for {self.sid}: {e}",
                    exc_info=True,
                )

        self.is_alive = False
        await self.agent_session.close()
        self.logger.info(f"Server session {self.sid} closed successfully.")

    async def initialize_agent(
        self, settings: Settings, initial_message: MessageAction | None
    ):
        # Add event to the primary (Planner) agent's stream
        self.agent_session.planner_event_stream.add_event(
            AgentStateChangedObservation('', AgentState.LOADING, ''),
            EventSource.ENVIRONMENT,
        )
        self.config.security.confirmation_mode = (
            self.config.security.confirmation_mode
            if settings.confirmation_mode is None
            else settings.confirmation_mode
        )
        self.config.security.security_analyzer = (
            settings.security_analyzer or self.config.security.security_analyzer
        )
        self.config.sandbox.base_container_image = (
            settings.sandbox_base_container_image
            or self.config.sandbox.base_container_image
        )
        self.config.sandbox.runtime_container_image = (
            settings.sandbox_runtime_container_image
            if settings.sandbox_base_container_image
            or settings.sandbox_runtime_container_image
            else self.config.sandbox.runtime_container_image
        )
        max_iterations = settings.max_iterations or self.config.max_iterations

        default_llm_config = self.config.get_llm_config() # Gets default LLM config
        if default_llm_config:
            default_llm_config.model = settings.llm_model or default_llm_config.model # Fallback to existing model
            default_llm_config.api_key = settings.llm_api_key or default_llm_config.api_key
            default_llm_config.base_url = settings.llm_base_url or default_llm_config.base_url
        else:
            # Create a new LLMConfig if default is not found, though get_llm_config usually provides one
            default_llm_config = LLMConfig(
                model=settings.llm_model or "", 
                api_key=settings.llm_api_key, 
                base_url=settings.llm_base_url
            )
            self.logger.warning("Default LLM config not found, created a new one based on settings.")


        # Both Planner and Executor use the same LLM (llm2)
        planner_executor_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )
        
        # Log the LLMs being used for transparency
        self.logger.info(f'Using LLM {planner_executor_llm.config.model} for KooderAgent and ExecutorAgent')

        # Agent configurations
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Create condensers if needed
        if settings.enable_default_condenser:
            # Use the kooder LLM for condenser
            default_condenser_config = LLMSummarizingCondenserConfig(
                llm_config=default_llm_config.config, keep_first=3, max_size=40
            )
            self.logger.info(f'Enabling default condenser: {default_condenser_config}')
            planner_agent_config.condenser = default_condenser_config
            executor_agent_config.condenser = default_condenser_config

        # Instantiate Agents
        # The original code used Agent.get_cls("KooderAgent") and Agent.get_cls("KooderAgent")
        # We will assume "KooderAgent" is the primary planner role.
        # And "ExecutorAgent" is the new executor role.
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_executor_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(planner_executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return
        
        git_provider_tokens = None
        selected_repository = None
        selected_branch = None
        if isinstance(settings, ConversationInitData):
            git_provider_tokens = settings.git_provider_tokens
            selected_repository = settings.selected_repository
            selected_branch = settings.selected_branch

        try:
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=self.config.get_agent_to_llm_config_map(),
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
            )
        except Exception as e:
            self.logger.exception(f'Error creating agent_session: {e}')
            err_class = e.__class__.__name__
            await self.send_error(f'Failed to create agent session: {err_class}')
            return

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        msg_id = 'STATUS$LLM_RETRY'
        self.queue_status_message(
            'info', msg_id, f'Retrying LLM request, {retries} / {max_retries}'
        )

    # This on_event is tied to the stream it's subscribed to (Planner's by default)
    def on_event(self, event: Event, originating_stream: EventStream):
        # Log which stream this event came from if needed for debugging server-side logic
        # logger.debug(f"Server received event from agent: {originating_stream.agent_name}, event_id: {event.id}, type: {type(event).__name__}")
        
        # Ensure _on_event is called within the correct loop if Session has its own
        # or if the callback is from a different thread's loop.
        # Using create_task on self.loop which should be the main asyncio loop for the Session.
        if self.loop and not self.loop.is_closed():
            self.loop.create_task(self._on_event(event, originating_stream))
        else:
            logger.error("Session event loop is not available or closed. Cannot process event.")

    # Modified to accept originating_stream for context, though primarily forwards to client
    async def _on_event(self, event: Event, originating_stream: EventStream): 
        if isinstance(event, NullAction) or isinstance(event, NullObservation):
            return

        # Standard event forwarding to client
        # UI might need enhancement to understand events from different agents if not already handled
        # For now, all AGENT/USER/ENV events are generically passed.
        event_dict_to_send = event_to_dict(event)

        # If the event source is ENVIRONMENT and it's a CmdOutput or AgentStateChanged, UI expects AGENT source
        if event.source == EventSource.ENVIRONMENT and isinstance(event, (CmdOutputObservation, AgentStateChangedObservation)):
            event_dict_to_send['source'] = EventSource.AGENT.value # Ensure value for serialization
        # ErrorObservations are also presented as if from AGENT to UI
        elif isinstance(event, ErrorObservation):
            event_dict_to_send['source'] = EventSource.AGENT.value
        
        # If source isn't already a string value, convert it
        if 'source' in event_dict_to_send and isinstance(event_dict_to_send['source'], EventSource):
             event_dict_to_send['source'] = event_dict_to_send['source'].value

        await self.send(event_dict_to_send)

        if (
            isinstance(event, AgentStateChangedObservation)
            and event.agent_state == AgentState.ERROR
        ):
            self.logger.info(
                f'Agent status error on stream {originating_stream.agent_name or "unknown"}',
                extra={'signal': 'agent_status_error'}
            )

    async def dispatch(self, data: dict):
        
         # ADD: Handle plan responses BEFORE trying event_from_dict
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id   = str(data.get("messageId")),
                response_type= data.get("response"),   # "confirmed" or "rejected"
                feedback     = data.get("feedback", "")
            )

            # forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                plan_resp, EventSource.USER
            )

            return
        
        event = event_from_dict(data.copy())
        
        
        # User messages from dispatch go to the primary (Planner) agent's stream
        # And primary (Planner) controller for image validation.
        primary_controller = self.agent_session.planner_controller 

        if isinstance(event, MessageAction) and event.image_urls:
            if primary_controller:
                if primary_controller.agent.llm.config.disable_vision:
                    await self.send_error(
                        'Support for images is disabled for this model, try without an image.'
                    )
                    return
                if not primary_controller.agent.llm.vision_is_active():
                    await self.send_error(
                        'Model does not support image upload, change to a different model or try without an image.'
                    )
                    return
            else:
                 await self.send_error('Agent controller not ready for image validation.')
                 return
        
        # Add user-dispatched events to the Planner's stream
        self.agent_session.planner_event_stream.add_event(event, EventSource.USER)

    async def send(self, data: dict[str, object]):
        if asyncio.get_running_loop() != self.loop:
            if self.loop and not self.loop.is_closed():
                 self.loop.create_task(self._send(data))
            return
        await self._send(data)

    async def _send(self, data: dict[str, object]) -> bool:
        try:
            if not self.is_alive: return False
            if self.sio:
                await self.sio.emit('oh_event', data, to=ROOM_KEY.format(sid=self.sid))
            await asyncio.sleep(0.001)
            self.last_active_ts = int(time.time())
            return True
        except RuntimeError as e:
            self.logger.error(f'Error sending data to websocket for {self.sid}: {str(e)}')
            self.is_alive = False
            return False

    async def send_error(self, message: str):
        await self.send({'error': True, 'message': message})

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        if msg_type == 'error':
            # This status message might relate to a specific agent. 
            # For now, it sets the primary (Planner) controller to ERROR state.
            # This might need refinement if Executor errors should be handled differently at session level.
            primary_controller = self.agent_session.planner_controller 
            if primary_controller is not None and not self.agent_session.is_closed():
                # Check if controller itself is closed if it has such a method, or rely on agent_session.is_closed()
                await primary_controller.set_agent_state_to(AgentState.ERROR)
            self.logger.info(
                'Agent status error (primary controller)',
                extra={'signal': 'agent_status_error'},
            )
        await self.send(
            {'status_update': True, 'type': msg_type, 'id': id_str, 'message': message}
        )

    def queue_status_message(self, msg_type: str, id_str: str, message: str):
        if self.loop and not self.loop.is_closed():
            asyncio.run_coroutine_threadsafe(
                self._send_status_message(msg_type, id_str, message), self.loop
            )
        else:
            logger.error("Session event loop not available for queue_status_message.")
'''
# openhands\server\listen_socket.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket connection handler with robust user_id extraction and better error handling]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
    get_supabase,
)
from openhands.storage.conversation.conversation_validator import (
    create_conversation_validator,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests with improved user validation."""
    try:
        # Log connection attempt
        logger.debug(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # ENHANCED USER ID EXTRACTION - Try multiple sources
        user_id = None
        
        # 1. Try from query params first (most direct)
        if 'user_id' in query_params:
            user_id = query_params.get('user_id', [None])[0]
            logger.debug(f"Using user_id from query params: {user_id}")
            
        # 2. Try from cookies/headers if not found
        if not user_id:
            logger.debug("No user_id in query params, checking Authorization header")
            auth_header = environ.get('HTTP_AUTHORIZATION', '')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.replace('Bearer ', '')
                try:
                    # Try to extract user from token
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            logger.debug(f"Extracted user_id from Authorization header: {user_id}")
                except Exception as e:
                    logger.warning(f"Failed to extract user_id from Authorization header: {e}")
        
        # 3. Fall back to traditional validation as last resort
        if not user_id:
            logger.debug("No user_id from params or headers, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = create_conversation_validator()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated from any source')
            raise ConnectionRefusedError('User ID required')

        logger.debug(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.debug(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        if event_stream is None:
            raise ConnectionRefusedError('Failed to join conversation')
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.debug(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.debug(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)
'''

# openhands\controller\agent_controller.py:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json

import litellm  # noqa
from litellm.exceptions import (  # noqa
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContextWindowExceededError,
    InternalServerError,
    NotFoundError,
    OpenAIError,
    RateLimitError,
    ServiceUnavailableError,
    Timeout,
)

from openhands.controller.agent import Agent
from openhands.controller.replay import ReplayManager
from openhands.controller.state.state import State, TrafficControlState
from openhands.controller.stuck import StuckDetector
from openhands.core.config import AgentConfig, LLMConfig
from openhands.core.exceptions import (
    AgentStuckInLoopError,
    FunctionCallNotExistsError,
    FunctionCallValidationError,
    LLMContextWindowExceedError,
    LLMMalformedActionError,
    LLMNoActionError,
    LLMResponseError,
)
from openhands.core.logger import LOG_ALL_EVENTS
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events import (
    EventSource,
    EventStreamSubscriber,
    RecallType,
)
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentDelegateAction, 
    AgentFinishAction,
    AgentRejectAction,
    ChangeAgentStateAction,
    CmdRunAction,
    IPythonRunCellAction,
    MessageAction,
    NullAction,
)
from openhands.events.action.agent import RecallAction, AgentThinkAction
# New import for inter-agent delegation
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
# NEW: Import plan actions
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentCondensationObservation,
    AgentDelegateObservation, 
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    AgentThinkObservation
)
# New import for inter-agent delegation results
from openhands.events.observation.inter_agent import InterAgentDelegateObservation
from openhands.events.serialization.event import event_to_trajectory, truncate_content
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics, TokenUsage

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

# note: RESUME is only available on web GUI
TRAFFIC_CONTROL_REMINDER = (
    "Please click on resume button if you'd like to continue, or start a new task."
)

# Define a prefix for inter-agent task messages
INTER_AGENT_TASK_PREFIX = "INTER_AGENT_TASK::"


class AgentController:
    id: str # Unique ID for this controller instance, e.g., session_id-AgentName
    agent: Agent
    max_iterations: int
    event_stream: "EventStreamType" # The specific event stream this controller is bound to
    state: State
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    parent_controller: 'AgentController | None' = None # For original AgentDelegateAction
    delegate_controller: 'AgentController | None' = None # For original AgentDelegateAction

    # For the new inter-agent delegation (Phase 2)
    # This AgentController might need a way to access other top-level AgentControllers
    # This could be passed in during __init__ from AgentSession, or retrieved via a shared registry.
    # For now, we'll assume AgentSession will inject this if needed, or AgentController will have a method
    # to request another controller's stream from a central place (AgentSession being the likely candidate).
    # Let's call this `other_agent_streams` for now, to be populated by AgentSession.
    other_agent_streams: Dict[str, "EventStreamType"]

    _pending_action: Action | None = None
    _pending_plan_action: PlanAction | None = None  # NEW: Track pending plan actions
    _closed: bool = False
    filter_out: ClassVar[tuple[type[Event], ...]] = (
        NullAction,
        NullObservation,
        ChangeAgentStateAction,
        AgentStateChangedObservation,
    )
    _cached_first_user_message: MessageAction | None = None

    def __init__(
        self,
        agent: Agent,
        event_stream: "EventStreamType", # Controller gets its own specific stream
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        sid: str | None = None, # This sid is now the unique controller ID
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False, # For original AgentDelegateAction sub-delegates
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
        # For Phase 2: to allow this controller to send tasks to other top-level agents
        other_agent_streams: Dict[str, "EventStreamType"] | None = None
    ):
        self.id = sid or event_stream.sid # sid should be unique controller ID
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate # True if this is a sub-delegate of another controller

        self.event_stream = event_stream # This controller's dedicated event stream
        self.other_agent_streams = other_agent_streams if other_agent_streams is not None else {} # For sending tasks to other agents
        self._waiting_on_delegate = False        # ← new flag
        
        # An AgentController only subscribes to its OWN event stream.
        # The is_delegate flag is for the *original* delegation mechanism where a sub-delegate
        # doesn't re-subscribe because its events are part of the parent's stream.
        # Top-level controllers (Planner, Executor) are NOT delegates in that sense.
        if not self.is_delegate: # Only non-sub-delegates subscribe
            # Callback_id should be unique for this controller's subscription to its own stream
            # Using the controller's unique id (self.id) is appropriate here.
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id
            )
            logger.info(f"AgentController {self.id} for agent {self.agent.name} subscribed to its event stream {self.event_stream.agent_name}")

        # state from the previous session, state from a parent agent, or a fresh state
        self.set_initial_state(
            state=initial_state,
            max_iterations=max_iterations,
            confirmation_mode=confirmation_mode,
        )
        self.max_budget_per_task = max_budget_per_task
        self.agent_to_llm_config = agent_to_llm_config if agent_to_llm_config else {}
        self.agent_configs = agent_configs if agent_configs else {}
        self._initial_max_iterations = max_iterations
        self._initial_max_budget_per_task = max_budget_per_task

        # stuck helper
        self._stuck_detector = StuckDetector(self.state)
        self.status_callback = status_callback

        # replay-related
        self._replay_manager = ReplayManager(replay_events)


    async def close(self, set_stop_state=True) -> None:
        if self._closed: return # Avoid double-closing

        logger.info(f"Closing AgentController {self.id} for agent {self.agent.name}...")

        # Handle original delegate type closing
        if self.delegate_controller is not None:
            await self.delegate_controller.close(set_stop_state=set_stop_state) # Pass down set_stop_state
            self.delegate_controller = None # Clear reference
        elif set_stop_state and self.get_agent_state() not in [AgentState.STOPPED, AgentState.ERROR, AgentState.FINISHED, AgentState.REJECTED]:
            # Only set to stopped if not already in a terminal state by its own accord
            await self.set_agent_state_to(AgentState.STOPPED)

        # we made history, now is the time to rewrite it!
        # the final state.history will be used by external scripts like evals, tests, etc.
        # history will need to be complete WITH delegates events
        # like the regular agent history, it does not include:
        # - 'hidden' events, events with hidden=True
        # - backend events (the default 'filtered out' types, types in self.filter_out)
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else self.event_stream.get_latest_event_id() # Use its own stream
        )
        # Ensure history is loaded before trying to access it, especially if it wasn't fully initialized
        if not self.state.history and end_id >= start_id : # Only load if history is empty and there are events
             self._init_history() #This ensures state.history is populated

        self.state.history = list(
            self.event_stream.get_events( # Get events from its own stream
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )

        # unsubscribe from the event stream
        # only the root parent controller subscribes to the event stream
        if not self.is_delegate: # Only non-sub-delegates unsubscribe
            try:
                if not self.event_stream._closed:
                    self.event_stream.unsubscribe(EventStreamSubscriber.AGENT_CONTROLLER, self.id)
                    logger.info(f"AgentController {self.id} for agent {self.agent.name} unsubscribed from its event stream.")
                else:
                    logger.warning(f"AgentController {self.id}: Did not unsubscribe because event stream was already closed.")
            except Exception as e:
                logger.error(f"Error unsubscribing controller {self.id} from stream {self.event_stream.agent_name}: {e}")

        self._closed = True
        logger.info(f"AgentController {self.id} for agent {self.agent.name} closed.")


    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        message = f'[Agent Controller {self.id} ({self.agent.name})] {message}'
        if extra is None: extra = {}
        extra_merged = {'session_id': self.id, 'agent_name': self.agent.name, **extra}
        getattr(logger, level)(message, extra=extra_merged, stacklevel=2)

    def update_state_before_step(self):
        self.state.iteration += 1
        self.state.local_iteration += 1

    async def update_state_after_step(self):
        # update metrics especially for cost. Use deepcopy to avoid it being modified by agent._reset()
        self.state.local_metrics = copy.deepcopy(self.agent.llm.metrics)

    async def _react_to_exception(self, e: Exception):
        # Store the error reason before setting the agent state
        self.state.last_error = f'{type(e).__name__}: {str(e)}'
        logger.error(f"AgentController {self.id} ({self.agent.name}) reacting to exception: {self.state.last_error}", exc_info=True)

        if self.status_callback is not None:
            err_id = ''
            if isinstance(e, AuthenticationError): err_id = 'STATUS$ERROR_LLM_AUTHENTICATION'
            elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)): err_id = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
            elif isinstance(e, InternalServerError): err_id = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
            elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e): err_id = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
            elif isinstance(e, RateLimitError):
                await self.set_agent_state_to(AgentState.RATE_LIMITED)
                return
            if err_id: self.state.last_error = err_id # Overwrite generic error with specific ID for status message
            self.status_callback('error', err_id or f"AGENT_ERROR_{type(e).__name__.upper()[:20]}", self.state.last_error)

        # Set the agent state to ERROR after storing the reason
        await self.set_agent_state_to(AgentState.ERROR)

    def step(self):
        asyncio.create_task(self._step_with_exception_handling())

    async def _step_with_exception_handling(self):
        try:
            await self._step()
        except Exception as e:
            self.log('error', f'Error while running agent ({self.agent.name}): {e}. Traceback: {traceback.format_exc()}')
            reported_error = e
            if not isinstance(e, (Timeout, APIError, BadRequestError, NotFoundError, InternalServerError, AuthenticationError, RateLimitError, LLMContextWindowExceedError)):
                reported_error = RuntimeError(f'There was an unexpected error in {self.agent.name}: {e.__class__.__name__}.')
            await self._react_to_exception(reported_error)

    def should_step(self, event: Event, originating_stream: "EventStreamType") -> bool: # Added originating_stream
        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None: # Original sub-delegate active
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER: return True
            if isinstance(event, MessageAction) and self.get_agent_state() != AgentState.AWAITING_USER_INPUT: return True
            if isinstance(event, AgentDelegateAction): return True # Original delegate action
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction):
                logger.info("🔍plan_debugging: should_step is True due to PlanResponseAction.")
                return True
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            return False
        if isinstance(event, Observation):
            if isinstance(event, AgentDelegateObservation): return True # Result from original sub-delegate
            # For Phase 2: InterAgentDelegateObservation would trigger a step in the original delegator
            if isinstance(event, InterAgentDelegateObservation) and event.original_delegator_agent_name == self.agent.name: return True
            if isinstance(event, NullObservation) and event.cause is not None and event.cause > 0: return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)): return False
            return True
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        # This is the callback for this controller's OWN event stream.
        # originating_stream will be self.event_stream here.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) received event (id={event.id}, type={type(event).__name__}) from its stream {originating_stream.agent_name}")

        # Handle original sub-delegation first
        if self.delegate_controller is not None:
            delegate_state = self.delegate_controller.get_agent_state()
            if delegate_state not in (AgentState.FINISHED, AgentState.ERROR, AgentState.REJECTED):
                # Pass this controller's stream as the originating_stream for the delegate, as its events are part of this flow
                asyncio.get_event_loop().run_until_complete(self.delegate_controller._on_event(event, self.event_stream))
                return
            else:
                asyncio.get_event_loop().run_until_complete(self.end_delegate())
                # After ending a delegate, the parent might need to react to the AgentDelegateObservation.
                # The _on_event call below will handle this if `event` was that observation.

        # Process event for this controller
        asyncio.get_event_loop().run_until_complete(self._on_event(event, originating_stream))

    # Modified signature
    async def _on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        # Here, originating_stream is expected to be self.event_stream because this controller
        # is only subscribed to its own stream.
        if hasattr(event, 'hidden') and event.hidden: return
        await asyncio.sleep(0.01)

        # if the event is not filtered out, add it to the history
        if not any(isinstance(event, filter_type) for filter_type in self.filter_out):
            self.state.history.append(event)

        if isinstance(event, Action):
            await self._handle_action(event, originating_stream) # Pass originating_stream
        elif isinstance(event, Observation):
            await self._handle_observation(event, originating_stream) # Pass originating_stream

        # should_step also needs originating_stream for context
        if self.should_step(event, originating_stream):
            self.step()

    # Modified signature
    async def _handle_action(self, action: Action, originating_stream: "EventStreamType") -> None:
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction): await self.set_agent_state_to(action.agent_state)
        elif isinstance(action, MessageAction): await self._handle_message_action(action, originating_stream)
        elif isinstance(action, AgentDelegateAction): # Original sub-delegation
            await self.start_delegate(action) # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and 'task' in action.inputs:
                 self.event_stream.add_event(MessageAction(content='TASK: ' + action.inputs['task']), EventSource.USER)
                 await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            logger.info(f"🔍plan_debugging: Handling PlanAction. Setting state to AWAITING_USER_INPUT.")
            self.log('info', f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action
            # Plan actions require user response, so set state to awaiting input
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction  
        elif isinstance(action, PlanResponseAction):
            logger.info(f"🔍plan_debugging: Handling PlanResponseAction. Response: {action.response_type}")
            self.log('info', f"Plan response received: {action.response_type}")
            # Clear the pending plan action
            self._pending_plan_action = None
            
            if action.response_type == 'confirmed':
                self.log('info', "Plan confirmed by user, resuming execution")
                logger.info("🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING.")
            elif action.response_type == 'rejected':
                self.log('info', f"Plan rejected by user with feedback: {action.feedback}")
                logger.info(f"🔍plan_debugging: Plan rejected. Feedback: {action.feedback}. Setting agent state to RUNNING.")
                            
            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction - let ConversationMemory handle it
            return

        # PHASE 2: Handle DelegateToExistingAgentAction
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = action.task_input or {} # Ensure it's a dict
            self.log('info', f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}")
            self._waiting_on_delegate = True
            target_stream = self.other_agent_streams.get(target_agent_name)
            if target_stream:
                # Construct a message for the target agent
                # Include original delegator name and a clear task description
                # Using a structured approach like JSON within the content might be more robust
                # For now, prefix and simple concatenation.
                task_description = task_input_for_target.get('task', str(task_input_for_target))
                
                # Create the payload for the inter-agent task message
                inter_agent_task_payload = {
                    "original_delegator_agent_name": self.agent.name,
                    "task_details": task_input_for_target # Pass the whole dict
                }
                # Serialize the payload to a string (e.g., JSON) to embed in MessageAction content
                try:
                    content_for_target = f"{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}"
                except TypeError as e:
                    self.log('error', f"Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}")
                    self.event_stream.add_event(ErrorObservation(content=f"Failed to serialize task for {target_agent_name}: {e}"), EventSource.AGENT)
                    return

                delegated_task_action = MessageAction(content=content_for_target)
                
                target_stream.add_event(delegated_task_action, EventSource.USER) # Source is AGENT as this controller initiates it
                self.log('info', f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).")
                
                # Log a thought or observation in the current agent's (Planner's) stream
                think_content = f"Delegated task to {target_agent_name}. Details: {task_description[:100]}{'...' if len(task_description)>100 else ''}"
                self.log('info', f"Think_content")                
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)
                # Optionally, change state to AWAITING_DELEGATE_RESPONSE or similar
                # await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT) # Or a new custom state
            else:
                error_msg = f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                self.log('error', error_msg)
                self.event_stream.add_event(ErrorObservation(content=error_msg, cause=action.id), EventSource.AGENT)
            return

        elif isinstance(action, AgentFinishAction):
            # Check if this agent was working on a task delegated by another top-level agent
            if self.state.delegated_by_agent_name:
                self.log('info', f"Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.")
                original_delegator_stream = self.other_agent_streams.get(self.state.delegated_by_agent_name)
                if original_delegator_stream:
                    inter_agent_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {},
                        content=f"Task completed by {self.agent.name}. Outputs: {action.outputs}"
                    )
                    inter_agent_obs._cause = action.id # Link to the FinishAction
                    original_delegator_stream.add_event(inter_agent_obs, EventSource.AGENT)
                    self.log('info', f"Sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name}'s stream.")
                else:
                    self.log('error', f"Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results.")
                
                # Reset the delegation marker for this agent's state
                self.state.delegated_by_agent_name = None 
            
            # Proceed with normal finish for this agent's controller
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.FINISHED)
        elif isinstance(action, AgentRejectAction):
            # Similar logic for rejection if it was an inter-agent task
            if self.state.delegated_by_agent_name:
                self.log('info', f"Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.")
                original_delegator_stream = self.other_agent_streams.get(self.state.delegated_by_agent_name)
                if original_delegator_stream:
                    # Create a specific observation or use ErrorObservation for rejection feedback
                    rejection_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {"error": "Task rejected by delegate"},
                        content=f"Task rejected by {self.agent.name}. Reason: {action.outputs.get('reason', 'No specific reason given.')}"
                    )
                    rejection_obs._cause = action.id
                    original_delegator_stream.add_event(rejection_obs, EventSource.AGENT)
                    self.log('info', f"Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name}'s stream.")
                self.state.delegated_by_agent_name = None

            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)

    # Modified signature
    async def _handle_observation(self, observation: Observation, originating_stream: "EventStreamType") -> None:
        # originating_stream is this controller's own stream.
        obs_to_print = copy.deepcopy(observation)
        # Ensure agent and llm config are available before trying to access max_message_chars
        if self.agent and self.agent.llm and self.agent.llm.config and \
           len(obs_to_print.content) > self.agent.llm.config.max_message_chars:
            obs_to_print.content = truncate_content(obs_to_print.content, self.agent.llm.config.max_message_chars)
        # Use info level if LOG_ALL_EVENTS is set
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(obs_to_print), extra={'msg_type': 'OBSERVATION'})

        if observation.llm_metrics: self.agent.llm.metrics.merge(observation.llm_metrics)

        # this happens for runnable actions and microagent actions
        if self._pending_action and self._pending_action.id == observation.cause:
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION: return
            self._pending_action = None
            if self.state.agent_state == AgentState.USER_CONFIRMED: await self.set_agent_state_to(AgentState.RUNNING)
            if self.state.agent_state == AgentState.USER_REJECTED: await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return
        elif isinstance(observation, ErrorObservation):
            if self.state.agent_state == AgentState.ERROR: self.state.metrics.merge(self.state.local_metrics)

        # PHASE 2: Handle InterAgentDelegateObservation if this controller was the original delegator
        elif isinstance(observation, InterAgentDelegateObservation):
            # This controller (e.g., Planner) is receiving a result from an agent it delegated to (e.g., Executor)
            if observation.original_delegator_agent_name == self.agent.name:
                self.log('info', f"Received InterAgentDelegateObservation from {observation.delegated_agent_name}. Outputs: {observation.outputs}")
                # The observation is already in history via _on_event.
                # The Planner agent will see this in its next step.
                # Ensure Planner is in a state to process this.
                self._waiting_on_delegate = False
                if self.get_agent_state() != AgentState.RUNNING:
                    await self.set_agent_state_to(AgentState.RUNNING) 
            # else: This observation is for some other delegator, this controller instance ignores it.
            # This should not happen if events are correctly routed only to the relevant controller's on_event.

    # Modified signature
    async def _handle_message_action(self, action: MessageAction, originating_stream: "EventStreamType") -> None:
        # First, check if this is an inter-agent task, regardless of source
        is_delegated_task = action.content and action.content.startswith(INTER_AGENT_TASK_PREFIX)
        recall_query = action.content

        if is_delegated_task:
            self.log('info', f"Received an inter-agent task: {action.content}")
            try:
                payload_str = action.content[len(INTER_AGENT_TASK_PREFIX):]
                payload = json.loads(payload_str)
                original_delegator = payload.get("original_delegator_agent_name")
                task_details = payload.get("task_details")

                if original_delegator and task_details:
                    self.state.delegated_by_agent_name = original_delegator
                    # Extract a better query for the recall action
                    recall_query = task_details.get("task", action.content)
                    self.log('info', f"Task delegated from {original_delegator}. Details: {task_details}. Setting agent to RUNNING.")
                    self.event_stream.add_event(AgentThinkObservation(content=f"Received delegated task from {original_delegator}. Task: {str(task_details)[:100]}..."), EventSource.AGENT)
                    if self.get_agent_state() != AgentState.RUNNING:
                        await self.set_agent_state_to(AgentState.RUNNING)
                else:
                    self.log('error', f"Malformed inter-agent task payload: {payload_str}")
                    self.event_stream.add_event(ErrorObservation(content="Malformed inter-agent task received."), EventSource.AGENT)

            except (json.JSONDecodeError, TypeError) as e:
                self.log('error', f"Failed to decode or process JSON from inter-agent task: {action.content}. Error: {e}")
                self.event_stream.add_event(ErrorObservation(content="Failed to decode or process inter-agent task message."), EventSource.AGENT)

        # Second, decide if a recall is needed based on the source
        if action.source == EventSource.USER:
            log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
            self.log(log_level, str(action), extra={'msg_type': 'ACTION', 'event_source': EventSource.USER})
            
            # Extend max iterations when the user sends a message (only in non-headless mode)
            if self._initial_max_iterations is not None and not self.headless_mode:
                self.state.max_iterations = (
                    self.state.iteration + self._initial_max_iterations
                )
                if self.state.traffic_control_state in (TrafficControlState.THROTTLING, TrafficControlState.PAUSED):
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                self.log('debug', f'Extended max iterations to {self.state.max_iterations}')

            # Determine recall type
            first_user_msg = self._first_user_message(originating_stream)
            is_first = action.id == first_user_msg.id if first_user_msg else False
            recall_type = (
                RecallType.WORKSPACE_CONTEXT
                if is_first
                else RecallType.KNOWLEDGE
            )

            # Trigger recall
            recall_action = RecallAction(query=recall_query, recall_type=recall_type)
            self._pending_action = recall_action
            self.event_stream.add_event(recall_action, EventSource.USER)

            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)

        elif action.source == EventSource.AGENT:
            # If it was a delegated task, we already handled it.
            # Now handle regular agent-to-self messages that are NOT delegated tasks.
            if self._waiting_on_delegate and action.wait_for_response:
                action.wait_for_response = False    # ← neutralise the flag
            
            if not is_delegated_task:
                recall_action = RecallAction(query=action.content, recall_type=RecallType.KNOWLEDGE)
                self._pending_action = recall_action
                self.event_stream.add_event(recall_action, EventSource.AGENT)

            # Handle wait_for_response for all agent messages
            if action.wait_for_response:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)

    def _reset(self) -> None:
        # Runnable actions need an Observation
        # make sure there is an Observation with the tool call metadata to be recognized by the agent
        # otherwise the pending action is found in history, but it's incomplete without an obs with tool result
        if self._pending_action and hasattr(self._pending_action, 'tool_call_metadata'):
            # find out if there already is an observation with the same tool call metadata
            found_observation = False
            for event_item in self.state.history:
                if (
                    isinstance(event_item, Observation)
                    and event_item.tool_call_metadata
                    == self._pending_action.tool_call_metadata
                ):
                    found_observation = True; break
            # make a new ErrorObservation with the tool call metadata
            if not found_observation:
                obs = ErrorObservation(content='The action has not been executed.')
                obs.tool_call_metadata = self._pending_action.tool_call_metadata
                obs._cause = self._pending_action.id # type: ignore[attr-defined]
                self.event_stream.add_event(obs, EventSource.AGENT) # Add to its own stream

        # NOTE: RecallActions don't need an ErrorObservation upon reset, as long as they have no tool calls

        # reset the pending action, this will be called when the agent is STOPPED or ERROR
        self._pending_action = None
        self._pending_plan_action = None  # NEW: Reset pending plan action
        self.agent.reset()
        # Reset inter-agent delegation state upon a full reset for this controller
        self.state.delegated_by_agent_name = None


    async def set_agent_state_to(self, new_state: AgentState) -> None:
        if new_state == self.state.agent_state: return
        self.log('info', f'Setting agent({self.agent.name}) state from {self.state.agent_state} to {new_state}')

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            # sync existing metrics BEFORE resetting the agent
            await self.update_state_after_step()
            self.state.metrics.merge(self.state.local_metrics)
            self._reset()
        elif new_state == AgentState.RUNNING and self.state.agent_state == AgentState.PAUSED and \
                 self.state.traffic_control_state == TrafficControlState.THROTTLING:
            # user intends to interrupt traffic control and let the task resume temporarily
            self.state.traffic_control_state = TrafficControlState.PAUSED
            # User has chosen to deliberately continue - lets double the max iterations
            if self.state.iteration is not None and self.state.max_iterations is not None and \
               self._initial_max_iterations is not None and not self.headless_mode:
                if self.state.iteration >= self.state.max_iterations: self.state.max_iterations += self._initial_max_iterations

            if self.state.metrics.accumulated_cost is not None and self.max_budget_per_task is not None and \
               self._initial_max_budget_per_task is not None:
                if self.state.metrics.accumulated_cost >= self.max_budget_per_task: self.max_budget_per_task += self._initial_max_budget_per_task
        elif self._pending_action is not None and new_state in (AgentState.USER_CONFIRMED, AgentState.USER_REJECTED):
            if hasattr(self._pending_action, 'thought'): self._pending_action.thought = '' 
            confirmation_status = ActionConfirmationStatus.CONFIRMED if new_state == AgentState.USER_CONFIRMED else ActionConfirmationStatus.REJECTED
            # Ensure confirmation_state attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, 'confirmation_state'):
                self._pending_action.confirmation_state = confirmation_status 
            # Ensure _id attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, '_id'):
                 self._pending_action._id = None 
            self.event_stream.add_event(self._pending_action, EventSource.AGENT) # Add to its own stream

        self.state.agent_state = new_state

        # Create observation with reason field if it's an error state
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        # Add AgentStateChangedObservation to its own stream
        self.event_stream.add_event(AgentStateChangedObservation('', self.state.agent_state, reason), EventSource.ENVIRONMENT)

    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # This is for the original AgentDelegateAction (sub-tasking within the same controller context conceptually)
    async def start_delegate(self, action: AgentDelegateAction) -> None:
        logger.info(f"Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent}")
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            logger.error(f'Failed to get agent class for sub-delegate {action.agent}: {e}')
            self.event_stream.add_event(ErrorObservation(content=f'Failed to sub-delegate to agent {action.agent}: {e}'), EventSource.AGENT)
            return

        try:
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            llm_config = self.agent_to_llm_config.get(action.agent, self.agent.llm.config)
            llm = LLM(config=llm_config, retry_listener=self._notify_on_llm_retry)

            delegate_agent_instance_args = {'llm': llm, 'config': agent_config}
            if action.role:
                try: delegate_agent_instance = agent_cls(**delegate_agent_instance_args, role=action.role)
                except TypeError:
                    logger.warning(f"Agent class {agent_cls.__name__} does not accept 'role'. Creating without it for sub-delegation.")
                    delegate_agent_instance = agent_cls(**delegate_agent_instance_args)
            else:
                delegate_agent_instance = agent_cls(**delegate_agent_instance_args)

            # Sub-delegate state
            delegate_state = State(
                session_id=self.id, # Sub-delegate shares session_id concept for state file, but operates on parent's stream
                agent_name=delegate_agent_instance.name, # Set agent name for sub-delegate's state
                inputs=action.inputs or {},
                local_iteration=0,
                iteration=self.state.iteration, # Global iteration continues
                max_iterations=self.state.max_iterations,
                delegate_level=self.state.delegate_level + 1,
                metrics=self.state.metrics, # Shared global metrics
                # Sub-delegate starts from the current tip of the PARENT'S stream
                start_id=self.event_stream.get_latest_event_id() + 1,
            )

            # Create the sub-delegate controller. It uses the PARENT'S event stream.
            # Its is_delegate=True flag prevents it from re-subscribing.
            self.delegate_controller = AgentController(
                sid=f"{self.id}-subdelegate-{action.agent.replace('Agent','')}-{delegate_state.delegate_level}", # Unique ID for sub-delegate controller
                agent=delegate_agent_instance,
                event_stream=self.event_stream, # IMPORTANT: Sub-delegate uses parent's stream
                max_iterations=self.state.max_iterations,
                max_budget_per_task=self.max_budget_per_task,
                agent_to_llm_config=self.agent_to_llm_config,
                agent_configs=self.agent_configs,
                initial_state=delegate_state,
                is_delegate=True, # Mark as a sub-delegate
                headless_mode=self.headless_mode,
                status_callback=self.status_callback,
                other_agent_streams=self.other_agent_streams # Pass along for consistency, though sub-delegate might not use it
            )
            self.delegate_controller.parent_controller = self # Link back to parent
            logger.info(f"Controller {self.id} successfully created sub-delegate controller: {self.delegate_controller.id} for agent {delegate_agent_instance.name}")

        except Exception as e:
            logger.error(f'Failed to create sub-delegate agent controller for {action.agent}: {e}', exc_info=True)
            self.event_stream.add_event(ErrorObservation(content=f'Failed to create sub-delegate for {action.agent}: {e}'), EventSource.AGENT)
            self.delegate_controller = None # Ensure it's None on failure

    # For original AgentDelegateAction (sub-tasking)
    async def end_delegate(self) -> None:
        if self.delegate_controller is None:
            logger.warning(f"Controller {self.id} ({self.agent.name}) attempted to end sub-delegate, but no sub-delegate exists.")
            return

        delegate_agent_name = self.delegate_controller.agent.name if self.delegate_controller.agent else "UnknownSubDelegate"
        delegate_final_state = self.delegate_controller.get_agent_state()
        logger.info(f"Controller {self.id} ({self.agent.name}) ending sub-delegate ({delegate_agent_name}) with state: {delegate_final_state}")
        # sync iteration counter
        self.state.iteration = self.delegate_controller.state.iteration
        # graceful close of delegate controller
        try:
            await self.delegate_controller.close(set_stop_state=False) # Don't let delegate set its own final STOPPED state, parent controls flow
        except Exception as e: logger.error(f'Error closing sub-delegate: {e}')

        obs_content = f"Sub-delegate {delegate_agent_name} finished."
        delegate_outputs = {}
        if self.delegate_controller.state: # Check if state exists
            delegate_outputs = self.delegate_controller.state.outputs or {}
            if delegate_outputs:
                obs_content += f" Outputs: {delegate_outputs}"

        # Observation goes to the parent's (this controller's) stream
        obs = AgentDelegateObservation(outputs=delegate_outputs, content=obs_content)
        obs._cause = self.delegate_controller.state.history[-1].id if self.delegate_controller.state.history else None # Link to last action of delegate

        # Reset sub-delegate refs *before* processing the observation that might trigger a new step
        self.delegate_controller = None
        # Parent controller processes the observation from the sub-delegate
        await self._on_event(obs, self.event_stream)
        logger.info(f"Controller {self.id} ({self.agent.name}) processed sub-delegate completion. Parent can resume.")

    async def _step(self) -> None:
        logger.info(f"🔍plan_debugging: Entering _step. Agent state: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}, pending_action: {self._pending_action is not None}")
        if self.get_agent_state() != AgentState.RUNNING or self._waiting_on_delegate: return
        
        if self._pending_action: return

        self.log('info', f'LEVEL {self.state.delegate_level} LOCAL_STEP {self.state.local_iteration} GLOBAL_STEP {self.state.iteration}', extra={'msg_type': 'STEP'})

        stop_step = False
        if self.state.iteration >= self.state.max_iterations:
            stop_step = await self._handle_traffic_control('iteration', self.state.iteration, self.state.max_iterations)
        if self.max_budget_per_task is not None and self.state.metrics.accumulated_cost > self.max_budget_per_task:
            stop_step = await self._handle_traffic_control('budget', self.state.metrics.accumulated_cost, self.max_budget_per_task)
        if stop_step:
            logger.warning(f"Agent {self.agent.name} stopping due to traffic control.")
            return

        if self._is_stuck():
            await self._react_to_exception(AgentStuckInLoopError(f'Agent {self.agent.name} got stuck in a loop'))
            return

        self.update_state_before_step()
        action_from_agent: Action = NullAction()

        if self._replay_manager.should_replay():
            # in replay mode, we don't let the agent to proceed
            # instead, we replay the action from the replay trajectory
            action_from_agent = self._replay_manager.step()
        else:
            try:
                action_from_agent = self.agent.step(self.state)
                if action_from_agent is None: raise LLMNoActionError('No action was returned by agent.step')
                setattr(action_from_agent, '_source', EventSource.AGENT) # Ensure source is set
            except (
                LLMMalformedActionError,
                LLMNoActionError,
                LLMResponseError,
                FunctionCallValidationError,
                FunctionCallNotExistsError,
            ) as e:
                self.event_stream.add_event(
                    ErrorObservation(content=str(e)),
                    EventSource.AGENT,
                )
                return
            except (ContextWindowExceededError, BadRequestError, OpenAIError) as e:
                # FIXME: this is a hack until a litellm fix is confirmed
                # Check if this is a nested context window error
                # We have to rely on string-matching because LiteLLM doesn't consistently
                # wrap the failure in a ContextWindowExceededError
                error_str = str(e).lower()
                if (
                    'contextwindowexceedederror' in error_str
                    or 'prompt is too long' in error_str
                    or 'input length and `max_tokens` exceed context limit' in error_str
                    or isinstance(e, ContextWindowExceededError)
                ):
                    if self.agent.config and self.agent.config.enable_history_truncation:
                        self._handle_long_context_error()
                        return
                    else: raise LLMContextWindowExceedError(message=str(e)) # Raise with original message
                else: raise e

        if hasattr(action_from_agent, 'runnable') and action_from_agent.runnable:
            if self.state.confirmation_mode and type(action_from_agent) in (CmdRunAction, IPythonRunCellAction):
                if hasattr(action_from_agent, 'confirmation_state'):
                    action_from_agent.confirmation_state = ActionConfirmationStatus.AWAITING_CONFIRMATION
            self._pending_action = action_from_agent

        if not isinstance(action_from_agent, NullAction):
            if hasattr(action_from_agent, 'confirmation_state') and action_from_agent.confirmation_state == ActionConfirmationStatus.AWAITING_CONFIRMATION:
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)

            # Create and log metrics for frontend display
            self._prepare_metrics_for_frontend(action_from_agent)

            self.event_stream.add_event(action_from_agent, getattr(action_from_agent, '_source', EventSource.AGENT))

        await self.update_state_after_step()

        log_level = 'info' if LOG_ALL_EVENTS else 'debug'
        self.log(log_level, str(action_from_agent), extra={'msg_type': 'ACTION'})

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        if self.status_callback: self.status_callback('info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries}')

    async def _handle_traffic_control(self, limit_type: str, current_value: float, max_value: float) -> bool:
        """Handles agent state after hitting the traffic control limit.

        Args:
            limit_type (str): The type of limit that was hit.
            current_value (float): The current value of the limit.
            max_value (float): The maximum value of the limit.
        """
        stop_step = False
        if self.state.traffic_control_state == TrafficControlState.PAUSED:
            self.log('debug', 'Hitting traffic control, temporarily resume upon user request')
            self.state.traffic_control_state = TrafficControlState.NORMAL
        else:
            self.state.traffic_control_state = TrafficControlState.THROTTLING
            current_str, max_str = (str(int(current_value)), str(int(max_value))) if limit_type == 'iteration' else (f'{current_value:.2f}', f'{max_value:.2f}')
            error_message = f'Agent {self.agent.name} reached maximum {limit_type}. Current: {current_str}, Max: {max_str}.'
            if self.headless_mode: error_message += ' (headless mode)'
            await self._react_to_exception(RuntimeError(error_message))
            stop_step = True
        return stop_step

    def get_state(self) -> State:
        """Returns the current running state object.

        Returns:
            State: The current state object.
        """
        return self.state

    def set_initial_state(self, state: State | None, max_iterations: int, confirmation_mode: bool = False) -> None:
        """Sets the initial state for the agent, either from the previous session, or from a parent agent, or by creating a new one.

        Args:
            state: The state to initialize with, or None to create a new state.
            max_iterations: The maximum number of iterations allowed for the task.
            confirmation_mode: Whether to enable confirmation mode.
        """
        # state can come from:
        # - the previous session, in which case it has history
        # - from a parent agent, in which case it has no history
        # - None / a new state

        # If state is None, we create a brand new state and still load the event stream so we can restore the history
        if state is None:
            self.state = State(
                session_id=self.id, # Use controller's unique ID as session_id for its state
                agent_name=self.agent.name, # Set agent_name here
                inputs={},
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
            )
            self.state.start_id = 0
            self.log('debug', f'Created new state for {self.agent.name}. start_id: {self.state.start_id}')
        else:
            self.state = state
            # Ensure agent_name is set, especially if restoring a state from an older version
            if not hasattr(self.state, 'agent_name') or not self.state.agent_name:
                 self.state.agent_name = self.agent.name 
            if self.state.start_id <= -1: self.state.start_id = 0
            self.log('debug', f'Restored state for {self.agent.name}. Initializing history from event {self.state.start_id}')
        
        # Ensure new fields from State are present if loading older pickled state
        if not hasattr(self.state, 'delegated_by_agent_name'):
            self.state.delegated_by_agent_name = None

        # Always load from the event stream to avoid losing history
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed: logger.warning(f"Getting trajectory for controller {self.id} ({self.agent.name}) that isn't closed. History might be incomplete.")
        return [event_to_trajectory(event, include_screenshots) for event in self.state.history]

    def _init_history(self) -> None:
        """Initializes the agent's history from the event stream.

        The history is a list of events that:
        - Excludes events of types listed in self.filter_out
        - Excludes events with hidden=True attribute
        - For delegate events (between AgentDelegateAction and AgentDelegateObservation):
            - Excludes all events between the action and observation
            - Includes the delegate action and observation themselves

        The history is loaded in two parts if truncation_id is set:
        1. First user message from start_id onwards
        2. Rest of history from truncation_id to the end

        Otherwise loads normally from start_id.
        """
        # define range of events to fetch
        # delegates start with a start_id and initially won't find any events
        # otherwise we're restoring a previous session
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use this controller's specific event_stream
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = self.state.end_id if self.state.end_id >= 0 else latest_event_id_on_stream
        
        # Additional check: if latest_event_id_on_stream is -1 (empty stream), end_id should reflect that.
        if latest_event_id_on_stream == -1 : # Event.INVALID_ID is -1
            end_id = -1 # Ensure end_id is also -1 for an empty stream

        # sanity check
        if start_id > end_id + 1 and end_id != -1 : # Allow start_id=0, end_id=-1 for empty stream
            self.log('warning', f'start_id {start_id} > end_id+1 ({end_id+1}). History will be empty for {self.agent.name}.')
            self.state.history = []
            return

        events: list[Event] = []

        # If we have a truncation point, get first user message and then rest of history
        if hasattr(self.state, 'truncation_id') and self.state.truncation_id > 0:
            # Find first user message from stream
            first_user_msg = self._first_user_message(self.event_stream) # Use its own stream
            if first_user_msg: events.append(first_user_msg)

            # the rest of the events are from the truncation point
            start_id = self.state.truncation_id

        # Only attempt to get events if there are any to get
        if end_id >= start_id:
            events.extend(list(self.event_stream.get_events(
                start_id=start_id, end_id=end_id, reverse=False,
                filter_out_type=self.filter_out, filter_hidden=True
            )))

        # Filter out events between original AgentDelegateAction/Observation pairs
        # This logic applies to sub-delegation history within this controller's context.
        delegate_ranges: list[tuple[int, int]] = []
        delegate_action_ids: list[int] = []  # stack of unmatched delegate action IDs

        for evt in events:
            if isinstance(evt, AgentDelegateAction): delegate_action_ids.append(evt.id)
            elif isinstance(evt, AgentDelegateObservation) and delegate_action_ids:
                # Match with most recent unmatched delegate action
                delegate_ranges.append((delegate_action_ids.pop(), evt.id))

        if delegate_ranges:
            processed_events: list[Event] = []
            event_idx = 0
            for delegate_start_id, delegate_end_id in sorted(delegate_ranges):
                # Add events before delegate range
                while event_idx < len(events) and events[event_idx].id < delegate_start_id:
                    processed_events.append(events[event_idx]); event_idx += 1
                # Add the delegate action itself
                if event_idx < len(events) and events[event_idx].id == delegate_start_id:
                    processed_events.append(events[event_idx]); event_idx += 1
                # Skip events within the delegate range until the observation
                while event_idx < len(events) and events[event_idx].id < delegate_end_id:
                    event_idx += 1
                # Add the delegate observation itself
                if event_idx < len(events) and events[event_idx].id == delegate_end_id:
                    processed_events.append(events[event_idx]); event_idx += 1
            # Add any remaining events after last delegate range
            processed_events.extend(events[event_idx:])
            self.state.history = processed_events
        else:
            self.state.history = events

        # If history is not empty, ensure start_id is consistent with the first event in history.
        # This is crucial if truncation or filtering changed the effective start.
        if self.state.history:
            self.state.start_id = self.state.history[0].id
        elif start_id == 0 and end_id == -1: # Empty stream originally
             self.state.start_id = 0
        # else: start_id remains as is if history is empty due to filtering or non-zero start on empty section

        logger.debug(f"History initialized for {self.agent.name} with {len(self.state.history)} events. Effective start_id: {self.state.start_id}")


    def _handle_long_context_error(self) -> None:
        # When context window is exceeded, keep roughly half of agent interactions
        self.state.history = self._apply_conversation_window(self.state.history)

        # Save the ID of the first event in our truncated history for future reloading
        if self.state.history: self.state.start_id = self.state.history[0].id

        # Add an error event to trigger another step by the agent
        # Add to this controller's own stream
        self.event_stream.add_event(
            AgentCondensationObservation(
                content='Trimming prompt to meet context window limitations'
            ),
            EventSource.AGENT,
        )

    def _apply_conversation_window(self, events: list[Event]) -> list[Event]:
        """Cuts history roughly in half when context window is exceeded.

        It preserves action-observation pairs and ensures that the first user message is always included.

        The algorithm:
        1. Cut history in half
        2. Check first event in new history:
           - If Observation: find and include its Action
           - If MessageAction: ensure its related Action-Observation pair isn't split
        3. Always include the first user message

        Args:
            events: List of events to filter

        Returns:
            Filtered list of events keeping newest half while preserving pairs
        """
        if not events: return events

        # Find first user message - we'll need to ensure it's included
        # Use this controller's own stream
        first_user_msg = self._first_user_message(self.event_stream)

        # cut in half
        mid_point = max(1, len(events) // 2)
        kept_events = events[mid_point:]

        # Handle first event in truncated history
        if kept_events:
            i = 0
            while i < len(kept_events):
                first_event = kept_events[i]
                if isinstance(first_event, Observation) and first_event.cause:
                    # Find its action and include it
                    matching_action = next((e for e in reversed(events[:mid_point]) if isinstance(e, Action) and e.id == first_event.cause), None)
                    if matching_action: kept_events = [matching_action] + kept_events
                    else:
                        self.log('warning', f'Found Observation without matching Action at id={first_event.id} during truncation for {self.agent.name}.')
                        # drop this observation
                        kept_events = kept_events[1:]
                    break

                elif isinstance(first_event, MessageAction) or (isinstance(first_event, Action) and first_event.source == EventSource.USER):
                    # if it's a message action or a user action, keep it and continue to find the next event
                    i += 1; continue

                else: break # AGENT action, good starting point

        # Save where to continue from in next reload
        if kept_events: self.state.truncation_id = kept_events[0].id

        # Ensure first user message is included
        if first_user_msg and first_user_msg not in kept_events: kept_events = [first_user_msg] + kept_events

        # start_id points to first user message
        if first_user_msg: self.state.start_id = first_user_msg.id

        return kept_events

    def _is_stuck(self) -> bool:
        """Checks if the agent or its delegate is stuck in a loop.

        Returns:
            bool: True if the agent is stuck, False otherwise.
        """
        # check if delegate stuck
        if self.delegate_controller and self.delegate_controller._is_stuck(): return True # Original sub-delegate

        return self._stuck_detector.is_stuck(self.headless_mode)

    def _prepare_metrics_for_frontend(self, action: Action) -> None:
        """Create a minimal metrics object for frontend display and log it.

        To avoid performance issues with long conversations, we only keep:
        - accumulated_cost: The current total cost
        - latest token_usage: Token statistics from the most recent API call

        Args:
            action: The action to attach metrics to
        """
        metrics = Metrics(model_name=self.agent.llm.metrics.model_name)
        metrics.accumulated_cost = self.agent.llm.metrics.accumulated_cost
        if self.agent.llm.metrics.token_usages:
            latest_usage = self.agent.llm.metrics.token_usages[-1]
            metrics.add_token_usage(
                prompt_tokens=latest_usage.prompt_tokens, completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens, cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id
            )
        action.llm_metrics = metrics

        # Log the metrics information for frontend display
        log_usage: TokenUsage | None = (
            metrics.token_usages[-1] if metrics.token_usages else None
        )
        self.log('debug', f'Action metrics - cost: {metrics.accumulated_cost}, tokens (p/c/cr/cw): '
                       f'{log_usage.prompt_tokens if log_usage else 0}/{log_usage.completion_tokens if log_usage else 0}/'
                       f'{log_usage.cache_read_tokens if log_usage else 0}/{log_usage.cache_write_tokens if log_usage else 0}',
                       extra={'msg_type': 'METRICS'})

    def __repr__(self):
        return f'AgentController(id={self.id}, agent={self.agent.name}, event_stream_agent={self.event_stream.agent_name})'

    def _is_awaiting_observation(self):
        # This logic might need refinement for multi-agent if it looks at global stream state
        # For now, assumes it checks its own stream context
        for event_item in self.event_stream.get_events(reverse=True, end_id=self.event_stream.get_latest_event_id()): # Check its own stream
            if isinstance(event_item, AgentStateChangedObservation): return event_item.agent_state == AgentState.RUNNING
        return False

    # Modified to accept stream for context
    def _first_user_message(self, stream_to_check: "EventStreamType") -> MessageAction | None:
        """Get the first user message for this agent.

        For regular agents, this is the first user message from the beginning (start_id=0).
        For delegate agents, this is.
        ..
        Returns:
            MessageAction | None: The first user message, or None if no user message found
        """
        # This method should ideally check the specific stream associated with this controller
        # The cached message should also be invalidated if the stream context changes, though here it won't.
        # For simplicity, we don't cache here to always get fresh from the given stream.
        # Ensure state.start_id is valid before using it
        current_start_id = self.state.start_id if self.state.start_id >=0 else 0
        return next((e for e in stream_to_check.get_events(start_id=current_start_id) \
                       if isinstance(e, MessageAction) and e.source == EventSource.USER), None)
'''

# openhands\events\action\agent.py:-
'''
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Optional

from openhands.core.schema import ActionType
from openhands.events.action.action import Action
from openhands.events.event import RecallType

@dataclass
class ChangeAgentStateAction(Action):
    """Fake action, just to notify the client that a task state has changed."""

    agent_state: str
    thought: str = ''
    action: str = ActionType.CHANGE_AGENT_STATE

    @property
    def message(self) -> str:
        return f'Agent state changed to {self.agent_state}'



class AgentFinishTaskCompleted(Enum):
    FALSE = 'false'
    PARTIAL = 'partial'
    TRUE = 'true'


@dataclass
class AgentFinishAction(Action):
    """An action where the agent finishes the task.

    Attributes:
        final_thought (str): The message to send to the user.
        task_completed (enum): Whether the agent believes the task has been completed.
        outputs (dict): The other outputs of the agent, for instance "content".
        thought (str): The agent's explanation of its actions.
        action (str): The action type, namely ActionType.FINISH.
    """

    final_thought: str = ''
    task_completed: AgentFinishTaskCompleted | None = None
    outputs: dict[str, Any] = field(default_factory=dict)
    thought: str = ''
    action: str = ActionType.FINISH
    for_agent: bool = False

    @property
    def message(self) -> str:
        if self.thought != '':
            return self.thought
        return "All done! What's next on the agenda?"


@dataclass
class AgentThinkAction(Action):
    """An action where the agent logs a thought.

    Attributes:
        thought (str): The agent's explanation of its actions.
        action (str): The action type, namely ActionType.THINK.
    """

    thought: str = ''
    action: str = ActionType.THINK

    @property
    def message(self) -> str:
        return f'I am thinking...: {self.thought}'


@dataclass
class AgentRejectAction(Action):
    outputs: dict = field(default_factory=dict)
    thought: str = ''
    action: str = ActionType.REJECT

    @property
    def message(self) -> str:
        msg: str = 'Task is rejected by the agent.'
        if 'reason' in self.outputs:
            msg += ' Reason: ' + self.outputs['reason']
        return msg


@dataclass
class AgentDelegateAction(Action):
    agent: str
    inputs: dict
    role: str | None = None  # Optional role name when an agent exposes multiple roles
    thought: str = ''
    action: str = ActionType.DELEGATE

    @property
    def message(self) -> str:
        return f"I'm asking {self.agent} for help with this task."



@dataclass
class RecallAction(Action):
    """This action is used for retrieving content, e.g., from the global directory or user workspace."""

    recall_type: RecallType
    query: str = ''
    thought: str = ''
    action: str = ActionType.RECALL

    @property
    def message(self) -> str:
        return f'Retrieving content for: {self.query[:50]}'

    def __str__(self) -> str:
        ret = '**RecallAction**\n'
        ret += f'QUERY: {self.query[:50]}'
        return ret
    

@dataclass
class AgentOneTask(Action):
    agent: str
    inputs: dict
    thought: str = ''
    action: str = ActionType.DELEGATE
    
@dataclass
class AppIsRunning(Action):
    """Action to notify that an application is starting or stopping.
    
    Attributes:
        app_is_running (bool): True when starting, False when stopping
        port (Optional[int]): Port number (e.g., 3000)
        action (str): The action type, namely ActionType.DELEGATE
    """
    app_is_running: bool = True
    port: Optional[int] = None
    action: str = ActionType.APP_RUNNING  
    @property
    def message(self) -> str:
        if self.app_is_running and self.port:
            return f'Application started on port {self.port}'
        elif not self.app_is_running:
            return 'Application stopped'
        else:
            return 'Application status changed'
        
'''
# openhands\runtime\base.py:-
'''
import asyncio
import atexit
import copy
import json
import os
import random
import shutil
import string
import tempfile
from abc import abstractmethod
from pathlib import Path
from types import MappingProxyType
from typing import Callable, cast, List, TYPE_CHECKING
from zipfile import ZipFile

import httpx
from pydantic import SecretStr

from openhands.core.config import AppConfig, SandboxConfig
from openhands.core.exceptions import AgentRuntimeDisconnectedError
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventSource, EventStream, EventStreamSubscriber
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import Event
from openhands.events.observation import (
    AgentThinkObservation,
    CmdOutputObservation,
    ErrorObservation,
    FileReadObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import (
    PROVIDER_TOKEN_TYPE,
    ProviderHandler,
    ProviderType,
)
from openhands.microagent import (
    BaseMicroAgent,
    load_microagents_from_dir,
)
from openhands.runtime.plugins import (
    JupyterRequirement,
    PluginRequirement,
    VSCodeRequirement,
)
from openhands.runtime.utils.edit import FileEditRuntimeMixin
from openhands.utils.async_utils import (
    GENERAL_TIMEOUT,
    call_async_from_sync,
    call_sync_from_async,
)

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType # For type hinting

STATUS_MESSAGES = {
    'STATUS$STARTING_RUNTIME': 'Starting runtime...',
    'STATUS$STARTING_CONTAINER': 'Starting container...',
    'STATUS$PREPARING_CONTAINER': 'Preparing container...',
    'STATUS$CONTAINER_STARTED': 'Container started.',
    'STATUS$WAITING_FOR_CLIENT': 'Waiting for client...',
    'STATUS$SETTING_UP_WORKSPACE': 'Setting up workspace...',
}


def _default_env_vars(sandbox_config: SandboxConfig) -> dict[str, str]:
    ret = {}
    for key in os.environ:
        if key.startswith('SANDBOX_ENV_'):
            sandbox_key = key.removeprefix('SANDBOX_ENV_')
            ret[sandbox_key] = os.environ[key]
    if sandbox_config.enable_auto_lint:
        ret['ENABLE_AUTO_LINT'] = 'true'
    return ret


class Runtime(FileEditRuntimeMixin):
    """The runtime is how the agent interacts with the external environment.
    This includes a bash sandbox, a browser, and filesystem interactions.

    sid is the session id, which is used to identify the current user session.
    """

    sid: str
    config: AppConfig
    initial_env_vars: dict[str, str]
    attach_to_existing: bool
    status_callback: Callable | None
    event_streams: List["EventStreamType"]

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"], # Changed from single EventStream to List[EventStream]
        user_id: str | None,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = False,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
    ):
        self.sid = sid
        self.event_streams = event_streams # Store the list of event streams
        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription, e.g., runtime-KooderAgent
            # Ensure agent_name is not None for this to be fully unique, or use index as fallback.
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.RUNTIME.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.RUNTIME, self.on_event, callback_id
            )
            logger.info(f"Runtime subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        self.plugins = (
            copy.deepcopy(plugins) if plugins is not None and len(plugins) > 0 else []
        )
        # add VSCode plugin if not in headless mode
        if not headless_mode:
            self.plugins.append(VSCodeRequirement())

        self.status_callback = status_callback
        self.attach_to_existing = attach_to_existing

        self.config = copy.deepcopy(config)
        atexit.register(self.close)

        self.initial_env_vars = _default_env_vars(config.sandbox)
        if env_vars is not None:
            self.initial_env_vars.update(env_vars)

        self.provider_handler = ProviderHandler(
            provider_tokens=git_provider_tokens
            or cast(PROVIDER_TOKEN_TYPE, MappingProxyType({})),
            # external_auth_id=user_id,
            # external_token_manager=True,
        )
        raw_env_vars: dict[str, str] = call_async_from_sync(
            self.provider_handler.get_env_vars, GENERAL_TIMEOUT, True, None, False
        )
        self.initial_env_vars.update(raw_env_vars)

        self._vscode_enabled = any(
            isinstance(plugin, VSCodeRequirement) for plugin in self.plugins
        )

        # Load mixins
        FileEditRuntimeMixin.__init__(
            self, enable_llm_editor=config.get_agent_config().codeact_enable_llm_editor
        )

        self.user_id = user_id

        # TODO: remove once done debugging expired github token
        self.prev_token: SecretStr | None = None

    def setup_initial_env(self) -> None:
        if self.attach_to_existing:
            return
        logger.debug(f'Adding env vars: {list(self.initial_env_vars.keys())}') # Log keys only for security
        self.add_env_vars(self.initial_env_vars)
        if self.config.sandbox.runtime_startup_env_vars:
            self.add_env_vars(self.config.sandbox.runtime_startup_env_vars)

    def close(self) -> None:
        """
        This should only be called by conversation manager or closing the session.
        If called for instance by error handling, it could prevent recovery.
        """
        pass

    @classmethod
    async def delete(cls, conversation_id: str) -> None:
        pass

    def log(self, level: str, message: str) -> None:
        message = f'[runtime {self.sid}] {message}'
        getattr(logger, level)(message, stacklevel=2)

    def send_status_message(self, message_id: str):
        """Sends a status message if the callback function was provided."""
        if self.status_callback:
            msg = STATUS_MESSAGES.get(message_id, '')
            self.status_callback('info', message_id, msg)

    def send_error_message(self, message_id: str, message: str):
        if self.status_callback:
            self.status_callback('error', message_id, message)

    # ====================================================================

    def add_env_vars(self, env_vars: dict[str, str]) -> None:
        env_vars_upper = {key.upper(): value for key, value in env_vars.items()}
        logger.debug(f"Adding env vars to runtime: {list(env_vars_upper.keys())}") # Log keys

        # Add env vars to the IPython shell (if Jupyter is used)
        if any(isinstance(plugin, JupyterRequirement) for plugin in self.plugins):
            code = 'import os\n'
            for key, value in env_vars_upper.items():
                # Note: json.dumps gives us nice escaping for free
                code += f'os.environ["{key}"] = {json.dumps(value)}\n'
            code += '\n'
            # This action will be processed by the runtime and its observation sent back via an event stream.
            # The specific stream doesn't matter as much for this internal setup action, 
            # but ideally, it's tied to a primary or system-level stream if one exists.
            # For now, this synchronous call implies direct execution within the runtime's context.
            self.run_ipython(IPythonRunCellAction(code=code))
            logger.debug('Added env vars to IPython')

        # Add env vars to the Bash shell and .bashrc for persistence
        cmd = ''
        bashrc_cmd = ''
        for key, value in env_vars_upper.items():
            # Note: json.dumps gives us nice escaping for free
            cmd += f'export {key}={json.dumps(value)}; '
            # Add to .bashrc if not already present
            bashrc_cmd += f'grep -q "^export {key}=" ~/.bashrc || echo "export {key}={json.dumps(value)}" >> ~/.bashrc; '
        if not cmd:
            return
        cmd = cmd.strip()
        
        obs = self.run(CmdRunAction(command=cmd))
        if not isinstance(obs, CmdOutputObservation) or obs.exit_code != 0:
            # Log specific env vars that failed if possible, or at least the keys
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to environment: {obs.content}')
            raise RuntimeError(f'Failed to add env vars to environment: {obs.content}')

        # Add to .bashrc for persistence
        bashrc_cmd = bashrc_cmd.strip()
        obs_bashrc = self.run(CmdRunAction(command=bashrc_cmd))
        if not isinstance(obs_bashrc, CmdOutputObservation) or obs_bashrc.exit_code != 0:
            logger.error(f'Failed to add env vars [{list(env_vars_upper.keys())}] to .bashrc: {obs_bashrc.content}')
            raise RuntimeError(f'Failed to add env vars to .bashrc: {obs_bashrc.content}')
        logger.debug(f"Successfully added env vars to bash and .bashrc: {list(env_vars_upper.keys())}")

    # Modified signature to include originating_stream
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        if isinstance(event, Action):
            if originating_stream._queue_loop is None:
                logger.error(
                    f"EventStream for agent {originating_stream.agent_name} has no queue loop to schedule coroutine."
                )
                return

            # Schedule the async _handle_action coroutine to run on the event stream's loop
            asyncio.run_coroutine_threadsafe(
                self._handle_action(event, originating_stream),
                originating_stream._queue_loop,
            )

    # Modified signature for _export_latest_git_provider_tokens
    async def _export_latest_git_provider_tokens(self, event: Action, originating_stream: "EventStreamType") -> None:
        """
        Refresh runtime provider tokens when agent attemps to run action with provider token
        """
        if not self.user_id:
            return

        providers_called = ProviderHandler.check_cmd_action_for_provider_token_ref(
            event
        )

        if not providers_called:
            return

        logger.info(f'Fetching latest git provider tokens for runtime: {self.sid} due to action on stream: {originating_stream.agent_name}')
        env_vars = await self.provider_handler.get_env_vars(
            providers=providers_called, expose_secrets=False, get_latest=True
        )

        if not env_vars:
            return
        
        # Example for GitHub, extend if other providers are used similarly
        if ProviderType.GITHUB in env_vars:
            raw_token = env_vars[ProviderType.GITHUB].get_secret_value()
            # Simplified logging for token change
            logger.info(f"Updating GitHub token in runtime {self.sid} (length: {len(raw_token)})")
            self.prev_token = SecretStr(raw_token)

        try:
            # Secrets should be associated with the specific stream that triggered this action, if applicable,
            # or all streams if secrets are global to the runtime session.
            # For now, updating all, but this could be refined.
            for stream in self.event_streams:
                 await self.provider_handler.set_event_stream_secrets(stream, env_vars=env_vars)
            self.add_env_vars(self.provider_handler.expose_env_vars(env_vars))
        except Exception as e:
            logger.warning(f'Failed to export latest git provider tokens to runtime: {self.sid}, {e}')

    # Enhanced error handling with comprehensive logging and proper observation flow

    async def _handle_action(self, event: Action, originating_stream: "EventStreamType") -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: Starting _handle_action for {event.action} on stream {originating_stream.agent_name}")
        
        if event.timeout is None:
            event.set_hard_timeout(self.config.sandbox.timeout, blocking=False)
        assert event.timeout is not None
        
        try:
            logger.info(f"🔍 RUNTIME_DEBUG: About to export git tokens for action {event.id}")
            await self._export_latest_git_provider_tokens(event, originating_stream)
            
            logger.info(f"🔍 RUNTIME_DEBUG: About to call run_action for {event.action}")
            observation: Observation = await call_sync_from_async(
                self.run_action, event
            )
            logger.info(f"🔍 RUNTIME_DEBUG: run_action completed successfully, got observation type: {type(observation).__name__}")
            
        except Exception as e:
            error_message = f'{type(e).__name__}: {str(e)}'
            logger.info(f"🔍 RUNTIME_DEBUG: Exception caught in _handle_action: {error_message}")
            logger.info(f"🔍 RUNTIME_DEBUG: Exception type: {type(e)}")
            logger.info(f"🔍 RUNTIME_DEBUG: Full exception: {repr(e)}")
            
            # Check if this is a recoverable error that should just be sent to LLM
            if self._is_recoverable_error(e):
                logger.info(f"🔍 RUNTIME_DEBUG: Error classified as RECOVERABLE, creating ErrorObservation")
                # Return ErrorObservation through normal flow instead of directly adding to stream
                observation = ErrorObservation(
                    content=f"Action failed: {error_message}. Please try a different approach."
                )
                observation._cause = event.id
                observation.tool_call_metadata = event.tool_call_metadata
                logger.info(f"🔍 RUNTIME_DEBUG: Created ErrorObservation, will process normally")
            else:
                logger.info(f"🔍 RUNTIME_DEBUG: Error classified as CRITICAL, using system error handling")
                # Critical errors - use existing error handling
                err_id = self._get_error_id(e)
                self.log('error', f'CRITICAL error while running action: {error_message} on stream {originating_stream.agent_name}')
                self.log('error', f'Problematic action: {str(event)}')
                self.send_error_message(err_id, error_message)
                return

        # Normal observation processing flow
        logger.info(f"🔍 RUNTIME_DEBUG: Processing observation normally, setting cause and metadata")
        observation._cause = event.id
        observation.tool_call_metadata = event.tool_call_metadata

        source = event.source if event.source else EventSource.AGENT
        if isinstance(observation, NullObservation):
            logger.info(f"🔍 RUNTIME_DEBUG: Got NullObservation, returning without adding to stream")
            return
        
        logger.info(f"🔍 RUNTIME_DEBUG: Adding observation to stream for agent {originating_stream.agent_name}")
        originating_stream.add_event(observation, source)
        logger.info(f"🔍 RUNTIME_DEBUG: Successfully added observation to stream")

    def _is_recoverable_error(self, error: Exception) -> bool:
        """Check if error should be silently sent to LLM instead of stopping system."""
        
        error_msg_lower = str(error).lower()
        
        # Recoverable errors - send to LLM silently
        recoverable_patterns = [
            'tree_sitter',           # Missing syntax highlighting packages
            'language not supported',
            'language css is not supported',
            'module not found',      # Missing optional modules  
            'import error',          # Import issues for optional features
            'no module named',
            'syntax error',          # Code syntax issues
            'invalid syntax',
            'indentation error',
        ]
        
        if any(pattern in error_msg_lower for pattern in recoverable_patterns):
            return True
            
        # Critical errors that should stop system
        critical_patterns = [
            'permission denied',
            'connection refused', 
            'no space left on device',
            'out of memory',
            'cannot allocate memory',
        ]
        
        if any(pattern in error_msg_lower for pattern in critical_patterns):
            return False
            
        # Check error types
        critical_error_types = (
            httpx.NetworkError,
            AgentRuntimeDisconnectedError, 
            ConnectionError,
        )
        
        if isinstance(error, critical_error_types):
            return False
            
        # Default to recoverable - let LLM handle unknown errors
        return True

    def _get_error_id(self, error: Exception) -> str:
        """Get appropriate error ID for critical errors."""
        if isinstance(error, (httpx.NetworkError, AgentRuntimeDisconnectedError)):
            return 'STATUS$ERROR_RUNTIME_DISCONNECTED'
        elif isinstance(error, (OSError, PermissionError)):
            return 'STATUS$ERROR_FILESYSTEM'
        elif 'memory' in str(error).lower():
            return 'STATUS$ERROR_OUT_OF_MEMORY'
        else:
            return 'STATUS$ERROR_CRITICAL'

    def clone_repo(
        self,
        git_provider_tokens: PROVIDER_TOKEN_TYPE,
        selected_repository: str,
        selected_branch: str | None,
    ) -> str:
        if (
            ProviderType.GITHUB not in git_provider_tokens
            or not git_provider_tokens[ProviderType.GITHUB].token
            or not selected_repository
        ):
            raise ValueError(
                'github_token and selected_repository must be provided to clone a repository'
            )

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        github_token: SecretStr = git_provider_tokens[ProviderType.GITHUB].token
        url = f'https://{github_token.get_secret_value()}@github.com/{selected_repository}.git'
        dir_name = selected_repository.split('/')[-1]

        # Generate a random branch name to avoid conflicts
        random_str = ''.join(
            random.choices(string.ascii_lowercase + string.digits, k=8)
        )
        openhands_workspace_branch = f'openhands-workspace-{random_str}'

        # Clone repository command
        clone_command = f'git clone {url} {dir_name}'

        # Checkout to appropriate branch
        checkout_command = (
            f'git checkout {selected_branch}'
            if selected_branch
            else f'git checkout -b {openhands_workspace_branch}'
        )

        action = CmdRunAction(
            command=f'{clone_command} ; cd {dir_name} ; {checkout_command}',
        )
        self.log('info', f'Cloning repo: {selected_repository}')
        self.run_action(action)
        return dir_name

    def maybe_run_setup_script(self):
        """Run .openhands/setup.sh if it exists in the workspace or repository."""
        setup_script = '.openhands/setup.sh'
        read_obs = self.read(FileReadAction(path=setup_script))
        if isinstance(read_obs, ErrorObservation):
            return

        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$SETTING_UP_WORKSPACE', 'Setting up workspace...'
            )

        action = CmdRunAction(f'chmod +x {setup_script} && source {setup_script}')
        obs = self.run_action(action)
        if isinstance(obs, CmdOutputObservation) and obs.exit_code != 0:
            self.log('error', f'Setup script failed: {obs.content}')

    def get_microagents_from_selected_repo(
        self, selected_repository: str | None
    ) -> list[BaseMicroAgent]:
        """Load microagents from the selected repository.
        If selected_repository is None, load microagents from the current workspace.
        This is the main entry point for loading microagents.
        """

        loaded_microagents: list[BaseMicroAgent] = []
        workspace_root = Path(self.config.workspace_mount_path_in_sandbox)
        microagents_dir = workspace_root / '.openhands' / 'microagents'
        repo_root = None
        if selected_repository:
            repo_root = workspace_root / selected_repository.split('/')[-1]
            microagents_dir = repo_root / '.openhands' / 'microagents'
        self.log(
            'info',
            f'Selected repo: {selected_repository}, loading microagents from {microagents_dir} (inside runtime)',
        )

        # Legacy Repo Instructions
        # Check for legacy .openhands_instructions file
        obs = self.read(
            FileReadAction(path=str(workspace_root / '.openhands_instructions'))
        )
        if isinstance(obs, ErrorObservation) and repo_root is not None:
            # If the instructions file is not found in the workspace root, try to load it from the repo root
            self.log(
                'debug',
                f'.openhands_instructions not present, trying to load from repository {microagents_dir=}',
            )
            obs = self.read(
                FileReadAction(path=str(repo_root / '.openhands_instructions'))
            )

        if isinstance(obs, FileReadObservation):
            self.log('info', 'openhands_instructions microagent loaded.')
            loaded_microagents.append(
                BaseMicroAgent.load(
                    path='.openhands_instructions', file_content=obs.content
                )
            )

        # Load microagents from directory
        files = self.list_files(str(microagents_dir))
        if files:
            self.log('info', f'Found {len(files)} files in microagents directory.')
            zip_path = self.copy_from(str(microagents_dir))
            microagent_folder = tempfile.mkdtemp()

            # Properly handle the zip file
            with ZipFile(zip_path, 'r') as zip_file:
                zip_file.extractall(microagent_folder)

            # Add debug print of directory structure
            self.log('debug', 'Microagent folder structure:')
            for root, _, files in os.walk(microagent_folder):
                relative_path = os.path.relpath(root, microagent_folder)
                self.log('debug', f'Directory: {relative_path}/')
                for file in files:
                    self.log('debug', f'  File: {os.path.join(relative_path, file)}')

            # Clean up the temporary zip file
            zip_path.unlink()
            # Load all microagents using the existing function
            repo_agents, knowledge_agents, task_agents = load_microagents_from_dir(
                microagent_folder
            )
            self.log(
                'info',
                f'Loaded {len(repo_agents)} repo agents, {len(knowledge_agents)} knowledge agents, and {len(task_agents)} task agents',
            )
            loaded_microagents.extend(repo_agents.values())
            loaded_microagents.extend(knowledge_agents.values())
            loaded_microagents.extend(task_agents.values())
            shutil.rmtree(microagent_folder)

        return loaded_microagents

    # Enhanced run_action with logging
    def run_action(self, action: Action) -> Observation:
        """Run an action and return the resulting observation.
        If the action is not runnable in any runtime, a NullObservation is returned.
        If the action is not supported by the current runtime, an ErrorObservation is returned.
        """
        logger.info(f"🔍 RUNTIME_DEBUG: run_action called for {action.action}")
        
        if not action.runnable:
            logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable, returning appropriate observation")
            if isinstance(action, AgentThinkAction):
                return AgentThinkObservation('Your thought has been logged.')
            return NullObservation('')
            
        if (
            hasattr(action, 'confirmation_state')
            and action.confirmation_state
            == ActionConfirmationStatus.AWAITING_CONFIRMATION
        ):
            logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation, returning NullObservation")
            return NullObservation('')
            
        action_type = action.action  # type: ignore[attr-defined]
        if action_type not in ACTION_TYPE_TO_CLASS:
            logger.info(f"🔍 RUNTIME_DEBUG: Unknown action type {action_type}")
            return ErrorObservation(f'Action {action_type} does not exist.')
            
        if not hasattr(self, action_type):
            logger.info(f"🔍 RUNTIME_DEBUG: Action {action_type} not supported in current runtime")
            return ErrorObservation(
                f'Action {action_type} is not supported in the current runtime.'
            )
            
        if (
            getattr(action, 'confirmation_state', None)
            == ActionConfirmationStatus.REJECTED
        ):
            logger.info(f"🔍 RUNTIME_DEBUG: Action rejected by user")
            return UserRejectObservation(
                'Action has been rejected by the user! Waiting for further user input.'
            )
        
        logger.info(f"🔍 RUNTIME_DEBUG: Calling specific action method: {action_type}")
        
        # Add try-catch here to catch any exceptions from the specific action methods
        try:
            observation = getattr(self, action_type)(action)
            logger.info(f"🔍 RUNTIME_DEBUG: Action method completed, got observation: {type(observation).__name__}")
            return observation
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: Exception in action method {action_type}: {type(e).__name__}: {str(e)}")
            
            # Check if it's a recoverable error at this level too
            if self._is_recoverable_error(e):
                logger.info(f"🔍 RUNTIME_DEBUG: Creating ErrorObservation for recoverable error in action method")
                error_obs = ErrorObservation(
                    content=f"Action {action_type} failed: {str(e)}. Please try a different approach."
                )
                error_obs._cause = action.id
                return error_obs
            else:
                logger.info(f"🔍 RUNTIME_DEBUG: Re-raising critical error from action method")
                raise  # Re-raise critical errors to be handled at higher level


    # ====================================================================
    # Context manager
    # ====================================================================

    def __enter__(self) -> 'Runtime':
        return self

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        self.close()

    @abstractmethod
    async def connect(self) -> None:
        pass

    # ====================================================================
    # Action execution
    # ====================================================================

    @abstractmethod
    def run(self, action: CmdRunAction) -> Observation:
        pass

    @abstractmethod
    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        pass

    @abstractmethod
    def read(self, action: FileReadAction) -> Observation:
        pass

    @abstractmethod
    def write(self, action: FileWriteAction) -> Observation:
        pass

    @abstractmethod
    def browse(self, action: BrowseURLAction) -> Observation:
        pass

    @abstractmethod
    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        pass

    # ====================================================================
    # File operations
    # ====================================================================

    @abstractmethod
    def copy_to(self, host_src: str, sandbox_dest: str, recursive: bool = False):
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        raise NotImplementedError('This method is not implemented in the base class.')

    @abstractmethod
    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return a path in the local filesystem."""
        raise NotImplementedError('This method is not implemented in the base class.')

    # ====================================================================
    # VSCode
    # ====================================================================

    @property
    def vscode_enabled(self) -> bool:
        return self._vscode_enabled

    @property
    def vscode_url(self) -> str | None:
        raise NotImplementedError('This method is not implemented in the base class.')

    @property
    def web_hosts(self) -> dict[str, int]:
        return {}

    @property
    def additional_agent_instructions(self) -> str:
        return ''
'''
# openhands\runtime\impl\docker\docker_runtime.py:-
'''
from functools import lru_cache
from typing import Callable, List, TYPE_CHECKING # Add List and TYPE_CHECKING
from uuid import UUID

import docker
import httpx
import tenacity
from docker.models.containers import Container

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeDisconnectedError,
    AgentRuntimeNotFoundError,
)
from openhands.core.logger import DEBUG, DEBUG_RUNTIME
from openhands.core.logger import openhands_logger as logger
from openhands.runtime.builder import DockerRuntimeBuilder
from openhands.runtime.impl.action_execution.action_execution_client import (
    ActionExecutionClient,
)
from openhands.runtime.impl.docker.containers import stop_all_containers
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils import find_available_tcp_port
from openhands.runtime.utils.command import get_action_execution_server_startup_command
from openhands.runtime.utils.log_streamer import LogStreamer
from openhands.runtime.utils.runtime_build import build_runtime_image
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import add_shutdown_listener
from openhands.utils.tenacity_stop import stop_if_should_exit
if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType
    
CONTAINER_NAME_PREFIX = 'openhands-runtime-'

EXECUTION_SERVER_PORT_RANGE = (30000, 39999)
VSCODE_PORT_RANGE = (40000, 49999)
APP_PORT_RANGE_1 = (50000, 54999)
APP_PORT_RANGE_2 = (55000, 59999)


def _is_retryable_wait_until_alive_error(exception):
    if isinstance(exception, tenacity.RetryError):
        cause = exception.last_attempt.exception()
        return _is_retryable_wait_until_alive_error(cause)

    return isinstance(
        exception, (ConnectionError, httpx.NetworkError, httpx.RemoteProtocolError)
    )


class DockerRuntime(ActionExecutionClient):
    """This runtime will subscribe the event stream.

    When receive an event, it will send the event to runtime-client which run inside the docker environment.

    Args:
        config (AppConfig): The application configuration.
        event_stream (EventStream): The event stream to subscribe to.
        sid (str, optional): The session ID. Defaults to 'default'.
        plugins (list[PluginRequirement] | None, optional): List of plugin requirements. Defaults to None.
        env_vars (dict[str, str] | None, optional): Environment variables to set. Defaults to None.
    """

    _shutdown_listener_id: UUID | None = None

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Callable | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
    ):
        if not DockerRuntime._shutdown_listener_id:
            DockerRuntime._shutdown_listener_id = add_shutdown_listener(
                lambda: stop_all_containers(CONTAINER_NAME_PREFIX)
            )

        self.config = config
        self._runtime_initialized: bool = False
        self.status_callback = status_callback

        self._host_port = -1
        self._container_port = -1
        self._vscode_port = -1
        self._app_ports: list[int] = []

        self.docker_client: docker.DockerClient = self._init_docker_client()
        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'

        self.base_container_image = self.config.sandbox.base_container_image
        self.runtime_container_image = self.config.sandbox.runtime_container_image
        self.container_name = CONTAINER_NAME_PREFIX + sid
        self.container: Container | None = None

        self.runtime_builder = DockerRuntimeBuilder(self.docker_client)

        # Buffer for container logs
        self.log_streamer: LogStreamer | None = None

        super().__init__(
            config,
            event_streams,
            user_id,
            sid,
            plugins,
            env_vars,
            status_callback,
            attach_to_existing,
            headless_mode,
        )

        # Log runtime_extra_deps after base class initialization so self.sid is available
        if self.config.sandbox.runtime_extra_deps:
            self.log(
                'debug',
                f'Installing extra user-provided dependencies in the runtime image: {self.config.sandbox.runtime_extra_deps}',
            )

    def _get_action_execution_server_host(self):
        return self.api_url

    async def connect(self):
        # self.send_status_message('STATUS$STARTING_RUNTIME')
        try:
            await call_sync_from_async(self._attach_to_container)
        except docker.errors.NotFound as e:
            if self.attach_to_existing:
                self.log(
                    'error',
                    f'Container {self.container_name} not found.',
                )
                raise AgentRuntimeDisconnectedError from e
            if self.runtime_container_image is None:
                if self.base_container_image is None:
                    raise ValueError(
                        'Neither runtime container image nor base container image is set'
                    )
                # self.send_status_message('STATUS$STARTING_CONTAINER')
                self.runtime_container_image = build_runtime_image(
                    self.base_container_image,
                    self.runtime_builder,
                    platform=self.config.sandbox.platform,
                    extra_deps=self.config.sandbox.runtime_extra_deps,
                    force_rebuild=self.config.sandbox.force_rebuild_runtime,
                    extra_build_args=self.config.sandbox.runtime_extra_build_args,
                )

            self.log(
                'info', f'Starting runtime with image: {self.runtime_container_image}'
            )
            await call_sync_from_async(self._init_container)
            # self.log(
            #     'info',
            #     f'Container started: {self.container_name}. VSCode URL: {self.vscode_url}',
            # )

        # if DEBUG_RUNTIME:
        #     self.log_streamer = LogStreamer(self.container, self.log)
        # else:
        #     self.log_streamer = None

        # if not self.attach_to_existing:
        #     self.log('info', f'Waiting for client to become ready at {self.api_url}...')
        #     self.send_status_message('STATUS$WAITING_FOR_CLIENT')

        await call_sync_from_async(self._wait_until_alive)

        # if not self.attach_to_existing:
        #     self.log('info', 'Runtime is ready.')

        if not self.attach_to_existing:
            await call_sync_from_async(self.setup_initial_env)

        # self.log(
        #     'debug',
        #     f'Container initialized with plugins: {[plugin.name for plugin in self.plugins]}. VSCode URL: {self.vscode_url}',
        # )
        if not self.attach_to_existing:
            self.send_status_message(' ')
        self._runtime_initialized = True

    @staticmethod
    @lru_cache(maxsize=1)
    def _init_docker_client() -> docker.DockerClient:
        try:
            return docker.from_env()
        except Exception as ex:
            logger.error(
                'Launch docker client failed. Please make sure you have installed docker and started docker desktop/daemon.',
            )
            raise ex

    def _init_container(self):
        # self.log('debug', 'Preparing to start container...')
        self.send_status_message('STATUS$PREPARING_CONTAINER')
        self._host_port = self._find_available_port(EXECUTION_SERVER_PORT_RANGE)
        self._container_port = self._host_port
        self._vscode_port = self._find_available_port(VSCODE_PORT_RANGE)
        self._app_ports = [
            self._find_available_port(APP_PORT_RANGE_1),
            self._find_available_port(APP_PORT_RANGE_2),
        ]
        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'

        use_host_network = self.config.sandbox.use_host_network
        network_mode: str | None = 'host' if use_host_network else None

        # Initialize port mappings
        port_mapping: dict[str, list[dict[str, str]]] | None = None
        if not use_host_network:
            port_mapping = {
                f'{self._container_port}/tcp': [
                    {
                        'HostPort': str(self._host_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ],
            }

            if self.vscode_enabled:
                port_mapping[f'{self._vscode_port}/tcp'] = [
                    {
                        'HostPort': str(self._vscode_port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]

            for port in self._app_ports:
                port_mapping[f'{port}/tcp'] = [
                    {
                        'HostPort': str(port),
                        'HostIp': self.config.sandbox.runtime_binding_address,
                    }
                ]
        else:
            self.log(
                'warn',
                'Using host network mode. If you are using MacOS, please make sure you have the latest version of Docker Desktop and enabled host network feature: https://docs.docker.com/network/drivers/host/#docker-desktop',
            )

        # Combine environment variables
        environment = {
            'port': str(self._container_port),
            'PYTHONUNBUFFERED': 1,
            'VSCODE_PORT': str(self._vscode_port),
        }
        if self.config.debug or DEBUG:
            environment['DEBUG'] = 'true'
        # also update with runtime_startup_env_vars
        environment.update(self.config.sandbox.runtime_startup_env_vars)

        # Create user-specific workspace path
        import os
        user_workspace_path = f"/opt/workspace_base/{self.user_id}/{self.sid}"
        
        # Ensure the directory exists with proper error handling
        try:
            # Create all parent directories as well
            os.makedirs(user_workspace_path, exist_ok=True)
            
            # Verify the directory was created and is accessible
            if not os.path.exists(user_workspace_path):
                raise RuntimeError(f"Failed to create workspace directory: {user_workspace_path}")
                        
        except Exception as e:
            self.log('error', f'Failed to create user workspace: {e}')
            # Fallback to base workspace if user-specific creation fails
            user_workspace_path = self.config.workspace_mount_path
            self.log('warning', f'Falling back to base workspace: {user_workspace_path}')
        

        # Use user-specific workspace path
        volumes = {
            user_workspace_path: {
                'bind': self.config.workspace_mount_path_in_sandbox,
                'mode': 'rw',
            }
        }


        command = get_action_execution_server_startup_command(
            server_port=self._container_port,
            plugins=self.plugins,
            app_config=self.config,
        )

        try:
            self.container = self.docker_client.containers.run(
                self.runtime_container_image,
                command=command,
                network_mode=network_mode,
                ports=port_mapping,
                working_dir='/openhands/code/',  # do not change this!
                name=self.container_name,
                detach=True,
                environment=environment,
                volumes=volumes,
                device_requests=(
                    [docker.types.DeviceRequest(capabilities=[['gpu']], count=-1)]
                    if self.config.sandbox.enable_gpu
                    else None
                ),
                **(self.config.sandbox.docker_runtime_kwargs or {}),
            )
            self.log('debug', f'Container started. Server url: {self.api_url}')
            self.send_status_message('STATUS$CONTAINER_STARTED')
        except docker.errors.APIError as e:
            if '409' in str(e):
                self.log(
                    'warning',
                    f'Container {self.container_name} already exists. Removing...',
                )
                stop_all_containers(self.container_name)
                return self._init_container()

            else:
                self.log(
                    'error',
                    f'Error: Instance {self.container_name} FAILED to start container!\n',
                )
                self.log('error', str(e))
                raise e
        except Exception as e:
            self.log(
                'error',
                f'Error: Instance {self.container_name} FAILED to start container!\n',
            )
            self.log('error', str(e))
            self.close()
            raise e

    def _attach_to_container(self):
        self.container = self.docker_client.containers.get(self.container_name)
        if self.container.status == 'exited':
            self.container.start()

        config = self.container.attrs['Config']
        for env_var in config['Env']:
            if env_var.startswith('port='):
                self._host_port = int(env_var.split('port=')[1])
                self._container_port = self._host_port
            elif env_var.startswith('VSCODE_PORT='):
                self._vscode_port = int(env_var.split('VSCODE_PORT=')[1])

        self._app_ports = []
        exposed_ports = config.get('ExposedPorts')
        if exposed_ports:
            for exposed_port in exposed_ports.keys():
                exposed_port = int(exposed_port.split('/tcp')[0])
                if (
                    exposed_port != self._host_port
                    and exposed_port != self._vscode_port
                ):
                    self._app_ports.append(exposed_port)

        self.api_url = f'{self.config.sandbox.local_runtime_url}:{self._container_port}'
        self.log(
            'debug',
            f'attached to container: {self.container_name} {self._container_port} {self.api_url}',
        )

    @tenacity.retry(
        stop=tenacity.stop_after_delay(120) | stop_if_should_exit(),
        retry=tenacity.retry_if_exception(_is_retryable_wait_until_alive_error),
        reraise=True,
        wait=tenacity.wait_fixed(2),
    )
    def _wait_until_alive(self):
        try:
            container = self.docker_client.containers.get(self.container_name)
            if container.status == 'exited':
                raise AgentRuntimeDisconnectedError(
                    f'Container {self.container_name} has exited.'
                )
        except docker.errors.NotFound:
            raise AgentRuntimeNotFoundError(
                f'Container {self.container_name} not found.'
            )

        self.check_if_alive()

    def close(self, rm_all_containers: bool | None = None):
        """Closes the DockerRuntime and associated objects

        Parameters:
        - rm_all_containers (bool): Whether to remove all containers with the 'openhands-sandbox-' prefix
        """
        super().close()
        if self.log_streamer:
            self.log_streamer.close()

        if rm_all_containers is None:
            rm_all_containers = self.config.sandbox.rm_all_containers

        if self.config.sandbox.keep_runtime_alive or self.attach_to_existing:
            return
        close_prefix = (
            CONTAINER_NAME_PREFIX if rm_all_containers else self.container_name
        )
        stop_all_containers(close_prefix)

    def _is_port_in_use_docker(self, port):
        containers = self.docker_client.containers.list()
        for container in containers:
            container_ports = container.ports
            if str(port) in str(container_ports):
                return True
        return False

    def _find_available_port(self, port_range, max_attempts=5):
        port = port_range[1]
        for _ in range(max_attempts):
            port = find_available_tcp_port(port_range[0], port_range[1])
            if not self._is_port_in_use_docker(port):
                return port
        # If no port is found after max_attempts, return the last tried port
        return port

    @property
    def vscode_url(self) -> str | None:
        token = super().get_vscode_token()
        if not token:
            return None

        vscode_url = f'https://{self._vscode_port}.kooder.dev/?tkn={token}&folder={self.config.workspace_mount_path_in_sandbox}'
        return vscode_url

    @property
    def web_hosts(self):
        hosts: dict[str, int] = {}

        for port in self._app_ports:
            hosts[f'https://{port}.kooder.dev'] = port

        return hosts

    def pause(self):
        """Pause the runtime by stopping the container.
        This is different from container.stop() as it ensures environment variables are properly preserved."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # First, ensure all environment variables are properly persisted in .bashrc
        # This is already handled by add_env_vars in base.py

        # Stop the container
        self.container.stop()
        self.log('debug', f'Container {self.container_name} paused')

    def resume(self):
        """Resume the runtime by starting the container.
        This is different from container.start() as it ensures environment variables are properly restored."""
        if not self.container:
            raise RuntimeError('Container not initialized')

        # Start the container
        self.container.start()
        self.log('debug', f'Container {self.container_name} resumed')

        # Wait for the container to be ready
        self._wait_until_alive()

    @classmethod
    async def delete(cls, conversation_id: str):
        docker_client = cls._init_docker_client()
        try:
            container_name = CONTAINER_NAME_PREFIX + conversation_id
            container = docker_client.containers.get(container_name)
            container.remove(force=True)
        except docker.errors.APIError:
            pass
        except docker.errors.NotFound:
            pass
        finally:
            docker_client.close()
'''

# openhands\server\routes\conversation.py:-
'''
from fastapi import APIRouter, Request, status
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
from openhands.runtime.base import Runtime

app = APIRouter(prefix='/api/conversations/{conversation_id}')


@app.get('/config')
async def get_remote_runtime_config(request: Request):
    """Retrieve the runtime configuration.

    Currently, this is the session ID and runtime ID (if available).
    """
    runtime = request.state.conversation.runtime
    runtime_id = runtime.runtime_id if hasattr(runtime, 'runtime_id') else None
    session_id = runtime.sid if hasattr(runtime, 'sid') else None
    return JSONResponse(
        content={
            'runtime_id': runtime_id,
            'session_id': session_id,
        }
    )


@app.get('/vscode-url')
async def get_vscode_url(request: Request):
    """Get the VSCode URL.

    This endpoint allows getting the VSCode URL.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        runtime: Runtime = request.state.conversation.runtime
        # logger.info(f'Runtime type: {type(runtime)}')
        # logger.info(f'Runtime VSCode URL: {runtime.vscode_url}')
        return JSONResponse(
            status_code=status.HTTP_200_OK, content={'vscode_url': runtime.vscode_url}
        )
    except Exception as e:
        logger.error(f'Error getting VSCode URL: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'vscode_url': None,
                'error': f'Error getting VSCode URL: {e}',
            },
        )


@app.get('/web-hosts')
async def get_hosts(request: Request):
    """Get the hosts used by the runtime.

    This endpoint allows getting the hosts used by the runtime.

    Args:
        request (Request): The incoming FastAPI request object.

    Returns:
        JSONResponse: A JSON response indicating the success of the operation.
    """
    try:
        if not hasattr(request.state, 'conversation'):
            return JSONResponse(
                status_code=500,
                content={'error': 'No conversation found in request state'},
            )

        if not hasattr(request.state.conversation, 'runtime'):
            return JSONResponse(
                status_code=500, content={'error': 'No runtime found in conversation'}
            )

        runtime: Runtime = request.state.conversation.runtime
        # logger.info(f'Runtime type: {type(runtime)}')
        # logger.info(f'Runtime hosts: {runtime.web_hosts}')
        return JSONResponse(status_code=200, content={'hosts': runtime.web_hosts})
    except Exception as e:
        logger.error(f'Error getting runtime hosts: {e}')
        return JSONResponse(
            status_code=500,
            content={
                'hosts': None,
                'error': f'Error getting runtime hosts: {e}',
            },
        )
'''
# openhands\agenthub\kooder\kooder_agent.py(Part of the file):-
'''
def step(self, state: State) -> Action:
        """Performs one step using the Kooder Agent.
        This includes gathering info on previous steps and prompting the model to make a command to execute.

        Returns various action types depending on the agent's decision.
        """
        # Continue with pending actions if any
        if self.pending_actions:
            action_to_return = self.pending_actions.popleft()
            logger.info(f"🔍plan_debugging: Returning pending action: {type(action_to_return).__name__}. Remaining pending: {len(self.pending_actions)}")
            return action_to_return

        # if we're done, go back
        latest_user_message = state.get_last_user_message()
        if latest_user_message and latest_user_message.content.strip() == '/exit':
            return AgentFinishAction()

        # Set up for microagent loop
        current_state = state
        micro_agent_result = None
        max_micro_agent_calls = 5  # Safety limit to prevent infinite loops
        micro_agent_count = 0

        while micro_agent_count < max_micro_agent_calls:
            # prepare what we want to send to the LLM
            messages = self._get_messages(current_state)
            logger.info(f"🔍plan_debugging: KooderAgent.step about to call LLM. Number of messages: {len(messages)}. Last message: {messages[-1] if messages else 'None'}")
            
            # If we have a result from a microagent, append it to messages
            if micro_agent_result:
                messages.append(
                    Message(
                        role="assistant",
                        content=[TextContent(text=f"[Result from delegated_agent]: {micro_agent_result}")],
                    )
                )
                # Reset for next iteration
                micro_agent_result = None
            
            params: dict = {
                'messages': self.llm.format_messages_for_llm(messages),
            }
            params['tools'] = self.tools
            params['extra_body'] = {'metadata': current_state.to_llm_metadata(agent_name=self.name)}
            
            response = self.llm.completion(**params)
            actions = kooder_function_calling.response_to_actions(response)
            logger.info(f"🔍plan_debugging: LLM response parsed into {len(actions)} actions: {[type(a).__name__ for a in actions]}")

            # If the LLM returns a plan, we only take the FIRST plan and stop processing further actions from this response.
            # This is a safeguard against the LLM returning multiple plans and causing a loop.
            plan_actions = [action for action in actions if isinstance(action, PlanAction)]
            if plan_actions:
                if len(plan_actions) > 1:
                    logger.warning(f"🔍plan_debugging: LLM returned {len(plan_actions)} plans. Using the first and discarding the rest.")
                
                # We only queue the first plan action
                first_plan = plan_actions[0]
                logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(first_plan).__name__}")
                self.pending_actions.append(first_plan)
                
                # Since we have a plan, we break out of the micro-agent loop.
                # The plan will be returned in the next call to step().
                break

            # Check if there's an AgentOneTask action
            agent_one_task = None
            for action in actions:
                if isinstance(action, AgentOneTask):
                    agent_one_task = action
                    break
                else:
                    logger.info(f"🔍plan_debugging: Appending to pending_actions: {type(action).__name__}")
                    self.pending_actions.append(action)
            
            # If no AgentOneTask found, exit the loop
            if not agent_one_task:
                break
                
            # Execute the microagent and get its result
            logger.info(f"Executing microagent {agent_one_task.agent} for task: {agent_one_task.inputs}")
            micro_agent_result = self._execute_micro_agent(agent_one_task, current_state)
            # Add microagent interaction to state history
            micro_task_message = MessageAction(
                content=f"[Delegated to microagent {agent_one_task.agent}]: {agent_one_task.inputs}",
            )
            micro_result_message = MessageAction(
                content=f"[Microagent result]: {micro_agent_result}",
            )
            current_state.history.append(micro_task_message)
            current_state.history.append(micro_result_message)
            
            micro_agent_count += 1
        
        return self.pending_actions.popleft() if self.pending_actions else AgentFinishAction()
'''
# openhands\agenthub\kooder\function_calling.py:-
'''
"""This file contains the function calling implementation for different actions.

This is similar to the functionality of `KooderResponseParser`.
"""

import json

from litellm import ( # type: ignore
    ChatCompletionToolParam,
    ModelResponse,
)
from openhands.core.logger import openhands_logger as logger

from openhands.agenthub.kooder.tools import (
    ForMediaDescriberTool,
    ForCodeRetrivalTool,
    FinishTool,
    Planner_For_ExecutorTool,
    For_UserTool,
    CmdRunTool,
    LLMBasedFileEditTool,
    Create_str_replace_editor_tool,
    APP_Is_Running,
)
from openhands.core.exceptions import (
    FunctionCallNotExistsError,
    FunctionCallValidationError,
)
from openhands.events.action import (
    Action,
    MessageAction,
    AgentOneTask,
    AgentDelegateAction,
    AgentFinishAction,
    DelegateToExistingAgentAction,
    CmdRunAction,
    AppIsRunning,
)
from openhands.events.action.files import FileEditAction, FileReadAction
from openhands.events.action.plan import PlanAction
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.tool import ToolCallMetadata
from openhands.core.schema import OT_Agent

def combine_thought(action: Action, thought: str) -> Action:
    if not hasattr(action, 'thought'):
        return action
    if thought and action.thought:
        action.thought = f'{thought}\n{action.thought}'
    elif thought:
        action.thought = thought
    return action


def response_to_actions(response: ModelResponse) -> list[Action]:
    actions: list[Action] = []
    assert len(response.choices) == 1, 'Only one choice is supported for now'
    choice = response.choices[0]
    assistant_msg = choice.message
    if hasattr(assistant_msg, 'tool_calls') and assistant_msg.tool_calls:
        # Check if there's assistant_msg.content. If so, add it to the thought
        thought = ''
        if isinstance(assistant_msg.content, str):
            thought = assistant_msg.content
        elif isinstance(assistant_msg.content, list):
            for msg in assistant_msg.content:
                if msg['type'] == 'text':
                    thought += msg['text']

        # Process each tool call to OpenHands action
        for i, tool_call in enumerate(assistant_msg.tool_calls):
            action: Action
            try:
                arguments = json.loads(tool_call.function.arguments)
            except json.decoder.JSONDecodeError as e:
                raise RuntimeError(
                    f'Failed to parse tool call arguments: {tool_call.function.arguments}'
                ) from e

            # ================================================
            # ForClarificationsTool (User)
            # ================================================
            if tool_call.function.name == For_UserTool['function']['name']:
                logger.info(f"🔍plan_debugging: Creating PlanAction from tool call: {arguments}")
                action = PlanAction(
                    phases=arguments['phases'],
                    wait_for_response=True,
                )
                
            elif tool_call.function.name == Planner_For_ExecutorTool['function']['name']:
                # logger.info('inside Planner_For_ExecutorTool tooooooooooooooooooooooooooooooooooooooooollllllll')
                # action = AgentDelegateAction(
                #     agent='ExecutorAgent',
                #     inputs=arguments,
                #     role=arguments['role']
                # )
                if arguments['role'] != 'General_Executor':                
                    action = DelegateToExistingAgentAction(
                        target_agent_name='ExecutorAgent', # Explicitly specify the target
                        task_input=arguments,  # The 'arguments' dict becomes the task_input
                        thought=arguments.get('thought', '') # Optional: if your tool provides a thought
                    )
                    logger.info(f"Creating DelegateToExistingAgentAction for ExecutorAgent with inputs: {arguments}")
                
                else:
                    action = AgentDelegateAction(
                        agent='ExecutorAgent',
                        inputs=arguments,
                        role='General_Executor'
                    )
            
            # ================================================
            # CmdRunTool (Bash)
            # ================================================
            elif tool_call.function.name == CmdRunTool['function']['name']:
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                # convert is_input to boolean
                is_input = arguments.get('is_input', 'false') == 'true'
                action = CmdRunAction(command=arguments['command'], is_input=is_input)
                
            # ================================================
            # AppIsRunning
            # ================================================    
            elif tool_call.function.name == APP_Is_Running['function']['name']:
                action = AppIsRunning(app_is_running=arguments['app_is_running'],port=arguments.get('port', None)
)
            
            # ================================================
            # LLMBasedFileEditTool (LLM-based file editor, deprecated)
            # ================================================
            elif tool_call.function.name == LLMBasedFileEditTool['function']['name']:
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                if 'content' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "content" in tool call {tool_call.function.name}'
                    )
                action = FileEditAction(
                    path=arguments['path'],
                    content=arguments['content'],
                    start=arguments.get('start', 1),
                    end=arguments.get('end', -1),
                    impl_source=FileEditSource.LLM_BASED_EDIT
                )
                
            # ================================================
            # create_str_replace_editor_tool
            # ================================================
            elif (
                tool_call.function.name
                == Create_str_replace_editor_tool['function']['name']
            ):
                if 'command' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "command" in tool call {tool_call.function.name}'
                    )
                if 'path' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "path" in tool call {tool_call.function.name}'
                    )
                path = arguments['path']
                command = arguments['command']
                other_kwargs = {
                    k: v for k, v in arguments.items() if k not in ['command', 'path']
                }

                if command == 'view':
                    action = FileReadAction(
                        path=path,
                        impl_source=FileReadSource.OH_ACI,
                        view_range=other_kwargs.get('view_range', None),
                    )
                else:
                    if 'view_range' in other_kwargs:
                        # Remove view_range from other_kwargs since it is not needed for FileEditAction
                        other_kwargs.pop('view_range')
                    action = FileEditAction(
                        path=path,
                        command=command,
                        impl_source=FileEditSource.OH_ACI,
                        **other_kwargs,
                    )
                    
            # ================================================
            # AgentFinishAction
            # ================================================
            elif tool_call.function.name == FinishTool['function']['name']:
                action = AgentFinishAction(
                    final_thought=arguments.get('message', ''),
                    task_completed=arguments.get('task_completed', None),
                )

            # ================================================
            # AgentThinkAction
            # ================================================
            elif tool_call.function.name == ForMediaDescriberTool['function']['name']:
                if 'media_type' not in arguments:
                    raise FunctionCallValidationError(
                        f'Missing required argument "code" in tool call {tool_call.function.name}'
                    )
                action = AgentOneTask(
                    agent=OT_Agent.MEDIA_AGENT,
                    inputs=arguments,
                )

            # ================================================
            # CodeRetrivalTool
            # ================================================
            elif tool_call.function.name == ForCodeRetrivalTool['function']['name']:
                action = AgentDelegateAction(
                    agent='CodeSeekerAgent',
                    inputs=arguments,
                )

            # # ================================================
            # # ForPlannerTool
            # # ================================================
            # elif tool_call.function.name == ForPlannerTool['function']['name']:
            #     logger.info('inside the ExecutorAgent')
            #     action = AgentDelegateAction(
            #         agent='PlannerAgent',
            #         inputs=arguments,
            #     )



            
            else:
                raise FunctionCallNotExistsError(
                    f'Tool {tool_call.function.name} is not registered. (arguments: {arguments}). Please check the tool name and retry with an existing tool.'
                )

            # We only add thought to the first action
            if i == 0:
                action = combine_thought(action, thought)
            # Add metadata for tool calling
            action.tool_call_metadata = ToolCallMetadata(
                tool_call_id=tool_call.id,
                function_name=tool_call.function.name,
                model_response=response,
                total_calls_in_response=len(assistant_msg.tool_calls),
            )
            actions.append(action)
    else:
        actions.append(
            MessageAction(
                content=str(assistant_msg.content) if assistant_msg.content else '',
                wait_for_response=True,
            )
        )
    # Add response id to actions
    # This will ensure we can match both actions without tool calls (e.g. MessageAction)
    # and actions with tool calls (e.g. CmdRunAction,  IPythonRunCellAction, etc.)
    # with the token usage data
    for action in actions:
        action.response_id = response.id

    logger.info(f"🔍plan_debugging: response_to_actions created {len(actions)} actions total: {[type(a).__name__ for a in actions]}")
    assert len(actions) >= 1
    return actions


def get_tools(
) -> list[ChatCompletionToolParam]:

    tools = [
        ForMediaDescriberTool,
        # ForCodeRetrivalTool,
        Planner_For_ExecutorTool,
        For_UserTool,
        # CmdRunTool,
        FinishTool,
        # Create_str_replace_editor_tool,
        APP_Is_Running,
    ]    
    return tools
'''
# openhands\agenthub\kooder\tools\running_apps.py:-
'''
from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk  # type: ignore

APP_Is_Running = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='run_apps',
        description=(
            "Use this function to indicate that the application is fully running "
            "without errors or immediate termination. If the dev server has started "
            "successfully and remains active, call this function with `app_is_running=True`. "
            "If errors are detected or the process stops quickly, do not return this function."
        ),
        parameters={
            'type': 'object',
            'properties': {
                'app_is_running': {
                    'type': 'boolean',
                    'description': (
                        "Set to True only after confirming the app or dev server "
                        "started successfully with no errors and is still running. "
                        "Otherwise, do not call or return this."
                    ),
                },
                'port': {
                    'type': 'integer',
                    'description': (
                        "Optional port number on which the application is running, "
                        "e.g., 3000."
                    ),
                },
            },
            'required': ['app_is_running'],
        },
    ),
)

'''
</backend_files>
