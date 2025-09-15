import React from "react";
import { useNavigation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "#/store";
import { addFile, removeFile } from "#/state/initial-query-slice";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { ChatInput } from "#/components/features/chat/chat-input";
import { AttachImageLabel } from "../features/images/attach-image-label";
import { ImageCarousel } from "../features/images/image-carousel";
import { UploadImageInput } from "../features/images/upload-image-input";
import { useCreateConversation } from "#/hooks/mutation/use-create-conversation";
import { LoadingSpinner } from "./loading-spinner";
import { SubmitButton } from "./buttons/submit-button";
import { EnhancePromptIcon } from "#/icons/EnhancePromptIcon";
import { useAuth } from "#/context/auth-context";
import { BrandButton } from "#/components/features/settings/brand-button";
import { usePromptEnhancer } from "#/hooks/usePromptEnhancer";
import { isFileImage } from "#/utils/is-file-image";
import { FileList } from "../features/files/file-list";

// Agent Tools Icon component - matching the one from interactive-chat-box.tsx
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

interface TaskFormProps {
  ref: React.RefObject<HTMLFormElement | null>;
  text: string;
  onTextChange: (text: string) => void;
}

export function TaskForm({ ref, text, onTextChange }: TaskFormProps) {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { files } = useSelector((state: RootState) => state.initialQuery);
  const { mutate: createConversation, isPending } = useCreateConversation();

  const {
    enhancingPrompt,
    promptEnhanced,
    originalPrompt,
    enhancePrompt,
    undoEnhancement,
    resetEnhancer,
  } = usePromptEnhancer();

  const isAuthenticated = !!user;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (text.trim() || files.length > 0) {
      createConversation({ q: text });
      resetEnhancer(); // Reset enhancement state after submission
    }
  };

  // Updated to handle all types of files, not just images
  const handleFilesUpload = async (uploadedFiles: File[]) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    // Process files based on their type
    for (const file of uploadedFiles) {
      if (isFileImage(file)) {
        // Convert images to base64 and add to state
        const base64 = await convertImageToBase64(file);
        dispatch(addFile(base64));
      } else {
        // For non-image files, you might want to handle them differently
        // This depends on your backend implementation
        // For now, we'll skip non-image files in this form
        console.warn(`File ${file.name} is not an image and will be skipped in task form`);
      }
    }
  };

  const handleEnhancePrompt = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!text.trim() || text.trim().length < 15) {
      return;
    }

    enhancePrompt(text, onTextChange);
  };

  const isPromptTooShort = text.trim().length < 15;

  const iconButtonClass =
    "inline-flex items-center justify-center rounded-md h-7 w-7 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed";

  // Helper function to get tooltip text for enhancement button
  const getEnhancementTooltip = () => {
    if (!isAuthenticated) return "Sign in to enhance prompts";
    if (enhancingPrompt) return "Enhancing prompt...";
    if (isPromptTooShort && text.trim())
      return "This prompt is too short to enhance";
    return "Enhance prompt with AI";
  };

  // Helper function to get placeholder text
  const getPlaceholder = () =>
    isAuthenticated
      ? "Tell Kooder what to create"
      : "Sign in to start building";

  return (
    <div className="mx-auto w-full max-w-[49rem]">
      <form
        ref={ref}
        onSubmit={handleSubmit}
        className="relative w-full flex flex-col rounded-xl bg-background-subtle border border-border transition-shadow shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)]"
      >
        {isPending ? (
          <div className="flex justify-center items-center h-[108px]">
            <LoadingSpinner size="small" />
          </div>
        ) : (
          <>
            <ChatInput
              name="q"
              onSubmit={() => {
                if (typeof ref !== "function") ref?.current?.requestSubmit();
              }}
              onChange={onTextChange}
              onFilesPaste={handleFilesUpload}
              value={text}
              maxRows={15}
              className="pb-1.5"
              disabled={navigation.state === "submitting" || enhancingPrompt}
              isAuthenticated={isAuthenticated}
              placeholder={getPlaceholder()}
            />
            {files.length > 0 && (
              <div className="px-3 pb-2">
                <ImageCarousel
                  size="small"
                  images={files}
                  onRemove={(index) => dispatch(removeFile(index))}
                />
              </div>
            )}
            <div className="flex items-center gap-1 p-3">
              {/* Left side: ONLY Attach and Agent Tools icons */}
              <div className="flex items-center gap-1">
                {/* Attach/Upload button - FIRST on left */}
                <UploadImageInput
                  onUpload={handleFilesUpload}
                  label={<AttachImageLabel />}
                  className={iconButtonClass}
                  disabled={isPending || !isAuthenticated || enhancingPrompt}
                />

                {/* Agent Tools button - SECOND on left */}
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
                  >
                    <AgentToolsIcon />
                  </button>
                </div>
              </div>

              {/* Spacer to push right side icons to the right */}
              <div className="flex-grow" />

              {/* Right side: Enhancement and Submit icons */}
              <div className="flex items-center gap-1">
                {/* Enhancement button - only show when prompt hasn't been enhanced */}
                {!promptEnhanced && (
                  <div title={getEnhancementTooltip()}>
                    <button
                      type="button"
                      className={iconButtonClass}
                      onClick={handleEnhancePrompt}
                      disabled={
                        !text.trim() ||
                        isPromptTooShort ||
                        enhancingPrompt ||
                        !isAuthenticated
                      }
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
                      onClick={() => undoEnhancement(onTextChange)}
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

                {isAuthenticated ? (
                  <SubmitButton
                    isDisabled={
                      (!text && files.length === 0) ||
                      isPending ||
                      enhancingPrompt
                    }
                    hasText={!!text.trim()}
                    onClick={() => {
                      if (typeof ref !== "function")
                        ref?.current?.requestSubmit();
                    }}
                  />
                ) : (
                  <BrandButton
                    type="button"
                    variant="primary"
                    className="h-7 px-3 text-sm"
                    onClick={() => navigate("/login")}
                  >
                    Sign in to build
                  </BrandButton>
                )}
              </div>
            </div>
            {!isAuthenticated && (text.trim() || files.length > 0) && (
              <div className="px-3 pb-3">
                <div className="text-center bg-muted/50 rounded-md p-2">
                  <p className="text-xs text-muted-foreground">
                    Please sign in to start building your project
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </form>
    </div>
  );
}