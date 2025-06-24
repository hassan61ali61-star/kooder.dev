// frontend/src/routes/_oh.app/hooks/use-handle-ws-events.ts
import React from "react";
import { useDispatch } from "react-redux";
import { useWsClient } from "#/context/ws-client-provider";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { addErrorMessage } from "#/state/chat-slice";
import { setPreviews, addPreview, removePreview } from "#/state/preview-slice";
import { AgentState } from "#/types/agent-state";
import { ErrorObservation } from "#/types/core/observations";
import { useEndSession } from "../../../hooks/use-end-session";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { PreviewInfo } from "#/api/open-hands.types";

interface ServerError {
  error: boolean | string;
  message: string;
  [key: string]: unknown;
}

const isServerError = (data: object): data is ServerError => "error" in data;

const isErrorObservation = (data: object): data is ErrorObservation =>
  "observation" in data && data.observation === "error";

export const useHandleWSEvents = () => {
  const { events, send } = useWsClient();
  const endSession = useEndSession();
  const dispatch = useDispatch();

  React.useEffect(() => {
    if (!events.length) {
      return;
    }
    const event = events[events.length - 1];

    if (isServerError(event)) {
      if (event.error_code === 401) {
        displayErrorToast("Session expired.");
        endSession();
        return;
      }

      if (typeof event.error === "string") {
        displayErrorToast(event.error);
      } else {
        displayErrorToast(event.message);
      }
      return;
    }

    if (event.type === "error") {
      const message: string = `${event.message}`;
      if (message.startsWith("Agent reached maximum")) {
        // We set the agent state to paused here - if the user clicks resume, it auto updates the max iterations
        send(generateAgentStateChangeEvent(AgentState.PAUSED));
      }
    }

    if (isErrorObservation(event)) {
      dispatch(
        addErrorMessage({
          id: event.extras?.error_id,
          message: event.message,
        }),
      );
    }

    // Handle preview-related WebSocket events
    if (typeof event === 'object' && event !== null) {
      // Handle app status updates
      if ('type' in event && event.type === 'app_status_update') {
        const appEvent = event as any;
        if (appEvent.apps && Array.isArray(appEvent.apps)) {
          const previewInfos: PreviewInfo[] = appEvent.apps.map((app: any) => ({
            port: app.port || 3000,
            ready: app.ready !== false,
            baseUrl: app.baseUrl || `http://localhost:${app.port || 3000}`,
            process: app.process || app.name || `App on port ${app.port}`,
            pid: app.pid,
            host: app.host || 'localhost',
            command: app.command,
            framework: app.framework,
            detected_at: app.detected_at,
            container_port: app.container_port,
          }));
          dispatch(setPreviews(previewInfos));
        }
      }
      
      // Handle individual app started events
      if ('type' in event && event.type === 'app_started') {
        const appEvent = event as any;
        if (appEvent.app) {
          const newApp: PreviewInfo = {
            port: appEvent.app.port || 3000,
            ready: true,
            baseUrl: appEvent.app.baseUrl || `http://localhost:${appEvent.app.port || 3000}`,
            process: appEvent.app.process || appEvent.app.name || `App on port ${appEvent.app.port}`,
            pid: appEvent.app.pid,
            host: appEvent.app.host || 'localhost',
            command: appEvent.app.command,
            framework: appEvent.app.framework,
            detected_at: appEvent.app.detected_at,
            container_port: appEvent.app.container_port,
          };
          dispatch(addPreview(newApp));
        }
      }
      
      // Handle individual app stopped events
      if ('type' in event && event.type === 'app_stopped') {
        const appEvent = event as any;
        if (appEvent.port) {
          dispatch(removePreview(appEvent.port));
        }
      }
      
      // Handle command output that might indicate server starts
      if ('observation' in event && event.observation === 'cmd_output') {
        const cmdEvent = event as any;
        const content = cmdEvent.content || '';
        
        // Look for common patterns that indicate a server has started
        const serverPatterns = [
          /server.*(?:running|listening|started).*(?:port|:)\s*(\d+)/i,
          /listening.*(?:port|:)\s*(\d+)/i,
          /development server.*(\d+)/i,
          /local:\s*http:\/\/.*:(\d+)/i,
          /server.*http:\/\/.*:(\d+)/i
        ];
        
        for (const pattern of serverPatterns) {
          const match = content.match(pattern);
          if (match && match[1]) {
            const port = parseInt(match[1], 10);
            if (port && port > 1000 && port < 65535) {
              // Detected a server start, but we should wait for the backend to send proper app_status_update
              console.log(`Detected potential server on port ${port} from command output`);
              // The backend monitoring will pick this up and send proper events
            }
          }
        }
      }
    }
  }, [events.length, send, endSession, dispatch]);
};