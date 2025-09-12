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
  const [isFileDropdownOpen, setIsFileDropdownOpen] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [route, setRoute] = useState<string>('/');
  const [selectedFile, setSelectedFile] = useState<string>('');

  // Check if active app has file paths
  const hasFilePaths = !!(activeApp?.filePaths && activeApp.filePaths.length > 0);

  // Debug logging
  useEffect(() => {
    console.log('Preview Component Debug:', {
      activeApp: activeApp,
      hasFilePaths: hasFilePaths,
      filePaths: activeApp?.filePaths,
      selectedFile: selectedFile,
      runningApps: runningApps
    });
  }, [activeApp, hasFilePaths, selectedFile, runningApps]);

  // Initialize selected file when app changes or files become available
  useEffect(() => {
    if (hasFilePaths && activeApp.filePaths) {
      // Set the first file as default if no file is selected
      if (!selectedFile || !activeApp.filePaths.includes(selectedFile)) {
        const firstFile = activeApp.filePaths[0];
        setSelectedFile(firstFile);
        console.log('Setting default file:', firstFile);
      }
    } else {
      setSelectedFile('');
    }
  }, [activeApp, hasFilePaths]);

  // Generate the preview URL
  const getPreviewUrl = (port: number) => {
    if (hasFilePaths && selectedFile) {
      // Use selected file as the path
      const filePath = selectedFile.startsWith('/') ? selectedFile : `/${selectedFile}`;
      console.log('Generated URL with file:', `https://${port}.kooder.dev${filePath}`);
      return `https://${port}.kooder.dev${filePath}`;
    }
    // Use manual route
    const path = route.startsWith('/') ? route : `/${route}`;
    console.log('Generated URL with route:', `https://${port}.kooder.dev${path}`);
    return `https://${port}.kooder.dev${path}`;
  };

  // Get current iframe URL
  const currentUrl = activeApp ? getPreviewUrl(activeApp.port) : '';

  // Handle port selection
  const handlePortSelect = (port: number) => {
    dispatch(setActivePort(port));
    setIsPortDropdownOpen(false);
    setRoute('/');
    setSelectedFile('');
  };

  // Handle file selection
  const handleFileSelect = (fileName: string) => {
    console.log('File selected:', fileName);
    setSelectedFile(fileName);
    setIsFileDropdownOpen(false);
    setRefreshKey(prev => prev + 1); // Refresh iframe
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
          setCanGoBack(frameWindow.history.length > 1);
          setCanGoForward(false);
        }
      } catch (err) {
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

              {/* File Selector OR Route Input */}
              {hasFilePaths && activeApp?.filePaths ? (
                // File selector when files are available
                <div className="relative flex items-center flex-1">
                  <span className="text-muted-foreground px-1">/</span>
                  <button
                    type="button"
                    onClick={() => setIsFileDropdownOpen(!isFileDropdownOpen)}
                    className="flex items-center px-3 py-1.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors mx-1"
                  >
                    <span className="font-medium">
                      {selectedFile || 'Select File'}
                    </span>
                    <svg
                      className="ml-2 h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* File Dropdown */}
                  {isFileDropdownOpen && (
                    <div className="absolute left-0 top-full mt-2 bg-background border border-border rounded-lg shadow-xl min-w-[250px] max-h-[300px] overflow-y-auto z-50">
                      <div className="px-4 py-2 border-b border-border text-sm font-semibold text-foreground bg-muted sticky top-0">
                        Available Files ({activeApp.filePaths.length})
                      </div>
                      {activeApp.filePaths.map((fileName, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-accent transition-colors"
                          onClick={() => handleFileSelect(fileName)}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={
                                selectedFile === fileName
                                  ? 'text-blue-500 font-semibold'
                                  : 'text-foreground'
                              }
                            >
                              {fileName}
                            </span>
                          </div>
                          {selectedFile === fileName && (
                            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Show file count */}
                  {activeApp.filePaths.length > 1 && (
                    <span className="text-xs text-muted-foreground ml-2">
                      ({activeApp.filePaths.length} files)
                    </span>
                  )}
                </div>
              ) : (
                // Manual route input when no files
                <input
                  ref={inputRef}
                  className="bg-transparent outline-none px-1 py-1 text-sm flex-1"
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
      {(isPortDropdownOpen || isFileDropdownOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsPortDropdownOpen(false);
            setIsFileDropdownOpen(false);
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
            key={`${activeApp.port}-${refreshKey}-${selectedFile}`}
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