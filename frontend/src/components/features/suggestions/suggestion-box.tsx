import React from "react";

interface SuggestionBoxProps {
  title: string;
  content: React.ReactNode;
}

export function SuggestionBox({ title, content }: SuggestionBoxProps) {
  return (
    <div className="w-full h-full p-4 border border-border bg-background-subtle rounded-lg flex flex-col gap-2 min-h-[100px]">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="flex-grow w-full">{content}</div>
    </div>
  );
}