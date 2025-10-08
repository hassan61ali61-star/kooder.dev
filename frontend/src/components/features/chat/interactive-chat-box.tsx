// frontend/src/components/features/chat/interactive-chat-box.tsx

import React, { useState, useRef } from "react";
import { useParams } from "react-router";
import { ChatInput } from "./chat-input";
import { SubmitButton } from "#/components/shared/buttons/submit-button";
import { StopButton } from "#/components/shared/buttons/stop-button";
import { AttachImageLabel } from "../images/attach-image-label";
import { ImageCarousel } from "../images/image-carousel";
import { UploadImageInput } from "../images/upload-image-input";
import { useAuth } from "#/context/auth-context";
import { EnhancePromptIcon } from "#/icons/EnhancePromptIcon";
import { usePromptEnhancer } from "#/hooks/usePromptEnhancer";
import { AgentToolsDropdown } from "../agent-tools/agent-tools-dropdown";
import { ProjectTypeSelector } from "#/components/shared/project-type-selector";

const iconButtonClass =
  "inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-muted/50";

function UndoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      className="h-4 w-4"
      style={{ color: "#e5e7eb" }}
    >
      <path
        d="M10.75 2.5C10.75 1.94772 10.3023 1.5 9.75 1.5L2.75 1.5C2.19771 1.5 1.75 1.94772 1.75 2.5V10C1.75 10.5523 2.19772 11 2.75 11L7.25 11V9.5L4.25 9.5V3L8.25 3V2.5H10.75Z M5.76777 6.46967C6.06066 6.17678 6.53553 6.17678 6.82843 6.46967L7.25 6.89124L7.67157 6.46967C7.96447 6.17678 8.43934 6.17678 8.73223 6.46967C9.02513 6.76256 9.02513 7.23744 8.73223 7.53033L8.31066 7.9519L8.73223 8.37347C9.02513 8.66637 9.02513 9.14124 8.73223 9.43414C8.43934 9.72703 7.96447 9.72703 7.67157 9.43414L7.25 9.01257L6.82843 9.43414C6.53553 9.72703 6.06066 9.72703 5.76777 9.43414C5.47487 9.14124 5.47487 8.66637 5.76777 8.37347L6.18934 7.9519L5.76777 7.53033C5.47487 7.23744 5.47487 6.76256 5.76777 6.46967Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Agent Tools Icon
