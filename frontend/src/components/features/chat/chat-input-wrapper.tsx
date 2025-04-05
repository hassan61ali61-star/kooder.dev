/* FILE STATUS: COMPLETE
 * Path: frontend/src/components/features/chat/chat-input-wrapper.tsx
 * Action: UPDATE
 * Changes: [Updated to use ModalContext instead of local state][Removed direct AuthModal usage]
 */

// frontend/src/components/features/chat/chat-input-wrapper.tsx
import React from "react";
import { useAuth } from "#/context/auth-context";
import { ChatInput } from "./chat-input";
import { useConfig } from "#/hooks/query/use-config";
import { useModal } from "#/context/ModalContext";

interface ChatInputWrapperProps {
  name: string;
  onSubmit: () => void;
  onChange: (message: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onImagePaste?: (files: File[]) => void;
  value: string;
  maxRows?: number;
  showButton?: boolean;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
}

export function ChatInputWrapper(props: ChatInputWrapperProps) {
  const { user } = useAuth();
  const { data: config } = useConfig();
  const { openAuthModal } = useModal();
  
  // Authentication check
  const isAuthenticated = !!user;
  
  // Only show auth modal in SaaS mode
  const isSaasMode = config?.APP_MODE === "saas";

  const handleSubmit = () => {
    if (isAuthenticated) {
      props.onSubmit();
    } else if (isSaasMode) {
      // Show auth modal for unauthenticated users in SaaS mode
      openAuthModal();
    } else {
      // In OSS mode, allow submission regardless of auth state
      props.onSubmit();
    }
  };

  return (
    <ChatInput
      {...props}
      onSubmit={handleSubmit}
    />
  );
}