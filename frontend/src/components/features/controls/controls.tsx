// frontend/src/components/features/controls/controls.tsx

import { useParams } from "react-router";
import React from "react";
import { useSelector } from "react-redux";
import { AgentControlBar } from "./agent-control-bar";
import { AgentStatusBar } from "./agent-status-bar";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ConversationCard } from "../conversation-panel/conversation-card";
import { useAutoTitle } from "#/hooks/use-auto-title";
import { RootState } from "#/store";

export function Controls() {
  const params = useParams();
  const { data: conversation } = useUserConversation(
    params.conversationId ?? null,
  );
  const { selectedRepository } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  useAutoTitle();

  return (
    <div className="bg-[#141414] border-b border-border px-4 py-3 flex items-center justify-between w-full">
      {/* Left Section - Agent Controls */}
      <div className="flex items-center gap-2">
        <AgentControlBar />
        <AgentStatusBar />
      </div>

      {/* Center Section - ConversationCard with header variant */}
      <div className="flex items-center">
        <ConversationCard
          variant="header"
          showOptions={true}
          title={conversation?.title ?? "Untitled"}
          lastUpdatedAt={conversation?.updated_at ?? conversation?.created_at ?? ""}
          createdAt={conversation?.created_at ?? ""}
          selectedRepository={selectedRepository}
          status={conversation?.status}
          conversationId={conversation?.conversation_id}
        />
      </div>

      {/* Right Section - Empty for balance */}
      <div className="flex items-center gap-2">
        {/* Empty div to maintain layout balance */}
      </div>
    </div>
  );
}