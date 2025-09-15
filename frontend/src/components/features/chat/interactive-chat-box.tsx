import React from "react";
import { ChatInput } from "./chat-input";
import { cn } from "#/utils/utils";
import { ImageCarousel } from "../images/image-carousel";
import { UploadImageInput } from "../images/upload-image-input";
import { useAuth } from "#/context/auth-context";
import { AuthPromptModal } from "#/components/features/auth/AuthPromptModal";
import { SubmitButton } from "#/components/shared/buttons/submit-button";
import { StopButton } from "#/components/shared/buttons/stop-button";
import { usePromptEnhancer } from "#/hooks/usePromptEnhancer";
import { FileList } from "../files/file-list";
import { isFileImage } from "#/utils/is-file-image";

function AttachImageLabel() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4"
      style={{ color: "#e5e7eb" }} // Even brighter - almost white
    >
      <path
        d="M10.8591 1.70735C10.3257 1.70735 9.81417 1.91925 9.437 2.29643L3.19455 8.53886C2.56246 9.17095 2.20735 10.0282 2.20735 10.9222C2.20735 11.8161 2.56246 12.6734 3.19455 13.3055C3.82665 13.9376 4.68395 14.2927 5.57786 14.2927C6.47178 14.2927 7.32908 13.9376 7.96117 13.3055L14.2036 7.06304L14.7038 6.56287L15.7041 7.56321L15.204 8.06337L8.96151 14.3058C8.06411 15.2032 6.84698 15.7074 5.57786 15.7074C4.30875 15.7074 3.09162 15.2032 2.19422 14.3058C1.29682 13.4084 0.792664 12.1913 0.792664 10.9222C0.792664 9.65305 1.29682 8.43592 2.19422 7.53852L8.43666 1.29609C9.07914 0.653606 9.95054 0.292664 10.8591 0.292664C11.7678 0.292664 12.6392 0.653606 13.2816 1.29609C13.9241 1.93857 14.2851 2.80997 14.2851 3.71857C14.2851 4.62718 13.9241 5.49858 13.2816 6.14106L13.2814 6.14133L7.0324 12.3835C7.03231 12.3836 7.03222 12.3837 7.03213 12.3838C6.64459 12.7712 6.11905 12.9888 5.57107 12.9888C5.02297 12.9888 4.49731 12.7711 4.10974 12.3835C3.72217 11.9959 3.50444 11.4703 3.50444 10.9222C3.50444 10.3741 3.72217 9.8484 4.10974 9.46084L4.11004 9.46054L9.877 3.70039L10.3775 3.20051L11.3772 4.20144L10.8767 4.70131L5.11008 10.4612C5.11005 10.4612 5.11003 10.4612 5.11 10.4613C4.98779 10.5835 4.91913 10.7493 4.91913 10.9222C4.91913 11.0951 4.98782 11.2609 5.11008 11.3832C5.23234 11.5054 5.39817 11.5741 5.57107 11.5741C5.74398 11.5741 5.9098 11.5054 6.03206 11.3832C6.03233 11.3829L12.2813 5.14072C12.2814 5.14063 12.2815 5.14054 12.2816 5.14045C12.6586 4.7633 12.8704 4.25185 12.8704 3.71857C12.8704 3.18516 12.6585 2.6736 12.2813 2.29643C11.9041 1.91925 11.3926 1.70735 10.8591 1.70735Z"
        fill="currentColor"
      />
    </svg>
  );
}

function EnhancePromptIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4", className)}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ color: "#e5e7eb" }} // Even brighter - almost white
    >
      <path
        d="M12.8281 1C12.8281 2.10747 11.7632 3.17235 10.6558 3.17235C11.7632 3.17235 12.8281 4.23724 12.8281 5.34471C12.8281 4.23724 13.893 3.17235 15.0005 3.17235C13.893 3.17235 12.8281 2.10747 12.8281 1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 12C13 12.5098 12.5098 13 12 13C12.5098 13 13 13.4902 13 14C13 13.4902 13.4902 13 14 13C13.4902 13 13 12.5098 13 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.10285 3.89648C5.10285 5.98837 3.0914 7.99982 0.999512 7.99982C3.0914 7.99982 5.10285 10.0113 5.10285 12.1032C5.10285 10.0113 7.1143 7.99982 9.20619 7.99982C7.1143 7.99982 5.10285 5.98837 5.10285 3.89648Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AgentToolsIcon() {
  return (
    <svg
      height="16"
      width="16"
      viewBox="0 0 16 16"
      className="h-4 w-4"
      style={{ color: "#e5e7eb" }} // Match other icons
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
  const [images, setImages] = React.useState<File[]>([]);
  const [files, setFiles] = React.useState<File[]>([]);
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);

  const {
    enhancingPrompt,
    promptEnhanced,
    originalPrompt,
    enhancePrompt,
    undoEnhancement,
    resetEnhancer,
  } = usePromptEnhancer();

  const handleUpload = (selectedFiles: File[]) => {
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }
    setFiles((prevFiles) => [
      ...prevFiles,
      ...selectedFiles.filter((f) => !isFileImage(f)),
    ]);
    setImages((prevImages) => [
      ...prevImages,
      ...selectedFiles.filter((f) => isFileImage(f)),
    ]);
  };

  const removeElementByIndex = (array: Array<File>, index: number) => {
    const newArray = [...array];
    newArray.splice(index, 1);
    return newArray;
  };

  const handleRemoveFile = (index: number) => {
    setFiles(removeElementByIndex(files, index));
  };

  const handleRemoveImage = (index: number) => {
    setImages(removeElementByIndex(images, index));
  };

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
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }

    onSubmit(message, images, files);
    setFiles([]);
    setImages([]);
    clearInput();
    resetEnhancer(); // Reset enhancement state after submission
  };

  const handleEnhancePrompt = () => {
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!value?.trim() || value.trim().length < 15) {
      return;
    }

    enhancePrompt(value, (enhancedValue) => {
      onChange?.(enhancedValue);
    });
  };

  const isPromptTooShort = (value?.trim().length || 0) < 15;

  const effectiveDisabled = isAuthLoading || isDisabled || enhancingPrompt;

  const getPlaceholder = () => placeholder || "Ask Kooder anything...";

  // Helper function to get tooltip text for enhancement button
  const getEnhancementTooltip = () => {
    if (!user) return "Sign in to enhance prompts";
    if (enhancingPrompt) return "Enhancing prompt...";
    if (isPromptTooShort && value?.trim())
      return "This prompt is too short to enhance";
    return "Enhance prompt with AI";
  };

  return (
    <>
      <div
        data-testid="interactive-chat-box"
        className="flex flex-col gap-[10px]"
      >
        {images.length > 0 && (
          <ImageCarousel
            size="small"
            images={images.map((image) => URL.createObjectURL(image))}
            onRemove={handleRemoveImage}
          />
        )}
        {files.length > 0 && (
          <FileList
            files={files.map((f) => f.name)}
            onRemove={handleRemoveFile}
          />
        )}

        <div
          className={cn(
            "relative w-full flex flex-col rounded-xl bg-background-subtle border border-border transition-shadow shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)]",
            effectiveDisabled && "opacity-50 cursor-not-allowed",
          )}
        >
          <ChatInput
            name="chat-input"
            disabled={effectiveDisabled}
            onChange={onChange}
            onSubmit={handleSubmit}
            value={value}
            onFilesPaste={handleUpload}
            className="pb-1.5"
            placeholder={getPlaceholder()}
          />
          <div className="flex items-center gap-1 p-3 pt-0">
            <div className="flex items-center gap-1">
              {mode === "submit" ? (
                <>
                  {/* Agent Tools button - leftmost position */}
                  <div title="Agent Tools">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:[&_svg]:text-white"
                      onClick={() => {
                        // TODO: Implement agent tools functionality
                        console.log("Agent tools clicked");
                      }}
                      onMouseEnter={(e) => {
                        const svg = e.currentTarget.querySelector("svg");
                        if (svg) svg.style.color = "#ffffff";
                      }}
                      onMouseLeave={(e) => {
                        const svg = e.currentTarget.querySelector("svg");
                        if (svg) svg.style.color = "#e5e7eb";
                      }}
                    >
                      <AgentToolsIcon />
                    </button>
                  </div>

                  {/* Attach/Upload button - moved to second position */}
                  <UploadImageInput
                    onUpload={handleUpload}
                    disabled={effectiveDisabled}
                    label={<AttachImageLabel />}
                    className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:[&_svg]:text-white"
                  />

                  {/* Enhancement button - moved to third position, only show when prompt hasn't been enhanced */}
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

                  {/* Undo button with v0 styling - only show when prompt has been enhanced */}
                  {promptEnhanced && originalPrompt && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&>svg]:pointer-events-none [&>svg]:size-4 [&_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[>kbd]:gap-2 has-[>svg]:px-2 has-[>kbd]:pr-[6px] rounded-lg group h-7 w-7 md:w-auto"
                        onClick={() => undoEnhancement(onChange || (() => {}))}
                        title="Undo enhancement"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M4.46967 9.09099L5 9.62132L6.06066 8.56066L5.53033 8.03033L3.56063 6.06063H10.125C11.989 6.06063 13.5 7.57167 13.5 9.43563C13.5 11.2996 11.989 12.8106 10.125 12.8106H4.5H3.75V14.3106H4.5H10.125C12.8174 14.3106 15 12.128 15 9.43563C15 6.74324 12.8174 4.56063 10.125 4.56063H3.56069L5.53033 2.59099L6.06066 2.06066L5 1L4.46967 1.53033L1.21967 4.78033C0.926777 5.07322 0.926777 5.5481 1.21967 5.84099L4.46967 9.09099Z"
                            fill="currentColor"
                          />
                        </svg>
                        <span className="sr-only md:not-sr-only">Undo</span>
                      </button>
                    </div>
                  )}

                  {/* Submit button - stays in rightmost position */}
                  <SubmitButton
                    isDisabled={
                      effectiveDisabled ||
                      (!value?.trim() && images.length === 0)
                    }
                    hasText={!!value?.trim()}
                    onClick={() => handleSubmit(value || "")}
                  />
                </>
              ) : (
                <StopButton isDisabled={effectiveDisabled} onClick={onStop} />
              )}
            </div>
            <div className="flex-grow" />
          </div>
        </div>
      </div>

      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
