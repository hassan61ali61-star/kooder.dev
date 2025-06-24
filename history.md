# Backend Implementation Task: Preview System for Kooder Workspace

## 🎯 **Objective**
Implement a comprehensive backend system that automatically detects and monitors running web applications (React, Django, Flask, etc.) and provides real-time updates to the frontend via WebSocket events and REST API endpoints.

## 📋 **Context & Requirements**

### **Frontend Integration Points**
The frontend preview system is **already complete** and expects:

**API Endpoints:**
- `GET /api/conversations/{conversation_id}/running-apps` - Returns list of detected running applications
- `GET /api/conversations/{conversation_id}/running-apps/{port}/status` - Returns status of specific app on given port

**WebSocket Events:**
- `app_status_update` - Broadcast when app list changes (with full apps array)
- `app_started` - Notify when new app detected 
- `app_stopped` - Notify when app stops

**Data Structure Expected:**
```typescript
interface PreviewInfo {
  port: number;
  ready: boolean;
  baseUrl: string;
  host?: string;
  process?: string;
  pid?: number;
  command?: string;
  framework?: string;  // React, Django, Flask, etc.
  detected_at?: number;
  container_port?: number;
}
```

### **User Workflow**
- Users **do NOT manually start applications**
- Users **ask the AI agent** to start web servers (e.g., "start a React development server")
- Agent uses tools like **cmd tool** to execute commands like `npm start`, `python manage.py runserver`, etc.
- Backend should **automatically detect** when these applications become available
- Preview system shows detected apps **in real-time**

### **Detection Requirements**

**Framework Intelligence:**
- Detect common development frameworks by analyzing running processes
- Support: React, Vue, Angular, Django, Flask, Express, Streamlit, Next.js, etc.
- Identify framework from process names, command patterns, and port associations

**Port Monitoring:**
- Scan the running ports.
- Check port accessibility and responsiveness
- Handle both Docker and local runtime environments

**Real-time Monitoring:**
- Continuous background monitoring of application status
- Detect when apps start/stop automatically
- Broadcast changes immediately via WebSocket
- Efficient monitoring without performance impact

### **Integration Requirements**

**Session Integration:**
- Integrate with existing session management system
- Per-conversation app monitoring
- Proper cleanup when sessions end

**WebSocket Integration:**
- Use existing WebSocket infrastructure
- Broadcast to specific conversation participants
- Handle connection management and reconnection

**Runtime Integration:**
- Work with existing runtime system (Docker, local, etc.)
- Handle container port mappings
- Support different runtime environments

**Agent Integration:**
- React to agent command executions
- Understand when agents start web servers
- Provide feedback about application availability

## 🔧 **Technical Considerations**

**Performance:**
- Efficient port scanning and process detection
- Non-blocking monitoring that doesn't affect agent performance
- Proper resource cleanup and memory management

**Error Handling:**
- Graceful degradation when detection fails
- Proper error reporting to frontend
- Retry mechanisms for transient failures

**Security:**
- Safe process information exposure
- Proper permission handling for port scanning
- Container isolation respect


## 📊 **Success Criteria**

1. **Automatic Detection**: Applications started by agent commands are detected within 2-5 seconds
2. **Real-time Updates**: Frontend receives immediate WebSocket notifications of app changes
3. **Framework Recognition**: Common frameworks are properly identified and labeled
4. **Reliable Monitoring**: System accurately tracks app lifecycle (start/stop/restart)
5. **Performance**: Monitoring has minimal impact on overall system performance
6. **Integration**: Seamlessly works with existing session, WebSocket, and runtime systems

## 🏗️ **Architecture Notes**

The system should leverage existing OpenHands infrastructure:
- Use established patterns for API endpoints and WebSocket events
- Follow existing event serialization patterns
- Integrate with current agent controller architecture
- Respect existing session and runtime management

Consider the multi-agent architecture and ensure the preview system works correctly across different agent types and delegation scenarios.

## 🚀 **Expected Outcome**

A robust backend system that automatically discovers and monitors web applications, providing users with seamless preview capabilities directly integrated into their Kooder workspace, with real-time updates and intelligent framework detection.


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
# openhands\events\event.py:-
'''
from dataclasses import dataclass
from datetime import datetime
from enum import Enum

from openhands.events.tool import ToolCallMetadata
from openhands.llm.metrics import Metrics


class EventSource(str, Enum):
    AGENT = 'agent'
    USER = 'user'
    AGENT_TO_AGENT = 'agent_to_agent'
    ENVIRONMENT = 'environment'


class FileEditSource(str, Enum):
    LLM_BASED_EDIT = 'llm_based_edit'
    OH_ACI = 'oh_aci'  # openhands-aci


class FileReadSource(str, Enum):
    OH_ACI = 'oh_aci'  # openhands-aci
    DEFAULT = 'default'


class RecallType(str, Enum):
    """The type of information that can be retrieved from microagents."""

    WORKSPACE_CONTEXT = 'workspace_context'
    """Workspace context (repo instructions, runtime, etc.)"""

    KNOWLEDGE = 'knowledge'
    """A knowledge microagent."""


@dataclass
class Event:
    INVALID_ID = -1

    @property
    def message(self) -> str | None:
        if hasattr(self, '_message'):
            msg = getattr(self, '_message')
            return str(msg) if msg is not None else None
        return ''

    @property
    def id(self) -> int:
        if hasattr(self, '_id'):
            id_val = getattr(self, '_id')
            return int(id_val) if id_val is not None else Event.INVALID_ID
        return Event.INVALID_ID

    @property
    def timestamp(self) -> str | None:
        if hasattr(self, '_timestamp') and isinstance(self._timestamp, str):
            ts = getattr(self, '_timestamp')
            return str(ts) if ts is not None else None
        return None

    @timestamp.setter
    def timestamp(self, value: datetime) -> None:
        if isinstance(value, datetime):
            self._timestamp = value.isoformat()

    @property
    def source(self) -> EventSource | None:
        if hasattr(self, '_source'):
            src = getattr(self, '_source')
            return EventSource(src) if src is not None else None
        return None

    @property
    def cause(self) -> int | None:
        if hasattr(self, '_cause'):
            cause_val = getattr(self, '_cause')
            return int(cause_val) if cause_val is not None else None
        return None

    @property
    def timeout(self) -> float | None:
        if hasattr(self, '_timeout'):
            timeout_val = getattr(self, '_timeout')
            return float(timeout_val) if timeout_val is not None else None
        return None

    def set_hard_timeout(self, value: float | None, blocking: bool = True) -> None:
        """Set the timeout for the event.

        NOTE, this is a hard timeout, meaning that the event will be blocked
        until the timeout is reached.
        """
        self._timeout = value
        if value is not None and value > 600:
            from openhands.core.logger import openhands_logger as logger

            logger.warning(
                'Timeout greater than 600 seconds may not be supported by '
                'the runtime. Consider setting a lower timeout.'
            )

        # Check if .blocking is an attribute of the event
        if hasattr(self, 'blocking'):
            # .blocking needs to be set to True if .timeout is set
            self.blocking = blocking

    # optional metadata, LLM call cost of the edit
    @property
    def llm_metrics(self) -> Metrics | None:
        if hasattr(self, '_llm_metrics'):
            metrics = getattr(self, '_llm_metrics')
            return metrics if isinstance(metrics, Metrics) else None
        return None

    @llm_metrics.setter
    def llm_metrics(self, value: Metrics) -> None:
        self._llm_metrics = value

    # optional field, metadata about the tool call, if the event has a tool call
    @property
    def tool_call_metadata(self) -> ToolCallMetadata | None:
        if hasattr(self, '_tool_call_metadata'):
            metadata = getattr(self, '_tool_call_metadata')
            return metadata if isinstance(metadata, ToolCallMetadata) else None
        return None

    @tool_call_metadata.setter
    def tool_call_metadata(self, value: ToolCallMetadata) -> None:
        self._tool_call_metadata = value
        
    # optional field, the id of the response from the LLM
    @property
    def response_id(self) -> str | None:
        if hasattr(self, '_response_id'):
            return self._response_id  # type: ignore[attr-defined]
        return None

    @response_id.setter
    def response_id(self, value: str) -> None:
        self._response_id = value
'''
# openhands\events\serialization\event.py:-
'''
from dataclasses import asdict
from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel

from openhands.events import Event, EventSource
from openhands.events.serialization.action import action_from_dict
from openhands.events.serialization.observation import observation_from_dict
from openhands.events.serialization.utils import remove_fields
from openhands.events.tool import ToolCallMetadata
from openhands.llm.metrics import Cost, Metrics, ResponseLatency, TokenUsage

# TODO: move `content` into `extras`
TOP_KEYS = [
    'id',
    'timestamp',
    'source',
    'message',
    'cause',
    'action',
    'observation',
    'tool_call_metadata',
    'llm_metrics',
]
UNDERSCORE_KEYS = [
    'id',
    'timestamp',
    'source',
    'cause',
    'tool_call_metadata',
    'llm_metrics',
]

DELETE_FROM_TRAJECTORY_EXTRAS = {
    'dom_object',
    'axtree_object',
    'active_page_index',
    'last_browser_action',
    'last_browser_action_error',
    'focused_element_bid',
    'extra_element_properties',
}

DELETE_FROM_TRAJECTORY_EXTRAS_AND_SCREENSHOTS = DELETE_FROM_TRAJECTORY_EXTRAS | {
    'screenshot',
    'set_of_marks',
}


def event_from_dict(data: dict[str, Any]) -> 'Event':
    evt: Event
    if 'action' in data:
        evt = action_from_dict(data)
    elif 'observation' in data:
        evt = observation_from_dict(data)
    else:
        raise ValueError(f'Unknown event type: {data}')
    for key in UNDERSCORE_KEYS:
        if key in data:
            value = data[key]
            if key == 'timestamp' and isinstance(value, datetime):
                value = value.isoformat()
            if key == 'source':
                value = EventSource(value)
            if key == 'tool_call_metadata':
                value = ToolCallMetadata(**value)
            if key == 'llm_metrics':
                metrics = Metrics()
                if isinstance(value, dict):
                    metrics.accumulated_cost = value.get('accumulated_cost', 0.0)
                    for cost in value.get('costs', []):
                        metrics._costs.append(Cost(**cost))
                    metrics.response_latencies = [
                        ResponseLatency(**latency)
                        for latency in value.get('response_latencies', [])
                    ]
                    metrics.token_usages = [
                        TokenUsage(**usage) for usage in value.get('token_usages', [])
                    ]
                value = metrics
            setattr(evt, '_' + key, value)
    return evt


def _convert_pydantic_to_dict(obj: BaseModel | dict) -> dict:
    if isinstance(obj, BaseModel):
        return obj.model_dump()
    return obj


def event_to_dict(event: 'Event') -> dict:
    props = asdict(event)
    d = {}
    for key in TOP_KEYS:
        if hasattr(event, key) and getattr(event, key) is not None:
            d[key] = getattr(event, key)
        elif hasattr(event, f'_{key}') and getattr(event, f'_{key}') is not None:
            d[key] = getattr(event, f'_{key}')
        if key == 'id' and d.get('id') == -1:
            d.pop('id', None)
        if key == 'timestamp' and 'timestamp' in d:
            if isinstance(d['timestamp'], datetime):
                d['timestamp'] = d['timestamp'].isoformat()
        if key == 'source' and 'source' in d:
            d['source'] = d['source'].value
        if key == 'recall_type' and 'recall_type' in d:
            d['recall_type'] = d['recall_type'].value
        if key == 'tool_call_metadata' and 'tool_call_metadata' in d:
            d['tool_call_metadata'] = d['tool_call_metadata'].model_dump()
        if key == 'llm_metrics' and 'llm_metrics' in d:
            d['llm_metrics'] = d['llm_metrics'].get()
        props.pop(key, None)
    if 'security_risk' in props and props['security_risk'] is None:
        props.pop('security_risk')
    if 'action' in d:
        d['args'] = props
        if event.timeout is not None:
            d['timeout'] = event.timeout
    elif 'observation' in d:
        d['content'] = props.pop('content', '')

        # props is a dict whose values can include a complex object like an instance of a BaseModel subclass
        # such as CmdOutputMetadata
        # we serialize it along with the rest
        # we also handle the Enum conversion for RecallObservation
        d['extras'] = {
            k: (v.value if isinstance(v, Enum) else _convert_pydantic_to_dict(v))
            for k, v in props.items()
        }
        # Include success field for CmdOutputObservation
        if hasattr(event, 'success'):
            d['success'] = event.success
    else:
        raise ValueError('Event must be either action or observation')
    return d


def event_to_trajectory(event: 'Event', include_screenshots: bool = False) -> dict:
    d = event_to_dict(event)
    if 'extras' in d:
        remove_fields(
            d['extras'],
            DELETE_FROM_TRAJECTORY_EXTRAS
            if include_screenshots
            else DELETE_FROM_TRAJECTORY_EXTRAS_AND_SCREENSHOTS,
        )
    return d


def truncate_content(content: str | None, max_chars: int | None = None) -> str:
    """Truncate the middle of the observation content if it is too long.

    * Accepts **None** and treats it as an empty string to avoid TypeErrors.
    * If *max_chars* is negative or *None*, no truncation is performed.
    """
    # ─── Defensive guard ────────────────────────────────────────────────────────
    if content is None:
        content = ""  # avoids len(None) TypeError while preserving semantics

    if max_chars is None or len(content) <= max_chars or max_chars < 0:
        return content

    # truncate the middle and include a message to the LLM about it
    half = max_chars // 2
    return (
        content[:half]
        + '\n[... Observation truncated due to length ...]\n'
        + content[-half:]
    )

'''

