// frontend/src/components/features/agent-tools/agent-tools-dropdown.tsx

import React, { useState, useRef, useEffect } from "react";
import { cn } from "#/utils/utils"; // Assuming you have a cn utility for classnames

interface AgentToolsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

export function AgentToolsDropdown({
  isOpen,
  onClose,
  anchorRef,
  className,
}: AgentToolsDropdownProps) {
  const [view, setView] = useState<"main" | "other">("main");
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // State for toggles
  const [appTesting, setAppTesting] = useState(false);
  const [highPowerModel, setHighPowerModel] = useState(false);
  const [maxAutonomy, setMaxAutonomy] = useState(false);
  const [webSearch, setWebSearch] = useState(true);
  const [imageGeneration, setImageGeneration] = useState(true);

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
      
      // Calculate left position to center dropdown on button or adjust if it goes off screen
      let left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
      
      // Ensure dropdown doesn't go off the right edge of the screen
      if (left + dropdownWidth > window.innerWidth) {
        left = window.innerWidth - dropdownWidth - 10;
      }
      
      // Ensure dropdown doesn't go off the left edge of the screen
      if (left < 10) {
        left = 10;
      }
      
      setDropdownPosition({
        bottom: window.innerHeight - rect.top + 8,
        left: left,
      });
    }
  }, [isOpen, anchorRef]);

  if (!isOpen) return null;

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
            <span className="text-xs text-muted-foreground">
              These options may result in higher costs.
            </span>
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
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-yellow-500/20 text-yellow-400 rounded">
                      New
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Runs autonomous tests to verify app functionality. Keep enabled for optimal results.{" "}
                    <button className="text-blue-500 hover:text-blue-400 hover:underline">
                      (Learn more)
                    </button>
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={appTesting} 
                  onChange={setAppTesting} 
                />
              </div>

              {/* High Power Model Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <ChipIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">High power model</span>
                    <LockIcon className="h-3 w-3 text-muted-foreground opacity-60" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Uses a higher accuracy model{" "}
                    <button className="text-blue-500 hover:text-blue-400 hover:underline">
                      (Learn more)
                    </button>
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={highPowerModel} 
                  disabled={true} 
                  onChange={setHighPowerModel} 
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
                    Web search, Image generation
                  </span>
                  <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            </div>
          )}

          {/* Other View */}
          {view === "other" && (
            <div className="space-y-3">
              {/* Max Autonomy Option */}
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <TargetIcon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-popover-foreground">Max autonomy</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-400 rounded">
                      Beta
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Experimental long-running autonomy. Works best with thorough, detailed prompts.{" "}
                    <button className="text-blue-500 hover:text-blue-400 hover:underline">
                      (Learn more)
                    </button>
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={maxAutonomy} 
                  onChange={setMaxAutonomy} 
                />
              </div>

              {/* Web Search Option */}
              <div className="flex items-start gap-3">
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
                  onChange={setWebSearch} 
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
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Generates images with AI
                  </p>
                </div>
                <ToggleSwitch 
                  enabled={imageGeneration} 
                  onChange={setImageGeneration} 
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

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.75c-1.154 0-2.245.408-3.037 1.112-.79.702-1.213 1.633-1.213 2.582V9.25h8.5V6.444c0-.949-.424-1.88-1.213-2.582C14.245 3.158 13.154 2.75 12 2.75Zm5.75 6.525v-2.83c0-1.409-.63-2.738-1.716-3.704C14.95 1.778 13.498 1.25 12 1.25c-1.498 0-2.95.528-4.034 1.491C6.88 3.707 6.25 5.036 6.25 6.444v2.83c-.595.098-1.078.471-1.405.93-.382.536-.595 1.237-.595 1.978v7.636c0 .74.213 1.442.595 1.978.38.535.975.954 1.71.954h10.89c.735 0 1.33-.42 1.71-.954.382-.536.595-1.237.595-1.978v-7.636c0-.74-.213-1.442-.595-1.978-.327-.459-.81-.832-1.405-.93Z" />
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

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M2.78 11.25h4.502a16.05 16.05 0 0 1 3.014-8.343A9.255 9.255 0 0 0 2.78 11.25ZM12 3.149a14.55 14.55 0 0 0-3.214 8.101h6.428A14.55 14.55 0 0 0 12 3.149Zm3.214 9.601A14.55 14.55 0 0 1 12 20.851a14.55 14.55 0 0 1-3.214-8.101h6.428Zm-7.932 0H2.78a9.255 9.255 0 0 0 7.516 8.343 16.051 16.051 0 0 1-3.014-8.343Zm6.422 8.343a16.051 16.051 0 0 0 3.014-8.343h4.502a9.255 9.255 0 0 1-7.516 8.343Zm7.516-9.843h-4.502a16.05 16.05 0 0 0-3.014-8.343 9.255 9.255 0 0 1 7.516 8.343ZM1.25 12C1.25 6.063 6.063 1.25 12 1.25S22.75 6.063 22.75 12 17.937 22.75 12 22.75 1.25 17.937 1.25 12Z" />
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