import React from "react";
import { useSelector } from "react-redux";
import posthog from "posthog-js";
import { formatTimeDelta } from "#/utils/format-time-delta";
import { ConversationRepoLink } from "./conversation-repo-link";
import {
  ProjectStatus,
  ConversationStateIndicator,
} from "./conversation-state-indicator";
import { EllipsisButton } from "./ellipsis-button";
import { ConversationCardContextMenu } from "./conversation-card-context-menu";
import { cn } from "#/utils/utils";
import { BaseModal } from "../../shared/modals/base-modal/base-modal";
import { RootState } from "#/store";
import { FaChevronDown } from 'react-icons/fa';

interface ConversationCardProps {
  onClick?: () => void;
  onDelete?: () => void;
  onChangeTitle?: (title: string) => void;
  showOptions?: boolean;
  isActive?: boolean;
  title: string;
  selectedRepository: string | null;
  lastUpdatedAt: string; // ISO 8601
  createdAt?: string; // ISO 8601
  status?: ProjectStatus;
  variant?: "compact" | "default" | "sidebar" | "header";
  conversationId?: string; // Optional conversation ID for VS Code URL
}

const MAX_TIME_BETWEEN_CREATION_AND_UPDATE = 1000 * 60 * 30; // 30 minutes

export function ConversationCard({
  onClick,
  onDelete,
  onChangeTitle,
  showOptions,
  isActive,
  title,
  selectedRepository,
  // lastUpdatedAt is kept in props for backward compatibility
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  lastUpdatedAt,
  createdAt,
  status = "STOPPED",
  variant = "default",
  conversationId,
}: ConversationCardProps) {
  const [contextMenuVisible, setContextMenuVisible] = React.useState(false);
  const [titleMode, setTitleMode] = React.useState<"view" | "edit">("view");
  const [metricsModalVisible, setMetricsModalVisible] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Subscribe to metrics data from Redux store
  const metrics = useSelector((state: RootState) => state.metrics);

  const handleBlur = () => {
    if (inputRef.current?.value) {
      const trimmed = inputRef.current.value.trim();
      onChangeTitle?.(trimmed);
      inputRef.current!.value = trimmed;
    } else {
      // reset the value if it's empty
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

  const handleDownloadViaVSCode = async (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    posthog.capture("download_via_vscode_button_clicked");

    // Fetch the VS Code URL from the API
    if (conversationId) {
      try {
        const response = await fetch(
          `/api/conversations/${conversationId}/vscode-url`,
        );
        const data = await response.json();

        if (data.vscode_url) {
          window.open(data.vscode_url, "_blank");
        }
        // VS Code URL not available
      } catch (error) {
        // Failed to fetch VS Code URL
      }
    }

    setContextMenuVisible(false);
  };

  const handleDisplayCost = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setMetricsModalVisible(true);
    setContextMenuVisible(false);
  };

  React.useEffect(() => {
    if (titleMode === "edit") {
      inputRef.current?.focus();
    }
  }, [titleMode]);

  const hasContextMenu = !!(onDelete || onChangeTitle || showOptions);
  const timeBetweenUpdateAndCreation = createdAt
    ? new Date(lastUpdatedAt).getTime() - new Date(createdAt).getTime()
    : 0;
  const showUpdateTime =
    createdAt &&
    timeBetweenUpdateAndCreation > MAX_TIME_BETWEEN_CREATION_AND_UPDATE;

  // Header variant - for the chat interface header
  if (variant === "header") {
    // Truncate title if too long
    const displayTitle = title.length > 30 ? title.substring(0, 30) + '...' : title;
    
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#333] text-sm">
        {/* Status Indicator */}
        <ConversationStateIndicator status={status} />
        
        {/* Conversation Title - with max width and truncation */}
        <span className="font-medium text-white max-w-[200px] truncate">
          {displayTitle}
        </span>
        
        {/* Created Time */}
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          Created {createdAt ? 
            new Date(createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            }) : 'recently'}
        </span>
        
        {/* Dropdown Arrow with reduced padding */}
        <FaChevronDown 
          className="w-3 h-3 text-muted-foreground ml-0.5"
        />
      </div>
    );
  }

  // Sidebar variant - very compact design
  if (variant === "sidebar") {
    return (
      <>
        <div
          data-testid="conversation-card"
          onClick={onClick}
          className={cn(
            "w-full py-2 cursor-pointer relative",
            contextMenuVisible && "z-50"
          )}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden mr-2">
              {isActive && (
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
              )}
              {titleMode === "edit" && (
                <input
                  ref={inputRef}
                  data-testid="conversation-card-title"
                  onClick={handleInputClick}
                  onBlur={handleBlur}
                  onKeyUp={handleKeyUp}
                  type="text"
                  defaultValue={title}
                  className="text-xs leading-4 font-medium bg-transparent w-full outline-none"
                />
              )}
              {titleMode === "view" && (
                <p
                  data-testid="conversation-card-title"
                  className="text-xs leading-4 font-medium bg-transparent truncate overflow-hidden"
                  title={title}
                >
                  {title}
                </p>
              )}
            </div>

            <div className="flex items-center">
              <ConversationStateIndicator status={status} />
              {hasContextMenu && (
                <div className="pl-1 relative">
                  <EllipsisButton
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setContextMenuVisible((prev) => !prev);
                    }}
                  />
                  {contextMenuVisible && (
                    <ConversationCardContextMenu
                      onClose={() => setContextMenuVisible(false)}
                      onDelete={onDelete && handleDelete}
                      onEdit={onChangeTitle && handleEdit}
                      onDownloadViaVSCode={
                        conversationId && showOptions
                          ? handleDownloadViaVSCode
                          : undefined
                      }
                      onDisplayCost={showOptions ? handleDisplayCost : undefined}
                      position="auto"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-1">
            <p className="text-[10px] text-neutral-400">
              <span>Created </span>
              <time>
                {formatTimeDelta(new Date(createdAt || lastUpdatedAt))} ago
              </time>
              {showUpdateTime && (
                <>
                  <span>, updated </span>
                  <time>{formatTimeDelta(new Date(lastUpdatedAt))} ago</time>
                </>
              )}
            </p>
          </div>
        </div>

        <BaseModal
          isOpen={metricsModalVisible}
          onOpenChange={setMetricsModalVisible}
          title="Metrics Information"
          testID="metrics-modal"
        >
          <div className="space-y-2">
            {metrics?.cost !== null && (
              <p>Total Cost: ${metrics.cost.toFixed(4)}</p>
            )}
            {metrics?.usage !== null && (
              <>
                <p>Tokens Used:</p>
                <ul className="list-inside space-y-1 ml-2">
                  <li>- Input: {metrics.usage.prompt_tokens}</li>
                  <li>- Output: {metrics.usage.completion_tokens}</li>
                  <li>- Total: {metrics.usage.total_tokens}</li>
                </ul>
              </>
            )}
            {!metrics?.cost && !metrics?.usage && (
              <p className="text-neutral-400">No metrics data available</p>
            )}
          </div>
        </BaseModal>
      </>
    );
  }

  // Original variants (default and compact)
  return (
    <>
      <div
        data-testid="conversation-card"
        onClick={onClick}
        className={cn(
          "h-[100px] w-full px-[18px] py-4 border-b border-neutral-600 cursor-pointer relative",
          variant === "compact" &&
            "h-auto w-fit rounded-xl border border-[#525252]",
          contextMenuVisible && "z-50"
        )}
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden mr-2">
            {isActive && (
              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
            )}
            {titleMode === "edit" && (
              <input
                ref={inputRef}
                data-testid="conversation-card-title"
                onClick={handleInputClick}
                onBlur={handleBlur}
                onKeyUp={handleKeyUp}
                type="text"
                defaultValue={title}
                className="text-sm leading-6 font-semibold bg-transparent w-full outline-none"
              />
            )}
            {titleMode === "view" && (
              <p
                data-testid="conversation-card-title"
                className="text-sm leading-6 font-semibold bg-transparent truncate overflow-hidden"
                title={title}
              >
                {title}
              </p>
            )}
          </div>

          <div className="flex items-center">
            <ConversationStateIndicator status={status} />
            {hasContextMenu && (
              <div className="pl-2 relative">
                <EllipsisButton
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setContextMenuVisible((prev) => !prev);
                  }}
                />
                {contextMenuVisible && (
                  <ConversationCardContextMenu
                    onClose={() => setContextMenuVisible(false)}
                    onDelete={onDelete && handleDelete}
                    onEdit={onChangeTitle && handleEdit}
                    onDownloadViaVSCode={
                      conversationId && showOptions
                        ? handleDownloadViaVSCode
                        : undefined
                    }
                    onDisplayCost={showOptions ? handleDisplayCost : undefined}
                    position={variant === "compact" ? "top" : "auto"}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            variant === "compact" && "flex items-center justify-between mt-1",
          )}
        >
          {selectedRepository && (
            <ConversationRepoLink selectedRepository={selectedRepository} />
          )}
          <p className="text-xs text-neutral-400">
            <span>Created </span>
            <time>
              {formatTimeDelta(new Date(createdAt || lastUpdatedAt))} ago
            </time>
            {showUpdateTime && (
              <>
                <span>, updated </span>
                <time>{formatTimeDelta(new Date(lastUpdatedAt))} ago</time>
              </>
            )}
          </p>
        </div>
      </div>

      <BaseModal
        isOpen={metricsModalVisible}
        onOpenChange={setMetricsModalVisible}
        title="Metrics Information"
        testID="metrics-modal"
      >
        <div className="space-y-2">
          {metrics?.cost !== null && (
            <p>Total Cost: ${metrics.cost.toFixed(4)}</p>
          )}
          {metrics?.usage !== null && (
            <>
              <p>Tokens Used:</p>
              <ul className="list-inside space-y-1 ml-2">
                <li>- Input: {metrics.usage.prompt_tokens}</li>
                <li>- Output: {metrics.usage.completion_tokens}</li>
                <li>- Total: {metrics.usage.total_tokens}</li>
              </ul>
            </>
          )}
          {!metrics?.cost && !metrics?.usage && (
            <p className="text-neutral-400">No metrics data available</p>
          )}
        </div>
      </BaseModal>
    </>
  );
}