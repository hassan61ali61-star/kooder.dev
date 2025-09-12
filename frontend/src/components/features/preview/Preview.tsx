// frontend/src/components/features/preview/Preview.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaArrowRight, FaRedo, FaExternalLinkAlt } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '#/store';
import { setActivePort, setError } from '#/state/preview-slice';
import { selectRunningApps, selectActivePort, selectActiveApp } from '#/state/preview-slice';

export function Preview() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const dispatch = useDispatch();
  const runningApps = useSelector(selectRunningApps);
  const activePort = useSelector(selectActivePort);
  const activeApp = useSelector(selectActiveApp);
  const error = useSelector((state: RootState) => state.preview.error);
  
  const [isPortDropdownOpen, setIsPortDropdownOpen] = useState(false);
  const [isVersionDropdownOpen, setIsVersionDropdownOpen] = useState(false); // NEW: Version dropdown state
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [route, setRoute] = useState<string>('/');
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0); // NEW: Selected file index

  // NEW: Check if active app has file paths
  const hasFilePaths = activeApp && activeApp.filePaths && activeApp.filePaths.length > 0;

  // Debug logging to identify the issue
  useEffect(() => {
    if (activeApp) {
      console.log('Preview Debug - Active App:', {
        port: activeApp.port,
        filePaths: activeApp.filePaths,
        hasFilePaths: hasFilePaths,
        selectedFileIndex: selectedFileIndex
      });
    }
  }, [activeApp, hasFilePaths, selectedFileIndex]);

  // Generate the preview URL using the kooder.dev format
  const getPreviewUrl = (port: number, path: string = '/') => {
    // NEW: If we have file paths, use the selected file as the path
    if (hasFilePaths && activeApp.filePaths) {
      const selectedFile = activeApp.filePaths[selectedFileIndex];
      // Ensure the path starts with /
      const filePath = selectedFile.startsWith('/') ? selectedFile : `/${selectedFile}`;
      return `https://${port}.kooder.dev${filePath}`;
    }
    return `https://${port}.kooder.dev${path}`;
  };

  // Get current iframe URL
  const currentUrl = activeApp ? getPreviewUrl(activeApp.port, route) : '';

  // Update route when active app changes
  useEffect(() => {
    if (!activeApp) {
      setRoute('/');
      setSelectedFileIndex(0); // Reset file selection
    }
  }, [activeApp]);

  // Handle port selection
  const handlePortSelect = (port: number) => {
    dispatch(setActivePort(port));
    setIsPortDropdownOpen(false);
    setRoute('/'); // Reset to root when switching apps
    setSelectedFileIndex(0); // Reset file selection
  };

  // NEW: Handle version/file selection
  const handleFileSelect = (index: number) => {
    setSelectedFileIndex(index);
    setIsVersionDropdownOpen(false);
    setRefreshKey(prev => prev + 1); // Refresh iframe with new file
  };

  // Navigation functions
  const reloadIframe = () => {
    setRefreshKey(prev => prev + 1);
  };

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

  const handleIframeLoad = () => {
    if (iframeRef.current) {
      try {
        const frameWindow = iframeRef.current.contentWindow;
        if (frameWindow) {
          // Try to detect navigation changes
          setCanGoBack(frameWindow.history.length > 1);
          setCanGoForward(false);
        }
      } catch (err) {
        // Cross-origin restrictions might prevent access
        console.debug('Cannot access iframe history due to cross-origin restrictions');
      }
    }
  };

  const handleIframeError = () => {
    console.error('Failed to load preview at:', currentUrl);
    dispatch(setError('Failed to load preview'));
  };

  const openInNewTab = () => {
    if (currentUrl) {
      window.open(currentUrl, '_blank');
    }
  };

  const handleRouteChange = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && activeApp && !hasFilePaths) {
      // Only allow manual route changes when not using file paths
      const newUrl = getPreviewUrl(activeApp.port, route);
      setRefreshKey(prev => prev + 1);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Address Bar */}
      <div className="bg-background p-2 flex items-center gap-1.5 border-b border-border">
        {/* Navigation Controls */}
        <button
          onClick={handleGoBack}
          disabled={!canGoBack}
          className={`p-2 rounded hover:bg-accent ${!canGoBack ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go back"
        >
          <FaArrowLeft size={16} className="text-muted-foreground" />
        </button>

        <button
          onClick={handleGoForward}
          disabled={!canGoForward}
          className={`p-2 rounded hover:bg-accent ${!canGoForward ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go forward"
        >
          <FaArrowRight size={16} className="text-muted-foreground" />
        </button>
        
        <button
          onClick={reloadIframe}
          className="p-2 rounded hover:bg-accent"
          title="Reload the preview"
        >
          <FaRedo size={16} className="text-muted-foreground" />
        </button>

        <button
          onClick={openInNewTab}
          disabled={!currentUrl}
          className={`p-2 rounded hover:bg-accent ${!currentUrl ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Open in new tab"
        >
          <FaExternalLinkAlt size={16} className="text-muted-foreground" />
        </button>

        {/* URL Bar */}
        <div className="flex items-center flex-grow bg-muted border border-border text-muted-foreground rounded-full focus-within:bg-background focus-within:border-blue-500 focus-within:text-foreground">
          {runningApps.length > 0 ? (
            <>
              {/* Port Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsPortDropdownOpen(!isPortDropdownOpen)}
                  className="flex items-center pl-3 pr-0 py-1"
                >
                  <span className="text-muted-foreground">https://</span>
                  <span className="flex items-center px-2 py-1 bg-muted border border-border rounded-md text-foreground hover:bg-accent">
                    {activePort || 'Select Port'}
                    <svg
                      className="ml-1 h-4 w-4 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                  <span className="text-muted-foreground">.kooder.dev</span>
                </button>

                {/* Port Dropdown */}
                {isPortDropdownOpen && (
                  <div className="absolute left-0 mt-2 bg-background border border-border rounded shadow-lg min-w-[140px] z-50">
                    <div className="px-4 py-2 border-b border-border text-sm font-semibold text-foreground">
                      Running Apps
                    </div>
                    {runningApps.map((app) => (
                      <div
                        key={app.port}
                        className="flex items-center px-4 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        onClick={() => handlePortSelect(app.port)}
                      >
                        <span
                          className={
                            activePort === app.port
                              ? 'text-blue-500'
                              : 'text-muted-foreground hover:text-foreground'
                          }
                        >
                          Port {app.port}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* NEW: Version/File Selector or Route Input */}
              {hasFilePaths ? (
                <div className="relative flex items-center">
                  <span className="text-muted-foreground px-1">/</span>
                  <button
                    type="button"
                    onClick={() => setIsVersionDropdownOpen(!isVersionDropdownOpen)}
                    className="flex items-center px-2 py-1 bg-muted border border-border rounded-md text-foreground hover:bg-accent"
                  >
                    Version {selectedFileIndex + 1}
                    <svg
                      className="ml-1 h-4 w-4 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* Version Dropdown */}
                  {isVersionDropdownOpen && (
                    <div className="absolute left-0 top-full mt-2 bg-background border border-border rounded shadow-lg min-w-[140px] z-50">
                      <div className="px-4 py-2 border-b border-border text-sm font-semibold text-foreground">
                        Select Version
                      </div>
                      {activeApp.filePaths!.map((filePath, index) => (
                        <div
                          key={index}
                          className="flex flex-col px-4 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground"
                          onClick={() => handleFileSelect(index)}
                        >
                          <span
                            className={
                              selectedFileIndex === index
                                ? 'text-blue-500 font-medium'
                                : 'text-foreground'
                            }
                          >
                            Version {index + 1}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {filePath}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Show the actual file path for reference */}
                  <span className="text-xs text-muted-foreground pl-2">
                    ({activeApp.filePaths[selectedFileIndex]})
                  </span>
                </div>
              ) : (
                /* Original Route Input */
                <input
                  ref={inputRef}
                  className="bg-transparent outline-none pl-0 pr-1 py-1 text-sm flex-1"
                  type="text"
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  onKeyDown={handleRouteChange}
                  placeholder="/path"
                  disabled={!activeApp}
                />
              )}
            </>
          ) : (
            /* Empty state for URL bar */
            <div className="flex items-center px-3 py-1 flex-1">
              <span className="text-muted-foreground">No application running</span>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(isPortDropdownOpen || isVersionDropdownOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsPortDropdownOpen(false);
            setIsVersionDropdownOpen(false);
          }}
        />
      )}

      {/* Main Preview Content */}
      <div className="flex-1">
        {/* No running apps */}
        {runningApps.length === 0 && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">
                No applications are currently running.
              </p>
              <p className="text-sm text-muted-foreground">
                Ask the agent to start your application to see it here.
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <p className="text-red-500 mb-2">{error}</p>
              <button 
                onClick={() => dispatch(setError(null))}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Preview iframe */}
        {runningApps.length > 0 && activeApp && !error && (
          <iframe
            key={`${activeApp.port}-${refreshKey}-${selectedFileIndex}`}
            ref={iframeRef}
            className="border-none w-full h-full bg-background"
            src={currentUrl}
            onError={handleIframeError}
            onLoad={handleIframeLoad}
            allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi; clipboard-read; clipboard-write"
            sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-modals allow-downloads"
            title="Application Preview"
          />
        )}

        {/* Apps available but none selected */}
        {runningApps.length > 0 && !activeApp && !error && (
          <div className="flex w-full h-full justify-center items-center bg-background">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">
                Select an application to preview.
              </p>
              <p className="text-sm text-muted-foreground">
                {runningApps.length} app{runningApps.length > 1 ? 's' : ''} running.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}