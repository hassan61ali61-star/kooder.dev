import React from "react";
import { useTranslation } from "react-i18next";
import { RefreshButton } from "#/components/shared/buttons/refresh-button";
import Lightbulb from "#/icons/lightbulb.svg?react";
import { I18nKey } from "#/i18n/declaration";
import { SUGGESTIONS } from "#/utils/suggestions";
import { getRandomKey } from "#/utils/get-random-key";

interface SuggestionBubbleProps {
  onSetSuggestion: (suggestion: string) => void;
}

export function SuggestionBubble({
  onSetSuggestion,
}: SuggestionBubbleProps) {
  const { t } = useTranslation();
  const [suggestion, setSuggestion] = React.useState(() => {
    const key = getRandomKey(SUGGESTIONS["non-repo"]);
    return { key, value: SUGGESTIONS["non-repo"][key] };
  });

  const onRefresh = () => {
    const suggestions = SUGGESTIONS["non-repo"];
    // remove current suggestion to avoid refreshing to the same suggestion
    const suggestionCopy = { ...suggestions };
    delete suggestionCopy[suggestion.key];

    const key = getRandomKey(suggestionCopy);
    setSuggestion({ key, value: suggestions[key] });
  };

  const handleRefresh = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onRefresh();
  };

  const onClickSuggestion = () => {
    onSetSuggestion(suggestion.value);
  };

  return (
    <div className="flex flex-col justify-between h-full">
       <button
        type="button"
        onClick={onClickSuggestion}
        className="text-left text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
      >
        <Lightbulb width={16} height={16} />
        <span>{t(suggestion.key as I18nKey)}</span>
      </button>
      <div className="self-end mt-2">
        <RefreshButton onClick={handleRefresh} />
      </div>
    </div>
  );
}