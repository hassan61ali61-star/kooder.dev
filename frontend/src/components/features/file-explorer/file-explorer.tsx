import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RUNTIME_INACTIVE_STATES } from "#/types/agent-state";
import { ExplorerTree } from "#/components/features/file-explorer/explorer-tree";
import toast from "#/utils/toast";
import { RootState } from "#/store";
import { I18nKey } from "#/i18n/declaration";
import { useListFiles } from "#/hooks/query/use-list-files";
import { cn } from "#/utils/utils";
import { FileExplorerHeader } from "./file-explorer-header";
import { useVSCodeUrl } from "#/hooks/query/use-vscode-url";
import { BrandButton } from "../settings/brand-button";
import VSCodeIcon from "#/assets/vscode-alt.svg?react";

interface FileExplorerProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function FileExplorer({ isOpen, onToggle }: FileExplorerProps) {
  const { t } = useTranslation();
  const [sidebarWidth, setSidebarWidth] = React.useState(180);
  const [isResizing, setIsResizing] = React.useState(false);
  const [startX, setStartX] = React.useState(0);
  const [startWidth, setStartWidth] = React.useState(180);
  const sidebarRef = React.useRef<HTMLDivElement>(null);

  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const { data: paths, refetch, error } = useListFiles();
  
  React.useEffect(() => {
    console.log('🔍 COMPONENT_FILE_LIST_DEBUG: FileExplorer - paths data updated:', paths);
    console.log('🔍 COMPONENT_FILE_LIST_DEBUG: FileExplorer - error:', error);
  }, [paths, error]);
  
  const { data: vscodeUrl } = useVSCodeUrl({
    enabled: !RUNTIME_INACTIVE_STATES.includes(curAgentState),
  });

  const handleOpenVSCode = () => {
    if (vscodeUrl?.vscode_url) {
      window.open(vscodeUrl.vscode_url, "_blank");
    } else if (vscodeUrl?.error) {
      toast.error(
        `open-vscode-error-${new Date().getTime()}`,
        t(I18nKey.EXPLORER$VSCODE_SWITCHING_ERROR_MESSAGE, {
          error: vscodeUrl.error,
        }),
      );
    }
  };

  const refreshWorkspace = () => {
    if (!RUNTIME_INACTIVE_STATES.includes(curAgentState)) {
      refetch();
    }
  };

  React.useEffect(() => {
    refreshWorkspace();
  }, [curAgentState]);

  // Resize functionality - completely rewritten
  const startResizing = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    setStartX(e.clientX);
    setStartWidth(sidebarWidth);
  }, [sidebarWidth]);

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    
    // Throttle updates for better performance
    const deltaX = e.clientX - startX;
    const newWidth = startWidth + deltaX;
    
    // Clamp between min and max width
    if (newWidth >= 120 && newWidth <= 350) {
      setSidebarWidth(newWidth);
    }
  }, [isResizing, startX, startWidth]);

  const handleMouseUp = React.useCallback(() => {
    setIsResizing(false);
  }, []);

  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div data-testid="file-explorer" className="relative h-full flex">
      <div
        ref={sidebarRef}
        className={cn(
          "h-full bg-background border-r border-border flex flex-col transition-all duration-200",
          !isOpen ? "w-12" : ""
        )}
        style={{ width: isOpen ? `${sidebarWidth}px` : '48px' }}
      >
        <div className="flex flex-col relative h-full overflow-hidden">
          {/* File explorer header matching v0 style */}
          <div className="flex w-full shrink-0 items-center pl-3 pr-2 text-[12px] font-medium text-gray-500 h-8 justify-between gap-2 border-b border-border bg-background">
            {isOpen && (
              <div 
                className="flex min-w-0 items-center gap-1 overflow-x-auto cursor-pointer hover:text-gray-700 transition-colors" 
                onClick={refreshWorkspace}
                title="Click to refresh"
              >
                <div className="whitespace-nowrap font-medium text-gray-900 text-xs">
                  {t(I18nKey.EXPLORER$LABEL_WORKSPACE)}
                </div>
              </div>
            )}
            <div className="flex items-center gap-1">
              {/* Refresh button */}
              {isOpen && (
                <button 
                  className="v0-button v0-button-ghost size-6 rounded-md p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  onClick={refreshWorkspace}
                  aria-label="Refresh workspace"
                  title="Refresh workspace"
                >
                  <svg 
                    width="16" 
                    height="16" 
                    viewBox="0 0 16 16" 
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 8c0 3.314-2.686 6-6 6s-6-2.686-6-6 2.686-6 6-6c1.657 0 3.157.672 4.243 1.757L14 5.5" />
                    <path d="M14 2v3.5h-3.5" />
                  </svg>
                </button>
              )}
              {/* Toggle button */}
              <button 
                className="v0-button v0-button-ghost size-5 rounded-md px-1 text-gray-500"
                onClick={onToggle}
                aria-label={isOpen ? "Collapse" : "Expand"}
              >
                {isOpen ? (
                  <svg data-testid="geist-icon" height="12" strokeLinejoin="round" viewBox="0 0 16 16" width="12" style={{color: "currentcolor"}}>
                    <path fillRule="evenodd" clipRule="evenodd" d="M10.5 14.0607L9.96966 13.5303L5.14644 8.7071C4.75592 8.31658 4.75592 7.68341 5.14644 7.29289L9.96966 2.46966L10.5 1.93933L11.5607 2.99999L11.0303 3.53032L6.56065 7.99999L11.0303 12.4697L11.5607 13L10.5 14.0607Z" fill="currentColor"></path>
                  </svg>
                ) : (
                  <svg data-testid="geist-icon" height="12" strokeLinejoin="round" viewBox="0 0 16 16" width="12" style={{color: "currentcolor"}}>
                    <path fillRule="evenodd" clipRule="evenodd" d="M5.50001 1.93933L6.03034 2.46966L10.8536 7.29288C11.2441 7.68341 11.2441 8.31657 10.8536 8.7071L6.03034 13.5303L5.50001 14.0607L4.43935 13L4.96968 12.4697L9.43935 7.99999L4.96968 3.53032L4.43935 2.99999L5.50001 1.93933Z" fill="currentColor"></path>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* File tree content */}
          <div className="w-full flex-1 overflow-auto custom-scrollbar">
            <div style={{ display: !isOpen ? "none" : "block" }} className="p-1">
              {!error && (
                <ExplorerTree files={paths || []} />
              )}
              {error && (
                <div className="flex flex-col items-center justify-center h-full">
                  <p className="text-gray-500 text-xs">{error.message}</p>
                </div>
              )}
            </div>
          </div>

          {/* VSCode button */}
          {isOpen && (
            <div className="p-2 border-t border-border">
              <button
                className="v0-button w-full text-gray-900 border-gray-400 bg-background hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 px-2 text-xs rounded-lg h-7 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                disabled={RUNTIME_INACTIVE_STATES.includes(curAgentState)}
                onClick={handleOpenVSCode}
              >
                <VSCodeIcon width={14} height={14} />
                <span>{t(I18nKey.VSCODE$OPEN)}</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Resize handle - clean single line design */}
      {isOpen && (
        <div
          className={cn(
            "w-4 bg-transparent hover:bg-blue-500/10 transition-colors flex-shrink-0 cursor-col-resize flex items-center justify-center group",
            isResizing && "bg-blue-500/20"
          )}
          onMouseDown={startResizing}
        >
          <div className={cn(
            "w-0.5 h-8 bg-border group-hover:bg-blue-500 transition-colors rounded-full",
            isResizing && "bg-blue-500"
          )} />
        </div>
      )}
    </div>
  );
}