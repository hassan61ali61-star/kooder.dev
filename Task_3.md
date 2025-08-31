# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.


# My Problem:-
User when he tried to upload picture and then try to click on send button. it takes almost 1 minute and he got problem that tell him request failed as the pictures that I took show you.
# Task:-
Your task to inspect the files to identify the source of the problem, use utrathinking for this task.
# Instructions:-
1. You must identify the problem not its symptoms, By go deep and if you need to add logs to detect the source of the problem tell me.
2. If you still didn't get the source of the problem, Ask you self if we can get more data to help as via logs to ensure.
3. you have to use ultra-thinking for this task
4. I use this code in production if there is i did not for production you have to identify that.
# Files:-
## frontend\src\routes\_oh\route.tsx:-
'''
/* eslint-disable prettier/prettier */
/* eslint-disable react/button-has-type */
/* FILE STATUS: PARTIAL
 * Path: frontend/src/routes/_oh/route.tsx
 * Action: UPDATE
 * Changes: [Use new AuthContext, conditional Header/Sidebar, remove old WaitlistModal, add useGithubToken hook]
 */
import React from "react";
import {
  useRouteError,
  isRouteErrorResponse,
  Outlet,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom"; // Use react-router-dom
import { useTranslation } from "react-i18next";
import i18n from "#/i18n";
// REMOVE: import { useGitHubAuthUrl } from "#/hooks/use-github-auth-url";
// REMOVE: import { useIsAuthed } from "#/hooks/query/use-is-authed";
import { useConfig } from "#/hooks/query/use-config";
import { Sidebar } from "#/components/features/sidebar/sidebar";
// REMOVE: import { WaitlistModal } from "#/components/features/waitlist/waitlist-modal"; // Remove old modal
import { Header } from "#/components/layout/header"; // ADD Header for unauth state
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context"; // Use NEW AuthContext
import { useMigrateUserConsent } from "#/hooks/use-migrate-user-consent";
import { useBalance } from "#/hooks/query/use-balance"; // Keep if billing related
import { displaySuccessToast } from "#/utils/custom-toast-handlers";
import { LoadingSpinner } from "#/components/shared/loading-spinner"; // For loading state


export function ErrorBoundary() {
  const error = useRouteError();
  // console.error("Routing Error Boundary:", error); // Log the error

  // Simple error display
  let status = "Error";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    status = `${error.status} ${error.statusText}`;
    try {
      // Try to parse data if it's JSON
      message =
        typeof error.data === "string"
          ? error.data
          : JSON.stringify(error.data);
    } catch {
      // Fallback if data is not stringifiable
      message = "Could not display error details.";
    }
  } else if (error instanceof Error) {
    status = "Application Error";
    message = error.message;
    // Optionally log stack trace in development
    if (process.env.NODE_ENV === "development") {
      // console.error(error.stack);
      message += `\n\nStack Trace:\n${error.stack}`;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-2xl font-bold text-red-500 mb-4">{status}</h1>
      <p className="text-lg mb-4">Oops! Something went wrong.</p>
      <pre className="bg-neutral-800 p-4 rounded-md text-sm text-left overflow-auto max-w-full">
        {message}
      </pre>
      <button
        onClick={() => window.location.replace("/")} // Hard refresh to home
        className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
      >
        Go Home
      </button>
    </div>
  );
}

export default function MainAppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isLoading: isAuthLoading, session } = useAuth(); // Use new auth context state
  const { data: settings } = useSettings();
  const { error: balanceError, isFetching: isFetchingBalance } = useBalance(); // Keep if needed
  const { migrateUserConsent } = useMigrateUserConsent();
  const { t } = useTranslation();
  const { isLoading: isConfigLoading } = useConfig();

  React.useEffect(() => {
    if (settings?.LANGUAGE) {
      i18n.changeLanguage(settings.LANGUAGE);
    }
  }, [settings?.LANGUAGE]);

  // Consent Modal Logic - commented out since modal usage is commented
  // React.useEffect(() => {
  //   // Only show consent modal if settings are loaded and consent is null
  //   if (settings && settings.USER_CONSENTS_TO_ANALYTICS === null) {
  //     // Also ensure user is authenticated before showing
  //     if (user) {
  //       setConsentFormIsOpen(true);
  //     }
  //   } else {
  //     setConsentFormIsOpen(false);
  //   }
  // }, [settings, user]);

  React.useEffect(() => {
    migrateUserConsent({
      handleAnalyticsWasPresentInLocalStorage: () => {
        // setConsentFormIsOpen(false);
      },
    });
  }, [migrateUserConsent]);

  // Billing-related logic
  React.useEffect(() => {
    if (balanceError?.status === 402 && pathname !== "/") {
      // console.warn("Balance error 402, redirecting to /");
      navigate("/");
    } else if (
      !isFetchingBalance &&
      searchParams.get("free_credits") === "success"
    ) {
      displaySuccessToast(t("BILLING$YOURE_IN"));
      searchParams.delete("free_credits");
      navigate(pathname, { replace: true });
    }
  }, [balanceError, pathname, isFetchingBalance, navigate, searchParams, t]);

  const isAuthenticated = !!user && !!session;

  // Show loading indicator
  if (isAuthLoading || isConfigLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-muted">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Check if current route needs styling (only home page should have styling)
  const needsStyling = pathname === "/";
  const isAppRoute = pathname.startsWith("/app");

  return (
    <div
      data-testid="root-layout"
      className={`${isAppRoute ? "bg-black" : "bg-background sm:bg-muted"} h-screen flex flex-col md:flex-row md:min-w-[1024px] overflow-hidden`}
    >
      {isAuthenticated ? (
        <div className="flex flex-row w-full h-full p-2 gap-2">
          <Sidebar />
          <main
            id="root-outlet"
            className={`flex-1 h-full relative overflow-auto ${
              needsStyling
                ? "bg-background rounded-lg border border-border"
                : ""
            }`}
          >
            <Outlet />
          </main>
        </div>
      ) : (
        <div className="flex flex-col w-full h-full">
          <Header />
          <div className="p-2 pt-0 flex-grow h-full overflow-hidden">
            <main
              id="root-outlet"
              className="h-full relative overflow-auto bg-background rounded-lg border border-border"
            >
              <Outlet />
            </main>
          </div>
        </div>
      )}
      {/* 
      {isAuthenticated && config?.APP_MODE === "oss" && consentFormIsOpen && (
        <AnalyticsConsentFormModal
          onClose={() => {
            setConsentFormIsOpen(false);
          }}
        />
      )} */}

      {/* {isAuthenticated &&
        config?.FEATURE_FLAGS.ENABLE_BILLING &&
        config?.APP_MODE === "saas" &&
        settings?.IS_NEW_USER && <SetupPaymentModal />} */}
    </div>
  );
}

'''
## frontend\src\routes\_oh._index\route.tsx:-
'''
import React from "react";
import { HeroHeading } from "#/components/shared/hero-heading";
import { TaskForm } from "#/components/shared/task-form";
import { SuggestionPill } from "#/components/features/suggestions/SuggestionPill";
import { GitHubRepositoriesSuggestionBox } from "#/components/features/github/github-repositories-suggestion-box";
import { Footer } from "#/components/shared/footer"; // Add this import
import { useAuth } from "#/context/auth-context";

const suggestions = [
  "Build an app to view pull requests",
  "Build a todo list application", 
  "Make a space invaders game",
];

function Home() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const { user } = useAuth();
  const [text, setText] = React.useState("");

  const handleSuggestionClick = (suggestion: string) => {
    setText(suggestion);
  };

  return (
    <div
      data-testid="home-screen"
      className="flex flex-col items-center justify-between h-full px-4 bg-background"
    >
      {/* Main content area */}
      <div className="flex-grow flex flex-col items-center justify-center w-full">
        <HeroHeading />
        <div className="w-full max-w-5xl flex flex-col items-center gap-4 mt-8">
          <TaskForm ref={formRef} text={text} onTextChange={setText} />

          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {suggestions.map((suggestion) => (
              <SuggestionPill
                key={suggestion}
                suggestion={suggestion}
                onClick={handleSuggestionClick}
              />
            ))}
          </div>

          <div className="w-full max-w-sm mx-auto mt-4">
            <GitHubRepositoriesSuggestionBox
              handleSubmit={() => formRef.current?.requestSubmit()}
              user={user}
            />
          </div>
        </div>
      </div>

      {/* Footer - only on main page */}
      <div className="w-full max-w-5xl">
        <Footer />
      </div>
    </div>
  );
}

export default Home;
'''
## frontend\src\components\shared\task-form.tsx:-
'''
import React from "react";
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

interface TaskFormProps {
  ref: React.RefObject<HTMLFormElement | null>;
  text: string;
  onTextChange: (text: string) => void;
}

export function TaskForm({ ref, text, onTextChange }: TaskFormProps) {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { user } = useAuth();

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
      resetEnhancer(); // Reset enhancement state after submission
    }
  };

  const handleImageUpload = async (imageFiles: File[]) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const promises = imageFiles.map(convertImageToBase64);
    const base64Images = await Promise.all(promises);
    base64Images.forEach((base64) => {
      dispatch(addFile(base64));
    });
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

  // Helper function to get tooltip text for enhancement button
  const getEnhancementTooltip = () => {
    if (!isAuthenticated) return "Sign in to enhance prompts";
    if (enhancingPrompt) return "Enhancing prompt...";
    if (isPromptTooShort && text.trim())
      return "This prompt is too short to enhance";
    return "Enhance prompt with AI";
  };

  // Helper function to get placeholder text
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
              onImagePaste={handleImageUpload}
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
            <div className="flex items-center gap-1 p-3">
              <div className="flex items-end gap-1">
                {/* This is where v0 has its left side buttons. We leave it empty. */}
              </div>
              <div className="ml-auto flex items-center gap-1">
                {/* Enhancement button - only show when prompt hasn't been enhanced */}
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

                {/* Undo button with v0 styling - only show when prompt has been enhanced */}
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

                <UploadImageInput
                  onUpload={handleImageUpload}
                  label={<AttachImageLabel />}
                  className={iconButtonClass}
                  disabled={isPending || !isAuthenticated || enhancingPrompt}
                />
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

'''
## frontend\src\components\features\images\upload-image-input.tsx:-
'''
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
'''
## frontend\src\routes\_oh.app\route.tsx:-
'''
/// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { DiGit } from "react-icons/di";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import { clearJupyter } from "#/state/jupyter-slice";
import { clearMetrics } from "#/state/metrics-slice";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
import { useEndSession } from "#/hooks/use-end-session";
import { useSettings } from "#/hooks/query/use-settings";
import { clearFiles, clearInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useAuth } from "#/context/auth-context"; // Import the auth context
import { useUserConversation } from '#/hooks/query/use-user-conversation';
import { Workspace } from '#/components/features/workspace/Workspace';

function AppContent() {
  useConversationConfig();
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const { conversationId } = useConversation();
  const { data: conversation, isFetched } = useUserConversation(
    conversationId || null,
  );
  const { initialPrompt, files } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const navigate = useNavigate();

  // Get authentication state and user information
  const { user, isLoading: isAuthLoading } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);

  const secrets = React.useMemo(
    // secrets to filter go here
    () => [].filter((secret) => secret !== null),
    [],
  );

  const Terminal = React.useMemo(
    () => React.lazy(() => import("#/components/features/terminal/terminal")),
    [],
  );

  // Check authentication and redirect if needed
  React.useEffect(() => {
    if (!isAuthLoading && !user) {
      console.info("User not authenticated, redirecting to home page");
      displayErrorToast("Please sign in to access this page");
      navigate("/");
    }
  }, [user, isAuthLoading, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    console.log("🔍 Clearing state for new conversation:", conversationId);
    
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    dispatch(clearMetrics());
    
    if (conversationId && (initialPrompt || files.length > 0)) {
      dispatch(
        addUserMessage({
          content: initialPrompt || "",
          imageUrls: files || [],
          timestamp: new Date().toISOString(),
          pending: true,
        }),
      );
      dispatch(clearInitialPrompt());
      dispatch(clearFiles());
    }
  }, [conversationId, dispatch, initialPrompt, files]);

  useEffectOnce(() => {
    console.log("🔍 Initial mount - clearing all state");
    
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    dispatch(clearMetrics());
  });

  function handleResize() {
    setWidth(window.innerWidth);
  }

  React.useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    isOpen: securityModalIsOpen,
    onOpen: onSecurityModalOpen,
    onOpenChange: onSecurityModalOpenChange,
  } = useDisclosure();

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="h-full w-full">
          <ChatInterface />
        </div>
      );
    }
    return (
      <div className="h-full w-full flex gap-6">
        <ResizablePanel
          orientation={Orientation.HORIZONTAL}
          className="h-full flex-1"
          initialSize={width * 0.35}
          firstClassName="h-full"
          secondClassName="h-full"
          firstChild={<ChatInterface />}
          secondChild={<Workspace Terminal={Terminal} secrets={secrets} />}
        />
      </div>
    );
  }

  // If authentication is loading, show a loading state
  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // Pass the user ID to the WebSocket provider
  return (
    <WsClientProvider conversationId={conversationId} userId={user.id}>
      <EventHandler>
        <div data-testid="app-route" className="absolute inset-0 bg-black flex flex-col">
          <div className="flex-1 min-h-0">{renderMain()}</div>
        </div>
      </EventHandler>
    </WsClientProvider>
  );
}

function App() {
  return (
    <ConversationProvider>
      <AppContent />
    </ConversationProvider>
  );
}

export default App;
'''
## frontend\src\components\features\chat\chat-interface.tsx:-
'''
// frontend/src/components/features/chat/chat-interface.tsx

import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import {
  addUserMessage,
  updatePlanStatus,
  updateAPIValuesStatus,
} from "#/state/chat-slice";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages, shouldDisableChatInput } from "./messages";
import { ActionSuggestions } from "./action-suggestions";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { Controls } from "../controls/controls";

function getEntryPoint(
  hasRepository: boolean | null,
  hasImportedProjectZip: boolean | null,
): string {
  if (hasRepository) return "github";
  if (hasImportedProjectZip) return "zip";
  return "direct";
}

const ScrollToBottomButtonV0 = ({ onClick }: { onClick: () => void }) => (
  <button
    className="animate-bounce shadow-lg bg-background hover:bg-muted flex size-7 items-center justify-center rounded-full text-muted-foreground drop-shadow-md"
    type="button"
    onClick={onClick}
  >
    <svg
      width="15"
      height="15"
      viewBox="0 0 15 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="size-5"
    >
      <path
        d="M3.13523 6.15803C3.3241 5.95657 3.64052 5.94637 3.84197 6.13523L7.5 9.56464L11.158 6.13523C11.3595 5.94637 11.6759 5.95657 11.8648 6.15803C12.0536 6.35949 12.0434 6.67591 11.842 6.86477L7.84197 10.6148C7.64964 10.7951 7.35036 10.7951 7.15803 10.6148L3.15803 6.86477C2.95657 6.67591 2.94637 6.35949 3.13523 6.15803Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  </button>
);

export function ChatInterface() {
  const { send, isLoadingMessages } = useWsClient();
  const dispatch = useDispatch();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { scrollDomToBottom, onChatBodyScroll, hitBottom } =
    useScrollToBottom(scrollRef);

  const { messages } = useSelector((state: RootState) => state.chat);
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const [feedbackPolarity, setFeedbackPolarity] = React.useState<
    "positive" | "negative"
  >("positive");
  const [feedbackModalIsOpen, setFeedbackModalIsOpen] = React.useState(false);
  const [messageToSend, setMessageToSend] = React.useState<string | null>(null);
  
  const { selectedRepository, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();

  // Add plan handling functions
  const handlePlanConfirm = (messageId: string) => {
    dispatch(updatePlanStatus({ messageId, status: 'confirmed' }));
    send({
      type: "plan_response",
      messageId,
      response: "confirmed"
    });
  };

  const handlePlanReject = (messageId: string, feedback: string) => {
    dispatch(updatePlanStatus({ messageId, status: 'rejected', feedback }));
    send({
      type: "plan_response",
      messageId,
      response: "rejected",
      feedback
    });
  };

  // Add API values handling function
  const handleAPIValuesSubmit = (messageId: string, values: Record<string, string>) => {
    dispatch(updateAPIValuesStatus({ messageId, status: 'submitted', values }));
    send({
      type: "api_values_response",
      messageId,
      values
    });
  };

  // Check if input should be disabled due to pending plan ONLY
  const hasPendingPlan = shouldDisableChatInput(messages);

  // Original disabled conditions + plan pending check (API values no longer block)
  const isInputDisabled =
    curAgentState === AgentState.LOADING ||
    curAgentState === AgentState.AWAITING_USER_CONFIRMATION ||
    hasPendingPlan; // Only plans block input now

  const handleSendMessage = async (content: string, files: File[]) => {
    if (messages.length === 0) {
      posthog.capture("initial_query_submitted", {
        entry_point: getEntryPoint(
          selectedRepository !== null,
          importedProjectZip !== null,
        ),
        query_character_length: content.length,
        uploaded_zip_size: importedProjectZip?.length,
      });
    } else {
      posthog.capture("user_message_sent", {
        session_message_count: messages.length,
        current_message_length: content.length,
      });
    }
    const promises = files.map((file) => convertImageToBase64(file));
    const imageUrls = await Promise.all(promises);

    const timestamp = new Date().toISOString();
    const pending = true;
    dispatch(addUserMessage({ content, imageUrls, timestamp, pending }));
    send(createChatMessage(content, imageUrls, timestamp));
    setMessageToSend(null);
  };

  const handleStop = () => {
    posthog.capture("stop_button_clicked");
    send(generateAgentStateChangeEvent(AgentState.STOPPED));
  };

  const onClickShareFeedbackActionButton = async (
    polarity: "positive" | "negative",
  ) => {
    setFeedbackModalIsOpen(true);
    setFeedbackPolarity(polarity);
  };

  const onClickExportTrajectoryButton = () => {
    if (!params.conversationId) {
      displayErrorToast("ConversationId unknown, cannot download trajectory");
      return;
    }

    getTrajectory(params.conversationId, {
      onSuccess: async (data) => {
        await downloadTrajectory(
          params.conversationId ?? "unknown",
          data.trajectory,
        );
      },
      onError: (error) => {
        displayErrorToast(error.message);
      },
    });
  };

  const isWaitingForUserInput =
    curAgentState === AgentState.AWAITING_USER_INPUT ||
    curAgentState === AgentState.FINISHED;

  return (
    <div className="h-full flex flex-col bg-background rounded-xl border border-border overflow-hidden">
      {/* Use the redesigned Controls component as the header */}
      <Controls />

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        onScroll={(e) => onChatBodyScroll(e.currentTarget)}
        className="custom-scrollbar flex flex-col grow overflow-y-auto overflow-x-hidden px-2 pt-4 gap-2 fast-smooth-scroll"
      >
        {isLoadingMessages && (
          <div className="flex justify-center">
            <LoadingSpinner size="small" />
          </div>
        )}

        {!isLoadingMessages && (
          <Messages
            messages={messages}
            isAwaitingUserConfirmation={
              curAgentState === AgentState.AWAITING_USER_CONFIRMATION
            }
            onPlanConfirm={handlePlanConfirm}
            onPlanReject={handlePlanReject}
            onAPIValuesSubmit={handleAPIValuesSubmit}
          />
        )}

        {isWaitingForUserInput && (
          <ActionSuggestions
            onSuggestionsClick={(value) => handleSendMessage(value, [])}
          />
        )}
      </div>

      {/* Input Area */}
      <div className="flex flex-col gap-1 px-2 pb-1">
        <div className="flex justify-between relative h-7 items-center">
          <TrajectoryActions
            onPositiveFeedback={() =>
              onClickShareFeedbackActionButton("positive")
            }
            onNegativeFeedback={() =>
              onClickShareFeedbackActionButton("negative")
            }
            onExportTrajectory={() => onClickExportTrajectoryButton()}
          />
          <div className="absolute left-1/2 transform -translate-x-1/2">
            {curAgentState === AgentState.RUNNING && <TypingIndicator />}
          </div>
        </div>
        <div className="relative">
          {!hitBottom && (
            <div className="absolute inset-x-0 -top-10 z-10 flex justify-center">
              <ScrollToBottomButtonV0 onClick={scrollDomToBottom} />
            </div>
          )}
          <InteractiveChatBox
            onSubmit={handleSendMessage}
            onStop={handleStop}
            isDisabled={isInputDisabled}
            mode={curAgentState === AgentState.RUNNING ? "stop" : "submit"}
            value={messageToSend ?? undefined}
            onChange={setMessageToSend}
            placeholder={hasPendingPlan ? "Please approve or reject the plan above to continue..." : undefined}
          />
        </div>
        <p className="text-center text-xs text-muted-foreground py-1">
          Kooder may make mistakes. Please use with discretion.
        </p>
      </div>

      <FeedbackModal
        isOpen={feedbackModalIsOpen}
        onClose={() => setFeedbackModalIsOpen(false)}
        polarity={feedbackPolarity}
      />
    </div>
  );
}
'''
## frontend\src\hooks\mutation\use-create-conversation.ts:-
'''
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import posthog from "posthog-js";
import { useDispatch, useSelector } from "react-redux";
import OpenHands from "#/api/open-hands";
import { setInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";

export const useCreateConversation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Extract selectedBranch along with other values
  const { selectedRepository, selectedBranch, files, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  return useMutation({
    mutationFn: async (variables: { q?: string }) => {
      if (variables.q) dispatch(setInitialPrompt(variables.q));

      console.log('Selected branch:', selectedBranch);
      // Pass selectedBranch as the second parameter
      return OpenHands.createConversation(
        selectedRepository || undefined,
        selectedBranch || undefined,  // Pass selected branch here
        variables.q,
        files,
        undefined, // No replay JSON
      );
    },
    onSuccess: async ({ conversation_id: conversationId }, { q }) => {
      posthog.capture("initial_query_submitted", {
        entry_point: "task_form",
        query_character_length: q?.length,
        has_repository: !!selectedRepository,
        has_branch: !!selectedBranch,  // Track branch selection
        has_files: files.length > 0,
      });
      await queryClient.invalidateQueries({
        queryKey: ["user", "conversations"],
      });
      navigate(`/conversations/${conversationId}`);
    },
  });
};
'''
## frontend\src\components\features\images\thumbnail.tsx:-
'''
import { cn } from "#/utils/utils";

interface ThumbnailProps {
  src: string;
  size?: "small" | "large";
}

export function Thumbnail({ src, size = "small" }: ThumbnailProps) {
  return (
    <img
      role="img"
      alt=""
      src={src}
      className={cn(
        "rounded object-cover",
        size === "small" && "w-[62px] h-[62px]",
        size === "large" && "w-[100px] h-[100px]",
      )}
    />
  );
}

'''
## frontend\src\components\features\images\image-preview.tsx:-
'''
import { RemoveButton } from "#/components/shared/buttons/remove-button";
import { Thumbnail } from "./thumbnail";

interface ImagePreviewProps {
  src: string;
  onRemove?: () => void;
  size?: "small" | "large";
}

export function ImagePreview({
  src,
  onRemove,
  size = "small",
}: ImagePreviewProps) {
  return (
    <div data-testid="image-preview" className="relative w-fit shrink-0">
      <Thumbnail src={src} size={size} />
      {onRemove && <RemoveButton onClick={onRemove} />}
    </div>
  );
}

'''
## frontend\src\components\features\images\image-carousel.tsx:-
'''
import React from "react";
import { ChevronLeft } from "#/assets/chevron-left";
import { ChevronRight } from "#/assets/chevron-right";
import { ImagePreview } from "./image-preview";
import { cn } from "#/utils/utils";

interface ImageCarouselProps {
  size: "small" | "large";
  images: string[];
  onRemove?: (index: number) => void;
}

export function ImageCarousel({
  size = "small",
  images,
  onRemove,
}: ImageCarouselProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = React.useState(false);
  const [isAtStart, setIsAtStart] = React.useState(true);
  const [isAtEnd, setIsAtEnd] = React.useState(false);

  React.useEffect(() => {
    const scrollContainer = scrollContainerRef.current;

    if (scrollContainer) {
      const hasScroll =
        scrollContainer.scrollWidth > scrollContainer.clientWidth;
      setIsScrollable(hasScroll);
    }
  }, [images]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const scrollContainer = event.currentTarget;
    setIsAtStart(scrollContainer.scrollLeft === 0);
    setIsAtEnd(
      scrollContainer.scrollLeft + scrollContainer.clientWidth >=
        scrollContainer.scrollWidth - 1 // buffer for precision issues
    );
  };

  return (
    <div data-testid="image-carousel" className="relative">
      {isScrollable && (
        <div className="absolute right-full transform top-1/2 -translate-y-1/2 text-muted-foreground">
          <ChevronLeft active={!isAtStart} />
        </div>
      )}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={cn(
          "flex overflow-x-auto",
          size === "small" && "gap-2",
          size === "large" && "gap-4",
        )}
      >
        {images.map((src, index) => (
          <ImagePreview
            key={index}
            size={size}
            src={src}
            onRemove={onRemove && (() => onRemove(index))}
          />
        ))}
      </div>
      {isScrollable && (
        <div className="absolute left-full transform top-1/2 -translate-y-1/2 text-muted-foreground">
          <ChevronRight active={!isAtEnd} />
        </div>
      )}
    </div>
  );
}
'''
## frontend\src\components\features\images\attach-image-label.tsx:-
'''
import Clip from "#/icons/clip.svg?react";

export function AttachImageLabel() {
  return <Clip className="h-4 w-4" />;
}
'''
## frontend\src\utils\convert-image-to-base-64.ts:-
'''
export const convertImageToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

'''
==========================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================

