now, i have a problem I see all the actions like the command file edits,etc unless the tack tracker that I added recentley why this. I'll give you my backend files to inspect them.

You have to tell me if you need any other files.

# Files:-
## frontend\src\components\features\chat\task-tracking-observation-content.tsx:-
'''
import React from "react";
import { useTranslation } from "react-i18next";
import { TaskTrackingObservation } from "#/types/core/observations";

interface TaskTrackingObservationContentProps {
  event: TaskTrackingObservation;
}

export function TaskTrackingObservationContent({
  event,
}: TaskTrackingObservationContentProps) {
  const { t } = useTranslation();

  const { command, task_list: taskList } = event.extras;
  const shouldShowTaskList = command === "plan" && taskList.length > 0;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "todo":
        return "⏳";
      case "in_progress":
        return "🔄";
      case "done":
        return "✅";
      default:
        return "❓";
    }
  };

  const getStatusClassName = (status: string) => {
    if (status === "done") {
      return "bg-green-800 text-green-200";
    }
    if (status === "in_progress") {
      return "bg-yellow-800 text-yellow-200";
    }
    return "bg-gray-700 text-gray-300";
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Task List section - only show for 'plan' command */}
      {shouldShowTaskList && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-300">
              {t("TASK_TRACKING_OBSERVATION$TASK_LIST")} ({taskList.length}{" "}
              {taskList.length === 1 ? "item" : "items"})
            </h3>
          </div>
          <div className="p-3 bg-gray-900 rounded-md overflow-auto text-gray-300 max-h-[400px] shadow-inner">
            <div className="space-y-3">
              {taskList.map((task, index) => (
                <div key={task.id} className="border-l-2 border-gray-600 pl-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">
                      {getStatusIcon(task.status)}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm text-gray-400">
                          {index + 1}.
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded uppercase font-semibold ${getStatusClassName(
                            task.status,
                          )}`}
                        >
                          {task.status.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="font-medium text-white mb-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-gray-400 mb-1">
                        {t("TASK_TRACKING_OBSERVATION$TASK_ID")}: {task.id}
                      </p>
                      {task.notes && (
                        <p className="text-sm text-gray-300 italic">
                          {t("TASK_TRACKING_OBSERVATION$TASK_NOTES")}:{" "}
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result message - only show if there's meaningful content */}
      {event.content && event.content.trim() && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-300">
              {t("TASK_TRACKING_OBSERVATION$RESULT")}
            </h3>
          </div>
          <div className="p-3 bg-gray-900 rounded-md overflow-auto text-gray-300 shadow-inner">
            <pre className="whitespace-pre-wrap text-sm">
              {event.content.trim()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
'''
## frontend\src\components\features\chat\messages.tsx:-
'''
import React from "react";
import type { Message } from "#/message";
import { ChatMessage } from "#/components/features/chat/chat-message";
import { ConfirmationButtons } from "#/components/shared/buttons/confirmation-buttons";
import { ImageCarousel } from "../images/image-carousel";
import { ExpandableMessage } from "./expandable-message";
import { PlanMessage, isPlanMessagePending as isPlanUiPending } from "./plan-message";
import { APIValuesMessage } from "./api-values-message";
import { GenericEventMessage } from "./generic-event-message";
import { TaskTrackingObservationContent } from "./task-tracking-observation-content";

interface PlanData {
  phases: Array<{
    phase_title: string;
    phase_details: string;
  }>;
}

interface APIValuesData {
  instructions: string;
  requiredValues: string[];
}

interface TaskTrackingData {
  command: string;
  task_list: Array<{
    id: string;
    title: string;
    status: "todo" | "in_progress" | "done";
    notes?: string;
  }>;
}

interface ExtendedMessage extends Message {
  planData?: PlanData;
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  apiValuesData?: APIValuesData;
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  // Fix: observation and action should be structured objects for ExpandableMessage
  observation?: {
    payload: any;
    type: string;
  };
  action?: {
    payload: any;
    type: string;
  };
  // For task tracking, we check observationType separately
  observationType?: string;
  extras?: TaskTrackingData;
  success?: boolean;
  translationID?: string;
}

interface MessagesProps {
  messages: ExtendedMessage[];
  isAwaitingUserConfirmation: boolean;
  onPlanConfirm?: (messageId: string) => void;
  onPlanReject?: (messageId: string, feedback: string) => void;
  onAPIValuesSubmit?: (messageId: string, values: Record<string, string>) => void;
}

export const Messages: React.FC<MessagesProps> = React.memo(
  ({ messages, isAwaitingUserConfirmation, onPlanConfirm, onPlanReject, onAPIValuesSubmit }) => {
    
    return (
      <>
        {messages.map((message, index) => {
          const shouldShowConfirmationButtons =
            messages.length - 1 === index &&
            message.sender === "assistant" &&
            isAwaitingUserConfirmation;

          // Handle Plan Messages FIRST (check for planData)
          if (message.planData) {
            return (
              <div key={message.eventID?.toString() || `plan-${index}`}>
                <PlanMessage
                  phases={message.planData.phases}
                  initialPlanStatus={message.planStatus}
                  initialPlanFeedback={message.planFeedback}
                  onConfirm={() => onPlanConfirm?.(message.eventID?.toString() || index.toString())}
                  onReject={(feedbackText) => onPlanReject?.(message.eventID?.toString() || index.toString(), feedbackText)}
                  messageId={message.eventID?.toString() || index.toString()}
                />
                {shouldShowConfirmationButtons && <ConfirmationButtons />}
              </div>
            );
          }

          // Handle API Values Messages SECOND (check for apiValuesData)
          if (message.apiValuesData) {
            return (
              <div key={message.eventID?.toString() || `api-values-${index}`}>
                <APIValuesMessage
                  instructions={message.apiValuesData.instructions}
                  requiredValues={message.apiValuesData.requiredValues}
                  initialStatus={message.apiValuesStatus}
                  initialValues={message.apiValues}
                  onSubmit={(values) => onAPIValuesSubmit?.(message.eventID?.toString() || index.toString(), values)}
                  messageId={message.eventID?.toString() || index.toString()}
                />
                {shouldShowConfirmationButtons && <ConfirmationButtons />}
              </div>
            );
          }

          // Handle Task Tracking Observations THIRD
          // Check using a separate field or the raw observation type
          if ((message as any).observation === "task_tracking" && message.extras) {
            const { command } = message.extras;
            const title = command === "plan" 
              ? "📋 Task Plan" 
              : "📋 Task List";
            
            return (
              <div key={message.eventID?.toString() || `task-tracking-${index}`}>
                <GenericEventMessage
                  title={title}
                  details={<TaskTrackingObservationContent event={message as any} />}
                  success={true}
                  initiallyExpanded={command === "plan"} // Auto-expand when creating/updating plan
                />
                {shouldShowConfirmationButtons && <ConfirmationButtons />}
              </div>
            );
          }

          // Handle Error/Action Messages FOURTH
          if (message.type === "error" || message.type === "action") {
            return (
              <div key={message.eventID?.toString() || `action-${index}`}>
                <ExpandableMessage
                  type={message.type}
                  id={message.translationID}
                  message={message.content}
                  success={message.success}
                  observation={message.observation}
                  action={message.action}
                />
                {shouldShowConfirmationButtons && <ConfirmationButtons />}
              </div>
            );
          }

          // Handle Regular Chat Messages LAST (default case)
          return (
            <ChatMessage
              key={message.timestamp || `chat-${index}`}
              type={message.sender}
              message={message.content}
            >
              {message.imageUrls && message.imageUrls.length > 0 && (
                <ImageCarousel size="small" images={message.imageUrls} />
              )}
              {shouldShowConfirmationButtons && <ConfirmationButtons />}
            </ChatMessage>
          );
        })}
      </>
    );
  }
);

Messages.displayName = "Messages";

export const shouldDisableChatInput = (messages: ExtendedMessage[]): boolean => {
  // ONLY block for pending plans, NOT for API values
  return messages.some(msg => 
    msg.planData && isPlanUiPending(msg.planStatus)
  );
};
'''
## frontend\src\components\features\chat\chat-interface.tsx:-
'''
// frontend/src/components/features/chat/chat-interface.tsx

import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import {
  addUserMessage,
  updatePlanStatus,
  updateAPIValuesStatus,
} from "#/state/chat-slice";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages, shouldDisableChatInput } from "./messages";
import { ActionSuggestions } from "./action-suggestions";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { Controls } from "../controls/controls";

function getEntryPoint(
  hasRepository: boolean | null,
  hasImportedProjectZip: boolean | null,
): string {
  if (hasRepository) return "github";
  if (hasImportedProjectZip) return "zip";
  return "direct";
}

const ScrollToBottomButtonV0 = ({ onClick }: { onClick: () => void }) => (
  <button
    className="animate-bounce shadow-lg bg-background hover:bg-muted flex size-7 items-center justify-center rounded-full text-muted-foreground drop-shadow-md"
    type="button"
    onClick={onClick}
  >
    <svg
      width="15"
      height="15"
      viewBox="0 0 15 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="size-5"
    >
      <path
        d="M3.13523 6.15803C3.3241 5.95657 3.64052 5.94637 3.84197 6.13523L7.5 9.56464L11.158 6.13523C11.3595 5.94637 11.6759 5.95657 11.8648 6.15803C12.0536 6.35949 12.0434 6.67591 11.842 6.86477L7.84197 10.6148C7.64964 10.7951 7.35036 10.7951 7.15803 10.6148L3.15803 6.86477C2.95657 6.67591 2.94637 6.35949 3.13523 6.15803Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  </button>
);

export function ChatInterface() {
  const { send, isLoadingMessages } = useWsClient();
  const dispatch = useDispatch();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { scrollDomToBottom, onChatBodyScroll, hitBottom } =
    useScrollToBottom(scrollRef);

  const { messages } = useSelector((state: RootState) => state.chat);
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const [feedbackPolarity, setFeedbackPolarity] = React.useState<
    "positive" | "negative"
  >("positive");
  const [feedbackModalIsOpen, setFeedbackModalIsOpen] = React.useState(false);
  const [messageToSend, setMessageToSend] = React.useState<string | null>(null);
  
  const { selectedRepository, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();

  // Add plan handling functions
  const handlePlanConfirm = (messageId: string) => {
    dispatch(updatePlanStatus({ messageId, status: 'confirmed' }));
    send({
      type: "plan_response",
      messageId,
      response: "confirmed"
    });
  };

  const handlePlanReject = (messageId: string, feedback: string) => {
    dispatch(updatePlanStatus({ messageId, status: 'rejected', feedback }));
    send({
      type: "plan_response",
      messageId,
      response: "rejected",
      feedback
    });
  };

  // Add API values handling function
  const handleAPIValuesSubmit = (messageId: string, values: Record<string, string>) => {
    dispatch(updateAPIValuesStatus({ messageId, status: 'submitted', values }));
    send({
      type: "api_values_response",
      messageId,
      values
    });
  };

  // Check if input should be disabled due to pending plan ONLY
  const hasPendingPlan = shouldDisableChatInput(messages);

  // Original disabled conditions + plan pending check (API values no longer block)
  const isInputDisabled =
    curAgentState === AgentState.LOADING ||
    curAgentState === AgentState.AWAITING_USER_CONFIRMATION ||
    hasPendingPlan; // Only plans block input now

  const handleSendMessage = async (content: string, files: File[]) => {
    if (messages.length === 0) {
      posthog.capture("initial_query_submitted", {
        entry_point: getEntryPoint(
          selectedRepository !== null,
          importedProjectZip !== null,
        ),
        query_character_length: content.length,
        uploaded_zip_size: importedProjectZip?.length,
      });
    } else {
      posthog.capture("user_message_sent", {
        session_message_count: messages.length,
        current_message_length: content.length,
      });
    }
    const promises = files.map((file) => convertImageToBase64(file));
    const imageUrls = await Promise.all(promises);

    const timestamp = new Date().toISOString();
    const pending = true;
    dispatch(addUserMessage({ content, imageUrls, timestamp, pending }));
    send(createChatMessage(content, imageUrls, timestamp));
    setMessageToSend(null);
  };

  const handleStop = () => {
    posthog.capture("stop_button_clicked");
    send(generateAgentStateChangeEvent(AgentState.STOPPED));
  };

  const onClickShareFeedbackActionButton = async (
    polarity: "positive" | "negative",
  ) => {
    setFeedbackModalIsOpen(true);
    setFeedbackPolarity(polarity);
  };

  const onClickExportTrajectoryButton = () => {
    if (!params.conversationId) {
      displayErrorToast("ConversationId unknown, cannot download trajectory");
      return;
    }

    getTrajectory(params.conversationId, {
      onSuccess: async (data) => {
        await downloadTrajectory(
          params.conversationId ?? "unknown",
          data.trajectory,
        );
      },
      onError: (error) => {
        displayErrorToast(error.message);
      },
    });
  };

  const isWaitingForUserInput =
    curAgentState === AgentState.AWAITING_USER_INPUT ||
    curAgentState === AgentState.FINISHED;

  return (
    <div className="h-full flex flex-col bg-background rounded-xl border border-border overflow-hidden">
      {/* Use the redesigned Controls component as the header */}
      <Controls />

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        onScroll={(e) => onChatBodyScroll(e.currentTarget)}
        className="custom-scrollbar flex flex-col grow overflow-y-auto overflow-x-hidden px-2 pt-4 gap-2 fast-smooth-scroll"
      >
        {isLoadingMessages && (
          <div className="flex justify-center">
            <LoadingSpinner size="small" />
          </div>
        )}

        {!isLoadingMessages && (
          <Messages
            messages={messages}
            isAwaitingUserConfirmation={
              curAgentState === AgentState.AWAITING_USER_CONFIRMATION
            }
            onPlanConfirm={handlePlanConfirm}
            onPlanReject={handlePlanReject}
            onAPIValuesSubmit={handleAPIValuesSubmit}
          />
        )}

        {isWaitingForUserInput && (
          <ActionSuggestions
            onSuggestionsClick={(value) => handleSendMessage(value, [])}
          />
        )}
      </div>

      {/* Input Area */}
      <div className="flex flex-col gap-1 px-2 pb-1">
        <div className="flex justify-between relative h-7 items-center">
          <TrajectoryActions
            onPositiveFeedback={() =>
              onClickShareFeedbackActionButton("positive")
            }
            onNegativeFeedback={() =>
              onClickShareFeedbackActionButton("negative")
            }
            onExportTrajectory={() => onClickExportTrajectoryButton()}
          />
          <div className="absolute left-1/2 transform -translate-x-1/2">
            {curAgentState === AgentState.RUNNING && <TypingIndicator />}
          </div>
        </div>
        <div className="relative">
          {!hitBottom && (
            <div className="absolute inset-x-0 -top-10 z-10 flex justify-center">
              <ScrollToBottomButtonV0 onClick={scrollDomToBottom} />
            </div>
          )}
          <InteractiveChatBox
            onSubmit={handleSendMessage}
            onStop={handleStop}
            isDisabled={isInputDisabled}
            mode={curAgentState === AgentState.RUNNING ? "stop" : "submit"}
            value={messageToSend ?? undefined}
            onChange={setMessageToSend}
            placeholder={hasPendingPlan ? "Please approve or reject the plan above to continue..." : undefined}
          />
        </div>
        <p className="text-center text-xs text-muted-foreground py-1">
          Kooder may make mistakes. Please use with discretion.
        </p>
      </div>

      <FeedbackModal
        isOpen={feedbackModalIsOpen}
        onClose={() => setFeedbackModalIsOpen(false)}
        polarity={feedbackPolarity}
      />
    </div>
  );
}
'''
## frontend\src\context\ws-client-provider.tsx:-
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

    // Log the event being sent for debugging
    if (event.type === "api_values_response") {
      console.info("WS: Sending API values response:", event);
    } else if (event.type === "plan_response") {
      console.info("WS: Sending plan response:", event);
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
## frontend\src\services\actions.ts:-
'''
// frontend/src/services/actions.ts:
import {
  addAssistantMessage,
  addAssistantAction,
  addUserMessage,
  addErrorMessage,
  addPlanMessage,
  updatePlanStatus,
  addAPIValuesMessage,      // NEW: Add this import
  updateAPIValuesStatus,    // NEW: Add this import
} from "#/state/chat-slice";
import { trackError } from "#/utils/error-handler";
import { appendSecurityAnalyzerInput } from "#/state/security-analyzer-slice";
import { setCode, setActiveFilepath } from "#/state/code-slice";
import { appendJupyterInput } from "#/state/jupyter-slice";
import { setCurStatusMessage } from "#/state/status-slice";
import {
  setMetrics,
  updateAgentMetrics,
  setActiveAgent,
} from "#/state/metrics-slice";
import { appStarted, appStopped } from "#/state/preview-slice";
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

// NEW: Define type for API Values Status
type APIValuesStatusType = 'pending' | 'submitted';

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
  // Handler for PlanResponseAction
  [ActionType.PLAN_RESPONSE]: (message: ActionMessage) => {
    const { message_id, response_type, feedback } = message.args;

    // Validate and cast response_type to PlanStatusType
    let status: PlanStatusType;
    if (response_type === 'confirmed') {
      status = 'confirmed';
    } else if (response_type === 'rejected') {
      status = 'rejected';
    } else {
      console.warn(`Received PlanResponseAction with unexpected response_type: ${response_type}`);
      return;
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
  // NEW: Handler for API Values Request
  [ActionType.API_VALUES_REQUEST]: (message: ActionMessage) => {
    if (message.args?.instructions && message.args?.required_values && Array.isArray(message.args.required_values)) {
      store.dispatch(addAPIValuesMessage({
        instructions: message.args.instructions,
        requiredValues: message.args.required_values,
        timestamp: message.timestamp,
        eventID: message.id,
        apiValuesStatus: message.args.apiValuesStatus as APIValuesStatusType | undefined,
        apiValues: (message.args.apiValues && typeof message.args.apiValues === 'object') 
          ? message.args.apiValues as Record<string, string> 
          : undefined,
      }));
    } else {
      console.warn('API Values Request data not in expected format:', message);
      // Create fallback
      store.dispatch(addAPIValuesMessage({
        instructions: typeof message.args?.instructions === 'string' ? message.args.instructions : "API configuration required",
        requiredValues: Array.isArray(message.args?.required_values) ? message.args.required_values : [],
        timestamp: message.timestamp,
        eventID: message.id,
        apiValuesStatus: message.args?.apiValuesStatus as APIValuesStatusType | undefined,
        apiValues: undefined,
      }));
    }
  },

  // NEW: Handler for API Values Response
  [ActionType.API_VALUES_RESPONSE]: (message: ActionMessage) => {
    const { message_id, values } = message.args;

    if (typeof message_id === 'string' && values && typeof values === 'object' && !Array.isArray(values)) {
      store.dispatch(updateAPIValuesStatus({
        messageId: message_id,
        status: 'submitted',
        values: values as Record<string, string>,
      }));
    } else {
      console.warn('APIValuesResponseAction received without valid data:', message.args);
    }
  },
  // Handler for AppIsRunning action with auto-navigation
  [ActionType.APP_IS_RUNNING]: (message: ActionMessage) => {
    const { app_is_running, port } = message.args;
    
    if (typeof app_is_running !== 'boolean') {
      console.warn('AppIsRunning action received with invalid app_is_running value:', app_is_running);
      return;
    }

    if (app_is_running) {
      // App started
      if (typeof port === 'number' && port > 0) {
        // Dispatch with autoNavigate flag set to true for new apps
        store.dispatch(appStarted({ port, autoNavigate: true }));
        store.dispatch(addAssistantMessage(`Application started on port ${port}. Switching to preview tab to show the running application.`));
      } else {
        console.warn('AppIsRunning action for app start received without valid port:', port);
      }
    } else {
      // App stopped
      if (typeof port === 'number' && port > 0) {
        store.dispatch(appStopped({ port }));
        store.dispatch(addAssistantMessage(`Application on port ${port} has been stopped.`));
      } else {
        // If no port specified for stop, we could clear all apps, but that might be too aggressive
        console.warn('AppIsRunning action for app stop received without valid port:', port);
      }
    }
  },
};

// In handleActionMessage function, replace the metrics handling section with:

export function handleActionMessage(message: ActionMessage) {
  if (message.args?.hidden) {
    return;
  }

  // Enhanced metrics handling with agent tracking
  if (message.llm_metrics) {
    const llmMetrics = message.llm_metrics;
    
    // Extract agent name from multiple possible sources
    // FIX: Properly check for agent_name and don't default to KooderAgent too early
    let agentName = llmMetrics.agent_name;  // First try metrics
    
    if (!agentName) {
      agentName = (message as any).agent_name;  // Then try message level
    }
    
    if (!agentName && message.source === 'agent') {
      // Only default to KooderAgent if we really have no agent info
      // Check the action type to infer the agent
      if (message.action === 'delegate' || message.action === 'agent_delegate') {
        // This might be from a delegate agent, don't default yet
        agentName = undefined;
      } else {
        // Default to KooderAgent for regular agent actions without agent_name
        agentName = 'KooderAgent';
      }
    }
    
    const modelName = llmMetrics.model_name || 'unknown';
    
    // Debug logging to trace the issue
    console.log("🔍Debug agent_metrics: Processing metrics", {
      agent_name_from_metrics: llmMetrics.agent_name,
      agent_name_from_message: (message as any).agent_name,
      final_agent_name: agentName,
      cost: llmMetrics.accumulated_cost,
      action: message.action,
    });
    
    // Prepare metrics payload
    const metricsPayload = {
      cost: llmMetrics.accumulated_cost ?? null,
      usage: llmMetrics.accumulated_token_usage ?? null,
      agent_name: agentName,
      model_name: modelName,
    };
    
    // Dispatch to Redux store
    store.dispatch(setMetrics(metricsPayload));
    
    // If we have detailed agent info, also update agent-specific metrics
    if (agentName && llmMetrics.accumulated_cost !== null) {
      store.dispatch(updateAgentMetrics({
        agent_name: agentName,
        model_name: modelName,
        cost: llmMetrics.accumulated_cost,
        usage: llmMetrics.accumulated_token_usage || {
          prompt_tokens: 0,
          completion_tokens: 0,
          cache_read_tokens: 0,
          cache_write_tokens: 0,
        },
      }));
      
      console.log(`🔍Debug agent_metrics: Updated metrics for agent ${agentName} with cost ${llmMetrics.accumulated_cost}`);
    }
  }
  
  // Also check for metrics in tool_call_metadata (backwards compatibility)
  if (message.tool_call_metadata?.model_response?.usage) {
    const usage = message.tool_call_metadata.model_response.usage;
    // Try to extract agent name from the action or metadata
    let agentName = (message as any).agent_name;
    
    // tool_call_metadata doesn't have llm_metrics, check message level
    if (!agentName) {
      agentName = 'KooderAgent';  // Final fallback
    }
    
    store.dispatch(setMetrics({
      cost: null,  // Cost might not be available here
      usage: {
        prompt_tokens: usage.prompt_tokens || 0,
        completion_tokens: usage.completion_tokens || 0,
        cache_read_tokens: 0,
        cache_write_tokens: 0,
      },
      agent_name: agentName,
      model_name: 'unknown',
    }));
  }

  // Track which agent is currently active
  if (message.source === "agent") {
    // Try to get agent name from metrics or message
    let agentName = message.llm_metrics?.agent_name || 
                    (message as any).agent_name;
    
    if (!agentName) {
      // Infer from action type
      if (message.action?.includes('Delegate')) {
        agentName = 'ExecutorAgent';
      } else {
        agentName = 'KooderAgent';
      }
    }
    
    store.dispatch(setActiveAgent(agentName));
    
    if (message.args && message.args.thought) {
      store.dispatch(addAssistantMessage(message.args.thought));
    }
    // @ts-expect-error TODO: fix type conversion if needed for addAssistantAction
    store.dispatch(addAssistantAction(message));
  }

  // Rest of the existing action handling...
  if (message.action === ActionType.RUN) {
    store.dispatch(appendInput(message.args.command));
  }

  if ("args" in message && "security_risk" in message.args) {
    store.dispatch(appendSecurityAnalyzerInput(message));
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
  } else if ('api_values_response' in message && message.api_values_response) { // NEW: Handle direct backend updates on API values status
    const apiValuesResponse = message as any;
    if (apiValuesResponse.messageId && apiValuesResponse.status) {
      store.dispatch(updateAPIValuesStatus({
        messageId: apiValuesResponse.messageId,
        status: apiValuesResponse.status as APIValuesStatusType,
        values: (apiValuesResponse.values && typeof apiValuesResponse.values === 'object' && !Array.isArray(apiValuesResponse.values))
          ? apiValuesResponse.values as Record<string, string>
          : undefined,
      }));
    }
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
## frontend\src\types\action-type.tsx:-
'''
enum ActionType {
  // Initializes the agent. Only sent by client.
  INIT = "initialize",

  // Represents a message from the user or agent.
  MESSAGE = "message",

  // Reads the contents of a file.
  READ = "read",

  // Writes the contents to a file.
  WRITE = "write",

  // Runs a command.
  RUN = "run",

  // Runs a IPython command.
  RUN_IPYTHON = "run_ipython",

  // Opens a web page.
  BROWSE = "browse",

  // Interact with the browser instance.
  BROWSE_INTERACTIVE = "browse_interactive",

  // Delegate a (sub)task to another agent.
  DELEGATE = "delegate",

  // Logs a thought.
  THINK = "think",

  // If you're absolutely certain that you've completed your task and have tested your work,
  // use the finish action to stop working.
  FINISH = "finish",

  // Reject a request from user or another agent.
  REJECT = "reject",

  // Changes the state of the agent, e.g. to paused or running
  CHANGE_AGENT_STATE = "change_agent_state",

  // Interact with the MCP server.
  MCP = "call_tool_mcp",

  // Views or updates the task list for task management.
  TASK_TRACKING = "task_tracking",

  // NEW: Plan proposal
  PLAN = "plan",

  // NEW: Plan response
  PLAN_RESPONSE = "plan_response",

  // NEW: API Values request
  API_VALUES_REQUEST = "api_values_request",

  // NEW: API Values response
  API_VALUES_RESPONSE = "api_values_response",

  APP_IS_RUNNING = "app_is_running",

}

export default ActionType;
'''
## frontend\src\types\message.tsx:-
'''
// frontend/src/types/message.tsx
// Update the ActionMessage interface to include agent tracking fields

export interface ActionMessage {
  id: number;

  // Either 'agent' or 'user'
  source: "agent" | "user";

  // The action to be taken
  action: string;

  // The arguments for the action
  args: Record<string, string>;

  // A friendly message that can be put in the chat log
  message: string;

  // The timestamp of the message
  timestamp: string;
  
  // Agent identification (optional)
  agent_name?: string;

  // Enhanced LLM metrics information
  llm_metrics?: {
    accumulated_cost: number;
    accumulated_token_usage: {
      prompt_tokens: number;
      completion_tokens: number;
      cache_read_tokens: number;
      cache_write_tokens: number;
    };
    // Extended fields for multi-agent support
    agent_name?: string;
    model_name?: string;
  };

  // Tool call metadata
  tool_call_metadata?: {
    model_response?: {
      usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
      };
    };
  };
}

