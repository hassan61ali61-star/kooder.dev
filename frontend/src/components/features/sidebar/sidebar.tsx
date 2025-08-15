// frontend/src/components/features/sidebar/sidebar.tsx

import React from "react";
import { FaListUl, FaPlus } from "react-icons/fa";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "#/context/auth-context";
import { UserActions } from "./user-actions";
import { KooderLogoButton } from "#/components/shared/buttons/kooder-logo-button";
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

// Sidebar Toggle Icon Component
function SidebarToggleIcon({ isExpanded, onClick }: { isExpanded: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center relative shrink-0",
        "text-muted-foreground hover:text-foreground",
        "border-transparent transition duration-300",
        "hover:bg-muted rounded-md",
        "h-8 w-8 active:scale-95 group"
      )}
      type="button"
      aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
      aria-expanded={isExpanded}
    >
      <div className="relative">
        {/* Default state - Sidebar icon */}
        <div className={cn(
          "flex items-center justify-center transition-all",
          "group-hover:scale-80 group-hover:opacity-0"
        )} 
        style={{ width: '20px', height: '20px' }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="shrink-0" aria-hidden="true">
            <path d="M16.5 4C17.3284 4 18 4.67157 18 5.5V14.5C18 15.3284 17.3284 16 16.5 16H3.5C2.67157 16 2 15.3284 2 14.5V5.5C2 4.67157 2.67157 4 3.5 4H16.5ZM7 15H16.5C16.7761 15 17 14.7761 17 14.5V5.5C17 5.22386 16.7761 5 16.5 5H7V15ZM3.5 5C3.22386 5 3 5.22386 3 5.5V14.5C3 14.7761 3.22386 15 3.5 15H6V5H3.5Z"></path>
          </svg>
        </div>
        {/* Hover state - Arrow icon */}
        <div className={cn(
          "flex items-center justify-center opacity-0 scale-75 absolute inset-0",
          "group-hover:scale-100 group-hover:opacity-100 transition-all"
        )} 
        style={{ width: '20px', height: '20px' }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="shrink-0" aria-hidden="true">
            <path d="M16.5 3C16.7761 3 17 3.22386 17 3.5V16.5L16.9902 16.6006C16.9437 16.8286 16.7417 17 16.5 17C16.2583 17 16.0563 16.8286 16.0098 16.6006L16 16.5V3.5C16 3.22386 16.2239 3 16.5 3ZM8.12793 5.16504C8.28958 4.98547 8.5524 4.95058 8.75293 5.06836L8.83496 5.12793L13.835 9.62793C13.9403 9.72275 14 9.85828 14 10C14 10.1063 13.9667 10.2093 13.9053 10.2939L13.835 10.3721L8.83496 14.8721C8.62972 15.0568 8.31267 15.0402 8.12793 14.835C7.94322 14.6297 7.95984 14.3127 8.16504 14.1279L12.1963 10.5H3.5C3.22386 10.5 3 10.2761 3 10C3 9.72386 3.22386 9.5 3.5 9.5H12.1963L8.16504 5.87207L8.09766 5.79688C7.95931 5.60979 7.96622 5.34471 8.12793 5.16504Z"></path>
          </svg>
        </div>
      </div>
    </button>
  );
}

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

  // Sidebar state management - self-contained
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
        {/* Logo / Home - Show logo when expanded, toggle icon when collapsed */}
        <div className={cn(
          "flex items-center rounded-md transition-colors",
          isExpanded ? "px-2 py-2 hover:bg-muted justify-between" : "justify-center py-3"
        )}>
          {isExpanded ? (
            <>
              <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
                <KooderLogoButton onClick={() => navigate("/")} />
                <span className="ml-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                  Home
                </span>
              </div>
              <SidebarToggleIcon isExpanded={isExpanded} onClick={toggleSidebar} />
            </>
          ) : (
            <SidebarToggleIcon isExpanded={isExpanded} onClick={toggleSidebar} />
          )}
        </div>
      </div>

      {/* Main Content Area - Middle */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navigation Section */}
        <div className="p-2">
          <nav className="space-y-1">
            {/* New Project */}
            {isExpanded ? (
              <button 
                onClick={handleEndSession}
                className="flex items-center gap-2.5 px-3 py-2.5 bg-background hover:bg-muted border border-border hover:border-neutral-500 rounded-lg text-sm font-medium text-neutral-200 hover:text-foreground shadow-sm transition-all duration-200 w-full"
              >
                <FaPlus className="w-4 h-4" />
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
                  <FaPlus className="w-4 h-4 text-neutral-200" />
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
    </aside>
  );
}