function AgentToolsIcon() {
  return (
    <svg
      height="16"
      width="16"
      viewBox="0 0 16 16"
      className="h-4 w-4"
      style={{ color: "#e5e7eb" }}
    >
      <path
        d="M5.25 9.25C6.64761 9.25 7.81905 10.2065 8.15234 11.5H16V13H8.15234C7.81905 14.2935 6.64761 15.25 5.25 15.25C3.85239 15.25 2.68095 14.2935 2.34766 13H0V11.5H2.34766C2.68095 10.2065 3.85239 9.25 5.25 9.25ZM5.25 10.75C4.42157 10.75 3.75 11.4216 3.75 12.25C3.75 13.0784 4.42157 13.75 5.25 13.75C6.07843 13.75 6.75 13.0784 6.75 12.25C6.75 11.4216 6.07843 10.75 5.25 10.75ZM10.75 0.75C12.1476 0.75 13.319 1.70646 13.6523 3H16V4.5H13.6523C13.319 5.79354 12.1476 6.75 10.75 6.75C9.35239 6.75 8.18095 5.79354 7.84766 4.5H0V3H7.84766C8.18095 1.70646 9.35239 0.75 10.75 0.75ZM10.75 2.25C9.92157 2.25 9.25 2.92157 9.25 3.75C9.25 4.57843 9.92157 5.25 10.75 5.25C11.5784 5.25 12.25 4.57843 12.25 3.75C12.25 2.92157 11.5784 2.25 10.75 2.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

interface InteractiveChatBoxProps {
  isDisabled?: boolean;
  mode?: "stop" | "submit";
  onSubmit: (message: string, images: File[], files: File[]) => void;
  onStop: () => void;
  value?: string;
  onChange?: (message: string) => void;
  placeholder?: string;
}

export function InteractiveChatBox({
  isDisabled,
  mode = "submit",
  onSubmit,
  onStop,
  value,
  onChange,
  placeholder,
}: InteractiveChatBoxProps) {
  const [images, setImages] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isAgentToolsOpen, setIsAgentToolsOpen] = useState(false);
  const agentToolsButtonRef = useRef<HTMLButtonElement>(null);
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Detect if we're in an active conversation (read-only mode for agent tools)
  const { conversationId } = useParams<{ conversationId?: string }>();
  const isInConversation = !!conversationId;

  const {
    enhancingPrompt,
    promptEnhanced,
    originalPrompt,
    enhancePrompt,
    undoEnhancement,
  } = usePromptEnhancer();

  const effectiveDisabled = isDisabled || isAuthLoading;

  const isPromptTooShort = React.useMemo(
    () => (value?.trim()?.length ?? 0) < 10,
    [value],
  );

  const getEnhancementTooltip = () => {
    if (!user) return "Sign in to enhance your prompt";
    if (isPromptTooShort)
      return "Prompt must be at least 10 characters to enhance";
    return "Enhance prompt with AI suggestions";
  };

  const handleEnhancePrompt = () => {
    if (enhancingPrompt || !value?.trim() || isPromptTooShort || !user) return;

    enhancePrompt(value.trim(), (enhancedText: string) => {
      if (onChange) {
        onChange(enhancedText);
      }
    });
  };

  const handleUpload = (newFiles: File[]) => {
    const imageFiles = newFiles.filter((file) => file.type.startsWith("image/"));
    const nonImageFiles = newFiles.filter(
      (file) => !file.type.startsWith("image/"),
    );

    setImages((prev) => [...prev, ...imageFiles]);
    setFiles((prev) => [...prev, ...nonImageFiles]);
  };

  // Handle file paste from ChatInput (including images)
  const handleFilesPaste = (pastedFiles: File[]) => {
    const imageFiles = pastedFiles.filter((file) => file.type.startsWith("image/"));
    const nonImageFiles = pastedFiles.filter(
      (file) => !file.type.startsWith("image/"),
    );

    if (imageFiles.length > 0) {
      setImages((prev) => [...prev, ...imageFiles]);
    }
    if (nonImageFiles.length > 0) {
      setFiles((prev) => [...prev, ...nonImageFiles]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Robust clear input function
  const clearInput = () => {
    // Clear React state
    onChange?.("");

    // Use setTimeout to ensure DOM clearing happens after React state update
    setTimeout(() => {
      const textarea = document.querySelector(
        'textarea[name="chat-input"]',
      ) as HTMLTextAreaElement;
      if (textarea) {
        textarea.value = "";
      }
    }, 0);
  };

  const handleSubmit = (message: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    // Only proceed if there's content to submit
    const trimmedMessage = message.trim();
    if (!trimmedMessage && images.length === 0 && files.length === 0) {
      return;
    }

    // Submit the message
    onSubmit(trimmedMessage, images, files);
    
    // Clear everything
    setImages([]);
    setFiles([]);
    clearInput();
  };

  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (!user) return "Sign in to start chatting with Kooder";
    return "Type your message...";
  };

  return (
    <>
      <div className="bg-background border-border relative w-full rounded-lg border">
        <div className="relative">
          {images.length > 0 && (
            <div className="p-3">
              <ImageCarousel
                size="small"
                images={images.map((image) => URL.createObjectURL(image))}
                onRemove={removeImage}
              />
            </div>
          )}
          {files.length > 0 && (
            <div className="p-3">
              {/* File list component would go here */}
              {files.map((file, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-sm">{file.name}</span>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          <ChatInput
            name="chat-input"
            value={value}
            onChange={onChange}
            onSubmit={(message) => handleSubmit(message)}
            onFilesPaste={handleFilesPaste}
            disabled={effectiveDisabled}
            className="pb-1.5"
            placeholder={getPlaceholder()}
          />
          <div className="flex items-center gap-1 p-3 pt-0 relative">
            {/* Left side: ONLY Attach and Agent Tools icons */}
            <div className="flex items-center gap-1">
              {mode === "submit" && (
                <>
                  {/* Attach/Upload button - FIRST on left */}
                  <UploadImageInput
                    onUpload={handleUpload}
                    disabled={effectiveDisabled}
                    label={<AttachImageLabel />}
                    className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:[&_svg]:text-white"
                  />

                  {/* Agent Tools button - SECOND on left */}
                  <div className="relative">
                    <button
                      ref={agentToolsButtonRef}
                      type="button"
                      className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:[&_svg]:text-white"
                      onClick={() => setIsAgentToolsOpen(!isAgentToolsOpen)}
                      onMouseEnter={(e) => {
                        const svg = e.currentTarget.querySelector("svg");
                        if (svg) {
                          const path = svg.querySelector("path");
                          if (path) path.style.fill = "#ffffff";
                        }
                      }}
                      onMouseLeave={(e) => {
                        const svg = e.currentTarget.querySelector("svg");
                        if (svg) {
                          const path = svg.querySelector("path");
                          if (path) path.style.fill = "currentColor";
                        }
                      }}
                      title="Agent Tools"
                    >
                      <AgentToolsIcon />
                    </button>
                    
                    {/* Agent Tools Dropdown */}
                    <AgentToolsDropdown
                      isOpen={isAgentToolsOpen}
                      onClose={() => setIsAgentToolsOpen(false)}
                      anchorRef={agentToolsButtonRef}
                      readOnly={isInConversation}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Spacer to push right side icons to the right */}
            <div className="flex-grow" />

            {/* Right side: Project Type, Enhancement and Submit icons */}
            <div className="flex items-center gap-1">
              {mode === "submit" ? (
                <>
                  {/* Project Type selector */}
                  <ProjectTypeSelector 
                    disabled={effectiveDisabled}
                    readOnly={isInConversation}
                  />

                  {/* Enhancement button - only show when prompt hasn't been enhanced */}
                  {!promptEnhanced && (
                    <div title={getEnhancementTooltip()}>
                      <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleEnhancePrompt}
                        disabled={
                          !value?.trim() ||
                          isPromptTooShort ||
                          effectiveDisabled ||
                          !user
                        }
                        onMouseEnter={(e) => {
                          const svg = e.currentTarget.querySelector("svg");
                          if (svg && !effectiveDisabled && !isPromptTooShort)
                            svg.style.color = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          const svg = e.currentTarget.querySelector("svg");
                          if (svg) svg.style.color = "#e5e7eb";
                        }}
                      >
                        {enhancingPrompt ? (
                          <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                        ) : (
                          <EnhancePromptIcon className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Undo button - only show when prompt has been enhanced */}
                  {promptEnhanced && originalPrompt && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&>svg]:pointer-events-none [&>svg]:size-4 [&_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[>kbd]:gap-2 has-[>svg]:px-2 has-[>kbd]:pr-[6px] rounded-lg group h-7 w-7 md:w-auto"
                        onClick={() => undoEnhancement(onChange || (() => {}))}
                        title="Undo enhancement"
                      >
                        <UndoIcon />
                        <span className="md:inline hidden">Undo</span>
                      </button>
                    </div>
                  )}

                  <SubmitButton
                    isDisabled={
                      effectiveDisabled ||
                      (!value?.trim() && images.length === 0 && files.length === 0)
                    }
                    hasText={!!value?.trim()}
                    onClick={() => handleSubmit(value || "")}
                  />
                </>
              ) : (
                <StopButton isDisabled={effectiveDisabled} onClick={onStop} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}