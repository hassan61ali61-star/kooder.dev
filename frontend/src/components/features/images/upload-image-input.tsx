/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/images/upload-image-input.tsx
 * Action: UPDATE
 * Changes: [Added optional 'disabled' prop, applied disabled state to label and input]
 */
import Clip from "#/icons/clip.svg?react";
import { cn } from "#/utils/utils"; // Import cn utility

interface UploadImageInputProps {
  onUpload: (files: File[]) => void;
  label?: React.ReactNode;
  disabled?: boolean; // Add the disabled prop
  className?: string; // Add the className prop
}

export function UploadImageInput({
  onUpload,
  label,
  disabled,
  className,
}: UploadImageInputProps) {
  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Prevent upload if disabled
    if (disabled) {
      event.preventDefault();
      return;
    }
    if (event.target.files) onUpload(Array.from(event.target.files));

    // Reset the input value to allow uploading the same file again
    event.target.value = "";
  };

  const defaultLabel = (
    <Clip data-testid="default-label" width={24} height={24} />
  );

  return (
    // Apply disabled styles to the label
    <label
      className={cn(
        disabled
          ? "cursor-not-allowed opacity-50" // Styles for disabled state
          : "cursor-pointer hover:opacity-80", // Styles for enabled state
        "transition-opacity",
        className, // Apply the passed className
      )}
      // Prevent click event if disabled (though input[disabled] should handle it)
      onClick={disabled ? (e) => e.preventDefault() : undefined}
    >
      {label || defaultLabel}
      <input
        data-testid="upload-image-input"
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleUpload}
        disabled={disabled} // Add disabled attribute to the input
      />
    </label>
  );
}