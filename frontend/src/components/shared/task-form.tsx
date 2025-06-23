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

  const isAuthenticated = !!user;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    
    if (text.trim() || files.length > 0) {
      createConversation({ q: text });
    }
  };

  const handleImageUpload = async (imageFiles: File[]) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    
    const promises = imageFiles.map(convertImageToBase64);
    const base64Images = await Promise.all(promises);
    base64Images.forEach((base64) => {
      dispatch(addFile(base64));
    });
  };

  const iconButtonClass = "inline-flex items-center justify-center rounded-md h-7 w-7 text-muted-foreground transition-colors hover:text-foreground";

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
              onImagePaste={handleImageUpload}
              value={text}
              maxRows={15}
              className="pb-1.5"
              disabled={navigation.state === "submitting"}
              isAuthenticated={isAuthenticated}
              placeholder={isAuthenticated ? "Tell Kooder what to create" : "Sign in to start building"}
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
              <div className="flex items-end gap-1">
                 {/* This is where v0 has its left side buttons. We leave it empty. */}
              </div>
              <div className="ml-auto flex items-center gap-1">
                  <button type="button" className={iconButtonClass}>
                      <EnhancePromptIcon className="h-4 w-4" />
                  </button>
                  <UploadImageInput
                    onUpload={handleImageUpload}
                    label={<AttachImageLabel />}
                    className={iconButtonClass}
                    disabled={isPending || !isAuthenticated}
                  />
                  {isAuthenticated ? (
                    <SubmitButton
                      isDisabled={(!text && files.length === 0) || isPending}
                      hasText={!!text.trim()}
                      onClick={() => {
                        if (typeof ref !== "function") ref?.current?.requestSubmit();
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