export interface ObservationMessage {
  // The type of observation
  observation: string;

  id: number;
  cause: number;

  // The observed data
  content: string;

  extras: {
    metadata: Record<string, unknown>;
    error_id: string;
    [key: string]: string | Record<string, unknown>;
  };

  // A friendly message that can be put in the chat log
  message: string;

  // The timestamp of the message
  timestamp: string;
  
  // Agent identification (optional)
  agent_name?: string;
}

export interface StatusMessage {
  status_update: true;
  type: string;
  id?: string;
  message: string;
}
'''
## frontend\src\components\features\chat\event-content-helpers\get-action-content.ts:-
'''
import { TaskTrackingAction } from "#/types/core/actions";

export const getTaskTrackingActionContent = (event: TaskTrackingAction): string => {
  let content = `**Command:** \`${event.args.command}\``;
  
  if (
    event.args.command === "plan" &&
    event.args.task_list &&
    event.args.task_list.length > 0
  ) {
    content += `\n\n**Task List (${event.args.task_list.length} ${event.args.task_list.length === 1 ? "item" : "items"}):**\n`;
    
    event.args.task_list.forEach((task, index) => {
      const statusIcon = {
        todo: "⏳",
        in_progress: "🔄",
        done: "✅",
      }[task.status] || "❓";
      
      content += `\n${index + 1}. ${statusIcon} **[${task.status.toUpperCase().replace("_", " ")}]** ${task.title}`;
      content += `\n   *ID: ${task.id}*`;
      if (task.notes) {
        content += `\n   *Notes: ${task.notes}*`;
      }
    });
  } else if (event.args.command === "plan") {
    content += "\n\n**Task List:** Empty";
  }
  
  return content;
};
'''
## frontend\src\components\features\chat\event-content-helpers\get-observation-content.ts:-
'''
import { TaskTrackingObservation } from "#/types/core/observations";

