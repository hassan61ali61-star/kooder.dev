/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/context-menu/account-settings-context-menu.tsx
 * Action: UPDATE
 * Changes: [Ensure onLogout prop type matches]
 */
import { useTranslation } from "react-i18next";
import { ContextMenu } from "./context-menu";
import { ContextMenuListItem } from "./context-menu-list-item";
import { useClickOutsideElement } from "#/hooks/use-click-outside-element";
import { I18nKey } from "#/i18n/declaration";

interface AccountSettingsContextMenuProps {
  onLogout: () => Promise<void> | void; // Ensure type matches UserActions
  onClose: () => void;
  isLoggedIn: boolean;
}

export function AccountSettingsContextMenu({
  onLogout,
  onClose,
  isLoggedIn,
}: AccountSettingsContextMenuProps) {
  const ref = useClickOutsideElement<HTMLUListElement>(onClose);
  const { t } = useTranslation();

  // handleLogout directly calls the prop, which should handle async/errors
  const handleLogout = () => {
    onClose(); // Close menu immediately
    onLogout(); // Call the logout function passed from UserActions
  };

  return (
    <ContextMenu
      testId="account-settings-context-menu"
      ref={ref}
      className="absolute right-full md:left-full -top-1 z-10" // Adjust positioning as needed
    >
      {/* Use the internal handleLogout */}
      <ContextMenuListItem onClick={handleLogout} isDisabled={!isLoggedIn}>
        {t(I18nKey.ACCOUNT_SETTINGS$LOGOUT)}
      </ContextMenuListItem>
      {/* Add other context menu items if needed, e.g., link to settings */}
      {/* <ContextMenuListItem onClick={() => { onClose(); navigate('/settings'); }} isDisabled={!isLoggedIn}>
        Settings
      </ContextMenuListItem> */}
    </ContextMenu>
  );
}
