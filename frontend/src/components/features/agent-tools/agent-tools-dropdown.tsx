// frontend/src/components/features/agent-tools/agent-tools-dropdown.tsx

import React, { useState, useRef, useEffect } from "react";
import { cn } from "#/utils/utils";
import { useSettings } from "#/hooks/query/use-settings";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { PostSettings } from "#/types/settings";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import {
  displaySuccessToast,
  displayErrorToast,
} from "#/utils/custom-toast-handlers";

interface AgentToolsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  className?: string;
  readOnly?: boolean; // New prop for conversation view
}

export function AgentToolsDropdown({
  isOpen,
  onClose,
  anchorRef,
  className,
  readOnly = false,
}: AgentToolsDropdownProps) {
  const [view, setView] = useState<"main" | "other">("main");
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Get settings from database
  const { data: settings, isLoading: isLoadingSettings } = useSettings();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  
  // Local state for toggles (initialized from database settings)
  const [appTesting, setAppTesting] = useState(false);
  const [highPowerModel, setHighPowerModel] = useState(false);
  const [maxAutonomy, setMaxAutonomy] = useState(false);
  // const [webSearch, setWebSearch] = useState(true); // Commented out Web Search
  const [designer, setDesigner] = useState(true); // Added Designer
  const [reviewer, setReviewer] = useState(false);
  const [imageGeneration, setImageGeneration] = useState(false);

  // Initialize local state from database settings when they load
  useEffect(() => {
    if (settings) {
      setAppTesting(settings.APP_TESTING_ENABLED ?? false);
      setHighPowerModel(settings.HIGH_POWER_MODEL_ENABLED ?? false);
      setMaxAutonomy(settings.MAX_AUTONOMY_ENABLED ?? false);
      // setWebSearch(settings.WEB_SEARCH_ENABLED ?? true); // Commented out
      setDesigner(settings.DESIGNER_ENABLED ?? true); // Added Designer initialization
      setReviewer(settings.REVIEWER_ENABLED ?? false);
      setImageGeneration(settings.IMAGE_GENERATION_ENABLED ?? false);
    }
  }, [settings]);

  // Reset view when dropdown closes
  useEffect(() => {
    if (!isOpen) {
      setView("main");
    }
  }, [isOpen]);

  // Handle click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose, anchorRef]);

  // Calculate position based on anchor element
  const [dropdownPosition, setDropdownPosition] = useState({ bottom: 0, left: 0 });
  
  useEffect(() => {
    if (isOpen && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      const dropdownWidth = 320; // w-80 = 20rem = 320px
      
      let left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
      
      if (left + dropdownWidth > window.innerWidth) {
        left = window.innerWidth - dropdownWidth - 10;
      }
      
      if (left < 10) {
        left = 10;
      }
      
      setDropdownPosition({
        bottom: window.innerHeight - rect.top + 8,
        left: left,
      });
    }
  }, [isOpen, anchorRef]);

  // Handle toggle change with database save
  const handleToggleChange = (
    settingKey: keyof PostSettings,
    newValue: boolean,
    setterFunction: (value: boolean) => void
  ) => {
    // Update local state immediately for responsiveness
    setterFunction(newValue);
    
    // Save to database
    const settingsUpdate: PostSettings = {
      [settingKey]: newValue,
    };
    
    saveSettings(settingsUpdate, {
      onSuccess: () => {
        displaySuccessToast("Setting updated");
      },
      onError: (error) => {
        // Revert the local state on error
        setterFunction(!newValue);
        displayErrorToast("Failed to update setting");
        console.error("Failed to save agent tool setting:", error);
      },
    });
  };

  if (!isOpen) return null;

  if (isLoadingSettings) {
    return (
      <div className="fixed z-50 w-80 rounded-xl bg-popover border border-border shadow-2xl p-6"
           style={{
             bottom: `${dropdownPosition.bottom}px`,
             left: `${dropdownPosition.left}px`,
           }}>
        <div className="flex justify-center items-center">
          <LoadingSpinner size="small" />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" aria-hidden="true" />
      
      {/* Dropdown */}
      <div
        ref={dropdownRef}
        className={cn(
          "fixed z-50 w-80 rounded-xl bg-popover border border-border shadow-2xl",
          "animate-in fade-in-0 zoom-in-95",
          className
        )}
        style={{
          bottom: `${dropdownPosition.bottom}px`,
          left: `${dropdownPosition.left}px`,
        }}
      >
        <div className="p-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-popover-foreground">Agent Tools</span>
            {!readOnly ? (
              <span className="text-xs text-muted-foreground">
                These options may result in higher costs.
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <LockIcon />
              </span>
            )}
          </div>

          {/* Main View */}
          {view === "main" && (
            <div className="space-y-3">
              {/* App Testing Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <CursorIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">App testing</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-400 rounded">
                      New
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Runs autonomous tests to verify app functionality. Keep enabled for optimal results.
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={appTesting} 
                  onChange={(value) => handleToggleChange('APP_TESTING_ENABLED', value, setAppTesting)}
                  disabled={isSavingSettings || readOnly}
                />
              </div>

              {/* Web Search Option - COMMENTED OUT */}
              {/* <div className="flex items-start gap-3">
                <div className="mt-1">
                  <GlobeIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Web search</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Searches across the internet
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={webSearch} 
                  onChange={(value) => handleToggleChange('WEB_SEARCH_ENABLED', value, setWebSearch)}
                  disabled={isSavingSettings}
                />
              </div> */}

              {/* Designer Option - NEW */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <DesignerIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Designer</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-400 rounded">
                      New
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Generates better UI/UX designs with enhanced visual aesthetics
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={designer} 
                  onChange={(value) => handleToggleChange('DESIGNER_ENABLED', value, setDesigner)}
                  disabled={isSavingSettings || readOnly}
                />
              </div>

              {/* Reviewer Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <ReviewerIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Reviewer</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-400 rounded">
                      New
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Reviews tasks and solutions to help improve results and code quality
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={reviewer} 
                  onChange={(value) => handleToggleChange('REVIEWER_ENABLED', value, setReviewer)}
                  disabled={isSavingSettings || readOnly}
                />
              </div>

              {/* Other Options Button */}
              <button
                onClick={() => setView("other")}
                className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
              >
                <span className="text-sm font-medium text-popover-foreground">Other</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Advanced features
                  </span>
                  <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            </div>
          )}

          {/* Other View */}
          {view === "other" && (
            <div className="space-y-3">
              {/* High Power Model Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <ChipIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">High power model</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-gray-500/20 text-gray-400 rounded">
                      Coming soon
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enhanced accuracy model for complex tasks
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={highPowerModel} 
                  disabled={true} // Disabled for now
                  onChange={() => {}} 
                />
              </div>

              {/* Max Autonomy Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <TargetIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Max autonomy</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-gray-500/20 text-gray-400 rounded">
                      Coming soon
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Experimental long-running autonomy. Stay tuned for this powerful feature.
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={maxAutonomy} 
                  disabled={true} // Disabled for now
                  onChange={() => {}} 
                />
              </div>

              {/* Image Generation Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <ImageIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Image generation</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-gray-500/20 text-gray-400 rounded">
                      Coming soon
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    AI-powered image creation will be available soon
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={imageGeneration} 
                  disabled={true} // Disabled for now
                  onChange={() => {}} 
                />
              </div>

              {/* Back Button */}
              <button
                onClick={() => setView("main")}
                className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground hover:text-popover-foreground transition-colors"
              >
                <ChevronLeftIcon className="h-4 w-4" />
                Back
              </button>
            </div>
          )}
          
          {/* Saving indicator */}
          {isSavingSettings && (
            <div className="mt-2 text-center">
              <span className="text-xs text-muted-foreground">Saving...</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Toggle Switch Component
interface ToggleSwitchProps {
  enabled: boolean;
  disabled?: boolean;
  onChange: (enabled: boolean) => void;
}

function ToggleSwitch({ enabled, disabled, onChange }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => !disabled && onChange(!enabled)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-popover",
        enabled ? "bg-blue-600" : "bg-input",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm",
          enabled ? "translate-x-6" : "translate-x-1",
          disabled && "opacity-70"
        )}
      />
    </button>
  );
}

// Icon Components
function CursorIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M5.703 4.798a.619.619 0 0 0-.838.703l2.936 13.69c.123.575.903.67 1.16.142l3.027-6.194 6.625-1.905c.565-.162.607-.947.062-1.168L5.703 4.798ZM3.398 5.815c-.356-1.663 1.293-3.047 2.87-2.407L19.24 8.676c1.864.758 1.722 3.444-.212 4l-5.985 1.72-2.733 5.596c-.884 1.808-3.554 1.482-3.976-.486L3.398 5.816Z" />
    </svg>
  );
}

function ChipIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M9 .25a.75.75 0 0 1 .75.75v2.25h4.5V1a.75.75 0 0 1 1.5 0v2.25H18A2.75 2.75 0 0 1 20.75 6v2.25H23a.75.75 0 0 1 0 1.5h-2.25v3.5H23a.75.75 0 0 1 0 1.5h-2.25V18A2.75 2.75 0 0 1 18 20.75h-2.25V23a.75.75 0 0 1-1.5 0v-2.25h-4.5V23a.75.75 0 0 1-1.5 0v-2.25H6A2.75 2.75 0 0 1 3.25 18v-3.25H1a.75.75 0 0 1 0-1.5h2.25v-3.5H1a.75.75 0 0 1 0-1.5h2.25V6A2.75 2.75 0 0 1 6 3.25h2.25V1A.75.75 0 0 1 9 .25Zm-3 4.5c-.69 0-1.25.56-1.25 1.25v12c0 .69.56 1.25 1.25 1.25h12c.69 0 1.25-.56 1.25-1.25V6c0-.69-.56-1.25-1.25-1.25H6ZM8.25 9A.75.75 0 0 1 9 8.25h6a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75V9Zm1.5.75v4.5h4.5v-4.5h-4.5Z" />
    </svg>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M1.25 6V4A2.75 2.75 0 0 1 4 1.25h2a.75.75 0 0 1 0 1.5H4A1.25 1.25 0 0 0 2.75 4v2a.75.75 0 0 1-1.5 0ZM21.25 6V4a1.25 1.25 0 0 0-1.126-1.244L20 2.75h-2a.75.75 0 0 1 0-1.5h2A2.75 2.75 0 0 1 22.75 4v2a.75.75 0 0 1-1.5 0ZM21.25 20v-2a.75.75 0 0 1 1.5 0v2A2.75 2.75 0 0 1 20 22.75h-2a.75.75 0 0 1 0-1.5h2A1.25 1.25 0 0 0 21.25 20ZM1.25 20v-2a.75.75 0 0 1 1.5 0v2l.006.124A1.25 1.25 0 0 0 4 21.25h2a.75.75 0 0 1 0 1.5H4A2.75 2.75 0 0 1 1.25 20ZM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm1.5 0a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" />
    </svg>
  );
}