export const getTaskTrackingObservationContent = (
  event: TaskTrackingObservation,
): string => {
  const { command, task_list: taskList } = event.extras;
  let content = `**Command:** \`${command}\``;
  
  if (command === "plan" && taskList.length > 0) {
    content += `\n\n**Task List (${taskList.length} ${taskList.length === 1 ? "item" : "items"}):**\n`;
    
    taskList.forEach((task, index) => {
      const statusIcon = {
        todo: "⏳",
        in_progress: "🔄",
        done: "✅",
      }[task.status] || "❓";
      
      content += `\n${index + 1}. ${statusIcon} **[${task.status.toUpperCase().replace("_", " ")}]** ${task.title}`;
      content += `\n   *ID: ${task.id}*`;
      if (task.notes) {
        content += `\n   *Notes: ${task.notes}*`;
      }
    });
  } else if (command === "plan") {
    content += "\n\n**Task List:** Empty";
  }
  
  if (event.content && event.content.trim()) {
    content += `\n\n**Result:** ${event.content.trim()}`;
  }
  
  return content;
};
'''

## frontend\src\services\observations.ts:-
'''
import { setCurrentAgentState } from "#/state/agent-slice";
import { setUrl, setScreenshotSrc } from "#/state/browser-slice";
import store from "#/store";
import { ObservationMessage } from "#/types/message";
import { AgentState } from "#/types/agent-state";
import { appendOutput } from "#/state/command-slice";
import { appendJupyterOutput } from "#/state/jupyter-slice";
import ObservationType from "#/types/observation-type";
import {
  addAssistantMessage,
  addAssistantObservation,
} from "#/state/chat-slice";

