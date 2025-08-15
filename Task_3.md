I'll give you pictures to show you the hider/controls component of the chat-interface 

First, you will see the buttons text-color not white until i hover but I don't want that I want it be what not only when I hover, because its invisible.
Second, The third picture for the component/result that I got when I click on view cost you will see the comoponent has transparancy and there is now background for the component, And I want you to ensure why this component now show me everythtin gand only show me the Total cost as the picture show you what is missing, The last thing you have to ensure you have the files that related to view cost or not.

# Files:-
## frontend\src\components\features\controls\controls.tsx:-
'''
// frontend/src/components/features/controls/controls.tsx

import { useParams } from "react-router";
// import { AgentControlBar } from "./agent-control-bar";
import { AgentStatusBar } from "./agent-status-bar";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ConversationCard } from "../conversation-panel/conversation-card";
import { useAutoTitle } from "#/hooks/use-auto-title";

export function Controls() {
  const params = useParams();
  const { data: conversation } = useUserConversation(
    params.conversationId ?? null,
  );
  useAutoTitle();

  return (
    <div className="bg-[#141414] border-b border-border px-4 py-2 flex items-center justify-between w-full">
      {/* Left Section - Agent Controls */}
      <div className="flex items-center gap-2">
        {/* <AgentControlBar /> */}
        <AgentStatusBar />
      </div>

      {/* Center Section - ConversationCard with header variant */}
      <div className="flex items-center">
        <ConversationCard
          variant="header"
          showOptions={true}
          title={conversation?.title ?? "Untitled"}
          lastUpdatedAt={conversation?.created_at ?? ""}
          createdAt={conversation?.created_at ?? ""}
          selectedRepository={null}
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
'''
## frontend\src\components\features\conversation-panel\conversation-card.tsx:-
'''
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
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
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
    setDropdownOpen(false);
  };

  const handleEdit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setTitleMode("edit");
    setContextMenuVisible(false);
    setDropdownOpen(false);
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
    setDropdownOpen(false);
  };

  const handleDisplayCost = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setMetricsModalVisible(true);
    setContextMenuVisible(false);
    setDropdownOpen(false);
  };

  React.useEffect(() => {
    if (titleMode === "edit") {
      inputRef.current?.focus();
    }
  }, [titleMode]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.conversation-dropdown-container')) {
        setDropdownOpen(false);
      }
    };

    if (variant === "header") {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [variant]);

  const hasContextMenu = !!(onDelete || onChangeTitle || showOptions);
  const timeBetweenUpdateAndCreation = createdAt
    ? new Date(lastUpdatedAt).getTime() - new Date(createdAt).getTime()
    : 0;
  const showUpdateTime =
    createdAt &&
    timeBetweenUpdateAndCreation > MAX_TIME_BETWEEN_CREATION_AND_UPDATE;

  // Header variant - for the chat interface header
  if (variant === "header") {
    return (
      <>
        <div className="conversation-dropdown-container relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDropdownOpen(!dropdownOpen);
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all",
              "bg-[#1a1a1a] border border-[#333] hover:bg-[#222] hover:border-[#444]",
              "text-sm max-w-md"
            )}
          >
            {/* Status Indicator */}
            <ConversationStateIndicator status={status} />
            
            {/* Conversation Title - with truncation */}
            <span className="font-medium text-white truncate max-w-[200px]">
              {title}
            </span>
            
            {/* Time only - no "Created" text */}
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {createdAt ? 
                new Date(createdAt).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : ''}
            </span>
            
            {/* Dropdown Arrow - with proper click area */}
            <div className="flex items-center pl-1">
              <FaChevronDown 
                className={cn(
                  "w-3 h-3 text-muted-foreground transition-transform",
                  dropdownOpen && "rotate-180"
                )}
              />
            </div>
          </button>

          {/* Dropdown Content */}
          {dropdownOpen && showOptions && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-80 bg-[#1a1a1a] border border-[#333] rounded-lg shadow-xl z-50 overflow-hidden">
              <div className="p-4">
                <h4 className="text-sm font-semibold text-[#00e7c1] mb-3">Conversation Details</h4>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Created:</span>
                    <span className="text-gray-300">
                      {createdAt ? 
                        new Date(createdAt).toLocaleString() : 
                        'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {onChangeTitle && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-200 hover:text-white transition-colors"
                      onClick={handleEdit}
                    >
                      Edit Title
                    </button>
                  )}
                  {conversationId && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-200 hover:text-white transition-colors"
                      onClick={handleDownloadViaVSCode}
                    >
                      VS Code
                    </button>
                  )}
                  <button 
                    className="px-3 py-1.5 bg-[#222] hover:bg-[#333] border border-[#444] rounded-md text-xs text-gray-200 hover:text-white transition-colors"
                    onClick={handleDisplayCost}
                  >
                    View Cost
                  </button>
                  {onDelete && (
                    <button 
                      className="px-3 py-1.5 bg-[#222] hover:bg-red-900/20 border border-[#444] hover:border-red-800 rounded-md text-xs text-red-400 transition-colors"
                      onClick={handleDelete}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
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
'''
## frontend\src\components\features\conversation-panel\conversation-card-context-menu.tsx:-
'''
import React, { useEffect, useRef, useState } from "react";
import { useClickOutsideElement } from "#/hooks/use-click-outside-element";
import { cn } from "#/utils/utils";
import { ContextMenu } from "../context-menu/context-menu";
import { ContextMenuListItem } from "../context-menu/context-menu-list-item";

interface ConversationCardContextMenuProps {
  onClose: () => void;
  onDelete?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onEdit?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDisplayCost?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDownloadViaVSCode?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  position?: "top" | "bottom" | "auto";
}

export function ConversationCardContextMenu({
  onClose,
  onDelete,
  onEdit,
  onDisplayCost,
  onDownloadViaVSCode,
  position = "auto",
}: ConversationCardContextMenuProps) {
  const ref = useClickOutsideElement<HTMLUListElement>(onClose);
  const [actualPosition, setActualPosition] = useState<"top" | "bottom">("bottom");

  useEffect(() => {
    if (position === "auto" && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const parentRect = ref.current.offsetParent?.getBoundingClientRect();
      
      if (parentRect) {
        // Check if menu would overflow at the bottom
        const wouldOverflowBottom = rect.bottom > parentRect.bottom;
        // Check if there's enough space at the top
        const hasSpaceTop = rect.top - rect.height > parentRect.top;
        
        if (wouldOverflowBottom && hasSpaceTop) {
          setActualPosition("top");
        } else {
          setActualPosition("bottom");
        }
      }
    } else if (position !== "auto") {
      setActualPosition(position);
    }
  }, [position, ref]);

  const finalPosition = position === "auto" ? actualPosition : position;

  return (
    <ContextMenu
      ref={ref}
      testId="context-menu"
      className={cn(
        "right-0 absolute z-50",
        finalPosition === "top" ? "bottom-full mb-1" : "top-full mt-1",
        "bg-background border border-border rounded-md shadow-lg",
        "min-w-[160px] backdrop-blur-md"
      )}
    >
      {onDelete && (
        <ContextMenuListItem testId="delete-button" onClick={onDelete}>
          Delete
        </ContextMenuListItem>
      )}
      {onEdit && (
        <ContextMenuListItem testId="edit-button" onClick={onEdit}>
          Edit Title
        </ContextMenuListItem>
      )}
      {onDownloadViaVSCode && (
        <ContextMenuListItem
          testId="download-vscode-button"
          onClick={onDownloadViaVSCode}
        >
          Download via VS Code
        </ContextMenuListItem>
      )}
      {onDisplayCost && (
        <ContextMenuListItem
          testId="display-cost-button"
          onClick={onDisplayCost}
        >
          Display Cost
        </ContextMenuListItem>
      )}
    </ContextMenu>
  );
}
'''
## frontend\src\tailwind.css:-
'''
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 240 5.9% 10%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 240 10% 3.9%;
    --radius: 0.5rem;
  }

  .dark {
    /* v0 Dark Theme Colors */
    --background: 240 3% 6%;
    --foreground: 0 0% 98%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 4%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 240 4.9% 83.9%;
    --background-subtle: 240 3% 8%;
    
    /* v0 specific color values */
    --gray-100: 240 4.62% 12.75%;
    --gray-200: 230 7.14% 16.47%;
    --gray-300: 240 5.2% 33.92%;
    --gray-400: 240 3.83% 46.08%;
    --gray-500: 240 5.03% 64.9%;
    --gray-600: 240 4.88% 83.92%;
    --gray-700: 0 0% 89.8%;
    --gray-800: 0 0% 98.04%;
    --gray-900: 0 0% 100%;
    --alpha-200: 0,0%,100%,0.08;
    --alpha-300: 0,0%,100%,0.1;
    --alpha-400: 0,0%,100%,0.12;
    
    /* v0 syntax highlighting colors */
    --sh-class: #00a7fd;
    --sh-identifier: #ffffff;
    --sh-sign: #9b9b9b;
    --sh-string: #00e7c1;
    --sh-keyword: #ff0078;
    --sh-comment: #a19595;
    --sh-jsxliterals: #ffff72;
  }

  body {
    @apply bg-background text-foreground;
    font-family: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
    color: hsl(var(--gray-900));
    -webkit-font-smoothing: antialiased;
  }
}

/* v0 Custom scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: hsl(var(--gray-300));
  border-radius: 4px;
  background-clip: content-box;
  border: 2px solid transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: hsl(var(--gray-400));
}

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: hsl(var(--gray-300)) transparent;
}

/* Resize handle styles */
.resize-handle {
  cursor: col-resize;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

/* v0 specific styles */
.v0-button {
  @apply inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0;
}

.v0-button-ghost {
  @apply hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400;
}

.v0-panel {
  @apply bg-background border border-border rounded-lg shadow-sm;
}

.v0-header {
  @apply flex h-9 w-full shrink-0 items-center justify-between gap-2 px-2 bg-muted border-b border-border;
}

.v0-tab {
  @apply h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all hover:bg-alpha-200;
}

.v0-tab-active {
  @apply bg-alpha-200 text-gray-900;
}

.v0-tab-inactive {
  @apply bg-transparent text-gray-500;
}

/* Modern tab container styling */
.tab-container {
  @apply flex items-center bg-muted rounded-lg p-1 gap-1;
}

.modern-tab {
  @apply flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer;
  @apply text-gray-600 hover:text-gray-900 hover:bg-background/60;
}

.modern-tab[data-active="true"] {
  @apply bg-background text-gray-900 shadow-sm;
}

.modern-tab[data-active="false"] {
  @apply text-gray-500;
}

/* Segmented control styles */
.segmented-container {
  @apply bg-black rounded-md p-0.5 flex gap-0.5;
}

.segmented-tab {
  @apply px-2 py-1 rounded text-muted-foreground cursor-pointer transition-all flex items-center gap-1.5 text-xs border-none font-medium;
}

.segmented-tab.active {
  @apply bg-gray-900 text-black;
}

.segmented-tab:not(.active):hover {
  @apply text-foreground bg-background/60;
}

code {
  font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, "Roboto Mono", Menlo, Monaco, Consolas, "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace;
}

/* v0 Monaco Editor Syntax Theme - Based on actual v0 HTML tokens */
.v0-syntax-theme {
  background: #0a0a0a !important;
  color: #ffffff !important;
}

/* mtk1 - Default text, punctuation, operators, brackets */
.v0-syntax-theme .token.punctuation,
.v0-syntax-theme .token.operator {
  color: #ffffff !important;
}

/* mtk5 - Keywords (export, default, function, return, import, const, let, var, etc.) */
.v0-syntax-theme .token.keyword {
  color: #ff0078 !important;
}

/* mtk9 - Identifiers, function names, property names */
.v0-syntax-theme .token.function,
.v0-syntax-theme .token.class-name,
.v0-syntax-theme .token.property,
.v0-syntax-theme .token.attr-name {
  color: #00a7fd !important;
}

/* mtk10 - HTML/JSX tags */
.v0-syntax-theme .token.tag {
  color: #ff79c6 !important;
}

.v0-syntax-theme .token.tag .token.tag {
  color: #ff79c6 !important;
}

.v0-syntax-theme .token.tag .token.punctuation {
  color: #ff79c6 !important;
}

/* mtk16 - Strings */
.v0-syntax-theme .token.string,
.v0-syntax-theme .token.attr-value {
  color: #00e7c1 !important;
}

/* Numbers and booleans */
.v0-syntax-theme .token.number,
.v0-syntax-theme .token.boolean {
  color: #bd93f9 !important;
}

/* Comments */
.v0-syntax-theme .token.comment,
.v0-syntax-theme .token.prolog,
.v0-syntax-theme .token.doctype,
.v0-syntax-theme .token.cdata {
  color: #a19595 !important;
}

/* Variables and parameters */
.v0-syntax-theme .token.parameter,
.v0-syntax-theme .token.variable {
  color: #ffffff !important;
}

/* Special JSX attribute names should be blue */
.v0-syntax-theme .token.tag .token.attr-name {
  color: #00a7fd !important;
}

/* JSX attribute values should be teal */
.v0-syntax-theme .token.tag .token.attr-value {
  color: #00e7c1 !important;
}

/* Line numbers styling */
.v0-syntax-theme .line-numbers .line-numbers-rows {
  border-right: 1px solid #2d3748 !important;
}

.v0-syntax-theme .line-numbers-rows > span:before {
  color: #4a5568 !important;
  text-align: right !important;
  padding-right: 0.5em !important;
}

/* Make sure default text is white */
.v0-syntax-theme .token {
  color: #ffffff;
}

.markdown-body code {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  white-space: break-spaces;
  background-color: hsl(var(--secondary));
  border-radius: 4px;
  color: hsl(var(--secondary-foreground));
  border: 1px solid hsl(var(--border));
  letter-spacing: -0.2px;
}

.markdown-body pre code {
  padding: 0;
  background-color: inherit;
}

.markdown-body {
  white-space: pre-wrap;
}

.markdown-body th {
  text-align: left;
}

.markdown-body td {
  padding: 0.1rem 1rem;
}

/* Enhanced Sidebar Styles - Add to your existing tailwind.css */

/* Sidebar-specific utilities */
.sidebar {
  scrollbar-width: thin;
  scrollbar-color: rgba(var(--alpha-400)) transparent;
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background-color: rgba(var(--alpha-400));
  border-radius: 2px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background-color: hsl(var(--gray-400));
}

/* V0-inspired sidebar animations */
.sidebar-transition {
  transition-property: width, padding;
  transition-duration: 300ms;
  transition-timing-function: cubic-bezier(0.31, 0.1, 0.08, 0.96);
  will-change: width, padding;
}

/* Resize handle */
.resize-handle {
  cursor: col-resize;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.resize-handle:hover {
  background-color: hsl(var(--gray-300));
}

/* Override styles for dark theme */
.dark .sidebar {
  scrollbar-color: rgba(var(--alpha-400)) transparent;
}

/* Add these styles to your tailwind.css file */

/* Context Menu Specific Styles */
.context-menu {
  @apply bg-background border border-border rounded-md shadow-lg;
  @apply min-w-[160px] py-1;
  @apply z-50;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background-color: hsl(var(--background) / 0.95);
}

.context-menu-item {
  @apply px-3 py-2 text-sm cursor-pointer transition-colors;
  @apply hover:bg-muted text-foreground;
  @apply flex items-center gap-2;
}

.context-menu-item:hover {
  @apply bg-muted;
}

/* Ensure proper stacking context for conversation cards */
.conversation-card-wrapper {
  position: relative;
  z-index: 1;
}

.conversation-card-wrapper:has(.context-menu) {
  z-index: 10;
}

/* Fix overflow for sidebar conversations */
.sidebar-conversations {
  overflow-y: auto;
  overflow-x: visible;
  position: relative;
}

/* Ensure dropdown menus can overflow the container */
.sidebar-conversations .conversation-card {
  position: relative;
}

.sidebar-conversations .context-menu {
  position: absolute;
  z-index: 9999;
}

/* Add these styles to your frontend/src/tailwind.css file */

/* Enhanced Header Styles */
.conversation-dropdown-container {
  position: relative;
  z-index: 50;
}

.conversation-dropdown-container button {
  min-width: 200px;
}

/* Smooth animations for dropdown */
@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.conversation-dropdown-container > div {
  animation: dropdownFadeIn 0.2s ease-out;
}

/* Enhanced hover states */
.conversation-dropdown-container button:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* Status indicator animation */
@keyframes statusPulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: statusPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

/* Sidebar transition enhancements */
.sidebar-transition {
  transition-property: width, padding;
  transition-duration: 300ms;
  transition-timing-function: cubic-bezier(0.31, 0.1, 0.08, 0.96);
  will-change: width;
}

/* Header gradient for better visual hierarchy */
.chat-header-gradient {
  background: linear-gradient(180deg, #141414 0%, #0f0f0f 100%);
}

/* Dropdown shadow enhancement */
.dropdown-shadow {
  box-shadow: 
    0 20px 25px -5px rgba(0, 0, 0, 0.3),
    0 10px 10px -5px rgba(0, 0, 0, 0.04),
    0 0 0 1px rgba(255, 255, 255, 0.05);
}

/* Button hover animations */
.header-action-btn {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.header-action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Conversation card button active state */
.conversation-card-btn:active {
  transform: scale(0.98);
}

/* Custom scrollbar for dropdown content */
.dropdown-content::-webkit-scrollbar {
  width: 4px;
}

.dropdown-content::-webkit-scrollbar-track {
  background: transparent;
}

.dropdown-content::-webkit-scrollbar-thumb {
  background-color: #333;
  border-radius: 2px;
}

.dropdown-content::-webkit-scrollbar-thumb:hover {
  background-color: #444;
}

'''