# openhands\events\serialization\action.py:-
'''
import re
from typing import Any
from openhands.core.exceptions import LLMMalformedActionError
from openhands.events.action.action import Action
from openhands.events.action.agent import (
    AgentDelegateAction,
    # AgentOneTask,
    AgentFinishAction,
    AgentRejectAction,
    AgentThinkAction,
    ChangeAgentStateAction,
    RecallAction,
)
from openhands.events.action.browse import BrowseInteractiveAction, BrowseURLAction
from openhands.events.action.commands import (
    CmdRunAction,
    IPythonRunCellAction,
)
from openhands.events.action.empty import NullAction
from openhands.events.action.files import (
    FileEditAction,
    FileReadAction,
    FileWriteAction,
)
from openhands.events.action.message import MessageAction
from openhands.events.action.inter_agent import DelegateToExistingAgentAction # New Import
from openhands.events.action.plan import PlanAction, PlanResponseAction   # NEW

actions = (
    NullAction,
    CmdRunAction,
    IPythonRunCellAction,
    BrowseURLAction,
    BrowseInteractiveAction,
    FileReadAction,
    FileWriteAction,
    FileEditAction,
    AgentThinkAction,
    AgentFinishAction,
    AgentRejectAction,
    AgentDelegateAction, # This is the original one for sub-tasking within the same controller context
    DelegateToExistingAgentAction, # This is the new one for delegating to a separate top-level agent
    # AgentOneTask,
    RecallAction,    
    ChangeAgentStateAction,
    MessageAction,
    PlanAction,               # NEW
    PlanResponseAction,       # NEW
)

ACTION_TYPE_TO_CLASS = {action_class.action: action_class for action_class in actions}  # type: ignore[attr-defined]


def handle_action_deprecated_args(args: dict[str, Any]) -> dict[str, Any]:
    # keep_prompt has been deprecated in https://github.com/All-Hands-AI/OpenHands/pull/4881
    if 'keep_prompt' in args:
        args.pop('keep_prompt')

    # Handle translated_ipython_code deprecation
    if 'translated_ipython_code' in args:
        code = args.pop('translated_ipython_code')

        # Check if it's a file_editor call using a prefix check for efficiency
        file_editor_prefix = 'print(file_editor(**'
        if (
            code is not None
            and code.startswith(file_editor_prefix)
            and code.endswith('))')
        ):
            try:
                # Extract and evaluate the dictionary string
                import ast

                # Extract the dictionary string between the prefix and the closing parentheses
                dict_str = code[len(file_editor_prefix) : -2]  # Remove prefix and '))'
                file_args = ast.literal_eval(dict_str)

                # Update args with the extracted file editor arguments
                args.update(file_args)
            except (ValueError, SyntaxError):
                # If parsing fails, just remove the translated_ipython_code
                pass

        if args.get('command') == 'view':
            args.pop(
                'command'
            )  # "view" will be translated to FileReadAction which doesn't have a command argument

    return args


def action_from_dict(action: dict) -> Action:
    if not isinstance(action, dict):
        raise LLMMalformedActionError('action must be a dictionary')
    action = action.copy()
    if 'action' not in action:
        raise LLMMalformedActionError(f"'action' key is not found in {action=}")
    if not isinstance(action['action'], str):
        raise LLMMalformedActionError(
            f"'{action['action']=}' is not defined. Available actions: {ACTION_TYPE_TO_CLASS.keys()}"
        )
    action_class = ACTION_TYPE_TO_CLASS.get(action['action'])
    if action_class is None:
        # Fallback for classes that might not use the `action` field as key (like DelegateToExistingAgentAction if it had a unique type)
        # However, since DelegateToExistingAgentAction reuses ActionType.DELEGATE, this direct check is okay.
        # If it had its own action type string, we'd rely purely on ACTION_TYPE_TO_CLASS.
        # For now, the current logic will correctly pick it up if its .action attribute matches an existing key.
        # If DelegateToExistingAgentAction had a *unique* ActionType string, this block would be more relevant.
        pass # Current ACTION_TYPE_TO_CLASS handles it if .action strings are distinct or reused correctly

    if action_class is None: # Re-check after any potential fallback logic if added
        raise LLMMalformedActionError(
            f"'{action['action']=}' is not defined. Available actions: {ACTION_TYPE_TO_CLASS.keys()}"
        )
        
    args = action.get('args', {})
    # Remove timestamp from args if present
    timestamp = args.pop('timestamp', None)

    # compatibility for older event streams
    # is_confirmed has been renamed to confirmation_state
    is_confirmed = args.pop('is_confirmed', None)
    if is_confirmed is not None:
        args['confirmation_state'] = is_confirmed

    # images_urls has been renamed to image_urls
    if 'images_urls' in args:
        args['image_urls'] = args.pop('images_urls')

    # handle deprecated args
    args = handle_action_deprecated_args(args)

    try:
        # Special handling if the class is DelegateToExistingAgentAction to ensure correct arg parsing
        # This is only strictly necessary if its __init__ signature differs significantly from other
        # actions that might share the same ActionType string and can't be solely distinguished by it.
        # Given it's a distinct class, direct instantiation is generally fine.
        if action_class == DelegateToExistingAgentAction:
            # Assuming args like target_agent_name, task_input are directly in `args` from the dict
            pass # Standard **args will pick them up if keys match constructor params

        decoded_action = action_class(**args)
        if 'timeout' in action:
            blocking = args.get('blocking', False)
            decoded_action.set_hard_timeout(action['timeout'], blocking=blocking)

        # Set timestamp if it was provided
        if timestamp:
            decoded_action._timestamp = timestamp # type: ignore [attr-defined]

    except TypeError as e:
        raise LLMMalformedActionError(
            f'action={action} has the wrong arguments for class {action_class.__name__}: {str(e)}'
        )
    assert isinstance(decoded_action, Action)        
    return decoded_action
'''
# openhands\events\serialization\__init__.py:-
'''
from openhands.events.serialization.action import (
    action_from_dict,
)
from openhands.events.serialization.event import (
    event_from_dict,
    event_to_dict,
    event_to_trajectory,
)
from openhands.events.serialization.observation import (
    observation_from_dict,
)

__all__ = [
    'action_from_dict',
    'event_from_dict',
    'event_to_dict',
    'event_to_trajectory',
    'observation_from_dict',
]

'''
# openhands\events\serialization\observation.py:-
'''
import copy
from typing import Any

from openhands.events.event import RecallType
from openhands.events.observation.agent import (
    AgentCondensationObservation,
    AgentStateChangedObservation,
    AgentThinkObservation,
    MicroagentKnowledge,
    RecallObservation,
)
from openhands.events.observation.browse import BrowserOutputObservation
from openhands.events.observation.commands import (
    CmdOutputMetadata,
    CmdOutputObservation,
    IPythonRunCellObservation,
)
from openhands.events.observation.delegate import AgentDelegateObservation
from openhands.events.observation.empty import (
    NullObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.observation.files import (
    FileEditObservation,
    FileReadObservation,
    FileWriteObservation,
)
from openhands.events.observation.observation import Observation
from openhands.events.observation.reject import UserRejectObservation
from openhands.events.observation.success import SuccessObservation
from openhands.events.observation.inter_agent import InterAgentDelegateObservation # New Import

observations = (
    NullObservation,
    CmdOutputObservation,
    IPythonRunCellObservation,
    BrowserOutputObservation,
    FileReadObservation,
    FileWriteObservation,
    FileEditObservation,
    AgentDelegateObservation, # Original for internal sub-tasking
    InterAgentDelegateObservation, # New for delegation between top-level agents
    SuccessObservation,
    ErrorObservation,
    AgentStateChangedObservation,
    UserRejectObservation,
    AgentCondensationObservation,
    AgentThinkObservation,
    RecallObservation,
)

OBSERVATION_TYPE_TO_CLASS = {
    observation_class.observation: observation_class  # type: ignore[attr-defined]
    for observation_class in observations
}


def _update_cmd_output_metadata(
    metadata: dict[str, Any] | CmdOutputMetadata | None, **kwargs: Any
) -> dict[str, Any] | CmdOutputMetadata:
    """Update the metadata of a CmdOutputObservation.

    If metadata is None, create a new CmdOutputMetadata instance.
    If metadata is a dict, update the dict.
    If metadata is a CmdOutputMetadata instance, update the instance.
    """ # noqa: D402
    if metadata is None:
        return CmdOutputMetadata(**kwargs)

    if isinstance(metadata, dict):
        metadata.update(**kwargs)
    elif isinstance(metadata, CmdOutputMetadata):
        for key, value in kwargs.items():
            setattr(metadata, key, value)
    return metadata


def handle_observation_deprecated_extras(extras: dict) -> dict:
    # These are deprecated in https://github.com/All-Hands-AI/OpenHands/pull/4881
    if 'exit_code' in extras:
        extras['metadata'] = _update_cmd_output_metadata(
            extras.get('metadata', None), exit_code=extras.pop('exit_code')
        )
    if 'command_id' in extras:
        extras['metadata'] = _update_cmd_output_metadata(
            extras.get('metadata', None), pid=extras.pop('command_id')
        )

    # formatted_output_and_error has been deprecated in https://github.com/All-Hands-AI/OpenHands/pull/6671
    if 'formatted_output_and_error' in extras:
        extras.pop('formatted_output_and_error')
    return extras


def observation_from_dict(observation: dict) -> Observation:
    observation_dict = observation.copy()
    if 'observation' not in observation_dict:
        raise KeyError(f"'observation' key is not found in {observation_dict=}")
    
    observation_type_str = observation_dict['observation']
    observation_class = OBSERVATION_TYPE_TO_CLASS.get(observation_type_str)
    
    if observation_class is None:
        raise KeyError(
            f"'{observation_type_str=}' is not defined. Available observations: {OBSERVATION_TYPE_TO_CLASS.keys()}"
        )
        
    observation_dict.pop('observation')
    observation_dict.pop('message', None) # Pop message as it's a property
    content = observation_dict.pop('content', '')
    extras = copy.deepcopy(observation_dict.pop('extras', {}))

    extras = handle_observation_deprecated_extras(extras)

    # convert metadata to CmdOutputMetadata if it is a dict
    if observation_class is CmdOutputObservation:
        if 'metadata' in extras and isinstance(extras['metadata'], dict):
            extras['metadata'] = CmdOutputMetadata(**extras['metadata']) # type: ignore
        elif 'metadata' in extras and isinstance(extras['metadata'], CmdOutputMetadata):
            pass # Already an instance
        else:
            extras['metadata'] = CmdOutputMetadata() # type: ignore

    if observation_class is RecallObservation:
        # handle the Enum conversion
        if 'recall_type' in extras:
            extras['recall_type'] = RecallType(extras['recall_type'])

        # convert dicts in microagent_knowledge to MicroagentKnowledge objects
        if 'microagent_knowledge' in extras and isinstance(
            extras['microagent_knowledge'], list
        ):
            extras['microagent_knowledge'] = [
                MicroagentKnowledge(**item) if isinstance(item, dict) else item
                for item in extras['microagent_knowledge']
            ]
    
    # For InterAgentDelegateObservation, ensure its specific fields are in extras.
    # Since both AgentDelegateObservation and InterAgentDelegateObservation might use ObservationType.DELEGATE,
    # the deserializer might pick AgentDelegateObservation first if it appears earlier in the `observations` tuple
    # and has compatible args. A more robust way is to have unique observation type strings.
    # For now, we rely on the `extras` dict containing the right fields for the intended class.
    # The current `event_from_dict` and `observation_from_dict` logic will try to instantiate the class
    # found via `OBSERVATION_TYPE_TO_CLASS[observation_type_str]` with `content` and `**extras`.
    # If `InterAgentDelegateObservation` is chosen, fields like `original_delegator_agent_name` must be in `extras`.

    obs = observation_class(content=content, **extras)
    assert isinstance(obs, Observation)
    return obs
'''

