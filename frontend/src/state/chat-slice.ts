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

interface ChatMessage extends Message {
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  planData?: { phases: Array<{ phase_title: string; phase_details: string }> };
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  apiValuesData?: { instructions: string; requiredValues: string[] };
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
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
      const translationID = `ACTION_MESSAGE${actionID.toUpperCase()}`;
      let text = "";
      if (actionID === "run") {
        text = `Command:\n\`${action.payload.args.command}\``;
      } else if (actionID === "run_ipython") {
        text = `\`\`\`\n${action.payload.args.code}\n\`\`\``;
      } else if (actionID === "write") {
        const args = action.payload.args as any;
        let content = args.content || "";
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...`;
        }
        text = `${args.path || ""}\n${content}`;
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
        action: { payload: action.payload, type: 'action' },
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
      const translationID = `OBSERVATION_MESSAGE${observationID.toUpperCase()}`;
      const causeID = observation.payload.cause;
      const causeMessage = state.messages.find(
        (message) => message.eventID === causeID,
      ) as ChatMessage | undefined;
      if (!causeMessage) {
        return;
      }
      
      // Ensure extras includes the path for observation translations
      let observationWithPath = observation.payload;
      if (observationID === "read" || observationID === "write" || observationID === "edit") {
        // For file operations, ensure the path is available in extras
        if (!observationWithPath.extras) {
          observationWithPath.extras = {};
        }
        // Get the path from the action if not already in extras
        if (!observationWithPath.extras.path && causeMessage.action?.payload?.args?.path) {
          observationWithPath.extras.path = causeMessage.action.payload.args.path;
        }
      }
      
      causeMessage.translationID = translationID;
      causeMessage.observation = { payload: observationWithPath, type: 'observation' };
      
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
      }

      if (observationID === "run" || observationID === "run_ipython") {
        let { content } = observation.payload;
        if (content.length > MAX_CONTENT_LENGTH) {
          content = `${content.slice(0, MAX_CONTENT_LENGTH)}...`;
        }
        content = `${
          causeMessage.content
        }\n\nOutput:\n\`\`\`\n${content.trim() || "[Command finished execution with no output]"}\n\`\`\``;
        causeMessage.content = content;
      } else if (observationID === "read") {
        causeMessage.content = `\`\`\`\n${observation.payload.content}\n\`\`\``;
      } else if (observationID === "edit") {
        if (causeMessage.success) {
          causeMessage.content = `\`\`\`diff\n${observation.payload.extras.diff}\n\`\`\``;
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