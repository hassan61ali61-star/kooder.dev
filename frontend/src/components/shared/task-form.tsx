// frontend/src/components/shared/task-form.tsx

import React, { useState, useRef, useEffect } from "react";
import { useNavigation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "#/store";
import { addFile, removeFile } from "#/state/initial-query-slice";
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
import { FileList } from "../features/files/file-list";
import { AgentToolsDropdown } from "../features/agent-tools/agent-tools-dropdown";

// Agent Tools Icon component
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

interface TaskFormProps {
  ref: React.RefObject<HTMLFormElement | null>;
  text: string;
  onTextChange: (text: string) => void;
}

// Project types
type ProjectType = "General" | "Existing project" | "New project";

// Task complexity levels
type TaskComplexity = "Simple" | "Medium" | "Complex";

export function TaskForm({ ref, text, onTextChange }: TaskFormProps) {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State for Agent Tools dropdown
  const [isAgentToolsOpen, setIsAgentToolsOpen] = useState(false);
  const agentToolsButtonRef = useRef<HTMLButtonElement>(null);
  
  // State for Project Type and Task Complexity
  const [selectedProjectType, setSelectedProjectType] = useState<ProjectType>("New project");
  const [selectedTaskComplexity, setSelectedTaskComplexity] = useState<TaskComplexity>("Medium");
  const [isProjectTypeOpen, setIsProjectTypeOpen] = useState(false);
  const [isTaskComplexityOpen, setIsTaskComplexityOpen] = useState(false);
  const projectTypeButtonRef = useRef<HTMLButtonElement>(null);
  const taskComplexityButtonRef = useRef<HTMLButtonElement>(null);

  // Ensure Complex complexity is not selectable (reset to Medium if somehow selected)
  useEffect(() => {
    if (selectedTaskComplexity === "Complex") {
      setSelectedTaskComplexity("Medium");
    }
  }, [selectedTaskComplexity]);

  const { files } = useSelector((state: RootState) => state.initialQuery);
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

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthenticated) {
      navigate("/login");
      return;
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

    if (!text.trim() || text.trim().length < 15) {
      return;
    }

    enhancePrompt(text, onTextChange);
  };

  const isPromptTooShort = text.trim().length < 15;

  const iconButtonClass =
    "inline-flex items-center justify-center rounded-md h-7 w-7 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed";

  const getEnhancementTooltip = () => {
    if (!isAuthenticated) return "Sign in to enhance prompts";
    if (enhancingPrompt) return "Enhancing prompt...";
    if (isPromptTooShort && text.trim())
      return "This prompt is too short to enhance";
    return "Enhance prompt with AI";
  };

  const getPlaceholder = () =>
    isAuthenticated
      ? "Tell Kooder what to create"
      : "Sign in to start building";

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
              {/* Left side: ONLY Attach and Agent Tools icons */}
              <div className="flex items-center gap-1">
                {/* Attach/Upload button - FIRST on left */}
                <UploadImageInput
                  onUpload={handleFilesUpload}
                  label={<AttachImageLabel />}
                  className={iconButtonClass}
                  disabled={isPending || !isAuthenticated || enhancingPrompt}
                />

                {/* Agent Tools button - SECOND on left */}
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
                  
                  {/* Agent Tools Dropdown */}
                  <AgentToolsDropdown
                    isOpen={isAgentToolsOpen}
                    onClose={() => setIsAgentToolsOpen(false)}
                    anchorRef={agentToolsButtonRef}
                  />
                </div>
              </div>

              {/* Spacer */}
              <div className="flex-grow" />

              {/* Right side: Project Type, Task Complexity (conditional), Enhancement and Submit icons */}
              <div className="flex items-center gap-1">
                {/* Project Type Dropdown */}
                <div className="relative">
                  <button
                    ref={projectTypeButtonRef}
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium border border-border bg-background-subtle hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground hover:text-foreground"
                    onClick={() => setIsProjectTypeOpen(!isProjectTypeOpen)}
                    disabled={isPending || enhancingPrompt}
                  >
                    <ProjectTypeIcon className="h-3 w-3" />
                    <span>{selectedProjectType}</span>
                    <ChevronDownIcon className="h-3 w-3" />
                  </button>
                  
                  <ProjectTypeDropdown
                    isOpen={isProjectTypeOpen}
                    onClose={() => setIsProjectTypeOpen(false)}
                    anchorRef={projectTypeButtonRef}
                    selectedType={selectedProjectType}
                    onTypeSelect={(type) => {
                      setSelectedProjectType(type);
                      setIsProjectTypeOpen(false);
                    }}
                  />
                </div>

                {/* Task Complexity Dropdown (only show when Existing project is selected) */}
                {selectedProjectType === "Existing project" && (
                  <div className="relative">
                    <button
                      ref={taskComplexityButtonRef}
                      type="button"
                      className="inline-flex items-center justify-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium border border-border bg-background-subtle hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground hover:text-foreground"
                      onClick={() => setIsTaskComplexityOpen(!isTaskComplexityOpen)}
                      disabled={isPending || enhancingPrompt}
                    >
                      <ComplexityIcon className="h-3 w-3" />
                      <span>{selectedTaskComplexity}</span>
                      <ChevronDownIcon className="h-3 w-3" />
                    </button>
                    
                    <TaskComplexityDropdown
                      isOpen={isTaskComplexityOpen}
                      onClose={() => setIsTaskComplexityOpen(false)}
                      anchorRef={taskComplexityButtonRef}
                      selectedComplexity={selectedTaskComplexity}
                      onComplexitySelect={(complexity) => {
                        setSelectedTaskComplexity(complexity);
                        setIsTaskComplexityOpen(false);
                      }}
                    />
                  </div>
                )}

                {/* Enhancement button */}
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

                {/* Undo button */}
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

// Project Type Dropdown Component
interface ProjectTypeDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  selectedType: ProjectType;
  onTypeSelect: (type: ProjectType) => void;
}

