// frontend/src/routes/_oh.app/hooks/use-handle-ws-events.ts
import React from "react";
import { useDispatch } from "react-redux";
import { useWsClient } from "#/context/ws-client-provider";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { addErrorMessage } from "#/state/chat-slice";
import { appStarted, appStopped, setError } from "#/state/preview-slice";
import { AgentState } from "#/types/agent-state";
import { ErrorObservation } from "#/types/core/observations";
import { useEndSession } from "../../../hooks/use-end-session";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { AppIsRunningEvent } from "#/api/open-hands.types";

interface ServerError {
  error: boolean | string;
  message: string;
  [key: string]: unknown;
}

const isServerError = (data: object): data is ServerError => "error" in data;

const isErrorObservation = (data: object): data is ErrorObservation =>
  "observation" in data && data.observation === "error";

const isAppIsRunningEvent = (data: object): data is AppIsRunningEvent =>
  "app_is_running" in data && typeof data.app_is_running === "boolean";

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

    // Handle AppIsRunning events
    if (isAppIsRunningEvent(event)) {
      if (event.app_is_running && event.port) {
        // App started
        dispatch(appStarted({ port: event.port }));
      } else if (!event.app_is_running && event.port) {
        // App stopped
        dispatch(appStopped({ port: event.port }));
      } else {
        console.warn("Received AppIsRunning event with invalid data:", event);
      }
    }

    // Handle other app-related events (if any)
    if (typeof event === 'object' && event !== null) {
      // Handle legacy event types if they exist
      if ('type' in event) {
        switch (event.type) {
          case 'app_started':
            const startEvent = event as any;
            if (startEvent.port) {
              dispatch(appStarted({ port: startEvent.port }));
            }
            break;
            
          case 'app_stopped':
            const stopEvent = event as any;
            if (stopEvent.port) {
              dispatch(appStopped({ port: stopEvent.port }));
            }
            break;
            
          case 'preview_error':
            const errorEvent = event as any;
            dispatch(setError(errorEvent.message || 'An error occurred with the preview'));
            break;
        }
      }
    }
  }, [events.length, send, endSession, dispatch]);
};