Now, before we proceed to implement the solution that you recommended, information about the system that I use it now, this is an open source app and I forked and now I build my own version and they update it daily and i'll give you their code to understand if they solve the problem or still similar to me.
Instructions:-
1. To have a clear overview ask me about any missing files you need to inspec.

# File:-
## frontend/src/components/features/images/upload-image-input.tsx:-
'''
import Clip from "#/icons/clip.svg?react";

interface UploadImageInputProps {
  onUpload: (files: File[]) => void;
  label?: React.ReactNode;
}

export function UploadImageInput({ onUpload, label }: UploadImageInputProps) {
  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      onUpload(Array.from(event.target.files));
    }
  };

  return (
    <label className="cursor-pointer py-[10px]">
      {label || <Clip data-testid="default-label" width={24} height={24} />}
      <input
        data-testid="upload-image-input"
        type="file"
        multiple
        hidden
        onChange={handleUpload}
      />
    </label>
  );
}

'''
## frontend/src/components/features/chat/chat-interface.tsx:-
'''
import { useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { isOpenHandsAction } from "#/types/core/guards";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages } from "./messages";
import { ChatSuggestions } from "./chat-suggestions";
import { ActionSuggestions } from "./action-suggestions";
import { ScrollProvider } from "#/context/scroll-context";

import { ScrollToBottomButton } from "#/components/shared/buttons/scroll-to-bottom-button";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useOptimisticUserMessage } from "#/hooks/use-optimistic-user-message";
import { useWSErrorMessage } from "#/hooks/use-ws-error-message";
import { ErrorMessageBanner } from "./error-message-banner";
import { shouldRenderEvent } from "./event-content-helpers/should-render-event";
import { useUploadFiles } from "#/hooks/mutation/use-upload-files";
import { useConfig } from "#/hooks/query/use-config";
import { validateFiles } from "#/utils/file-validation";

function getEntryPoint(
  hasRepository: boolean | null,
  hasReplayJson: boolean | null,
): string {
  if (hasRepository) return "github";
  if (hasReplayJson) return "replay";
  return "direct";
}

export function ChatInterface() {
  const { getErrorMessage } = useWSErrorMessage();
  const { send, isLoadingMessages, parsedEvents } = useWsClient();
  const { setOptimisticUserMessage, getOptimisticUserMessage } =
    useOptimisticUserMessage();
  const { t } = useTranslation();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const {
    scrollDomToBottom,
    onChatBodyScroll,
    hitBottom,
    autoScroll,
    setAutoScroll,
    setHitBottom,
  } = useScrollToBottom(scrollRef);
  const { data: config } = useConfig();

  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const [feedbackPolarity, setFeedbackPolarity] = React.useState<
    "positive" | "negative"
  >("positive");
  const [feedbackModalIsOpen, setFeedbackModalIsOpen] = React.useState(false);
  const [messageToSend, setMessageToSend] = React.useState<string | null>(null);
  const { selectedRepository, replayJson } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();
  const { mutateAsync: uploadFiles } = useUploadFiles();

  const optimisticUserMessage = getOptimisticUserMessage();
  const errorMessage = getErrorMessage();

  const events = parsedEvents.filter(shouldRenderEvent);

  // Check if there are any substantive agent actions (not just system messages)
  const hasSubstantiveAgentActions = React.useMemo(
    () =>
      parsedEvents.some(
        (event) =>
          isOpenHandsAction(event) &&
          event.source === "agent" &&
          event.action !== "system",
      ),
    [parsedEvents],
  );

  const handleSendMessage = async (
    content: string,
    originalImages: File[],
    originalFiles: File[],
  ) => {
    // Create mutable copies of the arrays
    const images = [...originalImages];
    const files = [...originalFiles];
    if (events.length === 0) {
      posthog.capture("initial_query_submitted", {
        entry_point: getEntryPoint(
          selectedRepository !== null,
          replayJson !== null,
        ),
        query_character_length: content.length,
        replay_json_size: replayJson?.length,
      });
    } else {
      posthog.capture("user_message_sent", {
        session_message_count: events.length,
        current_message_length: content.length,
      });
    }

    // Validate file sizes before any processing
    const allFiles = [...images, ...files];
    const validation = validateFiles(allFiles);

    if (!validation.isValid) {
      displayErrorToast(`Error: ${validation.errorMessage}`);
      return; // Stop processing if validation fails
    }

    const promises = images.map((image) => convertImageToBase64(image));
    const imageUrls = await Promise.all(promises);

    const timestamp = new Date().toISOString();

    const { skipped_files: skippedFiles, uploaded_files: uploadedFiles } =
      files.length > 0
        ? await uploadFiles({ conversationId: params.conversationId!, files })
        : { skipped_files: [], uploaded_files: [] };

    skippedFiles.forEach((f) => displayErrorToast(f.reason));

    const filePrompt = `${t("CHAT_INTERFACE$AUGMENTED_PROMPT_FILES_TITLE")}: ${uploadedFiles.join("\n\n")}`;
    const prompt =
      uploadedFiles.length > 0 ? `${content}\n\n${filePrompt}` : content;

    send(createChatMessage(prompt, imageUrls, uploadedFiles, timestamp));
    setOptimisticUserMessage(content);
    setMessageToSend(null);
  };

  const handleStop = () => {
    posthog.capture("stop_button_clicked");
    send(generateAgentStateChangeEvent(AgentState.STOPPED));
  };

  const onClickShareFeedbackActionButton = async (
    polarity: "positive" | "negative",
  ) => {
    setFeedbackModalIsOpen(true);
    setFeedbackPolarity(polarity);
  };

  const onClickExportTrajectoryButton = () => {
    if (!params.conversationId) {
      displayErrorToast(t(I18nKey.CONVERSATION$DOWNLOAD_ERROR));
      return;
    }

    getTrajectory(params.conversationId, {
      onSuccess: async (data) => {
        await downloadTrajectory(
          params.conversationId ?? t(I18nKey.CONVERSATION$UNKNOWN),
          data.trajectory,
        );
      },
      onError: () => {
        displayErrorToast(t(I18nKey.CONVERSATION$DOWNLOAD_ERROR));
      },
    });
  };

  const isWaitingForUserInput =
    curAgentState === AgentState.AWAITING_USER_INPUT ||
    curAgentState === AgentState.FINISHED;

  // Create a ScrollProvider with the scroll hook values
  const scrollProviderValue = {
    scrollRef,
    autoScroll,
    setAutoScroll,
    scrollDomToBottom,
    hitBottom,
    setHitBottom,
    onChatBodyScroll,
  };

  return (
    <ScrollProvider value={scrollProviderValue}>
      <div className="h-full flex flex-col justify-between">
        {!hasSubstantiveAgentActions &&
          !optimisticUserMessage &&
          !events.some(
            (event) => isOpenHandsAction(event) && event.source === "user",
          ) && <ChatSuggestions onSuggestionsClick={setMessageToSend} />}
        {/* Note: We only hide chat suggestions when there's a user message */}

        <div
          ref={scrollRef}
          onScroll={(e) => onChatBodyScroll(e.currentTarget)}
          className="scrollbar scrollbar-thin scrollbar-thumb-gray-400 scrollbar-thumb-rounded-full scrollbar-track-gray-800 hover:scrollbar-thumb-gray-300 flex flex-col grow overflow-y-auto overflow-x-hidden px-4 pt-4 gap-2 fast-smooth-scroll"
        >
          {isLoadingMessages && (
            <div className="flex justify-center">
              <LoadingSpinner size="small" />
            </div>
          )}

          {!isLoadingMessages && (
            <Messages
              messages={events}
              isAwaitingUserConfirmation={
                curAgentState === AgentState.AWAITING_USER_CONFIRMATION
              }
            />
          )}

          {isWaitingForUserInput &&
            hasSubstantiveAgentActions &&
            !optimisticUserMessage && (
              <ActionSuggestions
                onSuggestionsClick={(value) => handleSendMessage(value, [], [])}
              />
            )}
        </div>

        <div className="flex flex-col gap-[6px] px-4 pb-4">
          <div className="flex justify-between relative">
            <TrajectoryActions
              onPositiveFeedback={() =>
                onClickShareFeedbackActionButton("positive")
              }
              onNegativeFeedback={() =>
                onClickShareFeedbackActionButton("negative")
              }
              onExportTrajectory={() => onClickExportTrajectoryButton()}
              isSaasMode={config?.APP_MODE === "saas"}
            />

            <div className="absolute left-1/2 transform -translate-x-1/2 bottom-0">
              {curAgentState === AgentState.RUNNING && <TypingIndicator />}
            </div>

            {!hitBottom && <ScrollToBottomButton onClick={scrollDomToBottom} />}
          </div>

          {errorMessage && <ErrorMessageBanner message={errorMessage} />}

          <InteractiveChatBox
            onSubmit={handleSendMessage}
            onStop={handleStop}
            isDisabled={
              curAgentState === AgentState.LOADING ||
              curAgentState === AgentState.AWAITING_USER_CONFIRMATION
            }
            mode={curAgentState === AgentState.RUNNING ? "stop" : "submit"}
            value={messageToSend ?? undefined}
            onChange={setMessageToSend}
          />
        </div>

        {config?.APP_MODE !== "saas" && (
          <FeedbackModal
            isOpen={feedbackModalIsOpen}
            onClose={() => setFeedbackModalIsOpen(false)}
            polarity={feedbackPolarity}
          />
        )}
      </div>
    </ScrollProvider>
  );
}

'''
## frontend/src/utils/convert-image-to-base-64.ts:-
'''
export const convertImageToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

'''
## frontend/src/components/features/images/upload-image-input.tsx:-
'''
import Clip from "#/icons/clip.svg?react";

interface UploadImageInputProps {
  onUpload: (files: File[]) => void;
  label?: React.ReactNode;
}

export function UploadImageInput({ onUpload, label }: UploadImageInputProps) {
  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      onUpload(Array.from(event.target.files));
    }
  };

  return (
    <label className="cursor-pointer py-[10px]">
      {label || <Clip data-testid="default-label" width={24} height={24} />}
      <input
        data-testid="upload-image-input"
        type="file"
        multiple
        hidden
        onChange={handleUpload}
      />
    </label>
  );
}

'''
## frontend/src/components/features/images/thumbnail.tsx:-
'''
import { cn } from "#/utils/utils";

interface ThumbnailProps {
  src: string;
  size?: "small" | "large";
}

export function Thumbnail({ src, size = "small" }: ThumbnailProps) {
  return (
    <img
      role="img"
      alt=""
      src={src}
      className={cn(
        "rounded-sm object-cover",
        size === "small" && "w-[62px] h-[62px]",
        size === "large" && "w-[100px] h-[100px]",
      )}
    />
  );
}

'''
## frontend/src/components/features/images/image-preview.tsx:-
'''
import { RemoveButton } from "#/components/shared/buttons/remove-button";
import { Thumbnail } from "./thumbnail";

interface ImagePreviewProps {
  src: string;
  onRemove?: () => void;
  size?: "small" | "large";
}

export function ImagePreview({
  src,
  onRemove,
  size = "small",
}: ImagePreviewProps) {
  return (
    <div data-testid="image-preview" className="relative w-fit shrink-0">
      <Thumbnail src={src} size={size} />
      {onRemove && (
        <RemoveButton
          onClick={onRemove}
          className="absolute right-[3px] top-[3px]"
        />
      )}
    </div>
  );
}

'''
## frontend/src/components/features/images/image-carousel.tsx:-
'''
import React from "react";
import { ChevronLeft } from "#/assets/chevron-left";
import { ChevronRight } from "#/assets/chevron-right";
import { ImagePreview } from "./image-preview";
import { cn } from "#/utils/utils";

interface ImageCarouselProps {
  size: "small" | "large";
  images: string[];
  onRemove?: (index: number) => void;
}

export function ImageCarousel({
  size = "small",
  images,
  onRemove,
}: ImageCarouselProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = React.useState(false);
  const [isAtStart, setIsAtStart] = React.useState(true);
  const [isAtEnd, setIsAtEnd] = React.useState(false);

  React.useEffect(() => {
    const scrollContainer = scrollContainerRef.current;

    if (scrollContainer) {
      const hasScroll =
        scrollContainer.scrollWidth > scrollContainer.clientWidth;
      setIsScrollable(hasScroll);
    }
  }, [images]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const scrollContainer = event.currentTarget;
    setIsAtStart(scrollContainer.scrollLeft === 0);
    setIsAtEnd(
      scrollContainer.scrollLeft + scrollContainer.clientWidth ===
        scrollContainer.scrollWidth,
    );
  };

  return (
    <div data-testid="image-carousel" className="relative">
      {isScrollable && (
        <div className="absolute right-full transform top-1/2 -translate-y-1/2">
          <ChevronLeft active={!isAtStart} />
        </div>
      )}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={cn(
          "flex overflow-x-auto",
          size === "small" && "gap-2",
          size === "large" && "gap-4",
        )}
      >
        {images.map((src, index) => (
          <ImagePreview
            key={index}
            size={size}
            src={src}
            onRemove={onRemove ? () => onRemove?.(index) : undefined}
          />
        ))}
      </div>
      {isScrollable && (
        <div className="absolute left-full transform top-1/2 -translate-y-1/2">
          <ChevronRight active={!isAtEnd} />
        </div>
      )}
    </div>
  );
}

'''
## frontend/src/components/features/images/attach-image-label.tsx:-
'''
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import Clip from "#/icons/clip.svg?react";

export function AttachImageLabel() {
  const { t } = useTranslation();
  return (
    <div className="flex self-start items-center text-[#A3A3A3] text-xs leading-[18px] -tracking-[0.08px] cursor-pointer">
      <Clip width={16} height={16} />
      {t(I18nKey.LANDING$ATTACH_IMAGES)}
    </div>
  );
}

'''
## RRRRRRRRRRRRRRRRRRr:-
'''

'''
## RRRRRRRRRRRRRRRRRRr:-
'''

'''
## RRRRRRRRRRRRRRRRRRr:-
'''

'''