// frontend/src/components/shared/task-form.tsx

import React, { useState, useRef, useEffect } from "react";
import { useNavigation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "#/store";
import { addFile, removeFile, clearSelectedRepository } from "#/state/initial-query-slice";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { ChatInput } from "#/components/features/chat/chat-input";
import { AttachImageLabel } from "../features/images/attach-image-label";
import { ImageCarousel } from "../features/images/image-carousel";
import { UploadImageInput } from "../features/images/upload-image-input";
import { useCreateConversation } from "#/hooks/mutation/use-create-conversation";
import { LoadingSpinner } from "./loading-spinner";
import { SubmitButton } from "./buttons/submit-button";
import { EnhancePromptIcon } from "#/icons/EnhancePromptIcon";
import { useAuth } from "#/context/auth-context";
import { BrandButton } from "#/components/features/settings/brand-button";
import { usePromptEnhancer } from "#/hooks/usePromptEnhancer";
import { isFileImage } from "#/utils/is-file-image";
import { AgentToolsDropdown } from "../features/agent-tools/agent-tools-dropdown";
import { useSettings } from "#/hooks/query/use-settings";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { PostSettings } from "#/types/settings";
import {
  displayErrorToast,
} from "#/utils/custom-toast-handlers";

// --- Small icons ---
function AgentToolsIcon() {
  return (
    <svg
      height="16"
      width="16"
      viewBox="0 0 16 16"
      className="h-4 w-4"
      style={{ color: "#e5e7eb" }}
    >
      <path
        d="M5.25 9.25C6.64761 9.25 7.81905 10.2065 8.15234 11.5H16V13H8.15234C7.81905 14.2935 6.64761 15.25 5.25 15.25C3.85239 15.25 2.68095 14.2935 2.34766 13H0V11.5H2.34766C2.68095 10.2065 3.85239 9.25 5.25 9.25ZM5.25 10.75C4.42157 10.75 3.75 11.4216 3.75 12.25C3.75 13.0784 4.42157 13.75 5.25 13.75C6.07843 13.75 6.75 13.0784 6.75 12.25C6.75 11.4216 6.07843 10.75 5.25 10.75ZM10.75 0.75C12.1476 0.75 13.319 1.70646 13.6523 3H16V4.5H13.6523C13.319 5.79354 12.1476 6.75 10.75 6.75C9.35239 6.75 8.18095 5.79354 7.84766 4.5H0V3H7.84766C8.18095 1.70646 9.35239 0.75 10.75 0.75ZM10.75 2.25C9.92157 2.25 9.25 2.92157 9.25 3.75C9.25 4.57843 9.92157 5.25 10.75 5.25C11.5784 5.25 12.25 4.57843 12.25 3.75C12.25 2.92157 11.5784 2.25 10.75 2.25Z"
        fill="currentColor"
      />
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

// --- Types ---
interface TaskFormProps {
  ref: React.RefObject<HTMLFormElement | null>;
  text: string;
  onTextChange: (text: string) => void;
  onRepoValidationError?: () => void;
}

type ProjectType = "General" | "Existing project" | "New project";
type TaskComplexity = "Simple" | "Medium" | "Complex";

// Feature flags
const COMPLEX_COMING_SOON = false;

export function TaskForm({ ref, text, onTextChange, onRepoValidationError }: TaskFormProps) {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Load user settings
  const { data: settings } = useSettings();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();

  // Agent Tools dropdown
  const [isAgentToolsOpen, setIsAgentToolsOpen] = useState(false);
  const agentToolsButtonRef = useRef<HTMLButtonElement>(null);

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
  const [isProjectTypeOpen, setIsProjectTypeOpen] = useState(false);
  const projectTypeButtonRef = useRef<HTMLButtonElement>(null);

  // Sync when settings load/update
  useEffect(() => {
    if (settings?.MODE) setSelectedProjectType(mapModeToProjectType(settings.MODE));
    if (settings?.TASK_COMPLEXITY) setSelectedTaskComplexity(mapComplexityToTaskComplexity(settings.TASK_COMPLEXITY));
  }, [settings?.MODE, settings?.TASK_COMPLEXITY]);

  const { files, selectedRepository, selectedBranch } = useSelector((state: RootState) => state.initialQuery);
  const { mutate: createConversation, isPending } = useCreateConversation();

  const {
    enhancingPrompt,
    promptEnhanced,
    originalPrompt,
    enhancePrompt,
    undoEnhancement,
    resetEnhancer,
  } = usePromptEnhancer();

  const isAuthenticated = !!user;

  // Save: project type
  const handleProjectTypeChange = (type: ProjectType) => {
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
    // Guard: Complex is coming soon
    if (COMPLEX_COMING_SOON && complexity === "Complex") {
      displayErrorToast("“Complex” is coming soon. Please choose Simple or Medium for now.");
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

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Prevent double submission
    if (isPending) return;
    
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    
    // Validation: If "Existing project" is selected, require repository selection
    if (selectedProjectType === "Existing project") {
      if (!selectedRepository) {
        displayErrorToast("Please select a repository from the 'Open a Repo' section below");
        onRepoValidationError?.();
        return;
      }
      
      if (!selectedBranch) {
        displayErrorToast("Please select a branch for the repository");
        onRepoValidationError?.();
        return;
      }
    }
    
    if (text.trim() || files.length > 0) {
      createConversation({ q: text });
      resetEnhancer();
    }
  };

  const handleFilesUpload = async (uploadedFiles: File[]) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    for (const file of uploadedFiles) {
      if (isFileImage(file)) {
        const base64 = await convertImageToBase64(file);
        dispatch(addFile(base64));
      } else {
        console.warn(`File ${file.name} is not an image and will be skipped in task form`);
      }
    }
  };

  const handleEnhancePrompt = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!text.trim() || text.trim().length < 15) return;
    enhancePrompt(text, onTextChange);
  };

  const isPromptTooShort = text.trim().length < 15;

  const iconButtonClass =
    "inline-flex items-center justify-center rounded-md h-7 w-7 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed";

  const getEnhancementTooltip = () => {
    if (!isAuthenticated) return "Sign in to enhance prompts";
    if (enhancingPrompt) return "Enhancing prompt...";
    if (isPromptTooShort && text.trim()) return "This prompt is too short to enhance";
    return "Enhance prompt with AI";
  };

  const getPlaceholder = () =>
    isAuthenticated ? "Tell Kooder what to create" : "Sign in to start building";

  return (
    <div className="mx-auto w-full max-w-[49rem]">
      <form
        ref={ref}
        onSubmit={handleSubmit}
        className="relative w-full flex flex-col rounded-xl bg-background-subtle border border-border transition-shadow shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)]"
      >
        {isPending ? (
          <div className="flex justify-center items-center h-[108px]">
            <LoadingSpinner size="small" />
          </div>
        ) : (
          <>
            <ChatInput
              name="q"
              onSubmit={() => {
                if (typeof ref !== "function") ref?.current?.requestSubmit();
              }}
              onChange={onTextChange}
              onFilesPaste={handleFilesUpload}
              value={text}
              maxRows={15}
              className="pb-1.5"
              disabled={navigation.state === "submitting" || enhancingPrompt}
              isAuthenticated={isAuthenticated}
              placeholder={getPlaceholder()}
            />
            {files.length > 0 && (
              <div className="px-3 pb-2">
                <ImageCarousel
                  size="small"
                  images={files}
                  onRemove={(index) => dispatch(removeFile(index))}
                />
              </div>
            )}
            <div className="flex items-center gap-1 p-3 relative">
              {/* Left: Attach + Agent Tools */}
              <div className="flex items-center gap-1">
                <UploadImageInput
                  onUpload={handleFilesUpload}
                  label={<AttachImageLabel />}
                  className={iconButtonClass}
                  disabled={isPending || !isAuthenticated || enhancingPrompt}
                />

                <div className="relative">
                  <button
                    ref={agentToolsButtonRef}
                    type="button"
                    className="inline-flex items-center justify-center rounded-md h-7 w-7 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:[&_svg]:text-white"
                    onClick={() => setIsAgentToolsOpen(!isAgentToolsOpen)}
                    onMouseEnter={(e) => {
                      const svg = e.currentTarget.querySelector("svg");
                      if (svg) {
                        const path = svg.querySelector("path");
                        if (path) path.style.fill = "#ffffff";
                      }
                    }}
                    onMouseLeave={(e) => {
                      const svg = e.currentTarget.querySelector("svg");
                      if (svg) {
                        const path = svg.querySelector("path");
                        if (path) path.style.fill = "currentColor";
                      }
                    }}
                    title="Agent Tools"
                  >
                    <AgentToolsIcon />
                  </button>

                  <AgentToolsDropdown
                    isOpen={isAgentToolsOpen}
                    onClose={() => setIsAgentToolsOpen(false)}
                    anchorRef={agentToolsButtonRef}
                  />
                </div>
              </div>

              <div className="flex-grow" />

              {/* Right: Project Type + Enhance + Submit */}
              <div className="flex items-center gap-1">
                <div className="relative">
                  <button
                    ref={projectTypeButtonRef}
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium border border-border bg-background-subtle hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground hover:text-foreground disabled:opacity-50"
                    onClick={() => setIsProjectTypeOpen(!isProjectTypeOpen)}
                    disabled={isPending || enhancingPrompt || isSavingSettings}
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
                  />
                </div>

                {!promptEnhanced && (
                  <div title={getEnhancementTooltip()}>
                    <button
                      type="button"
                      className={iconButtonClass}
                      onClick={handleEnhancePrompt}
                      disabled={
                        !text.trim() ||
                        isPromptTooShort ||
                        enhancingPrompt ||
                        !isAuthenticated
                      }
                    >
                      {enhancingPrompt ? (
                        <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                      ) : (
                        <EnhancePromptIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                )}

                {promptEnhanced && originalPrompt && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&>svg]:pointer-events-none [&>svg]:size-4 [&_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[>kbd]:gap-2 has-[>svg]:px-2 has-[>kbd]:pr-[6px] rounded-lg group h-7 w-7 md:w-auto"
                      onClick={() => undoEnhancement(onTextChange)}
                      title="Undo enhancement"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M4.46967 9.09099L5 9.62132L6.06066 8.56066L5.53033 8.03033L3.56063 6.06063H10.125C11.989 6.06063 13.5 7.57167 13.5 9.43563C13.5 11.2996 11.989 12.8106 10.125 12.8106H4.5H3.75V14.3106H4.5H10.125C12.8174 14.3106 15 12.128 15 9.43563C15 6.74324 12.8174 4.56063 10.125 4.56063H3.56069L5.53033 2.59099L6.06066 2.06066L5 1L4.46967 1.53033L1.21967 4.78033C0.926777 5.07322 0.926777 5.5481 1.21967 5.84099L4.46967 9.09099Z"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="sr-only md:not-sr-only">Undo</span>
                    </button>
                  </div>
                )}

                {isAuthenticated ? (
                  <SubmitButton
                    isDisabled={
                      (!text && files.length === 0) ||
                      isPending ||
                      enhancingPrompt
                    }
                    hasText={!!text.trim()}
                    onClick={() => {
                      if (typeof ref !== "function")
                        ref?.current?.requestSubmit();
                    }}
                  />
                ) : (
                  <BrandButton
                    type="button"
                    variant="primary"
                    className="h-7 px-3 text-sm"
                    onClick={() => navigate("/login")}
                  >
                    Sign in to build
                  </BrandButton>
                )}
              </div>
            </div>
            {!isAuthenticated && (text.trim() || files.length > 0) && (
              <div className="px-3 pb-3">
                <div className="text-center bg-muted/50 rounded-md p-2">
                  <p className="text-xs text-muted-foreground">
                    Please sign in to start building your project
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </form>
    </div>
  );
}

// --- Project Type Dropdown ---
interface ProjectTypeDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  selectedType: ProjectType;
  onTypeSelect: (type: ProjectType) => void;
  selectedTaskComplexity: TaskComplexity;
  onComplexitySelect: (complexity: TaskComplexity) => void;
  isSaving: boolean;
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
}: ProjectTypeDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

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
        className="absolute top-full mt-2 w-80 rounded-xl bg-popover border border-border shadow-2xl z-50 p-3"
      >
        <div className="mb-2">
          <h3 className="text-sm font-semibold text-popover-foreground">Project Type</h3>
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
                }`}
                onClick={() => onTypeSelect(type)}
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
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isComingSoon) return;
                                  onComplexitySelect(level);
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
                            ? "“Complex” is coming soon. Please use Medium for now."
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

// --- Small icon components ---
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