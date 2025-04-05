// frontend/src/components/shared/modals/modal-types.ts

import { ReactNode } from 'react';

export interface ModalBackdropProps {
  children: ReactNode;
  // No onClick here - this is why we had a TypeScript error
}

export interface ModalBodyProps {
  children: ReactNode;
  className?: string;
  // No onClick here - this is why we had a TypeScript error
}