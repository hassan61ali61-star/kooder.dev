import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { cn } from "#/utils/utils";
import { AgentState } from "#/types/agent-state";
import { RootState } from "#/store";
import { I18nKey } from "#/i18n/declaration";

export function TerminalStatusLabel() {
  const { t } = useTranslation();
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const isActive = !(curAgentState === AgentState.LOADING || curAgentState === AgentState.STOPPED);

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "w-2 h-2 rounded-full transition-colors",
          isActive 
            ? "bg-green-500" 
            : "bg-red-500 animate-pulse"
        )}
      />
      <span className="text-sm font-medium">
        Console
      </span>
    </div>
  );
}