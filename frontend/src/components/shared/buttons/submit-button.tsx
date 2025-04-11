import { useTranslation } from "react-i18next";
import ArrowSendIcon from "#/icons/arrow-send.svg?react";
import { I18nKey } from "#/i18n/declaration";
import React from "react";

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
      className="border border-white rounded-lg w-6 h-6 hover:bg-neutral-500 focus:bg-neutral-500 flex items-center justify-center"
      data-chat-send-button="true"
      {...buttonAttributes}
    >
      <ArrowSendIcon />
    </button>
  );
}
