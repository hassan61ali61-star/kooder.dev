/* eslint-disable prettier/prettier */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/components/features/analytics/analytics-consent-form-modal.tsx
 * Action: REPLACE
 * Changes: [Corrected key casing to USER_CONSENTS_TO_ANALYTICS]
 */
import React from 'react'; // Import React
import {
  BaseModalTitle,
  BaseModalDescription,
} from "#/components/shared/modals/confirmation-modals/base-modal";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { ModalBody } from "#/components/shared/modals/modal-body";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { BrandButton } from "../settings/brand-button";

interface AnalyticsConsentFormModalProps {
  onClose: () => void;
}

export function AnalyticsConsentFormModal({
  onClose,
}: AnalyticsConsentFormModalProps) {
  // saveUserSettings expects Partial<PostSettings> (uppercase keys)
  const { mutate: saveUserSettings, isPending } = useSaveSettings();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => { // Removed async as saveUserSettings handles async
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const analyticsConsent = formData.get("analytics") === "on";

    // FIX: Use uppercase key matching PostSettings type
    saveUserSettings(
      { USER_CONSENTS_TO_ANALYTICS: analyticsConsent }, // Changed key case
      {
        onSuccess: () => {
          handleCaptureConsent(analyticsConsent);
          onClose();
        },
        onError: (error) => {
          // Optionally add error handling for the modal
          console.error("Failed to save analytics consent:", error);
          // Display error toast?
        },
      }
    );
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <form
        data-testid="user-capture-consent-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-2"
        // Prevent backdrop close when clicking inside form
        onClick={(e) => e.stopPropagation()}
      >
        <ModalBody className="border border-tertiary max-w-md">
          <BaseModalTitle title="Your Privacy Preferences" />
          <BaseModalDescription>
            We use tools to understand how our application is used to improve
            your experience. You can enable or disable analytics. Your
            preferences will be stored and can be updated anytime.
          </BaseModalDescription>

          <label className="flex gap-2 items-center self-start cursor-pointer text-white my-4">
            <input name="analytics" type="checkbox" defaultChecked className="form-checkbox h-4 w-4 text-blue-600 border-neutral-500 rounded focus:ring-blue-500"/>
            Send anonymous usage data
          </label>

          <BrandButton
            testId="confirm-preferences"
            type="submit"
            variant="primary"
            className="w-full"
            isDisabled={isPending} // Disable button while saving
          >
            {isPending ? "Saving..." : "Confirm Preferences"}
          </BrandButton>
        </ModalBody>
      </form>
    </ModalBackdrop>
  );
}