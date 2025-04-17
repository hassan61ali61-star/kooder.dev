/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/* eslint-disable consistent-return */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/context/ws-client-provider.tsx
 * Action: UPDATE
 * Changes: [Added logging before WS connection and in error handlers]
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
import { useAuth } from "./auth-context"; // Import useAuth

// ... (existing type guards and enums) ...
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
  CONNECTING, // Added connecting state
  CONNECTED,
  DISCONNECTED,
}
// ... (interfaces UseWsClient, ErrorArg, ErrorArgData) ...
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

interface WsClientProviderProps {
  conversationId: string;
}

// ... (updateStatusWhenErrorMessagePresent function) ...
export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === "object";
  const isString = (val: unknown): val is string => typeof val === "string";
  if (isObject(data) && "message" in data && isString(data.message)) {
    if (data.message === "websocket error") {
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
  const { session, isLoading: isAuthLoading } = useAuth(); // Get session and loading state
  const messageRateHandler = useRate({ threshold: 250 });

  const accessToken = session?.access_token; // Get token from session

  function send(event: Record<string, unknown>) {
    // ===== DEBUG LOG =====
    console.debug("WS: Attempting to send event:", event);
    // ====================
    if (status !== WsClientProviderStatus.CONNECTED || !sioRef.current) {
      EventLogger.error("WebSocket is not connected. Cannot send event.");
      // ===== ERROR LOG =====
      console.error(
        "WS: Send failed. Status:",
        WsClientProviderStatus[status],
        "Has sioRef:",
        !!sioRef.current,
      );
      // ====================
      // Optionally queue message or show error
      return;
    }
    // ===== DEBUG LOG =====
    console.debug("WS: Emitting oh_user_action", event);
    // ====================
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    // ===== INFO LOG =====
    console.info(
      "WS: WebSocket connected successfully. Socket ID:",
      sioRef.current?.id,
    );
    // ===================
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    // ===== DEBUG LOG =====
    console.debug("WS: Message received:", event); // More detailed log
    // ====================
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    // Store last valid event ID
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      // ===== DEBUG LOG =====
      console.debug("WS: Updating lastEventRef.current.id to:", event.id);
      // ====================
      lastEventRef.current = event;
    }

    handleAssistantMessage(event); // Assuming this handles state updates based on messages
  }

  function handleDisconnect(
    reason: Socket.DisconnectReason,
    description?: any,
  ) {
    // ===== WARN LOG =====
    console.warn(
      `WS: WebSocket disconnected. Reason: ${reason}. Description:`,
      description,
    );
    // ==================
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) {
      // ===== DEBUG LOG =====
      console.debug("WS: handleDisconnect called but sioRef.current is null.");
      // ====================
      return;
    }

    // Store last event ID for potential reconnection attempt query
    if (lastEventRef.current?.id) {
      const newQuery = {
        ...(sio.io.opts.query || {}), // Keep existing query params
        latest_event_id: lastEventRef.current.id,
      };
      // ===== DEBUG LOG =====
      console.debug(
        "WS: Updating query on disconnect with lastEventId:",
        newQuery,
      );
      // ====================
      sio.io.opts.query = newQuery;
    }

    // Handle specific disconnect reasons if needed
    if (reason === "io server disconnect") {
      // Server explicitly disconnected the client (e.g., auth failure on connect)
      // ===== INFO LOG =====
      console.info("WS: Disconnected by server.", description);
      // =================
      updateStatusWhenErrorMessagePresent(
        description || { message: "Server disconnected session." },
      );
    } else if (reason === "transport close" || reason === "transport error") {
      // Network issue or unexpected close
      // ===== WARN LOG =====
      console.warn("WS: Connection lost due to transport issue.", reason);
      // =================
      // Consider adding retry logic here if desired
      showChatError({
        message: `Connection lost (${reason}). Please check network or refresh.`,
      });
    }
  }

  function handleError(error: Error | { message?: string; data?: any }) {
    // ===== ERROR LOG =====
    console.error("WS: WebSocket connection error occurred:", error); // Log the full error object
    // ====================
    setStatus(WsClientProviderStatus.DISCONNECTED);
    // Try to extract a meaningful message
    let errorMessage = "WebSocket connection failed.";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (error && typeof error.message === "string") {
      errorMessage = error.message;
    }
    // ===== DEBUG LOG =====
    console.debug(
      "WS: Updating UI with error message:",
      errorMessage,
      "Original error:",
      error,
    );
    // ====================
    updateStatusWhenErrorMessagePresent(error || { message: errorMessage });
  }

  React.useEffect(() => {
    // Reset last event when conversation changes
    // ===== DEBUG LOG =====
    console.debug(
      "WS: Conversation ID changed to:",
      conversationId,
      ". Resetting lastEventRef.",
    );
    // ====================
    lastEventRef.current = null;
  }, [conversationId]);

  React.useEffect(() => {
    // Only attempt connection if conversationId exists AND auth is not loading AND we have a token
    const canConnect = !!conversationId && !isAuthLoading && !!accessToken;
    // ===== DEBUG LOG =====
    console.debug(
      `WS: Connection check: conversationId=${!!conversationId}, isAuthLoading=${isAuthLoading}, hasAccessToken=${!!accessToken}, currentStatus=${WsClientProviderStatus[status]}`,
    );
    // ====================

    if (!canConnect) {
      // ===== INFO LOG =====
      console.info(
        `WS: Connection prerequisites not met. Not attempting connection.`,
      );
      // ===================
      // If already connected or connecting, disconnect
      if (
        sioRef.current &&
        (status === WsClientProviderStatus.CONNECTED ||
          status === WsClientProviderStatus.CONNECTING)
      ) {
        // ===== INFO LOG =====
        console.info(
          "WS: Disconnecting existing WS connection due to missing prerequisites or status change.",
        );
        // ===================
        sioRef.current.disconnect();
        sioRef.current = null;
        setStatus(WsClientProviderStatus.DISCONNECTED);
      }
      return;
    }

    // If already connecting or connected, do nothing further in this effect run
    if (
      status === WsClientProviderStatus.CONNECTING ||
      status === WsClientProviderStatus.CONNECTED
    ) {
      // ===== DEBUG LOG =====
      console.debug(
        "WS: Already connecting or connected. Skipping connection attempt.",
      );
      // ====================
      return;
    }

    // ===== INFO LOG =====
    console.info("WS: Prerequisites met. Attempting WebSocket connection...");
    // ===================
    setStatus(WsClientProviderStatus.CONNECTING); // Set connecting state

    const lastEventId = lastEventRef.current?.id ?? -1;
    const query = {
      token: accessToken, // Pass Supabase token
      latest_event_id: lastEventId,
      conversation_id: conversationId,
    };

    const baseUrl =
      import.meta.env.VITE_BACKEND_BASE_URL || window?.location.host;

    // ===== INFO LOG (Enhanced as requested) =====
    const tokenPreview = query.token
      ? `${query.token.substring(0, 5)}...${query.token.substring(query.token.length - 5)}`
      : "null";
    console.info(
      `WS: Initiating connection. URL: ${baseUrl}, Query: { token: ${tokenPreview}, latest_event_id: ${query.latest_event_id}, conversation_id: ${query.conversation_id} }`,
    );
    // ============================================

    // Disconnect previous socket if exists before creating new one
    if (sioRef.current) {
      // ===== INFO LOG =====
      console.info(
        "WS: Disconnecting previous socket instance before creating a new one.",
      );
      // ===================
      sioRef.current.disconnect();
    }

    // ===== DEBUG LOG =====
    console.debug("WS: Creating new Socket.IO instance.");
    // ====================
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      query,
      reconnection: true, // Enable default reconnection attempts
      reconnectionAttempts: 5, // Limit reconnection attempts
      reconnectionDelay: 1000, // Initial delay
      reconnectionDelayMax: 5000, // Max delay
      timeout: 20000, // Connection timeout
    });

    // ===== DEBUG LOG =====
    console.debug(
      "WS: Attaching event listeners (connect, oh_event, connect_error, disconnect, error).",
    );
    // ====================
    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError); // Handles initial connection errors
    // newSio.on('connect_failed', handleError); // Deprecated in newer socket.io? Use connect_error
    newSio.on("disconnect", handleDisconnect);
    newSio.on("error", handleError); // Generic error events

    sioRef.current = newSio;

    return () => {
      // ===== INFO LOG =====
      console.info("WS: Cleaning up WebSocket connection effect.");
      // ===================
      if (newSio) {
        // ===== DEBUG LOG =====
        console.debug("WS: Detaching event listeners.");
        // ====================
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        // newSio.off('connect_failed', handleError);
        newSio.off("disconnect", handleDisconnect);
        newSio.off("error", handleError);
        // Only disconnect if this specific instance is still the current one
        if (sioRef.current === newSio) {
          // ===== INFO LOG =====
          console.info("WS: Disconnecting WebSocket instance on cleanup.");
          // ===================
          newSio.disconnect();
          sioRef.current = null; // Clear ref on cleanup disconnect
          setStatus(WsClientProviderStatus.DISCONNECTED); // Ensure status is updated
        } else {
          // ===== INFO LOG =====
          console.info(
            "WS: Skipping disconnect on cleanup: socket instance has changed.",
          );
          // ===================
        }
      }
    };
    // Re-run effect if conversationId changes OR accessToken changes OR auth loading state changes OR connection status changes
  }, [conversationId, accessToken, isAuthLoading, status]); // Add status to deps to re-evaluate connection attempt

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events], // send is stable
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
