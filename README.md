# Task, I want to replace or adjust Preview componet in my workspce to be similar to the prview component that I gave you in </other_app_componet>.


# System information:-
Kooder is an agentic system that help users build websites via chat with the system and it use sandbox to run or build applications and now I want to make the app when it run the app it show the running app to the user via preview for this reason I want you to help me, 

# My recommendation for how to start adjust the files, If you start to adjust the entire files this will cause hullusination or problems for this you can just start adjust the frontend file and then we start to adjust the backend, divide you work on three phase first for Frontned, second for Backend, Third for review what you create to ensure is everything working correclty.

## Notes for Frontend, You will notice this the workspace by default show user files not preview, you have to think in how will you handle this i think we will use websocket to make the prview shown to user and show it the running website, This current frontend for proview that called app in some files i don't know how it works you have to be smart in thinking how it works and is this need to be adjusted and how and also you will use other_app_componet as referece in design because this is for anthoer app but you can take the component form it and but it in my app preview.

## Notes for Backend, I want you to be smart and decide if you will create event for this new task for running apps and how it will be handled in files, etc
<my_files>

#### Frontend files ####

# frontend\src\routes\_oh.app\route.tsx:-
'''
/// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FaServer } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { Controls } from "#/components/features/controls/controls";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { clearJupyter } from "#/state/jupyter-slice";
import { FilesProvider } from "#/context/files";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
import Security from "#/components/shared/modals/security/security";
import { useEndSession } from "#/hooks/use-end-session";
import { useSettings } from "#/hooks/query/use-settings";
import { clearFiles, clearInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useAuth } from "#/context/auth-context"; // Import the auth context
import { useUserConversation } from '#/hooks/query/use-user-conversation';
import { Workspace } from '#/components/features/workspace/Workspace';

function AppContent() {
  useConversationConfig();
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const { conversationId } = useConversation();
  const { data: conversation, isFetched } = useUserConversation(
    conversationId || null,
  );
  const { initialPrompt, files } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const navigate = useNavigate();

  // Get authentication state and user information
  const { user, isLoading: isAuthLoading } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);

  const secrets = React.useMemo(
    // secrets to filter go here
    () => [].filter((secret) => secret !== null),
    [],
  );

  const Terminal = React.useMemo(
    () => React.lazy(() => import("#/components/features/terminal/terminal")),
    [],
  );

  // Check authentication and redirect if needed
  React.useEffect(() => {
    if (!isAuthLoading && !user) {
      console.info("User not authenticated, redirecting to home page");
      displayErrorToast("Please sign in to access this page");
      navigate("/");
    }
  }, [user, isAuthLoading, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    if (conversationId && (initialPrompt || files.length > 0)) {
      dispatch(
        addUserMessage({
          content: initialPrompt || "",
          imageUrls: files || [],
          timestamp: new Date().toISOString(),
          pending: true,
        }),
      );
      dispatch(clearInitialPrompt());
      dispatch(clearFiles());
    }
  }, [conversationId]);

  useEffectOnce(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
  });

  function handleResize() {
    setWidth(window.innerWidth);
  }

  React.useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    isOpen: securityModalIsOpen,
    onOpen: onSecurityModalOpen,
    onOpenChange: onSecurityModalOpenChange,
  } = useDisclosure();

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="h-full w-full">
          <ChatInterface />
        </div>
      );
    }
    return (
      <div className="h-full w-full flex gap-6">
        <ResizablePanel
          orientation={Orientation.HORIZONTAL}
          className="h-full flex-1"
          initialSize={width * 0.35}
          firstClassName="h-full"
          secondClassName="h-full"
          firstChild={<ChatInterface />}
          secondChild={<Workspace Terminal={Terminal} secrets={secrets} />}
        />
      </div>
    );
  }

  // If authentication is loading, show a loading state
  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // Pass the user ID to the WebSocket provider
  return (
    <WsClientProvider conversationId={conversationId} userId={user.id}>
      <EventHandler>
        <div data-testid="app-route" className="absolute inset-0 bg-black flex flex-col">
          <div className="flex-1 min-h-0">{renderMain()}</div>
        </div>
      </EventHandler>
    </WsClientProvider>
  );
}

function App() {
  return (
    <ConversationProvider>
      <AppContent />
    </ConversationProvider>
  );
}

export default App;
'''
# frontend\src\routes\_oh.app\event-handler.tsx:-
'''
import React from "react";
import { useHandleWSEvents } from "./hooks/use-handle-ws-events";
import { useHandleRuntimeActive } from "./hooks/use-handle-runtime-active";

export function EventHandler({ children }: React.PropsWithChildren) {
  useHandleWSEvents();
  useHandleRuntimeActive();

  return children;
}

'''
# frontend\src\routes\_oh.app\hooks\use-handle-ws-events.ts:-
'''
import React from "react";
import { useDispatch } from "react-redux";
import { useWsClient } from "#/context/ws-client-provider";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { addErrorMessage } from "#/state/chat-slice";
import { AgentState } from "#/types/agent-state";
import { ErrorObservation } from "#/types/core/observations";
import { useEndSession } from "../../../hooks/use-end-session";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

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
  }, [events.length]);
};

'''
# frontend\src\routes\_oh.app\hooks\use-handle-runtime-active.ts:-
'''
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setImportedProjectZip } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { base64ToBlob } from "#/utils/base64-to-blob";
import { useUploadFiles } from "../../../hooks/mutation/use-upload-files";

import { RUNTIME_INACTIVE_STATES } from "#/types/agent-state";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

export const useHandleRuntimeActive = () => {
  const dispatch = useDispatch();

  const { mutate: uploadFiles } = useUploadFiles();
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const runtimeActive = !RUNTIME_INACTIVE_STATES.includes(curAgentState);

  const { importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  const handleUploadFiles = (zip: string) => {
    const blob = base64ToBlob(zip);
    const file = new File([blob], "imported-project.zip", {
      type: blob.type,
    });
    uploadFiles(
      { files: [file] },
      {
        onError: () => {
          displayErrorToast("Failed to upload project files.");
        },
      },
    );
    dispatch(setImportedProjectZip(null));
  };

  React.useEffect(() => {
    if (runtimeActive && importedProjectZip) {
      handleUploadFiles(importedProjectZip);
    }
  }, [runtimeActive, importedProjectZip]);
};

'''
# frontend\src\routes\_oh.app._index\route.tsx:-
'''
import React from "react";
import { useRouteError } from "react-router";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { FileExplorer } from "#/components/features/file-explorer/file-explorer";
import { useFiles } from "#/context/files";

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div className="w-full h-full border border-red-500 rounded-b-xl flex flex-col items-center justify-center gap-2 bg-red-500/5">
      <h1 className="text-3xl font-bold">Oops! An error occurred!</h1>
      {error instanceof Error && <pre>{error.message}</pre>}
    </div>
  );
}

function getLanguageFromPath(path: string): string {
  const extension = path.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "js":
    case "jsx":
      return "javascript";
    case "ts":
    case "tsx":
      return "typescript";
    case "py":
      return "python";
    case "html":
      return "html";
    case "css":
      return "css";
    case "json":
      return "json";
    case "md":
      return "markdown";
    case "yml":
    case "yaml":
      return "yaml";
    case "sh":
    case "bash":
      return "bash";
    case "dockerfile":
      return "dockerfile";
    case "rs":
      return "rust";
    case "go":
      return "go";
    case "java":
      return "java";
    case "cpp":
    case "cc":
    case "cxx":
      return "cpp";
    case "c":
      return "c";
    case "rb":
      return "ruby";
    case "php":
      return "php";
    case "sql":
      return "sql";
    default:
      return "text";
  }
}

function FileViewer() {
  const [fileExplorerIsOpen, setFileExplorerIsOpen] = React.useState(true);
  const { selectedPath, files } = useFiles();

  const toggleFileExplorer = () => {
    setFileExplorerIsOpen((prev) => !prev);
  };

  return (
    <div className="flex h-full bg-background relative">
      <FileExplorer isOpen={fileExplorerIsOpen} onToggle={toggleFileExplorer} />
      
      <div className="w-full h-full flex flex-col flex-1 min-w-0">
        {selectedPath && files[selectedPath] ? (
          <div className="h-full w-full flex flex-col">
            {/* File header matching v0 design */}
            <div className="flex w-full shrink-0 items-center pl-3 pr-2 text-[12px] font-medium text-gray-500 h-8 justify-between gap-2 border-b border-border bg-background">
              <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
                <div className="whitespace-nowrap font-medium text-gray-900 text-xs">app</div>
                <div>
                  <svg data-testid="geist-icon" height="12" strokeLinejoin="round" viewBox="0 0 16 16" width="12" style={{color: "currentcolor"}}>
                    <path fillRule="evenodd" clipRule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path>
                  </svg>
                </div>
                <div className="whitespace-nowrap font-medium text-gray-900 text-xs">
                  {selectedPath.split('/').pop()}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {/* Copy button */}
                <button className="v0-button v0-button-ghost size-5 rounded-md px-1 text-gray-500" aria-label="Copy">
                  <svg className="copy-icon overflow-visible" fill="currentColor" height="12" viewBox="0 0 16 16" width="12" xmlns="http://www.w3.org/2000/svg">
                    <path className="left" clipRule="evenodd" d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z" fill="currentColor" fillRule="evenodd"></path>
                    <path className="right" clipRule="evenodd" d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z" fill="currentColor" fillRule="evenodd"></path>
                  </svg>
                </button>
                
                {/* Download button */}
                <button className="v0-button v0-button-ghost size-5 rounded-md px-1 text-gray-500" aria-label="Download">
                  <svg className="download-icon overflow-visible" fill="none" height="12" viewBox="0 0 16 16" width="12" xmlns="http://www.w3.org/2000/svg">
                    <g className="arrow-part">
                      <path clipRule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75Z" fill="currentColor" fillRule="evenodd"></path>
                    </g>
                    <g className="rectangle-part">
                      <path clipRule="evenodd" d="M13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor" fillRule="evenodd"></path>
                    </g>
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Code content */}
            <div className="h-full w-full overflow-auto bg-background custom-scrollbar">
              <SyntaxHighlighter
                language={getLanguageFromPath(selectedPath)}
                style={{}} // Use empty style to rely on CSS classes
                className="v0-syntax-theme"
                customStyle={{
                  margin: 0,
                  padding: "16px",
                  height: "100%",
                  background: "#0a0a0a",
                  fontSize: "13px",
                  lineHeight: "18px",
                  borderRadius: 0,
                  fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Roboto Mono, Menlo, Monaco, Liberation Mono, DejaVu Sans Mono, Courier New, monospace"
                }}
                showLineNumbers={true}
                lineNumberStyle={{
                  color: "#4a5568",
                  paddingRight: "16px",
                  userSelect: "none",
                  minWidth: "3em",
                  textAlign: "right"
                }}
              >
                {files[selectedPath]}
              </SyntaxHighlighter>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-xs text-gray-500">
              Select a file to view its contents
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileViewer;
'''
# frontend\src\components\features\workspace\Workspace.tsx:-
'''
import React, { useState, useRef, useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import CodeIcon from "#/icons/code.svg?react";
import { I18nKey } from "#/i18n/declaration";
import { FilesProvider } from "#/context/files";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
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
  const [terminalHeight, setTerminalHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startHeight, setStartHeight] = useState(200);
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
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fillRule="evenodd" clipRule="evenodd" d="M2 3C1.44772 3 1 3.44772 1 4V12C1 12.5523 1.44772 13 2 13H14C14.5523 13 15 12.5523 15 12V4C15 3.44772 14.5523 3 14 3H2ZM2.5 4.5H13.5V11.5H2.5V4.5Z" fill="currentColor"/>
          <path d="M4 6H12V10H4V6Z" fill="currentColor"/>
        </svg>
      ),
    },
  ];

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
        
        {/* Header actions */}
        {/* <div className="flex w-fit items-center justify-end gap-1">
          <div className="flex items-center gap-1.5">
            <button className="v0-button v0-button-ghost size-7 rounded-md px-0 text-gray-500">
              <svg data-testid="geist-icon" height="16" strokeLinejoin="round" viewBox="0 0 16 16" width="16" style={{color: "currentcolor"}}>
                <path fillRule="evenodd" clipRule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75ZM13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor"></path>
              </svg>
            </button>
          </div>
        </div> */}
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
'''
# frontend\src\routes\app.tsx:-
'''
import React from "react";
import { FaArrowRotateRight } from "react-icons/fa6";
import { FaExternalLinkAlt, FaHome } from "react-icons/fa";
import { useActiveHost } from "#/hooks/query/use-active-host";
import { PathForm } from "#/components/features/served-host/path-form";

function ServedApp() {
  const { activeHost } = useActiveHost();
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [currentActiveHost, setCurrentActiveHost] = React.useState<
    string | null
  >(null);
  const [path, setPath] = React.useState<string>("hello");

  const formRef = React.useRef<HTMLFormElement>(null);

  const handleOnBlur = () => {
    if (formRef.current) {
      const formData = new FormData(formRef.current);
      const urlInputValue = formData.get("url")?.toString();

      if (urlInputValue) {
        const url = new URL(urlInputValue);

        setCurrentActiveHost(url.origin);
        setPath(url.pathname);
      }
    }
  };

  const resetUrl = () => {
    setCurrentActiveHost(activeHost);
    setPath("");

    if (formRef.current) {
      formRef.current.reset();
    }
  };

  React.useEffect(() => {
    resetUrl();
  }, [activeHost]);

  const fullUrl = `${currentActiveHost}/${path}`;

  if (!currentActiveHost) {
    return (
      <div className="flex items-center justify-center w-full h-full p-10">
        <span className="text-muted-foreground font-bold">
          If you tell OpenHands to start a web server, the app will appear here.
        </span>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-background text-foreground">
      <div className="w-full p-2 flex items-center gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => window.open(fullUrl, "_blank")}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <FaExternalLinkAlt className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setRefreshKey((prev) => prev + 1)}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <FaArrowRotateRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => resetUrl()}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <FaHome className="w-4 h-4" />
        </button>
        <div className="w-full flex">
          <PathForm
            ref={formRef}
            onBlur={handleOnBlur}
            defaultValue={fullUrl}
          />
        </div>
      </div>
      <iframe
        key={refreshKey}
        title="Served App"
        src={fullUrl}
        className="w-full h-[calc(100%-41px)]"
      />
    </div>
  );
}

export default ServedApp;
'''
# frontend\src\context\ws-client-provider.tsx:-
'''
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable prefer-template */
/* eslint-disable object-shorthand */
/* eslint-disable consistent-return */
/* eslint-disable no-console */
// Path: frontend/src/context/ws-client-provider.tsx
import React from "react";
import { io, Socket } from "socket.io-client";
import EventLogger from "#/utils/event-logger";
import { handleAssistantMessage } from "#/services/actions";
import { showChatError } from "#/utils/error-handler";
import { useRate } from "#/hooks/use-rate";
import { OpenHandsParsedEvent } from "#/types/core";
import {
  AssistantMessageAction,
  UserMessageAction,
} from "#/types/core/actions";

// Type guards for event handling
const isOpenHandsEvent = (event: unknown): event is OpenHandsParsedEvent =>
  typeof event === "object" &&
  event !== null &&
  "id" in event &&
  "source" in event &&
  "message" in event &&
  "timestamp" in event;

const isUserMessage = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "user" &&
  event.type === "message";

const isAssistantMessage = (
  event: OpenHandsParsedEvent,
): event is AssistantMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "agent" &&
  event.type === "message";

const isMessageAction = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction | AssistantMessageAction =>
  isUserMessage(event) || isAssistantMessage(event);

export enum WsClientProviderStatus {
  CONNECTING,
  CONNECTED,
  DISCONNECTED,
}

interface UseWsClient {
  status: WsClientProviderStatus;
  isLoadingMessages: boolean;
  events: Record<string, unknown>[];
  send: (event: Record<string, unknown>) => void;
}

const WsClientContext = React.createContext<UseWsClient>({
  status: WsClientProviderStatus.DISCONNECTED,
  isLoadingMessages: true,
  events: [],
  send: () => {
    throw new Error("not connected");
  },
});

interface ErrorArg {
  message?: string;
  data?: ErrorArgData | unknown;
}

interface ErrorArgData {
  msg_id: string;
}

export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === "object";
  const isString = (val: unknown): val is string => typeof val === "string";
  if (isObject(data) && "message" in data && isString(data.message)) {
    if (data.message === "websocket error" || data.message === "timeout") {
      return;
    }
    let msgId: string | undefined;
    let metadata: Record<string, unknown> = {};

    if ("data" in data && isObject(data.data)) {
      if ("msg_id" in data.data && isString(data.data.msg_id)) {
        msgId = data.data.msg_id;
      }
      metadata = data.data as Record<string, unknown>;
    }

    showChatError({
      message: data.message,
      source: "websocket",
      metadata,
      msgId,
    });
  }
}

interface WsClientProviderProps {
  conversationId: string;
  userId?: string; // Add userId prop
}

export function WsClientProvider({
  conversationId,
  userId,
  children,
}: React.PropsWithChildren<WsClientProviderProps>) {
  const sioRef = React.useRef<Socket | null>(null);
  const [status, setStatus] = React.useState(
    WsClientProviderStatus.DISCONNECTED,
  );
  const [events, setEvents] = React.useState<Record<string, unknown>[]>([]);
  const lastEventRef = React.useRef<Record<string, unknown> | null>(null);
  const messageRateHandler = useRate({ threshold: 250 });

  function send(event: Record<string, unknown>) {
    if (!sioRef.current) {
      EventLogger.error("WebSocket is not connected.");
      return;
    }
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.info("WebSocket connected successfully.");
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      lastEventRef.current = event;
    }

    handleAssistantMessage(event);
  }

  function handleDisconnect(reason: string) {
    console.warn(`WebSocket disconnected. Reason: ${reason}`);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) {
      return;
    }
    if (lastEventRef.current?.id) {
      sio.io.opts.query = sio.io.opts.query || {};
      sio.io.opts.query.latest_event_id = lastEventRef.current.id;
    }
  }

  function handleError(error: unknown) {
    console.error("WebSocket connection error:", error);
    console.error(
      "WS: Connection URL:",
      window.location.protocol + "//" + window.location.host,
    );
    console.error("WS: Origin:", window.location.origin);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    updateStatusWhenErrorMessagePresent(error);
  }

  // Reset last event when conversation changes
  React.useEffect(() => {
    lastEventRef.current = null;
  }, [conversationId]);

  // WebSocket connection effect
  React.useEffect(() => {
    if (!conversationId) {
      console.warn("WS: No conversation ID provided, cannot connect.");
      return;
    }

    // Check if userId is available - if not, log a warning
    if (!userId) {
      console.warn("WS: No user ID provided, connection may fail.");
    } else {
      console.info(
        `WS: Setting up WebSocket connection for user ${userId} and conversation ${conversationId}`,
      );
    }

    setStatus(WsClientProviderStatus.CONNECTING);

    const lastEvent = lastEventRef.current;
    const query: Record<string, any> = {
      latest_event_id: lastEvent?.id ?? -1,
      conversation_id: conversationId,
    };

    // Add user_id to query parameters if available
    if (userId) {
      query.user_id = userId;
    }

    const baseUrl = window.location.protocol + "//" + window.location.host;
    console.info(`WS: Connecting to ${baseUrl} with query:`, query);

    // Disconnect previous socket if exists
    if (sioRef.current) {
      console.info("WS: Disconnecting previous socket instance.");
      sioRef.current.disconnect();
    }

    // Create new Socket.IO instance
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      path: "/socket.io",
      query: query,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    // Attach event listeners
    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    newSio.on("disconnect", handleDisconnect);

    sioRef.current = newSio;

    return () => {
      // Clean up on unmount or when dependencies change
      if (newSio) {
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        newSio.off("disconnect", handleDisconnect);

        newSio.disconnect();
      }
      sioRef.current = null;
    };
  }, [conversationId, userId]); // Add userId to dependency array

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events],
  );

  return (
    <WsClientContext.Provider value={value}>
      {children}
    </WsClientContext.Provider>
  );
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  return context;
}

'''
# frontend\src\services\actions.ts:-
'''
// frontend/src/services/actions.ts:
import {
  addAssistantMessage,
  addAssistantAction,
  addUserMessage,
  addErrorMessage,
  addPlanMessage,
  updatePlanStatus,
} from "#/state/chat-slice";
import { trackError } from "#/utils/error-handler";
import { appendSecurityAnalyzerInput } from "#/state/security-analyzer-slice";
import { setCode, setActiveFilepath } from "#/state/code-slice";
import { appendJupyterInput } from "#/state/jupyter-slice";
import { setCurStatusMessage } from "#/state/status-slice";
import { setMetrics } from "#/state/metrics-slice";
import store from "#/store";
import ActionType from "#/types/action-type";
import {
  ActionMessage,
  ObservationMessage,
  StatusMessage,
} from "#/types/message";
import { handleObservationMessage } from "./observations";
import { appendInput } from "#/state/command-slice";

// Define a type for Plan Status, consistent with chat-slice and PlanMessage component
type PlanStatusType = 'pending' | 'confirmed' | 'rejected' | 'feedback';

const messageActions = {
  [ActionType.BROWSE]: (message: ActionMessage) => {
    if (!message.args.thought && message.message) {
      store.dispatch(addAssistantMessage(message.message));
    }
  },
  [ActionType.BROWSE_INTERACTIVE]: (message: ActionMessage) => {
    if (!message.args.thought && message.message) {
      store.dispatch(addAssistantMessage(message.message));
    }
  },
  [ActionType.WRITE]: (message: ActionMessage) => {
    const { path, content } = message.args;
    store.dispatch(setActiveFilepath(path));
    store.dispatch(setCode(content));
  },
  [ActionType.MESSAGE]: (message: ActionMessage) => {
    if (message.source === "user") {
      store.dispatch(
        addUserMessage({
          content: message.args.content,
          imageUrls:
            typeof message.args.image_urls === "string"
              ? [message.args.image_urls]
              : message.args.image_urls,
          timestamp: message.timestamp,
          pending: false,
        }),
      );
    } else {
      store.dispatch(addAssistantMessage(message.args.content));
    }
  },
  [ActionType.RUN_IPYTHON]: (message: ActionMessage) => {
    if (message.args.confirmation_state !== "rejected") {
      store.dispatch(appendJupyterInput(message.args.code));
    }
  },
  [ActionType.FINISH]: (message: ActionMessage) => {
    store.dispatch(addAssistantMessage(message.args.final_thought));
    let successPrediction = "";
    if (message.args.task_completed === "partial") {
      successPrediction =
        "I believe that the task was **completed partially**.";
    } else if (message.args.task_completed === "false") {
      successPrediction = "I believe that the task was **not completed**.";
    } else if (message.args.task_completed === "true") {
      successPrediction =
        "I believe that the task was **completed successfully**.";
    }
    if (successPrediction) {
      if (message.args.final_thought) {
        store.dispatch(addAssistantMessage(`\n${successPrediction}`));
      } else {
        store.dispatch(addAssistantMessage(successPrediction));
      }
    }
  },
  [ActionType.PLAN]: (message: ActionMessage) => {
    if (message.args?.phases && Array.isArray(message.args.phases)) {
      store.dispatch(addPlanMessage({
        phases: message.args.phases,
        timestamp: message.timestamp,
        eventID: message.id,
        planStatus: message.args.planStatus as PlanStatusType | undefined,
        planFeedback: message.args.planFeedback as string | undefined,
      }));
    } else {
      console.warn('Plan data not in expected format, creating fallback for PLAN action message:', message);
      let phases = [];
      if (typeof message.args === 'string') {
        try {
          const parsed = JSON.parse(message.args);
          phases = parsed.phases || [];
        } catch (e) {
          console.error('Failed to parse args as JSON:', e);
        }
      }
      if (phases.length === 0) {
        phases = [{
          phase_title: "Plan Received",
          phase_details: message.message || message.args?.content || "Plan details not available"
        }];
      }
      store.dispatch(addPlanMessage({
        phases: phases,
        timestamp: message.timestamp,
        eventID: message.id,
        planStatus: message.args?.planStatus as PlanStatusType | undefined,
        planFeedback: message.args?.planFeedback as string | undefined,
      }));
    }
  },
  // ADDED: Handler for PlanResponseAction
  [ActionType.PLAN_RESPONSE]: (message: ActionMessage) => {
    const { message_id, response_type, feedback } = message.args;

    // Validate and cast response_type to PlanStatusType
    // The PlanResponseAction from backend uses 'confirmed' or 'rejected'.
    // The updatePlanStatus action in frontend's chat-slice maps these (and 'feedback' state) correctly.
    let status: PlanStatusType;
    if (response_type === 'confirmed') {
      status = 'confirmed';
    } else if (response_type === 'rejected') {
      status = 'rejected';
      // Note: 'feedback' status is a UI state handled by PlanMessage component locally,
      // or set by updatePlanStatus if the backend sends it directly (which it does via the plan_response WebSocket message type, not this action type).
      // For a replayed PlanResponseAction, the status will become 'rejected' if feedback was submitted.
    } else {
      console.warn(`Received PlanResponseAction with unexpected response_type: ${response_type}`);
      return; // Or handle as an error
    }

    if (typeof message_id === 'string') {
      store.dispatch(updatePlanStatus({
        messageId: message_id,
        status: status,
        feedback: typeof feedback === 'string' ? feedback : undefined,
      }));
    } else {
      console.warn('PlanResponseAction received without a valid message_id in args.');
    }
  },
};

export function handleActionMessage(message: ActionMessage) {
  if (message.args?.hidden) {
    return;
  }

  if (
    message.llm_metrics ||
    message.tool_call_metadata?.model_response?.usage
  ) {
    const metrics = {
      cost: message.llm_metrics?.accumulated_cost ?? null,
      usage: message.tool_call_metadata?.model_response?.usage ?? null,
    };
    store.dispatch(setMetrics(metrics));
  }

  if (message.action === ActionType.RUN) {
    store.dispatch(appendInput(message.args.command));
  }

  if ("args" in message && "security_risk" in message.args) {
    store.dispatch(appendSecurityAnalyzerInput(message));
  }

  if (message.source === "agent") {
    if (message.args && message.args.thought) {
      store.dispatch(addAssistantMessage(message.args.thought));
    }
    // @ts-expect-error TODO: fix type conversion if needed for addAssistantAction
    store.dispatch(addAssistantAction(message));
  }

  if (message.action in messageActions) {
    const actionFn =
      messageActions[message.action as keyof typeof messageActions];
    actionFn(message);
  }
}

export function handleStatusMessage(message: StatusMessage) {
  if (message.type === "info") {
    store.dispatch(
      setCurStatusMessage({
        ...message,
      }),
    );
  } else if (message.type === "error") {
    trackError({
      message: message.message,
      source: "chat",
      metadata: { msgId: message.id },
    });
    store.dispatch(
      addErrorMessage({
        ...message,
      }),
    );
  }
}

export function handleAssistantMessage(message: Record<string, unknown>) {
  if (typeof message !== 'object' || message === null) {
    const errorMsg = "Invalid message format received";
    trackError({ message: errorMsg, source: "chat", metadata: { raw_message: message } });
    store.dispatch(addErrorMessage({ message: errorMsg }));
    return;
  }

  if ('action' in message && typeof message.action === 'string') { // Check if action is a string
    handleActionMessage(message as unknown as ActionMessage);
  } else if ('observation' in message && message.observation) {
    handleObservationMessage(message as unknown as ObservationMessage);
  } else if ('status_update' in message && message.status_update) {
    handleStatusMessage(message as unknown as StatusMessage);
  } else if ('plan_response' in message && message.plan_response) { // This handles direct backend updates on plan status
    const planResponse = message as any;
    store.dispatch(updatePlanStatus({
      messageId: planResponse.messageId,
      status: planResponse.status as PlanStatusType, // Cast status
      feedback: planResponse.feedback,
    }));
  } else {
    const errorMsg = "Unknown message type received";
    trackError({
      message: errorMsg,
      source: "chat",
      metadata: { raw_message: message },
    });
    store.dispatch(
      addErrorMessage({
        message: errorMsg,
      }),
    );
  }
}
'''
# frontend\src\services\agent-state-service.ts:-
'''
import ActionType from "#/types/action-type";
import { AgentState } from "#/types/agent-state";

export const generateAgentStateChangeEvent = (state: AgentState) => ({
  action: ActionType.CHANGE_AGENT_STATE,
  args: { agent_state: state },
});

'''