// Commented out GlobeIcon as it's no longer needed
// function GlobeIcon({ className }: { className?: string }) {
//   return (
//     <svg
//       width="16"
//       height="16"
//       viewBox="0 0 24 24"
//       fill="currentColor"
//       className={className}
//     >
//       <path fillRule="evenodd" clipRule="evenodd" d="M2.78 11.25h4.502a16.05 16.05 0 0 1 3.014-8.343A9.255 9.255 0 0 0 2.78 11.25ZM12 3.149a14.55 14.55 0 0 0-3.214 8.101h6.428A14.55 14.55 0 0 0 12 3.149Zm3.214 9.601A14.55 14.55 0 0 1 12 20.851a14.55 14.55 0 0 1-3.214-8.101h6.428Zm-7.932 0H2.78a9.255 9.255 0 0 0 7.516 8.343 16.051 16.051 0 0 1-3.014-8.343Zm6.422 8.343a16.051 16.051 0 0 0 3.014-8.343h4.502a9.255 9.255 0 0 1-7.516 8.343Zm7.516-9.843h-4.502a16.05 16.05 0 0 0-3.014-8.343 9.255 9.255 0 0 1 7.516 8.343ZM1.25 12C1.25 6.063 6.063 1.25 12 1.25S22.75 6.063 22.75 12 17.937 22.75 12 22.75 1.25 17.937 1.25 12Z" />
//     </svg>
//   );
// }

