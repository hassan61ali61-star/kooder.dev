/* FILE STATUS: PARTIAL
 * Path: frontend/src/context/ws-client-provider.tsx
 * Action: UPDATE
 * Lines: Added useAuth, updated io connection options to include token
 * Changes: [Pass Supabase token in WebSocket query]
 */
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
// diff --git a/frontend/src/context/ws-client-provider.tsx b/frontend/src/context/ws-client-provider.tsx
// --- a/frontend/src/context/ws-client-provider.tsx
// +++ b/frontend/src/context/ws-client-provider.tsx
import { useAuth } from "#/context/auth-context"; // Import useAuth


// isOpenHandsEvent, isUserMessage, etc. remain the same...
const isOpenHandsEvent = (event: unknown): event is OpenHandsParsedEvent =>
  typeof event === 'object' &&
  event !== null &&
  'id' in event &&
  'source' in event &&
  'message' in event &&
  'timestamp' in event;

const isUserMessage = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction =>
  'source' in event &&
  'type' in event &&
  event.source === 'user' &&
  event.type === 'message';

const isAssistantMessage = (
  event: OpenHandsParsedEvent,
): event is AssistantMessageAction =>
  'source' in event &&
  'type' in event &&
  event.source === 'agent' &&
  event.type === 'message';

const isMessageAction = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction | AssistantMessageAction =>
  isUserMessage(event) || isAssistantMessage(event);


export enum WsClientProviderStatus {
  CONNECTING, // Added connecting state
  CONNECTED,
  DISCONNECTED,
  ERROR, // Added error state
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
    console.warn("WsClientProvider: send called before connection established.");
    // Or throw new Error("not connected");
  },
});

interface WsClientProviderProps {
  conversationId: string;
}

// Error handling remains the same...
interface ErrorArg {
  message?: string;
  data?: ErrorArgData | unknown;
}

interface ErrorArgData {
  msg_id: string;
}

export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === 'object';
  const isString = (val: unknown): val is string => typeof val === 'string';
  if (isObject(data) && 'message' in data && isString(data.message)) {
    if (data.message === 'websocket error') {
      return;
    }
    let msgId: string | undefined;
    let metadata: Record<string, unknown> = {};

    if ('data' in data && isObject(data.data)) {
      if ('msg_id' in data.data && isString(data.data.msg_id)) {
        msgId = data.data.msg_id;
      }
      metadata = data.data as Record<string, unknown>;
    }

    showChatError({
      message: data.message,
      source: 'websocket',
      metadata,
      msgId,
    });
  }
}


