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
    <div className="flex justify-start">
      {/* Commented out but preserved for future use */}
      {/* <div className="flex items-center gap-2">
        <AgentControlBar />
        <AgentStatusBar />
        {showSecurityLock && (
          <SecurityLock onClick={() => setSecurityOpen(true)} />
        )}
      </div> */}

      {/* Compact ConversationCard aligned to the left */}
      <div className="max-w-xs">
        <ConversationCard
          variant="compact"
          showOptions={false}
          title={conversation?.title ?? "Untitled"}
          lastUpdatedAt={conversation?.created_at ?? ""}
          selectedRepository={null}
          status={conversation?.status}
          conversationId={conversation?.conversation_id}
        />
      </div>
    </div>
  );
}