// frontend/src/routes/_oh.app/route.tsx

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
import { Sidebar } from '#/components/features/sidebar/sidebar';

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
  
  // Add state for sidebar expansion
  const [isSidebarExpanded, setIsSidebarExpanded] = React.useState(false);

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

  // Toggle sidebar function
  const toggleSidebar = () => {
    setIsSidebarExpanded(prev => !prev);
  };

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="h-full w-full">
          <ChatInterface 
            onToggleSidebar={toggleSidebar}
            isSidebarExpanded={isSidebarExpanded}
          />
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
          firstChild={
            <ChatInterface 
              onToggleSidebar={toggleSidebar}
              isSidebarExpanded={isSidebarExpanded}
            />
          }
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
        <div data-testid="app-route" className="absolute inset-0 bg-black flex">
          {/* Pass sidebar state and toggle function */}
          <Sidebar 
            isExpanded={isSidebarExpanded}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 min-h-0 p-2 pl-0">
            {renderMain()}
          </div>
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