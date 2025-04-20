/* eslint-disable prefer-exponentiation-operator */
/* eslint-disable no-restricted-properties */
/* eslint-disable prefer-template */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/* eslint-disable consistent-return */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/context/ws-client-provider.tsx
 * Action: UPDATE
 * Changes: [Enhanced WebSocket connection handling with proper Socket.IO path configuration]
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
  CONNECTING, // Added connecting state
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

interface WsClientProviderProps {
  conversationId: string;
}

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

// Connection retry logic
interface RetryConfig {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 5,
  baseDelayMs: 1000,
  maxDelayMs: 10000,
};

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
  const { session, isLoading: isAuthLoading, user } = useAuth(); // Get session, loading state, and user
  const messageRateHandler = useRate({ threshold: 250 });
  const [connectionAttempts, setConnectionAttempts] = React.useState(0);
  const retryTimeoutRef = React.useRef<number | null>(null);

  // Access tokens for authentication
  const accessToken = session?.access_token;

  // Calculate retry delay with exponential backoff
  const getRetryDelay = (
    attempt: number,
    config: RetryConfig = DEFAULT_RETRY_CONFIG,
  ): number => {
    const { baseDelayMs, maxDelayMs } = config;
    const delay = Math.min(baseDelayMs * Math.pow(2, attempt), maxDelayMs);
    // Add some randomness to prevent all clients retrying at once
    return delay + Math.random() * (delay * 0.1);
  };

  // Clear any pending retry timers
  const clearRetryTimeout = () => {
    if (retryTimeoutRef.current !== null) {
      window.clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  };

  function send(event: Record<string, unknown>) {
    console.debug("WS: Attempting to send event:", event);

    if (status !== WsClientProviderStatus.CONNECTED || !sioRef.current) {
      EventLogger.error("WebSocket is not connected. Cannot send event.");
      console.error(
        "WS: Send failed. Status:",
        WsClientProviderStatus[status],
        "Has sioRef:",
        !!sioRef.current,
      );
      return;
    }

    console.debug("WS: Emitting oh_user_action", event);
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.info(
      "WS: WebSocket connected successfully. Socket ID:",
      sioRef.current?.id,
    );
    setStatus(WsClientProviderStatus.CONNECTED);

    // Send test ping to verify bidirectional communication
    if (sioRef.current) {
      console.info(
        "WS: Sending debug ping to test bidirectional communication",
      );
      sioRef.current.emit(
        "debug_ping",
        { time: new Date().toISOString() },
        (response: any) => {
          console.info("WS: Received ping response:", response);
        },
      );
    }

    // Reset connection attempts on successful connection
    setConnectionAttempts(0);
  }

  function handleMessage(event: Record<string, unknown>) {
    console.debug("WS: Message received:", event);

    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }

    setEvents((prevEvents) => [...prevEvents, event]);

    // Store last valid event ID
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      console.debug("WS: Updating lastEventRef.current.id to:", event.id);
      lastEventRef.current = event;
    }

    handleAssistantMessage(event);
  }

  function handleDisconnect(
    reason: Socket.DisconnectReason,
    description?: any,
  ) {
    console.warn(
      `WS: WebSocket disconnected. Reason: ${reason}. Description:`,
      description,
    );

    setStatus(WsClientProviderStatus.DISCONNECTED);

    const sio = sioRef.current;
    if (!sio) {
      console.debug("WS: handleDisconnect called but sioRef.current is null.");
      return;
    }

    // Store last event ID for potential reconnection attempt query
    if (lastEventRef.current?.id) {
      const newQuery = {
        ...(sio.io.opts.query || {}),
        latest_event_id: lastEventRef.current.id,
      };
      console.debug(
        "WS: Updating query on disconnect with lastEventId:",
        newQuery,
      );
      sio.io.opts.query = newQuery;
    }

    // Handle specific disconnect reasons
    if (reason === "io server disconnect") {
      console.info("WS: Disconnected by server.", description);
      updateStatusWhenErrorMessagePresent(
        description || { message: "Server disconnected session." },
      );
    } else if (reason === "transport close" || reason === "transport error") {
      console.warn("WS: Connection lost due to transport issue.", reason);
      showChatError({
        message: `Connection lost (${reason}). Please check network or refresh.`,
      });
    }

    // Try to reconnect if appropriate
    const { maxAttempts } = DEFAULT_RETRY_CONFIG;
    if (connectionAttempts < maxAttempts) {
      const nextAttempt = connectionAttempts + 1;
      const delay = getRetryDelay(nextAttempt);

      console.info(
        `WS: Will attempt reconnection in ${delay}ms (attempt ${nextAttempt}/${maxAttempts})`,
      );

      // Schedule retry
      clearRetryTimeout();
      retryTimeoutRef.current = window.setTimeout(() => {
        console.info(
          `WS: Attempting reconnection now (attempt ${nextAttempt}/${maxAttempts})`,
        );
        setConnectionAttempts(nextAttempt);
        // The useEffect will pick up the updated connectionAttempts and try to connect
      }, delay);
    } else {
      console.warn(
        `WS: Maximum reconnection attempts (${maxAttempts}) reached. Giving up.`,
      );
      showChatError({
        message:
          "Connection failed after multiple attempts. Please refresh the page.",
      });
    }
  }

  function handleError(error: Error | { message?: string; data?: any }) {
    console.error("WS: WebSocket connection error occurred:", error);

    setStatus(WsClientProviderStatus.DISCONNECTED);

    // Try to extract a meaningful message
    let errorMessage = "WebSocket connection failed.";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (error && typeof error.message === "string") {
      errorMessage = error.message;
    }

    console.debug(
      "WS: Updating UI with error message:",
      errorMessage,
      "Original error:",
      error,
    );

    updateStatusWhenErrorMessagePresent(error || { message: errorMessage });
  }

  // Reset last event when conversation changes
  React.useEffect(() => {
    console.debug(
      "WS: Conversation ID changed to:",
      conversationId,
      ". Resetting lastEventRef.",
    );
    lastEventRef.current = null;
  }, [conversationId]);

  // WebSocket connection effect
  React.useEffect(() => {
    // Clean up any pending retry timeouts
    clearRetryTimeout();

    // Only attempt connection if conversationId exists AND auth is not loading
    const canConnect = !!conversationId && !isAuthLoading;

    console.debug(
      `WS: Connection check: conversationId=${!!conversationId}, isAuthLoading=${isAuthLoading}, hasAccessToken=${!!accessToken}, currentStatus=${WsClientProviderStatus[status]}`,
    );

    if (!canConnect) {
      console.info(
        `WS: Connection prerequisites not met. Not attempting connection.`,
      );

      // If already connected or connecting, disconnect
      if (
        sioRef.current &&
        (status === WsClientProviderStatus.CONNECTED ||
          status === WsClientProviderStatus.CONNECTING)
      ) {
        console.info(
          "WS: Disconnecting existing WS connection due to missing prerequisites or status change.",
        );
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
      console.debug(
        "WS: Already connecting or connected. Skipping connection attempt.",
      );
      return;
    }

    console.info("WS: Prerequisites met. Attempting WebSocket connection...");
    setStatus(WsClientProviderStatus.CONNECTING);

    const lastEventId = lastEventRef.current?.id ?? -1;

    // Prepare connection parameters
    let query: Record<string, any> = {
      latest_event_id: lastEventId,
      conversation_id: conversationId,
    };

    // Authentication strategy based on available credentials
    if (accessToken) {
      // Primary auth method: use the Supabase JWT token
      query.token = accessToken;
      console.info("WS: Using Supabase JWT token for authentication");
    } else if (user?.id) {
      // Fallback for testing: direct user ID with verification skip flag
      query.user_id = user.id;
      query.skip_token_verification = "true";
      console.info(
        `WS: TESTING MODE - Using direct user_id for connection: ${user.id}`,
      );
    } else {
      console.error("WS: No authentication credentials available!");
      showChatError({
        message:
          "Authentication error: No credentials available for WebSocket connection",
      });
      setStatus(WsClientProviderStatus.DISCONNECTED);
      return;
    }

    const baseUrl = window.location.protocol + "//" + window.location.host;

    // Log connection details (redact sensitive info)
    const safeQuery = { ...query };
    if (safeQuery.token) {
      safeQuery.token = safeQuery.token.substring(0, 10) + "...";
    }

    console.info(
      `WS: Initiating connection. URL: ${baseUrl}, Query:`,
      safeQuery,
    );

    // Disconnect previous socket if exists
    if (sioRef.current) {
      console.info(
        "WS: Disconnecting previous socket instance before creating a new one.",
      );
      sioRef.current.disconnect();
    }

    console.debug("WS: Creating new Socket.IO instance.");

    // IMPORTANT: Ensure we use the correct socket.io path that matches the server
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      path: "/socket.io", // MUST match the socketio_path in the ASGIApp on the server
      query,
      reconnection: true,
      reconnectionAttempts: 3, // Limited reconnection attempts - our custom logic handles the rest
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      forceNew: true, // Force a new connection each time
    });

    console.debug(
      "WS: Attaching event listeners (connect, oh_event, connect_error, disconnect, error).",
    );

    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    newSio.on("disconnect", handleDisconnect);
    newSio.on("error", handleError);

    sioRef.current = newSio;

    // Add connection debugging
    console.info(`WS: Connection attempt details:
      - URL: ${baseUrl}
      - Path: /socket.io
      - Transport: websocket
      - Token Present: ${!!query.token}
      - User ID Present: ${!!query.user_id}
      - Conversation ID: ${query.conversation_id}
      - Latest Event ID: ${query.latest_event_id}
    `);

    return () => {
      console.info("WS: Cleaning up WebSocket connection effect.");

      // Clear any pending retry timeouts
      clearRetryTimeout();

      if (newSio) {
        console.debug("WS: Detaching event listeners.");

        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        newSio.off("disconnect", handleDisconnect);
        newSio.off("error", handleError);

        // Only disconnect if this specific instance is still the current one
        if (sioRef.current === newSio) {
          console.info("WS: Disconnecting WebSocket instance on cleanup.");
          newSio.disconnect();
          sioRef.current = null;
          setStatus(WsClientProviderStatus.DISCONNECTED);
        } else {
          console.info(
            "WS: Skipping disconnect on cleanup: socket instance has changed.",
          );
        }
      }
    };
  }, [
    conversationId,
    accessToken,
    isAuthLoading,
    status,
    connectionAttempts,
    user?.id,
  ]);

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