# openhands\events\action\__init__.py:-
'''
from openhands.events.action.action import Action, ActionConfirmationStatus
from openhands.events.action.agent import (
    AgentDelegateAction,
    AgentOneTask,
    AgentFinishAction,
    AgentRejectAction,
    AgentThinkAction,
    ChangeAgentStateAction,
    RecallAction,
)
from openhands.events.action.browse import BrowseInteractiveAction, BrowseURLAction
from openhands.events.action.commands import CmdRunAction, IPythonRunCellAction
from openhands.events.action.empty import NullAction
from openhands.events.action.files import (
    FileEditAction,
    FileReadAction,
    FileWriteAction,
)
from openhands.events.action.message import MessageAction
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
from openhands.events.action.plan import PlanAction, PlanResponseAction

__all__ = [
    'Action',
    'NullAction',
    'CmdRunAction',
    'BrowseURLAction',
    'BrowseInteractiveAction',
    'DelegateToExistingAgentAction',
    'FileReadAction',
    'FileWriteAction',
    'FileEditAction',
    'AgentFinishAction',
    'AgentRejectAction',
    'AgentDelegateAction',
    'AgentOneTask',
    'ChangeAgentStateAction',
    'IPythonRunCellAction',
    'MessageAction',
    'ActionConfirmationStatus',
    'AgentThinkAction',
    'RecallAction',
    'PlanAction',
    'PlanResponseAction',
]

'''
# openhands\events\action\agent.py:-
'''
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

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
'''
# openhands\events\action\browse.py:-
'''
from dataclasses import dataclass
from typing import ClassVar

from openhands.core.schema import ActionType
from openhands.events.action.action import Action, ActionSecurityRisk


@dataclass
class BrowseURLAction(Action):
    url: str
    thought: str = ''
    action: str = ActionType.BROWSE
    runnable: ClassVar[bool] = True
    security_risk: ActionSecurityRisk | None = None

    @property
    def message(self) -> str:
        return f'I am browsing the URL: {self.url}'

    def __str__(self) -> str:
        ret = '**BrowseURLAction**\n'
        if self.thought:
            ret += f'THOUGHT: {self.thought}\n'
        ret += f'URL: {self.url}'
        return ret


@dataclass
class BrowseInteractiveAction(Action):
    browser_actions: str
    thought: str = ''
    browsergym_send_msg_to_user: str = ''
    action: str = ActionType.BROWSE_INTERACTIVE
    runnable: ClassVar[bool] = True
    security_risk: ActionSecurityRisk | None = None

    @property
    def message(self) -> str:
        return (
            f'I am interacting with the browser:\n' f'```\n{self.browser_actions}\n```'
        )

    def __str__(self) -> str:
        ret = '**BrowseInteractiveAction**\n'
        if self.thought:
            ret += f'THOUGHT: {self.thought}\n'
        ret += f'BROWSER_ACTIONS: {self.browser_actions}'
        return ret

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
# openhands\runtime\impl\action_execution\action_execution_client.py:-
'''
import os
import tempfile
import threading
from abc import abstractmethod
from pathlib import Path
from typing import Any, List, TYPE_CHECKING 
from zipfile import ZipFile

import httpcore
import httpx
from tenacity import retry, retry_if_exception, stop_after_attempt, wait_exponential

