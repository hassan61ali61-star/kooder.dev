import React from "react";

interface SuggestionBoxProps {
  title: string;
  content: React.ReactNode;
}

export function SuggestionBox({ title, content }: SuggestionBoxProps) {
  return (
    <div className="w-full p-2 border border-border bg-background-subtle rounded-lg flex flex-col gap-1.5">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="w-full">{content}</div>
    </div>
  );
}