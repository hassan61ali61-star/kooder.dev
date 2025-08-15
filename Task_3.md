Do you see the design of the component that show the conversation option like delete, Edit or Display cost,etc. Do you see the background is visible and it became bad and you will notic when I click on the firt conversation(that you will see it in the first picture) the conversation option component or code seems to be invisble and it under the above part of the sidebare. You need to fix its postion to not see this and fix the background visible.
I'll give you some files to see which files that needs adjustments to adjust it if  you didn't get the file tell me.
frontend\src\components\features\sidebar\sidebar.tsx:-
'''
import React from "react";
import { FaListUl, FaChevronLeft, FaChevronRight, FaPlus } from "react-icons/fa";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "#/context/auth-context";
import { UserActions } from "./user-actions";
import { KooderLogoButton } from "#/components/shared/buttons/kooder-logo-button";
import { ExitProjectButton } from "#/components/shared/buttons/exit-project-button";
import { SettingsButton } from "#/components/shared/buttons/settings-button";
import { useSettings } from "#/hooks/query/use-settings";
import { ConversationPanel } from "../conversation-panel/conversation-panel";
import { useEndSession } from "#/hooks/use-end-session";
import { setCurrentAgentState } from "#/state/agent-slice";
import { AgentState } from "#/types/agent-state";
import { TooltipButton } from "#/components/shared/buttons/tooltip-button";
import { useConfig } from "#/hooks/query/use-config";
import { cn } from "#/utils/utils";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const { user, signOut, isLoading: isAuthLoading } = useAuth();
  const { data: config } = useConfig();
  const {
    data: settings,
    error: settingsError,
    isError: settingsIsError,
    isFetching: isFetchingSettings,
  } = useSettings();

  // Sidebar state management
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleEndSession = () => {
    dispatch(setCurrentAgentState(AgentState.LOADING));
    endSession();
  };

  const handleLogout = async () => {
    try {
      await signOut();
      posthog.reset();
    } catch (error) {
      console.error("Logout failed:", error);
      displayErrorToast("Logout failed. Please try again.");
    }
  };

  const toggleSidebar = () => {
    setIsExpanded(prev => !prev);
  };

  const handleNewProject = () => {
    navigate("/chat");
  };

  if (isAuthLoading || !user) {
    return null;
  }

  const userAvatarUrl = user.user_metadata?.avatar_url;
  const userName = user.user_metadata?.full_name || user.user_metadata?.name || user.email;

  const sidebarWidth = isExpanded ? "w-[240px]" : "w-[68px]";

  return (
    <aside 
      className={cn(
        "h-full flex flex-col bg-background border border-border rounded-lg transition-all duration-300 ease-in-out relative",
        sidebarWidth
      )}
      style={{
        transitionProperty: "width",
        transitionDuration: "300ms",
        transitionTimingFunction: "cubic-bezier(0.31, 0.1, 0.08, 0.96)"
      }}
    >
      {/* Logo/Header Section - Top */}
      <div className="flex flex-col p-2 gap-3 border-b border-border">
        {/* Logo / Home */}
        <div className={cn(
          "flex items-center rounded-md transition-colors group",
          isExpanded ? "px-2 py-2 hover:bg-muted justify-between" : "justify-center py-3"
        )}>
          <div className="flex items-center">
            <KooderLogoButton onClick={() => navigate("/")} />
            {isExpanded && (
              <span className="ml-2 text-sm font-medium text-muted-foreground group-hover:text-foreground">
                Home
              </span>
            )}
          </div>
          
          {isExpanded && (
            <button
              onClick={toggleSidebar}
              className="p-1 hover:bg-muted rounded transition-colors"
              aria-label="Collapse sidebar"
            >
              <FaChevronLeft className="w-3 h-3 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area - Middle */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navigation Section */}
        <div className="p-2">
          <nav className="space-y-1">
            {/* New Project - renamed from Exit Project */}
            {isExpanded ? (
              <button 
                onClick={handleEndSession}
                className="flex items-center gap-2.5 px-3 py-2.5 bg-background hover:bg-muted border border-border hover:border-neutral-500 rounded-lg text-sm font-medium text-neutral-200 hover:text-foreground shadow-sm transition-all duration-200 w-full"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>New Project</span>
              </button>
            ) : (
              <div className="flex justify-center py-2">
                <TooltipButton
                  tooltip="New Project"
                  ariaLabel="New Project"
                  onClick={handleEndSession}
                  className="p-2 hover:bg-muted bg-background border border-border rounded-md transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-neutral-200">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </TooltipButton>
              </div>
            )}

            {/* Conversations Icon - for collapsed state */}
            {!isExpanded && (
              <div className="flex justify-center py-2">
                <TooltipButton
                  tooltip="Conversations"
                  ariaLabel="Conversations"
                  onClick={() => setIsExpanded(true)}
                >
                  <FaListUl className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                </TooltipButton>
              </div>
            )}

            {/* Settings */}
            <NavLink
              to="/settings"
              className={({ isActive }) => cn(
                "flex items-center rounded-md transition-colors group",
                isExpanded ? "px-2 py-2 hover:bg-muted" : "justify-center py-2",
                isActive && "bg-muted",
                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <SettingsButton />
              {isExpanded && (
                <span className="ml-2 text-sm font-normal">Settings</span>
              )}
            </NavLink>
          </nav>
        </div>

        {/* Conversations Section - Always show when expanded */}
        {isExpanded && (
          <div className="flex-1 border-t border-border pt-3 overflow-hidden">
            <div className="flex items-center justify-between mb-2 px-4">
              <h2 className="text-xs font-medium text-muted-foreground">Conversations</h2>
            </div>
            <div className="flex-1 overflow-hidden px-2">
              <ConversationPanel 
                onClose={() => {}} 
                embedded={true}
              />
            </div>
          </div>
        )}
      </div>

      {/* User Section - Bottom */}
      <div className="border-t border-border p-2">
        <div className={cn(
          "flex items-center",
          isExpanded ? "gap-3 px-2 py-2" : "justify-center py-2"
        )}>
          <UserActions
            user={user ? { avatar_url: userAvatarUrl, name: userName } : undefined}
            onLogout={handleLogout}
            isLoading={isAuthLoading}
          />
          {isExpanded && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="bg-background-subtle text-xs px-1.5 py-0.5 rounded-full border-none">
                  Free
                </div>
              </div>
              <div className="text-sm font-medium text-foreground truncate">
                {userName}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapse Button - Bottom when collapsed */}
      {!isExpanded && (
        <div className="absolute bottom-2 right-2">
          <button
            onClick={toggleSidebar}
            className="p-1 hover:bg-muted rounded transition-colors"
            aria-label="Expand sidebar"
          >
            <FaChevronRight className="w-3 h-3 text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Resize Handle */}
      <button 
        className="absolute inset-y-0 right-[-4px] z-30 w-[4px] transition-all after:absolute after:-inset-x-1.5 after:inset-y-0 after:opacity-20 hover:bg-muted resize-handle"
        style={{ cursor: 'col-resize' }}
        aria-label="Resize Sidebar"
        tabIndex={-1}
        onMouseDown={(e) => {
          e.preventDefault();
          toggleSidebar();
        }}
      />
    </aside>
  );
}
'''
frontend\src\components\features\conversation-panel\conversation-panel.tsx:-
'''
import React from "react";
import { NavLink, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { ConversationCard } from "./conversation-card";
import { useUserConversations } from "#/hooks/query/use-user-conversations";
import { useDeleteConversation } from "#/hooks/mutation/use-delete-conversation";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useUpdateConversation } from "#/hooks/mutation/use-update-conversation";
import { useEndSession } from "#/hooks/use-end-session";
import { ExitConversationModal } from "./exit-conversation-modal";
import { cn } from "#/utils/utils";

interface ConversationPanelProps {
  onClose: () => void;
  embedded?: boolean; // New prop to handle embedded vs overlay mode
}

export function ConversationPanel({ onClose, embedded = false }: ConversationPanelProps) {
  const { t } = useTranslation();
  const { conversationId: cid } = useParams();
  const endSession = useEndSession();

  const [confirmDeleteModalVisible, setConfirmDeleteModalVisible] = React.useState(false);
  const [confirmExitConversationModalVisible, setConfirmExitConversationModalVisible] = React.useState(false);
  const [selectedConversationId, setSelectedConversationId] = React.useState<string | null>(null);

  const { data: conversations, isFetching, error } = useUserConversations();
  const { mutate: deleteConversation } = useDeleteConversation();
  const { mutate: updateConversation } = useUpdateConversation();

  const handleDeleteProject = (conversationId: string) => {
    setConfirmDeleteModalVisible(true);
    setSelectedConversationId(conversationId);
  };

  const handleConfirmDelete = () => {
    if (selectedConversationId) {
      deleteConversation(
        { conversationId: selectedConversationId },
        {
          onSuccess: () => {
            if (cid === selectedConversationId) {
              endSession();
            }
          },
        },
      );
    }
  };

  const handleChangeTitle = (conversationId: string, oldTitle: string, newTitle: string) => {
    if (oldTitle !== newTitle)
      updateConversation({
        id: conversationId,
        conversation: { title: newTitle },
      });
  };

  // Embedded version (for within sidebar)
  if (embedded) {
    return (
      <div className="h-full flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {isFetching && (
            <div className="flex justify-center items-center py-8">
              <LoadingSpinner size="small" />
            </div>
          )}
          
          {error && (
            <div className="flex flex-col items-center justify-center py-8 px-2">
              <p className="text-danger text-sm text-center">{error.message}</p>
            </div>
          )}
          
          {conversations?.length === 0 && !isFetching && (
            <div className="flex flex-col items-center justify-center py-8 px-2">
              <p className="text-gray-400 text-sm text-center">
                {t(I18nKey.CONVERSATION$NO_CONVERSATIONS)}
              </p>
            </div>
          )}
          
          {conversations?.map((project) => (
            <NavLink
              key={project.conversation_id}
              to={`/conversations/${project.conversation_id}`}
              onClick={onClose}
              className="block"
            >
              {({ isActive }) => (
                <div className={cn(
                  "px-2 py-1 transition-colors hover:bg-muted rounded-md mx-1 mb-0.5",
                  isActive && "bg-muted"
                )}>
                  <ConversationCard
                    isActive={isActive}
                    onDelete={() => handleDeleteProject(project.conversation_id)}
                    onChangeTitle={(title) =>
                      handleChangeTitle(project.conversation_id, project.title, title)
                    }
                    title={project.title}
                    selectedRepository={project.selected_repository}
                    lastUpdatedAt={project.last_updated_at}
                    createdAt={project.created_at}
                    status={project.status}
                    conversationId={project.conversation_id}
                    variant="sidebar"
                    showOptions={true}
                  />
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Modals */}
        {confirmDeleteModalVisible && (
          <ConfirmDeleteModal
            onConfirm={() => {
              handleConfirmDelete();
              setConfirmDeleteModalVisible(false);
            }}
            onCancel={() => setConfirmDeleteModalVisible(false)}
          />
        )}

        {confirmExitConversationModalVisible && (
          <ExitConversationModal
            onConfirm={() => {
              endSession();
              onClose();
            }}
            onClose={() => setConfirmExitConversationModalVisible(false)}
          />
        )}
      </div>
    );
  }

  // Original overlay version (for backward compatibility)
  return (
    <div
      data-testid="conversation-panel"
      className="w-[350px] h-full border border-neutral-700 bg-base-secondary rounded-xl overflow-y-auto absolute"
    >
      {isFetching && (
        <div className="w-full h-full absolute flex justify-center items-center">
          <LoadingSpinner size="small" />
        </div>
      )}
      {error && (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-danger">{error.message}</p>
        </div>
      )}
      {conversations?.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-neutral-400">
            {t(I18nKey.CONVERSATION$NO_CONVERSATIONS)}
          </p>
        </div>
      )}
      {conversations?.map((project) => (
        <NavLink
          key={project.conversation_id}
          to={`/conversations/${project.conversation_id}`}
          onClick={onClose}
        >
          {({ isActive }) => (
            <ConversationCard
              isActive={isActive}
              onDelete={() => handleDeleteProject(project.conversation_id)}
              onChangeTitle={(title) =>
                handleChangeTitle(project.conversation_id, project.title, title)
              }
              title={project.title}
              selectedRepository={project.selected_repository}
              lastUpdatedAt={project.last_updated_at}
              createdAt={project.created_at}
              status={project.status}
              conversationId={project.conversation_id}
            />
          )}
        </NavLink>
      ))}

      {confirmDeleteModalVisible && (
        <ConfirmDeleteModal
          onConfirm={() => {
            handleConfirmDelete();
            setConfirmDeleteModalVisible(false);
          }}
          onCancel={() => setConfirmDeleteModalVisible(false)}
        />
      )}

      {confirmExitConversationModalVisible && (
        <ExitConversationModal
          onConfirm={() => {
            endSession();
            onClose();
          }}
          onClose={() => setConfirmExitConversationModalVisible(false)}
        />
      )}
    </div>
  );
}
'''
frontend\src\components\features\conversation-panel\conversation-card.tsx:-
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
  variant?: "compact" | "default" | "sidebar";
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

  // Sidebar variant - very compact design
  if (variant === "sidebar") {
    return (
      <>
        <div
          data-testid="conversation-card"
          onClick={onClick}
          className="w-full py-2 cursor-pointer"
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
                  className="text-xs leading-4 font-medium bg-transparent w-full"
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
                <div className="pl-1">
                  <EllipsisButton
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setContextMenuVisible((prev) => !prev);
                    }}
                  />
                </div>
              )}
              <div className="relative">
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
                    position="top"
                  />
                )}
              </div>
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
          "h-[100px] w-full px-[18px] py-4 border-b border-neutral-600 cursor-pointer",
          variant === "compact" &&
            "h-auto w-fit rounded-xl border border-[#525252]",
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
                className="text-sm leading-6 font-semibold bg-transparent w-full"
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
              <div className="pl-2">
                <EllipsisButton
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setContextMenuVisible((prev) => !prev);
                  }}
                />
              </div>
            )}
            <div className="relative">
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
                  position={variant === "compact" ? "top" : "bottom"}
                />
              )}
            </div>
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
frontend\src\components\features\conversation-panel\conversation-card-context-menu.tsx:-
'''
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
  position?: "top" | "bottom";
}

export function ConversationCardContextMenu({
  onClose,
  onDelete,
  onEdit,
  onDisplayCost,
  onDownloadViaVSCode,
  position = "bottom",
}: ConversationCardContextMenuProps) {
  const ref = useClickOutsideElement<HTMLUListElement>(onClose);

  return (
    <ContextMenu
      ref={ref}
      testId="context-menu"
      className={cn(
        "right-0 absolute mt-3",
        position === "top" && "bottom-full",
        position === "bottom" && "top-full",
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

I'll give you my styles files to enusre and don't do anything will cause problem in other part of the componet systle and review what you did and update the needed file.
frontend\src\tailwind.css:-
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
'''

frontend\src\index.css:-
'''
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-muted text-foreground;
    font-family: "Geist Sans", sans-serif;
  }
}

/* Custom scrollbar to match V0 design */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: hsl(var(--border));
  border-radius: 10px;
  background-clip: content-box;
  border: 3px solid transparent;
}

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: hsl(var(--border)) transparent;
}

code {
  font-family: "Geist Mono", Menlo, Monaco, Consolas, "Courier New", monospace;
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
  white-space: pre-wrap; /* Handles line breaks */
}

.markdown-body th {
  text-align: left;
}

.markdown-body td {
  padding: 0.1rem 1rem;
}

/* Fast smooth scrolling for chat interface */
.fast-smooth-scroll {
  scroll-behavior: smooth;
  scroll-timeline: 100ms;
}
'''