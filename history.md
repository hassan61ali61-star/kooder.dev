I asked another model to add layout to allow me to show the plan to user but it give me this solution that has the problem that i'll explain and I want you to solve this problem and fix if there is any redundent code related only to this problem.
Don't forget to handle how the feedback will be retrived when I reload and if you need any files or help for this ask me before you start to adjust code.
Problem, when I referesh i don't see the same design for plan component for example I confirmed the plan and when I repload the page i saw it as pending, as pictures illusrate.


Important instruction, I'll give you backend files and frontend files to help you and you must if you need any other file give me its name.

# frontend/src/state/chat-slice.ts:-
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
      );
      if (!causeMessage) {
        return;
      }
      causeMessage.translationID = translationID;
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
        content = `${
          causeMessage.content
        }\n\nOutput:\n\`\`\`\n${content.trim() || "[Command finished execution with no output]"}\n\`\`\``;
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
    
    // Add to the reducers object in chatSlice
    addPlanMessage: (state, action: PayloadAction<{
      phases: Array<{ phase_title: string; phase_details: string }>;
      timestamp: string;
      eventID?: number;
    }>) => {
      const { phases, timestamp, eventID } = action.payload;
      state.messages.push({
        sender: "assistant",
        content: `Plan proposed with ${phases.length} phases`,
        timestamp,
        type: "plan",
        planData: { phases },
        planStatus: "pending",
        eventID,
      });
    },

    updatePlanStatus: (state, action: PayloadAction<{
      messageId: string;
      status: 'pending' | 'confirmed' | 'rejected' | 'feedback';
      feedback?: string;
    }>) => {
      const { messageId, status, feedback } = action.payload;
      const messageIndex = state.messages.findIndex(
        msg => msg.eventID?.toString() === messageId
      );
      
      if (messageIndex !== -1) {
        state.messages[messageIndex].planStatus = status;
        if (feedback) {
          state.messages[messageIndex].planFeedback = feedback;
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
  addPlanMessage,      // NEW
  updatePlanStatus     // NEW
} = chatSlice.actions;
export default chatSlice.reducer;
'''

# frontend\src\services\actions.ts:-
'''
import {
  addAssistantMessage,
  addAssistantAction,
  addUserMessage,
  addErrorMessage,
  addPlanMessage,
  updatePlanStatus,
} from "#/state/chat-slice";
import { trackError } from "#/utils/error-handler";
import { appendSecurityAnalyzerInput } from "#/state/security-analyzer-slice";
import { setCode, setActiveFilepath } from "#/state/code-slice";
import { appendJupyterInput } from "#/state/jupyter-slice";
import { setCurStatusMessage } from "#/state/status-slice";
import { setMetrics } from "#/state/metrics-slice";
import store from "#/store";
import ActionType from "#/types/action-type";
import {
  ActionMessage,
  ObservationMessage,
  StatusMessage,
} from "#/types/message";
import { handleObservationMessage } from "./observations";
import { appendInput } from "#/state/command-slice";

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
      // if final_thought is not empty, add a new line before the success prediction
      if (message.args.final_thought) {
        store.dispatch(addAssistantMessage(`\n${successPrediction}`));
      } else {
        store.dispatch(addAssistantMessage(successPrediction));
      }
    }
  },
  [ActionType.PLAN]: (message: ActionMessage) => {
    // TEMPORARY: Debug logging
    console.log('PLAN message received:', message);
    console.log('message.args:', message.args);
    console.log('message.args?.phases:', message.args?.phases);

    if (message.args?.phases && Array.isArray(message.args.phases)) {
      store.dispatch(addPlanMessage({
        phases: message.args.phases,
        timestamp: message.timestamp,
        eventID: message.id,
      }));
    } else {
      // Handle case where plan data is in a different format
      // Check if it's in message.content or somewhere else
      console.warn('Plan data not in expected format, creating fallback');

      let phases = [];

      // Try to extract phases from different possible locations
      if (typeof message.args === 'string') {
        // If args is a string, it might be serialized JSON
        try {
          const parsed = JSON.parse(message.args);
          phases = parsed.phases || [];
        } catch (e) {
          console.error('Failed to parse args as JSON:', e);
        }
      }

      // Fallback to creating a simple plan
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
      }));
    }
  },
};