export function handleObservationMessage(message: ObservationMessage) {
  switch (message.observation) {
    case ObservationType.RUN: {
      if (message.extras.hidden) break;
      let { content } = message;

      if (content.length > 5000) {
        const head = content.slice(0, 5000);
        content = `${head}\r\n\n... (truncated ${message.content.length - 5000} characters) ...`;
      }

      store.dispatch(appendOutput(content));
      break;
    }
    case ObservationType.RUN_IPYTHON:
      // FIXME: render this as markdown
      store.dispatch(appendJupyterOutput(message.content));
      break;
    case ObservationType.BROWSE:
    case ObservationType.BROWSE_INTERACTIVE:
      if (message.extras?.screenshot) {
        store.dispatch(setScreenshotSrc(message.extras?.screenshot));
      }
      if (message.extras?.url) {
        store.dispatch(setUrl(message.extras.url));
      }
      break;
    case ObservationType.AGENT_STATE_CHANGED:
      store.dispatch(setCurrentAgentState(message.extras.agent_state));
      break;
    case ObservationType.DELEGATE:
      // TODO: better UI for delegation result (#2309)
      if (message.content) {
        store.dispatch(addAssistantMessage(message.content));
      }
      break;
    case ObservationType.READ:
    case ObservationType.EDIT:
    case ObservationType.THINK:
    case ObservationType.NULL:
    case ObservationType.MCP:
    case ObservationType.TASK_TRACKING:
      break; // We don't display the default message for these observations
    default:
      store.dispatch(addAssistantMessage(message.message));
      break;
  }
  if (!message.extras?.hidden) {
    // Convert the message to the appropriate observation type
    const { observation } = message;
    const baseObservation = {
      ...message,
      source: "agent" as const,
    };

    switch (observation) {
      case "agent_state_changed":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "agent_state_changed" as const,
            extras: {
              agent_state: (message.extras.agent_state as AgentState) || "idle",
            },
          }),
        );
        break;
      case "run":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "run" as const,
            extras: {
              command: String(message.extras.command || ""),
              metadata: message.extras.metadata,
              hidden: Boolean(message.extras.hidden),
            },
          }),
        );
        break;
      case "read":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation,
            extras: {
              path: String(message.extras.path || ""),
              impl_source: String(message.extras.impl_source || ""),
            },
          }),
        );
        break;
      case "edit":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation,
            extras: {
              path: String(message.extras.path || ""),
              diff: String(message.extras.diff || ""),
              impl_source: String(message.extras.impl_source || ""),
            },
          }),
        );
        break;
      case "run_ipython":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "run_ipython" as const,
            extras: {
              code: String(message.extras.code || ""),
            },
          }),
        );
        break;
      case "delegate":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "delegate" as const,
            extras: {
              outputs:
                typeof message.extras.outputs === "object"
                  ? (message.extras.outputs as Record<string, unknown>)
                  : {},
            },
          }),
        );
        break;
      case "browse":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "browse" as const,
            extras: {
              url: String(message.extras.url || ""),
              screenshot: String(message.extras.screenshot || ""),
              error: Boolean(message.extras.error),
              open_page_urls: Array.isArray(message.extras.open_page_urls)
                ? message.extras.open_page_urls
                : [],
              active_page_index: Number(message.extras.active_page_index || 0),
              dom_object:
                typeof message.extras.dom_object === "object"
                  ? (message.extras.dom_object as Record<string, unknown>)
                  : {},
              axtree_object:
                typeof message.extras.axtree_object === "object"
                  ? (message.extras.axtree_object as Record<string, unknown>)
                  : {},
              extra_element_properties:
                typeof message.extras.extra_element_properties === "object"
                  ? (message.extras.extra_element_properties as Record<
                      string,
                      unknown
                    >)
                  : {},
              last_browser_action: String(
                message.extras.last_browser_action || "",
              ),
              last_browser_action_error:
                message.extras.last_browser_action_error,
              focused_element_bid: String(
                message.extras.focused_element_bid || "",
              ),
            },
          }),
        );
        break;
      case "browse_interactive":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "browse_interactive" as const,
            extras: {
              url: String(message.extras.url || ""),
              screenshot: String(message.extras.screenshot || ""),
              error: Boolean(message.extras.error),
              open_page_urls: Array.isArray(message.extras.open_page_urls)
                ? message.extras.open_page_urls
                : [],
              active_page_index: Number(message.extras.active_page_index || 0),
              dom_object:
                typeof message.extras.dom_object === "object"
                  ? (message.extras.dom_object as Record<string, unknown>)
                  : {},
              axtree_object:
                typeof message.extras.axtree_object === "object"
                  ? (message.extras.axtree_object as Record<string, unknown>)
                  : {},
              extra_element_properties:
                typeof message.extras.extra_element_properties === "object"
                  ? (message.extras.extra_element_properties as Record<
                      string,
                      unknown
                    >)
                  : {},
              last_browser_action: String(
                message.extras.last_browser_action || "",
              ),
              last_browser_action_error:
                message.extras.last_browser_action_error,
              focused_element_bid: String(
                message.extras.focused_element_bid || "",
              ),
            },
          }),
        );
        break;
      case "error":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "error" as const,
            source: "user" as const,
            extras: {
              error_id: message.extras.error_id,
            },
          }),
        );
        break;
      case "mcp":
        store.dispatch(
          addAssistantObservation({
            ...baseObservation,
            observation: "mcp" as const,
          }),
        );
        break;
      default:
        // For any unhandled observation types, just ignore them
        break;
    }
  }
}

