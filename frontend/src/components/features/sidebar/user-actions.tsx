/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/user-actions.tsx
 * Action: UPDATE
 * Changes: [Accept updated user prop, use new onLogout signature]
 */
import React from "react";
import { UserAvatar } from "./user-avatar";
import { AccountSettingsContextMenu } from "../context-menu/account-settings-context-menu";

interface UserActionsProps {
  // Update user prop shape based on what Sidebar provides
  user?: { avatar_url?: string; name?: string };
  onLogout: () => Promise<void> | void; // Logout handler might be async now
  isLoading?: boolean; // Pass loading state for avatar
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

  // handleLogout now directly calls the passed onLogout (which is Supabase signOut)
  const handleLogout = async () => {
    closeAccountMenu(); // Close menu first
    try {
      await onLogout(); // Call the async signOut
    } catch (error) {
      // Error handling is likely done within the Sidebar's handleLogout
      console.error("UserActions: Logout failed", error);
    }
  };

  return (
    <div data-testid="user-actions" className="w-8 h-8 relative">
      <UserAvatar
        // Pass avatarUrl and potentially name for tooltip/alt text
        avatarUrl={user?.avatar_url}
        name={user?.name}
        onClick={toggleAccountMenu}
        isLoading={isLoading}
      />

      {accountContextMenuIsVisible && (
        <AccountSettingsContextMenu
          isLoggedIn={!!user} // Context menu depends on user presence
          onLogout={handleLogout} // Pass the wrapped logout handler
          onClose={closeAccountMenu}
        />
      )}
    </div>
  );
}
