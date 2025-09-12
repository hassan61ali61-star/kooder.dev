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
import { queryClient } from "#/entry.client";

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
    const { app_is_running, port, file_paths } = message.args;
    
    // Extensive debug logging to understand what's coming from backend
    console.log('🔴 AppIsRunning Action Received:', {
      app_is_running,
      port,
      file_paths,
      file_paths_type: typeof file_paths,
      file_paths_is_array: Array.isArray(file_paths),
      file_paths_length: Array.isArray(file_paths) ? file_paths.length : 'N/A',
      full_message_args: message.args,
      full_message: message
    });
    
    if (typeof app_is_running !== 'boolean') {
      console.warn('AppIsRunning action received with invalid app_is_running value:', app_is_running);
      return;
    }

    if (app_is_running) {
      // App started
      if (typeof port === 'number' && port > 0) {
        // Extract file_paths - handle various formats
        let filePaths: string[] | undefined = undefined;
        
        if (file_paths) {
          if (Array.isArray(file_paths)) {
            filePaths = file_paths;
          } else if (typeof file_paths === 'string') {
            // If it's a single string, convert to array
            filePaths = [file_paths];
          } else {
            console.warn('file_paths is in unexpected format:', file_paths);
          }
        }
        
        console.log('🟢 Dispatching appStarted with:', { 
          port, 
          filePaths,
          hasFiles: !!(filePaths && filePaths.length > 0),
          fileCount: filePaths?.length || 0
        });
        
        // Dispatch with autoNavigate flag and filePaths
        // clearExisting defaults to true in the reducer, so it will clear previous apps
        store.dispatch(appStarted({ 
          port, 
          autoNavigate: true,
          filePaths,
          clearExisting: true // Explicitly clear existing apps (refresh behavior)
        }));
        
        // Customize message based on whether files are provided
        if (filePaths && filePaths.length > 0) {
          const fileList = filePaths.join(', ');
          store.dispatch(addAssistantMessage(
            `Application started on port ${port} with ${filePaths.length} file(s): ${fileList}. The preview has been refreshed.`
          ));
        } else {
          store.dispatch(addAssistantMessage(
            `Application started on port ${port}. The preview has been refreshed.`
          ));
        }
      } else {
        console.warn('AppIsRunning action for app start received without valid port:', port);
      }
    } else {
      // App stopped
      if (typeof port === 'number' && port > 0) {
        store.dispatch(appStopped({ port }));
        store.dispatch(addAssistantMessage(`Application on port ${port} has been stopped.`));
      } else {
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
    
    // Only add thought as a message if it's not a "think" action
    if (
      message.args &&
      message.args.thought &&
      message.action !== ActionType.THINK
    ) {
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
  // Info message with conversation_title indicates new title for conversation
  if (message.type === "info" && message.conversation_title) {
    const conversationId = message.message;

    // Invalidate the conversation query to trigger a refetch with the new title
    queryClient.invalidateQueries({
      queryKey: ["user", "conversation", conversationId],
    });
  } else if (message.type === "info") {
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