Now, I have a point that I need your help in it, now my system support many agents and sometimes everyagent has its own llm, how can I handle this like how do I show the user the modesl cost because I think now it only show kooderagent model/main model, dig deeper into my files and if you need more help ask me to align and think in this point.

I want you to list all files that needs adjustments, backend files and frontend files and then start to see what neeeds to be adjusted.


# Frontend Files (Need Modification):
1. frontend/src/services/actions.ts:-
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
import { setMetrics } from "#/state/metrics-slice";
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

export function handleActionMessage(message: ActionMessage) {
  if (message.args?.hidden) {
    return;
  }

  if (message.llm_metrics) {
    const metrics = {
      cost: message.llm_metrics?.accumulated_cost ?? null,
      usage: message.llm_metrics?.accumulated_token_usage ?? null,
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
    // @ts-expect-error TODO: fix type conversion if needed for addAssistantAction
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
2. frontend/src/types/message.tsx:-
'''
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

  // LLM metrics information
  llm_metrics?: {
    accumulated_cost: number;
    accumulated_token_usage: {
      prompt_tokens: number;
      completion_tokens: number;
      cache_read_tokens: number;
      cache_write_tokens: number;
    };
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
}

export interface StatusMessage {
  status_update: true;
  type: string;
  id?: string;
  message: string;
}

'''
3. frontend/src/state/metrics-slice.ts:-
'''
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface MetricsState {
  cost: number | null;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    cache_read_tokens: number;
    cache_write_tokens: number;
  } | null;
}

const initialState: MetricsState = {
  cost: null,
  usage: null,
};

const metricsSlice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    setMetrics: (state, action: PayloadAction<MetricsState>) => {
      state.cost = action.payload.cost;
      state.usage = action.payload.usage;
    },
  },
});

export const { setMetrics } = metricsSlice.actions;
export default metricsSlice.reducer;

'''
4. frontend/src/components/features/conversation-panel/conversation-card.tsx:-
'''
import React from "react";
import { useSelector } from "react-redux";
import posthog from "posthog-js";
import { formatTimeDelta } from "#/utils/format-time-delta";
import { ConversationRepoLink } from "./conversation-repo-link";
import {
  ProjectStatus,
  ConversationStateIndicator,
} from "./conversation-state-indicator";
import { EllipsisButton } from "./ellipsis-button";
import { ConversationCardContextMenu } from "./conversation-card-context-menu";
import { cn } from "#/utils/utils";
import { BaseModal } from "../../shared/modals/base-modal/base-modal";
import { RootState } from "#/store";
import { FaChevronDown } from 'react-icons/fa';

interface ConversationCardProps {
  onClick?: () => void;
  onDelete?: () => void;
  onChangeTitle?: (title: string) => void;
  showOptions?: boolean;
  isActive?: boolean;
  title: string;
  selectedRepository: string | null;
  lastUpdatedAt: string; // ISO 8601
  createdAt?: string; // ISO 8601
  status?: ProjectStatus;
  variant?: "compact" | "default" | "sidebar" | "header";
  conversationId?: string; // Optional conversation ID for VS Code URL
}

const MAX_TIME_BETWEEN_CREATION_AND_UPDATE = 1000 * 60 * 30; // 30 minutes

export function ConversationCard({
  onClick,
  onDelete,
  onChangeTitle,
  showOptions,
  isActive,
  title,
  selectedRepository,
  // lastUpdatedAt is kept in props for backward compatibility
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  lastUpdatedAt,
  createdAt,
  status = "STOPPED",
  variant = "default",
  conversationId,
}: ConversationCardProps) {
  const [contextMenuVisible, setContextMenuVisible] = React.useState(false);
  const [titleMode, setTitleMode] = React.useState<"view" | "edit">("view");
  const [metricsModalVisible, setMetricsModalVisible] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Subscribe to metrics data from Redux store
  const metrics = useSelector((state: RootState) => state.metrics);

  const handleBlur = () => {
    if (inputRef.current?.value) {
      const trimmed = inputRef.current.value.trim();
      onChangeTitle?.(trimmed);
      inputRef.current!.value = trimmed;
    } else {
      // reset the value if it's empty
      inputRef.current!.value = title;
    }

    setTitleMode("view");
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
  };

  const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
    if (titleMode === "edit") {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onDelete?.();
    setContextMenuVisible(false);
    setDropdownOpen(false);
  };

  const handleEdit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setTitleMode("edit");
    setContextMenuVisible(false);
    setDropdownOpen(false);
  };

  const handleDownloadViaVSCode = async (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    posthog.capture("download_via_vscode_button_clicked");

    // Fetch the VS Code URL from the API
    if (conversationId) {
      try {
        const response = await fetch(
          `/api/conversations/${conversationId}/vscode-url`,
        );
        const data = await response.json();

        if (data.vscode_url) {
          window.open(data.vscode_url, "_blank");
        }
        // VS Code URL not available
      } catch (error) {
        // Failed to fetch VS Code URL
      }
    }

    setContextMenuVisible(false);
    setDropdownOpen(false);
  };

  const handleDisplayCost = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setMetricsModalVisible(true);
    setContextMenuVisible(false);
    setDropdownOpen(false);
  };

  React.useEffect(() => {
    if (titleMode === "edit") {
      inputRef.current?.focus();
    }
  }, [titleMode]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.conversation-dropdown-container')) {
        setDropdownOpen(false);
      }
    };

    if (variant === "header") {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [variant]);

  const hasContextMenu = !!(onDelete || onChangeTitle || showOptions);
  const timeBetweenUpdateAndCreation = createdAt
    ? new Date(lastUpdatedAt).getTime() - new Date(createdAt).getTime()
    : 0;
  const showUpdateTime =
    createdAt &&
    timeBetweenUpdateAndCreation > MAX_TIME_BETWEEN_CREATION_AND_UPDATE;

  // Header variant - for the chat interface header
  if (variant === "header") {
    return (
      <>
        <div className="conversation-dropdown-container relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDropdownOpen(!dropdownOpen);
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all",
              "bg-[#1a1a1a] border border-[#333] hover:bg-[#222] hover:border-[#444]",
              "text-sm max-w-md"
            )}
          >
            {/* Status Indicator */}
            <ConversationStateIndicator status={status} />
            
            {/* Conversation Title - with truncation */}
            <span className="font-medium text-white truncate max-w-[200px]">
              {title}
            </span>
            
            {/* Time only - no "Created" text */}
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {createdAt ? 
                new Date(createdAt).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : ''}
            </span>
            
            {/* Dropdown Arrow - with proper click area */}
            <div className="flex items-center pl-1">
              <FaChevronDown 
                className={cn(
                  "w-3 h-3 text-muted-foreground transition-transform",
                  dropdownOpen && "rotate-180"
                )}
              />
            </div>
          </button>

          {/* Dropdown Content */}
          {dropdownOpen && showOptions && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-80 bg-[#1a1a1a] border border-[#333] rounded-lg shadow-xl z-50 overflow-hidden">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-[#00e7c1] mb-3">Conversation Details</h4>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Created:</span>
                    <span className="text-gray-300">
                      {createdAt ? 
                        new Date(createdAt).toLocaleString() : 
                        'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {onChangeTitle && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-white hover:text-[#00e7c1] transition-colors"
                      onClick={handleEdit}
                    >
                      Edit Title
                    </button>
                  )}
                  {conversationId && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-white hover:text-[#00e7c1] transition-colors"
                      onClick={handleDownloadViaVSCode}
                    >
                      VS Code
                    </button>
                  )}
                  <button 
                    className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-white hover:text-[#00e7c1] transition-colors"
                    onClick={handleDisplayCost}
                  >
                    View Cost
                  </button>
                  {onDelete && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-red-900/20 border border-[#444] hover:border-red-800 rounded-md text-xs text-red-400 hover:text-red-500 transition-colors"
                      onClick={handleDelete}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <BaseModal
          isOpen={metricsModalVisible}
          onOpenChange={setMetricsModalVisible}
          title="Metrics Information"
          testID="metrics-modal"
          contentClassName="max-w-[30rem] p-[40px] !bg-[#1a1a1a] !border !border-[#333]"
          bodyClassName="px-0 py-[20px]"
        >
          <div className="space-y-4">
            {(metrics?.cost !== null || metrics?.usage !== null) && (
              <div className="rounded-md p-3">
                <div className="grid gap-3">
                  {metrics?.cost !== null && (
                    <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                      <span className="text-lg font-semibold">
                        Total Cost (USD):
                      </span>
                      <span className="font-semibold">
                        ${metrics.cost.toFixed(4)}
                      </span>
                    </div>
                  )}
                  
                  {metrics?.usage !== null && (
                    <>
                      <div className="flex justify-between items-center pb-2">
                        <span>Total Input Tokens:</span>
                        <span className="font-semibold">
                          {metrics.usage.prompt_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                        <span className="text-neutral-400">Cache Hit:</span>
                        <span className="text-right">
                          {metrics.usage.cache_read_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                        <span className="text-neutral-400">Cache Write:</span>
                        <span className="text-right">
                          {metrics.usage.cache_write_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                        <span>Total Output Tokens:</span>
                        <span className="font-semibold">
                          {metrics.usage.completion_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center pt-1">
                        <span className="font-semibold">Total Tokens:</span>
                        <span className="font-bold">
                          {(
                            metrics.usage.prompt_tokens +
                            metrics.usage.completion_tokens
                          ).toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
            
            {!metrics?.cost && !metrics?.usage && (
              <div className="rounded-md p-4 text-center">
                <p className="text-neutral-400">No metrics data available</p>
              </div>
            )}
          </div>
        </BaseModal>
      </>
    );
  }

  // Sidebar variant - very compact design
  if (variant === "sidebar") {
    return (
      <>
        <div
          data-testid="conversation-card"
          onClick={onClick}
          className={cn(
            "w-full py-2 cursor-pointer relative",
            contextMenuVisible && "z-50"
          )}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden mr-2">
              {isActive && (
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
              )}
              {titleMode === "edit" && (
                <input
                  ref={inputRef}
                  data-testid="conversation-card-title"
                  onClick={handleInputClick}
                  onBlur={handleBlur}
                  onKeyUp={handleKeyUp}
                  type="text"
                  defaultValue={title}
                  className="text-xs leading-4 font-medium bg-transparent w-full outline-none"
                />
              )}
              {titleMode === "view" && (
                <p
                  data-testid="conversation-card-title"
                  className="text-xs leading-4 font-medium bg-transparent truncate overflow-hidden"
                  title={title}
                >
                  {title}
                </p>
              )}
            </div>

            <div className="flex items-center">
              <ConversationStateIndicator status={status} />
              {hasContextMenu && (
                <div className="pl-1 relative">
                  <EllipsisButton
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setContextMenuVisible((prev) => !prev);
                    }}
                  />
                  {contextMenuVisible && (
                    <ConversationCardContextMenu
                      onClose={() => setContextMenuVisible(false)}
                      onDelete={onDelete && handleDelete}
                      onEdit={onChangeTitle && handleEdit}
                      onDownloadViaVSCode={
                        conversationId && showOptions
                          ? handleDownloadViaVSCode
                          : undefined
                      }
                      onDisplayCost={showOptions ? handleDisplayCost : undefined}
                      position="auto"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-1">
            <p className="text-[10px] text-neutral-400">
              <span>Created </span>
              <time>
                {formatTimeDelta(new Date(createdAt || lastUpdatedAt))} ago
              </time>
              {showUpdateTime && (
                <>
                  <span>, updated </span>
                  <time>{formatTimeDelta(new Date(lastUpdatedAt))} ago</time>
                </>
              )}
            </p>
          </div>
        </div>

        <BaseModal
          isOpen={metricsModalVisible}
          onOpenChange={setMetricsModalVisible}
          title="Metrics Information"
          testID="metrics-modal"
          contentClassName="max-w-[30rem] p-[40px] !bg-[#1a1a1a] !border !border-[#333]"
          bodyClassName="px-0 py-[20px]"
        >
          <div className="space-y-4">
            {(metrics?.cost !== null || metrics?.usage !== null) && (
              <div className="rounded-md p-3">
                <div className="grid gap-3">
                  {metrics?.cost !== null && (
                    <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                      <span className="text-lg font-semibold">
                        Total Cost (USD):
                      </span>
                      <span className="font-semibold">
                        ${metrics.cost.toFixed(4)}
                      </span>
                    </div>
                  )}
                  
                  {metrics?.usage !== null && (
                    <>
                      <div className="flex justify-between items-center pb-2">
                        <span>Total Input Tokens:</span>
                        <span className="font-semibold">
                          {metrics.usage.prompt_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                        <span className="text-neutral-400">Cache Hit:</span>
                        <span className="text-right">
                          {metrics.usage.cache_read_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                        <span className="text-neutral-400">Cache Write:</span>
                        <span className="text-right">
                          {metrics.usage.cache_write_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                        <span>Total Output Tokens:</span>
                        <span className="font-semibold">
                          {metrics.usage.completion_tokens.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center pt-1">
                        <span className="font-semibold">Total Tokens:</span>
                        <span className="font-bold">
                          {(
                            metrics.usage.prompt_tokens +
                            metrics.usage.completion_tokens
                          ).toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
            
            {!metrics?.cost && !metrics?.usage && (
              <div className="rounded-md p-4 text-center">
                <p className="text-neutral-400">No metrics data available</p>
              </div>
            )}
          </div>
        </BaseModal>
      </>
    );
  }

  // Original variants (default and compact)
  return (
    <>
      <div
        data-testid="conversation-card"
        onClick={onClick}
        className={cn(
          "h-[100px] w-full px-[18px] py-4 border-b border-neutral-600 cursor-pointer relative",
          variant === "compact" &&
            "h-auto w-fit rounded-xl border border-[#525252]",
          contextMenuVisible && "z-50"
        )}
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden mr-2">
            {isActive && (
              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
            )}
            {titleMode === "edit" && (
              <input
                ref={inputRef}
                data-testid="conversation-card-title"
                onClick={handleInputClick}
                onBlur={handleBlur}
                onKeyUp={handleKeyUp}
                type="text"
                defaultValue={title}
                className="text-sm leading-6 font-semibold bg-transparent w-full outline-none"
              />
            )}
            {titleMode === "view" && (
              <p
                data-testid="conversation-card-title"
                className="text-sm leading-6 font-semibold bg-transparent truncate overflow-hidden"
                title={title}
              >
                {title}
              </p>
            )}
          </div>

          <div className="flex items-center">
            <ConversationStateIndicator status={status} />
            {hasContextMenu && (
              <div className="pl-2 relative">
                <EllipsisButton
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setContextMenuVisible((prev) => !prev);
                  }}
                />
                {contextMenuVisible && (
                  <ConversationCardContextMenu
                    onClose={() => setContextMenuVisible(false)}
                    onDelete={onDelete && handleDelete}
                    onEdit={onChangeTitle && handleEdit}
                    onDownloadViaVSCode={
                      conversationId && showOptions
                        ? handleDownloadViaVSCode
                        : undefined
                    }
                    onDisplayCost={showOptions ? handleDisplayCost : undefined}
                    position={variant === "compact" ? "top" : "auto"}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            variant === "compact" && "flex items-center justify-between mt-1",
          )}
        >
          {selectedRepository && (
            <ConversationRepoLink selectedRepository={selectedRepository} />
          )}
          <p className="text-xs text-neutral-400">
            <span>Created </span>
            <time>
              {formatTimeDelta(new Date(createdAt || lastUpdatedAt))} ago
            </time>
            {showUpdateTime && (
              <>
                <span>, updated </span>
                <time>{formatTimeDelta(new Date(lastUpdatedAt))} ago</time>
              </>
            )}
          </p>
        </div>
      </div>

      <BaseModal
        isOpen={metricsModalVisible}
        onOpenChange={setMetricsModalVisible}
        title="Metrics Information"
        testID="metrics-modal"
        contentClassName="max-w-[30rem] p-[40px] !bg-[#1a1a1a] !border !border-[#333]"
        bodyClassName="px-0 py-[20px]"
      >
        <div className="space-y-4">
          {(metrics?.cost !== null || metrics?.usage !== null) && (
            <div className="rounded-md p-3">
              <div className="grid gap-3">
                {metrics?.cost !== null && (
                  <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                    <span className="text-lg font-semibold">
                      Total Cost (USD):
                    </span>
                    <span className="font-semibold">
                      ${metrics.cost.toFixed(4)}
                    </span>
                  </div>
                )}
                
                {metrics?.usage !== null && (
                  <>
                    <div className="flex justify-between items-center pb-2">
                      <span>Total Input Tokens:</span>
                      <span className="font-semibold">
                        {metrics.usage.prompt_tokens.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                      <span className="text-neutral-400">Cache Hit:</span>
                      <span className="text-right">
                        {metrics.usage.cache_read_tokens.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 pl-4 text-sm">
                      <span className="text-neutral-400">Cache Write:</span>
                      <span className="text-right">
                        {metrics.usage.cache_write_tokens.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
                      <span>Total Output Tokens:</span>
                      <span className="font-semibold">
                        {metrics.usage.completion_tokens.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center pt-1">
                      <span className="font-semibold">Total Tokens:</span>
                      <span className="font-bold">
                        {(
                          metrics.usage.prompt_tokens +
                          metrics.usage.completion_tokens
                        ).toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          
          {!metrics?.cost && !metrics?.usage && (
            <div className="rounded-md p-4 text-center">
              <p className="text-neutral-400">No metrics data available</p>
            </div>
          )}
        </div>
      </BaseModal>
    </>
  );
}
'''



# Backend Files (To Understand Data Structure):
1. openhands/controller/agent_controller.py:-
'''
import asyncio
import copy
import os
import traceback
from typing import Callable, ClassVar, Type, TYPE_CHECKING, Dict
import json
import uuid

import litellm  # noqa
from litellm.exceptions import (  # noqa
    APIConnectionError,
    APIError,
    AuthenticationError,
    BadRequestError,
    ContentPolicyViolationError,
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
    SystemMessageAction,
)
from openhands.events.action.agent import (
    CondensationAction,
    CondensationRequestAction,
    RecallAction,
)
from openhands.events.action.agent import AppIsRunning
from openhands.events.action.api_values import APIValuesRequestAction, APIValuesResponseAction
# New import for inter-agent delegation
from openhands.events.action.inter_agent import DelegateToExistingAgentAction
# NEW: Import plan actions
from openhands.events.action.plan import PlanAction, PlanResponseAction
from openhands.events.event import Event
from openhands.events.observation import (
    AgentDelegateObservation,
    AgentStateChangedObservation,
    ErrorObservation,
    NullObservation,
    Observation,
    AgentThinkObservation,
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
    id: str  # Unique ID for this controller instance, e.g., session_id-AgentName
    agent: Agent
    max_iterations: int
    event_stream: "EventStreamType"  # The specific event stream this controller is bound to
    state: State
    confirmation_mode: bool
    agent_to_llm_config: dict[str, LLMConfig]
    agent_configs: dict[str, AgentConfig]
    parent_controller: 'AgentController | None' = None  # For original AgentDelegateAction
    delegate_controller: 'AgentController | None' = None  # For original AgentDelegateAction

    # For the new inter-agent delegation (Phase 2)
    # This AgentController might need a way to access other top-level AgentControllers
    # This could be passed in during __init__ from AgentSession, or retrieved via a shared registry.
    # For now, we'll assume AgentSession will inject this if needed, or AgentController will have a method
    # to request another controller's stream from a central place (AgentSession being the likely candidate).
    # Let's call this `other_agent_streams` for now, to be populated by AgentSession.
    other_agent_streams: Dict[str, "EventStreamType"]

    _pending_action: Action | None = None
    _pending_plan_action: PlanAction | None = None  # NEW: Track pending plan actions
    _pending_api_values_action: APIValuesRequestAction | None = None  # NEW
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
        event_stream: "EventStreamType",  # Controller gets its own specific stream
        max_iterations: int,
        max_budget_per_task: float | None = None,
        agent_to_llm_config: dict[str, LLMConfig] | None = None,
        agent_configs: dict[str, AgentConfig] | None = None,
        sid: str | None = None,  # This sid is now the unique controller ID
        confirmation_mode: bool = False,
        initial_state: State | None = None,
        is_delegate: bool = False,  # For original AgentDelegateAction sub-delegates
        headless_mode: bool = True,
        status_callback: Callable | None = None,
        replay_events: list[Event] | None = None,
        # For Phase 2: to allow this controller to send tasks to other top-level agents
        other_agent_streams: Dict[str, "EventStreamType"] | None = None,
    ):
        self.id = sid or event_stream.sid  # sid should be unique controller ID
        self._instance_id = str(uuid.uuid4())[:8]  # Short unique ID for this instance
        logger.info(
            f"🔍plan_debugging: CONTROLLER INSTANCE CREATED - "
            f"Instance ID: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Agent: {agent.name}"
        )
        logger.info(
            f"🔍plan_debugging: AgentController.__init__ called. "
            f"Controller ID: {self.id}, Agent: {agent.name}, "
            f"Is delegate: {is_delegate}, Session: {sid}, "
            f"Event stream SID: {event_stream.sid}"
        )
        self.agent = agent
        self.headless_mode = headless_mode
        self.is_delegate = is_delegate  # True if this is a sub-delegate of another controller

        self.event_stream = event_stream  # This controller's dedicated event stream
        self.other_agent_streams = (
            other_agent_streams if other_agent_streams is not None else {}
        )  # For sending tasks to other agents
        self._waiting_on_delegate = False  # ← new flag
        self.session = None  # Reference to AgentSession for lazy initialization

        # 🔍 DELEGATION_DEBUG: Log controller initialization with delegation context
        logger.info(
            f'🔍 DELEGATION_DEBUG: Initializing AgentController {self.id} for agent {self.agent.name}. '
            f'Is delegate: {self.is_delegate}, Other agent streams available: {list(self.other_agent_streams.keys())}'
        )

        # An AgentController only subscribes to its OWN event stream.
        # The is_delegate flag is for the *original* delegation mechanism where a sub-delegate
        # doesn't re-subscribe because its events are part of the parent's stream.
        # Top-level controllers (Planner, Executor) are NOT delegates in that sense.
        if not self.is_delegate:  # Only non-sub-delegates subscribe
            # Callback_id should be unique for this controller's subscription to its own stream
            # Using the controller's unique id (self.id) is appropriate here.
            self.event_stream.subscribe(
                EventStreamSubscriber.AGENT_CONTROLLER, self.on_event, self.id
            )
            logger.info(
                f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} subscribed to its event stream {self.event_stream.agent_name}'
            )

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
        
        # Add the system message to the event stream
        self._add_system_message()

    def _add_system_message(self):
        for event in self.event_stream.get_events(start_id=self.state.start_id):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                # FIXME: Remove this after 6/1/2025
                # Do not try to add a system message if we first run into
                # a user message -- this means the eventstream exits before
                # SystemMessageAction is introduced.
                # We expect *agent* to handle this case gracefully.
                return

            if isinstance(event, SystemMessageAction):
                # Do not try to add the system message if it already exists
                return

        # Add the system message to the event stream
        # This should be done for all agents, including delegates
        system_message = self.agent.get_system_message()
        logger.debug(f'System message got from agent: {system_message}')
        if system_message:
            self.event_stream.add_event(system_message, EventSource.AGENT)
            logger.debug(f'System message added to event stream: {system_message}')
        

    async def close(self, set_stop_state=True) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER CLOSING - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}, "
            f"Had pending API values: {self._pending_api_values_action is not None}"  # NEW
        )
        logger.info(
            f"🔍plan_debugging: close() called for controller {self.id}. "
            f"Agent: {self.agent.name}, _closed: {self._closed}, "
            f"Has pending plan: {self._pending_plan_action is not None}"
        )
        if self._closed:
            return  # Avoid double-closing

        logger.info(f'🔍 DELEGATION_DEBUG: Closing AgentController {self.id} for agent {self.agent.name}...')

        # Handle original delegate type closing
        if self.delegate_controller is not None:
            await self.delegate_controller.close(
                set_stop_state=set_stop_state
            )  # Pass down set_stop_state
            self.delegate_controller = None  # Clear reference
        elif (
            set_stop_state
            and self.get_agent_state()
            not in [
                AgentState.STOPPED,
                AgentState.ERROR,
                AgentState.FINISHED,
                AgentState.REJECTED,
            ]
        ):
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
            else self.event_stream.get_latest_event_id()
        )  # Use its own stream
        # Ensure history is loaded before trying to access it, especially if it wasn't fully initialized
        if (
            not self.state.history and end_id >= start_id
        ):  # Only load if history is empty and there are events
            self._init_history()  # This ensures state.history is populated

        self.state.history = list(
            self.event_stream.get_events(  # Get events from its own stream
                start_id=start_id,
                end_id=end_id,
                reverse=False,
                filter_out_type=self.filter_out,
                filter_hidden=True,
            )
        )

        # unsubscribe from the event stream
        # only the root parent controller subscribes to the event stream
        if not self.is_delegate:  # Only non-sub-delegates unsubscribe
            try:
                if not self.event_stream._closed:
                    self.event_stream.unsubscribe(
                        EventStreamSubscriber.AGENT_CONTROLLER, self.id
                    )
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} unsubscribed from its event stream.'
                    )
                else:
                    logger.warning(
                        f'🔍 DELEGATION_DEBUG: AgentController {self.id}: Did not unsubscribe because event stream was already closed.'
                    )
            except Exception as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Error unsubscribing controller {self.id} from stream {self.event_stream.agent_name}: {e}'
                )

        self._closed = True
        logger.info(f'🔍 DELEGATION_DEBUG: AgentController {self.id} for agent {self.agent.name} closed.')

    def log(self, level: str, message: str, extra: dict | None = None) -> None:
        message = f'[Agent Controller {self.id} ({self.agent.name})] {message}'
        if extra is None:
            extra = {}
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
        logger.error(
            f'AgentController {self.id} ({self.agent.name}) reacting to exception: {self.state.last_error}',
            exc_info=True,
        )

        if self.status_callback is not None:
            err_id = ''
            if isinstance(e, AuthenticationError):
                err_id = 'STATUS$ERROR_LLM_AUTHENTICATION'
            elif isinstance(e, (ServiceUnavailableError, APIConnectionError, APIError)):
                err_id = 'STATUS$ERROR_LLM_SERVICE_UNAVAILABLE'
            elif isinstance(e, InternalServerError):
                err_id = 'STATUS$ERROR_LLM_INTERNAL_SERVER_ERROR'
            elif isinstance(e, BadRequestError) and 'ExceededBudget' in str(e):
                err_id = 'STATUS$ERROR_LLM_OUT_OF_CREDITS'
                self.state.last_error = err_id
            elif isinstance(e, ContentPolicyViolationError) or (
                isinstance(e, BadRequestError)
                and 'ContentPolicyViolationError' in str(e)
            ):
                err_id = 'STATUS$ERROR_LLM_CONTENT_POLICY_VIOLATION'
            elif isinstance(e, RateLimitError):
                await self.set_agent_state_to(AgentState.RATE_LIMITED)
                return
            if err_id:
                self.state.last_error = err_id  # Overwrite generic error with specific ID for status message
            self.status_callback(
                'error',
                err_id or f'AGENT_ERROR_{type(e).__name__.upper()[:20]}',
                self.state.last_error,
            )

        # Set the agent state to ERROR after storing the reason
        await self.set_agent_state_to(AgentState.ERROR)

    def step(self):
        asyncio.create_task(self._step_with_exception_handling())

    async def _step_with_exception_handling(self) -> None:
        try:
            await self._step()
        except Exception as e:
            self.log(
                'error',
                f'Error while running the agent (session ID: {self.id}): {e}. '
                f'Traceback: {traceback.format_exc()}',
            )
            reported = RuntimeError(
                f'There was an unexpected error while running the agent: {e.__class__.__name__}. You can refresh the page or ask the agent to try again.'
            )
            if (
                isinstance(e, Timeout)
                or isinstance(e, APIError)
                or isinstance(e, BadRequestError)
                or isinstance(e, NotFoundError)
                or isinstance(e, InternalServerError)
                or isinstance(e, AuthenticationError)
                or isinstance(e, RateLimitError)
                or isinstance(e, ContentPolicyViolationError)
                or isinstance(e, LLMContextWindowExceedError)
            ):
                reported = e
            else:
                self.log(
                    'warning',
                    f'Unknown exception type while running the agent: {type(e).__name__}.',
                )
            await self._react_to_exception(reported)

    def should_step(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> bool:  # Added originating_stream
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: should_step called for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Agent state: {self.get_agent_state()}, '
            f'Waiting on delegate: {self._waiting_on_delegate}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # This controller should only care about events from ITS OWN stream for stepping.
        if originating_stream != self.event_stream:
            # This event is from another agent's stream, this controller instance should ignore it for stepping decision.
            # It might still process it if it's a direct message (e.g., InterAgentDelegateObservation in Phase 2).
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: event from different stream')
            return False

        # it might be the delegate's day in the sun
        if self.delegate_controller is not None:  # Original sub-delegate active
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: delegate controller active')
            return False

        if isinstance(event, Action):
            if isinstance(event, MessageAction) and event.source == EventSource.USER:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: user MessageAction')
                return True
            if (
                isinstance(event, MessageAction)
                and self.get_agent_state() != AgentState.AWAITING_USER_INPUT
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: MessageAction and not awaiting user input')
                return True
            if isinstance(event, AgentDelegateAction):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateAction')
                return True  # Original delegate action
            if isinstance(event, CondensationAction):
                return True
            if isinstance(event, CondensationRequestAction):
                return True
            # NEW: Handle plan response actions
            if isinstance(event, PlanResponseAction):
                logger.info(
                    '🔍plan_debugging: should_step is True due to PlanResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: PlanResponseAction')
                return True
            # NEW: Handle API values response actions
            if isinstance(event, APIValuesResponseAction):
                logger.info(
                    '🔍api_values_debugging: should_step is True due to APIValuesResponseAction.'
                )
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: APIValuesResponseAction')
                return True
            
            # For Phase 2: If DelegateToExistingAgentAction is meant to trigger a step in *this* controller (e.g. to note it down)
            # if isinstance(event, DelegateToExistingAgentAction) and event.target_agent_name != self.agent.name: return True
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: Action but no matching conditions')
            return False
        if isinstance(event, Observation):
            if self.get_agent_state() == AgentState.AWAITING_USER_INPUT:
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: awaiting user input')
                return False

            if isinstance(event, AgentDelegateObservation):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: AgentDelegateObservation')
                return True  # Result from original sub-delegate
            # For Phase 2: InterAgentDelegateObservation would trigger a step in the original delegator
            if (
                isinstance(event, InterAgentDelegateObservation)
                and event.original_delegator_agent_name == self.agent.name
            ):
                logger.info(
                    f'🔍 DELEGATION_DEBUG: should_step TRUE for InterAgentDelegateObservation. '
                    f'Agent {self.agent.name} receiving result from {event.delegated_agent_name}'
                )
                return True
            if (
                isinstance(event, NullObservation)
                and event.cause is not None
                and event.cause > 0
            ):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: NullObservation with cause')
                return True
            if isinstance(event, (AgentStateChangedObservation, NullObservation)):
                logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: AgentStateChangedObservation or NullObservation without cause')
                return False
            logger.info(f'🔍 DELEGATION_DEBUG: should_step returning True - reason: other Observation type')
            return True
        logger.info(f'🔍 DELEGATION_DEBUG: should_step returning False - reason: unknown event type')
        return False

    # Modified signature
    def on_event(self, event: Event, originating_stream: 'EventStreamType') -> None:
        # Add at the very beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Controller {self.id} on_event callback. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Has delegate controller: {self.delegate_controller is not None}'
        )

        # This is the callback for this controller's OWN event stream.
        # originating_stream will be self.event_stream here.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) received event (id={event.id}, type={type(event).__name__}) from its stream {originating_stream.agent_name}")

        # Handle original sub-delegation first
        if self.delegate_controller is not None:
            delegate_state = self.delegate_controller.get_agent_state()
            if delegate_state not in (
                AgentState.FINISHED,
                AgentState.ERROR,
                AgentState.REJECTED,
            ):
                # Pass this controller's stream as the originating_stream for the delegate, as its events are part of this flow
                asyncio.get_event_loop().run_until_complete(
                    self.delegate_controller._on_event(event, self.event_stream)
                )
                return
            else:
                asyncio.get_event_loop().run_until_complete(self.end_delegate())
                # After ending a delegate, the parent might need to react to the AgentDelegateObservation.
                # The _on_event call below will handle this if `event` was that observation.

        # Process event for this controller
        asyncio.get_event_loop().run_until_complete(
            self._on_event(event, originating_stream)
        )

    # Modified signature
    async def _on_event(
        self, event: Event, originating_stream: 'EventStreamType'
    ) -> None:
        self._verify_plan_action_state(f"_on_event start for event {type(event).__name__}")
        # Add after the hidden check:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _on_event for {self.agent.name}. '
            f'Event type: {type(event).__name__}, Event ID: {event.id}, '
            f'Source: {getattr(event, "source", "unknown")}'
        )
        logger.info(f"🔍plan_debugging: _on_event received {type(event).__name__}, hidden={getattr(event, 'hidden', False)}")
        # Here, originating_stream is expected to be self.event_stream because this controller
        # is only subscribed to its own stream.
        if hasattr(event, 'hidden') and event.hidden:
            return
        await asyncio.sleep(0.01)

        # if the event is not filtered out, add it to the history
        if not any(isinstance(event, filter_type) for filter_type in self.filter_out):
            self.state.history.append(event)

        if isinstance(event, Action):
            await self._handle_action(
                event, originating_stream
            )  # Pass originating_stream
        elif isinstance(event, Observation):
            await self._handle_observation(
                event, originating_stream
            )  # Pass originating_stream

        # should_step also needs originating_stream for context
        if self.should_step(event, originating_stream):
            self.step()

    # Modified signature
    async def _handle_action(
        self, action: Action, originating_stream: "EventStreamType"
    ) -> None:
        logger.info(
            f"🔍plan_debugging: _handle_action called for {self.agent.name}. "
            f"Action type: {type(action).__name__}, Action ID: {action.id}"
        )
        # originating_stream is this controller's own stream.
        # logger.debug(f"Controller {self.id} ({self.agent.name}) handling action: {type(action).__name__} from stream {originating_stream.agent_name}")

        if isinstance(action, ChangeAgentStateAction):
            await self.set_agent_state_to(action.agent_state)

        elif isinstance(action, MessageAction):
            await self._handle_message_action(action, originating_stream)

        elif isinstance(action, AgentDelegateAction):  # Original sub-delegation
            await self.start_delegate(action)  # This uses self.event_stream for the sub-delegate
            # If the sub-delegate needs to send a task, it should be to self.event_stream (parent's stream)
            if self.delegate_controller and "task" in action.inputs:
                self.event_stream.add_event(
                    MessageAction(content="TASK: " + action.inputs["task"]),
                    EventSource.USER,
                )
                await self.delegate_controller.set_agent_state_to(AgentState.RUNNING)
            # (Similar for 'command' input if needed)
            return  # Stop further processing by this controller for this tick

        # NEW: Handle PlanAction
        elif isinstance(action, PlanAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANACTION RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
                f"\n  Setting _pending_plan_action NOW"
            )

            self.log("info", f"Plan action received with {len(action.phases)} phases")
            self._pending_plan_action = action

            # Verify it was set
            logger.info(
                f"🔍plan_debugging: PLANACTION SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_plan_action is now: {self._pending_plan_action.id if self._pending_plan_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle PlanResponseAction
        elif isinstance(action, PlanResponseAction):
            logger.info(
                f"🔍plan_debugging: ===== PLANRESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Response: {action.response_type}"
                f"\n  Current _pending_plan_action: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
            )

            if not self._pending_plan_action:
                logger.error(
                    f"🔍plan_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending plan action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between PlanAction and PlanResponseAction!"
                )
            else:
                logger.info(
                    f"🔍plan_debugging: SUCCESS - Found pending plan action {self._pending_plan_action.id}"
                )

            self.log("info", f"Plan response received: {action.response_type}")
            self._pending_plan_action = None

            if action.response_type == "confirmed":
                self.log("info", "Plan confirmed by user, resuming execution")
                logger.info(
                    "🔍plan_debugging: Plan confirmed. Setting agent state to RUNNING."
                )
            elif action.response_type == "rejected":
                self.log(
                    "info", f"Plan rejected by user with feedback: {action.feedback}"
                )
                logger.info(
                    f"🔍plan_debugging: Plan rejected. Feedback: {action.feedback}. Setting agent state to RUNNING."
                )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return

        elif isinstance(action, AppIsRunning):
            await self._handle_app_is_running_action(action)
            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesRequestAction  
        elif isinstance(action, APIValuesRequestAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES REQUEST RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Action ID: {action.id}"
                f"\n  Required values: {action.required_values}"
                f"\n  Setting _pending_api_values_action NOW"
            )

            self.log("info", f"API values request received for {len(action.required_values)} values")
            self._pending_api_values_action = action

            # Verify it was set
            logger.info(
                f"🔍api_values_debugging: API VALUES REQUEST SET VERIFICATION - "
                f"Instance: {self._instance_id}, "
                f"_pending_api_values_action is now: {self._pending_api_values_action.id if self._pending_api_values_action else 'FAILED TO SET!'}"
            )

            await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return

        # NEW: Handle APIValuesResponseAction
        elif isinstance(action, APIValuesResponseAction):
            logger.info(
                f"🔍api_values_debugging: ===== API VALUES RESPONSE RECEIVED ===== "
                f"\n  Controller Instance: {self._instance_id}"
                f"\n  Controller ID: {self.id}"
                f"\n  Agent: {self.agent.name}"
                f"\n  Values provided: {list(action.values.keys())}"
                f"\n  Current _pending_api_values_action: {self._pending_api_values_action.id if self._pending_api_values_action else 'None'}"
            )

            if not self._pending_api_values_action:
                logger.error(
                    f"🔍api_values_debugging: !!!!! CRITICAL ERROR !!!!!"
                    f"\n  No pending API values action found!"
                    f"\n  Controller Instance: {self._instance_id}"
                    f"\n  Controller ID: {self.id}"
                    f"\n  This means the controller was reinitialized between APIValuesRequestAction and APIValuesResponseAction!"
                )
            else:
                logger.info(
                    f"🔍api_values_debugging: SUCCESS - Found pending API values action {self._pending_api_values_action.id}"
                )

            self.log("info", f"API values response received with {len(action.values)} values")
            self._pending_api_values_action = None

            self.log("info", "API values provided by user, resuming execution")
            logger.info(
                "🔍api_values_debugging: API values received. Setting agent state to RUNNING."
            )

            await self.set_agent_state_to(AgentState.RUNNING)
            # DON'T convert to MessageAction – let ConversationMemory handle it
            return
        
        # ──────────────────────────────────────────────
        # PHASE 2: Handle DelegateToExistingAgentAction
        # ──────────────────────────────────────────────
        elif isinstance(action, DelegateToExistingAgentAction):
            target_agent_name = action.target_agent_name
            task_input_for_target = action.task_input or {}  # Ensure dict

            logger.info(
                f"🔍 DELEGATION_DEBUG: Agent {self.agent.name} initiating delegation to {target_agent_name}. "
                f"Task input: {task_input_for_target}. Available streams: {list(self.other_agent_streams.keys())}"
            )

            self.log(
                "info",
                f"Attempting to delegate task to existing agent: {target_agent_name} with input: {task_input_for_target}",
            )
            self._waiting_on_delegate = True
            logger.info(
                f"🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=True for agent {self.agent.name}"
            )

            # ───── lazy-init hook ─────
            target_stream = self.other_agent_streams.get(target_agent_name)
            logger.info(
                f"🔍 DELEGATION_DEBUG: Initial target stream lookup for {target_agent_name}: "
                f"{'Found' if target_stream else 'Not found'}. Has session: {hasattr(self, 'session')}, "
                f"Session is None: {getattr(self, 'session', None) is None}"
            )

            if target_stream is None:
                if hasattr(self, "session") and self.session is not None:
                    logger.info(f"🔍 DELEGATION_DEBUG: Attempting lazy initialization of {target_agent_name}")
                    try:
                        # Ensure the Executor (or other target) is spun up on demand
                        self.session.ensure_executor()
                        target_stream = self.other_agent_streams.get(target_agent_name)
                        logger.info(
                            f"🔍 DELEGATION_DEBUG: After lazy init, target stream for {target_agent_name}: "
                            f"{'Found' if target_stream else 'Still not found'}"
                        )
                    except Exception as e:
                        logger.error(f"🔍 DELEGATION_DEBUG: Failed to lazy-init Executor: {e}", exc_info=True)
                else:
                    logger.warning(
                        f"🔍 DELEGATION_DEBUG: Cannot lazy-init {target_agent_name} - "
                        f"session not available on controller"
                    )

            if target_stream:
                logger.info(
                    f"🔍 DELEGATION_DEBUG: Found target stream for {target_agent_name}: {target_stream.agent_name}"
                )

                # Construct a message for the target agent
                task_description = task_input_for_target.get(
                    "task", str(task_input_for_target)
                )

                # Serialize payload for inter-agent message
                inter_agent_task_payload = {
                    "original_delegator_agent_name": self.agent.name,
                    "task_details": task_input_for_target,
                }
                try:
                    content_for_target = (
                        f"{INTER_AGENT_TASK_PREFIX}{json.dumps(inter_agent_task_payload)}"
                    )
                    logger.info(
                        f"🔍 DELEGATION_DEBUG: Created delegation message content: {content_for_target[:200]}..."
                    )
                except TypeError as e:
                    logger.error(
                        f"🔍 DELEGATION_DEBUG: Failed to serialize task_input for delegation: {e}. "
                        f"Input: {task_input_for_target}"
                    )
                    self.log(
                        "error",
                        f"Failed to serialize task_input for delegation: {e}. Input: {task_input_for_target}",
                    )
                    self.event_stream.add_event(
                        ErrorObservation(
                            content=f"Failed to serialize task for {target_agent_name}: {e}"
                        ),
                        EventSource.AGENT,
                    )
                    return

                delegated_task_action = MessageAction(content=content_for_target)
                target_stream.add_event(
                    delegated_task_action, EventSource.USER
                )  # Source is USER to mimic a user prompt

                logger.info(
                    f"🔍 DELEGATION_DEBUG: Task message sent to {target_agent_name} stream ({target_stream.agent_name}). "
                    f"Event added with source: {EventSource.USER}"
                )
                self.log(
                    "info",
                    f"Task message sent to {target_agent_name}'s stream ({target_stream.agent_name}).",
                )

                # Log a thought/observation in the current agent's stream
                think_content = (
                    f"Delegated task to {target_agent_name}. Details: "
                    f"{task_description[:100]}{'...' if len(task_description) > 100 else ''}"
                )
                think_obs = AgentThinkObservation(content=think_content)
                think_obs._cause = action.id
                self.event_stream.add_event(think_obs, EventSource.AGENT)

            else:
                error_msg = (
                    f"Target agent '{target_agent_name}' not found or its event stream is not available for delegation."
                )
                logger.error(
                    f"🔍 DELEGATION_DEBUG: {error_msg}. "
                    f"Available streams: {list(self.other_agent_streams.keys())}"
                )
                self.log("error", error_msg)
                err_obs = ErrorObservation(content=error_msg)
                err_obs._cause = action.id
                self.event_stream.add_event(err_obs, EventSource.AGENT)
            return

        elif isinstance(action, AgentFinishAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentFinishAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Check if this agent was working on a task delegated by another top-level agent
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} finishing an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Looking for stream for delegator {self.state.delegated_by_agent_name}. '
                    f'Found: {original_delegator_stream is not None}. '
                    f'Available streams: {list(self.other_agent_streams.keys())}'
                )

                if original_delegator_stream:
                    inter_agent_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs or {},
                        content=f'Task completed by {self.agent.name}. {action.outputs.get("content", "")}',
                    )
                    inter_agent_obs._cause = action.id  # Link to the FinishAction

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Created InterAgentDelegateObservation from {self.agent.name} to {self.state.delegated_by_agent_name}. '
                        f'Content: {inter_agent_obs.content}'
                    )

                    original_delegator_stream.add_event(
                        inter_agent_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Successfully sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name} stream ({original_delegator_stream.agent_name})'
                    )

                    self.log(
                        'info',
                        f"Sent InterAgentDelegateObservation to {self.state.delegated_by_agent_name}'s stream.",
                    )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results. '
                        f'Available streams: {list(self.other_agent_streams.keys())}'
                    )
                    self.log(
                        'error',
                        f'Could not find stream for original delegator {self.state.delegated_by_agent_name} to send results.',
                    )

                # Reset the delegation marker for this agent's state
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Resetting delegated_by_agent_name for {self.agent.name} (was: {self.state.delegated_by_agent_name})'
                )
                self.state.delegated_by_agent_name = None

            # Proceed with normal finish for this agent's controller
            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.FINISHED)
        elif isinstance(action, AgentRejectAction):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} executing AgentRejectAction. '
                f'Delegated by: {self.state.delegated_by_agent_name}, '
                f'Outputs: {action.outputs}'
            )

            # Similar logic for rejection if it was an inter-agent task
            if self.state.delegated_by_agent_name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.'
                )

                self.log(
                    'info',
                    f'Agent {self.agent.name} rejecting an inter-agent delegated task from {self.state.delegated_by_agent_name}.',
                )
                original_delegator_stream = self.other_agent_streams.get(
                    self.state.delegated_by_agent_name
                )
                if original_delegator_stream:
                    # Create a specific observation or use ErrorObservation for rejection feedback
                    rejection_obs = InterAgentDelegateObservation(
                        original_delegator_agent_name=self.state.delegated_by_agent_name,
                        delegated_agent_name=self.agent.name,
                        outputs=action.outputs
                        or {'error': 'Task rejected by delegate'},
                        content=f"Task rejected by {self.agent.name}. Reason: {action.outputs.get('reason', 'No specific reason given.')}",
                    )
                    rejection_obs._cause = action.id
                    original_delegator_stream.add_event(
                        rejection_obs, EventSource.AGENT
                    )

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name} stream'
                    )

                    self.log(
                        'info',
                        f"Sent rejection (as InterAgentDelegateObservation) to {self.state.delegated_by_agent_name}'s stream.",
                    )
                self.state.delegated_by_agent_name = None

            self.state.outputs = action.outputs
            self.state.metrics.merge(self.state.local_metrics)
            await self.set_agent_state_to(AgentState.REJECTED)

    # Modified signature
    async def _handle_observation(
        self, observation: Observation, originating_stream: 'EventStreamType'
    ) -> None:
        # Add at the beginning:
        logger.info(
            f'🔍 DELEGATION_DEBUG: _handle_observation for {self.agent.name}. '
            f'Observation type: {type(observation).__name__}, '
            f'Cause: {getattr(observation, "cause", None)}, '
            f'Has pending action: {self._pending_action is not None}'
        )

        # originating_stream is this controller's own stream.
        obs_to_print = copy.deepcopy(observation)
        # Ensure agent and llm config are available before trying to access max_message_chars
        if (
            self.agent
            and self.agent.llm
            and self.agent.llm.config
            and len(obs_to_print.content) > self.agent.llm.config.max_message_chars
        ):
            obs_to_print.content = truncate_content(
                obs_to_print.content, self.agent.llm.config.max_message_chars
            )
        # Use info level if LOG_ALL_EVENTS is set
        log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
        self.log(log_level, str(obs_to_print), extra={'msg_type': 'OBSERVATION'})

        if observation.llm_metrics:
            self.agent.llm.metrics.merge(observation.llm_metrics)

        # this happens for runnable actions and microagent actions
        if self._pending_action and self._pending_action.id == observation.cause:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Observation matches pending action for {self.agent.name}. '
                f'Pending action type: {type(self._pending_action).__name__}, '
                f'Agent state: {self.state.agent_state}'
            )
            if self.state.agent_state == AgentState.AWAITING_USER_CONFIRMATION:
                return
            self._pending_action = None
            logger.info(f'🔍 DELEGATION_DEBUG: Cleared pending action for {self.agent.name}')
            if self.state.agent_state == AgentState.USER_CONFIRMED:
                await self.set_agent_state_to(AgentState.RUNNING)
            if self.state.agent_state == AgentState.USER_REJECTED:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)
            return
        elif isinstance(observation, ErrorObservation):
            if self.state.agent_state == AgentState.ERROR:
                self.state.metrics.merge(self.state.local_metrics)

        # PHASE 2: Handle InterAgentDelegateObservation if this controller was the original delegator
        elif isinstance(observation, InterAgentDelegateObservation):
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received InterAgentDelegateObservation. '
                f'Original delegator: {observation.original_delegator_agent_name}, '
                f'Delegated agent: {observation.delegated_agent_name}, '
                f'Is for this agent: {observation.original_delegator_agent_name == self.agent.name}, '
                f'Current waiting_on_delegate: {self._waiting_on_delegate}'
            )

            # This controller (e.g., Planner) is receiving a result from an agent it delegated to (e.g., Executor)
            if observation.original_delegator_agent_name == self.agent.name:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} processing delegation result from {observation.delegated_agent_name}. '
                    f'Outputs: {observation.outputs}, Current state: {self.get_agent_state()}'
                )

                self.log(
                    'info',
                    f'Received InterAgentDelegateObservation from {observation.delegated_agent_name}. Outputs: {observation.outputs}',
                )
                # The observation is already in history via _on_event.
                # The Planner agent will see this in its next step.
                # Ensure Planner is in a state to process this.
                self._waiting_on_delegate = False

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Set _waiting_on_delegate=False for agent {self.agent.name}'
                )

                if self.get_agent_state() != AgentState.RUNNING:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state to RUNNING after receiving delegation result'
                    )
                    await self.set_agent_state_to(AgentState.RUNNING)
                else:
                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation result'
                    )
            else:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: InterAgentDelegateObservation not for this agent ({self.agent.name}). '
                    f'It\'s for {observation.original_delegator_agent_name}'
                )
            # else: This observation is for some other delegator, this controller instance ignores it.
            # This should not happen if events are correctly routed only to the relevant controller's on_event.

    # Modified signature
    async def _handle_message_action(
        self, action: MessageAction, originating_stream: 'EventStreamType'
    ) -> None:
        # First, check if this is an inter-agent task, regardless of source
        is_delegated_task = (
            action.content and action.content.startswith(INTER_AGENT_TASK_PREFIX)
        )
        recall_query = action.content

        if is_delegated_task:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} received inter-agent task message: {action.content[:200]}...'
            )

            self.log('info', f'Received an inter-agent task: {action.content}')
            try:
                payload_str = action.content[len(INTER_AGENT_TASK_PREFIX) :]
                payload = json.loads(payload_str)
                original_delegator = payload.get('original_delegator_agent_name')
                task_details = payload.get('task_details')

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Parsed delegation payload. Delegator: {original_delegator}, '
                    f'Task details: {task_details}, Current delegated_by: {self.state.delegated_by_agent_name}'
                )

                if original_delegator and task_details:
                    self.state.delegated_by_agent_name = original_delegator

                    logger.info(
                        f'🔍 DELEGATION_DEBUG: Set delegated_by_agent_name={original_delegator} for agent {self.agent.name}'
                    )

                    # Extract a better query for the recall action
                    recall_query = task_details.get('task', action.content)
                    self.log(
                        'info',
                        f'Task delegated from {original_delegator}. Details: {task_details}. Setting agent to RUNNING.',
                    )
                    self.event_stream.add_event(
                        AgentThinkObservation(
                            content=f'Received delegated task from {original_delegator}. Task: {str(task_details)[:100]}...'
                        ),
                        EventSource.AGENT,
                    )
                    if self.get_agent_state() != AgentState.RUNNING:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Setting delegated agent {self.agent.name} to RUNNING state'
                        )
                        await self.set_agent_state_to(AgentState.RUNNING)

                    else:
                        logger.info(
                            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} already in RUNNING state after receiving delegation'
                        )
                else:
                    logger.error(
                        f'🔍 DELEGATION_DEBUG: Malformed inter-agent task payload: {payload_str}'
                    )
                    self.log('error', f'Malformed inter-agent task payload: {payload_str}')
                    self.event_stream.add_event(
                        ErrorObservation(content='Malformed inter-agent task received.'),
                        EventSource.AGENT,
                    )

            except (json.JSONDecodeError, TypeError) as e:
                logger.error(
                    f'🔍 DELEGATION_DEBUG: Failed to decode JSON from inter-agent task: {action.content}. Error: {e}'
                )
                self.log(
                    'error',
                    f'Failed to decode or process JSON from inter-agent task: {action.content}. Error: {e}',
                )
                self.event_stream.add_event(
                    ErrorObservation(
                        content='Failed to decode or process inter-agent task message.'
                    ),
                    EventSource.AGENT,
                )

        # Second, decide if a recall is needed based on the source
        if action.source == EventSource.USER:
            if action.wait_for_response:
                return  # we're explicitly waiting for the user, no recall

            log_level = 'info' if os.getenv('LOG_ALL_EVENTS') in ('true', '1') else 'debug'
            self.log(
                log_level,
                str(action),
                extra={'msg_type': 'ACTION', 'event_source': EventSource.USER},
            )

            # Extend max iterations when the user sends a message (only in non-headless mode)
            if self._initial_max_iterations is not None and not self.headless_mode:
                self.state.max_iterations = (
                    self.state.iteration + self._initial_max_iterations
                )
                if self.state.traffic_control_state in (
                    TrafficControlState.THROTTLING,
                    TrafficControlState.PAUSED,
                ):
                    self.state.traffic_control_state = TrafficControlState.NORMAL
                self.log('debug', f'Extended max iterations to {self.state.max_iterations}')

            # Determine recall type
            first_user_msg = self._first_user_message(originating_stream)
            is_first = action.id == first_user_msg.id if first_user_msg else False
            recall_type = (
                RecallType.WORKSPACE_CONTEXT if is_first else RecallType.KNOWLEDGE
            )

            # Trigger recall
            recall_action = RecallAction(query=recall_query, recall_type=recall_type)
            self._pending_action = recall_action

            # Add logging after RecallAction creation:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                f'Query: {recall_query[:100]}..., '
                f'Recall type: {recall_type}, '
                f'Setting as pending: {self._pending_action is not None}'
            )

            self.event_stream.add_event(recall_action, EventSource.USER)

            if self.get_agent_state() != AgentState.RUNNING:
                await self.set_agent_state_to(AgentState.RUNNING)

        elif action.source == EventSource.AGENT:
            # If it was a delegated task, we already handled it.
            # Now handle regular agent-to-self messages that are NOT delegated tasks.
            if self._waiting_on_delegate and action.wait_for_response:
                action.wait_for_response = False  # ← neutralise the flag

            if not is_delegated_task:
                recall_action = RecallAction(
                    query=action.content, recall_type=RecallType.KNOWLEDGE
                )
                self._pending_action = recall_action

                # Add logging after RecallAction creation:
                logger.info(
                    f'🔍 DELEGATION_DEBUG: Created RecallAction for {self.agent.name}. '
                    f'Query: {action.content[:100]}..., '
                    f'Recall type: {RecallType.KNOWLEDGE}, '
                    f'Setting as pending: {self._pending_action is not None}'
                )

                self.event_stream.add_event(recall_action, EventSource.AGENT)

            # Handle wait_for_response for all agent messages
            if action.wait_for_response:
                await self.set_agent_state_to(AgentState.AWAITING_USER_INPUT)

    async def _handle_app_is_running_action(self, action: AppIsRunning) -> None:
        """Handle AppIsRunning action from the agent."""

        if action.app_is_running:
            # App is starting
            if action.port:
                self.log('info', f'Application started on port {action.port}')
                # Note: No observation created to avoid agent loop
            else:
                self.log(
                    'warning', 'AppIsRunning action for start received without port number'
                )
                # Create error observation only for invalid actions
                error_obs = ErrorObservation(
                    content='Application start notification received but no port specified'
                )
                error_obs._cause = action.id
                self.event_stream.add_event(error_obs, EventSource.AGENT)
        else:
            # App is stopping
            port_msg = f'on port {action.port}' if action.port else ''
            self.log('info', f'Application stopped {port_msg}')
            # Note: No observation created to avoid agent loop

    def _reset(self) -> None:
        logger.info(
            f"🔍plan_debugging: CONTROLLER RESET - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Had pending plan: {self._pending_plan_action is not None}"
        )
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
                    found_observation = True
                    break
            # make a new ErrorObservation with the tool call metadata
            if not found_observation:
                obs = ErrorObservation(content='The action has not been executed.')
                obs.tool_call_metadata = self._pending_action.tool_call_metadata
                obs._cause = self._pending_action.id  # type: ignore[attr-defined]
                self.event_stream.add_event(
                    obs, EventSource.AGENT
                )  # Add to its own stream

        # NOTE: RecallActions don't need an ErrorObservation upon reset, as long as they have no tool calls

        # reset the pending action, this will be called when the agent is STOPPED or ERROR
        self._pending_action = None
        self._pending_plan_action = None  # NEW: Reset pending plan action
        self._pending_api_values_action = None  # NEW: Reset pending API values action

        logger.info(
            f"🔍plan_debugging: _reset called for controller {self.id}. "
            f"_pending_plan_action cleared"
        )
        self.agent.reset()
        # Reset inter-agent delegation state upon a full reset for this controller
        logger.info(
            f'🔍 DELEGATION_DEBUG: Resetting agent controller for {self.agent.name}. '
            f'Clearing delegated_by_agent_name (was: {self.state.delegated_by_agent_name}), '
            f'Clearing _waiting_on_delegate (was: {self._waiting_on_delegate})'
        )
        self.state.delegated_by_agent_name = None
        self._waiting_on_delegate = False

    async def set_agent_state_to(self, new_state: AgentState) -> None:
        logger.info(
            f"🔍plan_debugging: set_agent_state_to called for {self.agent.name}. "
            f"Controller ID: {self.id}, Current state: {self.state.agent_state}, "
            f"New state: {new_state}, Has pending plan: {self._pending_plan_action is not None}"
        )
        if new_state == self.state.agent_state:
            return

        logger.info(
            f'🔍 DELEGATION_DEBUG: Setting agent {self.agent.name} state from {self.state.agent_state} to {new_state}. '
            f'Delegated by: {self.state.delegated_by_agent_name}, '
            f'Waiting on delegate: {self._waiting_on_delegate}'
        )

        self.log(
            'info',
            f'Setting agent({self.agent.name}) state from {self.state.agent_state} to {new_state}',
        )

        if new_state in (AgentState.STOPPED, AgentState.ERROR):
            # sync existing metrics BEFORE resetting the agent
            await self.update_state_after_step()
            self.state.metrics.merge(self.state.local_metrics)
            self._reset()
        elif (
            new_state == AgentState.RUNNING
            and self.state.agent_state == AgentState.PAUSED
            and self.state.traffic_control_state == TrafficControlState.THROTTLING
        ):
            # user intends to interrupt traffic control and let the task resume temporarily
            self.state.traffic_control_state = TrafficControlState.PAUSED
            # User has chosen to deliberately continue - lets double the max iterations
            if (
                self.state.iteration is not None
                and self.state.max_iterations is not None
                and self._initial_max_iterations is not None
                and not self.headless_mode
            ):
                if self.state.iteration >= self.state.max_iterations:
                    self.state.max_iterations += self._initial_max_iterations

            if (
                self.state.metrics.accumulated_cost is not None
                and self.max_budget_per_task is not None
                and self._initial_max_budget_per_task is not None
            ):
                if self.state.metrics.accumulated_cost >= self.max_budget_per_task:
                    self.max_budget_per_task += self._initial_max_budget_per_task
        elif self._pending_action is not None and new_state in (
            AgentState.USER_CONFIRMED,
            AgentState.USER_REJECTED,
        ):
            if hasattr(self._pending_action, 'thought'):
                self._pending_action.thought = ''
            confirmation_status = (
                ActionConfirmationStatus.CONFIRMED
                if new_state == AgentState.USER_CONFIRMED
                else ActionConfirmationStatus.REJECTED
            )
            # Ensure confirmation_state attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, 'confirmation_state'):
                self._pending_action.confirmation_state = confirmation_status
            # Ensure _id attribute exists or handle potential AttributeError
            if hasattr(self._pending_action, '_id'):
                self._pending_action._id = None
            self.event_stream.add_event(
                self._pending_action, EventSource.AGENT
            )  # Add to its own stream

        self.state.agent_state = new_state

        # Create observation with reason field if it's an error state
        reason = self.state.last_error if new_state == AgentState.ERROR else ''
        # Add AgentStateChangedObservation to its own stream
        self.event_stream.add_event(
            AgentStateChangedObservation('', self.state.agent_state, reason),
            EventSource.ENVIRONMENT,
        )

    def get_agent_state(self) -> AgentState:
        return self.state.agent_state

    # This is for the original AgentDelegateAction (sub-tasking within the same controller context conceptually)

    async def start_delegate(self, action: AgentDelegateAction) -> None:
        logger.info(
            f'Controller {self.id} ({self.agent.name}) starting SUB-delegate for agent type: {action.agent} with model: {action.model}'
        )
        try:
            agent_cls: Type[Agent] = Agent.get_cls(action.agent)
        except Exception as e:
            logger.error(f'Failed to get agent class for sub-delegate {action.agent}: {e}')
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to sub-delegate to agent {action.agent}: {e}'
                ),
                EventSource.AGENT,
            )
            return

        try:
            # ========== MODIFIED SECTION: Dynamic LLM Selection ==========
            agent_config = self.agent_configs.get(action.agent, self.agent.config)
            
            # Determine which LLM to use based on the agent and role
            llm_config = None
            llm = None
            
            # Check if we have a specific LLM config for this agent in agent_to_llm_config
            if self.agent_to_llm_config and action.agent in self.agent_to_llm_config:
                llm_config = self.agent_to_llm_config[action.agent]
                logger.info(f"Using agent-specific LLM config for {action.agent}")
            
            # Special handling for Designer and General_Executor roles
            elif action.role == 'designer' and self.agent_to_llm_config:
                # Designer role - check for Designer agent config
                llm_config = self.agent_to_llm_config.get('Designer')
                if llm_config:
                    logger.info(f"Using Designer LLM config for role 'designer'")
            elif action.role == 'General_Executor' and self.agent_to_llm_config:
                # General_Executor role - check for General_Executor agent config
                llm_config = self.agent_to_llm_config.get('General_Executor')
                if llm_config:
                    logger.info(f"Using General_Executor LLM config for role 'General_Executor'")
            
            # If no specific config found or action.model is specified, use the model from action
            if not llm_config and action.model:
                # Try to get the model from shared config (for backward compatibility)
                try:
                    from openhands.server.shared import config as shared_config
                    llm_config = shared_config.get_llm_config(action.model)
                    logger.info(f"Using model '{action.model}' from action for sub-delegate")
                except Exception as e:
                    logger.warning(f"Could not load model '{action.model}' from shared config: {e}")
            
            # Final fallback to default LLM
            if not llm_config:
                if self.agent_to_llm_config:
                    # Use the parent agent's LLM config as fallback
                    parent_agent_name = self.agent.name.replace('Agent', '') + 'Agent'
                    llm_config = self.agent_to_llm_config.get(parent_agent_name)
                
                if not llm_config:
                    # Ultimate fallback
                    logger.warning(f"No LLM config found for sub-delegate {action.agent}, using agent's LLM")
                    llm_config = self.agent.llm.config
            
            # Create LLM instance
            llm = LLM(config=llm_config, retry_listener=self._notify_on_llm_retry)
            
            logger.info(
                f"Sub-delegate {action.agent} will use model: {llm_config.model} "
                f"(provider: {getattr(llm_config, 'custom_llm_provider', 'default')})"
            )
            # ========== END MODIFIED SECTION ==========
            
            # Create the delegate agent instance
            delegate_agent_instance_args = {'llm': llm, 'config': agent_config}
            if action.role:
                try:
                    delegate_agent_instance = agent_cls(
                        **delegate_agent_instance_args, role=action.role
                    )
                except TypeError:
                    logger.warning(
                        f"Agent class {agent_cls.__name__} does not accept 'role'. Creating without it for sub-delegation."
                    )
                    delegate_agent_instance = agent_cls(**delegate_agent_instance_args)
            else:
                delegate_agent_instance = agent_cls(**delegate_agent_instance_args)

            # Sub-delegate state
            delegate_state = State(
                session_id=self.id,  # Sub-delegate shares session_id concept for state file
                agent_name=delegate_agent_instance.name,  # Set agent name for sub-delegate's state
                inputs=action.inputs or {},
                local_iteration=0,
                iteration=self.state.iteration,  # Global iteration continues
                max_iterations=self.state.max_iterations,
                delegate_level=self.state.delegate_level + 1,
                metrics=self.state.metrics,  # Shared global metrics
                # Sub-delegate starts from the current tip of the PARENT'S stream
                start_id=self.event_stream.get_latest_event_id() + 1,
            )

            # Create the sub-delegate controller
            self.delegate_controller = AgentController(
                sid=f"{self.id}-subdelegate-{action.agent.replace('Agent','')}-{delegate_state.delegate_level}",
                agent=delegate_agent_instance,
                event_stream=self.event_stream,  # IMPORTANT: Sub-delegate uses parent's stream
                max_iterations=self.state.max_iterations,
                max_budget_per_task=self.max_budget_per_task,
                agent_to_llm_config=self.agent_to_llm_config,  # Pass along LLM configs
                agent_configs=self.agent_configs,
                initial_state=delegate_state,
                is_delegate=True,  # Mark as a sub-delegate
                headless_mode=self.headless_mode,
                status_callback=self.status_callback,
                other_agent_streams=self.other_agent_streams,
            )
            self.delegate_controller.parent_controller = self  # Link back to parent
            logger.info(
                f'Controller {self.id} successfully created sub-delegate controller: '
                f'{self.delegate_controller.id} for agent {delegate_agent_instance.name} '
                f'using model {llm.config.model}'
            )

        except Exception as e:
            logger.error(
                f'Failed to create sub-delegate agent controller for {action.agent}: {e}',
                exc_info=True,
            )
            self.event_stream.add_event(
                ErrorObservation(
                    content=f'Failed to create sub-delegate for {action.agent}: {e}'
                ),
                EventSource.AGENT,
            )
            self.delegate_controller = None  # Ensure it's None on failure
            
    # For original AgentDelegateAction (sub-tasking)
    async def end_delegate(self) -> None:
        if self.delegate_controller is None:
            logger.warning(
                f'Controller {self.id} ({self.agent.name}) attempted to end sub-delegate, but no sub-delegate exists.'
            )
            return

        delegate_agent_name = (
            self.delegate_controller.agent.name
            if self.delegate_controller.agent
            else 'UnknownSubDelegate'
        )
        delegate_final_state = self.delegate_controller.get_agent_state()
        logger.info(
            f'Controller {self.id} ({self.agent.name}) ending sub-delegate ({delegate_agent_name}) with state: {delegate_final_state}'
        )
        # sync iteration counter
        self.state.iteration = self.delegate_controller.state.iteration
        # graceful close of delegate controller
        try:
            await self.delegate_controller.close(
                set_stop_state=False
            )  # Don't let delegate set its own final STOPPED state, parent controls flow
        except Exception as e:
            logger.error(f'Error closing sub-delegate: {e}')

        obs_content = f'Sub-delegate {delegate_agent_name} finished.'
        delegate_outputs = {}
        if self.delegate_controller.state:  # Check if state exists
            delegate_outputs = self.delegate_controller.state.outputs or {}
            if delegate_outputs:
                obs_content += f' Outputs: {delegate_outputs}'

        # Observation goes to the parent's (this controller's) stream
        obs = AgentDelegateObservation(outputs=delegate_outputs, content=obs_content)
        obs._cause = (
            self.delegate_controller.state.history[-1].id
            if self.delegate_controller.state.history
            else None
        )  # Link to last action of delegate

        # Reset sub-delegate refs *before* processing the observation that might trigger a new step
        self.delegate_controller = None
        # Parent controller processes the observation from the sub-delegate
        await self._on_event(obs, self.event_stream)
        logger.info(
            f'Controller {self.id} ({self.agent.name}) processed sub-delegate completion. Parent can resume.'
        )

    async def _step(self) -> None:
        logger.info(
            f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} entering _step. '
            f'State: {self.get_agent_state()}, '
            f'waiting_on_delegate: {self._waiting_on_delegate}, '
            f'pending_action: {self._pending_action is not None}, '
            f'delegated_by: {self.state.delegated_by_agent_name}'
        )

        logger.info(
            f'🔍plan_debugging: Entering _step. Agent state: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}, pending_action: {self._pending_action is not None}'
        )
        if self.get_agent_state() != AgentState.RUNNING or self._waiting_on_delegate:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step. '
                f'State: {self.get_agent_state()}, waiting_on_delegate: {self._waiting_on_delegate}'
            )
            return

        if self._pending_action:
            logger.info(
                f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} skipping step due to pending action: {type(self._pending_action).__name__}'
            )
            return

        self.log(
            'info',
            f'LEVEL {self.state.delegate_level} LOCAL_STEP {self.state.local_iteration} GLOBAL_STEP {self.state.iteration}',
            extra={'msg_type': 'STEP'},
        )

        stop_step = False
        if self.state.iteration >= self.state.max_iterations:
            stop_step = await self._handle_traffic_control(
                'iteration', self.state.iteration, self.state.max_iterations
            )
        if (
            self.max_budget_per_task is not None
            and self.state.metrics.accumulated_cost > self.max_budget_per_task
        ):
            stop_step = await self._handle_traffic_control(
                'budget',
                self.state.metrics.accumulated_cost,
                self.max_budget_per_task,
            )
        if stop_step:
            logger.warning(f'Agent {self.agent.name} stopping due to traffic control.')
            return

        if self._is_stuck():
            await self._react_to_exception(
                AgentStuckInLoopError(f'Agent {self.agent.name} got stuck in a loop')
            )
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
                if action_from_agent is None:
                    raise LLMNoActionError('No action was returned by agent.step')
                setattr(
                    action_from_agent, '_source', EventSource.AGENT
                )  # Ensure source is set

                logger.info(
                    f'🔍 DELEGATION_DEBUG: Agent {self.agent.name} generated action: {type(action_from_agent).__name__}'
                )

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
                    if (
                        self.agent.config
                        and self.agent.config.enable_history_truncation
                    ):
                        self.event_stream.add_event(
                            CondensationRequestAction(), EventSource.AGENT
                        )
                        return
                    else:
                        raise LLMContextWindowExceedError(
                            message=str(e)
                        )  # Raise with original message
                else:
                    raise e

        if hasattr(action_from_agent, 'runnable') and action_from_agent.runnable:
            if self.state.confirmation_mode and type(action_from_agent) in (
                CmdRunAction,
                IPythonRunCellAction,
            ):
                if hasattr(action_from_agent, 'confirmation_state'):
                    action_from_agent.confirmation_state = (
                        ActionConfirmationStatus.AWAITING_CONFIRMATION
                    )
            self._pending_action = action_from_agent

        if not isinstance(action_from_agent, NullAction):
            if (
                hasattr(action_from_agent, 'confirmation_state')
                and action_from_agent.confirmation_state
                == ActionConfirmationStatus.AWAITING_CONFIRMATION
            ):
                await self.set_agent_state_to(AgentState.AWAITING_USER_CONFIRMATION)

            # Create and log metrics for frontend display
            self._prepare_metrics_for_frontend(action_from_agent)

            # Add detailed logging before adding to event stream
            logger.info(f"🔍plan_debugging: About to add {type(action_from_agent).__name__} to event stream")
            logger.info(f"🔍plan_debugging: Action details - id: {getattr(action_from_agent, 'id', 'None')}, source: {getattr(action_from_agent, '_source', 'None')}")
            if isinstance(action_from_agent, PlanAction):
                logger.info(f"🔍plan_debugging: PlanAction phases: {action_from_agent.phases}")

            self.event_stream.add_event(
                action_from_agent,
                getattr(action_from_agent, '_source', EventSource.AGENT),
            )
            logger.info(f"🔍plan_debugging: Successfully added {type(action_from_agent).__name__} to event stream")

    def _notify_on_llm_retry(self, retries: int, max_retries: int) -> None:
        if self.status_callback:
            self.status_callback(
                'info', 'STATUS$LLM_RETRY', f'Retrying LLM request, {retries} / {max_retries}'
            )

    async def _handle_traffic_control(
        self, limit_type: str, current_value: float, max_value: float
    ) -> bool:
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
            current_str, max_str = (
                (str(int(current_value)), str(int(max_value)))
                if limit_type == 'iteration'
                else (f'{current_value:.2f}', f'{max_value:.2f}')
            )
            error_message = f'Agent {self.agent.name} reached maximum {limit_type}. Current: {current_str}, Max: {max_str}.'
            if self.headless_mode:
                error_message += ' (headless mode)'
            await self._react_to_exception(RuntimeError(error_message))
            stop_step = True
        return stop_step

    def get_state(self) -> State:
        """Returns the current running state object.

        Returns:
            State: The current state object.
        """
        return self.state

    def set_initial_state(
        self, state: State | None, max_iterations: int, confirmation_mode: bool = False
    ) -> None:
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
                session_id=self.id,  # Use controller's unique ID as session_id for its state
                agent_name=self.agent.name,  # Set agent_name here
                inputs={},
                max_iterations=max_iterations,
                confirmation_mode=confirmation_mode,
            )
            self.state.start_id = 0
            self.log(
                'debug',
                f'Created new state for {self.agent.name}. start_id: {self.state.start_id}',
            )
        else:
            self.state = state
            # Ensure agent_name is set, especially if restoring a state from an older version
            if not hasattr(self.state, 'agent_name') or not self.state.agent_name:
                self.state.agent_name = self.agent.name
            if self.state.start_id <= -1:
                self.state.start_id = 0
            self.log(
                'debug',
                f'Restored state for {self.agent.name}. Initializing history from event {self.state.start_id}',
            )

        # Ensure new fields from State are present if loading older pickled state
        if not hasattr(self.state, 'delegated_by_agent_name'):
            self.state.delegated_by_agent_name = None

        # Always load from the event stream to avoid losing history
        self._init_history()

    def get_trajectory(self, include_screenshots: bool = False) -> list[dict]:
        if not self._closed:
            logger.warning(
                f"Getting trajectory for controller {self.id} ({self.agent.name}) that isn't closed. History might be incomplete."
            )
        return [
            event_to_trajectory(event, include_screenshots)
            for event in self.state.history
        ]

    def _init_history(self) -> None:
        """Initializes the agent's history from the event stream.

        The history is a list of events that:
        - Excludes events of types listed in self.filter_out
        - Excludes events with hidden=True attribute
        - For delegate events (between AgentDelegateAction and AgentDelegateObservation):
            - Excludes all events between the action and observation
            - Includes the delegate action and observation themselves

        """
        # define range of events to fetch
        # delegates start with a start_id and initially won't find any events
        # otherwise we're restoring a previous session
        start_id = self.state.start_id if self.state.start_id >= 0 else 0
        # Use this controller's specific event_stream
        latest_event_id_on_stream = self.event_stream.get_latest_event_id()
        end_id = (
            self.state.end_id
            if self.state.end_id >= 0
            else latest_event_id_on_stream
        )

        # Additional check: if latest_event_id_on_stream is -1 (empty stream), end_id should reflect that.
        if latest_event_id_on_stream == -1:  # Event.INVALID_ID is -1
            end_id = -1  # Ensure end_id is also -1 for an empty stream

        # sanity check
        if (
            start_id > end_id + 1 and end_id != -1
        ):  # Allow start_id=0, end_id=-1 for empty stream
            self.log(
                'warning',
                f'start_id {start_id} > end_id+1 ({end_id+1}). History will be empty for {self.agent.name}.',
            )
            self.state.history = []
            return

        events: list[Event] = []



        # Only attempt to get events if there are any to get
        if end_id >= start_id:
            events.extend(
                list(
                    self.event_stream.get_events(
                        start_id=start_id,
                        end_id=end_id,
                        reverse=False,
                        filter_out_type=self.filter_out,
                        filter_hidden=True,
                    )
                )
            )

        # Filter out events between original AgentDelegateAction/Observation pairs
        # This logic applies to sub-delegation history within this controller's context.
        delegate_ranges: list[tuple[int, int]] = []
        delegate_action_ids: list[int] = []  # stack of unmatched delegate action IDs

        for evt in events:
            if isinstance(evt, AgentDelegateAction):
                delegate_action_ids.append(evt.id)
            elif isinstance(evt, AgentDelegateObservation) and delegate_action_ids:
                # Match with most recent unmatched delegate action
                delegate_ranges.append((delegate_action_ids.pop(), evt.id))

        if delegate_ranges:
            processed_events: list[Event] = []
            event_idx = 0
            for delegate_start_id, delegate_end_id in sorted(delegate_ranges):
                # Add events before delegate range
                while (
                    event_idx < len(events) and events[event_idx].id < delegate_start_id
                ):
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Add the delegate action itself
                if event_idx < len(events) and events[event_idx].id == delegate_start_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
                # Skip events within the delegate range until the observation
                while event_idx < len(events) and events[event_idx].id < delegate_end_id:
                    event_idx += 1
                # Add the delegate observation itself
                if event_idx < len(events) and events[event_idx].id == delegate_end_id:
                    processed_events.append(events[event_idx])
                    event_idx += 1
            # Add any remaining events after last delegate range
            processed_events.extend(events[event_idx:])
            self.state.history = processed_events
        else:
            self.state.history = events

        # If history is not empty, ensure start_id is consistent with the first event in history.
        # This is crucial if truncation or filtering changed the effective start.
        if self.state.history:
            self.state.start_id = self.state.history[0].id
        elif start_id == 0 and end_id == -1:  # Empty stream originally
            self.state.start_id = 0
        # else: start_id remains as is if history is empty due to filtering or non-zero start on empty section

        logger.debug(
            f'History initialized for {self.agent.name} with {len(self.state.history)} events. Effective start_id: {self.state.start_id}'
        )


    def _is_stuck(self) -> bool:
        """Checks if the agent or its delegate is stuck in a loop.

        Returns:
            bool: True if the agent is stuck, False otherwise.
        """
        # check if delegate stuck
        if (
            self.delegate_controller and self.delegate_controller._is_stuck()
        ):
            return True  # Original sub-delegate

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
                prompt_tokens=latest_usage.prompt_tokens,
                completion_tokens=latest_usage.completion_tokens,
                cache_read_tokens=latest_usage.cache_read_tokens,
                cache_write_tokens=latest_usage.cache_write_tokens,
                response_id=latest_usage.response_id,
            )
        action.llm_metrics = metrics

        # Log the metrics information for frontend display
        log_usage: TokenUsage | None = (
            metrics.token_usages[-1] if metrics.token_usages else None
        )
        self.log(
            'debug',
            f'Action metrics - cost: {metrics.accumulated_cost}, tokens (p/c/cr/cw): '
            f'{log_usage.prompt_tokens if log_usage else 0}/{log_usage.completion_tokens if log_usage else 0}/'
            f'{log_usage.cache_read_tokens if log_usage else 0}/{log_usage.cache_write_tokens if log_usage else 0}',
            extra={'msg_type': 'METRICS'},
        )

    def _log_controller_state(self, context: str = ""):
        """Periodic state logging for debugging"""
        logger.debug(
            f"🔍plan_debugging: STATE CHECK {context} - "
            f"Instance: {self._instance_id}, "
            f"Controller ID: {self.id}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Agent state: {self.state.agent_state}"
        )

    def _verify_plan_action_state(self, context: str):
        """Debug method to log current plan action state"""
        logger.info(
            f"🔍plan_debugging: VERIFY STATE at {context} - "
            f"Controller ID: {self.id}, Agent: {self.agent.name}, "
            f"Has pending plan: {self._pending_plan_action is not None}, "
            f"Pending plan ID: {self._pending_plan_action.id if self._pending_plan_action else 'None'}"
        )

    def __repr__(self):
        return f'AgentController(id={self.id}, agent={self.agent.name}, event_stream_agent={self.event_stream.agent_name})'

    def _is_awaiting_observation(self):
        # This logic might need refinement for multi-agent if it looks at global stream state
        # For now, assumes it checks its own stream context
        for event_item in self.event_stream.get_events(
            reverse=True, end_id=self.event_stream.get_latest_event_id()
        ):  # Check its own stream
            if isinstance(event_item, AgentStateChangedObservation):
                return event_item.agent_state == AgentState.RUNNING
        return False

    # Modified to accept stream for context
    def _first_user_message(
        self, stream_to_check: 'EventStreamType'
    ) -> MessageAction | None:
        """Get the first user message for this agent.

        For regular agents, this is the first user message from the beginning (start_id=0).
        For delegate agents, this is.
        ..
        Returns:
            MessageAction | None: The first user message, or None if no user message found
        """
        # This method should ideally check the specific stream associated with this controller
        # The cached message should also be invalidated if the stream context changes, though here it won't.
        # For simplicity, we don't cache here to always get fresh from the given stream.
        # Ensure state.start_id is valid before using it
        current_start_id = self.state.start_id if self.state.start_id >= 0 else 0
        return next(
            (
                e
                for e in stream_to_check.get_events(start_id=current_start_id)
                if isinstance(e, MessageAction) and e.source == EventSource.USER
            ),
            None,
        )
'''
2. openhands/llm/metrics.py:-
'''
import time

from pydantic import BaseModel, Field


class Cost(BaseModel):
    model: str
    cost: float
    timestamp: float = Field(default_factory=time.time)


class ResponseLatency(BaseModel):
    """Metric tracking the round-trip time per completion call."""

    model: str
    latency: float
    response_id: str


class TokenUsage(BaseModel):
    """Metric tracking detailed token usage per completion call."""

    model: str = Field(default='')
    prompt_tokens: int = Field(default=0)
    completion_tokens: int = Field(default=0)
    cache_read_tokens: int = Field(default=0)
    cache_write_tokens: int = Field(default=0)
    response_id: str = Field(default='')

    def __add__(self, other: 'TokenUsage') -> 'TokenUsage':
        """Add two TokenUsage instances together."""
        return TokenUsage(
            model=self.model,
            prompt_tokens=self.prompt_tokens + other.prompt_tokens,
            completion_tokens=self.completion_tokens + other.completion_tokens,
            cache_read_tokens=self.cache_read_tokens + other.cache_read_tokens,
            cache_write_tokens=self.cache_write_tokens + other.cache_write_tokens,
            response_id=self.response_id,
        )


class Metrics:
    """Metrics class can record various metrics during running and evaluation.
    We track:
      - accumulated_cost and costs
      - A list of ResponseLatency
      - A list of TokenUsage (one per call).
    """

    def __init__(self, model_name: str = 'default') -> None:
        self._accumulated_cost: float = 0.0
        self._costs: list[Cost] = []
        self._response_latencies: list[ResponseLatency] = []
        self.model_name = model_name
        self._token_usages: list[TokenUsage] = []
        self._accumulated_token_usage: TokenUsage = TokenUsage(
            model=model_name,
            prompt_tokens=0,
            completion_tokens=0,
            cache_read_tokens=0,
            cache_write_tokens=0,
            response_id='',
        )

    @property
    def accumulated_cost(self) -> float:
        return self._accumulated_cost

    @accumulated_cost.setter
    def accumulated_cost(self, value: float) -> None:
        if value < 0:
            raise ValueError('Total cost cannot be negative.')
        self._accumulated_cost = value

    @property
    def costs(self) -> list[Cost]:
        return self._costs

    @property
    def response_latencies(self) -> list[ResponseLatency]:
        if not hasattr(self, '_response_latencies'):
            self._response_latencies = []
        return self._response_latencies

    @response_latencies.setter
    def response_latencies(self, value: list[ResponseLatency]) -> None:
        self._response_latencies = value

    @property
    def token_usages(self) -> list[TokenUsage]:
        if not hasattr(self, '_token_usages'):
            self._token_usages = []
        return self._token_usages

    @token_usages.setter
    def token_usages(self, value: list[TokenUsage]) -> None:
        self._token_usages = value

    @property
    def accumulated_token_usage(self) -> TokenUsage:
        """Get the accumulated token usage, initializing it if it doesn't exist."""
        if not hasattr(self, '_accumulated_token_usage'):
            self._accumulated_token_usage = TokenUsage(
                model=self.model_name,
                prompt_tokens=0,
                completion_tokens=0,
                cache_read_tokens=0,
                cache_write_tokens=0,
                response_id='',
            )
        return self._accumulated_token_usage

    def add_cost(self, value: float) -> None:
        if value < 0:
            raise ValueError('Added cost cannot be negative.')
        self._accumulated_cost += value
        self._costs.append(Cost(cost=value, model=self.model_name))

    def add_response_latency(self, value: float, response_id: str) -> None:
        self._response_latencies.append(
            ResponseLatency(
                latency=max(0.0, value), model=self.model_name, response_id=response_id
            )
        )

    def add_token_usage(
        self,
        prompt_tokens: int,
        completion_tokens: int,
        cache_read_tokens: int,
        cache_write_tokens: int,
        response_id: str,
    ) -> None:
        """Add a single usage record."""
        usage = TokenUsage(
            model=self.model_name,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            cache_read_tokens=cache_read_tokens,
            cache_write_tokens=cache_write_tokens,
            response_id=response_id,
        )
        self._token_usages.append(usage)

        # Update accumulated token usage using the __add__ operator
        self._accumulated_token_usage = self.accumulated_token_usage + TokenUsage(
            model=self.model_name,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            cache_read_tokens=cache_read_tokens,
            cache_write_tokens=cache_write_tokens,
            response_id='',
        )

    def merge(self, other: 'Metrics') -> None:
        """Merge 'other' metrics into this one."""
        self._accumulated_cost += other.accumulated_cost
        self._costs += other._costs
        # use the property so older picked objects that lack the field won't crash
        self.token_usages += other.token_usages
        self.response_latencies += other.response_latencies

        # Merge accumulated token usage using the __add__ operator
        self._accumulated_token_usage = (
            self.accumulated_token_usage + other.accumulated_token_usage
        )

    def get(self) -> dict:
        """Return the metrics in a dictionary."""
        return {
            'accumulated_cost': self._accumulated_cost,
            'accumulated_token_usage': self.accumulated_token_usage.model_dump(),
            'costs': [cost.model_dump() for cost in self._costs],
            'response_latencies': [
                latency.model_dump() for latency in self._response_latencies
            ],
            'token_usages': [usage.model_dump() for usage in self._token_usages],
        }

    def reset(self) -> None:
        self._accumulated_cost = 0.0
        self._costs = []
        self._response_latencies = []
        self._token_usages = []
        # Reset accumulated token usage with a new instance
        self._accumulated_token_usage = TokenUsage(
            model=self.model_name,
            prompt_tokens=0,
            completion_tokens=0,
            cache_read_tokens=0,
            cache_write_tokens=0,
            response_id='',
        )

    def log(self) -> str:
        """Log the metrics."""
        metrics = self.get()
        logs = ''
        for key, value in metrics.items():
            logs += f'{key}: {value}\n'
        return logs

    def __repr__(self) -> str:
        return f'Metrics({self.get()}'
'''
3. openhands/events/serialization/event.py:-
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
                    # Set accumulated token usage if available
                    if 'accumulated_token_usage' in value:
                        metrics._accumulated_token_usage = TokenUsage(
                            **value.get('accumulated_token_usage', {})
                        )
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