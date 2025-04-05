/* FILE STATUS: COMPLETE
 * Path: frontend/src/components/features/chat/interactive-chat-box.tsx
 * Action: REPLACE
 */

import React from "react";
import { useAuth } from "#/context/auth-context"; // Import useAuth
import { AuthPromptModal } from "#/components/features/auth/AuthModal"; // Corrected modal path
import { ChatInput } from "./chat-input";
import { cn } from "#/utils/utils";
import { ImageCarousel } from "../images/image-carousel";
import { UploadImageInput } from "../images/upload-image-input";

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
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);

  const handleUpload = (files: File[]) => {
    setImages((prevImages) => [...prevImages, ...files]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prevImages) => {
      const newImages = [...prevImages];
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const guardedHandleSubmit = (message: string) => {
    if (isAuthLoading) return;
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      onSubmit(message, images);
      setImages([]);
      if (message) {
        onChange?.("");
      }
    }
  };

  const guardedHandleStop = () => {
    if (isAuthLoading) return;
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      onStop();
    }
  };

  const trulyDisabled = isDisabled || isAuthLoading;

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
            "bg-tertiary border border-neutral-600 rounded-lg px-2",
            "transition-colors duration-200",
            "hover:border-neutral-500 focus-within:border-neutral-500",
            trulyDisabled && "opacity-50 cursor-not-allowed pointer-events-none"
          )}
        >
          <UploadImageInput onUpload={handleUpload} />
          <ChatInput
            disabled={trulyDisabled}
            button={mode}
            onChange={onChange}
            onSubmit={guardedHandleSubmit}
            onStop={guardedHandleStop}
            value={value}
            onImagePaste={handleUpload}
            className="py-[10px]"
            buttonClassName="py-[10px]"
          />
        </div>
      </div>

      {/* Render the auth modal if user is not signed in */}
      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
