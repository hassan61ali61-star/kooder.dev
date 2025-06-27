/* eslint-disable @typescript-eslint/no-unused-vars */
/* FILE STATUS: UPDATED
 * Path: frontend/src/components/features/sidebar/sidebar.tsx
 * Action: REDESIGN
 * Changes: [Redesigned to be expandable/collapsible with V0-inspired layout]
 */
import React from "react";
import { FaListUl, FaChevronLeft, FaChevronRight } from "react-icons/fa";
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
  const [conversationPanelIsOpen, setConversationPanelIsOpen] = React.useState(false);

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
    // Close conversation panel when collapsing
    if (isExpanded && conversationPanelIsOpen) {
      setConversationPanelIsOpen(false);
    }
  };

  const toggleConversationPanel = () => {
    // If sidebar is collapsed, expand it first
    if (!isExpanded) {
      setIsExpanded(true);
    }
    setConversationPanelIsOpen(prev => !prev);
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
      {/* User Section - Top */}
      <div className="flex flex-col p-2 gap-3 border-b border-border">
        {/* User Profile Area */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <UserActions
              user={user ? { avatar_url: userAvatarUrl, name: userName } : undefined}
              onLogout={handleLogout}
              isLoading={isAuthLoading}
            />
            {isExpanded && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="bg-alpha-400 text-xs px-1.5 py-0.5 rounded-full border-none">
                    Free
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900 truncate">
                  {userName}
                </div>
              </div>
            )}
          </div>
          
          {isExpanded && (
            <button
              onClick={toggleSidebar}
              className="p-1 hover:bg-alpha-200 rounded transition-colors"
              aria-label="Collapse sidebar"
            >
              <FaChevronLeft className="w-3 h-3 text-gray-500" />
            </button>
          )}
        </div>

        {/* New Chat Button */}
        {isExpanded && (
          <NavLink 
            to="/chat"
            className="flex items-center gap-2.5 px-3 py-2 bg-background-subtle border border-alpha-400 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-900 shadow-sm transition-colors"
          >
            <span>New Chat</span>
          </NavLink>
        )}
      </div>

      {/* Navigation Section - Middle */}
      <div className="flex-1 flex flex-col p-2 gap-1">
        <nav className="space-y-1">
          {/* Logo / Home */}
          <div className={cn(
            "flex items-center rounded-md transition-colors group",
            isExpanded ? "px-2 py-2 hover:bg-alpha-200" : "justify-center py-3"
          )}>
            <KooderLogoButton onClick={() => navigate("/")} />
            {isExpanded && (
              <span className="ml-2 text-sm font-medium text-gray-600 group-hover:text-gray-900">
                Home
              </span>
            )}
          </div>

          {/* Search - only show when expanded */}
          {isExpanded && (
            <button className="flex items-center w-full px-2 py-2 text-sm font-normal text-gray-600 hover:text-gray-900 hover:bg-alpha-200 rounded-md transition-colors group">
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M1.5 6.5C1.5 3.73858 3.73858 1.5 6.5 1.5C9.26142 1.5 11.5 3.73858 11.5 6.5C11.5 9.26142 9.26142 11.5 6.5 11.5C3.73858 11.5 1.5 9.26142 1.5 6.5ZM6.5 0C2.91015 0 0 2.91015 0 6.5C0 10.0899 2.91015 13 6.5 13C8.02469 13 9.42677 12.475 10.5353 11.596L13.9697 15.0303L14.5 15.5607L15.5607 14.5L15.0303 13.9697L11.596 10.5353C12.475 9.42677 13 8.02469 13 6.5C13 2.91015 10.0899 0 6.5 0Z" />
              </svg>
              <span className="ml-2">Search</span>
              <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <kbd className="px-1 h-4 text-xs bg-alpha-200 text-gray-600 rounded">Ctrl</kbd>
                <kbd className="w-4 h-4 text-xs bg-alpha-200 text-gray-600 rounded flex items-center justify-center">K</kbd>
              </div>
            </button>
          )}

          {/* Projects */}
          <div className={cn(
            "flex items-center rounded-md transition-colors group",
            isExpanded ? "px-2 py-2 hover:bg-alpha-200" : "justify-center py-2"
          )}>
            <ExitProjectButton onClick={handleEndSession} />
            {isExpanded && (
              <span className="ml-2 text-sm font-normal text-gray-600 group-hover:text-gray-900">
                Exit Project
              </span>
            )}
          </div>

          {/* Conversations */}
          <button 
            onClick={toggleConversationPanel}
            className={cn(
              "flex items-center w-full rounded-md transition-colors group",
              isExpanded ? "px-2 py-2 hover:bg-alpha-200" : "justify-center py-2",
              conversationPanelIsOpen && "bg-alpha-200"
            )}
          >
            <FaListUl 
              size={16} 
              className={cn(
                conversationPanelIsOpen ? "text-gray-900" : "text-gray-600",
                "group-hover:text-gray-900 transition-colors"
              )} 
            />
            {isExpanded && (
              <span className={cn(
                "ml-2 text-sm font-normal transition-colors",
                conversationPanelIsOpen ? "text-gray-900" : "text-gray-600 group-hover:text-gray-900"
              )}>
                Conversations
              </span>
            )}
          </button>

          {/* Settings */}
          <NavLink
            to="/settings"
            className={({ isActive }) => cn(
              "flex items-center rounded-md transition-colors group",
              isExpanded ? "px-2 py-2 hover:bg-alpha-200" : "justify-center py-2",
              isActive && "bg-alpha-200",
              isActive ? "text-gray-900" : "text-gray-600 hover:text-gray-900"
            )}
          >
            <SettingsButton />
            {isExpanded && (
              <span className="ml-2 text-sm font-normal">Settings</span>
            )}
          </NavLink>
        </nav>

        {/* Conversation Panel Section */}
        {isExpanded && conversationPanelIsOpen && (
          <div className="mt-4 flex-1 border-t border-border pt-4 overflow-hidden">
            <div className="flex items-center justify-between mb-2 px-2">
              <h2 className="text-xs font-medium text-gray-500">Conversations</h2>
              <button
                onClick={() => setConversationPanelIsOpen(false)}
                className="p-1 hover:bg-alpha-200 rounded transition-colors"
              >
                <FaChevronRight className="w-3 h-3 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ConversationPanel 
                onClose={() => setConversationPanelIsOpen(false)} 
                embedded={true}
              />
            </div>
          </div>
        )}
      </div>

      {/* Collapse Button - Bottom Left when collapsed */}
      {!isExpanded && (
        <div className="p-2">
          <button
            onClick={toggleSidebar}
            className="w-full flex justify-center p-2 hover:bg-alpha-200 rounded transition-colors"
            aria-label="Expand sidebar"
          >
            <FaChevronRight className="w-3 h-3 text-gray-500" />
          </button>
        </div>
      )}

      {/* Resize Handle */}
      <button 
        className="absolute inset-y-0 right-[-4px] z-30 w-[4px] transition-all after:absolute after:-inset-x-1.5 after:inset-y-0 after:opacity-20 hover:bg-gray-300 resize-handle"
        style={{ cursor: 'col-resize' }}
        aria-label="Resize Sidebar"
        tabIndex={-1}
        onMouseDown={(e) => {
          // Basic resize functionality - you can enhance this
          e.preventDefault();
          // For now, just toggle between expanded/collapsed on click
          toggleSidebar();
        }}
      />
    </aside>
  );
}