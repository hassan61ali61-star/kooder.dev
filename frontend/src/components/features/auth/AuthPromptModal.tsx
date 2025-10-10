/* eslint-disable react/button-has-type */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/auth/AuthPromptModal.tsx
 * Action: UPDATE
 * Changes: [Corrected props passed to ModalBackdrop and ModalBody]
 */
import React from "react";
import { useNavigate } from "react-router-dom";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop"; // Assuming path
import { ModalBody } from "#/components/shared/modals/modal-body"; // Assuming path
import { BrandButton } from "#/components/features/settings/brand-button"; // Assuming path
import KooderLogo from "#/assets/branding/kooder.svg?react"; // Adjust path

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthPromptModal({ isOpen, onClose }: AuthPromptModalProps) {
  const navigate = useNavigate();

  const handleLogin = () => {
    onClose(); // Close modal before navigating
    navigate("/login");
  };

  // WAITLIST DISABLED: handleJoinWaitlist function commented out
  // const handleJoinWaitlist = () => {
  //   onClose(); // Close modal before navigating
  //   navigate("/waitlist");
  // };

  if (!isOpen) {
    return null;
  }

  return (
    // Pass onClose to ModalBackdrop's onClose prop
    <ModalBackdrop onClose={onClose}>
      {/* Remove onClick from ModalBody */}
      <ModalBody className="border border-tertiary max-w-md">
        <div className="flex justify-center mb-4">
          <KooderLogo width={68} height={46} />
        </div>
        <h2 className="text-xl font-semibold text-center text-white mb-2">
          Authentication Required
        </h2>
        <p className="text-sm text-center text-gray-400 mb-6">
          {/* WAITLIST DISABLED: Updated message */}
          Please sign in to continue interacting with Kooder.
        </p>

        <div className="flex flex-col gap-4">
          <BrandButton
            type="button"
            variant="primary"
            onClick={handleLogin}
            className="w-full"
          >
            Login / Sign Up
          </BrandButton>

          {/* WAITLIST DISABLED: Join Waitlist button commented out */}
          {/* <BrandButton
            type="button"
            variant="secondary"
            onClick={handleJoinWaitlist}
            className="w-full"
          >
            Join Waitlist
          </BrandButton> */}
        </div>

        <button
          onClick={onClose}
          className="mt-6 text-sm text-center w-full text-gray-500 hover:text-gray-300 transition-colors"
        >
          Cancel
        </button>
      </ModalBody>
    </ModalBackdrop>
  );
}
