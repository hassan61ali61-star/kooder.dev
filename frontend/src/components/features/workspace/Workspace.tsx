import React, { useState, useRef, useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaServer } from "react-icons/fa";
import { VscChevronDown, VscChevronUp } from "react-icons/vsc";

import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { I18nKey } from "#/i18n/declaration";
import { FilesProvider } from "#/context/files";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { ServedAppLabel } from "#/components/layout/served-app-label";
import { NavTab } from "#/components/layout/nav-tab";
import { cn } from "#/utils/utils";

interface WorkspaceProps {
  Terminal: React.LazyExoticComponent<(props: { secrets: string[] }) => React.ReactElement>;
  secrets: string[];
}

export function Workspace({ Terminal, secrets }: WorkspaceProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [terminalHeight, setTerminalHeight] = useState(300);
  const [isResizing, setIsResizing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startHeight, setStartHeight] = useState(300);
  const containerRef = useRef<HTMLDivElement>(null);

  // Check if we're on the workspace tab (not on 'served' route)
  const isWorkspaceTab = !location.pathname.includes('served');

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
      icon: <GlobeIcon width={16} height={16} />,
    },
  ];

  return (
    <div 
      ref={containerRef} 
      className="material-medium sticky top-0 h-full min-w-[420px] text-sm z-10 bg-background border border-border rounded-lg shadow-[0_2px_2px_0_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden"
    >
      {/* Header with tabs - matching v0 design */}
      <div className="flex h-12 w-full shrink-0 items-center justify-between gap-2 px-2 bg-background border-b border-border">
        <div className="flex min-w-0 flex-1 flex-row items-center gap-1.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="relative flex w-fit min-w-0 flex-1 items-center gap-2 overflow-x-auto">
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
        </div>
        
        {/* Header actions */}
        <div className="flex w-fit items-center justify-end gap-1">
          <div className="flex items-center gap-1.5">
            <button className="v0-button v0-button-ghost size-7 rounded-md px-0 text-gray-500">
              <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                <path fillRule="evenodd" clipRule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75ZM13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="h-full min-h-0 w-full min-w-0 flex flex-col flex-1">
        <div className={cn(
          "relative min-h-0 w-full grow",
          isWorkspaceTab ? "flex-1" : "flex-1" // Take full height when terminal is hidden
        )}>
          <div className="relative size-full min-h-0 flex-1 border-t border-border overflow-hidden">
            <FilesProvider>
              <Outlet />
            </FilesProvider>
          </div>
        </div>
        
        {/* Terminal/Console section - only show in workspace tab */}
        {isWorkspaceTab && (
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
                  className="flex h-9 w-full shrink-0 cursor-pointer items-center justify-between hover:text-gray-900 border-b border-border"
                  onClick={() => setIsTerminalOpen(!isTerminalOpen)}
                >
                  <div className="flex items-center gap-1.5 px-3 text-sm text-gray-500 transition-all group-hover:text-gray-900">
                    <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                      <path fillRule="evenodd" clipRule="evenodd" d="M1.5 2.5H14.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V2.5ZM0 1H1.5H14.5H16V2.5V12.5C16 13.8807 14.8807 15 13.5 15H2.5C1.11929 15 0 13.8807 0 12.5V2.5V1ZM4 11.1339L4.44194 10.6919L6.51516 8.61872C6.85687 8.27701 6.85687 7.72299 6.51517 7.38128L4.44194 5.30806L4 4.86612L3.11612 5.75L3.55806 6.19194L5.36612 8L3.55806 9.80806L3.11612 10.25L4 11.1339ZM8 9.75494H8.6225H11.75H12.3725V10.9999H11.75H8.6225H8V9.75494Z" fill="currentColor"></path>
                    </svg>
                    <TerminalStatusLabel />
                  </div>
                  <div className="flex gap-0.5 pr-2">
                    <button className="v0-button v0-button-ghost h-6 px-2 text-xs rounded-lg text-gray-500">
                      {isTerminalOpen ? (
                        <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                          <path fillRule="evenodd" clipRule="evenodd" d="M8.7071 3.14644C8.31657 2.75591 7.68341 2.75592 7.29288 3.14644L3.46966 6.96966L2.93933 7.49999L3.99999 8.56065L4.53032 8.03032L7.99999 4.56065L11.4697 8.03032L12 8.56065L13.0607 7.49999L12.5303 6.96966L8.7071 3.14644ZM8.7071 8.14644C8.31657 7.75592 7.68341 7.75592 7.29288 8.14644L3.46966 11.9697L2.93933 12.5L3.99999 13.5607L4.53032 13.0303L7.99999 9.56065L11.4697 13.0303L12 13.5607L13.0607 12.5L12.5303 11.9697L8.7071 8.14644Z" fill="currentColor"></path>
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
                            <div className="text-center text-sm text-gray-500">Terminal collapsed</div>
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