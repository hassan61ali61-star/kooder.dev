// frontend/src/hooks/use-waitlist-modal.ts

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '#/context/auth-context';
import { useConfig } from '#/hooks/query/use-config';

export function useWaitlistModal() {
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const { user } = useAuth();
  const { data: config } = useConfig();
  
  const isSaas = config?.APP_MODE === 'saas';
  const isAuthenticated = !!user;

  // Function to handle chat element interactions
  const handleChatInteraction = useCallback(() => {
    if (isSaas && !isAuthenticated) {
      setIsWaitlistModalOpen(true);
    }
  }, [isSaas, isAuthenticated]);

  // Close the modal
  const closeWaitlistModal = useCallback(() => {
    setIsWaitlistModalOpen(false);
  }, []);

  // Set up event listeners for chat interaction elements
  useEffect(() => {
    if (isSaas && !isAuthenticated) {
      // Add event listeners to all chat-related elements
      const chatElements = document.querySelectorAll(
        '.chat-input, .chat-message, .chat-toolbar, .message-form, [data-testid="chat-input"], .send-button'
      );
      
      const handleInteraction = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        handleChatInteraction();
      };
      
      chatElements.forEach((element) => {
        element.addEventListener('click', handleInteraction);
        element.addEventListener('focus', handleInteraction);
      });
      
      return () => {
        chatElements.forEach((element) => {
          element.removeEventListener('click', handleInteraction);
          element.removeEventListener('focus', handleInteraction);
        });
      };
    }
  }, [isSaas, isAuthenticated, handleChatInteraction]);

  return {
    isWaitlistModalOpen,
    openWaitlistModal: handleChatInteraction,
    closeWaitlistModal
  };
}