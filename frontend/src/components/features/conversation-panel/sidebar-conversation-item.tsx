import React from "react";
import { FaEllipsisV } from "react-icons/fa";
import { ConversationCardContextMenu } from "./conversation-card-context-menu";
import { ConversationStateIndicator, ProjectStatus } from "./conversation-state-indicator";
import { formatTimeDelta } from "#/utils/format-time-delta";
import { cn } from "#/utils/utils";

interface SidebarConversationItemProps {
  onClick?: () => void;
  onDelete?: () => void;
  onChangeTitle?: (title: string) => void;
  isActive?: boolean;
  title: string;
  selectedRepository: string | null;
  lastUpdatedAt: string;
  createdAt?: string;
  status?: ProjectStatus;
  conversationId?: string;
}

export function SidebarConversationItem({
  onClick,
  onDelete,
  onChangeTitle,
  isActive,
  title,
  selectedRepository,
  lastUpdatedAt,
  createdAt,
  status = "STOPPED",
  conversationId,
}: SidebarConversationItemProps) {
  const [contextMenuVisible, setContextMenuVisible] = React.useState(false);
  const [titleMode, setTitleMode] = React.useState<"view" | "edit">("view");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleBlur = () => {
    if (inputRef.current?.value) {
      const trimmed = inputRef.current.value.trim();
      onChangeTitle?.(trimmed);
      inputRef.current!.value = trimmed;
    } else {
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
  };

  const handleEdit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setTitleMode("edit");
    setContextMenuVisible(false);
  };

  React.useEffect(() => {
    if (titleMode === "edit") {
      inputRef.current?.focus();
    }
  }, [titleMode]);

  return (
    <div 
      className={cn(
        "group flex items-center h-8 w-full px-2 py-1 rounded-md cursor-pointer transition-colors relative",
        "hover:bg-muted text-muted-foreground hover:text-foreground",
        isActive && "bg-muted text-foreground"
      )}
      onClick={onClick}
    >
      {/* Active indicator */}
      {isActive && (
        <div className="absolute left-0 top-1 bottom-1 w-0.5 bg-blue-500 rounded-full" />
      )}
      
      {/* Status indicator */}
      <div className="flex-shrink-0 mr-2">
        <ConversationStateIndicator status={status} />
      </div>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {titleMode === "edit" ? (
          <input
            ref={inputRef}
            onClick={handleInputClick}
            onBlur={handleBlur}
            onKeyUp={handleKeyUp}
            type="text"
            defaultValue={title}
            className="w-full bg-transparent text-sm font-medium border-none outline-none p-0"
          />
        ) : (
          <div className="text-sm font-medium truncate" title={title}>
            {title}
          </div>
        )}
        
        {/* Repository and time info */}
        {selectedRepository && (
          <div className="text-xs text-muted-foreground truncate">
            {selectedRepository}
          </div>
        )}
      </div>

      {/* Actions menu */}
      <div className="flex-shrink-0 ml-2 relative">
        <button
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setContextMenuVisible(prev => !prev);
          }}
          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-secondary rounded transition-all"
        >
          <FaEllipsisV className="w-3 h-3 text-muted-foreground" />
        </button>

        {contextMenuVisible && (
          <ConversationCardContextMenu
            onClose={() => setContextMenuVisible(false)}
            onDelete={onDelete && handleDelete}
            onEdit={onChangeTitle && handleEdit}
            position="bottom"
          />
        )}
      </div>
    </div>
  );
} 