'''
## frontend\src\types\core\observations.ts:-
'''
import { AgentState } from "../agent-state";
import { OpenHandsObservationEvent } from "./base";

export interface AgentStateChangeObservation
  extends OpenHandsObservationEvent<"agent_state_changed"> {
  source: "agent";
  extras: {
    agent_state: AgentState;
  };
}

export interface CommandObservation extends OpenHandsObservationEvent<"run"> {
  source: "agent";
  extras: {
    command: string;
    hidden?: boolean;
    metadata: Record<string, unknown>;
  };
}

export interface IPythonObservation
  extends OpenHandsObservationEvent<"run_ipython"> {
  source: "agent";
  extras: {
    code: string;
  };
}

export interface DelegateObservation
  extends OpenHandsObservationEvent<"delegate"> {
  source: "agent";
  extras: {
    outputs: Record<string, unknown>;
  };
}

export interface BrowseObservation extends OpenHandsObservationEvent<"browse"> {
  source: "agent";
  extras: {
    url: string;
    screenshot: string;
    error: boolean;
    open_page_urls: string[];
    active_page_index: number;
    dom_object: Record<string, unknown>;
    axtree_object: Record<string, unknown>;
    extra_element_properties: Record<string, unknown>;
    last_browser_action: string;
    last_browser_action_error: unknown;
    focused_element_bid: string;
  };
}

