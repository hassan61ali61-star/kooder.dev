// frontend/src/components/features/controls/controls.tsx

import { useParams } from "react-router";
import React from "react";
// import { AgentControlBar } from "./agent-control-bar";
// import { AgentStatusBar } from "./agent-status-bar";
// import { SecurityLock } from "./security-lock";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ConversationCard } from "../conversation-panel/conversation-card";
import { useAutoTitle } from "#/hooks/use-auto-title";

interface ControlsProps {
  setSecurityOpen?: (isOpen: boolean) => void;
  showSecurityLock?: boolean;
}

export function Controls({ setSecurityOpen, showSecurityLock }: ControlsProps) {
  const params = useParams();
  const { data: conversation } = useUserConversation(
    params.conversationId ?? null,
  );
  useAutoTitle();

  return (
    <div className="w-full px-2 pb-2">
      {/* Commented out but preserved for future use */}
      {/* <div className="flex items-center gap-2 mb-2">
        <AgentControlBar />
        <AgentStatusBar />
        {showSecurityLock && (
          <SecurityLock onClick={() => setSecurityOpen(true)} />
        )}
      </div> */}

      {/* ConversationCard styled for chat interface context */}
      <div className="bg-muted/50 rounded-lg p-2 border border-border/50">
        <ConversationCard
          variant="compact"
          showOptions
          title={conversation?.title ?? "New Conversation"}
          lastUpdatedAt={conversation?.created_at ?? ""}
          selectedRepository={conversation?.selected_repository ?? null}
          status={conversation?.status}
          conversationId={conversation?.conversation_id}
          className="bg-transparent border-0 shadow-none"
        />
      </div>
    </div>
  );
}