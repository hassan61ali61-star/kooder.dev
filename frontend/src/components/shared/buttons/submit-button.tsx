import { useTranslation } from "react-i18next";
import ArrowSendIcon from "#/icons/arrow-send.svg?react";
import { I18nKey } from "#/i18n/declaration";
import React from "react";
import { cn } from "#/utils/utils";

interface SubmitButtonProps {
  isDisabled?: boolean;
  onClick: () => void;
  buttonAttributes?: React.HTMLAttributes<HTMLButtonElement>;
}

export function SubmitButton({
  isDisabled,
  onClick,
  buttonAttributes,
}: SubmitButtonProps) {
  const { t } = useTranslation();
  return (
    <button
      aria-label={t(I18nKey.BUTTON$SEND)}
      disabled={isDisabled}
      onClick={onClick}
      type="submit"
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        "bg-gray-900 text-background hover:bg-gray-700",
        "h-7 w-7",
        buttonAttributes?.className
      )}
      data-chat-send-button="true"
      {...buttonAttributes}
    >
      <ArrowSendIcon className="h-4 w-4" />
    </button>
  );
}