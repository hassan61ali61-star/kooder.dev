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