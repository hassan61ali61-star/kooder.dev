import Kooder from "#/assets/branding/kooder.svg?react"
import { TooltipButton } from "./tooltip-button";

interface KooderLogoButtonProps {
  onClick: () => void;
}

export function KooderLogoButton({ onClick }: KooderLogoButtonProps) {
  return (
    <TooltipButton
      tooltip="Kooder"
      ariaLabel="kooder Logo"
      onClick={onClick}
    >
      <Kooder width={34} height={34} />
    </TooltipButton>
  );
}
