// frontend/src/components/shared/project-type-selector.tsx

import React, { useRef, useEffect, useState } from "react";
import { useSettings } from "#/hooks/query/use-settings";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { PostSettings } from "#/types/settings";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useDispatch } from "react-redux";
import { clearSelectedRepository } from "#/state/initial-query-slice";

export type ProjectType = "General" | "Existing project" | "New project";
export type TaskComplexity = "Simple" | "Medium" | "Complex";

// Feature flags
const COMPLEX_COMING_SOON = false;

// Icon Components
function ProjectTypeIcon({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm3-1.5A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5V6A1.5 1.5 0 0 0 18 4.5H6ZM8 8a.75.75 0 0 0 0 1.5h8a.75.75 0 0 0 0-1.5H8Zm0 3a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5H8Z" />
    </svg>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M5.47 8.47a.75.75 0 0 1 1.06 0L12 13.94l5.47-5.47a.75.75 0 1 1 1.06 1.06l-6 6a.75.75 0 0 1-1.06 0l-6-6a.75.75 0 0 1 0-1.06Z" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="12"
      height="12"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2a4 4 0 0 0-4 4v3H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4Zm-2 7V6a2 2 0 1 1 4 0v3h-4Z" />
    </svg>
  );
}

interface ProjectTypeDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  selectedType: ProjectType;
  onTypeSelect: (type: ProjectType) => void;
  selectedTaskComplexity: TaskComplexity;
  onComplexitySelect: (complexity: TaskComplexity) => void;
  isSaving: boolean;
  readOnly?: boolean;
}

