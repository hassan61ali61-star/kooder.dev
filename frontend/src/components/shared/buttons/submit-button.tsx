import { useTranslation } from "react-i18next";
import ArrowSendIcon from "#/icons/arrow-send.svg?react";
import { I18nKey } from "#/i18n/declaration";
import React from "react";
import { cn } from "#/utils/utils";

interface SubmitButtonProps {
  isDisabled?: boolean;
  hasText?: boolean; // New prop to track if user has typed text
  onClick: () => void;
  buttonAttributes?: React.HTMLAttributes<HTMLButtonElement>;
}

export function SubmitButton({
  isDisabled,
  hasText = false,
  onClick,
  buttonAttributes,
}: SubmitButtonProps) {
  const { t } = useTranslation();
  
  // Debug logging
  console.log('SubmitButton hasText:', hasText);
  
  return (
    <button
      aria-label={t(I18nKey.BUTTON$SEND)}
      disabled={isDisabled}
      onClick={onClick}
      type="submit"
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        // Dynamic background based on hasText prop
        hasText 
          ? "bg-white text-black hover:bg-gray-100 border border-gray-200" 
          : "bg-primary text-primary-foreground hover:bg-primary/90",
        "h-7 w-7",
        buttonAttributes?.className
      )}
      data-chat-send-button="true"
      {...buttonAttributes}
    >
      <ArrowSendIcon 
        className={cn(
          "h-4 w-4 transition-colors",
          hasText ? "[&>path]:!fill-black" : "[&>path]:!fill-current"
        )}
      />
    </button>
  );
}