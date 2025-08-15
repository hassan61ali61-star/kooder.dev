// frontend/src/components/features/chat/chat-interface.tsx

import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import { addUserMessage, updatePlanStatus, updateAPIValuesStatus } from "#/state/chat-slice";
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
import { shouldDisableChatInput } from "./messages";
import { useUserConversation } from '#/hooks/query/use-user-conversation';
import { FaBars, FaChevronDown } from 'react-icons/fa';
import { cn } from "#/utils/utils";

// Add sidebar context or prop
interface ChatInterfaceProps {
  onToggleSidebar?: () => void;
  isSidebarExpanded?: boolean;
}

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

export function ChatInterface({ onToggleSidebar, isSidebarExpanded }: ChatInterfaceProps) {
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
  const [conversationDropdownOpen, setConversationDropdownOpen] = React.useState(false);
  
  const { selectedRepository, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();
  
  // Get conversation data
  const { data: conversation } = useUserConversation(
    params.conversationId ?? null,
  );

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

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.conversation-dropdown-container')) {
        setConversationDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="h-full flex flex-col bg-background rounded-xl border border-border overflow-hidden">
      {/* Enhanced Header with Hamburger Menu and Conversation Card */}
      <div className="bg-[#141414] border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Hamburger Menu Icon */}
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-muted rounded-md transition-colors"
            aria-label={isSidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            <FaBars className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>

          {/* Conversation Card Dropdown */}
          <div className="conversation-dropdown-container relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConversationDropdownOpen(!conversationDropdownOpen);
              }}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all",
                "bg-[#1a1a1a] border border-[#333] hover:bg-[#222] hover:border-[#444]",
                "text-sm"
              )}
            >
              {/* Status Indicator */}
              <div className="w-2 h-2 bg-[#00e7c1] rounded-full animate-pulse" />
              
              {/* Conversation Title */}
              <span className="font-medium text-white">
                {conversation?.title || "Untitled Conversation"}
              </span>
              
              {/* Created Time */}
              <span className="text-xs text-muted-foreground">
                Created {conversation?.created_at ? 
                  new Date(conversation.created_at).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  }) : 'recently'}
              </span>
              
              {/* Dropdown Arrow */}
              <FaChevronDown 
                className={cn(
                  "w-3 h-3 text-muted-foreground transition-transform",
                  conversationDropdownOpen && "rotate-180"
                )}
              />
            </button>

            {/* Dropdown Content */}
            {conversationDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-80 bg-[#1a1a1a] border border-[#333] rounded-lg shadow-xl z-50 overflow-hidden">
                <div className="p-4">
                  <h4 className="text-sm font-semibold text-[#00e7c1] mb-3">Conversation Details</h4>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Status:</span>
                      <span className="text-[#00e7c1]">
                        {conversation?.status || "Active"}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="text-gray-300">
                        {conversation?.created_at ? 
                          new Date(conversation.created_at).toLocaleString() : 
                          'Unknown'}
                      </span>
                    </div>
                    {selectedRepository && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Repository:</span>
                        <span className="text-gray-300 truncate ml-2">
                          {selectedRepository}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-300 transition-colors">
                      Edit Title
                    </button>
                    <button className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-300 transition-colors">
                      VS Code
                    </button>
                    <button className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-300 transition-colors">
                      View Cost
                    </button>
                    <button className="px-3 py-1.5 bg-[#222] hover:bg-red-900/20 border border-[#444] hover:border-red-800 rounded-md text-xs text-red-400 transition-colors">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={onClickExportTrajectoryButton}
            className="px-3 py-1.5 bg-[#1a1a1a] hover:bg-[#222] border border-[#333] hover:border-[#444] rounded-md text-xs text-gray-300 transition-colors"
          >
            Export
          </button>
          <button 
            onClick={() => onClickShareFeedbackActionButton("positive")}
            className="px-3 py-1.5 bg-[#1a1a1a] hover:bg-[#222] border border-[#333] hover:border-[#444] rounded-md text-xs text-gray-300 transition-colors"
          >
            Feedback
          </button>
        </div>
      </div>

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

        {isWaitingForUserInput && (
          <ActionSuggestions
            onSuggestionsClick={(value) => handleSendMessage(value, [])}
          />
        )}
      </div>

      {/* Input Area */}
      <div className="flex flex-col gap-1 px-2 pb-1">
        <div className="flex justify-between relative h-7 items-center">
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