export function handleActionMessage(message: ActionMessage) {
  if (message.args?.hidden) {
    return;
  }

  // Update metrics if available
  if (
    message.llm_metrics ||
    message.tool_call_metadata?.model_response?.usage
  ) {
    const metrics = {
      cost: message.llm_metrics?.accumulated_cost ?? null,
      usage: message.tool_call_metadata?.model_response?.usage ?? null,
    };
    store.dispatch(setMetrics(metrics));
  }

  if (message.action === ActionType.RUN) {
    store.dispatch(appendInput(message.args.command));
  }

  if ("args" in message && "security_risk" in message.args) {
    store.dispatch(appendSecurityAnalyzerInput(message));
  }

  if (message.source === "agent") {
    if (message.args && message.args.thought) {
      store.dispatch(addAssistantMessage(message.args.thought));
    }
    // Need to convert ActionMessage to RejectAction
    // @ts-expect-error TODO: fix
    store.dispatch(addAssistantAction(message));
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
  if (message.action) {
    handleActionMessage(message as unknown as ActionMessage);
  } else if (message.observation) {
    handleObservationMessage(message as unknown as ObservationMessage);
  } else if (message.status_update) {
    handleStatusMessage(message as unknown as StatusMessage);
  } else if (message.plan_response) {
    // Handle plan responses from backend
    const planResponse = message as any;
    store.dispatch(updatePlanStatus({
      messageId: planResponse.messageId,
      status: planResponse.status,
      feedback: planResponse.feedback,
    }));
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

# frontend\src\types\action-type.tsx:-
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

  // NEW: Plan proposal
  PLAN = "plan",

  // NEW: Plan response  
  PLAN_RESPONSE = "plan_response",
}

export default ActionType;
'''
# frontend\src\components\features\chat\plan-message.tsx:-
'''
import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { cn } from "#/utils/utils";

interface Phase {
  phase_title: string;
  phase_details: string;
}

interface PlanMessageProps {
  phases: Phase[];
  onConfirm: () => void;
  onReject: (feedback: string) => void;
  messageId?: string;
}

export function PlanMessage({ phases, onConfirm, onReject, messageId }: PlanMessageProps) {
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'rejected' | 'feedback'>('pending');
  const [expandedPhases, setExpandedPhases] = useState(new Set([0])); // First phase expanded
  const [feedback, setFeedback] = useState('');

  const togglePhase = (index: number) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedPhases(newExpanded);
  };

  const handleConfirm = () => {
    setStatus('confirmed');
    onConfirm();
  };

  const handleReject = () => {
    setStatus('feedback');
  };

  const handleFeedbackSubmit = () => {
    if (!feedback.trim()) return;
    setStatus('rejected');
    onReject(feedback);
  };

  const getStatusColors = () => {
    switch (status) {
      case 'confirmed': return 'border-green-500/50 bg-green-500/10';
      case 'rejected': return 'border-destructive/50 bg-destructive/10';
      case 'feedback': return 'border-yellow-500/50 bg-yellow-500/10';
      default: return 'border-primary/50 bg-primary/10';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-3 w-3 fill-green-500" />;
      case 'rejected': return <XCircle className="h-3 w-3 fill-destructive" />;
      case 'feedback': return <XCircle className="h-3 w-3 fill-yellow-500" />;
      default: return <CheckCircle className="h-3 w-3 fill-primary" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'confirmed': return 'Plan Approved';
      case 'rejected': return 'Plan Rejected';
      case 'feedback': return 'Awaiting Feedback';
      default: return 'Plan Proposed';
    }
  };

  // This status determines if chat input should be disabled
  const isPlanPending = status === 'pending' || status === 'feedback';

  return (
    <div className="ml-10 max-w-2xl my-2">
      <div className={cn("border-l-4 border border-border rounded-md overflow-hidden bg-card shadow-sm", getStatusColors())}>
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 border-b border-border">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <div>
              <h3 className="text-xs font-semibold text-card-foreground">Development Plan</h3>
              <p className="text-[10px] text-muted-foreground">{getStatusText()}</p>
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground">
            {phases.length} phases
          </div>
        </div>

        {/* Phases */}
        <div className="divide-y divide-border">
          {phases.map((phase, index) => (
            <div key={index}>
              <button
                onClick={() => togglePhase(index)}
                className="w-full flex items-center justify-between px-2 py-2 text-left hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-medium flex-shrink-0">
                    {index + 1}
                  </div>
                  <span className="text-xs font-medium text-card-foreground truncate">{phase.phase_title}</span>
                </div>
                {expandedPhases.has(index) ? 
                  <ArrowUp className="h-3 w-3 fill-muted-foreground flex-shrink-0" /> : 
                  <ArrowDown className="h-3 w-3 fill-muted-foreground flex-shrink-0" />
                }
              </button>
              
              {expandedPhases.has(index) && (
                <div className="px-2 pb-2 pl-8">
                  <div className="text-[11px] text-muted-foreground">
                    <Markdown
                      components={{
                        code,
                        ul,
                        ol,
                        p: ({ children }) => <p className="mb-1">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-card-foreground">{children}</strong>,
                      }}
                      remarkPlugins={[remarkGfm]}
                    >
                      {phase.phase_details}
                    </Markdown>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        {status === 'pending' && (
          <div className="px-2 py-2 bg-muted/20 border-t border-border flex gap-1.5">
            <button
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="h-3 w-3 fill-white" />
              Approve Plan
            </button>
            <button
              onClick={handleReject}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 bg-destructive text-destructive-foreground text-xs font-medium rounded hover:bg-destructive/90 transition-colors"
            >
              <XCircle className="h-3 w-3 fill-white" />
              Request Changes
            </button>
          </div>
        )}

        {/* Feedback Section */}
        {status === 'feedback' && (
          <div className="px-2 py-2 bg-yellow-500/10 border-t border-yellow-500/30">
            <label className="block text-xs font-medium text-card-foreground mb-1">
              What changes would you like to see?
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-2 py-1.5 border border-border rounded text-xs bg-background text-foreground resize-none focus:ring-1 focus:ring-primary focus:border-primary"
              rows={3}
              placeholder="Please describe the changes you'd like to see in the plan..."
            />
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={handleFeedbackSubmit}
                disabled={!feedback.trim()}
                className="px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
              >
                Submit Feedback
              </button>
              <button
                onClick={() => setStatus('pending')}
                className="px-3 py-1 bg-muted text-muted-foreground text-xs font-medium rounded hover:bg-muted/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {status === 'confirmed' && (
          <div className="px-2 py-2 bg-green-500/10 border-t border-green-500/30 text-center">
            <p className="text-xs text-green-400">✅ Plan approved! Proceeding with execution...</p>
          </div>
        )}

        {status === 'rejected' && (
          <div className="px-2 py-2 bg-destructive/10 border-t border-destructive/30">
            <p className="text-xs text-destructive mb-1">📝 Feedback submitted:</p>
            <p className="text-[11px] text-muted-foreground bg-background-subtle p-1.5 rounded italic border border-border">"{feedback}"</p>
            <p className="text-[10px] text-muted-foreground mt-1">The plan will be revised based on your feedback.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Export the pending status checker for chat interface
export const isPlanMessagePending = (planStatus: string) => {
  return planStatus === 'pending' || planStatus === 'feedback';
};
'''
# frontend\src\components\features\chat\messages.tsx:-
'''
import React from "react";
import type { Message } from "#/message";
import { ChatMessage } from "#/components/features/chat/chat-message";
import { ConfirmationButtons } from "#/components/shared/buttons/confirmation-buttons";
import { ImageCarousel } from "../images/image-carousel";
import { ExpandableMessage } from "./expandable-message";
import { PlanMessage } from "./plan-message"; // ADD: Import PlanMessage

// ADD: Extended message type to support plan messages
interface PlanData {
  phases: Array<{
    phase_title: string;
    phase_details: string;
  }>;
}

interface ExtendedMessage extends Message {
  planData?: PlanData;
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
}

interface MessagesProps {
  messages: ExtendedMessage[];
  isAwaitingUserConfirmation: boolean;
  onPlanConfirm?: (messageId: string) => void;    // ADD: Plan handlers
  onPlanReject?: (messageId: string, feedback: string) => void;
}

export const Messages: React.FC<MessagesProps> = React.memo(
  ({ messages, isAwaitingUserConfirmation, onPlanConfirm, onPlanReject }) => {
    
    return (
      <>
        {messages.map((message, index) => {
          const shouldShowConfirmationButtons =
            messages.length - 1 === index &&
            message.sender === "assistant" &&
            isAwaitingUserConfirmation;

          // ADD: Handle plan messages
          if (message.planData) {
            return (
              <div key={index}>
                <PlanMessage
                  phases={message.planData.phases}
                  onConfirm={() => onPlanConfirm?.(message.eventID?.toString() || index.toString())}
                  onReject={(feedback) => onPlanReject?.(message.eventID?.toString() || index.toString(), feedback)}
                  messageId={message.eventID?.toString() || index.toString()}
                />
                {shouldShowConfirmationButtons && <ConfirmationButtons />}
              </div>
            );
          }

          // Handle error/action messages
          if (message.type === "error" || message.type === "action") {
            return (
              <div key={index}>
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

          // Handle regular chat messages
          return (
            <ChatMessage
              key={index}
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

// ADD: Helper function to check if chat input should be disabled
export const shouldDisableChatInput = (messages: ExtendedMessage[]): boolean => {
  return messages.some(msg => 
    msg.planData && (msg.planStatus === 'pending' || msg.planStatus === 'feedback')
  );
};
'''

# frontend\src\components\features\chat\chat-interface.tsx:-
'''
import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import { addUserMessage, updatePlanStatus } from "#/state/chat-slice";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages } from "./messages";
import { ActionSuggestions } from "./action-suggestions";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { shouldDisableChatInput } from "./messages"; // ADD: import for shouldDisableChatInput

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

  // Check if input should be disabled due to pending plan
  const hasPendingPlan = shouldDisableChatInput(messages);

  // Original disabled conditions + plan pending check
  const isInputDisabled =
    curAgentState === AgentState.LOADING ||
    curAgentState === AgentState.AWAITING_USER_CONFIRMATION ||
    hasPendingPlan; // NEW: Disable when plan is pending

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

      <div
        ref={scrollRef}
        onScroll={(e) => onChatBodyScroll(e.currentTarget)}
        className="custom-scrollbar flex flex-col grow overflow-y-auto overflow-x-hidden px-2 pt-4 gap-2"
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
          />
        )}

        {isWaitingForUserInput && (
          <ActionSuggestions
            onSuggestionsClick={(value) => handleSendMessage(value, [])}
          />
        )}
      </div>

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

# frontend\src\services\observations.ts:-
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
      default:
        // For any unhandled observation types, just ignore them
        break;
    }
  }
}

'''

# frontend\src\context\ws-client-provider.tsx:-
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

# openhands\server\session\session.py:-
'''

import asyncio
import time
from copy import deepcopy
from logging import LoggerAdapter

from openhands.events.action.plan import PlanResponseAction
import socketio

from openhands.controller.agent import Agent
from openhands.core.config import AppConfig, LLMConfig
from openhands.core.config.condenser_config import (
    LLMSummarizingCondenserConfig,
)
from openhands.core.logger import OpenHandsLoggerAdapter
from openhands.core.schema import AgentState
from openhands.events.action import MessageAction, NullAction
from openhands.events.event import Event, EventSource
from openhands.events.observation import (
    AgentStateChangedObservation,
    CmdOutputObservation,
    NullObservation,
)
from openhands.events.observation.error import ErrorObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.events.stream import EventStreamSubscriber, EventStream
from openhands.llm.llm import LLM
from openhands.server.session.agent_session import AgentSession
from openhands.server.session.conversation_init_data import ConversationInitData
from openhands.server.settings import Settings
from openhands.storage.files import FileStore
from openhands.core.logger import openhands_logger as logger

ROOM_KEY = 'room:{sid}'


class Session:
    sid: str
    sio: socketio.AsyncServer | None
    last_active_ts: int = 0
    is_alive: bool = True
    agent_session: AgentSession
    loop: asyncio.AbstractEventLoop
    config: AppConfig
    file_store: FileStore
    user_id: str | None
    logger: LoggerAdapter

    def __init__(
        self,
        sid: str,
        config: AppConfig,
        file_store: FileStore,
        sio: socketio.AsyncServer | None,
        user_id: str | None,
    ):
        self.sid = sid
        self.sio = sio
        self.last_active_ts = int(time.time())
        self.file_store = file_store
        self.logger = OpenHandsLoggerAdapter(extra={'session_id': sid, 'user_id': user_id or 'global'})
        self.agent_session = AgentSession(
            sid,
            user_id,
            file_store,
            status_callback=self.queue_status_message,
        )
        # Session subscribes to the primary agent's (Planner) event stream for UI updates
        # agent_session.event_stream is an alias for agent_session.planner_event_stream
        self.agent_session.event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-KooderAgent"
        )
        # If server needs to react to Executor events for UI, subscribe here too:
        self.agent_session.executor_event_stream.subscribe(
            EventStreamSubscriber.SERVER, self.on_event, f"{EventStreamSubscriber.SERVER.value}-ExecutorAgent"
        )

        # Copying this means that when we update variables they are not applied to the shared global configuration!
        self.config = deepcopy(config)
        self.loop = asyncio.get_event_loop()
        self.user_id = user_id

    async def close(self):
        self.logger.warning(f"==> Session.close() called for sid={self.sid}")
        self.logger.info(f"Closing server session {self.sid}")
        if self.sio:
            try:
                await self.sio.emit(
                    'oh_event',
                    event_to_dict(
                        AgentStateChangedObservation('', AgentState.STOPPED.value, '')
                    ),
                    to=ROOM_KEY.format(sid=self.sid),
                )
            except Exception as e:
                self.logger.error(
                    f"Error emitting STOPPED event during session close for {self.sid}: {e}",
                    exc_info=True,
                )

        self.is_alive = False
        await self.agent_session.close()
        self.logger.info(f"Server session {self.sid} closed successfully.")

    async def initialize_agent(
        self, settings: Settings, initial_message: MessageAction | None
    ):
        # Add event to the primary (Planner) agent's stream
        self.agent_session.planner_event_stream.add_event(
            AgentStateChangedObservation('', AgentState.LOADING, ''),
            EventSource.ENVIRONMENT,
        )
        self.config.security.confirmation_mode = (
            self.config.security.confirmation_mode
            if settings.confirmation_mode is None
            else settings.confirmation_mode
        )
        self.config.security.security_analyzer = (
            settings.security_analyzer or self.config.security.security_analyzer
        )
        self.config.sandbox.base_container_image = (
            settings.sandbox_base_container_image
            or self.config.sandbox.base_container_image
        )
        self.config.sandbox.runtime_container_image = (
            settings.sandbox_runtime_container_image
            if settings.sandbox_base_container_image
            or settings.sandbox_runtime_container_image
            else self.config.sandbox.runtime_container_image
        )
        max_iterations = settings.max_iterations or self.config.max_iterations

        default_llm_config = self.config.get_llm_config() # Gets default LLM config
        if default_llm_config:
            default_llm_config.model = settings.llm_model or default_llm_config.model # Fallback to existing model
            default_llm_config.api_key = settings.llm_api_key or default_llm_config.api_key
            default_llm_config.base_url = settings.llm_base_url or default_llm_config.base_url
        else:
            # Create a new LLMConfig if default is not found, though get_llm_config usually provides one
            default_llm_config = LLMConfig(
                model=settings.llm_model or "", 
                api_key=settings.llm_api_key, 
                base_url=settings.llm_base_url
            )
            self.logger.warning("Default LLM config not found, created a new one based on settings.")


        # Both Planner and Executor use the same LLM (llm2)
        planner_executor_llm = LLM(
            config=self.config.get_llm_config("llm2"),
            retry_listener=self._notify_on_llm_retry,
        )
        
        # Log the LLMs being used for transparency
        self.logger.info(f'Using LLM {planner_executor_llm.config.model} for KooderAgent and ExecutorAgent')

        # Agent configurations
        planner_agent_config = self.config.get_agent_config("KooderAgent")
        executor_agent_config = self.config.get_agent_config("ExecutorAgent")

        # Create condensers if needed
        if settings.enable_default_condenser:
            # Use the kooder LLM for condenser
            default_condenser_config = LLMSummarizingCondenserConfig(
                llm_config=default_llm_config.config, keep_first=3, max_size=40
            )
            self.logger.info(f'Enabling default condenser: {default_condenser_config}')
            planner_agent_config.condenser = default_condenser_config
            executor_agent_config.condenser = default_condenser_config

        # Instantiate Agents
        # The original code used Agent.get_cls("KooderAgent") and Agent.get_cls("KooderAgent")
        # We will assume "KooderAgent" is the primary planner role.
        # And "ExecutorAgent" is the new executor role.
        try:
            planner_agent_instance = Agent.get_cls("KooderAgent")(planner_executor_llm, planner_agent_config)
            executor_agent_instance = Agent.get_cls("ExecutorAgent")(planner_executor_llm, executor_agent_config)
        except Exception as e:
            self.logger.error(f"Failed to instantiate agents: {e}", exc_info=True)
            await self.send_error(f"Failed to create agents: {e.__class__.__name__}")
            return
        
        git_provider_tokens = None
        selected_repository = None
        selected_branch = None
        if isinstance(settings, ConversationInitData):
            git_provider_tokens = settings.git_provider_tokens
            selected_repository = settings.selected_repository
            selected_branch = settings.selected_branch

        try:
            await self.agent_session.start(
                runtime_name=self.config.runtime,
                config=self.config,
                planner_agent=planner_agent_instance,
                executor_agent=executor_agent_instance,
                max_iterations=max_iterations,
                max_budget_per_task=self.config.max_budget_per_task,
                agent_to_llm_config=self.config.get_agent_to_llm_config_map(),
                agent_configs=self.config.get_agent_configs(),
                git_provider_tokens=git_provider_tokens,
                selected_repository=selected_repository,
                selected_branch=selected_branch,
                initial_message=initial_message,
            )
        except Exception as e:
            self.logger.exception(f'Error creating agent_session: {e}')
            err_class = e.__class__.__name__
            await self.send_error(f'Failed to create agent session: {err_class}')
            return

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        msg_id = 'STATUS$LLM_RETRY'
        self.queue_status_message(
            'info', msg_id, f'Retrying LLM request, {retries} / {max_retries}'
        )

    # This on_event is tied to the stream it's subscribed to (Planner's by default)
    def on_event(self, event: Event, originating_stream: EventStream):
        # Log which stream this event came from if needed for debugging server-side logic
        # logger.debug(f"Server received event from agent: {originating_stream.agent_name}, event_id: {event.id}, type: {type(event).__name__}")
        
        # Ensure _on_event is called within the correct loop if Session has its own
        # or if the callback is from a different thread's loop.
        # Using create_task on self.loop which should be the main asyncio loop for the Session.
        if self.loop and not self.loop.is_closed():
            self.loop.create_task(self._on_event(event, originating_stream))
        else:
            logger.error("Session event loop is not available or closed. Cannot process event.")

    # Modified to accept originating_stream for context, though primarily forwards to client
    async def _on_event(self, event: Event, originating_stream: EventStream): 
        if isinstance(event, NullAction) or isinstance(event, NullObservation):
            return

        # Standard event forwarding to client
        # UI might need enhancement to understand events from different agents if not already handled
        # For now, all AGENT/USER/ENV events are generically passed.
        event_dict_to_send = event_to_dict(event)

        # If the event source is ENVIRONMENT and it's a CmdOutput or AgentStateChanged, UI expects AGENT source
        if event.source == EventSource.ENVIRONMENT and isinstance(event, (CmdOutputObservation, AgentStateChangedObservation)):
            event_dict_to_send['source'] = EventSource.AGENT.value # Ensure value for serialization
        # ErrorObservations are also presented as if from AGENT to UI
        elif isinstance(event, ErrorObservation):
            event_dict_to_send['source'] = EventSource.AGENT.value
        
        # If source isn't already a string value, convert it
        if 'source' in event_dict_to_send and isinstance(event_dict_to_send['source'], EventSource):
             event_dict_to_send['source'] = event_dict_to_send['source'].value

        await self.send(event_dict_to_send)

        if (
            isinstance(event, AgentStateChangedObservation)
            and event.agent_state == AgentState.ERROR
        ):
            self.logger.info(
                f'Agent status error on stream {originating_stream.agent_name or "unknown"}',
                extra={'signal': 'agent_status_error'}
            )

    async def dispatch(self, data: dict):
        
         # ADD: Handle plan responses BEFORE trying event_from_dict
        if data.get("type") == "plan_response":
            plan_resp = PlanResponseAction(
                message_id   = str(data.get("messageId")),
                response_type= data.get("response"),   # "confirmed" or "rejected"
                feedback     = data.get("feedback", "")
            )

            # forward to the planner stream
            self.agent_session.planner_event_stream.add_event(
                plan_resp, EventSource.USER
            )

            return
        
        event = event_from_dict(data.copy())
        
        
        # User messages from dispatch go to the primary (Planner) agent's stream
        # And primary (Planner) controller for image validation.
        primary_controller = self.agent_session.planner_controller 

        if isinstance(event, MessageAction) and event.image_urls:
            if primary_controller:
                if primary_controller.agent.llm.config.disable_vision:
                    await self.send_error(
                        'Support for images is disabled for this model, try without an image.'
                    )
                    return
                if not primary_controller.agent.llm.vision_is_active():
                    await self.send_error(
                        'Model does not support image upload, change to a different model or try without an image.'
                    )
                    return
            else:
                 await self.send_error('Agent controller not ready for image validation.')
                 return
        
        # Add user-dispatched events to the Planner's stream
        self.agent_session.planner_event_stream.add_event(event, EventSource.USER)

    async def send(self, data: dict[str, object]):
        if asyncio.get_running_loop() != self.loop:
            if self.loop and not self.loop.is_closed():
                 self.loop.create_task(self._send(data))
            return
        await self._send(data)

    async def _send(self, data: dict[str, object]) -> bool:
        try:
            if not self.is_alive: return False
            if self.sio:
                await self.sio.emit('oh_event', data, to=ROOM_KEY.format(sid=self.sid))
            await asyncio.sleep(0.001)
            self.last_active_ts = int(time.time())
            return True
        except RuntimeError as e:
            self.logger.error(f'Error sending data to websocket for {self.sid}: {str(e)}')
            self.is_alive = False
            return False

    async def send_error(self, message: str):
        await self.send({'error': True, 'message': message})

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        if msg_type == 'error':
            # This status message might relate to a specific agent. 
            # For now, it sets the primary (Planner) controller to ERROR state.
            # This might need refinement if Executor errors should be handled differently at session level.
            primary_controller = self.agent_session.planner_controller 
            if primary_controller is not None and not self.agent_session.is_closed():
                # Check if controller itself is closed if it has such a method, or rely on agent_session.is_closed()
                await primary_controller.set_agent_state_to(AgentState.ERROR)
            self.logger.info(
                'Agent status error (primary controller)',
                extra={'signal': 'agent_status_error'},
            )
        await self.send(
            {'status_update': True, 'type': msg_type, 'id': id_str, 'message': message}
        )

    def queue_status_message(self, msg_type: str, id_str: str, message: str):
        if self.loop and not self.loop.is_closed():
            asyncio.run_coroutine_threadsafe(
                self._send_status_message(msg_type, id_str, message), self.loop
            )
        else:
            logger.error("Session event loop not available for queue_status_message.")
'''

# openhands\events\action\plan.py:-
'''
from dataclasses import dataclass
from typing import List, Dict

from openhands.core.schema import ActionType
from openhands.events.action.action import Action


@dataclass
class PlanAction(Action):
    phases: List[Dict[str, str]]
    action: str = ActionType.PLAN
    wait_for_response: bool = True

    @property
    def message(self) -> str:
        return f"Plan proposed with {len(self.phases)} phases"

    def __str__(self) -> str:
        lines: list[str] = []
        for i, phase in enumerate(self.phases, 1):
            title = (
                phase.get("phase_title")
                or phase.get("title")
                or f"Phase {i}"
            )
            desc = (
                phase.get("phase_details")
                or phase.get("description", "")
            )
            lines.append(f"{i}. {title}")
            if desc:
                lines.append(f"   {desc}")
        return "\n".join(lines)


@dataclass
class PlanResponseAction(Action):
    message_id: str
    response_type: str            # "confirmed" | "rejected"
    feedback: str = ""
    action: str = ActionType.PLAN_RESPONSE

    @property
    def message(self) -> str:
        if self.response_type == "confirmed":
            return "Plan confirmed – proceed to execution."
        # rejected path
        extra = f" Feedback: {self.feedback}" if self.feedback else ""
        return f"Plan rejected – awaiting revised plan.{extra}"

'''

# openhands\events\serialization\action.py:-
'''
import re
from typing import Any
from openhands.core.exceptions import LLMMalformedActionError
from openhands.events.action.action import Action
from openhands.events.action.agent import (
    AgentDelegateAction,
    # AgentOneTask,
    AgentFinishAction,
    AgentRejectAction,
    AgentThinkAction,
    ChangeAgentStateAction,
    RecallAction,
)
from openhands.events.action.browse import BrowseInteractiveAction, BrowseURLAction
from openhands.events.action.commands import (
    CmdRunAction,
    IPythonRunCellAction,
)
from openhands.events.action.empty import NullAction
from openhands.events.action.files import (
    FileEditAction,
    FileReadAction,
    FileWriteAction,
)
from openhands.events.action.message import MessageAction
from openhands.events.action.inter_agent import DelegateToExistingAgentAction # New Import
from openhands.events.action.plan import PlanAction, PlanResponseAction   # NEW

actions = (
    NullAction,
    CmdRunAction,
    IPythonRunCellAction,
    BrowseURLAction,
    BrowseInteractiveAction,
    FileReadAction,
    FileWriteAction,
    FileEditAction,
    AgentThinkAction,
    AgentFinishAction,
    AgentRejectAction,
    AgentDelegateAction, # This is the original one for sub-tasking within the same controller context
    DelegateToExistingAgentAction, # This is the new one for delegating to a separate top-level agent
    # AgentOneTask,
    RecallAction,    
    ChangeAgentStateAction,
    MessageAction,
    PlanAction,               # NEW
    PlanResponseAction,       # NEW
)

ACTION_TYPE_TO_CLASS = {action_class.action: action_class for action_class in actions}  # type: ignore[attr-defined]


def handle_action_deprecated_args(args: dict[str, Any]) -> dict[str, Any]:
    # keep_prompt has been deprecated in https://github.com/All-Hands-AI/OpenHands/pull/4881
    if 'keep_prompt' in args:
        args.pop('keep_prompt')

    # Handle translated_ipython_code deprecation
    if 'translated_ipython_code' in args:
        code = args.pop('translated_ipython_code')

        # Check if it's a file_editor call using a prefix check for efficiency
        file_editor_prefix = 'print(file_editor(**'
        if (
            code is not None
            and code.startswith(file_editor_prefix)
            and code.endswith('))')
        ):
            try:
                # Extract and evaluate the dictionary string
                import ast

                # Extract the dictionary string between the prefix and the closing parentheses
                dict_str = code[len(file_editor_prefix) : -2]  # Remove prefix and '))'
                file_args = ast.literal_eval(dict_str)

                # Update args with the extracted file editor arguments
                args.update(file_args)
            except (ValueError, SyntaxError):
                # If parsing fails, just remove the translated_ipython_code
                pass

        if args.get('command') == 'view':
            args.pop(
                'command'
            )  # "view" will be translated to FileReadAction which doesn't have a command argument

    return args


def action_from_dict(action: dict) -> Action:
    if not isinstance(action, dict):
        raise LLMMalformedActionError('action must be a dictionary')
    action = action.copy()
    if 'action' not in action:
        raise LLMMalformedActionError(f"'action' key is not found in {action=}")
    if not isinstance(action['action'], str):
        raise LLMMalformedActionError(
            f"'{action['action']=}' is not defined. Available actions: {ACTION_TYPE_TO_CLASS.keys()}"
        )
    action_class = ACTION_TYPE_TO_CLASS.get(action['action'])
    if action_class is None:
        # Fallback for classes that might not use the `action` field as key (like DelegateToExistingAgentAction if it had a unique type)
        # However, since DelegateToExistingAgentAction reuses ActionType.DELEGATE, this direct check is okay.
        # If it had its own action type string, we'd rely purely on ACTION_TYPE_TO_CLASS.
        # For now, the current logic will correctly pick it up if its .action attribute matches an existing key.
        # If DelegateToExistingAgentAction had a *unique* ActionType string, this block would be more relevant.
        pass # Current ACTION_TYPE_TO_CLASS handles it if .action strings are distinct or reused correctly

    if action_class is None: # Re-check after any potential fallback logic if added
        raise LLMMalformedActionError(
            f"'{action['action']=}' is not defined. Available actions: {ACTION_TYPE_TO_CLASS.keys()}"
        )
        
    args = action.get('args', {})
    # Remove timestamp from args if present
    timestamp = args.pop('timestamp', None)

    # compatibility for older event streams
    # is_confirmed has been renamed to confirmation_state
    is_confirmed = args.pop('is_confirmed', None)
    if is_confirmed is not None:
        args['confirmation_state'] = is_confirmed

    # images_urls has been renamed to image_urls
    if 'images_urls' in args:
        args['image_urls'] = args.pop('images_urls')

    # handle deprecated args
    args = handle_action_deprecated_args(args)

    try:
        # Special handling if the class is DelegateToExistingAgentAction to ensure correct arg parsing
        # This is only strictly necessary if its __init__ signature differs significantly from other
        # actions that might share the same ActionType string and can't be solely distinguished by it.
        # Given it's a distinct class, direct instantiation is generally fine.
        if action_class == DelegateToExistingAgentAction:
            # Assuming args like target_agent_name, task_input are directly in `args` from the dict
            pass # Standard **args will pick them up if keys match constructor params

        decoded_action = action_class(**args)
        if 'timeout' in action:
            blocking = args.get('blocking', False)
            decoded_action.set_hard_timeout(action['timeout'], blocking=blocking)

        # Set timestamp if it was provided
        if timestamp:
            decoded_action._timestamp = timestamp # type: ignore [attr-defined]

    except TypeError as e:
        raise LLMMalformedActionError(
            f'action={action} has the wrong arguments for class {action_class.__name__}: {str(e)}'
        )
    assert isinstance(decoded_action, Action)        
    return decoded_action
'''

# openhands\events\serialization\event.py:-
'''
from dataclasses import asdict
from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel

from openhands.events import Event, EventSource
from openhands.events.serialization.action import action_from_dict
from openhands.events.serialization.observation import observation_from_dict
from openhands.events.serialization.utils import remove_fields
from openhands.events.tool import ToolCallMetadata
from openhands.llm.metrics import Cost, Metrics, ResponseLatency, TokenUsage

# TODO: move `content` into `extras`
TOP_KEYS = [
    'id',
    'timestamp',
    'source',
    'message',
    'cause',
    'action',
    'observation',
    'tool_call_metadata',
    'llm_metrics',
]
UNDERSCORE_KEYS = [
    'id',
    'timestamp',
    'source',
    'cause',
    'tool_call_metadata',
    'llm_metrics',
]

DELETE_FROM_TRAJECTORY_EXTRAS = {
    'dom_object',
    'axtree_object',
    'active_page_index',
    'last_browser_action',
    'last_browser_action_error',
    'focused_element_bid',
    'extra_element_properties',
}

DELETE_FROM_TRAJECTORY_EXTRAS_AND_SCREENSHOTS = DELETE_FROM_TRAJECTORY_EXTRAS | {
    'screenshot',
    'set_of_marks',
}


def event_from_dict(data: dict[str, Any]) -> 'Event':
    evt: Event
    if 'action' in data:
        evt = action_from_dict(data)
    elif 'observation' in data:
        evt = observation_from_dict(data)
    else:
        raise ValueError(f'Unknown event type: {data}')
    for key in UNDERSCORE_KEYS:
        if key in data:
            value = data[key]
            if key == 'timestamp' and isinstance(value, datetime):
                value = value.isoformat()
            if key == 'source':
                value = EventSource(value)
            if key == 'tool_call_metadata':
                value = ToolCallMetadata(**value)
            if key == 'llm_metrics':
                metrics = Metrics()
                if isinstance(value, dict):
                    metrics.accumulated_cost = value.get('accumulated_cost', 0.0)
                    for cost in value.get('costs', []):
                        metrics._costs.append(Cost(**cost))
                    metrics.response_latencies = [
                        ResponseLatency(**latency)
                        for latency in value.get('response_latencies', [])
                    ]
                    metrics.token_usages = [
                        TokenUsage(**usage) for usage in value.get('token_usages', [])
                    ]
                value = metrics
            setattr(evt, '_' + key, value)
    return evt


def _convert_pydantic_to_dict(obj: BaseModel | dict) -> dict:
    if isinstance(obj, BaseModel):
        return obj.model_dump()
    return obj


def event_to_dict(event: 'Event') -> dict:
    props = asdict(event)
    d = {}
    for key in TOP_KEYS:
        if hasattr(event, key) and getattr(event, key) is not None:
            d[key] = getattr(event, key)
        elif hasattr(event, f'_{key}') and getattr(event, f'_{key}') is not None:
            d[key] = getattr(event, f'_{key}')
        if key == 'id' and d.get('id') == -1:
            d.pop('id', None)
        if key == 'timestamp' and 'timestamp' in d:
            if isinstance(d['timestamp'], datetime):
                d['timestamp'] = d['timestamp'].isoformat()
        if key == 'source' and 'source' in d:
            d['source'] = d['source'].value
        if key == 'recall_type' and 'recall_type' in d:
            d['recall_type'] = d['recall_type'].value
        if key == 'tool_call_metadata' and 'tool_call_metadata' in d:
            d['tool_call_metadata'] = d['tool_call_metadata'].model_dump()
        if key == 'llm_metrics' and 'llm_metrics' in d:
            d['llm_metrics'] = d['llm_metrics'].get()
        props.pop(key, None)
    if 'security_risk' in props and props['security_risk'] is None:
        props.pop('security_risk')
    if 'action' in d:
        d['args'] = props
        if event.timeout is not None:
            d['timeout'] = event.timeout
    elif 'observation' in d:
        d['content'] = props.pop('content', '')

        # props is a dict whose values can include a complex object like an instance of a BaseModel subclass
        # such as CmdOutputMetadata
        # we serialize it along with the rest
        # we also handle the Enum conversion for RecallObservation
        d['extras'] = {
            k: (v.value if isinstance(v, Enum) else _convert_pydantic_to_dict(v))
            for k, v in props.items()
        }
        # Include success field for CmdOutputObservation
        if hasattr(event, 'success'):
            d['success'] = event.success
    else:
        raise ValueError('Event must be either action or observation')
    return d


def event_to_trajectory(event: 'Event', include_screenshots: bool = False) -> dict:
    d = event_to_dict(event)
    if 'extras' in d:
        remove_fields(
            d['extras'],
            DELETE_FROM_TRAJECTORY_EXTRAS
            if include_screenshots
            else DELETE_FROM_TRAJECTORY_EXTRAS_AND_SCREENSHOTS,
        )
    return d


def truncate_content(content: str | None, max_chars: int | None = None) -> str:
    """Truncate the middle of the observation content if it is too long.

    * Accepts **None** and treats it as an empty string to avoid TypeErrors.
    * If *max_chars* is negative or *None*, no truncation is performed.
    """
    # ─── Defensive guard ────────────────────────────────────────────────────────
    if content is None:
        content = ""  # avoids len(None) TypeError while preserving semantics

    if max_chars is None or len(content) <= max_chars or max_chars < 0:
        return content

    # truncate the middle and include a message to the LLM about it
    half = max_chars // 2
    return (
        content[:half]
        + '\n[... Observation truncated due to length ...]\n'
        + content[-half:]
    )

'''

# openhands\controller\agent_controller.py:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json

import litellm  # noqa
from litellm.exceptions import (  # noqa
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContextWindowExceededError,
    InternalServerError,
    NotFoundError,
    OpenAIError,
    RateLimitError,
    ServiceUnavailableError,
    Timeout,
)

from openhands.controller.agent import Agent
from openhands.controller.replay import ReplayManager
from openhands.controller.state.state import State, TrafficControlState
from openhands.controller.stuck import StuckDetector
from openhands.core.config import AgentConfig, LLMConfig
from openhands.core.exceptions import (
    AgentStuckInLoopError,
    FunctionCallNotExistsError,
    FunctionCallValidationError,
    LLMContextWindowExceedError,
    LLMMalformedActionError,
    LLMNoActionError,
    LLMResponseError,
)
from openhands.core.logger import LOG_ALL_EVENTS
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema import AgentState
from openhands.events import (
    EventSource,
    EventStreamSubscriber,
    RecallType,
)
from openhands.events.action import (
    Action,
    ActionConfirmationStatus,
    AgentDelegateAction, 
    AgentFinishAction,
    AgentRejectAction,
    ChangeAgentStateAction,
    CmdRunAction,
    IPythonRunCellAction,
    MessageAction,
    NullAction,
)
from openhands.events.action.agent import RecallAction, AgentThinkAction
# New import for inter-agent delegation
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
# NEW: Import plan actions
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentCondensationObservation,
    AgentDelegateObservation, 
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    AgentThinkObservation
)
# New import for inter-agent delegation results
from openhands.events.observation.inter_agent import InterAgentDelegateObservation
from openhands.events.serialization.event import event_to_trajectory, truncate_content
from openhands.llm.llm import LLM
from openhands.llm.metrics import Metrics, TokenUsage

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

# note: RESUME is only available on web GUI
TRAFFIC_CONTROL_REMINDER = (
    "Please click on resume button if you'd like to continue, or start a new task."
)

# Define a prefix for inter-agent task messages
INTER_AGENT_TASK_PREFIX = "INTER_AGENT_TASK::"


class AgentController:
    id: str # Unique ID for this controller instance, e.g., session_id-AgentName
    agent: Agent
    max_iterations: int
    event_stream: "EventStreamType" # The specific event stream this controller is bound to
    state: State
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    parent_controller: 'AgentController | None' = None # For original AgentDelegateAction
    delegate_controller: 'AgentController | None' = None # For original AgentDelegateAction

    # For the new inter-agent delegation (Phase 2)
    # This AgentController might need a way to access other top-level AgentControllers
    # This could be passed in during __init__ from AgentSession, or retrieved via a shared registry.
    # For now, we'll assume AgentSession will inject this if needed, or AgentController will have a method
    # to request another controller's stream from a central place (AgentSession being the likely candidate).
    # Let's call this `other_agent_streams` for now, to be populated by AgentSession.
    other_agent_streams: Dict[str, "EventStreamType"]

    _pending_action: Action | None = None
    _pending_plan_action: PlanAction | None = None  # NEW: Track pending plan actions
    _closed: bool = False
    filter_out: ClassVar[tuple[type[Event], ...]] = (
        NullAction,
        NullObservation,
        ChangeAgentStateAction,
        AgentStateChangedObservation,
    )
    _cached_first_user_message: MessageAction | None = None

    def __init__(
        self,
        agent: Agent,
        event_stream: "EventStreamType", # Controller gets its own specific stream
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        sid: str | None = None, # This sid is now the unique controller ID
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False, # For original AgentDelegateAction sub-delegates
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
        # For Phase 2: to allow this controller to send tasks to other top-level agents
        other_agent_streams: Dict[str, "EventStreamType"] | None = None
    ):
        self.id = sid or event_stream.sid # sid should be unique controller ID
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate # True if this is a sub-delegate of another controller

        self.event_stream = event_stream # This controller's dedicated event stream
        self.other_agent_streams = other_agent_streams if other_agent_streams is not None else {} # For sending tasks to other agents
        self._waiting_on_delegate = False        # ← new flag
        
        # An AgentController only subscribes to its OWN event stream.
        # The is_delegate flag is for the *original* delegation mechanism where a sub-delegate
        # doesn't re-subscribe because its events are part of the parent's stream.
        # Top-level controllers (Planner, Executor) are NOT delegates in that sense.
        if not self.is_delegate: # Only non-sub-delegates subscribe
            # Callback_id should be unique for this controller's subscription to its own stream
            # Using the controller's unique id (self.id) is appropriate here.
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id
            )
            logger.info(f"AgentController {self.id} for agent {self.agent.name} subscribed to its event stream {self.event_stream.agent_name}")

        # state from the previous session, state from a parent agent, or a fresh state
        self.set_initial_state(
            state=initial_state,
            max_iterations=max_iterations,
            confirmation_mode=confirmation_mode,
        )
        self.max_budget_per_task = max_budget_per_task
        self.agent_to_llm_config = agent_to_llm_config if agent_to_llm_config else {}
        self.agent_configs = agent_configs if agent_configs else {}
        self._initial_max_iterations = max_iterations
        self._initial_max_budget_per_task = max_budget_per_task

        # stuck helper
        self._stuck_detector = StuckDetector(self.state)
        self.status_callback = status_callback

        # replay-related
        self._replay_manager = ReplayManager(replay_events)


    async def close(self, set_stop_state=True) -> None:
        if self._closed: return # Avoid double-closing

        logger.info(f"Closing AgentController {self.id} for agent {self.agent.name}...")

        # Handle original delegate type closing
        if self.delegate_controller is not None:
            await self.delegate_controller.close(set_stop_state=set_stop_state) # Pass down set_stop_state
            self.delegate_controller = None # Clear reference
        elif set_stop_state and self.get_agent_state() not in [AgentState.STOPPED, AgentState.ERROR, AgentState.FINISHED, AgentState.REJECTED]:
            # Only set to stopped if not already in a terminal state by its own accord
            await self.set_agent_state_to(AgentState.STOPPED)

        # we made history, now is the time to rewrite it!
        # the final state.history will be used by external scripts like evals, tests, etc.
        # history will need to be complete WITH delegates events
        # like the regular agent history, it does not include:
        # - 'hidden' events, events with hidden=True
        # - backend events (the default 'filtered out' types, types in self.filter_out)
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else self.event_stream.get_latest_event_id() # Use its own stream
        )
        # Ensure history is loaded before trying to access it, especially if it wasn't fully initialized
        if not self.state.history and end_id >= start_id : # Only load if history is empty and there are events
             self._init_history() #This ensures state.history is populated

        self.state.history = list(
            self.event_stream.get_events( # Get events from its own stream
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )

        # unsubscribe from the event stream
        # only the root parent controller subscribes to the event stream
        if not self.is_delegate: # Only non-sub-delegates unsubscribe
            try:
                if not self.event_stream._closed:
                    self.event_stream.unsubscribe(EventStreamSubscriber.AGENT_CONTROLLER, self.id)
                    logger.info(f"AgentController {self.id} for agent {self.agent.name} unsubscribed from its event stream.")
                else:
                    logger.warning(f"AgentController {self.id}: Did not unsubscribe because event stream was already closed.")
            except Exception as e:
                logger.error(f"Error unsubscribing controller {self.id} from stream {self.event_stream.agent_name}: {e}")

        self._closed = True
        logger.info(f"AgentController {self.id} for agent {self.agent.name} closed.")


    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        message = f'[Agent Controller {self.id} ({self.agent.name})] {message}'
        if extra is None: extra = {}
        extra_merged = {'session_id': self.id, 'agent_name': self.agent.name, **extra}
        getattr(logger, level)(message, extra=extra_merged, stacklevel=2)

    def update_state_before_step(self):
        self.state.iteration += 1
        self.state.local_iteration += 1

    async def update_state_after_step(self):
        # update metrics especially for cost. Use deepcopy to avoid it being modified by agent._reset()
        self.state.local_metrics = copy.deepcopy(self.agent.llm.metrics)

    async def _react_to_exception(self, e: Exception):
        # Store the error reason before setting the agent state
        self.state.last_error = f'{type(e).__name__}: {str(e)}'
        logger.error(f"AgentController {self.id} ({self.agent.name}) reacting to exception: {self.state.last_error}", exc_info=True)

        if self.status_callback is not None:
            err_id = ''
            if isinstance(e, AuthenticationError): err_id = 'STATUS$ERROR_LLM_AUTHENTICATION'
            elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)): err_id = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
            elif isinstance(e, InternalServerError): err_id = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
            elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e): err_id = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
            elif isinstance(e, RateLimitError):
                await self.set_agent_state_to(AgentState.RATE_LIMITED)
                return
            if err_id: self.state.last_error = err_id # Overwrite generic error with specific ID for status message
            self.status_callback('error', err_id or f"AGENT_ERROR_{type(e).__name__.upper()[:20]}", self.state.last_error)

        # Set the agent state to ERROR after storing the reason
        await self.set_agent_state_to(AgentState.ERROR)

    def step(self):
        asyncio.create_task(self._step_with_exception_handling())

    async def _step_with_exception_handling(self):
        try:
            await self._step()
        except Exception as e:
            self.log('error', f'Error while running agent ({self.agent.name}): {e}. Traceback: {traceback.format_exc()}')
            reported_error = e
            if not isinstance(e, (Timeout, APIError, BadRequestError, NotFoundError, InternalServerError, AuthenticationError, RateLimitError, LLMContextWindowExceedError)):
                reported_error = RuntimeError(f'There was an unexpected error in {self.agent.name}: {e.__class__.__name__}.')
            await self._react_to_exception(reported_error)

    def should_step(self, event: Event, originating_stream: "EventStreamType") -> bool: # Added originating_stream
        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None: # Original sub-delegate active
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER: return True
            if isinstance(event, MessageAction) and self.get_agent_state() != AgentState.AWAITING_USER_INPUT: return True
            if isinstance(event, AgentDelegateAction): return True # Original delegate action
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction): return True
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            return False
        if isinstance(event, Observation):
            if isinstance(event, AgentDelegateObservation): return True # Result from original sub-delegate
            # For Phase 2: InterAgentDelegateObservation would trigger a step in the original delegator
            if isinstance(event, InterAgentDelegateObservation) and event.original_delegator_agent_name == self.agent.name: return True
            if isinstance(event, NullObservation) and event.cause is not None and event.cause > 0: return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)): return False
            return True
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        # This is the callback for this controller's OWN event stream.
        # originating_stream will be self.event_stream here.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) received event (id={event.id}, type={type(event).__name__}) from its stream {originating_stream.agent_name}")

        # Handle original sub-delegation first
        if self.delegate_controller is not None:
            delegate_state = self.delegate_controller.get_agent_state()
            if delegate_state not in (AgentState.FINISHED, AgentState.ERROR, AgentState.REJECTED):
                # Pass this controller's stream as the originating_stream for the delegate, as its events are part of this flow
                asyncio.get_event_loop().run_until_complete(self.delegate_controller._on_event(event, self.event_stream))
                return
            else:
                asyncio.get_event_loop().run_until_complete(self.end_delegate())
                # After ending a delegate, the parent might need to react to the AgentDelegateObservation.
                # The _on_event call below will handle this if `event` was that observation.

        # Process event for this controller
        asyncio.get_event_loop().run_until_complete(self._on_event(event, originating_stream))

    # Modified signature
    async def _on_event(self, event: Event, originating_stream: "EventStreamType") -> None:
        # Here, originating_stream is expected to be self.event_stream because this controller
        # is only subscribed to its own stream.
        if hasattr(event, 'hidden') and event.hidden: return
        await asyncio.sleep(0.01)

        # if the event is not filtered out, add it to the history
        if not any(isinstance(event, filter_type) for filter_type in self.filter_out):
            self.state.history.append(event)

        if isinstance(event, Action):
            await self._handle_action(event, originating_stream) # Pass originating_stream
        elif isinstance(event, Observation):
            await self._handle_observation(event, originating_stream) # Pass originating_stream

        # should_step also needs originating_stream for context
        if self.should_step(event, originating_stream):
            self.step()

    # Modified signature
    async def _handle_action(self, action: Action, originating_stream: "EventStreamType") -> None:
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction): await self.set_agent_state_to(action.agent_state)
        elif isinstance(action, MessageAction): await self._handle_message_action(action, originating_stream)
        elif isinstance(action, AgentDelegateAction): # Original sub-delegation
            await self.start_delegate(action) # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and 'task' in action.inputs:
                 self.event_stream.add_event(MessageAction(content='TASK: ' + action.inputs['task']), EventSource.USER)
                 await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            self.log('info', f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action
            # Plan actions require user response, so set state to awaiting input
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction  
        elif isinstance(action, PlanResponseAction):
            self.log('info', f"Plan response received: {action.response_type}")
            # Clear the pending plan action
            self._pending_plan_action = None
            
            if action.response_type == 'confirmed':
                self.log('info', "Plan confirmed by user, resuming execution")
            elif action.response_type == 'rejected':
                self.log('info', f"Plan rejected by user with feedback: {action.feedback}")
                            
            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction - let ConversationMemory handle it
            return

        # PHASE 2: Handle DelegateToExistingAgentAction
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = action.task_input or {} # Ensure it's a dict
            self.log('info', f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}")
            self._waiting_on_delegate = True
            target_stream = self.other_agent_streams.get(target_agent_name)
            if target_stream:
                # Construct a message for the target agent
                # Include original delegator name and a clear task description
                # Using a structured approach like JSON within the content might be more robust
                # For now, prefix and simple concatenation.
                task_description = task_input_for_target.get('task', str(task_input_for_target))
                
                # Create the payload for the inter-agent task message
                inter_agent_task_payload = {
                    "original_delegator_agent_name": self.agent.name,
                    "task_details": task_input_for_target # Pass the whole dict
                }
                # Serialize the payload to a string (e.g., JSON) to embed in MessageAction content
                try:
                    content_for_target = f"{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}"
                except TypeError as e:
                    self.log('error', f"Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}")
                    self.event_stream.add_event(ErrorObservation(content=f"Failed to serialize task for {target_agent_name}: {e}"), EventSource.AGENT)
                    return

                delegated_task_action = MessageAction(content=content_for_target)
                
                target_stream.add_event(delegated_task_action, EventSource.USER) # Source is AGENT as this controller initiates it
                self.log('info', f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).")
                
                # Log a thought or observation in the current agent's (Planner's) stream
                think_content = f"Delegated task to {target_agent_name}. Details: {task_description[:100]}{'...' if len(task_description)>100 else ''}"
                self.log('info', f"Think_content")                
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)
                # Optionally, change state to AWAITING_DELEGATE_RESPONSE or similar
                # await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT) # Or a new custom state
            else:
                error_msg = f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                self.log('error', error_msg)
                self.event_stream.add_event(ErrorObservation(content=error_msg, cause=action.id), EventSource.AGENT)
            return

        elif isinstance(action, AgentFinishAction):
            # Check if this agent was working on a task delegated by another top-level agent
            if self.state.delegated_by_agent_name:
                self.log('info', f"Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.")
                original_delegator_stream = self.other_agent_streams.get(self.state.delegated_by_agent_name)
                if original_delegator_stream:
                    inter_agent_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {},
                        content=f"Task completed by {self.agent.name}. Outputs: {action.outputs}"
                    )
                    inter_agent_obs._cause = action.id # Link to the FinishAction
                    original_delegator_stream.add_event(inter_agent_obs, EventSource.AGENT)
                    self.log('info', f"Sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name}'s stream.")
                else:
                    self.log('error', f"Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results.")
                
                # Reset the delegation marker for this agent's state
                self.state.delegated_by_agent_name = None 
            
            # Proceed with normal finish for this agent's controller
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            # await self.set_agent_state_to(AgentState.FINISHED)
        elif isinstance(action, AgentRejectAction):
            # Similar logic for rejection if it was an inter-agent task
            if self.state.delegated_by_agent_name:
                self.log('info', f"Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.")
                original_delegator_stream = self.other_agent_streams.get(self.state.delegated_by_agent_name)
                if original_delegator_stream:
                    # Create a specific observation or use ErrorObservation for rejection feedback
                    rejection_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {"error": "Task rejected by delegate"},
                        content=f"Task rejected by {self.agent.name}. Reason: {action.outputs.get('reason', 'No specific reason given.')}"
                    )
                    rejection_obs._cause = action.id
                    original_delegator_stream.add_event(rejection_obs, EventSource.AGENT)
                    self.log('info', f"Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name}'s stream.")
                self.state.delegated_by_agent_name = None

            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)

    # Modified signature
    async def _handle_observation(self, observation: Observation, originating_stream: "EventStreamType") -> None:
        # originating_stream is this controller's own stream.
        obs_to_print = copy.deepcopy(observation)
        # Ensure agent and llm config are available before trying to access max_message_chars
        if self.agent and self.agent.llm and self.agent.llm.config and \
           len(obs_to_print.content) > self.agent.llm.config.max_message_chars:
            obs_to_print.content = truncate_content(obs_to_print.content, self.agent.llm.config.max_message_chars)
        # Use info level if LOG_ALL_EVENTS is set
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(obs_to_print), extra={'msg_type': 'OBSERVATION'})

        if observation.llm_metrics: self.agent.llm.metrics.merge(observation.llm_metrics)

        # this happens for runnable actions and microagent actions
        if self._pending_action and self._pending_action.id == observation.cause:
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION: return
            self._pending_action = None
            if self.state.agent_state == AgentState.USER_CONFIRMED: await self.set_agent_state_to(AgentState.RUNNING)
            if self.state.agent_state == AgentState.USER_REJECTED: await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return
        elif isinstance(observation, ErrorObservation):
            if self.state.agent_state == AgentState.ERROR: self.state.metrics.merge(self.state.local_metrics)

        # PHASE 2: Handle InterAgentDelegateObservation if this controller was the original delegator
        elif isinstance(observation, InterAgentDelegateObservation):
            # This controller (e.g., Planner) is receiving a result from an agent it delegated to (e.g., Executor)
            if observation.original_delegator_agent_name == self.agent.name:
                self.log('info', f"Received InterAgentDelegateObservation from {observation.delegated_agent_name}. Outputs: {observation.outputs}")
                # The observation is already in history via _on_event.
                # The Planner agent will see this in its next step.
                # Ensure Planner is in a state to process this.
                self._waiting_on_delegate = False
                if self.get_agent_state() != AgentState.RUNNING:
                    await self.set_agent_state_to(AgentState.RUNNING) 
            # else: This observation is for some other delegator, this controller instance ignores it.
            # This should not happen if events are correctly routed only to the relevant controller's on_event.

    # Modified signature
    async def _handle_message_action(self, action: MessageAction, originating_stream: "EventStreamType") -> None:
        # First, check if this is an inter-agent task, regardless of source
        is_delegated_task = action.content and action.content.startswith(INTER_AGENT_TASK_PREFIX)
        recall_query = action.content

        if is_delegated_task:
            self.log('info', f"Received an inter-agent task: {action.content}")
            try:
                payload_str = action.content[len(INTER_AGENT_TASK_PREFIX):]
                payload = json.loads(payload_str)
                original_delegator = payload.get("original_delegator_agent_name")
                task_details = payload.get("task_details")

                if original_delegator and task_details:
                    self.state.delegated_by_agent_name = original_delegator
                    # Extract a better query for the recall action
                    recall_query = task_details.get("task", action.content)
                    self.log('info', f"Task delegated from {original_delegator}. Details: {task_details}. Setting agent to RUNNING.")
                    self.event_stream.add_event(AgentThinkObservation(content=f"Received delegated task from {original_delegator}. Task: {str(task_details)[:100]}..."), EventSource.AGENT)
                    if self.get_agent_state() != AgentState.RUNNING:
                        await self.set_agent_state_to(AgentState.RUNNING)
                else:
                    self.log('error', f"Malformed inter-agent task payload: {payload_str}")
                    self.event_stream.add_event(ErrorObservation(content="Malformed inter-agent task received."), EventSource.AGENT)

            except (json.JSONDecodeError, TypeError) as e:
                self.log('error', f"Failed to decode or process JSON from inter-agent task: {action.content}. Error: {e}")
                self.event_stream.add_event(ErrorObservation(content="Failed to decode or process inter-agent task message."), EventSource.AGENT)

        # Second, decide if a recall is needed based on the source
        if action.source == EventSource.USER:
            log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
            self.log(log_level, str(action), extra={'msg_type': 'ACTION', 'event_source': EventSource.USER})
            
            # Extend max iterations when the user sends a message (only in non-headless mode)
            if self._initial_max_iterations is not None and not self.headless_mode:
                self.state.max_iterations = (
                    self.state.iteration + self._initial_max_iterations
                )
                if self.state.traffic_control_state in (TrafficControlState.THROTTLING, TrafficControlState.PAUSED):
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                self.log('debug', f'Extended max iterations to {self.state.max_iterations}')

            # Determine recall type
            first_user_msg = self._first_user_message(originating_stream)
            is_first = action.id == first_user_msg.id if first_user_msg else False
            recall_type = (
                RecallType.WORKSPACE_CONTEXT
                if is_first
                else RecallType.KNOWLEDGE
            )

            # Trigger recall
            recall_action = RecallAction(query=recall_query, recall_type=recall_type)
            self._pending_action = recall_action
            self.event_stream.add_event(recall_action, EventSource.USER)

            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)

        elif action.source == EventSource.AGENT:
            # If it was a delegated task, we already handled it.
            # Now handle regular agent-to-self messages that are NOT delegated tasks.
            if self._waiting_on_delegate and action.wait_for_response:
                action.wait_for_response = False    # ← neutralise the flag
            
            if not is_delegated_task:
                recall_action = RecallAction(query=action.content, recall_type=RecallType.KNOWLEDGE)
                self._pending_action = recall_action
                self.event_stream.add_event(recall_action, EventSource.AGENT)

            # Handle wait_for_response for all agent messages
            if action.wait_for_response:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)

    def _reset(self) -> None:
        # Runnable actions need an Observation
        # make sure there is an Observation with the tool call metadata to be recognized by the agent
        # otherwise the pending action is found in history, but it's incomplete without an obs with tool result
        if self._pending_action and hasattr(self._pending_action, 'tool_call_metadata'):
            # find out if there already is an observation with the same tool call metadata
            found_observation = False
            for event_item in self.state.history:
                if (
                    isinstance(event_item, Observation)
                    and event_item.tool_call_metadata
                    == self._pending_action.tool_call_metadata
                ):
                    found_observation = True; break
            # make a new ErrorObservation with the tool call metadata
            if not found_observation:
                obs = ErrorObservation(content='The action has not been executed.')
                obs.tool_call_metadata = self._pending_action.tool_call_metadata
                obs._cause = self._pending_action.id # type: ignore[attr-defined]
                self.event_stream.add_event(obs, EventSource.AGENT) # Add to its own stream

        # NOTE: RecallActions don't need an ErrorObservation upon reset, as long as they have no tool calls

        # reset the pending action, this will be called when the agent is STOPPED or ERROR
        self._pending_action = None
        self._pending_plan_action = None  # NEW: Reset pending plan action
        self.agent.reset()
        # Reset inter-agent delegation state upon a full reset for this controller
        self.state.delegated_by_agent_name = None


    async def set_agent_state_to(self, new_state: AgentState) -> None:
        if new_state == self.state.agent_state: return
        self.log('info', f'Setting agent({self.agent.name}) state from {self.state.agent_state} to {new_state}')

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            # sync existing metrics BEFORE resetting the agent
            await self.update_state_after_step()
            self.state.metrics.merge(self.state.local_metrics)
            self._reset()
        elif new_state == AgentState.RUNNING and self.state.agent_state == AgentState.PAUSED and \
                 self.state.traffic_control_state == TrafficControlState.THROTTLING:
            # user intends to interrupt traffic control and let the task resume temporarily
            self.state.traffic_control_state = TrafficControlState.PAUSED
            # User has chosen to deliberately continue - lets double the max iterations
            if self.state.iteration is not None and self.state.max_iterations is not None and \
               self._initial_max_iterations is not None and not self.headless_mode:
                if self.state.iteration >= self.state.max_iterations: self.state.max_iterations += self._initial_max_iterations

            if self.state.metrics.accumulated_cost is not None and self.max_budget_per_task is not None and \
               self._initial_max_budget_per_task is not None:
                if self.state.metrics.accumulated_cost >= self.max_budget_per_task: self.max_budget_per_task += self._initial_max_budget_per_task
        elif self._pending_action is not None and new_state in (AgentState.USER_CONFIRMED, AgentState.USER_REJECTED):
            if hasattr(self._pending_action, 'thought'): self._pending_action.thought = '' 
            confirmation_status = ActionConfirmationStatus.CONFIRMED if new_state == AgentState.USER_CONFIRMED else ActionConfirmationStatus.REJECTED
            # Ensure confirmation_state attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, 'confirmation_state'):
                self._pending_action.confirmation_state = confirmation_status 
            # Ensure _id attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, '_id'):
                 self._pending_action._id = None 
            self.event_stream.add_event(self._pending_action, EventSource.AGENT) # Add to its own stream

        self.state.agent_state = new_state

        # Create observation with reason field if it's an error state
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        # Add AgentStateChangedObservation to its own stream
        self.event_stream.add_event(AgentStateChangedObservation('', self.state.agent_state, reason), EventSource.ENVIRONMENT)

    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # This is for the original AgentDelegateAction (sub-tasking within the same controller context conceptually)
    async def start_delegate(self, action: AgentDelegateAction) -> None:
        logger.info(f"Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent}")
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            logger.error(f'Failed to get agent class for sub-delegate {action.agent}: {e}')
            self.event_stream.add_event(ErrorObservation(content=f'Failed to sub-delegate to agent {action.agent}: {e}'), EventSource.AGENT)
            return

        try:
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            llm_config = self.agent_to_llm_config.get(action.agent, self.agent.llm.config)
            llm = LLM(config=llm_config, retry_listener=self._notify_on_llm_retry)

            delegate_agent_instance_args = {'llm': llm, 'config': agent_config}
            if action.role:
                try: delegate_agent_instance = agent_cls(**delegate_agent_instance_args, role=action.role)
                except TypeError:
                    logger.warning(f"Agent class {agent_cls.__name__} does not accept 'role'. Creating without it for sub-delegation.")
                    delegate_agent_instance = agent_cls(**delegate_agent_instance_args)
            else:
                delegate_agent_instance = agent_cls(**delegate_agent_instance_args)

            # Sub-delegate state
            delegate_state = State(
                session_id=self.id, # Sub-delegate shares session_id concept for state file, but operates on parent's stream
                agent_name=delegate_agent_instance.name, # Set agent name for sub-delegate's state
                inputs=action.inputs or {},
                local_iteration=0,
                iteration=self.state.iteration, # Global iteration continues
                max_iterations=self.state.max_iterations,
                delegate_level=self.state.delegate_level + 1,
                metrics=self.state.metrics, # Shared global metrics
                # Sub-delegate starts from the current tip of the PARENT'S stream
                start_id=self.event_stream.get_latest_event_id() + 1,
            )

            # Create the sub-delegate controller. It uses the PARENT'S event stream.
            # Its is_delegate=True flag prevents it from re-subscribing.
            self.delegate_controller = AgentController(
                sid=f"{self.id}-subdelegate-{action.agent.replace('Agent','')}-{delegate_state.delegate_level}", # Unique ID for sub-delegate controller
                agent=delegate_agent_instance,
                event_stream=self.event_stream, # IMPORTANT: Sub-delegate uses parent's stream
                max_iterations=self.state.max_iterations,
                max_budget_per_task=self.max_budget_per_task,
                agent_to_llm_config=self.agent_to_llm_config,
                agent_configs=self.agent_configs,
                initial_state=delegate_state,
                is_delegate=True, # Mark as a sub-delegate
                headless_mode=self.headless_mode,
                status_callback=self.status_callback,
                other_agent_streams=self.other_agent_streams # Pass along for consistency, though sub-delegate might not use it
            )
            self.delegate_controller.parent_controller = self # Link back to parent
            logger.info(f"Controller {self.id} successfully created sub-delegate controller: {self.delegate_controller.id} for agent {delegate_agent_instance.name}")

        except Exception as e:
            logger.error(f'Failed to create sub-delegate agent controller for {action.agent}: {e}', exc_info=True)
            self.event_stream.add_event(ErrorObservation(content=f'Failed to create sub-delegate for {action.agent}: {e}'), EventSource.AGENT)
            self.delegate_controller = None # Ensure it's None on failure

    # For original AgentDelegateAction (sub-tasking)
    async def end_delegate(self) -> None:
        if self.delegate_controller is None:
            logger.warning(f"Controller {self.id} ({self.agent.name}) attempted to end sub-delegate, but no sub-delegate exists.")
            return

        delegate_agent_name = self.delegate_controller.agent.name if self.delegate_controller.agent else "UnknownSubDelegate"
        delegate_final_state = self.delegate_controller.get_agent_state()
        logger.info(f"Controller {self.id} ({self.agent.name}) ending sub-delegate ({delegate_agent_name}) with state: {delegate_final_state}")
        # sync iteration counter
        self.state.iteration = self.delegate_controller.state.iteration
        # graceful close of delegate controller
        try:
            await self.delegate_controller.close(set_stop_state=False) # Don't let delegate set its own final STOPPED state, parent controls flow
        except Exception as e: logger.error(f'Error closing sub-delegate: {e}')

        obs_content = f"Sub-delegate {delegate_agent_name} finished."
        delegate_outputs = {}
        if self.delegate_controller.state: # Check if state exists
            delegate_outputs = self.delegate_controller.state.outputs or {}
            if delegate_outputs:
                obs_content += f" Outputs: {delegate_outputs}"

        # Observation goes to the parent's (this controller's) stream
        obs = AgentDelegateObservation(outputs=delegate_outputs, content=obs_content)
        obs._cause = self.delegate_controller.state.history[-1].id if self.delegate_controller.state.history else None # Link to last action of delegate

        # Reset sub-delegate refs *before* processing the observation that might trigger a new step
        self.delegate_controller = None
        # Parent controller processes the observation from the sub-delegate
        await self._on_event(obs, self.event_stream)
        logger.info(f"Controller {self.id} ({self.agent.name}) processed sub-delegate completion. Parent can resume.")

    async def _step(self) -> None:
        if self.get_agent_state() != AgentState.RUNNING or self._waiting_on_delegate: return
        
        if self._pending_action: return

        self.log('info', f'LEVEL {self.state.delegate_level} LOCAL_STEP {self.state.local_iteration} GLOBAL_STEP {self.state.iteration}', extra={'msg_type': 'STEP'})

        stop_step = False
        if self.state.iteration >= self.state.max_iterations:
            stop_step = await self._handle_traffic_control('iteration', self.state.iteration, self.state.max_iterations)
        if self.max_budget_per_task is not None and self.state.metrics.accumulated_cost > self.max_budget_per_task:
            stop_step = await self._handle_traffic_control('budget', self.state.metrics.accumulated_cost, self.max_budget_per_task)
        if stop_step:
            logger.warning(f"Agent {self.agent.name} stopping due to traffic control.")
            return

        if self._is_stuck():
            await self._react_to_exception(AgentStuckInLoopError(f'Agent {self.agent.name} got stuck in a loop'))
            return

        self.update_state_before_step()
        action_from_agent: Action = NullAction()

        if self._replay_manager.should_replay():
            # in replay mode, we don't let the agent to proceed
            # instead, we replay the action from the replay trajectory
            action_from_agent = self._replay_manager.step()
        else:
            try:
                action_from_agent = self.agent.step(self.state)
                if action_from_agent is None: raise LLMNoActionError('No action was returned by agent.step')
                setattr(action_from_agent, '_source', EventSource.AGENT) # Ensure source is set
            except (
                LLMMalformedActionError,
                LLMNoActionError,
                LLMResponseError,
                FunctionCallValidationError,
                FunctionCallNotExistsError,
            ) as e:
                self.event_stream.add_event(
                    ErrorObservation(content=str(e)),
                    EventSource.AGENT,
                )
                return
            except (ContextWindowExceededError, BadRequestError, OpenAIError) as e:
                # FIXME: this is a hack until a litellm fix is confirmed
                # Check if this is a nested context window error
                # We have to rely on string-matching because LiteLLM doesn't consistently
                # wrap the failure in a ContextWindowExceededError
                error_str = str(e).lower()
                if (
                    'contextwindowexceedederror' in error_str
                    or 'prompt is too long' in error_str
                    or 'input length and `max_tokens` exceed context limit' in error_str
                    or isinstance(e, ContextWindowExceededError)
                ):
                    if self.agent.config and self.agent.config.enable_history_truncation:
                        self._handle_long_context_error()
                        return
                    else: raise LLMContextWindowExceedError(message=str(e)) # Raise with original message
                else: raise e

        if hasattr(action_from_agent, 'runnable') and action_from_agent.runnable:
            if self.state.confirmation_mode and type(action_from_agent) in (CmdRunAction, IPythonRunCellAction):
                if hasattr(action_from_agent, 'confirmation_state'):
                    action_from_agent.confirmation_state = ActionConfirmationStatus.AWAITING_CONFIRMATION
            self._pending_action = action_from_agent

        if not isinstance(action_from_agent, NullAction):
            if hasattr(action_from_agent, 'confirmation_state') and action_from_agent.confirmation_state == ActionConfirmationStatus.AWAITING_CONFIRMATION:
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)

            # Create and log metrics for frontend display
            self._prepare_metrics_for_frontend(action_from_agent)

            self.event_stream.add_event(action_from_agent, getattr(action_from_agent, '_source', EventSource.AGENT))

        await self.update_state_after_step()

        log_level = 'info' if LOG_ALL_EVENTS else 'debug'
        self.log(log_level, str(action_from_agent), extra={'msg_type': 'ACTION'})

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        if self.status_callback: self.status_callback('info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries}')

    async def _handle_traffic_control(self, limit_type: str, current_value: float, max_value: float) -> bool:
        """Handles agent state after hitting the traffic control limit.

        Args:
            limit_type (str): The type of limit that was hit.
            current_value (float): The current value of the limit.
            max_value (float): The maximum value of the limit.
        """
        stop_step = False
        if self.state.traffic_control_state == TrafficControlState.PAUSED:
            self.log('debug', 'Hitting traffic control, temporarily resume upon user request')
            self.state.traffic_control_state = TrafficControlState.NORMAL
        else:
            self.state.traffic_control_state = TrafficControlState.THROTTLING
            current_str, max_str = (str(int(current_value)), str(int(max_value))) if limit_type == 'iteration' else (f'{current_value:.2f}', f'{max_value:.2f}')
            error_message = f'Agent {self.agent.name} reached maximum {limit_type}. Current: {current_str}, Max: {max_str}.'
            if self.headless_mode: error_message += ' (headless mode)'
            await self._react_to_exception(RuntimeError(error_message))
            stop_step = True
        return stop_step

    def get_state(self) -> State:
        """Returns the current running state object.

        Returns:
            State: The current state object.
        """
        return self.state

    def set_initial_state(self, state: State | None, max_iterations: int, confirmation_mode: bool = False) -> None:
        """Sets the initial state for the agent, either from the previous session, or from a parent agent, or by creating a new one.

        Args:
            state: The state to initialize with, or None to create a new state.
            max_iterations: The maximum number of iterations allowed for the task.
            confirmation_mode: Whether to enable confirmation mode.
        """
        # state can come from:
        # - the previous session, in which case it has history
        # - from a parent agent, in which case it has no history
        # - None / a new state

        # If state is None, we create a brand new state and still load the event stream so we can restore the history
        if state is None:
            self.state = State(
                session_id=self.id, # Use controller's unique ID as session_id for its state
                agent_name=self.agent.name, # Set agent_name here
                inputs={},
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
            )
            self.state.start_id = 0
            self.log('debug', f'Created new state for {self.agent.name}. start_id: {self.state.start_id}')
        else:
            self.state = state
            # Ensure agent_name is set, especially if restoring a state from an older version
            if not hasattr(self.state, 'agent_name') or not self.state.agent_name:
                 self.state.agent_name = self.agent.name 
            if self.state.start_id <= -1: self.state.start_id = 0
            self.log('debug', f'Restored state for {self.agent.name}. Initializing history from event {self.state.start_id}')
        
        # Ensure new fields from State are present if loading older pickled state
        if not hasattr(self.state, 'delegated_by_agent_name'):
            self.state.delegated_by_agent_name = None

        # Always load from the event stream to avoid losing history
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed: logger.warning(f"Getting trajectory for controller {self.id} ({self.agent.name}) that isn't closed. History might be incomplete.")
        return [event_to_trajectory(event, include_screenshots) for event in self.state.history]

    def _init_history(self) -> None:
        """Initializes the agent's history from the event stream.

        The history is a list of events that:
        - Excludes events of types listed in self.filter_out
        - Excludes events with hidden=True attribute
        - For delegate events (between AgentDelegateAction and AgentDelegateObservation):
            - Excludes all events between the action and observation
            - Includes the delegate action and observation themselves

        The history is loaded in two parts if truncation_id is set:
        1. First user message from start_id onwards
        2. Rest of history from truncation_id to the end

        Otherwise loads normally from start_id.
        """
        # define range of events to fetch
        # delegates start with a start_id and initially won't find any events
        # otherwise we're restoring a previous session
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use this controller's specific event_stream
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = self.state.end_id if self.state.end_id >= 0 else latest_event_id_on_stream
        
        # Additional check: if latest_event_id_on_stream is -1 (empty stream), end_id should reflect that.
        if latest_event_id_on_stream == -1 : # Event.INVALID_ID is -1
            end_id = -1 # Ensure end_id is also -1 for an empty stream

        # sanity check
        if start_id > end_id + 1 and end_id != -1 : # Allow start_id=0, end_id=-1 for empty stream
            self.log('warning', f'start_id {start_id} > end_id+1 ({end_id+1}). History will be empty for {self.agent.name}.')
            self.state.history = []
            return

        events: list[Event] = []

        # If we have a truncation point, get first user message and then rest of history
        if hasattr(self.state, 'truncation_id') and self.state.truncation_id > 0:
            # Find first user message from stream
            first_user_msg = self._first_user_message(self.event_stream) # Use its own stream
            if first_user_msg: events.append(first_user_msg)

            # the rest of the events are from the truncation point
            start_id = self.state.truncation_id

        # Only attempt to get events if there are any to get
        if end_id >= start_id:
            events.extend(list(self.event_stream.get_events(
                start_id=start_id, end_id=end_id, reverse=False,
                filter_out_type=self.filter_out, filter_hidden=True
            )))

        # Filter out events between original AgentDelegateAction/Observation pairs
        # This logic applies to sub-delegation history within this controller's context.
        delegate_ranges: list[tuple[int, int]] = []
        delegate_action_ids: list[int] = []  # stack of unmatched delegate action IDs

        for evt in events:
            if isinstance(evt, AgentDelegateAction): delegate_action_ids.append(evt.id)
            elif isinstance(evt, AgentDelegateObservation) and delegate_action_ids:
                # Match with most recent unmatched delegate action
                delegate_ranges.append((delegate_action_ids.pop(), evt.id))

        if delegate_ranges:
            processed_events: list[Event] = []
            event_idx = 0
            for delegate_start_id, delegate_end_id in sorted(delegate_ranges):
                # Add events before delegate range
                while event_idx < len(events) and events[event_idx].id < delegate_start_id:
                    processed_events.append(events[event_idx]); event_idx += 1
                # Add the delegate action itself
                if event_idx < len(events) and events[event_idx].id == delegate_start_id:
                    processed_events.append(events[event_idx]); event_idx += 1
                # Skip events within the delegate range until the observation
                while event_idx < len(events) and events[event_idx].id < delegate_end_id:
                    event_idx += 1
                # Add the delegate observation itself
                if event_idx < len(events) and events[event_idx].id == delegate_end_id:
                    processed_events.append(events[event_idx]); event_idx += 1
            # Add any remaining events after last delegate range
            processed_events.extend(events[event_idx:])
            self.state.history = processed_events
        else:
            self.state.history = events

        # If history is not empty, ensure start_id is consistent with the first event in history.
        # This is crucial if truncation or filtering changed the effective start.
        if self.state.history:
            self.state.start_id = self.state.history[0].id
        elif start_id == 0 and end_id == -1: # Empty stream originally
             self.state.start_id = 0
        # else: start_id remains as is if history is empty due to filtering or non-zero start on empty section

        logger.debug(f"History initialized for {self.agent.name} with {len(self.state.history)} events. Effective start_id: {self.state.start_id}")


    def _handle_long_context_error(self) -> None:
        # When context window is exceeded, keep roughly half of agent interactions
        self.state.history = self._apply_conversation_window(self.state.history)

        # Save the ID of the first event in our truncated history for future reloading
        if self.state.history: self.state.start_id = self.state.history[0].id

        # Add an error event to trigger another step by the agent
        # Add to this controller's own stream
        self.event_stream.add_event(
            AgentCondensationObservation(
                content='Trimming prompt to meet context window limitations'
            ),
            EventSource.AGENT,
        )

    def _apply_conversation_window(self, events: list[Event]) -> list[Event]:
        """Cuts history roughly in half when context window is exceeded.

        It preserves action-observation pairs and ensures that the first user message is always included.

        The algorithm:
        1. Cut history in half
        2. Check first event in new history:
           - If Observation: find and include its Action
           - If MessageAction: ensure its related Action-Observation pair isn't split
        3. Always include the first user message

        Args:
            events: List of events to filter

        Returns:
            Filtered list of events keeping newest half while preserving pairs
        """
        if not events: return events

        # Find first user message - we'll need to ensure it's included
        # Use this controller's own stream
        first_user_msg = self._first_user_message(self.event_stream)

        # cut in half
        mid_point = max(1, len(events) // 2)
        kept_events = events[mid_point:]

        # Handle first event in truncated history
        if kept_events:
            i = 0
            while i < len(kept_events):
                first_event = kept_events[i]
                if isinstance(first_event, Observation) and first_event.cause:
                    # Find its action and include it
                    matching_action = next((e for e in reversed(events[:mid_point]) if isinstance(e, Action) and e.id == first_event.cause), None)
                    if matching_action: kept_events = [matching_action] + kept_events
                    else:
                        self.log('warning', f'Found Observation without matching Action at id={first_event.id} during truncation for {self.agent.name}.')
                        # drop this observation
                        kept_events = kept_events[1:]
                    break

                elif isinstance(first_event, MessageAction) or (isinstance(first_event, Action) and first_event.source == EventSource.USER):
                    # if it's a message action or a user action, keep it and continue to find the next event
                    i += 1; continue

                else: break # AGENT action, good starting point

        # Save where to continue from in next reload
        if kept_events: self.state.truncation_id = kept_events[0].id

        # Ensure first user message is included
        if first_user_msg and first_user_msg not in kept_events: kept_events = [first_user_msg] + kept_events

        # start_id points to first user message
        if first_user_msg: self.state.start_id = first_user_msg.id

        return kept_events

    def _is_stuck(self) -> bool:
        """Checks if the agent or its delegate is stuck in a loop.

        Returns:
            bool: True if the agent is stuck, False otherwise.
        """
        # check if delegate stuck
        if self.delegate_controller and self.delegate_controller._is_stuck(): return True # Original sub-delegate

        return self._stuck_detector.is_stuck(self.headless_mode)

    def _prepare_metrics_for_frontend(self, action: Action) -> None:
        """Create a minimal metrics object for frontend display and log it.

        To avoid performance issues with long conversations, we only keep:
        - accumulated_cost: The current total cost
        - latest token_usage: Token statistics from the most recent API call

        Args:
            action: The action to attach metrics to
        """
        metrics = Metrics(model_name=self.agent.llm.metrics.model_name)
        metrics.accumulated_cost = self.agent.llm.metrics.accumulated_cost
        if self.agent.llm.metrics.token_usages:
            latest_usage = self.agent.llm.metrics.token_usages[-1]
            metrics.add_token_usage(
                prompt_tokens=latest_usage.prompt_tokens, completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens, cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id
            )
        action.llm_metrics = metrics

        # Log the metrics information for frontend display
        log_usage: TokenUsage | None = (
            metrics.token_usages[-1] if metrics.token_usages else None
        )
        self.log('debug', f'Action metrics - cost: {metrics.accumulated_cost}, tokens (p/c/cr/cw): '
                       f'{log_usage.prompt_tokens if log_usage else 0}/{log_usage.completion_tokens if log_usage else 0}/'
                       f'{log_usage.cache_read_tokens if log_usage else 0}/{log_usage.cache_write_tokens if log_usage else 0}',
                       extra={'msg_type': 'METRICS'})

    def __repr__(self):
        return f'AgentController(id={self.id}, agent={self.agent.name}, event_stream_agent={self.event_stream.agent_name})'

    def _is_awaiting_observation(self):
        # This logic might need refinement for multi-agent if it looks at global stream state
        # For now, assumes it checks its own stream context
        for event_item in self.event_stream.get_events(reverse=True, end_id=self.event_stream.get_latest_event_id()): # Check its own stream
            if isinstance(event_item, AgentStateChangedObservation): return event_item.agent_state == AgentState.RUNNING
        return False

    # Modified to accept stream for context
    def _first_user_message(self, stream_to_check: "EventStreamType") -> MessageAction | None:
        """Get the first user message for this agent.

        For regular agents, this is the first user message from the beginning (start_id=0).
        For delegate agents, this is the first user message after the delegate's start_id.

        Returns:
            MessageAction | None: The first user message, or None if no user message found
        """
        # This method should ideally check the specific stream associated with this controller
        # The cached message should also be invalidated if the stream context changes, though here it won't.
        # For simplicity, we don't cache here to always get fresh from the given stream.
        # Ensure state.start_id is valid before using it
        current_start_id = self.state.start_id if self.state.start_id >=0 else 0
        return next((e for e in stream_to_check.get_events(start_id=current_start_id) \
                       if isinstance(e, MessageAction) and e.source == EventSource.USER), None)
'''

# openhands\server\listen_socket.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket connection handler with robust user_id extraction and better error handling]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
    get_supabase,
)
from openhands.storage.conversation.conversation_validator import (
    create_conversation_validator,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests with improved user validation."""
    try:
        # Log connection attempt
        logger.debug(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # ENHANCED USER ID EXTRACTION - Try multiple sources
        user_id = None
        
        # 1. Try from query params first (most direct)
        if 'user_id' in query_params:
            user_id = query_params.get('user_id', [None])[0]
            logger.debug(f"Using user_id from query params: {user_id}")
            
        # 2. Try from cookies/headers if not found
        if not user_id:
            logger.debug("No user_id in query params, checking Authorization header")
            auth_header = environ.get('HTTP_AUTHORIZATION', '')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.replace('Bearer ', '')
                try:
                    # Try to extract user from token
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            logger.debug(f"Extracted user_id from Authorization header: {user_id}")
                except Exception as e:
                    logger.warning(f"Failed to extract user_id from Authorization header: {e}")
        
        # 3. Fall back to traditional validation as last resort
        if not user_id:
            logger.debug("No user_id from params or headers, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = create_conversation_validator()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated from any source')
            raise ConnectionRefusedError('User ID required')

        logger.debug(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.debug(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        if event_stream is None:
            raise ConnectionRefusedError('Failed to join conversation')
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.debug(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.debug(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)
'''


