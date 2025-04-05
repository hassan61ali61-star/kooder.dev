/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/user-actions.tsx
 * Action: UPDATE
 * Lines: No structural code change, but relies on props from updated Sidebar
 * Changes: [Relies on Supabase user data passed via props]
 */
import React from "react";
import { UserAvatar } from "./user-avatar";
import { AccountSettingsContextMenu } from "../context-menu/account-settings-context-menu";

interface UserActionsProps {
  onLogout: () => void;
  // Prop 'user' now receives data derived from Supabase user object
  user?: { avatar_url?: string }; // Make avatar_url optional as it might not exist
  isLoading?: boolean;
}

export function UserActions({ onLogout, user, isLoading }: UserActionsProps) {
  const [accountContextMenuIsVisible, setAccountContextMenuIsVisible] =
    React.useState(false);

  const toggleAccountMenu = () => {
    setAccountContextMenuIsVisible((prev) => !prev);
  };

  const closeAccountMenu = () => {
    setAccountContextMenuIsVisible(false);
  };

  const handleLogout = () => {
    onLogout(); // Trigger the logout function passed from Sidebar
    closeAccountMenu();
  };

  return (
    <div data-testid="user-actions" className="w-8 h-8 relative">
       {/* Pass potentially undefined avatar_url */}
      <UserAvatar
        avatarUrl={user?.avatar_url}
        onClick={toggleAccountMenu}
        isLoading={isLoading}
      />

      {accountContextMenuIsVisible && (
        <AccountSettingsContextMenu
          // Determine login status based on presence of user prop (derived from Supabase user)
          isLoggedIn={!!user}
          onLogout={handleLogout}
          onClose={closeAccountMenu}
        />
      )}
    </div>
  );
}