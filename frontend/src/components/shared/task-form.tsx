import React from "react";
import { useNavigation } from "react-router";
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

interface TaskFormProps {
  ref: React.RefObject<HTMLFormElement | null>;
  text: string;
  onTextChange: (text: string) => void;
}

export function TaskForm({ ref, text, onTextChange }: TaskFormProps) {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const { files } = useSelector((state: RootState) => state.initialQuery);
  const { mutate: createConversation, isPending } = useCreateConversation();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (text.trim() || files.length > 0) {
      createConversation({ q: text });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[49rem]">
      <form
        ref={ref}
        onSubmit={handleSubmit}
        className="relative w-full flex flex-col rounded-xl bg-background-subtle border border-border focus-within:ring-1 focus-within:ring-ring transition-shadow shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)]"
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
              onImagePaste={async (imageFiles) => {
                const promises = imageFiles.map(convertImageToBase64);
                const base64Images = await Promise.all(promises);
                base64Images.forEach((base64) => {
                  dispatch(addFile(base64));
                });
              }}
              value={text}
              maxRows={15}
              className="pb-1.5"
              disabled={navigation.state === "submitting"}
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
              <UploadImageInput
                onUpload={async (uploadedFiles) => {
                  const promises = uploadedFiles.map(convertImageToBase64);
                  const base64Images = await Promise.all(promises);
                  base64Images.forEach((base64) => {
                    dispatch(addFile(base64));
                  });
                }}
                label={<AttachImageLabel />}
                disabled={isPending}
              />
              <div className="ml-auto">
                <SubmitButton
                  isDisabled={(!text && files.length === 0) || isPending}
                  onClick={() => {
                    if (typeof ref !== "function") ref?.current?.requestSubmit();
                  }}
                />
              </div>
            </div>
          </>
        )}
      </form>
    </div>
  );
}