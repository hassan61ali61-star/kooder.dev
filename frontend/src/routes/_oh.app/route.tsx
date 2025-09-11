/// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { DiGit } from "react-icons/di";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import { clearJupyter } from "#/state/jupyter-slice";
import { clearMetrics } from "#/state/metrics-slice";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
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
  const { user, isLoading: isAuthLoading, session } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);
  const [approvalChecked, setApprovalChecked] = React.useState(false);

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

  // Check approval status for authenticated users
  React.useEffect(() => {
    const checkApprovalStatus = async () => {
      // Only check if user is authenticated and we haven't checked approval yet
      if (!isAuthLoading && user && session && !approvalChecked) {
        try {
          console.log("🔍 Checking user approval status for:", user.email);
          const response = await fetch('/api/conversations', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.status === 403) {
            // User is authenticated but not approved
            const errorData = await response.json();
            console.warn('User not approved:', errorData);
            
            // Redirect to pending approval page
            navigate(`/pending-approval?email=${encodeURIComponent(user.email || '')}&message=${encodeURIComponent(errorData.message || 'Account pending approval')}`);
            return;
          } 
          
          // If we get here, user is approved or approval check failed (fail open)
          setApprovalChecked(true);
          console.log("✅ User approval confirmed or approval check skipped");
          
        } catch (error) {
          console.error('Error checking approval status:', error);
          // Fail open - if we can't check approval, allow access
          setApprovalChecked(true);
        }
      }
    };

    checkApprovalStatus();
  }, [user, isAuthLoading, session, approvalChecked, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    console.log("🔍 Clearing state for new conversation:", conversationId);
    
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    dispatch(clearMetrics());
    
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
  }, [conversationId, dispatch, initialPrompt, files]);

  useEffectOnce(() => {
    console.log("🔍 Initial mount - clearing all state");
    
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    dispatch(clearMetrics());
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
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // If approval hasn't been checked yet, show loading state
  if (!approvalChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Verifying account access...</p>
        </div>
      </div>
    );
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