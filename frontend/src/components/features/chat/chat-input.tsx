import React from "react";
import TextareaAutosize from "react-textarea-autosize";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { cn } from "#/utils/utils";

interface ChatInputProps {
  name?: string;
  disabled?: boolean;
  value?: string;
  maxRows?: number;
  onSubmit: (message: string) => void;
  onChange?: (message: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onImagePaste?: (files: File[]) => void;
  className?: React.HTMLAttributes<HTMLDivElement>["className"];
  isAuthenticated?: boolean;
  placeholder?: string;
}

export function ChatInput({
  name,
  disabled,
  value,
  maxRows = 15,
  onSubmit,
  onChange,
  onFocus,
  onBlur,
  onImagePaste,
  className,
  isAuthenticated = true,
  placeholder,
}: ChatInputProps) {
  const { t } = useTranslation();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (
      onImagePaste &&
      isAuthenticated &&
      event.clipboardData.files.length > 0
    ) {
      const files = Array.from(event.clipboardData.files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (files.length > 0) {
        event.preventDefault();
        onImagePaste(files);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    if (isAuthenticated && event.dataTransfer.types.includes("Files")) {
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
    if (
      onImagePaste &&
      isAuthenticated &&
      event.dataTransfer.files.length > 0
    ) {
      const files = Array.from(event.dataTransfer.files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (files.length > 0) {
        onImagePaste(files);
      }
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !disabled &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      const message = value || textareaRef.current?.value || "";
      if (message.trim()) {
        onSubmit(message);
        // Clear both React state and DOM element
        onChange?.("");
        if (textareaRef.current) {
          textareaRef.current.value = "";
        }
      }
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div
      data-testid="chat-input"
      className="flex items-end justify-end grow gap-1 min-h-6 w-full"
    >
      <TextareaAutosize
        ref={textareaRef}
        name={name}
        placeholder={
          placeholder || (isAuthenticated ? "Ask a follow-up…" : "Sign in to start building...")
        }
        onKeyDown={handleKeyPress}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onPaste={handlePaste}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        value={value}
        minRows={1}
        maxRows={maxRows}
        data-dragging-over={isDraggingOver}
        className={cn(
          "resize-none w-full flex-1 bg-transparent p-3 text-sm outline-none ring-0 placeholder:text-muted-foreground",
          "transition-all duration-200 ease-in-out",
          isDraggingOver && isAuthenticated
            ? "bg-accent rounded-lg"
            : "bg-transparent",
          !isAuthenticated && "cursor-pointer",
          className,
        )}
      />
    </div>
  );
}