// New Designer Icon
function DesignerIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M12 1.25a.75.75 0 0 1 .66.392l2.6 4.783 5.277.883a.75.75 0 0 1 .413 1.27l-3.7 3.884.7 5.335a.75.75 0 0 1-1.074.776L12 16.204l-4.876 2.369a.75.75 0 0 1-1.074-.776l.7-5.335-3.7-3.884a.75.75 0 0 1 .413-1.27l5.278-.883 2.598-4.783A.75.75 0 0 1 12 1.25Zm0 2.445L9.978 7.416a.75.75 0 0 1-.548.398l-4.23.708 2.964 3.11a.75.75 0 0 1 .209.644l-.56 4.272 3.906-1.9a.75.75 0 0 1 .682 0l3.906 1.9-.56-4.272a.75.75 0 0 1 .209-.644l2.964-3.11-4.23-.708a.75.75 0 0 1-.548-.398L12 3.695Z" />
    </svg>
  );
}

function ReviewerIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M9 1.25a.75.75 0 0 1 .75.75v1.506A7.25 7.25 0 0 1 20.494 14.25H22a.75.75 0 0 1 0 1.5h-1.506a7.251 7.251 0 0 1-6.244 6.244V23a.75.75 0 0 1-1.5 0v-1.006a7.251 7.251 0 0 1-6.244-6.244H5a.75.75 0 0 1 0-1.5h1.506A7.25 7.25 0 0 1 9.75 3.506V2A.75.75 0 0 1 9 1.25ZM5 13a8 8 0 1 1 16 0 8 8 0 0 1-16 0Zm11.53-3.53a.75.75 0 0 1 0 1.06l-4 4a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47 3.47-3.47a.75.75 0 0 1 1.06 0Z" />
    </svg>
  );
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.75c-.69 0-1.25.56-1.25 1.25v14c0 .594.415 1.092.97 1.219l10.75-10.75a.75.75 0 0 1 1.06 0l3.72 3.72V5c0-.69-.56-1.25-1.25-1.25H5ZM21.75 5A2.75 2.75 0 0 0 19 2.25H5A2.75 2.75 0 0 0 2.25 5v14A2.75 2.75 0 0 0 5 21.75h14A2.75 2.75 0 0 0 21.75 19V5Zm-1.5 10.31L16 11.06l-9.19 9.19H19c.69 0 1.25-.56 1.25-1.25v-3.69ZM8.5 7.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm-2.25.75a2.25 2.25 0 1 1 4.5 0 2.25 2.25 0 0 1-4.5 0Z" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M15.53 11.47a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 0 1-1.06-1.06L13.94 12 8.47 6.53a.75.75 0 0 1 1.06-1.06l6 6Z" />
    </svg>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M8.47 11.47a.75.75 0 0 0 0 1.06l6 6a.75.75 0 1 0 1.06-1.06L10.06 12l5.47-5.47a.75.75 0 0 0-1.06-1.06l-6 6Z" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 2a4 4 0 0 0-4 4v3H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4Zm-2 7V6a2 2 0 1 1 4 0v3h-4Z" />
    </svg>
  );
}