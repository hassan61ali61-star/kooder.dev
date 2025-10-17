import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Message } from "#/message";

import { ActionSecurityRisk } from "#/state/security-analyzer-slice";
import {
  OpenHandsObservation,
  CommandObservation,
  IPythonObservation,
  RecallObservation,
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
  "recall",
  "call_tool_mcp",
  "mcp",
  "task_tracking",
  "think",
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
      } else if (actionID === "recall") {
        // skip recall actions
        return;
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
      } else if (observationID === "task_tracking") {
        // Add this new case
        causeMessage.success = true;
        causeMessage.content = observation.payload.content || "[Task tracking updated]";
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
      
      // 🔍 DEBUG: Log what status we're setting
      console.log('🔍 REDUX addPlanMessage:', {
        eventID,
        receivedStatus: planStatus,
        finalStatus: planStatus || "pending",
        timestamp
      });
      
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
        status: "pending" | "confirmed" | "rejected" | "feedback";
        feedback?: string;
      }>,
    ) => {
      const { messageId, status, feedback } = action.payload;

      // First try to find by eventID
      let messageIndex = state.messages.findIndex(
        (msg: ChatMessage) => msg.eventID?.toString() === messageId
      );

      // If not found by eventID, try treating messageId as an array index
      if (messageIndex === -1) {
        const indexAsNumber = parseInt(messageId, 10);
        if (
          !isNaN(indexAsNumber) &&
          indexAsNumber >= 0 &&
          indexAsNumber < state.messages.length
        ) {
          // Check if this message actually has planData (is a plan message)
          if ((state.messages[indexAsNumber] as ChatMessage).planData) {
            messageIndex = indexAsNumber;
          }
        }
      }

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