/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/* eslint-disable consistent-return */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/context/ws-client-provider.tsx
 * Action: UPDATE
 * Changes: [Pass Supabase access token as query parameter]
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
    if (status !== WsClientProviderStatus.CONNECTED || !sioRef.current) {
      EventLogger.error("WebSocket is not connected. Cannot send event.");
      // Optionally queue message or show error
      return;
    }
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.log("WebSocket connected:", sioRef.current?.id);
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    // console.log("WebSocket message received:", event); // Debugging
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    // Store last valid event ID
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      lastEventRef.current = event;
    }

    handleAssistantMessage(event); // Assuming this handles state updates based on messages
  }

  function handleDisconnect(
    reason: Socket.DisconnectReason,
    description?: any,
  ) {
    console.warn(`WebSocket disconnected: ${reason}`, description);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) return;

    // Store last event ID for potential reconnection attempt query
    if (lastEventRef.current?.id) {
      sio.io.opts.query = {
        ...(sio.io.opts.query || {}), // Keep existing query params
        latest_event_id: lastEventRef.current.id,
      };
    }

    // Handle specific disconnect reasons if needed
    if (reason === "io server disconnect") {
      // Server explicitly disconnected the client (e.g., auth failure on connect)
      updateStatusWhenErrorMessagePresent(
        description || { message: "Server disconnected session." },
      );
    } else if (reason === "transport close" || reason === "transport error") {
      // Network issue or unexpected close
      // Consider adding retry logic here if desired
      showChatError({
        message: `Connection lost (${reason}). Please check network or refresh.`,
      });
    }
  }

  function handleError(error: Error | { message?: string; data?: any }) {
    console.error("WebSocket connection error:", error);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    // Try to extract a meaningful message
    let errorMessage = "WebSocket connection failed.";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (error && typeof error.message === "string") {
      errorMessage = error.message;
    }
    updateStatusWhenErrorMessagePresent(error || { message: errorMessage });
  }

  React.useEffect(() => {
    // Reset last event when conversation changes
    lastEventRef.current = null;
  }, [conversationId]);

  React.useEffect(() => {
    // Only attempt connection if conversationId exists AND auth is not loading AND we have a token
    if (!conversationId || isAuthLoading || !accessToken) {
      console.log(
        `WS connection prerequisites not met: conversationId=${!!conversationId}, isAuthLoading=${isAuthLoading}, hasAccessToken=${!!accessToken}`,
      );
      // If already connected, disconnect
      if (sioRef.current) {
        console.log(
          "Disconnecting existing WS connection due to missing prerequisites.",
        );
        sioRef.current.disconnect();
        sioRef.current = null;
        setStatus(WsClientProviderStatus.DISCONNECTED);
      }
      return;
    }

    // If already connecting or connected, do nothing
    if (
      status === WsClientProviderStatus.CONNECTING ||
      status === WsClientProviderStatus.CONNECTED
    ) {
      // console.log("WS already connecting or connected.");
      return;
    }

    setStatus(WsClientProviderStatus.CONNECTING); // Set connecting state
    console.log("Attempting WebSocket connection...");

    const lastEventId = lastEventRef.current?.id ?? -1;
    const query = {
      token: accessToken, // Pass Supabase token
      latest_event_id: lastEventId,
      conversation_id: conversationId,
    };

    const baseUrl =
      import.meta.env.VITE_BACKEND_BASE_URL || window?.location.host;

    console.log("WS Connection URL:", baseUrl, "Query:", {
      ...query,
      token: query.token ? "***" : "null",
    }); // Log without token value

    // Disconnect previous socket if exists before creating new one
    if (sioRef.current) {
      console.log(
        "Disconnecting previous socket instance before reconnecting.",
      );
      sioRef.current.disconnect();
    }

    const newSio = io(baseUrl, {
      transports: ["websocket"],
      query,
      reconnection: true, // Enable default reconnection attempts
      reconnectionAttempts: 5, // Limit reconnection attempts
      reconnectionDelay: 1000, // Initial delay
      reconnectionDelayMax: 5000, // Max delay
      timeout: 20000, // Connection timeout
    });

    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError); // Handles initial connection errors
    // newSio.on('connect_failed', handleError); // Deprecated in newer socket.io?
    newSio.on("disconnect", handleDisconnect);
    newSio.on("error", handleError); // Generic error events

    sioRef.current = newSio;

    return () => {
      console.log("Cleaning up WebSocket connection effect.");
      if (newSio) {
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        // newSio.off('connect_failed', handleError);
        newSio.off("disconnect", handleDisconnect);
        newSio.off("error", handleError);
        // Only disconnect if this specific instance is still the current one
        if (sioRef.current === newSio) {
          console.log("Disconnecting WebSocket on cleanup.");
          newSio.disconnect();
          sioRef.current = null; // Clear ref on cleanup disconnect
          setStatus(WsClientProviderStatus.DISCONNECTED); // Ensure status is updated
        } else {
          console.log(
            "Skipping disconnect on cleanup: socket instance changed.",
          );
        }
      }
    };
    // Re-run effect if conversationId changes OR accessToken changes
  }, [conversationId, accessToken, isAuthLoading, status]); // Add status to deps to re-evaluate connection attempt

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events],
  );

  return <WsClientContext value={value}>{children}</WsClientContext>;
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  return context;
}