function ProjectTypeDropdown({
  isOpen,
  onClose,
  anchorRef,
  selectedType,
  onTypeSelect,
}: ProjectTypeDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const projectTypes: { 
    type: ProjectType; 
    description: string; 
    icon: string;
    default?: boolean;
  }[] = [
    { 
      type: "General", 
      description: "General assistance and guidance", 
      icon: "⚡" 
    },
    { 
      type: "Existing project", 
      description: "Work with your current codebase", 
      icon: "📁" 
    },
    { 
      type: "New project", 
      description: "Start building from scratch", 
      icon: "✨",
      default: true 
    },
  ];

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

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" aria-hidden="true" />
      
      {/* Dropdown */}
      <div
        ref={dropdownRef}
        className="absolute top-full mt-1 w-64 rounded-md bg-[#0a0a0a] border border-[#333] shadow-xl z-50"
      >
        <div className="py-1">
          {projectTypes.map(({ type, description, icon, default: isDefault }) => (
            <button
              key={type}
              type="button"
              className={`w-full text-left px-3 py-2.5 text-sm transition-colors flex items-center gap-3 ${
                selectedType === type 
                  ? 'bg-[#1a1a1a] text-white' 
                  : 'text-gray-300 hover:bg-[#1a1a1a] hover:text-white'
              }`}
              onClick={() => onTypeSelect(type)}
            >
              <span className="text-base">{icon}</span>
              <div className="flex-1">
                <div className={`font-medium ${selectedType === type ? 'text-white' : 'text-gray-200'}`}>
                  {type}
                  {isDefault && (
                    <span className="ml-2 text-xs bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded">
                      Default
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">{description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// Task Complexity Dropdown Component
interface TaskComplexityDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  selectedComplexity: TaskComplexity;
  onComplexitySelect: (complexity: TaskComplexity) => void;
}

function TaskComplexityDropdown({
  isOpen,
  onClose,
  anchorRef,
  selectedComplexity,
  onComplexitySelect,
}: TaskComplexityDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const complexityLevels: { 
    level: TaskComplexity; 
    description: string; 
    fullDescription: string;
    color: string; 
    icon: string;
    badge?: string;
    badgeColor?: string;
    disabled?: boolean; 
    comingSoon?: boolean 
  }[] = [
    { 
      level: "Simple", 
      description: "Quick", 
      fullDescription: "Basic modifications, bug fixes, small features. Usually completed quickly with minimal code changes.",
      color: "text-green-400", 
      icon: "+" 
    },
    { 
      level: "Medium", 
      description: "Recommended", 
      fullDescription: "Standard features, moderate refactoring, API integrations. Balanced approach for most development tasks.",
      color: "text-yellow-400", 
      icon: "★",
      badge: "Recommended",
      badgeColor: "bg-yellow-500/20 text-yellow-400"
    },
    { 
      level: "Complex", 
      description: "Advanced", 
      fullDescription: "Architecture changes, large features, performance optimizations. Requires deep analysis and careful planning.",
      color: "text-gray-400", 
      icon: "⚠",
      badge: "Coming Soon",
      badgeColor: "bg-gray-500/20 text-gray-400",
      disabled: true, 
      comingSoon: true 
    },
  ];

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

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" aria-hidden="true" />
      
      {/* Dropdown */}
      <div
        ref={dropdownRef}
        className="absolute top-full mt-1 w-72 rounded-md bg-[#0a0a0a] border border-[#333] shadow-xl z-50"
      >
        <div className="py-1">
          {complexityLevels.map(({ level, description, fullDescription, color, icon, badge, badgeColor, disabled, comingSoon }) => (
            <button
              key={level}
              type="button"
              className={`w-full text-left px-3 py-2.5 text-sm transition-colors flex items-center gap-3 relative ${
                disabled 
                  ? 'cursor-not-allowed opacity-50' 
                  : 'hover:bg-[#1a1a1a]'
              } ${
                selectedComplexity === level 
                  ? 'bg-[#1a1a1a] text-white' 
                  : 'text-gray-300'
              }`}
              onClick={() => !disabled && onComplexitySelect(level)}
              disabled={disabled}
            >
              {/* Icon */}
              <span className={`text-base ${disabled ? 'text-gray-500' : color}`}>
                {icon}
              </span>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`font-medium ${
                    disabled ? 'text-gray-500' : 
                    selectedComplexity === level ? 'text-white' : 'text-gray-200'
                  }`}>
                    {level}
                  </span>
                  
                  {badge && (
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      disabled ? 'bg-gray-600/30 text-gray-500' : 
                      badge === 'Recommended' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {badge}
                    </span>
                  )}
                </div>
                
                <div className={`text-xs mt-0.5 ${
                  disabled ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  {fullDescription}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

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

function ComplexityIcon({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M2.25 6A3.75 3.75 0 0 1 6 2.25h12A3.75 3.75 0 0 1 21.75 6v12A3.75 3.75 0 0 1 18 21.75H6A3.75 3.75 0 0 1 2.25 18V6ZM6 3.75A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6Zm2.25 4.5a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5ZM8.25 12a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5ZM8.25 15a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5Z" />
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