from openhands.core.config import AppConfig
from openhands.core.exceptions import (
    AgentRuntimeTimeoutError,
)
from openhands.core.logger import openhands_logger as logger
from openhands.events import EventStream
from openhands.events.action import (
    ActionConfirmationStatus,
    AgentThinkAction,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.action.action import Action
from openhands.events.action.files import FileEditSource
from openhands.events.observation import (
    AgentThinkObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    UserRejectObservation,
)
from openhands.events.serialization import event_to_dict, observation_from_dict
from openhands.events.serialization.action import ACTION_TYPE_TO_CLASS
from openhands.integrations.provider import PROVIDER_TOKEN_TYPE
from openhands.runtime.base import Runtime
from openhands.runtime.plugins import PluginRequirement
from openhands.runtime.utils.request import send_request
from openhands.utils.http_session import HttpSession
from openhands.utils.tenacity_stop import stop_if_should_exit

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

def _is_retryable_check_alive_error(exception):
    return isinstance(
        exception, (httpx.RemoteProtocolError, httpcore.RemoteProtocolError)
    )

def _is_recoverable_error(error: Exception) -> bool:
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
        httpcore.RemoteProtocolError,
        ConnectionError,
    )
    
    if isinstance(error, critical_error_types):
        return False
        
    # Default to recoverable - let LLM handle unknown errors
    return True


