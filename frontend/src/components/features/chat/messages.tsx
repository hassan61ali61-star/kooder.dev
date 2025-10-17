import React from "react";
import { VariableSizeList as List } from "react-window";
import type { Message } from "#/message";
import { ChatMessage } from "#/components/features/chat/chat-message";
import { ConfirmationButtons } from "#/components/shared/buttons/confirmation-buttons";
import { ImageCarousel } from "../images/image-carousel";
import { ExpandableMessage } from "./expandable-message";
import {
  PlanMessage,
  isPlanMessagePending as isPlanUiPending,
} from "./plan-message";
import { APIValuesMessage } from "./api-values-message";
import { GenericEventMessage } from "./generic-event-message";
import { TaskTrackingObservationContent } from "./task-tracking-observation-content";
import { FileList } from "../files/file-list";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { useConversation } from "#/context/conversation-context";
import { I18nKey } from "#/i18n/declaration";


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
  planStatus?: "pending" | "confirmed" | "rejected" | "feedback";
  planFeedback?: string;
  apiValuesData?: APIValuesData;
  apiValuesStatus?: "pending" | "submitted";
  apiValues?: Record<string, string>;
  file_urls?: string[];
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
    const { conversationId } = useConversation();
    const { data: conversation } = useUserConversation(conversationId || null);

    // Check if conversation metadata has trigger=resolver
    const isResolverTrigger = conversation?.trigger === "resolver";
    
    return (
      <>
        {messages.map((message, index) => {
          const shouldShowConfirmationButtons =
            messages.length - 1 === index &&
            message.sender === "assistant" &&
            isAwaitingUserConfirmation;

          const isFirstUserMessageWithResolverTrigger =
            index === 0 && message.sender === "user" && isResolverTrigger;

          // Special case: First user message with resolver trigger
          if (isFirstUserMessageWithResolverTrigger) {
            return (
              <div key={message.eventID?.toString() || `resolver-${index}`}>
                <ExpandableMessage
                  type="action"
                  message={message.content}
                  id={I18nKey.CHAT$RESOLVER_INSTRUCTIONS}
                />
                {message.imageUrls && message.imageUrls.length > 0 && (
                  <ImageCarousel size="small" images={message.imageUrls} />
                )}
                {message.file_urls && message.file_urls.length > 0 && (
                  <FileList files={message.file_urls} />
                )}
              </div>
            );
          }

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
          // Check if this message has a task_tracking observation attached
          if (message.observation?.payload?.observation === "task_tracking" && message.observation?.payload?.extras) {
            const observationPayload = message.observation.payload;
            const { command } = observationPayload.extras;
            const title = command === "plan" 
              ? "📋 Task Plan" 
              : "📋 Task List";
            
            return (
              <div key={message.eventID?.toString() || `task-tracking-${index}`}>
                <GenericEventMessage
                  title={title}
                  details={<TaskTrackingObservationContent event={observationPayload} />}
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
              {message.file_urls && message.file_urls.length > 0 && (
                <FileList files={message.file_urls} />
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
  // Safety measure: After 60 seconds, allow user to send messages even with pending plan
  // This prevents indefinite blocking if plan status persistence fails
  
  const TIMEOUT_MS = 60 * 1000; // 60 seconds
  const now = Date.now();
  
  return messages.some(msg => {
    if (!msg.planData || !isPlanUiPending(msg.planStatus)) {
      return false;
    }
    
    // Parse the timestamp and check if 60 seconds have passed
    try {
      const messageTime = new Date(msg.timestamp).getTime();
      const elapsedTime = now - messageTime;
      
      if (elapsedTime > TIMEOUT_MS) {
        console.warn(`⏰ Plan message timeout: ${Math.round(elapsedTime / 1000)}s elapsed. Allowing user input despite pending status.`);
        return false; // Don't block after timeout
      }
      
      return true; // Block within timeout period
    } catch (error) {
      console.error('Failed to parse message timestamp:', error);
      return true; // Block on error (safer default)
    }
  });
};