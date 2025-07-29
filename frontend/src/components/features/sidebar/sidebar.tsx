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