function ProjectTypeDropdown({
  isOpen,
  onClose,
  anchorRef,
  selectedType,
  onTypeSelect,
  selectedTaskComplexity,
  onComplexitySelect,
  isSaving,
  readOnly = false,
}: ProjectTypeDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ bottom: 0, left: 0 });

  const projectTypes: {
    type: ProjectType;
    description: string;
    icon: string;
  }[] = [
    {
      type: "New project",
      description: "Create new applications from scratch. Build fresh projects with modern technologies.",
      icon: "✨"
    },
    {
      type: "Existing project",
      description: "Work with existing codebases. Modify, enhance, or fix existing applications and systems.",
      icon: "📁"
    },
    {
      type: "General",
      description: "Open-ended tasks, questions, or any general development work. No specific constraints.",
      icon: "📝"
    },
  ];

  const handleTypeClick = (type: ProjectType) => {
    if (readOnly) {
      // In read-only mode, do nothing
      return;
    }
    onTypeSelect(type);
  };

  const handleComplexityClick = (complexity: TaskComplexity) => {
    if (readOnly) {
      // In read-only mode, do nothing
      return;
    }
    onComplexitySelect(complexity);
  };

  const complexityLevels = [
    {
      level: "Simple" as TaskComplexity,
      description: "Quick fixes, basic modifications, and small feature additions"
    },
    {
      level: "Medium" as TaskComplexity,
      description: "Feature development, refactoring, and moderate code changes"
    },
    {
      level: "Complex" as TaskComplexity,
      description: "Major architecture changes, large feature sets, and system overhauls"
    },
  ];

  // Calculate position based on anchor element
  useEffect(() => {
    if (!isOpen || !anchorRef.current) return;

    const updatePosition = () => {
      if (!anchorRef.current) return;
      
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
    };

    // Initial position
    updatePosition();

    // Update position on scroll, resize, or any layout change
    const handleUpdate = () => {
      requestAnimationFrame(updatePosition);
    };

    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);
    
    // Use MutationObserver to detect DOM changes that might affect position
    const observer = new MutationObserver(handleUpdate);
    if (anchorRef.current) {
      // Observe the entire document body for changes that might affect layout
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
    }

    return () => {
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
      observer.disconnect();
    };
  }, [isOpen, anchorRef]);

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

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" aria-hidden="true" />

      <div
        ref={dropdownRef}
        className="fixed z-50 w-80 rounded-xl bg-popover border border-border shadow-2xl animate-in fade-in-0 zoom-in-95 p-3"
        style={{
          bottom: `${dropdownPosition.bottom}px`,
          left: `${dropdownPosition.left}px`,
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-popover-foreground">Project Type</h3>
          {readOnly && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <LockIcon />
            </span>
          )}
        </div>

        <div className="space-y-1">
          {projectTypes.map(({ type, description, icon }) => (
            <div key={type}>
              <button
                type="button"
                className={`w-full text-left p-2 rounded-lg transition-colors border ${
                  selectedType === type
                    ? 'bg-base-secondary border-border text-popover-foreground'
                    : 'bg-neutral-900/50 border-border/50 text-muted-foreground hover:bg-neutral-800/60 hover:border-border hover:text-popover-foreground'
                } ${readOnly ? 'cursor-not-allowed' : ''}`}
                onClick={() => handleTypeClick(type)}
                disabled={isSaving}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex items-center justify-center w-4 h-4 rounded-full border-2 mt-0.5 ${
                    selectedType === type
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-border bg-transparent'
                  }`}>
                    {selectedType === type && (
                      <span className="text-white text-xs font-bold">✓</span>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm">{icon}</span>
                      <span className={`font-medium text-popover-foreground`}>
                        {type}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-tight">
                      {description}
                    </p>

                    {type === "Existing project" && (
                      <div className="mt-2 pt-2 border-t border-border">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium text-popover-foreground">Task Complexity</span>
                          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-400 rounded">
                            New
                          </span>
                        </div>

                        <div className="flex bg-muted rounded-md p-0.5 mb-1">
                          {complexityLevels.map(({ level }) => {
                            const isSelected = selectedTaskComplexity === level;
                            const isComingSoon = COMPLEX_COMING_SOON && level === "Complex";
                            const isBeta = level === "Complex";

                            return (
                              <button
                                key={level}
                                type="button"
                                className={`relative flex-1 px-2 py-1 text-xs font-medium rounded transition-colors ${
                                  isSelected && !isComingSoon
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : isComingSoon
                                      ? "text-muted-foreground/60 cursor-not-allowed"
                                      : "text-muted-foreground hover:text-popover-foreground"
                                } ${readOnly ? 'cursor-not-allowed' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isComingSoon) return;
                                  handleComplexityClick(level);
                                }}
                                disabled={isSaving || isComingSoon}
                                title={isComingSoon ? "Coming soon" : undefined}
                              >
                                <span className="inline-flex items-center gap-1">
                                  {level}
                                  {isComingSoon && <LockIcon className="opacity-80" />}
                                </span>

                                {isComingSoon && (
                                  <span className="absolute -top-1.5 right-1 text-[10px] px-1 rounded bg-neutral-700 text-neutral-200">
                                    Soon
                                  </span>
                                )}
                                {isBeta && !isComingSoon && (
                                  <span className="absolute -top-1.5 right-1 text-[10px] px-1 rounded bg-blue-500/80 text-white">
                                    Beta
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        <div className="text-xs text-muted-foreground">
                          {COMPLEX_COMING_SOON && selectedTaskComplexity === "Complex"
                            ? '"Complex" is coming soon. Please use Medium for now.'
                            : complexityLevels.find(c => c.level === selectedTaskComplexity)?.description}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>

        {isSaving && (
          <div className="mt-2 text-center">
            <span className="text-xs text-muted-foreground">Saving...</span>
          </div>
        )}
      </div>
    </>
  );
}

// Main component
interface ProjectTypeSelectorProps {
  disabled?: boolean;
  readOnly?: boolean;
}

export function ProjectTypeSelector({ disabled = false, readOnly = false }: ProjectTypeSelectorProps) {
  const dispatch = useDispatch();
  const { data: settings } = useSettings();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();

  const [isProjectTypeOpen, setIsProjectTypeOpen] = useState(false);
  const projectTypeButtonRef = useRef<HTMLButtonElement>(null);

  // Map backend to UI
  const mapModeToProjectType = (mode: 'GP' | 'EP' | 'NP'): ProjectType => {
    switch (mode) {
      case 'GP': return "General";
      case 'EP': return "Existing project";
      case 'NP': return "New project";
      default: return "General";
    }
  };

  // Map backend complexity; if "complex" is stored while feature is off, fall back to Medium
  const mapComplexityToTaskComplexity = (complexity: string | null): TaskComplexity => {
    if (!complexity) return "Medium";
    const normalized = (complexity.charAt(0).toUpperCase() + complexity.slice(1).toLowerCase()) as TaskComplexity;
    if (COMPLEX_COMING_SOON && normalized === "Complex") return "Medium";
    return normalized;
  };

  // Initialize from settings
  const [selectedProjectType, setSelectedProjectType] = useState<ProjectType>(() =>
    settings?.MODE ? mapModeToProjectType(settings.MODE) : "General"
  );
  const [selectedTaskComplexity, setSelectedTaskComplexity] = useState<TaskComplexity>(() =>
    settings?.TASK_COMPLEXITY ? mapComplexityToTaskComplexity(settings.TASK_COMPLEXITY) : "Medium"
  );

  // Sync when settings load/update
  useEffect(() => {
    if (settings?.MODE) setSelectedProjectType(mapModeToProjectType(settings.MODE));
    if (settings?.TASK_COMPLEXITY) setSelectedTaskComplexity(mapComplexityToTaskComplexity(settings.TASK_COMPLEXITY));
  }, [settings?.MODE, settings?.TASK_COMPLEXITY]);

  // Save: project type
  const handleProjectTypeChange = (type: ProjectType) => {
    if (readOnly) return;
    
    setSelectedProjectType(type);
    setIsProjectTypeOpen(false);

    const mode = type === "General" ? "GP" : type === "Existing project" ? "EP" : "NP";

    // Clear repository and branch selections when switching away from "Existing project"
    if (type !== "Existing project") {
      dispatch(clearSelectedRepository());
    }

    const taskComplexity = type === "Existing project"
      ? (selectedTaskComplexity.toLowerCase() as 'simple' | 'medium' | 'complex')
      : null;

    const settingsUpdate: PostSettings = { MODE: mode, TASK_COMPLEXITY: taskComplexity };

    saveSettings(settingsUpdate, {
      onError: (error) => {
        if (settings?.MODE) setSelectedProjectType(mapModeToProjectType(settings.MODE));
        displayErrorToast("Failed to save project type");
        console.error("Failed to save project type:", error);
      },
    });
  };

  // Save: complexity
  const handleTaskComplexityChange = (complexity: TaskComplexity) => {
    if (readOnly) return;
    
    // Guard: Complex is coming soon
    if (COMPLEX_COMING_SOON && complexity === "Complex") {
      displayErrorToast('"Complex" is coming soon. Please choose Simple or Medium for now.');
      return;
    }

    setSelectedTaskComplexity(complexity);

    if (selectedProjectType === "Existing project") {
      const settingsUpdate: PostSettings = {
        MODE: "EP",
        TASK_COMPLEXITY: complexity.toLowerCase() as 'simple' | 'medium' | 'complex',
      };

      saveSettings(settingsUpdate, {
        onError: (error) => {
          if (settings?.TASK_COMPLEXITY) {
            setSelectedTaskComplexity(mapComplexityToTaskComplexity(settings.TASK_COMPLEXITY));
          }
          displayErrorToast("Failed to save task complexity");
          console.error("Failed to save task complexity:", error);
        },
      });
    }
  };

  return (
    <div className="relative">
      <button
        ref={projectTypeButtonRef}
        type="button"
        className={`inline-flex items-center justify-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium border border-border bg-background-subtle hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground hover:text-foreground disabled:opacity-50`}
        onClick={() => setIsProjectTypeOpen(!isProjectTypeOpen)}
        disabled={disabled || isSavingSettings}
        title={readOnly ? "Project type (read-only in conversations)" : "Select project type"}
      >
        <ProjectTypeIcon className="h-3 w-3" />
        <span>{selectedProjectType}</span>
        {isSavingSettings ? (
          <div className="animate-spin h-3 w-3 border border-current border-t-transparent rounded-full" />
        ) : (
          <ChevronDownIcon className="h-3 w-3" />
        )}
      </button>

      <ProjectTypeDropdown
        isOpen={isProjectTypeOpen}
        onClose={() => setIsProjectTypeOpen(false)}
        anchorRef={projectTypeButtonRef}
        selectedType={selectedProjectType}
        onTypeSelect={handleProjectTypeChange}
        selectedTaskComplexity={selectedTaskComplexity}
        onComplexitySelect={handleTaskComplexityChange}
        isSaving={isSavingSettings}
        readOnly={readOnly}
      />
    </div>
  );
}
