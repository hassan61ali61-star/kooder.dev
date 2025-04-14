/* eslint-disable @typescript-eslint/no-unused-vars */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/sidebar.tsx
 * Action: UPDATE
 * Changes: [Use new AuthContext for user data, remove old logout/settings logic]
 */
import React from "react";
import { FaListUl } from "react-icons/fa";
import { useDispatch } from "react-redux";
import posthog from "posthog-js";
import { NavLink, useLocation, useNavigate } from "react-router-dom"; // Use react-router-dom
import { useAuth } from "#/context/auth-context"; // Use new auth hook
import { UserActions } from "./user-actions";
import { KooderLogoButton } from "#/components/shared/buttons/kooder-logo-button";
import { DocsButton } from "#/components/shared/buttons/docs-button";
import { ExitProjectButton } from "#/components/shared/buttons/exit-project-button";
import { SettingsButton } from "#/components/shared/buttons/settings-button";
// REMOVE: import { SettingsModal } from "#/components/shared/modals/settings/settings-modal"; // Settings modal might be triggered differently now
import { useSettings } from "#/hooks/query/use-settings";
import { ConversationPanel } from "../conversation-panel/conversation-panel";
import { useEndSession } from "#/hooks/use-end-session";
import { setCurrentAgentState } from "#/state/agent-slice";
import { AgentState } from "#/types/agent-state";
import { TooltipButton } from "#/components/shared/buttons/tooltip-button";
import { ConversationPanelWrapper } from "../conversation-panel/conversation-panel-wrapper";
import { useConfig } from "#/hooks/query/use-config";
import { cn } from "#/utils/utils";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const { user, signOut, isLoading: isAuthLoading } = useAuth(); // Get user, signOut, loading state
  const { data: config } = useConfig();
  const {
    data: settings,
    error: settingsError,
    isError: settingsIsError,
    isFetching: isFetchingSettings,
  } = useSettings();
  // REMOVE old logout hooks:
  // const { mutateAsync: logout } = useLogout();
  // const { mutate: saveUserSettings } = useSaveSettings();

  const [conversationPanelIsOpen, setConversationPanelIsOpen] =
    React.useState(false);

  // Handle Settings Modal - Consider opening via route navigation now (/settings)
  // const [settingsModalIsOpen, setSettingsModalIsOpen] = React.useState(false);
  // React.useEffect(() => {
  //   if (location.pathname === "/settings") {
  //     setSettingsModalIsOpen(false); // Close if navigated away? Or rely on route rendering?
  //   } else if (!isFetchingSettings && settingsIsError && settingsError?.status !== 404) {
  //     displayErrorToast("Something went wrong while fetching settings...");
  //   } else if (config?.APP_MODE === "oss" && settingsError?.status === 404 && user) { // Only show for logged-in OSS users on 404
  //     setSettingsModalIsOpen(true);
  //   }
  // }, [settingsError, isFetchingSettings, location.pathname, config?.APP_MODE, user]);

  const handleEndSession = () => {
    dispatch(setCurrentAgentState(AgentState.LOADING));
    endSession(); // This likely navigates to "/"
  };

  // New logout handler using Supabase signOut
  const handleLogout = async () => {
    try {
      await signOut();
      posthog.reset(); // Reset analytics on logout
      // Navigation should ideally be handled by AuthProvider's onAuthStateChange or redirect in Login page
      // navigate('/login'); // Explicit redirect if needed
    } catch (error) {
      console.error("Logout failed:", error);
      displayErrorToast("Logout failed. Please try again.");
    }
  };

  // This component should only render if authenticated (controlled by parent layout)
  // If somehow rendered while loading/unauthenticated, show minimal or nothing.
  if (isAuthLoading || !user) {
    return null; // Or a minimal loading state if preferred
  }

  // Extract user metadata for display
  // Adjust field names based on Supabase user_metadata structure (e.g., full_name, name, user_name)
  const userAvatarUrl = user.user_metadata?.avatar_url;
  const userName =
    user.user_metadata?.full_name || user.user_metadata?.name || user.email; // Fallback logic

  return (
    <>
      <aside className="h-full w-[68px] px-1 flex flex-col gap-1 bg-base-secondary rounded-lg">
        {" "}
        {/* Ensure fixed width and full height */}
        <nav className="flex flex-col items-center justify-between h-full py-4">
          {" "}
          {/* Adjust padding/layout */}
          <div className="flex flex-col items-center gap-[26px]">
            {/* Use onClick that makes sense, maybe navigate home */}
            <KooderLogoButton onClick={() => navigate("/")} />
            {/* ExitProjectButton might be equivalent to navigating home? */}
            <ExitProjectButton onClick={handleEndSession} />
            <TooltipButton
              testId="toggle-conversation-panel"
              tooltip="Conversations"
              ariaLabel="Conversations"
              onClick={() => setConversationPanelIsOpen((prev) => !prev)}
            >
              <FaListUl
                size={22}
                className={cn(
                  conversationPanelIsOpen ? "text-white" : "text-[#9099AC]",
                  "hover:text-white transition-colors",
                )}
              />
            </TooltipButton>
          </div>
          <div className="flex flex-col items-center gap-[26px]">
            <DocsButton />
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                cn(
                  isActive ? "text-white" : "text-[#9099AC]",
                  "hover:text-white transition-colors",
                )
              }
            >
              <SettingsButton />
            </NavLink>
            {/* Pass user data and new logout handler */}
            <UserActions
              user={
                user ? { avatar_url: userAvatarUrl, name: userName } : undefined
              }
              onLogout={handleLogout}
              isLoading={isAuthLoading} // Pass auth loading state
            />
          </div>
        </nav>
        {/* Conversation Panel remains the same */}
        {conversationPanelIsOpen && (
          <ConversationPanelWrapper isOpen={conversationPanelIsOpen}>
            <ConversationPanel
              onClose={() => setConversationPanelIsOpen(false)}
            />
          </ConversationPanelWrapper>
        )}
      </aside>

      {/* Remove SettingsModal instance - rely on /settings route */}
      {/* {settingsModalIsOpen && user && ( // Check user before rendering
        <SettingsModal
          settings={settings}
          onClose={() => setSettingsModalIsOpen(false)}
        />
      )} */}
    </>
  );
}
