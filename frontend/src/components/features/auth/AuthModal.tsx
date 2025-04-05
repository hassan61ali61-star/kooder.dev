/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/shared/modals/AuthPromptModal.tsx
 * Action: UPDATE
 * Lines: 38, 40
 * Changes: [Removed onClick from ModalBackdrop and ModalBody]
 */
import React from "react";
import { useNavigate } from "react-router";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop"; // Adjust path
import { ModalBody } from "#/components/shared/modals/modal-body"; // Adjust path
import { BrandButton } from "#/components/features/settings/brand-button"; // Adjust path
import KooderLogo from '#/assets/branding/kooder.svg?react'; // Adjust path
import GitHubLogo from "#/assets/branding/github-logo.svg?react"; // Adjust path
// Removed GitLabButton import if only using Login/Waitlist buttons
// import { GitLabButton } from "#/components/features/login/GitLabButton";


interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthPromptModal({ isOpen, onClose }: AuthPromptModalProps) {
  const navigate = useNavigate();

  if (!isOpen) {
    return null;
  }

  const handleLoginClick = () => {
    navigate('/login');
    onClose();
  };

  const handleWaitlistClick = () => {
    navigate('/waitlist');
    onClose();
  };

  return (
    // FIX: Removed onClick={onClose} from ModalBackdrop
    <ModalBackdrop>
      {/* FIX: Removed onClick={(e) => e.stopPropagation()} from ModalBody */}
      <ModalBody className="border border-tertiary max-w-md w-full relative"> {/* Added relative positioning for close button */}
         <button
          onClick={onClose} // Close button handles closing
          className="absolute top-2 right-2 text-gray-400 hover:text-white p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-900 focus:ring-blue-500" // Adjusted focus ring offset
          aria-label="Close modal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="text-center mb-6 pt-4"> {/* Added padding top */}
           <KooderLogo width={50} height={34} className="mx-auto mb-4" />
           <h3 className="text-xl font-semibold text-white mb-2">Access Required</h3>
           <p className="text-sm text-neutral-400">
             Please sign in or join the waitlist to continue interacting.
           </p>
        </div>

        <div className="space-y-4">
          <BrandButton
            type="button"
            variant="primary"
            onClick={handleLoginClick}
            className="w-full"
            startContent={<GitHubLogo width={20} height={20} />}
            testId="modal-login-button"
          >
            Login / Sign Up
          </BrandButton>

          <BrandButton
            type="button"
            variant="secondary"
            onClick={handleWaitlistClick}
            className="w-full"
             testId="modal-waitlist-button"
          >
            Join Waitlist
          </BrandButton>
        </div>
      </ModalBody>
    </ModalBackdrop>
  );
}