export function WsClientProvider({
  conversationId,
  children,
}: React.PropsWithChildren<WsClientProviderProps>) {
  const sioRef = React.useRef<Socket | null>(null);
  const [status, setStatus] = React.useState(
    WsClientProviderStatus.DISCONNECTED,
  );
  const [events, setEvents] = React.useState<Record<string, unknown>[]>([]);
  const lastEventRef = React.useRef<Record<string, unknown> | null>(null);
  const messageRateHandler = useRate({ threshold: 250 });
  // Get session from auth context
  const { session, isLoading: isAuthLoading } = useAuth();
   // Keep track of connection attempts
  const connectAttemptRef = React.useRef(0);

  function send(event: Record<string, unknown>) {
    if (status !== WsClientProviderStatus.CONNECTED || !sioRef.current) {
      EventLogger.error(`WebSocket is not connected (Status: ${status}). Cannot send event.`);
      // Optionally queue the event or show an error
      return;
    }
    sioRef.current.emit("oh_user_action", event);
    console.log("WebSocket message sent", event); // Log sent messages
  }

  function handleConnect() {
    console.log(`WebSocket connected: ${sioRef.current?.id}`);
    setStatus(WsClientProviderStatus.CONNECTED);
    connectAttemptRef.current = 0; // Reset connection attempts on success
     // Clear previous events on successful reconnect? Optional.
     // setEvents([]);
     // lastEventRef.current = null;
  }

  function handleMessage(event: Record<string, unknown>) {
    // Basic validation
    if (typeof event !== 'object' || event === null) {
       console.warn("Received non-object event:", event);
       return;
    }
     console.log("WebSocket message received", event); // Log received messages
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    // Ensure event.id is a valid number-like string before parsing
    if (typeof event.id === 'string' && !Number.isNaN(parseInt(event.id, 10))) {
       lastEventRef.current = event;
    } else if (typeof event.id === 'number') {
       lastEventRef.current = event;
    }


    handleAssistantMessage(event); // Assuming this handles assistant messages
  }

  function handleDisconnect(reason: Socket.DisconnectReason, description?: any) {
     console.warn(`WebSocket disconnected: ${reason}`, description);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (sio && sio.io.opts.query) {
       // Ensure query exists before trying to access properties
      sio.io.opts.query.latest_event_id = lastEventRef.current?.id ?? -1;
    }
     // Only update error status if it wasn't an intentional disconnect
    if (reason !== 'io client disconnect') {
       // Pass the reason or description for more context
       updateStatusWhenErrorMessagePresent(description || { message: `WebSocket disconnected: ${reason}` });
    }
     // Optional: Implement reconnection logic here if needed
  }

  function handleError(error: Error | object) {
     console.error("WebSocket connection error:", error);
    setStatus(WsClientProviderStatus.ERROR);
    updateStatusWhenErrorMessagePresent(error);
     // Optional: Attempt reconnect on certain errors
     // if (shouldRetry(error)) { connectWebSocket(); }
  }

  // Effect to manage WebSocket connection based on auth state and conversationId
   React.useEffect(() => {
    if (!conversationId || isAuthLoading) {
      // If no conversationId or still checking auth, ensure disconnected
      if (sioRef.current) {
        console.log("Disconnecting WebSocket: No conversation ID or auth loading.");
        sioRef.current.disconnect();
        sioRef.current = null;
        setStatus(WsClientProviderStatus.DISCONNECTED);
      }
      return;
    }

    // We need a session token to connect
    const token = session?.access_token;
    if (!token) {
       console.log("WebSocket connection deferred: No session token.");
        if (sioRef.current) { // Disconnect if previously connected without token
          sioRef.current.disconnect();
          sioRef.current = null;
          setStatus(WsClientProviderStatus.DISCONNECTED);
        }
       return; // Don't attempt connection without a token
    }

    // If already connected with the same token and conversationId, do nothing
     if (
      sioRef.current &&
      status === WsClientProviderStatus.CONNECTED &&
      sioRef.current.io.opts.query?.token === token &&
      sioRef.current.io.opts.query?.conversation_id === conversationId
    ) {
      console.log("WebSocket already connected with current session.");
      return;
    }


    // Disconnect previous connection if exists before creating a new one
    if (sioRef.current) {
      console.log("Disconnecting previous WebSocket connection.");
      sioRef.current.disconnect();
      sioRef.current.off(); // Remove all listeners
      sioRef.current = null;
    }

     console.log(`Attempting WebSocket connection #${connectAttemptRef.current + 1}...`);
     setStatus(WsClientProviderStatus.CONNECTING); // Set connecting state
     connectAttemptRef.current += 1;


    // Construct query with Supabase token
    const query = {
      token: token, // Add Supabase token
      latest_event_id: lastEventRef.current?.id ?? -1,
      conversation_id: conversationId,
    };

    const baseUrl =
      import.meta.env.VITE_BACKEND_BASE_URL || window?.location.origin; // Use origin as fallback

    console.log("Connecting WebSocket with query:", { ...query, token: '***' }); // Log query without token

    const newSio = io(baseUrl, {
      transports: ["websocket"],
      query,
       reconnectionAttempts: 3, // Example: limit reconnection attempts
       reconnectionDelay: 1000,
       timeout: 5000, // Connection timeout
       // DO NOT use autoConnect: false - let useEffect manage connection logic
    });

    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    // newSio.on("connect_failed", handleError); // connect_failed is often deprecated
    newSio.on("disconnect", handleDisconnect);
     newSio.on("error", handleError); // General error handler

    sioRef.current = newSio;

    // Cleanup function
    return () => {
      if (newSio) {
         console.log("Cleaning up WebSocket connection.");
         newSio.disconnect();
         newSio.off(); // Remove all listeners attached to this instance
      }
       // Reset status on cleanup? Maybe not, keep last known status.
       // setStatus(WsClientProviderStatus.DISCONNECTED);
       sioRef.current = null; // Ensure ref is cleared
    };
    // Dependencies: Trigger reconnect if conversationId or session token changes
  }, [conversationId, session?.access_token, isAuthLoading]);


  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events], // Removed send from dependencies
  );

  return <WsClientContext value={value}>{children}</WsClientContext>;
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  if (!context) {
      throw new Error("useWsClient must be used within a WsClientProvider");
  }
  return context;
}