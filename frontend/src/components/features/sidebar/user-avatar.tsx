/* eslint-disable no-nested-ternary */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/user-avatar.tsx
 * Action: UPDATE
 * Changes: [Use avatarUrl and name from props]
 */
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import ProfileIcon from "#/icons/profile.svg?react";
import { cn } from "#/utils/utils";
import { Avatar } from "./avatar";
import { TooltipButton } from "#/components/shared/buttons/tooltip-button";

interface UserAvatarProps {
  onClick: () => void;
  avatarUrl?: string; // Expect avatarUrl directly
  name?: string; // Expect name for tooltip/alt
  isLoading?: boolean;
}

export function UserAvatar({
  onClick,
  avatarUrl,
  name,
  isLoading,
}: UserAvatarProps) {
  const { t } = useTranslation();
  const tooltipText = name
    ? `${name} (${t(I18nKey.USER$ACCOUNT_SETTINGS)})`
    : t(I18nKey.USER$ACCOUNT_SETTINGS);

  return (
    <TooltipButton
      testId="user-avatar"
      tooltip={tooltipText}
      ariaLabel={tooltipText}
      onClick={onClick}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center bg-neutral-700", // Added default bg
        "hover:ring-2 hover:ring-blue-500 transition-all", // Added hover effect
        isLoading && "bg-transparent pointer-events-none", // Keep loading style
        !isLoading && !avatarUrl && "bg-neutral-600", // Background for placeholder
      )}
    >
      {isLoading ? (
        <LoadingSpinner size="small" />
      ) : avatarUrl ? (
        <Avatar src={avatarUrl} /> // Added alt text
      ) : (
        // Placeholder Icon
        <ProfileIcon
          aria-label={t(I18nKey.USER$AVATAR_PLACEHOLDER)}
          width={24} // Slightly smaller icon
          height={24}
          className="text-neutral-400" // Adjusted color
        />
      )}
    </TooltipButton>
  );
}
