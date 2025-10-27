// frontend/src/components/features/chat/chat-interface.tsx

import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import {
  addUserMessage,
  updatePlanStatus,
  updateAPIValuesStatus,
} from "#/state/chat-slice";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages, shouldDisableChatInput } from "./messages";
import { ActionSuggestions } from "./action-suggestions";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { useUploadFiles } from "#/hooks/mutation/use-upload-files";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { Controls } from "../controls/controls";
import { OAuthReconnectBanner } from "#/components/OAuthReconnectBanner";
import { useSettings } from "#/hooks/query/use-settings";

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
  const { t } = useTranslation();
  const { send, isLoadingMessages } = useWsClient();
  const dispatch = useDispatch();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { scrollDomToBottom, onChatBodyScroll, hitBottom } =
    useScrollToBottom(scrollRef);

  const { messages } = useSelector((state: RootState) => state.chat);
  const { curAgentState } = useSelector((state: RootState) => state.agent);
  
  const { data: settings } = useSettings();
  const [dismissedBanner, setDismissedBanner] = React.useState(false);

  const [feedbackPolarity, setFeedbackPolarity] = React.useState<
    "positive" | "negative"
  >("positive");
  const [feedbackModalIsOpen, setFeedbackModalIsOpen] = React.useState(false);
  
  // Get list of providers needing OAuth reconnection
  const providersNeedingReconnection = React.useMemo(() => {
    if (!settings?.oauth_reconnection_required || dismissedBanner) return [];
    return Object.entries(settings.oauth_reconnection_required)
      .filter(([_, needsReconnection]) => needsReconnection === true)
      .map(([provider, _]) => provider);
  }, [settings?.oauth_reconnection_required, dismissedBanner]);
  const [messageToSend, setMessageToSend] = React.useState<string | null>(null);

  // Handler for action suggestions that populates the input and focuses it
  const handleSuggestionClick = (value: string) => {
    setMessageToSend(value);
    
    // Focus the input after a brief delay to ensure state is updated
    setTimeout(() => {
      const textarea = document.querySelector('textarea[name="chat-input"]') as HTMLTextAreaElement;
      if (textarea) {
        textarea.focus();
        // Move cursor to end of text
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      }
    }, 100);
  };
  
  const { selectedRepository, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();
  const { mutateAsync: uploadFiles } = useUploadFiles();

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

  // Add API values handling function
  const handleAPIValuesSubmit = (messageId: string, values: Record<string, string>) => {
    dispatch(updateAPIValuesStatus({ messageId, status: 'submitted', values }));
    send({
      type: "api_values_response",
      messageId,
      values
    });
  };

  // Check if input should be disabled due to pending plan ONLY
  const hasPendingPlan = shouldDisableChatInput(messages);

  // Original disabled conditions + plan pending check (API values no longer block)
  const isInputDisabled =
    curAgentState === AgentState.LOADING ||
    curAgentState === AgentState.AWAITING_USER_CONFIRMATION ||
    hasPendingPlan; // Only plans block input now

  const handleSendMessage = async (
    content: string,
    images: File[],
    files: File[],
  ) => {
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
    const promises = images.map((image) => convertImageToBase64(image));

    const imageUrls = await Promise.all(promises);

    const timestamp = new Date().toISOString();
    const pending = true;
    dispatch(addUserMessage({ content, imageUrls, timestamp, pending }));

    const { skipped_files: skippedFiles, uploaded_files: uploadedFiles } =
      files.length > 0
        ? await uploadFiles({ conversationId: params.conversationId!, files })
        : { skipped_files: [], uploaded_files: [] };

    skippedFiles.forEach((f) => displayErrorToast(f.reason));

    const filePrompt = `${t("CHAT_INTERFACE$AUGMENTED_PROMPT_FILES_TITLE")}: ${uploadedFiles.join("\n\n")}`;
    const prompt =
      uploadedFiles.length > 0 ? `${content}\n\n${filePrompt}` : content;

    send(createChatMessage(prompt, imageUrls, uploadedFiles, timestamp));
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
      {/* Use the redesigned Controls component as the header */}
      <Controls />

      {/* OAuth Reconnection Banner */}
      {providersNeedingReconnection.length > 0 && (
        <div className="px-4 pt-4">
          <OAuthReconnectBanner 
            providersNeedingReconnection={providersNeedingReconnection}
            onDismiss={() => setDismissedBanner(true)}
          />
        </div>
      )}

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        onScroll={(e) => onChatBodyScroll(e.currentTarget)}
        className="custom-scrollbar flex flex-col grow overflow-y-auto overflow-x-hidden px-2 pt-4 gap-2 fast-smooth-scroll"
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
            onAPIValuesSubmit={handleAPIValuesSubmit}
          />
        )}
      </div>

      {/* Action Suggestions - Fixed above input */}
      {isWaitingForUserInput && (
        <div className="px-2">
          <ActionSuggestions
            onSuggestionsClick={handleSuggestionClick}
          />
        </div>
      )}

      {/* Input Area */}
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