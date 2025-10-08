// frontend/src/components/features/workspace/Workspace.tsx
import React, { useState, useRef, useCallback, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import { DiGit } from "react-icons/di";

import CodeIcon from "#/icons/code.svg?react";
import { I18nKey } from "#/i18n/declaration";
import { FilesProvider } from "#/context/files";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { NavTab } from "#/components/layout/nav-tab";
import { cn } from "#/utils/utils";
import { selectShouldAutoNavigate, clearAutoNavigate } from "#/state/preview-slice";

interface WorkspaceProps {
  Terminal: React.LazyExoticComponent<(props: { secrets: string[] }) => React.ReactElement>;
  secrets: string[];
}

export function Workspace({ Terminal, secrets }: WorkspaceProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Listen for auto-navigation trigger
  const shouldAutoNavigate = useSelector(selectShouldAutoNavigate);
  
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [terminalHeight, setTerminalHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startHeight, setStartHeight] = useState(200);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAutoNavigatedRef = useRef(false);

  // Check which tab is active
  const isWorkspaceTab = !location.pathname.includes('served') && 
                         !location.pathname.includes('browser') && 
                         !location.pathname.includes('changes');
  const isPreviewTab = location.pathname.includes('served');
  const isBrowserTab = location.pathname.includes('browser');
  const isChangesTab = location.pathname.includes('changes');

  // Auto-navigate to preview when shouldAutoNavigate becomes true
  useEffect(() => {
    if (shouldAutoNavigate && isWorkspaceTab && !hasAutoNavigatedRef.current) {
      console.log('Auto-navigating to preview tab due to app start');
      hasAutoNavigatedRef.current = true;
      // Clear the flag immediately to prevent re-triggering
      dispatch(clearAutoNavigate());
      // Small delay to ensure state update completes
      setTimeout(() => {
        navigate('served');
      }, 0);
    }
  }, [shouldAutoNavigate, isWorkspaceTab, navigate, dispatch]);

  // Reset the auto-navigate ref when shouldAutoNavigate becomes false
  useEffect(() => {
    if (!shouldAutoNavigate) {
      hasAutoNavigatedRef.current = false;
    }
  }, [shouldAutoNavigate]);

  // Clear auto-navigate flag when user manually navigates to non-workspace tabs
  useEffect(() => {
    if (!isWorkspaceTab && shouldAutoNavigate) {
      // User manually switched tabs, clear the auto-navigate flag
      dispatch(clearAutoNavigate());
    }
  }, [isWorkspaceTab, shouldAutoNavigate, dispatch]);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    setStartY(e.clientY);
    setStartHeight(terminalHeight);
  }, [terminalHeight]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    
    const deltaY = startY - e.clientY; // Inverted because we want dragging up to increase height
    const newHeight = startHeight + deltaY;
    
    if (newHeight >= 36 && newHeight <= 600) { // min 36px (header), max 600px
      setTerminalHeight(newHeight);
      if (newHeight > 36 && !isTerminalOpen) {
        setIsTerminalOpen(true);
      }
    }
  }, [isResizing, startY, startHeight, isTerminalOpen]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);
  
  const labels = [
    {
      label: t(I18nKey.WORKSPACE$TITLE),
      to: "",
      icon: <CodeIcon width={16} height={16} />,
    },
    {
      label: "Preview",
      to: "served",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fillRule="evenodd" clipRule="evenodd" d="M2 3C1.44772 3 1 3.44772 1 4V12C1 12.5523 1.44772 13 2 13H14C14.5523 13 15 12.5523 15 12V4C15 3.44772 14.5523 3 14 3H2ZM2.5 4.5H13.5V11.5H2.5V4.5Z" fill="currentColor"/>
          <path d="M4 6H12V10H4V6Z" fill="currentColor"/>
        </svg>
      ),
    },
    {
      label: "Changes",
      to: "changes",
      icon: <DiGit width={16} height={16} />,
    },
    {
      label: "Browser",
      to: "browser",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fillRule="evenodd" clipRule="evenodd" d="M8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1ZM2.5 8C2.5 4.96243 4.96243 2.5 8 2.5V8H2.5ZM8 9.5H2.5C2.5 11.0376 3.46243 13.5 8 13.5V9.5ZM9.5 13.5C11.0376 13.5 13.5 11.0376 13.5 8H9.5V13.5ZM9.5 6.5V2.5C11.0376 2.5 13.5 4.96243 13.5 8H9.5V6.5Z" fill="currentColor"/>
        </svg>
      ),
    },
  ];

  // Determine if terminal should be shown (only for workspace tab)
  const showTerminal = isWorkspaceTab;

  return (
    <div 
      ref={containerRef} 
      className="material-medium sticky top-0 h-full min-w-[420px] text-sm z-10 bg-background border border-border rounded-lg shadow-[0_2px_2px_0_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden"
    >
      {/* Header with tabs - redesigned tab boxes */}
      <div className="flex h-9 w-full shrink-0 items-center justify-between gap-2 px-3 bg-background border-b border-border">
        <div className="flex items-center gap-2">
          {/* Tab container with proper tab styling */}
          <div className="segmented-container">
            {labels.map(({ label: l, to, icon }) => (
              <NavTab 
                key={to} 
                to={to} 
                label={l} 
                icon={icon}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        <div className="relative min-h-0 w-full flex-1 flex flex-col">
          <div className="relative w-full h-full min-h-0 flex-1 border-t border-border overflow-hidden">
            {isWorkspaceTab ? (
              <FilesProvider>
                <Outlet />
              </FilesProvider>
            ) : (
              <div className="w-full h-full">
                <Outlet />
              </div>
            )}
          </div>
        </div>
        
        {/* Terminal/Console section - show for workspace and changes tabs */}
        {showTerminal && (
          <div 
            className="relative z-20 border-t border-border"
            style={{ 
              height: isTerminalOpen ? `${Math.max(terminalHeight, 36)}px` : '36px',
              opacity: 1,
              willChange: 'opacity',
              transform: 'none',
              transformOrigin: '50% 50% 0px'
            }}
          >
            {/* Resizer - clean single line design (horizontal) */}
            <div
              className={cn(
                "group absolute z-10 inset-x-0 h-4 cursor-row-resize -top-2 flex items-center justify-center bg-transparent hover:bg-blue-500/10 transition-colors",
                isResizing && "bg-blue-500/20"
              )}
              onMouseDown={startResizing}
            >
              <div className={cn(
                "w-8 h-0.5 bg-border group-hover:bg-blue-500 transition-colors rounded-full",
                isResizing && "bg-blue-500"
              )} />
            </div>

            <div className="absolute inset-0">
              <div className="bg-muted relative flex size-full flex-col">
                {/* Console header */}
                <div 
                  className="flex h-9 w-full shrink-0 cursor-pointer items-center justify-between hover:text-foreground border-b border-border"
                  onClick={() => setIsTerminalOpen(!isTerminalOpen)}
                >
                  <div className="flex items-center gap-1.5 px-3 text-sm text-muted-foreground transition-all group-hover:text-foreground">
                    <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                      <path fillRule="evenodd" clipRule="evenodd" d="M1.5 2.5H14.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V2.5ZM0 1H1.5H14.5H16V2.5V12.5C16 13.8807 14.8807 15 13.5 15H2.5C1.11929 15 0 13.8807 0 12.5V2.5V1ZM4 11.1339L4.44194 10.6919L6.51516 8.61872C6.85687 8.27701 6.85687 7.72299 6.51517 7.38128L4.44194 5.30806L4 4.86612L3.11612 5.75L3.55806 6.19194L5.36612 8L3.55806 9.80806L3.11612 10.25L4 11.1339ZM8 9.75494H8.6225H11.75H12.3725V10.9999H11.75H8.6225H8V9.75494Z" fill="currentColor"></path>
                    </svg>
                    <TerminalStatusLabel />
                  </div>
                  <div className="flex gap-0.5 pr-2">
                    <button className="v0-button v0-button-ghost h-6 px-2 text-xs rounded-lg text-muted-foreground">
                      {isTerminalOpen ? (
                        <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                          <path fillRule="evenodd" clipRule="evenodd" d="M8.7071 3.14644C8.31657 2.75591 7.68341 2.75592 7.29288 3.14644L3.46966 6.96966L2.93933 7.49999L3.99999 8.56065L4.53032 8.03032L7.99999 4.56065L11.4697 8.03032L12 8.56065L13.0607 7.49999L12.5303 6.96966L8.7071 3.14644Z" fill="currentColor"></path>
                        </svg>
                      ) : (
                        <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                          <path fillRule="evenodd" clipRule="evenodd" d="M8.7071 12.8536C8.31657 13.2441 7.68341 13.2441 7.29288 12.8536L3.46966 9.03033L2.93933 8.5L3.99999 7.43934L4.53032 7.96967L7.99999 11.4393L11.4697 7.96967L12 7.43934L13.0607 8.5L12.5303 9.03033L8.7071 12.8536Z" fill="currentColor"></path>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Terminal content */}
                <div className="flex size-full flex-col items-stretch overflow-hidden bg-transparent">
                  <div className="relative size-full" style={{contain: 'strict'}}>
                    <div className="h-full w-full overflow-y-auto custom-scrollbar" style={{overflowAnchor: 'none'}}>
                      <div className="mx-auto w-full">
                        {isTerminalOpen ? (
                          <div className="flex-grow min-h-0 p-2">
                            <React.Suspense fallback={<div className="h-full bg-background" />}>
                              <Terminal secrets={secrets} />
                            </React.Suspense>
                          </div>
                        ) : (
                          <div className="flex h-full items-center justify-center p-4">
                            <div className="text-center text-sm text-muted-foreground">Terminal collapsed</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}