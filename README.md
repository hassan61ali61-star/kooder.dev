The first three pictures show you my app, and the last two pictures for my app before I adjust it(Fourth and fifith pictures).

First I want you to look at my pictures on by one the first three and define the problem in the formating as you notice them not like the fourth and fifth pictures, I think I missed somthing or I didn't tell the model that redesigned the interafce to handled this. And then start to see what needed to be adjusted.

I'll give you some files from the original/old design to see why it look organized and my format not, Don't chage the color or anything only the formating problem.

# My Current/Adjusted files:-
## frontend\src\components\features\chat\expandable-message.tsx:-
'''
import { useState, useEffect } from "react";
import { useTranslation, Trans } from "react-i18next";
import { PayloadAction } from "@reduxjs/toolkit";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";
import { MonoComponent } from "./mono-component";
import { PathComponent } from "./path-component";
import { OpenHandsObservation } from "#/types/core/observations";
import { OpenHandsAction } from "#/types/core/actions";

interface ExpandableMessageProps {
  id?: string;
  message: string;
  type: string;
  success?: boolean;
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
}

export function ExpandableMessage({
  id,
  message,
  type,
  success,
  observation,
  action,
}: ExpandableMessageProps) {
  const { data: config } = useConfig();
  const { t, i18n } = useTranslation();
  const [showDetails, setShowDetails] = useState(true);
  const [headline, setHeadline] = useState("");
  const [details, setDetails] = useState(message);

  useEffect(() => {
    if (id && i18n.exists(id)) {
      setHeadline(t(id));
      setDetails(message);
      setShowDetails(false);
    }
  }, [id, message, i18n.language]);

  const statusIconClasses = "h-4 w-4 ml-2 inline";
  const isError = type === "error";
  const isAction = type === "action";

  // Special handling for out of credits message
  if (
    config?.FEATURE_FLAGS.ENABLE_BILLING &&
    config?.APP_MODE === "saas" &&
    id === "STATUS$ERROR_LLM_OUT_OF_CREDITS"
  ) {
    return (
      <div
        data-testid="out-of-credits"
        className="max-w-2xl bg-card border border-destructive rounded-md overflow-hidden my-2"
      >
        <div className="flex items-center justify-between px-3 py-2 bg-destructive/10 border-b border-destructive/20">
          <div className="flex items-center gap-2">
            <XCircle className={cn("h-3 w-3 flex-shrink-0", "fill-destructive")} />
            <h3 className="text-xs font-medium text-destructive">
              {t("STATUS$ERROR_LLM_OUT_OF_CREDITS")}
            </h3>
          </div>
        </div>
        <div className="p-3">
          <Link
            className="w-full h-7 rounded flex items-center justify-center gap-2 bg-primary text-primary-foreground text-xs font-medium"
            to="/settings/billing"
          >
            {t("BILLING$CLICK_TO_TOP_UP")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-10 max-w-lg bg-card border border-border rounded-md overflow-hidden my-2">
      <div className={cn(
        "flex items-center justify-between px-2 py-1.5 border-b border-border",
        isError ? "bg-destructive/10" : "bg-muted/30"
      )}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {headline && (
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className={cn(
                "p-0.5 hover:bg-muted rounded transition-colors flex-shrink-0",
                isError && "hover:bg-destructive/20"
              )}
            >
              {showDetails ? (
                <ArrowUp
                  className={cn(
                    "h-3 w-3",
                    isError ? "fill-destructive" : "fill-muted-foreground"
                  )}
                />
              ) : (
                <ArrowDown
                  className={cn(
                    "h-3 w-3",
                    isError ? "fill-destructive" : "fill-muted-foreground"
                  )}
                />
              )}
            </button>
          )}
          <h3 className={cn(
            "text-xs font-medium truncate",
            isError ? "text-destructive" : "text-card-foreground"
          )}>
            {headline ? (
              id && i18n.exists(id) ? (
                <Trans
                  i18nKey={id}
                  values={{
                    observation: observation,
                    action: action,
                  }}
                  components={{
                    bold: <strong />,
                    path: <PathComponent />,
                    cmd: <MonoComponent />,
                  }}
                />
              ) : (
                headline
              )
            ) : (
              details.split('\n')[0].substring(0, 40) + (details.length > 40 ? '...' : '')
            )}
          </h3>
        </div>
        
        <div className="flex items-center gap-1 flex-shrink-0">
          {isAction && (
            <span className={cn(
              "px-1.5 py-0.5 text-[10px] rounded font-medium",
              isError ? "bg-destructive/20 text-destructive" : "bg-accent text-accent-foreground"
            )}>
              Action
            </span>
          )}
          {isAction && success !== undefined && (
            <>
              {success ? (
                <CheckCircle
                  data-testid="status-icon"
                  className={cn("h-3 w-3 flex-shrink-0", "fill-green-500")}
                />
              ) : (
                <XCircle
                  data-testid="status-icon"
                  className={cn("h-3 w-3 flex-shrink-0", "fill-destructive")}
                />
              )}
            </>
          )}
        </div>
      </div>

      {(!headline || showDetails) && (
        <div className="px-2 py-2">
          <div className="text-xs text-muted-foreground overflow-auto">
            <Markdown
              components={{
                code: ({ children, className, ...props }) => {
                  const match = /language-(\w+)/.exec(className || "");
                  if (!match) {
                    const isMultiline = String(children).includes("\n");
                    if (isMultiline) {
                      return (
                        <div className="bg-background-subtle border border-border rounded p-2 my-1 font-mono text-[11px] text-foreground overflow-x-auto">
                          <code>{String(children).replace(/\n$/, "")}</code>
                        </div>
                      );
                    }
                    return (
                      <code className="bg-secondary text-secondary-foreground px-1 py-0.5 rounded text-[11px] font-mono">
                        {children}
                      </code>
                    );
                  }
                  return (
                    <div className="bg-background-subtle border border-border rounded p-2 my-1 font-mono text-[11px] text-foreground overflow-x-auto">
                      <code>{String(children).replace(/\n$/, "")}</code>
                    </div>
                  );
                },
                ul,
                ol,
              }}
              remarkPlugins={[remarkGfm]}
            >
              {details}
            </Markdown>
          </div>
        </div>
      )}
    </div>
  );
}
'''
## frontend\src\components\features\chat\path-component.tsx:-
'''
import { ReactNode } from "react";
import EventLogger from "#/utils/event-logger";

/**
 * Decodes HTML entities in a string
 * @param text The text to decode
 * @returns The decoded text
 */
const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

/**
 * Extracts the filename from a path
 * @param path The full path
 * @returns The filename (last part of the path)
 */
const extractFilename = (path: string): string => {
  if (!path) return "";
  // Handle both Unix and Windows paths
  const parts = path.split(/[/\\]/);
  return parts[parts.length - 1];
};

/**
 * Component that displays only the filename in the text but shows the full path on hover
 * Similar to MonoComponent but with path-specific functionality
 */
function PathComponent(props: { children?: ReactNode }) {
  const { children } = props;

  const processPath = (path: string) => {
    try {
      // First decode any HTML entities in the path
      const decodedPath = decodeHtmlEntities(path);
      // Extract the filename from the decoded path
      const filename = extractFilename(decodedPath);
      return (
        <span className="font-mono" title={decodedPath}>
          {filename}
        </span>
      );
    } catch (e) {
      // Just log the error without any message to avoid localization issues
      EventLogger.error(String(e));
      return <span className="font-mono">{path}</span>;
    }
  };

  if (Array.isArray(children)) {
    const processedChildren = children.map((child) =>
      typeof child === "string" ? processPath(child) : child,
    );

    return <strong className="font-mono">{processedChildren}</strong>;
  }

  if (typeof children === "string") {
    return <strong>{processPath(children)}</strong>;
  }

  return <strong className="font-mono">{children}</strong>;
}

export { PathComponent };
'''
## frontend\src\components\features\chat\mono-component.tsx:-
'''
import { ReactNode } from "react";
import EventLogger from "#/utils/event-logger";

const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

function MonoComponent(props: { children?: ReactNode }) {
  const { children } = props;

  const decodeString = (str: string): string => {
    try {
      return decodeHtmlEntities(str);
    } catch (e) {
      EventLogger.error(String(e));
      return str;
    }
  };

  if (Array.isArray(children)) {
    const processedChildren = children.map((child) =>
      typeof child === "string" ? decodeString(child) : child,
    );

    return <strong className="font-mono">{processedChildren}</strong>;
  }

  if (typeof children === "string") {
    return <strong className="font-mono">{decodeString(children)}</strong>;
  }

  return <strong className="font-mono">{children}</strong>;
}

export { MonoComponent };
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
import { APIValuesMessage, isAPIValuesMessagePending } from "./api-values-message";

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

interface ExtendedMessage extends Message {
  planData?: PlanData;
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  apiValuesData?: APIValuesData;
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  observation?: any;
  action?: any;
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

          // Handle Error/Action Messages THIRD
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
## frontend\src\message.d.ts:-
'''
export type Message = {
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  imageUrls?: string[];
  type?: "thought" | "error" | "action" | "plan";
  success?: boolean;
  pending?: boolean;
  translationID?: string;
  eventID?: number;
  
  // Plan-specific fields
  planData?: {
    phases: Array<{
      phase_title: string;
      phase_details: string;
    }>;
  };
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  
  // API Values fields
  apiValuesData?: {
    instructions: string;
    requiredValues: string[];
  };
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  
  // Action/Observation payloads for translation
  observation?: any;
  action?: any;
};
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
        text = `${action.payload.args.path}\n${content}`;
      } else if (actionID === "read") {
        text = action.payload.args.path;
      } else if (actionID === "edit") {
        text = action.payload.args.path;
      } else if (actionID === "browse") {
        text = `Browsing ${action.payload.args.url}`;
      } else if (actionID === "browse_interactive") {
        text = `**Action:**\n\n\`\`\`python\n${action.payload.args.browser_actions}\n\`\`\``;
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
      } else if (observationID === "run_ipython") {
        const ipythonObs = observation.payload as IPythonObservation;
        causeMessage.success = !ipythonObs.content
          .toLowerCase()
          .includes("error:");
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
      } else if (observationID === "write") {
        causeMessage.success = observation.payload.content === "";
      }

      if (observationID === "run" || observationID === "run_ipython") {
        let { content } = observation.payload;
        content = trimText(content, MAX_CONTENT_LENGTH);
        causeMessage.content = content.trim() || "[Command finished execution with no output]";
      } else if (observationID === "read") {
        causeMessage.content = trimText(observation.payload.content, MAX_CONTENT_LENGTH);
      } else if (observationID === "edit") {
        if (causeMessage.success) {
          causeMessage.content = observation.payload.extras.diff 
            ? trimText(observation.payload.extras.diff, MAX_CONTENT_LENGTH)
            : "[Edit completed successfully]";
        } else {
          causeMessage.content = observation.payload.content;
        }
      } else if (observationID === "write") {
        causeMessage.content = causeMessage.success 
          ? "[File written successfully]"
          : observation.payload.content;
      } else if (observationID === "browse") {
        let content = `**URL:** ${observation.payload.extras.url}\n`;
        if (observation.payload.extras.error) {
          content += `\n\n**Error:**\n${observation.payload.extras.error}\n`;
        }
        content += `\n\n**Output:**\n${observation.payload.content}`;
        causeMessage.content = trimText(content, MAX_CONTENT_LENGTH);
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
## frontend\src\components\features\chat\chat-message.tsx:-
'''
import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { cn } from "#/utils/utils";
import { ul, ol } from "../markdown/list";
import { anchor } from "../markdown/anchor";

interface ChatMessageProps {
  type: "user" | "assistant";
  message: string;
}

const AssistantAvatar = () => (
  <div className="flex-shrink-0 size-8 rounded-lg bg-black flex items-center justify-center font-mono text-lg text-white font-bold">
    K
  </div>
);

const CopyIcon = () => (
  <svg
    className="copy-icon overflow-visible"
    fill="currentColor"
    height="16"
    viewBox="0 0 16 16"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <style>
      {`
          .copy-icon * {
            transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95), d 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
          }
          button:hover .copy-icon .left, button:focus-visible .copy-icon .left {
            d: path("M 2.75 0.5 C 1.7835 0.5 1 1.2835 1 2.25 V 9.75 C 1 10.7165 1.7835 11.5 2.75 11.5 H 3.75 H 6.5 V 10 H 3.75 H 2.75 C 2.6119 10 2.5 9.8881 2.5 9.75 V 2.25 C 2.5 2.1119 2.6119 2 2.75 2 H 8.25 C 8.3881 2 8.5 2.1119 8.5 2.25 V 5 H 10 V 2.25 C 10 1.2835 9.2165 0.5 8.25 0.5 H 2.75 Z");
            transform: translate(-1px, -1px);
          }
          button:hover .copy-icon .right, button:focus-visible .copy-icon .right {
            transform: translate(1px, 1px);
          }
        `}
    </style>
    <path
      className="left"
      clipRule="evenodd"
      d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z"
      fill="currentColor"
      fillRule="evenodd"
    />
    <path
      className="right"
      clipRule="evenodd"
      d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    fill="currentColor"
    height="16"
    viewBox="0 0 16 16"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M13.78,4.22a.75.75,0,0,1,0,1.06l-7.5,7.5a.75.75,0,0,1-1.06,0l-3.5-3.5a.75.75,0,0,1,1.06-1.06L5.5,10.94l7-7a.75.75,0,0,1,1.06,0Z" />
  </svg>
);

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isCopy, setIsCopy] = React.useState(false);

  const handleCopyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopy(true);
  };

  React.useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isCopy) {
      timeout = setTimeout(() => {
        setIsCopy(false);
      }, 2000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isCopy]);

  return (
    <div
      className={cn(
        "group flex w-full items-start",
        type === "user" ? "justify-end" : "justify-start gap-2",
      )}
    >
      {type === "assistant" && <AssistantAvatar />}
      <div
        className={cn(
          "flex flex-col gap-1.5 max-w-[85%]",
          type === "user" ? "items-end" : "items-start",
        )}
      >
        <article
          data-testid={`${type}-message`}
          className={cn(
            "relative flex flex-col",
            type === "user"
              ? "rounded-xl gap-2 p-4 bg-secondary"
              : "pt-1",
          )}
        >
          {type === "assistant" ? (
            <div
              className={cn(
                "text-sm overflow-auto break-words prose prose-sm dark:prose-invert leading-normal prose-p:my-0 prose-headings:my-2 prose-ul:my-0 prose-ol:my-0 prose-pre:my-0",
                "[--tw-prose-body:hsl(var(--foreground))] [--tw-prose-invert-body:hsl(var(--foreground))]",
              )}
            >
              <Markdown
                components={{
                  code,
                  ul,
                  ol,
                  a: anchor,
                }}
                remarkPlugins={[remarkGfm]}
              >
                {message}
              </Markdown>
            </div>
          ) : (
            <div className="text-sm overflow-auto break-words">{message}</div>
          )}
          {children}
        </article>

        <button
          onClick={handleCopyToClipboard}
          className={cn(
            "w-6 h-6 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground hover:bg-background-subtle",
            isCopy && "!opacity-100",
          )}
          aria-label="Copy message"
        >
          {isCopy ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
    </div>
  );
}
'''

## My Old/Original files:-
## frontend/src/components/features/chat/expandable-message.tsx:-
'''
import { PayloadAction } from "@reduxjs/toolkit";
import { useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import Markdown from "react-markdown";
import { Link } from "react-router";
import remarkGfm from "remark-gfm";
import { useConfig } from "#/hooks/query/use-config";
import { I18nKey } from "#/i18n/declaration";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { OpenHandsAction } from "#/types/core/actions";
import { OpenHandsObservation } from "#/types/core/observations";
import { cn } from "#/utils/utils";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import { MonoComponent } from "./mono-component";
import { PathComponent } from "./path-component";

const trimText = (text: string, maxLength: number): string => {
  if (!text) return "";
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

interface ExpandableMessageProps {
  id?: string;
  message: string;
  type: string;
  success?: boolean;
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
}

export function ExpandableMessage({
  id,
  message,
  type,
  success,
  observation,
  action,
}: ExpandableMessageProps) {
  const { data: config } = useConfig();
  const { t, i18n } = useTranslation();
  const [showDetails, setShowDetails] = useState(true);
  const [details, setDetails] = useState(message);
  const [translationId, setTranslationId] = useState<string | undefined>(id);
  const [translationParams, setTranslationParams] = useState<
    Record<string, unknown>
  >({
    observation,
    action,
  });

  useEffect(() => {
    if (id && i18n.exists(id)) {
      let processedObservation = observation;
      let processedAction = action;

      if (action && action.payload.action === "run") {
        const trimmedCommand = trimText(action.payload.args.command, 80);
        processedAction = {
          ...action,
          payload: {
            ...action.payload,
            args: {
              ...action.payload.args,
              command: trimmedCommand,
            },
          },
        };
      }

      if (observation && observation.payload.observation === "run") {
        const trimmedCommand = trimText(observation.payload.extras.command, 80);
        processedObservation = {
          ...observation,
          payload: {
            ...observation.payload,
            extras: {
              ...observation.payload.extras,
              command: trimmedCommand,
            },
          },
        };
      }

      setTranslationId(id);
      setTranslationParams({
        observation: processedObservation,
        action: processedAction,
      });
      setDetails(message);
      setShowDetails(false);
    }
  }, [id, message, observation, action, i18n.language]);

  const statusIconClasses = "h-4 w-4 ml-2 inline";

  if (
    config?.FEATURE_FLAGS.ENABLE_BILLING &&
    config?.APP_MODE === "saas" &&
    id === I18nKey.STATUS$ERROR_LLM_OUT_OF_CREDITS
  ) {
    return (
      <div
        data-testid="out-of-credits"
        className="flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2 border-danger"
      >
        <div className="text-sm w-full">
          <div className="font-bold text-danger">
            {t(I18nKey.STATUS$ERROR_LLM_OUT_OF_CREDITS)}
          </div>
          <Link
            className="mt-2 mb-2 w-full h-10 rounded flex items-center justify-center gap-2 bg-primary text-[#0D0F11]"
            to="/settings/billing"
          >
            {t(I18nKey.BILLING$CLICK_TO_TOP_UP)}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2",
        type === "error" ? "border-danger" : "border-neutral-300",
      )}
    >
      <div className="text-sm w-full">
        <div className="flex flex-row justify-between items-center w-full">
          <span
            className={cn(
              "font-bold",
              type === "error" ? "text-danger" : "text-neutral-300",
            )}
          >
            {translationId && i18n.exists(translationId) ? (
              <Trans
                i18nKey={translationId}
                values={translationParams}
                components={{
                  bold: <strong />,
                  path: <PathComponent />,
                  cmd: <MonoComponent />,
                }}
              />
            ) : (
              message
            )}
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="cursor-pointer text-left"
            >
              {showDetails ? (
                <ArrowUp
                  className={cn(
                    "h-4 w-4 ml-2 inline",
                    type === "error" ? "fill-danger" : "fill-neutral-300",
                  )}
                />
              ) : (
                <ArrowDown
                  className={cn(
                    "h-4 w-4 ml-2 inline",
                    type === "error" ? "fill-danger" : "fill-neutral-300",
                  )}
                />
              )}
            </button>
          </span>
          {type === "action" && success !== undefined && (
            <span className="flex-shrink-0">
              {success ? (
                <CheckCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-success")}
                />
              ) : (
                <XCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-danger")}
                />
              )}
            </span>
          )}
        </div>
        {showDetails && (
          <div className="text-sm overflow-auto">
            <Markdown
              components={{
                code,
                ul,
                ol,
              }}
              remarkPlugins={[remarkGfm]}
            >
              {details}
            </Markdown>
          </div>
        )}
      </div>
    </div>
  );
}

'''
## frontend/src/components/features/chat/path-component.tsx:-
'''
import { ReactNode } from "react";
import EventLogger from "#/utils/event-logger";

/**
 * Decodes HTML entities in a string
 * @param text The text to decode
 * @returns The decoded text
 */
const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

/**
 * Extracts the filename from a path
 * @param path The full path
 * @returns The filename (last part of the path)
 */
const extractFilename = (path: string): string => {
  if (!path) return "";
  // Handle both Unix and Windows paths
  const parts = path.split(/[/\\]/);
  return parts[parts.length - 1];
};

/**
 * Component that displays only the filename in the text but shows the full path on hover
 * Similar to MonoComponent but with path-specific functionality
 */
function PathComponent(props: { children?: ReactNode }) {
  const { children } = props;

  const processPath = (path: string) => {
    try {
      // First decode any HTML entities in the path
      const decodedPath = decodeHtmlEntities(path);
      // Extract the filename from the decoded path
      const filename = extractFilename(decodedPath);
      return (
        <span className="font-mono" title={decodedPath}>
          {filename}
        </span>
      );
    } catch (e) {
      // Just log the error without any message to avoid localization issues
      EventLogger.error(String(e));
      return <span className="font-mono">{path}</span>;
    }
  };

  if (Array.isArray(children)) {
    const processedChildren = children.map((child) =>
      typeof child === "string" ? processPath(child) : child,
    );

    return <strong className="font-mono">{processedChildren}</strong>;
  }

  if (typeof children === "string") {
    return <strong>{processPath(children)}</strong>;
  }

  return <strong className="font-mono">{children}</strong>;
}

export { PathComponent };

'''
## frontend/src/components/features/chat/mono-component.tsx:-
'''
import { ReactNode } from "react";
import EventLogger from "#/utils/event-logger";

const decodeHtmlEntities = (text: string): string => {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
};

function MonoComponent(props: { children?: ReactNode }) {
  const { children } = props;

  const decodeString = (str: string): string => {
    try {
      return decodeHtmlEntities(str);
    } catch (e) {
      EventLogger.error(String(e));
      return str;
    }
  };

  if (Array.isArray(children)) {
    const processedChildren = children.map((child) =>
      typeof child === "string" ? decodeString(child) : child,
    );

    return <strong className="font-mono">{processedChildren}</strong>;
  }

  if (typeof children === "string") {
    return <strong className="font-mono">{decodeString(children)}</strong>;
  }

  return <strong className="font-mono">{children}</strong>;
}

export { MonoComponent };

'''
## frontend/src/components/features/chat/messages.tsx:-
'''
import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { cn } from "#/utils/utils";
import { ul, ol } from "../markdown/list";
import { CopyToClipboardButton } from "#/components/shared/buttons/copy-to-clipboard-button";
import { anchor } from "../markdown/anchor";

interface ChatMessageProps {
  type: "user" | "assistant";
  message: string;
}

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isHovering, setIsHovering] = React.useState(false);
  const [isCopy, setIsCopy] = React.useState(false);

  const handleCopyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopy(true);
  };

  React.useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isCopy) {
      timeout = setTimeout(() => {
        setIsCopy(false);
      }, 2000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isCopy]);

  return (
    <article
      data-testid={`${type}-message`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "rounded-xl relative",
        "flex flex-col gap-2",
        type === "user" && " max-w-[305px] p-4 bg-tertiary self-end",
        type === "assistant" && "mt-6 max-w-full bg-tranparent",
      )}
    >
      <CopyToClipboardButton
        isHidden={!isHovering}
        isDisabled={isCopy}
        onClick={handleCopyToClipboard}
        mode={isCopy ? "copied" : "copy"}
      />
      <div className="text-sm overflow-auto break-words">
        <Markdown
          components={{
            code,
            ul,
            ol,
            a: anchor,
          }}
          remarkPlugins={[remarkGfm]}
        >
          {message}
        </Markdown>
      </div>
      {children}
    </article>
  );
}

'''
## frontend\src\state\chat-slice.ts:-
'''
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Message } from "#/message";

import { ActionSecurityRisk } from "#/state/security-analyzer-slice";
import { OpenHandsAction } from "#/types/core/actions";
import { OpenHandsEventType } from "#/types/core/base";
import {
  CommandObservation,
  IPythonObservation,
  OpenHandsObservation,
  RecallObservation,
} from "#/types/core/observations";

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
  "recall",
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

const initialState: SliceState = {
  messages: [],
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
      const message: Message = {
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
        const m = state.messages[i] as Message;
        if (m.pending) {
          state.messages.splice(i, 1);
        }
      }
      state.messages.push(message);
    },

    addAssistantMessage(state: SliceState, action: PayloadAction<string>) {
      const message: Message = {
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
        text = `Command:\n\`${action.payload.args.command}\``;
      } else if (actionID === "run_ipython") {
        text = `\`\`\`\n${action.payload.args.code}\n\`\`\``;
      } else if (actionID === "write") {
        let { content } = action.payload.args;
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...`;
        }
        text = `${action.payload.args.path}\n${content}`;
      } else if (actionID === "browse") {
        text = `Browsing ${action.payload.args.url}`;
      } else if (actionID === "browse_interactive") {
        // Include the browser_actions in the content
        text = `**Action:**\n\n\`\`\`python\n${action.payload.args.browser_actions}\n\`\`\``;
      } else if (actionID === "recall") {
        // skip recall actions
        return;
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
      const message: Message = {
        type: "action",
        sender: "assistant",
        translationID,
        eventID: action.payload.id,
        content: text,
        imageUrls: [],
        timestamp: new Date().toISOString(),
        action,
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

      // Special handling for RecallObservation - create a new message instead of updating an existing one
      if (observationID === "recall") {
        const recallObs = observation.payload as RecallObservation;
        let content = ``;

        // Handle workspace context
        if (recallObs.extras.recall_type === "workspace_context") {
          if (recallObs.extras.repo_name) {
            content += `\n\n**Repository:** ${recallObs.extras.repo_name}`;
          }
          if (recallObs.extras.repo_directory) {
            content += `\n\n**Directory:** ${recallObs.extras.repo_directory}`;
          }
          if (recallObs.extras.date) {
            content += `\n\n**Date:** ${recallObs.extras.date}`;
          }
          if (
            recallObs.extras.runtime_hosts &&
            Object.keys(recallObs.extras.runtime_hosts).length > 0
          ) {
            content += `\n\n**Available Hosts**`;
            for (const [host, port] of Object.entries(
              recallObs.extras.runtime_hosts,
            )) {
              content += `\n\n- ${host} (port ${port})`;
            }
          }
          if (recallObs.extras.repo_instructions) {
            content += `\n\n**Repository Instructions:**\n\n${recallObs.extras.repo_instructions}`;
          }
          if (recallObs.extras.additional_agent_instructions) {
            content += `\n\n**Additional Instructions:**\n\n${recallObs.extras.additional_agent_instructions}`;
          }
        }

        // Create a new message for the observation
        // Use the correct translation ID format that matches what's in the i18n file
        const translationID = `OBSERVATION_MESSAGE$${observationID.toUpperCase()}`;

        // Handle microagent knowledge
        if (
          recallObs.extras.microagent_knowledge &&
          recallObs.extras.microagent_knowledge.length > 0
        ) {
          content += `\n\n**Triggered Microagent Knowledge:**`;
          for (const knowledge of recallObs.extras.microagent_knowledge) {
            content += `\n\n- **${knowledge.name}** (triggered by keyword: ${knowledge.trigger})\n\n\`\`\`\n${knowledge.content}\n\`\`\``;
          }
        }

        const message: Message = {
          type: "action",
          sender: "assistant",
          translationID,
          eventID: observation.payload.id,
          content,
          imageUrls: [],
          timestamp: new Date().toISOString(),
          success: true,
        };

        state.messages.push(message);
        return; // Skip the normal observation handling below
      }

      // Normal handling for other observation types
      const translationID = `OBSERVATION_MESSAGE$${observationID.toUpperCase()}`;
      const causeID = observation.payload.cause;
      const causeMessage = state.messages.find(
        (message) => message.eventID === causeID,
      );
      if (!causeMessage) {
        return;
      }
      causeMessage.translationID = translationID;
      causeMessage.observation = observation;
      // Set success property based on observation type
      if (observationID === "run") {
        const commandObs = observation.payload as CommandObservation;
        causeMessage.success = commandObs.extras.metadata.exit_code === 0;
      } else if (observationID === "run_ipython") {
        // For IPython, we consider it successful if there's no error message
        const ipythonObs = observation.payload as IPythonObservation;
        causeMessage.success = !ipythonObs.content
          .toLowerCase()
          .includes("error:");
      } else if (observationID === "read" || observationID === "edit") {
        // For read/edit operations, we consider it successful if there's content and no error

        if (observation.payload.extras.impl_source === "oh_aci") {
          causeMessage.success =
            observation.payload.content.length > 0 &&
            !observation.payload.content.startsWith("ERROR:\n");
        } else {
          causeMessage.success =
            observation.payload.content.length > 0 &&
            !observation.payload.content.toLowerCase().includes("error:");
        }
      }

      if (observationID === "run" || observationID === "run_ipython") {
        let { content } = observation.payload;
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...`;
        }
        content = `${causeMessage.content}\n\nOutput:\n\`\`\`\n${content.trim() || "[Command finished execution with no output]"}\n\`\`\``;
        causeMessage.content = content; // Observation content includes the action
      } else if (observationID === "read") {
        causeMessage.content = `\`\`\`\n${observation.payload.content}\n\`\`\``; // Content is already truncated by the ACI
      } else if (observationID === "edit") {
        if (causeMessage.success) {
          causeMessage.content = `\`\`\`diff\n${observation.payload.extras.diff}\n\`\`\``; // Content is already truncated by the ACI
        } else {
          causeMessage.content = observation.payload.content;
        }
      } else if (observationID === "browse") {
        let content = `**URL:** ${observation.payload.extras.url}\n`;
        if (observation.payload.extras.error) {
          content += `\n\n**Error:**\n${observation.payload.extras.error}\n`;
        }
        content += `\n\n**Output:**\n${observation.payload.content}`;
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...(truncated)`;
        }
        causeMessage.content = content;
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
      });
    },

    clearMessages(state: SliceState) {
      state.messages = [];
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
} = chatSlice.actions;
export default chatSlice.reducer;

'''
## frontend\src\components\features\chat\chat-message.tsx:-
'''
import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { cn } from "#/utils/utils";
import { ul, ol } from "../markdown/list";
import { CopyToClipboardButton } from "#/components/shared/buttons/copy-to-clipboard-button";
import { anchor } from "../markdown/anchor";

interface ChatMessageProps {
  type: "user" | "assistant";
  message: string;
}

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isHovering, setIsHovering] = React.useState(false);
  const [isCopy, setIsCopy] = React.useState(false);

  const handleCopyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopy(true);
  };

  React.useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isCopy) {
      timeout = setTimeout(() => {
        setIsCopy(false);
      }, 2000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isCopy]);

  return (
    <article
      data-testid={`${type}-message`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "rounded-xl relative",
        "flex flex-col gap-2",
        type === "user" && " max-w-[305px] p-4 bg-tertiary self-end",
        type === "assistant" && "mt-6 max-w-full bg-tranparent",
      )}
    >
      <CopyToClipboardButton
        isHidden={!isHovering}
        isDisabled={isCopy}
        onClick={handleCopyToClipboard}
        mode={isCopy ? "copied" : "copy"}
      />
      <div className="text-sm overflow-auto break-words">
        <Markdown
          components={{
            code,
            ul,
            ol,
            a: anchor,
          }}
          remarkPlugins={[remarkGfm]}
        >
          {message}
        </Markdown>
      </div>
      {children}
    </article>
  );
}

'''