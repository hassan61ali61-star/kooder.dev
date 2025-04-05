/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/sidebar/user-avatar.tsx
 * Action: UPDATE
 * Lines: No structural code change, but relies on props from UserActions
 * Changes: [Displays avatar URL from Supabase user data passed via props]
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
  // Prop 'avatarUrl' now receives data derived from Supabase user metadata
  avatarUrl?: string; // Already optional, correctly handles missing URL
  isLoading?: boolean;
}

export function UserAvatar({ onClick, avatarUrl, isLoading }: UserAvatarProps) {
  const { t } = useTranslation();
  return (
    <TooltipButton
      testId="user-avatar"
      tooltip={t(I18nKey.USER$ACCOUNT_SETTINGS)}
      ariaLabel={t(I18nKey.USER$ACCOUNT_SETTINGS)}
      onClick={onClick}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center overflow-hidden", // Added overflow-hidden
        isLoading && "bg-transparent",
        !isLoading && !avatarUrl && "bg-neutral-700", // Placeholder background
      )}
    >
      {/* Loading state handled */}
      {isLoading && <LoadingSpinner size="small" />}
      {/* Render Avatar if URL exists and not loading */}
      {!isLoading && avatarUrl && <Avatar src={avatarUrl} />}
      {/* Render Placeholder if no URL and not loading */}
      {!isLoading && !avatarUrl && (
        <ProfileIcon
          aria-label={t(I18nKey.USER$AVATAR_PLACEHOLDER)}
          width={20} // Slightly smaller placeholder icon
          height={20}
          className="text-[#c7cedf]" // Adjusted placeholder color
        />
      )}
    </TooltipButton>
  );
}