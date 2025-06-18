/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/chat/interactive-chat-box.tsx
 * Action: UPDATE
 * Changes: [Added AuthPromptModal trigger for unauthenticated users]
 */
import React from "react";
import { ChatInput } from "./chat-input";
import { cn } from "#/utils/utils";
import { ImageCarousel } from "../images/image-carousel";
import { UploadImageInput } from "../images/upload-image-input";
import { useAuth } from "#/context/auth-context"; // Import useAuth
import { AuthPromptModal } from "#/components/features/auth/AuthPromptModal"; // Import the new modal
import { SubmitButton } from "#/components/shared/buttons/submit-button";
import { StopButton } from "#/components/shared/buttons/stop-button";

interface InteractiveChatBoxProps {
  isDisabled?: boolean;
  mode?: "stop" | "submit";
  onSubmit: (message: string, images: File[]) => void;
  onStop: () => void;
  value?: string;
  onChange?: (message: string) => void;
}

export function InteractiveChatBox({
  isDisabled,
  mode = "submit",
  onSubmit,
  onStop,
  value,
  onChange,
}: InteractiveChatBoxProps) {
  const [images, setImages] = React.useState<File[]>([]);
  const { user, isLoading: isAuthLoading } = useAuth(); // Get user and loading state
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false); // State for modal

  const handleUpload = (files: File[]) => {
    // Check auth before allowing upload
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }
    setImages((prevImages) => [...prevImages, ...files]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prevImages) => {
      const newImages = [...prevImages];
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const handleSubmit = (message: string) => {
    // Check auth before submitting
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }
    // Proceed with submission if authenticated
    onSubmit(message, images);
    setImages([]);
    if (message) {
      onChange?.("");
    }
  };

  // Handle stop separately, usually allowed even if not authenticated
  const handleStop = () => {
    onStop();
  };

  // Determine if the input/buttons should be disabled
  // Disable if auth is loading OR if explicitly disabled
  const effectiveDisabled = isAuthLoading || isDisabled;
  // The submit button itself inside ChatInput handles the auth check via handleSubmit wrapper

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

        <div
          className={cn(
            "flex items-end gap-1",
            "bg-background-subtle border border-border rounded-lg px-2",
            "transition-colors duration-200",
            "focus-within:border-ring",
            effectiveDisabled && "opacity-50 cursor-not-allowed", // Visual indication when disabled
          )}
        >
          {/* Pass disabled state to UploadImageInput */}
          <div className="py-[10px]">
            <UploadImageInput
              onUpload={handleUpload}
              disabled={effectiveDisabled}
            />
          </div>
          <ChatInput
            disabled={effectiveDisabled} // Pass effective disabled state
            onChange={onChange}
            onSubmit={handleSubmit} // Uses wrapped handleSubmit which checks auth
            value={value}
            onImagePaste={handleUpload} // Checks auth via handleUpload
            className="py-[10px]"
          />
          <div className="py-[10px]">
            {mode === "submit" ? (
              <SubmitButton isDisabled={effectiveDisabled} onClick={() => handleSubmit(value || "")} />
            ) : (
              <StopButton isDisabled={effectiveDisabled} onClick={handleStop} />
            )}
          </div>
        </div>
      </div>

      {/* Render the modal */}
      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}