#### Backend files ####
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
<my_files>


<other_app_componet>
frontend\src\components\workbench\Preview.tsx:-
'''
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { PreviewInfo } from '#/lib/stores/previews';
import openHandsAPI from '#/api/open-hands';
import { useSelector } from 'react-redux';
import { RootState } from '#/store';
import AgentState from '#/types/AgentState';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { PortDropdown } from './PortDropdown';

export const Preview = memo(() => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasSelectedPreview = useRef(false);
  const [apps, setApps] = useState<PreviewInfo[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number | null>(null);
  const [isPortDropdownOpen, setIsPortDropdownOpen] = useState(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [previewInitialized, setPreviewInitialized] = useState(false);

  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const agentState = useSelector((state: RootState) => state.agent.curAgentState);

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
    }
  // 1) Only fetch running apps if agent is APP_RUNNING
  const fetchRunningApps = useCallback(async () => {
    if (agentState !== AgentState.APP_RUNNING) return;

    setLoading(true);
    setError(null);
    try {
      const fetchedApps = await openHandsAPI.getRunningApps();
      setApps(fetchedApps);
      if (fetchedApps.length > 0) {
        setPreviewInitialized(true);
      }
      // If we just got new apps and haven't chosen a preview yet
      if (fetchedApps.length > 0 && activePreviewIndex === null) {
        setActivePreviewIndex(0);
      } else if (fetchedApps.length === 0) {
        setActivePreviewIndex(null);
      }
      retryCountRef.current = 0;
    } catch (err: any) {
      console.error('Failed to fetch running applications:', err);
      if (err.message === "Runtime not initialized") {
        setError("Runtime is not yet initialized. Please try again later.");
      } else {
        setError("Failed to load running applications.");
      }
      if (retryCountRef.current < maxRetries) {
        retryTimeoutRef.current = setTimeout(fetchRunningApps, retryDelay);
      } else {
        setError("Unable to fetch running applications after multiple attempts.");
      }
    } finally {
      setLoading(false);
    }
  }, [agentState, activePreviewIndex]);

  // 2) Kick off fetch when we become APP_RUNNING
  useEffect(() => {
    if (agentState === AgentState.APP_RUNNING) {
      fetchRunningApps();
    }
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [fetchRunningApps, agentState]);

  // The currently active Preview info
  const activePreview = activePreviewIndex !== null ? apps[activePreviewIndex] : undefined;

  // 3) Keep a local copy of the displayed URL in <input> and for <iframe>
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
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  // Back and forward for the iframe
  const handleGoBack = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.history.back();
      setCanGoForward(true);
    }
  };
  const handleGoForward = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.history.forward();
    }
  };

  // Track changes inside the iframe, e.g. user navigates
  const handleIframeLoad = () => {
    if (iframeRef.current) {
      try {
        const frameWindow = iframeRef.current.contentWindow;
        if (frameWindow) {
          const currentUrl = frameWindow.location.href;
          setRoute(getPathAndQuery(currentUrl))
          setCanGoBack(frameWindow.history.length > 1);
          setCanGoForward(false);
        }
      } catch (err) {
        console.error('Error accessing iframe history:', err);
      }
    }
  };

  // If iframe fails to load
  const handleIframeError = () => {
    console.error('Failed to load preview at:', iframeUrl);
  };

  // 4) Callback when user selects a port from the PortDropdown
  const handlePortSelect = (index: number) => {
    setActivePreviewIndex(index);
    setIsPortDropdownOpen(false);
    hasSelectedPreview.current = true;
    const selectedApp = apps[index];
    if (selectedApp) {
      setIframeUrl(selectedApp.baseUrl);
      setRoute(getPathAndQuery(selectedApp.baseUrl))
       setUrl(getFriendlyUrl(selectedApp.baseUrl));
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* If user clicks outside the dropdown, close it */}
      {isPortDropdownOpen && (
        <div
          className="z-iframe-overlay w-full h-full absolute"
          onClick={() => setIsPortDropdownOpen(false)}
        />
      )}

      {/* Address Bar */}
      <div className="bg-[#171717] p-2 flex items-center gap-1.5">
        {/* Go Back */}
        <button
          onClick={handleGoBack}
          disabled={!canGoBack}
          className={`p-2 rounded hover:bg-[rgba(255,255,255,0.1)] ${!canGoBack ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go back"
        >
          <ArrowLeft size={20} className="text-[#A3A3A3]" />
        </button>

        {/* Go Forward */}
        <button
          onClick={handleGoForward}
          disabled={!canGoForward}
          className={`p-2 rounded hover:bg-[rgba(255,255,255,0.1)] ${!canGoForward ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Go forward"
        >
          <ArrowRight size={20} className="text-[#A3A3A3]" />
        </button>
        
        {/* Reload iframe */}
        <button
          onClick={reloadIframe}
          className="p-2 rounded hover:bg-[rgba(255,255,255,0.1)]"
          title="Reload the preview"
        >
          <RotateCw size={20} className="text-[#A3A3A3]" />
        </button>

         {/* 5) Use the new PortDropdown for showing "kooder:" + the port pill */}
         {apps.length > 0 && (
            <div className="flex items-center flex-grow bg-[#0A0A0A] border-[#333333] text-[#A3A3A3] rounded-full  hover:bg-[rgba(255,255,255,0.05)] focus-within:bg-[#0A0A0A] focus-within:border-[#2BA6FF] focus-within:text-white">
               <PortDropdown
                  activePreviewIndex={activePreviewIndex !== null ? activePreviewIndex : 0}
                  setActivePreviewIndex={handlePortSelect}
                  isDropdownOpen={isPortDropdownOpen}
                  setIsDropdownOpen={setIsPortDropdownOpen}
                  setHasSelectedPreview={(value: boolean) => {
                  hasSelectedPreview.current = value;
                  }}
                  previews={apps}
                />
               {/* Our address input field */}
                <input
                  ref={inputRef}
                   className="bg-transparent outline-none px-3 py-1 text-sm"
                  type="text"
                  value={`${route}`}
                   onKeyDown={(event) => {
                    if(event.key === 'Enter' && validateUrl(url)){
                      setIframeUrl(`${url}${route}`)
                      inputRef.current?.blur();
                    }
                   }}
                 readOnly
                />
          </div>
        )}
      </div>

      {/* Main Preview Content */}
      <div className="flex-1 border-t border-[#333333]">
        {/* If not loaded and no apps, show a message */}
        {apps.length === 0 && !loading && !previewInitialized && (
          <div className="flex w-full h-full justify-center items-center bg-[#171717]">
            <p className="text-[#A3A3A3]">
              {agentState === AgentState.APP_RUNNING
                ? "No applications are currently running."
                : "Application is not running yet."}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex w-full h-full justify-center items-center bg-[#171717]">
            <p className="text-[#A3A3A3]">Loading previews...</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex w-full h-full justify-center items-center bg-[#171717]">
            <p className="text-[#EF4444]">{error}</p>
          </div>
        )}

        {!loading && !error && apps.length === 0 && previewInitialized && (
          <div className="flex w-full h-full justify-center items-center bg-[#171717]">
            <p className="text-[#A3A3A3]">No running apps found.</p>
          </div>
        )}

        {apps.length > 0 && activePreview?.ready && (
          <iframe
            ref={iframeRef}
            className="border-none w-full h-full bg-[#171717]"
            src={iframeUrl}
            onError={handleIframeError}
            onLoad={handleIframeLoad}
            allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi; clipboard-read; clipboard-write"
            sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-modals allow-downloads"
          />
        )}

        {apps.length > 0 && !activePreview?.ready && (
          <div className="flex w-full h-full justify-center items-center bg-[#171717]">
            <p className="text-[#A3A3A3]">Loading preview...</p>
          </div>
        )}
      </div>
    </div>
  );
});
'''
frontend\src\components\workbench\PortDropdown.tsx:-
'''
// src/components/workbench/PortDropdown.tsx
import { memo, useEffect, useRef } from 'react';
import type { PreviewInfo } from '#/lib/stores/previews';

interface PortDropdownProps {
  activePreviewIndex: number;
  setActivePreviewIndex: (index: number) => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (value: boolean) => void;
  setHasSelectedPreview: (value: boolean) => void;
  previews: PreviewInfo[];
}

export const PortDropdown = memo(({
  activePreviewIndex,
  setActivePreviewIndex,
  isDropdownOpen,
  setIsDropdownOpen,
  setHasSelectedPreview,
  previews,
}: PortDropdownProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sort previews by port in ascending order, preserving original index
  const sortedPreviews = previews
    .map((previewInfo, index) => ({ ...previewInfo, originalIndex: index }))
    .sort((a, b) => a.port - b.port);

  // The currently active port number (or undefined if none is active)
  const activePort = previews[activePreviewIndex]?.port;

  // Close dropdown if user clicks outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      window.addEventListener('mousedown', handleClickOutside);
    } else {
      window.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen, setIsDropdownOpen]);

  return (
    <div className="relative z-port-dropdown" ref={dropdownRef}>
      {/* 
        Clickable "kooder:" + port label. 
        - "kooder:" is plain text.
        - The port is highlighted in a small 'pill'.
        - The chevron indicates there's a dropdown. 
      */}
      <button
        type="button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-1"
      >
        <span className="text-neutral-400">kooder:</span>
        <span className="flex items-center px-2 py-1 bg-neutral-700 rounded-md text-white hover:bg-neutral-600">
          {activePort ?? 'Select Port'}
          <svg
            className="ml-1 h-4 w-4 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 bg-[#171717] border border-[#333333] rounded shadow-sm min-w-[140px] dropdown-animation">
          <div className="px-4 py-2 border-b border-[#333333] text-sm font-semibold text-white">
            Running Apps
          </div>
          {sortedPreviews.map((preview) => (
            <div
              key={preview.port}
              className="flex items-center px-4 py-2 cursor-pointer hover:bg-[rgba(255,255,255,0.1)]"
              onClick={() => {
                setActivePreviewIndex(preview.originalIndex);
                setIsDropdownOpen(false);
                setHasSelectedPreview(true);
              }}
            >
              <span
                className={
                  activePreviewIndex === preview.originalIndex
                    ? 'text-[#2BA6FF]' // highlight the active item
                    : 'text-[rgba(255,255,255,0.5)] hover:text-white'
                }
              >
                {preview.process
                  ? `${preview.process} (Port: ${preview.port})`
                  : `Port: ${preview.port}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

'''
frontend\src\lib\stores\previews.ts:-
'''
// lib/stores/previews.ts

import { atom } from 'nanostores';

export interface PreviewInfo {
  port: number;
  ready: boolean;
  baseUrl: string;
  process?: string; // Optional property
  pid?: number;     // Optional property
}

export class PreviewsStore {

  previews = atom<PreviewInfo[]>([]);

 


}
'''

</other_app_componet>