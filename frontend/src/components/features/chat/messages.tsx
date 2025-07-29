// Update frontend/src/components/features/chat/messages.tsx - fix the message detection order:

import React from "react";
import type { Message } from "#/message";
import { ChatMessage } from "#/components/features/chat/chat-message";
import { ConfirmationButtons } from "#/components/shared/buttons/confirmation-buttons";
import { ImageCarousel } from "../images/image-carousel";
import { ExpandableMessage } from "./expandable-message";
import { PlanMessage, isPlanMessagePending as isPlanUiPending } from "./plan-message";
import { APIValuesMessage, isAPIValuesMessagePending } from "./api-values-message"; // NEW: Import API values component

interface PlanData {
  phases: Array<{
    phase_title: string;
    phase_details: string;
  }>;
}

// NEW: Add API values data interface
interface APIValuesData {
  instructions: string;
  requiredValues: string[];
}

interface ExtendedMessage extends Message {
  planData?: PlanData;
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  // NEW: Add API values properties
  apiValuesData?: APIValuesData;
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
}

interface MessagesProps {
  messages: ExtendedMessage[];
  isAwaitingUserConfirmation: boolean;
  onPlanConfirm?: (messageId: string) => void;
  onPlanReject?: (messageId: string, feedback: string) => void;
  // NEW: Add API values handlers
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

          // Handle Error/Action Messages THIRD
          if (message.type === "error" || message.type === "action") {
            return (
              <div key={message.eventID?.toString() || `action-${index}`}>
                <ExpandableMessage
                  type={message.type}
                  id={message.translationID}
                  message={message.content}
                  success={message.success}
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