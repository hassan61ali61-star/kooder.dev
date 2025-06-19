import React from 'react';
import { ArrowIcon } from '#/icons/ArrowIcon';
import { cn } from '#/utils/utils';

interface SuggestionPillProps {
  suggestion: string;
  onClick: (suggestion: string) => void;
}

export const SuggestionPill: React.FC<SuggestionPillProps> = ({ suggestion, onClick }) => {
  return (
    <button
      onClick={() => onClick(suggestion)}
      className={cn(
        'bg-background-subtle hover:bg-accent text-foreground px-3 py-1.5 rounded-full text-sm flex items-center gap-2 transition-colors',
      )}
    >
      <span>{suggestion}</span>
      <ArrowIcon className="w-4 h-4" />
    </button>
  );
};