export interface BrowseInteractiveObservation
  extends OpenHandsObservationEvent<"browse_interactive"> {
  source: "agent";
  extras: {
    url: string;
    screenshot: string;
    error: boolean;
    open_page_urls: string[];
    active_page_index: number;
    dom_object: Record<string, unknown>;
    axtree_object: Record<string, unknown>;
    extra_element_properties: Record<string, unknown>;
    last_browser_action: string;
    last_browser_action_error: unknown;
    focused_element_bid: string;
  };
}

export interface WriteObservation extends OpenHandsObservationEvent<"write"> {
  source: "agent";
  extras: {
    path: string;
    content: string;
  };
}

export interface ReadObservation extends OpenHandsObservationEvent<"read"> {
  source: "agent";
  extras: {
    path: string;
    impl_source: string;
  };
}

export interface EditObservation extends OpenHandsObservationEvent<"edit"> {
  source: "agent";
  extras: {
    path: string;
    diff: string;
    impl_source: string;
  };
}

export interface ErrorObservation extends OpenHandsObservationEvent<"error"> {
  source: "user";
  extras: {
    error_id?: string;
  };
}

export interface AgentThinkObservation
  extends OpenHandsObservationEvent<"think"> {
  source: "agent";
  extras: {
    thought: string;
  };
}

export interface TaskTrackingObservation
  extends OpenHandsObservationEvent<"task_tracking"> {
  source: "agent";
  extras: {
    command: string;
    task_list: Array<{
      id: string;
      title: string;
      status: "todo" | "in_progress" | "done";
      notes?: string;
    }>;
  };
}

export interface MCPObservation extends OpenHandsObservationEvent<"mcp"> {
  source: "agent";
  extras: {
    // Add any specific fields for MCP observations
  };
}


export type OpenHandsObservation =
  | AgentStateChangeObservation
  | AgentThinkObservation
  | CommandObservation
  | IPythonObservation
  | DelegateObservation
  | BrowseObservation
  | BrowseInteractiveObservation
  | WriteObservation
  | ReadObservation
  | EditObservation
  | ErrorObservation
  | TaskTrackingObservation
  | MCPObservation;

'''
## frontend\src\state\chat-slice.ts:-
'''
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Message } from "#/message";

import { ActionSecurityRisk } from "#/state/security-analyzer-slice";
import {
  OpenHandsObservation,
  CommandObservation,
  IPythonObservation,
} from "#/types/core/observations";
import { OpenHandsAction } from "#/types/core/actions";
import { OpenHandsEventType } from "#/types/core/base";