class ActionExecutionClient(Runtime):
    """Base class for runtimes that interact with the action execution server.

    This class contains shared logic between DockerRuntime and RemoteRuntime
    for interacting with the HTTP server defined in action_execution_server.py.
    """

    def __init__(
        self,
        config: AppConfig,
        event_streams: List["EventStreamType"],
        user_id: str,        
        sid: str = 'default',
        plugins: list[PluginRequirement] | None = None,
        env_vars: dict[str, str] | None = None,
        status_callback: Any | None = None,
        attach_to_existing: bool = False,
        headless_mode: bool = True,
        git_provider_tokens: PROVIDER_TOKEN_TYPE | None = None,
        ):
        logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ called for sid={sid}")
        self.session = HttpSession()
        self.action_semaphore = threading.Semaphore(1)  # Ensure one action at a time
        self._runtime_initialized: bool = False
        self._runtime_closed: bool = False
        self._vscode_token: str | None = None  # initial dummy value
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
            git_provider_tokens,            
        )
        logger.info(f"🔍 RUNTIME_DEBUG: ActionExecutionClient.__init__ completed")

    @abstractmethod
    def _get_action_execution_server_host(self) -> str:
        pass

    def _send_action_server_request(
        self,
        method: str,
        url: str,
        **kwargs,
    ) -> httpx.Response:
        """Send a request to the action execution server.

        Args:
            method: HTTP method (GET, POST, etc.)
            url: URL to send the request to
            **kwargs: Additional arguments to pass to requests.request()

        Returns:
            Response from the server

        Raises:
            AgentRuntimeError: If the request fails
        """
        logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request {method} {url}")
        try:
            response = send_request(self.session, method, url, **kwargs)
            logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request completed successfully, status: {response.status_code}")
            return response
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: _send_action_server_request failed: {type(e).__name__}: {str(e)}")
            raise

    @retry(
        retry=retry_if_exception(_is_retryable_check_alive_error),
        stop=stop_after_attempt(5) | stop_if_should_exit(),
        wait=wait_exponential(multiplier=1, min=4, max=15),
    )
    def check_if_alive(self) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: check_if_alive called")
        response = self._send_action_server_request(
            'GET',
            f'{self._get_action_execution_server_host()}/alive',
            timeout=5,
        )
        assert response.is_closed
        logger.info(f"🔍 RUNTIME_DEBUG: check_if_alive completed")

    def list_files(self, path: str | None = None) -> list[str]:
        """List files in the sandbox.

        If path is None, list files in the sandbox's initial working directory (e.g., /workspace).
        """
        logger.info(f"🔍 RUNTIME_DEBUG: list_files called with path={path}")

        try:
            data = {}
            if path is not None:
                data['path'] = path

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/list_files',
                json=data,
                timeout=10,
            )
            assert response.is_closed
            response_json = response.json()
            assert isinstance(response_json, list)
            logger.info(f"🔍 RUNTIME_DEBUG: list_files completed, found {len(response_json)} files")
            return response_json
        except httpx.TimeoutException:
            logger.info(f"🔍 RUNTIME_DEBUG: list_files timeout")
            raise TimeoutError('List files operation timed out')
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: list_files failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_from(self, path: str) -> Path:
        """Zip all files in the sandbox and return as a stream of bytes."""
        logger.info(f"🔍 RUNTIME_DEBUG: copy_from called with path={path}")

        try:
            params = {'path': path}
            with self.session.stream(
                'GET',
                f'{self._get_action_execution_server_host()}/download_files',
                params=params,
                timeout=30,
            ) as response:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_file:
                    for chunk in response.iter_bytes():
                        temp_file.write(chunk)
                    temp_file.flush()
                    result_path = Path(temp_file.name)
                    logger.info(f"🔍 RUNTIME_DEBUG: copy_from completed, saved to {result_path}")
                    return result_path
        except httpx.TimeoutException:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_from timeout")
            raise TimeoutError('Copy operation timed out')
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_from failed: {type(e).__name__}: {str(e)}")
            raise

    def copy_to(
        self, host_src: str, sandbox_dest: str, recursive: bool = False
    ) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: copy_to called: {host_src} -> {sandbox_dest}, recursive={recursive}")
        
        if not os.path.exists(host_src):
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to source file not found: {host_src}")
            raise FileNotFoundError(f'Source file {host_src} does not exist')

        try:
            if recursive:
                with tempfile.NamedTemporaryFile(
                    suffix='.zip', delete=False
                ) as temp_zip:
                    temp_zip_path = temp_zip.name

                with ZipFile(temp_zip_path, 'w') as zipf:
                    for root, _, files in os.walk(host_src):
                        for file in files:
                            file_path = os.path.join(root, file)
                            arcname = os.path.relpath(
                                file_path, os.path.dirname(host_src)
                            )
                            zipf.write(file_path, arcname)

                upload_data = {'file': open(temp_zip_path, 'rb')}
            else:
                upload_data = {'file': open(host_src, 'rb')}

            params = {'destination': sandbox_dest, 'recursive': str(recursive).lower()}

            response = self._send_action_server_request(
                'POST',
                f'{self._get_action_execution_server_host()}/upload_file',
                files=upload_data,
                params=params,
                timeout=300,
            )
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to completed successfully, response: {response.text}")
            self.log(
                'debug',
                f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}. Response: {response.text}',
            )
        except Exception as e:
            logger.info(f"🔍 RUNTIME_DEBUG: copy_to failed: {type(e).__name__}: {str(e)}")
            raise
        finally:
            if recursive:
                os.unlink(temp_zip_path)
            self.log(
                'debug', f'Copy completed: host:{host_src} -> runtime:{sandbox_dest}'
            )

    def get_vscode_token(self) -> str:
        logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token called, vscode_enabled={self.vscode_enabled}")
        
        if self.vscode_enabled and self._runtime_initialized:
            if self._vscode_token is not None:  # cached value
                logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning cached token")
                return self._vscode_token
            response = self._send_action_server_request(
                'GET',
                f'{self._get_action_execution_server_host()}/vscode/connection_token',
                timeout=10,
            )
            response_json = response.json()
            assert isinstance(response_json, dict)
            if response_json['token'] is None:
                logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got null token")
                return ''
            self._vscode_token = response_json['token']
            logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token got new token")
            return response_json['token']
        else:
            logger.info(f"🔍 RUNTIME_DEBUG: get_vscode_token returning empty (not enabled or not initialized)")
            return ''

    def send_action_for_execution(self, action: Action) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: send_action_for_execution called for {action.action}")
        
        if (
            isinstance(action, FileEditAction)
            and action.impl_source == FileEditSource.LLM_BASED_EDIT
        ):
            logger.info(f"🔍 RUNTIME_DEBUG: Using LLM-based edit for FileEditAction")
            return self.llm_based_edit(action)

        # set timeout to default if not set
        if action.timeout is None:
            # We don't block the command if this is a default timeout action
            action.set_hard_timeout(self.config.sandbox.timeout, blocking=False)

        with self.action_semaphore:
            if not action.runnable:
                logger.info(f"🔍 RUNTIME_DEBUG: Action not runnable in send_action_for_execution")
                if isinstance(action, AgentThinkAction):
                    return AgentThinkObservation('Your thought has been logged.')
                return NullObservation('')
                
            if (
                hasattr(action, 'confirmation_state')
                and action.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                logger.info(f"🔍 RUNTIME_DEBUG: Action awaiting confirmation in send_action_for_execution")
                return NullObservation('')
                
            action_type = action.action  # type: ignore[attr-defined]
            if action_type not in ACTION_TYPE_TO_CLASS:
                logger.info(f"🔍 RUNTIME_DEBUG: Invalid action type in send_action_for_execution: {action_type}")
                raise ValueError(f'Action {action_type} does not exist.')
                
            if not hasattr(self, action_type):
                logger.info(f"🔍 RUNTIME_DEBUG: Unsupported action in send_action_for_execution: {action_type}")
                return ErrorObservation(
                    f'Action {action_type} is not supported in the current runtime.',
                    error_id='AGENT_ERROR$BAD_ACTION',
                )
                
            if (
                getattr(action, 'confirmation_state', None)
                == ActionConfirmationStatus.REJECTED
            ):
                logger.info(f"🔍 RUNTIME_DEBUG: Action rejected in send_action_for_execution")
                return UserRejectObservation(
                    'Action has been rejected by the user! Waiting for further user input.'
                )

            assert action.timeout is not None

            try:
                logger.info(f"🔍 RUNTIME_DEBUG: Sending HTTP request to action execution server")
                response = self._send_action_server_request(
                    'POST',
                    f'{self._get_action_execution_server_host()}/execute_action',
                    json={'action': event_to_dict(action)},
                    # wait a few more seconds to get the timeout error from client side
                    timeout=action.timeout + 5,
                )
                assert response.is_closed
                output = response.json()
                obs = observation_from_dict(output)
                obs._cause = action.id  # type: ignore[attr-defined]
                logger.info(f"🔍 RUNTIME_DEBUG: Got response from server, observation type: {type(obs).__name__}")
                return obs
                
            except httpx.TimeoutException:
                logger.info(f"🔍 RUNTIME_DEBUG: HTTP timeout in send_action_for_execution")
                raise AgentRuntimeTimeoutError(
                    f'Runtime failed to return execute_action before the requested timeout of {action.timeout}s'
                )
            except Exception as e:
                logger.info(f"🔍 RUNTIME_DEBUG: Exception in send_action_for_execution: {type(e).__name__}: {str(e)}")
                raise  # Re-raise to be handled at higher level

    def run(self, action: CmdRunAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: run(CmdRunAction) called")
        return self.send_action_for_execution(action)

    def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: run_ipython called")
        return self.send_action_for_execution(action)

    def read(self, action: FileReadAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: read called")
        return self.send_action_for_execution(action)

    def write(self, action: FileWriteAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: write called")
        return self.send_action_for_execution(action)

    def edit(self, action: FileEditAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: edit called")
        return self.send_action_for_execution(action)

    def browse(self, action: BrowseURLAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse called")
        return self.send_action_for_execution(action)

    def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        logger.info(f"🔍 RUNTIME_DEBUG: browse_interactive called")
        return self.send_action_for_execution(action)

    def close(self) -> None:
        logger.info(f"🔍 RUNTIME_DEBUG: close called")
        # Make sure we don't close the session multiple times
        # Can happen in evaluation
        if self._runtime_closed:
            logger.info(f"🔍 RUNTIME_DEBUG: close already called, skipping")
            return
        self._runtime_closed = True
        self.session.close()
        logger.info(f"🔍 RUNTIME_DEBUG: close completed")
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
# openhands\runtime\action_execution_server.py:-
'''
# /* FILE STATUS: PARTIAL
#  * Path: openhands/runtime/action_execution_server.py
#  * Action: UPDATE
#  * Lines: 160-230
#  * Changes: [Refactored ainit for better parallelization of initialization steps]
#  */
import argparse
import asyncio
import base64
import mimetypes
import os
import shutil
import tempfile
import time
import traceback
from contextlib import asynccontextmanager
from pathlib import Path
from zipfile import ZipFile

from fastapi import Depends, FastAPI, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.security import APIKeyHeader
from openhands_aci.editor.editor import OHEditor
from openhands_aci.editor.exceptions import ToolError
from openhands_aci.editor.results import ToolResult
from openhands_aci.utils.diff import get_diff
from pydantic import BaseModel
from starlette.background import BackgroundTask
from starlette.exceptions import HTTPException as StarletteHTTPException
from uvicorn import run

from openhands.core.exceptions import BrowserUnavailableException
from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    Action,
    BrowseInteractiveAction,
    BrowseURLAction,
    CmdRunAction,
    FileEditAction,
    FileReadAction,
    FileWriteAction,
    IPythonRunCellAction,
)
from openhands.events.event import FileEditSource, FileReadSource
from openhands.events.observation import (
    CmdOutputObservation,
    ErrorObservation,
    FileEditObservation,
    FileReadObservation,
    FileWriteObservation,
    IPythonRunCellObservation,
    Observation,
)
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.runtime.browser import browse
from openhands.runtime.browser.browser_env import BrowserEnv
from openhands.runtime.plugins import ALL_PLUGINS, JupyterPlugin, Plugin, VSCodePlugin
from openhands.runtime.utils.bash import BashSession
from openhands.runtime.utils.file_viewer import generate_file_viewer_html
from openhands.runtime.utils.files import insert_lines, read_lines
from openhands.runtime.utils.memory_monitor import MemoryMonitor
from openhands.runtime.utils.runtime_init import init_user_and_working_directory
from openhands.runtime.utils.system_stats import get_system_stats
from openhands.utils.async_utils import call_sync_from_async, wait_all


class ActionRequest(BaseModel):
    action: dict


ROOT_GID = 0

SESSION_API_KEY = os.environ.get('SESSION_API_KEY')
api_key_header = APIKeyHeader(name='X-Session-API-Key', auto_error=False)


def verify_api_key(api_key: str = Depends(api_key_header)):
    if SESSION_API_KEY and api_key != SESSION_API_KEY:
        raise HTTPException(status_code=403, detail='Invalid API Key')
    return api_key


def _execute_file_editor(
    editor: OHEditor,
    command: str,
    path: str,
    file_text: str | None = None,
    view_range: list[int] | None = None,
    old_str: str | None = None,
    new_str: str | None = None,
    insert_line: int | None = None,
    enable_linting: bool = False,
) -> tuple[str, tuple[str | None, str | None]]:
    """Execute file editor command and handle exceptions.

    Args:
        editor: The OHEditor instance
        command: Editor command to execute
        path: File path
        file_text: Optional file text content
        view_range: Optional view range tuple (start, end)
        old_str: Optional string to replace
        new_str: Optional replacement string
        insert_line: Optional line number for insertion
        enable_linting: Whether to enable linting

    Returns:
        tuple: A tuple containing the output string and a tuple of old and new file content
    """
    result: ToolResult | None = None
    try:
        result = editor(
            command=command,
            path=path,
            file_text=file_text,
            view_range=view_range,
            old_str=old_str,
            new_str=new_str,
            insert_line=insert_line,
            enable_linting=enable_linting,
        )
    except ToolError as e:
        result = ToolResult(error=e.message)

    if result.error:
        return f'ERROR:\n{result.error}', (None, None)

    if not result.output:
        logger.warning(f'No output from file_editor for {path}')
        return '', (None, None)

    return result.output, (result.old_content, result.new_content)


class ActionExecutor:
    """ActionExecutor is running inside docker sandbox.
    It is responsible for executing actions received from OpenHands backend and producing observations.
    """

    def __init__(
        self,
        plugins_to_load: list[Plugin],
        work_dir: str,
        username: str,
        user_id: int,
        browsergym_eval_env: str | None,
    ) -> None:
        self.plugins_to_load = plugins_to_load
        self._initial_cwd = work_dir
        self.username = username
        self.user_id = user_id
        _updated_user_id = init_user_and_working_directory(
            username=username, user_id=self.user_id, initial_cwd=work_dir
        )
        if _updated_user_id is not None:
            self.user_id = _updated_user_id

        self.bash_session: BashSession | None = None
        self.lock = asyncio.Lock()
        self.plugins: dict[str, Plugin] = {}
        self.file_editor = OHEditor(workspace_root=self._initial_cwd)
        self.browser: BrowserEnv | None = None
        self.browser_init_task: asyncio.Task | None = None
        self.browsergym_eval_env = browsergym_eval_env
        self.start_time = time.time()
        self.last_execution_time = self.start_time
        self._initialized = False

        self.max_memory_gb: int | None = None
        if _override_max_memory_gb := os.environ.get('RUNTIME_MAX_MEMORY_GB', None):
            self.max_memory_gb = int(_override_max_memory_gb)
            logger.info(
                f'Setting max memory to {self.max_memory_gb}GB (according to the RUNTIME_MAX_MEMORY_GB environment variable)'
            )
        else:
            logger.info('No max memory limit set, using all available system memory')

        self.memory_monitor = MemoryMonitor(
            enable=os.environ.get('RUNTIME_MEMORY_MONITOR', 'False').lower()
            in ['true', '1', 'yes']
        )
        self.memory_monitor.start_monitoring()

    @property
    def initial_cwd(self):
        return self._initial_cwd

    async def _init_browser_async(self):
        """Initialize the browser asynchronously."""
        logger.debug('Initializing browser asynchronously')
        try:
            self.browser = BrowserEnv(self.browsergym_eval_env)
            logger.debug('Browser initialized asynchronously')
        except Exception as e:
            logger.error(f'Failed to initialize browser: {e}')
            self.browser = None

    async def _ensure_browser_ready(self):
        """Ensure the browser is ready for use."""
        if self.browser is None:
            if self.browser_init_task is None:
                # Start browser initialization if it hasn't been started
                self.browser_init_task = asyncio.create_task(self._init_browser_async())
            elif self.browser_init_task.done():
                # If the task is done but browser is still None, restart initialization
                self.browser_init_task = asyncio.create_task(self._init_browser_async())

            # Wait for browser to be initialized
            if self.browser_init_task:
                logger.debug('Waiting for browser to be ready...')
                await self.browser_init_task

            # Check if browser was successfully initialized
            if self.browser is None:
                raise BrowserUnavailableException('Browser initialization failed')

        # If we get here, the browser is ready
        logger.debug('Browser is ready')
    
    async def ainit(self):
        logger.debug('Starting ActionExecutor initialization...')
        # Create BashSession instance (cheap)
        self.bash_session = BashSession(
            work_dir=self._initial_cwd,
            username=self.username,
            no_change_timeout_seconds=int(
                os.environ.get('NO_CHANGE_TIMEOUT_SECONDS', 5)
            ),
            max_memory_mb=self.max_memory_gb * 1024 if self.max_memory_gb else None,
        )

        # Start browser initialization in the background. Its completion will be awaited
        # by _ensure_browser_ready when a browser action is actually requested.
        # self.browser_init_task = asyncio.create_task(self._init_browser_async())
        # logger.debug('Browser initialization started in background')

        # Initialize bash session (synchronous, run in executor thread)
        # This is done first as plugins might depend on its state (e.g., CWD for Jupyter)
        await call_sync_from_async(self.bash_session.initialize)
        # logger.debug('Bash session initialized')
 
        # Initialize plugins in parallel
        # The timeout in wait_all is for the entire group of plugin initializations
        await wait_all(
            (self._init_plugin(plugin) for plugin in self.plugins_to_load),
            timeout=60, 
        )
        # logger.debug('All plugins initialized')

        # Post-plugin initialization steps (can be parallelized if independent)
        post_plugin_tasks = []

        # This is a temporary workaround for AgentSkills with Jupyter
        # TODO: refactor AgentSkills to be part of JupyterPlugin
        # if 'agent_skills' in self.plugins and 'jupyter' in self.plugins:
        #     logger.debug('Adding AgentSkills initialization to post-plugin tasks')
        #     post_plugin_tasks.append(
        #         self.run_ipython(
        #             IPythonRunCellAction(
        #                 code='from openhands.runtime.plugins.agent_skills.agentskills import *\n'
        #             )
        #         )
        #     )

        logger.debug('Adding bash command initialization to post-plugin tasks')
        post_plugin_tasks.append(self._init_bash_commands())

        if post_plugin_tasks:
            # logger.debug(f'Running {len(post_plugin_tasks)} post-plugin initialization tasks in parallel...')
            await asyncio.gather(*post_plugin_tasks)
            # logger.debug('Post-plugin initialization tasks completed')
        else:
            logger.debug('No post-plugin initialization tasks to run.')

        # logger.debug('Runtime client initialized.')
        self._initialized = True

    @property
    def initialized(self) -> bool:
        return self._initialized

    async def _init_plugin(self, plugin: Plugin):
        assert self.bash_session is not None
        logger.debug(f'Initializing plugin: {plugin.name}')
        await plugin.initialize(self.username) # Assuming plugin.initialize is async
        self.plugins[plugin.name] = plugin
        logger.debug(f'Plugin {plugin.name} initialized.')

        # Special handling for Jupyter CWD after its own initialization
        if isinstance(plugin, JupyterPlugin):
            logger.debug(f'Setting initial CWD for Jupyter plugin to: {self.bash_session.cwd}')
            # Ensure Jupyter starts in the same CWD as bash
            # This run_ipython call itself handles CWD syncing internally if needed.
            await self.run_ipython(
                IPythonRunCellAction(
                    code=f'import os; os.chdir("{self.bash_session.cwd}")'
                )
            )
            logger.debug(f'Jupyter plugin CWD synchronized with bash CWD: {self.bash_session.cwd}')


    async def _init_bash_commands(self):
        INIT_COMMANDS = [
            'git config --file ./.git_config user.name "openhands" && git config --file ./.git_config user.email "openhands@all-hands.dev" && alias git="git --no-pager" && export GIT_CONFIG=$(pwd)/.git_config'
            if os.environ.get('LOCAL_RUNTIME_MODE') == '1'
            else 'git config --global user.name "openhands" && git config --global user.email "openhands@all-hands.dev" && alias git="git --no-pager"'
        ]
        logger.debug(f'Initializing by running {len(INIT_COMMANDS)} bash commands...')
        for command_idx, command in enumerate(INIT_COMMANDS):
            action = CmdRunAction(command=command)
            action.set_hard_timeout(300) # Generous timeout for init commands
            logger.debug(f'Executing init command ({command_idx + 1}/{len(INIT_COMMANDS)}): {command}')
            obs = await self.run(action) # self.run handles CmdRunAction
            # Ensure it's a CmdOutputObservation, not ErrorObservation, etc.
            if not isinstance(obs, CmdOutputObservation):
                logger.error(f"Init command failed or returned unexpected observation type: {command}. Observation: {obs}")
                # Potentially raise an error or handle as critical failure
                # For now, just log and continue as original code did not hard fail here
                continue

            logger.debug(
                f'Init command ({command_idx + 1}/{len(INIT_COMMANDS)}) output (exit code: {obs.exit_code}): {obs.content}'
            )
            if obs.exit_code != 0:
                logger.warning(f"Init command '{command}' exited with non-zero code: {obs.exit_code}. Output: {obs.content}")
                # Continue as per original logic, but log a warning
        logger.debug('Bash init commands completed')

    async def run_action(self, action) -> Observation:
        async with self.lock:
            action_type = action.action
            logger.debug(f'Running action:\n{action}')
            observation = await getattr(self, action_type)(action)
            logger.debug(f'Action output:\n{observation}')
            return observation

    async def run(
        self, action: CmdRunAction
    ) -> CmdOutputObservation | ErrorObservation:
        assert self.bash_session is not None
        obs = await call_sync_from_async(self.bash_session.execute, action)
        return obs

    async def run_ipython(self, action: IPythonRunCellAction) -> Observation:
        assert self.bash_session is not None
        if 'jupyter' in self.plugins:
            _jupyter_plugin: JupyterPlugin = self.plugins['jupyter']  # type: ignore
            # This is used to make AgentSkills in Jupyter aware of the
            # current working directory in Bash
            jupyter_cwd = getattr(self, '_jupyter_cwd', None)
            if self.bash_session.cwd != jupyter_cwd:
                logger.debug(
                    f'{self.bash_session.cwd} != {jupyter_cwd} -> reset Jupyter PWD'
                )
                reset_jupyter_cwd_code = (
                    f'import os; os.chdir("{self.bash_session.cwd}")'
                )
                _aux_action = IPythonRunCellAction(code=reset_jupyter_cwd_code)
                _reset_obs: IPythonRunCellObservation = await _jupyter_plugin.run(
                    _aux_action
                )
                logger.debug(
                    f'Changed working directory in IPython to: {self.bash_session.cwd}. Output: {_reset_obs}'
                )
                self._jupyter_cwd = self.bash_session.cwd

            obs: IPythonRunCellObservation = await _jupyter_plugin.run(action)
            obs.content = obs.content.rstrip()

            if action.include_extra:
                obs.content += (
                    f'\n[Jupyter current working directory: {self.bash_session.cwd}]'
                )
                obs.content += f'\n[Jupyter Python interpreter: {_jupyter_plugin.python_interpreter_path}]'
            return obs
        else:
            raise RuntimeError(
                'JupyterRequirement not found. Unable to run IPython action.'
            )

    def _resolve_path(self, path: str, working_dir: str) -> str:
        filepath = Path(path)
        if not filepath.is_absolute():
            return str(Path(working_dir) / filepath)
        return str(filepath)

    async def read(self, action: FileReadAction) -> Observation:
        assert self.bash_session is not None
        if action.impl_source == FileReadSource.OH_ACI:
            result_str, _ = _execute_file_editor(
                self.file_editor,
                command='view',
                path=action.path,
                view_range=action.view_range,
            )

            return FileReadObservation(
                content=result_str,
                path=action.path,
                impl_source=FileReadSource.OH_ACI,
            )

        # NOTE: the client code is running inside the sandbox,
        # so there's no need to check permission
        working_dir = self.bash_session.cwd
        filepath = self._resolve_path(action.path, working_dir)
        try:
            if filepath.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp', '.gif')):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    image_data = file.read()
                    encoded_image = base64.b64encode(image_data).decode('utf-8')
                    mime_type, _ = mimetypes.guess_type(filepath)
                    if mime_type is None:
                        mime_type = 'image/png'  # default to PNG if mime type cannot be determined
                    encoded_image = f'data:{mime_type};base64,{encoded_image}'

                return FileReadObservation(path=filepath, content=encoded_image)
            elif filepath.lower().endswith('.pdf'):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    pdf_data = file.read()
                    encoded_pdf = base64.b64encode(pdf_data).decode('utf-8')
                    encoded_pdf = f'data:application/pdf;base64,{encoded_pdf}'
                return FileReadObservation(path=filepath, content=encoded_pdf)
            elif filepath.lower().endswith(('.mp4', '.webm', '.ogg')):
                with open(filepath, 'rb') as file:  # noqa: ASYNC101
                    video_data = file.read()
                    encoded_video = base64.b64encode(video_data).decode('utf-8')
                    mime_type, _ = mimetypes.guess_type(filepath)
                    if mime_type is None:
                        mime_type = 'video/mp4'  # default to MP4 if MIME type cannot be determined
                    encoded_video = f'data:{mime_type};base64,{encoded_video}'

                return FileReadObservation(path=filepath, content=encoded_video)

            with open(filepath, 'r', encoding='utf-8') as file:  # noqa: ASYNC101
                lines = read_lines(file.readlines(), action.start, action.end)
        except FileNotFoundError:
            return ErrorObservation(
                f'File not found: {filepath}. Your current working directory is {working_dir}.'
            )
        except UnicodeDecodeError:
            return ErrorObservation(f'File could not be decoded as utf-8: {filepath}.')
        except IsADirectoryError:
            return ErrorObservation(
                f'Path is a directory: {filepath}. You can only read files'
            )

        code_view = ''.join(lines)
        return FileReadObservation(path=filepath, content=code_view)

    async def write(self, action: FileWriteAction) -> Observation:
        assert self.bash_session is not None
        working_dir = self.bash_session.cwd
        filepath = self._resolve_path(action.path, working_dir)

        insert = action.content.split('\n')
        if not os.path.exists(os.path.dirname(filepath)):
            os.makedirs(os.path.dirname(filepath))

        file_exists = os.path.exists(filepath)
        if file_exists:
            file_stat = os.stat(filepath)
        else:
            file_stat = None

        mode = 'w' if not file_exists else 'r+'
        try:
            with open(filepath, mode, encoding='utf-8') as file:  # noqa: ASYNC101
                if mode != 'w':
                    all_lines = file.readlines()
                    new_file = insert_lines(insert, all_lines, action.start, action.end)
                else:
                    new_file = [i + '\n' for i in insert]

                file.seek(0)
                file.writelines(new_file)
                file.truncate()

        except FileNotFoundError:
            return ErrorObservation(f'File not found: {filepath}')
        except IsADirectoryError:
            return ErrorObservation(
                f'Path is a directory: {filepath}. You can only write to files'
            )
        except UnicodeDecodeError:
            return ErrorObservation(f'File could not be decoded as utf-8: {filepath}')

        # Attempt to handle file permissions
        try:
            if file_exists:
                assert file_stat is not None
                # restore the original file permissions if the file already exists
                os.chmod(filepath, file_stat.st_mode)
                os.chown(filepath, file_stat.st_uid, file_stat.st_gid)
            else:
                # set the new file permissions if the file is new
                os.chmod(filepath, 0o664)
                os.chown(filepath, self.user_id, self.user_id)
        except PermissionError as e:
            return ErrorObservation(
                f'File {filepath} written, but failed to change ownership and permissions: {e}'
            )
        return FileWriteObservation(content='', path=filepath)

    async def edit(self, action: FileEditAction) -> Observation:
        assert action.impl_source == FileEditSource.OH_ACI
        result_str, (old_content, new_content) = _execute_file_editor(
            self.file_editor,
            command=action.command,
            path=action.path,
            file_text=action.file_text,
            old_str=action.old_str,
            new_str=action.new_str,
            insert_line=action.insert_line,
            enable_linting=False,
        )

        return FileEditObservation(
            content=result_str,
            path=action.path,
            old_content=action.old_str,
            new_content=action.new_str,
            impl_source=FileEditSource.OH_ACI,
            diff=get_diff(
                old_contents=old_content or '',
                new_contents=new_content or '',
                filepath=action.path,
            ),
        )

    async def browse(self, action: BrowseURLAction) -> Observation:
        await self._ensure_browser_ready()
        return await browse(action, self.browser)

    async def browse_interactive(self, action: BrowseInteractiveAction) -> Observation:
        await self._ensure_browser_ready()
        return await browse(action, self.browser)

    def close(self):
        self.memory_monitor.stop_monitoring()
        if self.bash_session is not None:
            self.bash_session.close()
        if self.browser is not None:
            self.browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('port', type=int, help='Port to listen on')
    parser.add_argument('--working-dir', type=str, help='Working directory')
    parser.add_argument('--plugins', type=str, help='Plugins to initialize', nargs='+')
    parser.add_argument(
        '--username', type=str, help='User to run as', default='openhands'
    )
    parser.add_argument('--user-id', type=int, help='User ID to run as', default=1000)
    parser.add_argument(
        '--browsergym-eval-env',
        type=str,
        help='BrowserGym environment used for browser evaluation',
        default=None,
    )
    # example: python client.py 8000 --working-dir /workspace --plugins JupyterRequirement
    args = parser.parse_args()

    port_path = '/tmp/oh-server-url'
    os.makedirs(os.path.dirname(port_path), exist_ok=True)
    with open(port_path, 'w') as f:
        f.write(f'http://127.0.0.1:{args.port}')

    plugins_to_load: list[Plugin] = []
    if args.plugins:
        for plugin in args.plugins:
            if plugin not in ALL_PLUGINS:
                raise ValueError(f'Plugin {plugin} not found')
            plugins_to_load.append(ALL_PLUGINS[plugin]())  # type: ignore

    client: ActionExecutor | None = None

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        global client
        client = ActionExecutor(
            plugins_to_load,
            work_dir=args.working_dir,
            username=args.username,
            user_id=args.user_id,
            browsergym_eval_env=args.browsergym_eval_env,
        )
        await client.ainit()
        yield
        # Clean up & release the resources
        client.close()

    app = FastAPI(lifespan=lifespan)

    # TODO below 3 exception handlers were recommended by Sonnet.
    # Are these something we should keep?
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.exception('Unhandled exception occurred:')
        return JSONResponse(
            status_code=500,
            content={'detail': 'An unexpected error occurred. Please try again later.'},
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        logger.error(f'HTTP exception occurred: {exc.detail}')
        return JSONResponse(status_code=exc.status_code, content={'detail': exc.detail})

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ):
        logger.error(f'Validation error occurred: {exc}')
        return JSONResponse(
            status_code=422,
            content={'detail': 'Invalid request parameters', 'errors': exc.errors()},
        )

    @app.middleware('http')
    async def authenticate_requests(request: Request, call_next):
        if request.url.path != '/alive' and request.url.path != '/server_info':
            try:
                verify_api_key(request.headers.get('X-Session-API-Key'))
            except HTTPException as e:
                return JSONResponse(
                    status_code=e.status_code, content={'detail': e.detail}
                )
        response = await call_next(request)
        return response

    @app.get('/server_info')
    async def get_server_info():
        assert client is not None
        current_time = time.time()
        uptime = current_time - client.start_time
        idle_time = current_time - client.last_execution_time

        response = {
            'uptime': uptime,
            'idle_time': idle_time,
            'resources': get_system_stats(),
        }
        logger.info('Server info endpoint response: %s', response)
        return response

    @app.post('/execute_action')
    async def execute_action(action_request: ActionRequest):
        assert client is not None
        try:
            action = event_from_dict(action_request.action)
            if not isinstance(action, Action):
                raise HTTPException(status_code=400, detail='Invalid action type')
            client.last_execution_time = time.time()
            observation = await client.run_action(action)
            return event_to_dict(observation)
        except Exception as e:
            logger.error(f'Error while running /execute_action: {str(e)}')
            raise HTTPException(
                status_code=500,
                detail=traceback.format_exc(),
            )

    @app.post('/upload_file')
    async def upload_file(
        file: UploadFile, destination: str = '/', recursive: bool = False
    ):
        assert client is not None

        try:
            # Ensure the destination directory exists
            if not os.path.isabs(destination):
                raise HTTPException(
                    status_code=400, detail='Destination must be an absolute path'
                )

            full_dest_path = destination
            if not os.path.exists(full_dest_path):
                os.makedirs(full_dest_path, exist_ok=True)

            if recursive or file.filename.endswith('.zip'):
                # For recursive uploads, we expect a zip file
                if not file.filename.endswith('.zip'):
                    raise HTTPException(
                        status_code=400, detail='Recursive uploads must be zip files'
                    )

                zip_path = os.path.join(full_dest_path, file.filename)
                with open(zip_path, 'wb') as buffer:  # noqa: ASYNC101
                    shutil.copyfileobj(file.file, buffer)

                # Extract the zip file
                shutil.unpack_archive(zip_path, full_dest_path)
                os.remove(zip_path)  # Remove the zip file after extraction

                logger.debug(
                    f'Uploaded file {file.filename} and extracted to {destination}'
                )
            else:
                # For single file uploads
                file_path = os.path.join(full_dest_path, file.filename)
                with open(file_path, 'wb') as buffer:  # noqa: ASYNC101
                    shutil.copyfileobj(file.file, buffer)
                logger.debug(f'Uploaded file {file.filename} to {destination}')

            return JSONResponse(
                content={
                    'filename': file.filename,
                    'destination': destination,
                    'recursive': recursive,
                },
                status_code=200,
            )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.get('/download_files')
    def download_file(path: str):
        logger.debug('Downloading files')
        try:
            if not os.path.isabs(path):
                raise HTTPException(
                    status_code=400, detail='Path must be an absolute path'
                )

            if not os.path.exists(path):
                raise HTTPException(status_code=404, detail='File not found')

            with tempfile.NamedTemporaryFile(suffix='.zip', delete=False) as temp_zip:
                with ZipFile(temp_zip, 'w') as zipf:
                    for root, _, files in os.walk(path):
                        for file in files:
                            file_path = os.path.join(root, file)
                            zipf.write(
                                file_path, arcname=os.path.relpath(file_path, path)
                            )
                return FileResponse(
                    path=temp_zip.name,
                    media_type='application/zip',
                    filename=f'{os.path.basename(path)}.zip',
                    background=BackgroundTask(lambda: os.unlink(temp_zip.name)),
                )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.get('/alive')
    async def alive():
        if client is None or not client.initialized:
            return {'status': 'not initialized'}
        return {'status': 'ok'}

    # ================================
    # VSCode-specific operations
    # ================================

    @app.get('/vscode/connection_token')
    async def get_vscode_connection_token():
        assert client is not None
        if 'vscode' in client.plugins:
            plugin: VSCodePlugin = client.plugins['vscode']  # type: ignore
            return {'token': plugin.vscode_connection_token}
        else:
            return {'token': None}

    # ================================
    # File-specific operations for UI
    # ================================

    @app.post('/list_files')
    async def list_files(request: Request):
        """List files in the specified path.

        This function retrieves a list of files from the agent's runtime file store,
        excluding certain system and hidden files/directories.

        To list files:
        ```sh
        curl http://localhost:3000/api/list-files
        ```

        Args:
            request (Request): The incoming request object.
            path (str, optional): The path to list files from. Defaults to '/'.

        Returns:
            list: A list of file names in the specified path.

        Raises:
            HTTPException: If there's an error listing the files.
        """
        assert client is not None

        # get request as dict
        request_dict = await request.json()
        path = request_dict.get('path', None)

        # Get the full path of the requested directory
        if path is None:
            full_path = client.initial_cwd
        elif os.path.isabs(path):
            full_path = path
        else:
            full_path = os.path.join(client.initial_cwd, path)

        if not os.path.exists(full_path):
            # if user just removed a folder, prevent server error 500 in UI
            return []

        try:
            # Check if the directory exists
            if not os.path.exists(full_path) or not os.path.isdir(full_path):
                return []

            entries = os.listdir(full_path)

            # Separate directories and files
            directories = []
            files = []
            for entry in entries:
                # Remove leading slash and any parent directory components
                entry_relative = entry.lstrip('/').split('/')[-1]

                # Construct the full path by joining the base path with the relative entry path
                full_entry_path = os.path.join(full_path, entry_relative)
                if os.path.exists(full_entry_path):
                    is_dir = os.path.isdir(full_entry_path)
                    if is_dir:
                        # add trailing slash to directories
                        # required by FE to differentiate directories and files
                        entry = entry.rstrip('/') + '/'
                        directories.append(entry)
                    else:
                        files.append(entry)

            # Sort directories and files separately
            directories.sort(key=lambda s: s.lower())
            files.sort(key=lambda s: s.lower())

            # Combine sorted directories and files
            sorted_entries = directories + files
            return sorted_entries

        except Exception as e:
            logger.error(f'Error listing files: {e}')
            return []

    @app.get('/view')
    async def view_file(path: str, request: Request):
        """View a file using an embedded viewer.

        Args:
            path (str): The absolute path of the file to view.
            request (Request): The FastAPI request object.

        Returns:
            HTMLResponse: An HTML page with an appropriate viewer for the file.
        """
        # Security check: Only allow requests from localhost
        client_host = request.client.host if request.client else None
        if client_host not in ['127.0.0.1', 'localhost', '::1']:
            logger.warning(f'Unauthorized file view attempt from {client_host}')
            return HTMLResponse(
                content='<h1>Access Denied</h1><p>This endpoint is only accessible from localhost</p>',
                status_code=403,
            )

        if not os.path.isabs(path):
            return HTMLResponse(
                content=f'<h1>Error: Path must be absolute</h1><p>{path}</p>',
                status_code=400,
            )

        if not os.path.exists(path):
            return HTMLResponse(
                content=f'<h1>Error: File not found</h1><p>{path}</p>', status_code=404
            )

        if os.path.isdir(path):
            return HTMLResponse(
                content=f'<h1>Error: Path is a directory</h1><p>{path}</p>',
                status_code=400,
            )

        try:
            html_content = generate_file_viewer_html(path)
            return HTMLResponse(content=html_content)

        except Exception as e:
            logger.error(f'Error serving file viewer: {str(e)}')
            return HTMLResponse(
                content=f'<h1>Error viewing file</h1><p>{path}</p><p>{str(e)}</p>',
                status_code=500,
            )

    logger.debug(f'Starting action execution API on port {args.port}')
    run(app, host='0.0.0.0', port=args.port)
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
# openhands/core/schema.py/__init__.py:-
'''
from openhands.core.schema.action import ActionType
from openhands.core.schema.agent import AgentState, OT_Agent
from openhands.core.schema.observation import ObservationType

__all__ = [
    'ActionType',
    'ObservationType',
    'AgentState',
    'OT_Agent',
]

'''
# openhands\core\schema\action.py:-
'''
from enum import Enum


class ActionType(str, Enum):
    MESSAGE = 'message'
    """Represents a message.
    """

    START = 'start'
    """Starts a new development task OR send chat from the user. Only sent by the client.
    """

    READ = 'read'
    """Reads the content of a file.
    """

    WRITE = 'write'
    """Writes the content to a file.
    """

    EDIT = 'edit'
    """Edits a file by providing a draft.
    """

    RUN = 'run'
    """Runs a command.
    """

    RUN_IPYTHON = 'run_ipython'
    """Runs a IPython cell.
    """

    BROWSE = 'browse'
    """Opens a web page.
    """

    BROWSE_INTERACTIVE = 'browse_interactive'
    """Interact with the browser instance.
    """

    DELEGATE = 'delegate'
    """Delegates a task to another agent.
    """

    DELEGATE_TO_EXISTING_AGENT = 'delegate_to_existing_agent'

    THINK = 'think'
    """Logs a thought.
    """

    FINISH = 'finish'
    """If you're absolutely certain that you've completed your task and have tested your work,
    use the finish action to stop working.
    """

    REJECT = 'reject'
    """If you're absolutely certain that you cannot complete the task with given requirements,
    use the reject action to stop working.
    """

    NULL = 'null'

    PAUSE = 'pause'

    """Pauses the task.
    """

    RESUME = 'resume'
    """Resumes the task.
    """

    STOP = 'stop'
    """Stops the task. Must send a start action to restart a new task.
    """

    CHANGE_AGENT_STATE = 'change_agent_state'

    PUSH = 'push'
    """Push a branch to github."""

    SEND_PR = 'send_pr'
    """Send a PR to github."""

    RECALL = 'recall'
    """Retrieves content from a user workspace, microagent, or other source."""
    
    PLAN = 'plan'
    """Presents a structured plan to the user for approval/rejection."""
    
    PLAN_RESPONSE = 'plan_response'
    """User's response to a plan (confirmed/rejected with feedback)."""
'''
# openhands\core\schema\agent.py:-
'''
from enum import Enum


class AgentState(str, Enum):
    LOADING = 'loading'
    """The agent is loading.
    """

    RUNNING = 'running'
    """The agent is running.
    """

    AWAITING_USER_INPUT = 'awaiting_user_input'
    """The agent is awaiting user input.
    """

    PAUSED = 'paused'
    """The agent is paused.
    """

    STOPPED = 'stopped'
    """The agent is stopped.
    """

    FINISHED = 'finished'
    """The agent is finished with the current task.
    """

    REJECTED = 'rejected'
    """The agent rejects the task.
    """

    ERROR = 'error'
    """An error occurred during the task.
    """

    AWAITING_USER_CONFIRMATION = 'awaiting_user_confirmation'
    """The agent is awaiting user confirmation.
    """

    AWAITING_DELEGATE_RESPONSE = "awaiting_delegate_response"
    
    USER_CONFIRMED = 'user_confirmed'
    """The user confirmed the agent's action.
    """

    USER_REJECTED = 'user_rejected'
    """The user rejected the agent's action.
    """

    RATE_LIMITED = 'rate_limited'
    """The agent is rate limited.
    """


class OT_Agent(str,Enum):
    MEDIA_AGENT = 'medai_agent'
    
'''
# openhands\core\schema\observation.py:-
'''
from enum import Enum


class ObservationType(str, Enum):
    READ = 'read'
    """The content of a file
    """

    WRITE = 'write'

    EDIT = 'edit'

    BROWSE = 'browse'
    """The HTML content of a URL
    """

    RUN = 'run'
    """The output of a command
    """

    RUN_IPYTHON = 'run_ipython'
    """Runs a IPython cell.
    """

    CHAT = 'chat'
    """A message from the user
    """

    DELEGATE = 'delegate'
    """The result of a task delegated to another agent
    """
    INTER_AGENT_DELEGATE_RESULT= 'INTER_AGENT_DELEGATE_RESULT'
    
    MESSAGE = 'message'

    ERROR = 'error'

    SUCCESS = 'success'

    NULL = 'null'

    THINK = 'think'

    AGENT_STATE_CHANGED = 'agent_state_changed'

    USER_REJECTED = 'user_rejected'

    CONDENSE = 'condense'
    """Result of a condensation operation."""

    RECALL = 'recall'
    """Result of a recall operation. This can be the workspace context, a microagent, or other types of information."""
'''

# openhands/events/observation/agent.py:-
'''
from dataclasses import dataclass, field

from openhands.core.schema import ObservationType
from openhands.events.event import RecallType
from openhands.events.observation.observation import Observation


@dataclass
class AgentStateChangedObservation(Observation):
    """This data class represents the result from delegating to another agent"""

    agent_state: str
    reason: str = ''    
    observation: str = ObservationType.AGENT_STATE_CHANGED

    @property
    def message(self) -> str:
        return ''


@dataclass
class AgentCondensationObservation(Observation):
    """The output of a condensation action."""

    observation: str = ObservationType.CONDENSE

    @property
    def message(self) -> str:
        return self.content


@dataclass
class AgentThinkObservation(Observation):
    """The output of a think action.

    In practice, this is a no-op, since it will just reply a static message to the agent
    acknowledging that the thought has been logged.
    """

    observation: str = ObservationType.THINK

    @property
    def message(self) -> str:
        return self.content


@dataclass
class MicroagentKnowledge:
    """
    Represents knowledge from a triggered microagent.

    Attributes:
        name: The name of the microagent that was triggered
        trigger: The word that triggered this microagent
        content: The actual content/knowledge from the microagent
    """

    name: str
    trigger: str
    content: str


@dataclass
class RecallObservation(Observation):
    """The retrieval of content from a microagent or more microagents."""

    recall_type: RecallType
    observation: str = ObservationType.RECALL

    # workspace context
    repo_name: str = ''
    repo_directory: str = ''
    repo_instructions: str = ''
    runtime_hosts: dict[str, int] = field(default_factory=dict)
    additional_agent_instructions: str = ''
    date: str = ''

    # knowledge
    microagent_knowledge: list[MicroagentKnowledge] = field(default_factory=list)
    """
    A list of MicroagentKnowledge objects, each containing information from a triggered microagent.

    Example:
    [
        MicroagentKnowledge(
            name="python_best_practices",
            trigger="python",
            content="Always use virtual environments for Python projects."
        ),
        MicroagentKnowledge(
            name="git_workflow",
            trigger="git",
            content="Create a new branch for each feature or bugfix."
        )
    ]
    """

    @property
    def message(self) -> str:
        return (
            'Added workspace context'
            if self.recall_type == RecallType.WORKSPACE_CONTEXT
            else 'Added microagent knowledge'
        )

    def __str__(self) -> str:
        # Build a string representation
        fields = []
        if self.recall_type == RecallType.WORKSPACE_CONTEXT:
            fields.extend(
                [
                    f'recall_type={self.recall_type}',
                    f'repo_name={self.repo_name}',
                    f'repo_instructions={self.repo_instructions[:20]}...',
                    f'runtime_hosts={self.runtime_hosts}',
                    f'additional_agent_instructions={self.additional_agent_instructions[:20]}...',
                    f'date={self.date}',
                ]
            )
        else:
            fields.extend(
                [
                    f'recall_type={self.recall_type}',
                ]
            )
        if self.microagent_knowledge:
            fields.extend(
                [
                    f'microagent_knowledge={", ".join([m.name for m in self.microagent_knowledge])}',
                ]
            )

        return f'**RecallObservation**\n{", ".join(fields)}'
'''
</backend_files>
