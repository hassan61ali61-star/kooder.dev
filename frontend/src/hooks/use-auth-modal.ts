// frontend/src/hooks/use-auth-modal.ts

import { useState, useCallback } from 'react';
import { useAuth } from '#/context/auth-context';

export function useAuthModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const openModal = useCallback(() => {
    if (!user) {
      setIsOpen(true);
      return true; // Modal was opened
    }
    return false; // No need to open modal, user is authenticated
  }, [user]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return {
    isOpen,
    openModal,
    closeModal,
    isAuthenticated: !!user
  };
}