type SliceState = { messages: Message[] };

const MAX_CONTENT_LENGTH = 1000;

const HANDLED_ACTIONS: OpenHandsEventType[] = [
  "run",
  "run_ipython",
  "write",
  "read",
  "browse",
  "browse_interactive",
  "edit",
  "call_tool_mcp",
  "mcp",
];

function getRiskText(risk: ActionSecurityRisk) {
  switch (risk) {
    case ActionSecurityRisk.LOW:
      return "Low Risk";
    case ActionSecurityRisk.MEDIUM:
      return "Medium Risk";
    case ActionSecurityRisk.HIGH:
      return "High Risk";
    case ActionSecurityRisk.UNKNOWN:
    default:
      return "Unknown Risk";
  }
}

// Ensure Message type can hold planStatus, planFeedback, and API values properties
interface ChatMessage extends Message {
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  planData?: { phases: Array<{ phase_title: string; phase_details: string }> };
  // NEW: Add API values properties
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  apiValuesData?: { instructions: string; requiredValues: string[] };
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
}

const initialState: SliceState = {
  messages: [],
};

const trimText = (text: string, maxLength: number): string => {
  if (text.length > maxLength) {
    return `${text.substring(0, maxLength)}...`;
  }
  return text;
};

export const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addUserMessage(
      state,
      action: PayloadAction<{
        content: string;
        imageUrls: string[];
        timestamp: string;
        pending?: boolean;
      }>,
    ) {
      const message: ChatMessage = {
        type: "thought",
        sender: "user",
        content: action.payload.content,
        imageUrls: action.payload.imageUrls,
        timestamp: action.payload.timestamp || new Date().toISOString(),
        pending: !!action.payload.pending,
      };
      // Remove any pending messages
      let i = state.messages.length;
      while (i) {
        i -= 1;
        const m = state.messages[i] as ChatMessage;
        if (m.pending) {
          state.messages.splice(i, 1);
        }
      }

      state.messages.push(message);
    },

    addAssistantMessage(state: SliceState, action: PayloadAction<string>) {
      const message: ChatMessage = {
        type: "thought",
        sender: "assistant",
        content: action.payload,
        imageUrls: [],
        timestamp: new Date().toISOString(),
        pending: false,
      };
      state.messages.push(message);
    },

    addAssistantAction(
      state: SliceState,
      action: PayloadAction<OpenHandsAction>,
    ) {
      const actionID = action.payload.action;
      if (!HANDLED_ACTIONS.includes(actionID)) {
        return;
      }
      const translationID = `ACTION_MESSAGE$${actionID.toUpperCase()}`;
      let text = "";

      if (actionID === "run") {
        const trimmedCommand = trimText(action.payload.args.command, 80);
        text = `\`${trimmedCommand}\``;
      } else if (actionID === "run_ipython") {
        text = `\`\`\`\n${trimText(action.payload.args.code, MAX_CONTENT_LENGTH)}\n\`\`\``;
      } else if (actionID === "write") {
        let { content } = action.payload.args;
        content = trimText(content, MAX_CONTENT_LENGTH);
        // FIX: Wrap file content in code block
        text = `${action.payload.args.path}\n\`\`\`\n${content}\n\`\`\``;
      } else if (actionID === "read") {
        text = action.payload.args.path;
      } else if (actionID === "edit") {
        text = action.payload.args.path;
      } else if (actionID === "browse") {
        text = `Browsing ${action.payload.args.url}`;
      } else if (actionID === "browse_interactive") {
        text = `**Action:**\n\n\`\`\`python\n${action.payload.args.browser_actions}\n\`\`\``;
      } else if (actionID === "call_tool_mcp") {
        // Format MCP action with name and arguments
        const name = action.payload.args.name || "";
        const args = action.payload.args.arguments || {};
        text = `**MCP Tool Call:** ${name}\n\n`;
        // Include thought if available
        if (action.payload.args.thought) {
          text += `\n\n**Thought:**\n${action.payload.args.thought}`;
        }
        text += `\n\n**Arguments:**\n\`\`\`json\n${JSON.stringify(args, null, 2)}\n\`\`\``;
      }
      if (actionID === "run" || actionID === "run_ipython") {
        if (
          action.payload.args.confirmation_state === "awaiting_confirmation"
        ) {
          text += `\n\n${getRiskText(action.payload.args.security_risk as unknown as ActionSecurityRisk)}`;
        }
      } else if (actionID === "think") {
        text = action.payload.args.thought;
      }
      
      const message: ChatMessage = {
        type: "action",
        sender: "assistant",
        translationID,
        eventID: action.payload.id,
        content: text,
        imageUrls: [],
        timestamp: new Date().toISOString(),
        action: action,
      };
      state.messages.push(message);
    },

    addAssistantObservation(
      state: SliceState,
      observation: PayloadAction<OpenHandsObservation>,
    ) {
      const observationID = observation.payload.observation;
      if (!HANDLED_ACTIONS.includes(observationID)) {
        return;
      }
      const translationID = `OBSERVATION_MESSAGE$${observationID.toUpperCase()}`;
      const causeID = observation.payload.cause;
      const causeMessage = state.messages.find(
        (message) => message.eventID === causeID,
      ) as ChatMessage | undefined;
      if (!causeMessage) {
        return;
      }
      causeMessage.translationID = translationID;
      causeMessage.observation = observation;
      
      // Set success property based on observation type
      if (observationID === "run") {
        const commandObs = observation.payload as CommandObservation;
        causeMessage.success = commandObs.extras.metadata.exit_code === 0;
        // FIX: Wrap output in code block to preserve line breaks
        let { content } = observation.payload;
        content = trimText(content, MAX_CONTENT_LENGTH);
        causeMessage.content = `\`\`\`\n${content.trim() || "[Command finished execution with no output]"}\n\`\`\``;
      } else if (observationID === "run_ipython") {
        const ipythonObs = observation.payload as IPythonObservation;
        causeMessage.success = !ipythonObs.content
          .toLowerCase()
          .includes("error:");
        // FIX: Wrap output in code block to preserve line breaks
        let { content } = observation.payload;
        content = trimText(content, MAX_CONTENT_LENGTH);
        causeMessage.content = `\`\`\`\n${content.trim() || "[Command finished execution with no output]"}\n\`\`\``;
      } else if (observationID === "read" || observationID === "edit") {
        if (observation.payload.extras.impl_source === "oh_aci") {
          causeMessage.success =
            observation.payload.content.length > 0 &&
            !observation.payload.content.startsWith("ERROR:\n");
        } else {
          causeMessage.success =
            observation.payload.content.length > 0 &&
            !observation.payload.content.toLowerCase().includes("error:");
        }
        
        if (observationID === "read") {
          // FIX: Wrap file content in code block to preserve formatting
          causeMessage.content = `\`\`\`\n${trimText(observation.payload.content, MAX_CONTENT_LENGTH)}\n\`\`\``;
        } else if (observationID === "edit") {
          if (causeMessage.success) {
            if (observation.payload.extras.diff) {
              // FIX: Use diff code block for diffs
              causeMessage.content = `\`\`\`diff\n${trimText(observation.payload.extras.diff, MAX_CONTENT_LENGTH)}\n\`\`\``;
            } else {
              causeMessage.content = "[Edit completed successfully]";
            }
          } else {
            causeMessage.content = observation.payload.content;
          }
        }
      } else if (observationID === "write") {
        causeMessage.success = observation.payload.content === "";
        causeMessage.content = causeMessage.success 
          ? "[File written successfully]"
          : observation.payload.content;
      } else if (observationID === "browse") {
        let content = `**URL:** ${observation.payload.extras.url}\n`;
        if (observation.payload.extras.error) {
          content += `\n\n**Error:**\n${observation.payload.extras.error}\n`;
        }
        // FIX: Wrap browser output in code block
        content += `\n\n**Output:**\n\`\`\`\n${observation.payload.content}\n\`\`\``;
        causeMessage.content = trimText(content, MAX_CONTENT_LENGTH);
      } else if (observationID === "browse_interactive") {
        // Handle browse_interactive observations
        let content = "";
        if (observation.payload.extras.error) {
          content = `**Error:**\n${observation.payload.extras.error}`;
        } else {
          content = `\`\`\`\n${observation.payload.content}\n\`\`\``;
        }
        causeMessage.content = trimText(content, MAX_CONTENT_LENGTH);
      } else if (observationID === "mcp") {
        // For MCP observations, we want to show the content as formatted output
        // similar to how run/run_ipython actions are handled
        let { content } = observation.payload;
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...`;
        }
        content = `${causeMessage.content}\n\n**Output:**\n\`\`\`\n${content.trim() || "[MCP Tool finished execution with no output]"}\n\`\`\``;
        causeMessage.content = content; // Observation content includes the action
        // Set success based on whether there's an error message
        causeMessage.success = !observation.payload.content
          .toLowerCase()
          .includes("error:");
      }
    },

    addErrorMessage(
      state: SliceState,
      action: PayloadAction<{ id?: string; message: string }>,
    ) {
      const { id, message } = action.payload;
      state.messages.push({
        translationID: id,
        content: message,
        type: "error",
        sender: "assistant",
        timestamp: new Date().toISOString(),
      } as ChatMessage);
    },

    clearMessages(state: SliceState) {
      state.messages = [];
    },
    
    addPlanMessage: (state, action: PayloadAction<{
      phases: Array<{ phase_title: string; phase_details: string }>;
      timestamp: string;
      eventID?: number;
      planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
      planFeedback?: string;
    }>) => {
      const { phases, timestamp, eventID, planStatus, planFeedback } = action.payload;
      const message: ChatMessage = {
        sender: "assistant",
        content: `Plan proposed with ${phases.length} phases`,
        timestamp,
        type: "plan",
        planData: { phases },
        planStatus: planStatus || "pending",
        planFeedback: planFeedback || undefined,
        eventID,
      };
      state.messages.push(message);
    },

    updatePlanStatus: (state, action: PayloadAction<{
      messageId: string;
      status: 'pending' | 'confirmed' | 'rejected' | 'feedback';
      feedback?: string;
    }>) => {
      const { messageId, status, feedback } = action.payload;
      const messageIndex = state.messages.findIndex(
        (msg: ChatMessage) => msg.eventID?.toString() === messageId
      );
      
      if (messageIndex !== -1) {
        (state.messages[messageIndex] as ChatMessage).planStatus = status;
        if (feedback !== undefined) {
          (state.messages[messageIndex] as ChatMessage).planFeedback = feedback;
        }
      }
    },

    addAPIValuesMessage: (state, action: PayloadAction<{
      instructions: string;
      requiredValues: string[];
      timestamp: string;
      eventID?: number | string;
      apiValuesStatus?: 'pending' | 'submitted';
      apiValues?: Record<string, string>;
    }>) => {
      const { instructions, requiredValues, timestamp, eventID, apiValuesStatus, apiValues } = action.payload;
      
      let numericEventID: number | undefined;
      if (typeof eventID === 'string') {
        const parsed = parseInt(eventID, 10);
        numericEventID = isNaN(parsed) ? undefined : parsed;
      } else {
        numericEventID = eventID;
      }
      
      const message: ChatMessage = {
        sender: "assistant",
        content: `API configuration required: ${requiredValues.length} values needed`,
        timestamp,
        type: "thought",
        apiValuesData: { instructions, requiredValues },
        apiValuesStatus: apiValuesStatus || "pending",
        apiValues: apiValues || {},
        eventID: numericEventID,
      };
      state.messages.push(message);
    },

    updateAPIValuesStatus: (state, action: PayloadAction<{
      messageId: string;
      status: 'pending' | 'submitted';
      values?: Record<string, string>;
    }>) => {
      const { messageId, status, values } = action.payload;
      const messageIndex = state.messages.findIndex(
        (msg: ChatMessage) => msg.eventID?.toString() === messageId
      );
      
      if (messageIndex !== -1) {
        (state.messages[messageIndex] as ChatMessage).apiValuesStatus = status;
        if (values !== undefined) {
          (state.messages[messageIndex] as ChatMessage).apiValues = values;
        }
      }
    },
  },
});

export const {
  addUserMessage,
  addAssistantMessage,
  addAssistantAction,
  addAssistantObservation,
  addErrorMessage,
  clearMessages,
  addPlanMessage,
  updatePlanStatus,
  addAPIValuesMessage,
  updateAPIValuesStatus,
} = chatSlice.actions;
export default chatSlice.reducer;
'''
## frontend\src\types\observation-type.tsx:-
'''
enum ObservationType {
  // The contents of a file
  READ = "read",

  // The diff of a file edit
  EDIT = "edit",

  // The HTML contents of a URL
  BROWSE = "browse",

  // Interactive browsing
  BROWSE_INTERACTIVE = "browse_interactive",

  // The output of a command
  RUN = "run",

  // The output of an IPython command
  RUN_IPYTHON = "run_ipython",

  // A message from the user
  CHAT = "chat",

  // Agent state has changed
  AGENT_STATE_CHANGED = "agent_state_changed",

  // Delegate result
  DELEGATE = "delegate",

  // A response to the agent's thought (usually a static message)
  THINK = "think",

  // A no-op observation
  NULL = "null",

  // Result of a task tracking operation
  TASK_TRACKING = "task_tracking",

  // A MCP tool call observation
  MCP = "mcp",
}

export default ObservationType;

'''