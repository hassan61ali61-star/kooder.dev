import React from "react";
import { HeroHeading } from "#/components/shared/hero-heading";
import { TaskForm } from "#/components/shared/task-form";
import { SuggestionPill } from "#/components/features/suggestions/SuggestionPill";
import { GitHubRepositoriesSuggestionBox } from "#/components/features/github/github-repositories-suggestion-box";
import { Footer } from "#/components/shared/footer"; // Add this import
import { useAuth } from "#/context/auth-context";
import { t0, dt, diag } from "#/utils/diag";
import { useSettings } from "#/hooks/query/use-settings";

const suggestions = [
  "Build an app to view pull requests",
  "Build a todo list application", 
  "Make a space invaders game",
];

function Home() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const { user } = useAuth();
  const [text, setText] = React.useState("");
  const { data: settings } = useSettings();
  const [repoValidationError, setRepoValidationError] = React.useState(false);

  // Track first screen ready
  React.useEffect(() => {
    const start = t0();
    const timer = setTimeout(() => {
      diag("firstScreenReady", { ms: dt(start), route: "home" });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSuggestionClick = (suggestion: string) => {
    setText(suggestion);
  };
  
  // Check if Existing project is selected
  const isExistingProject = settings?.MODE === 'EP';

  // Clear error when user interacts with the repo selector
  React.useEffect(() => {
    if (repoValidationError) {
      const timer = setTimeout(() => setRepoValidationError(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [repoValidationError]);

  return (
    <div
      data-testid="home-screen"
      className="flex flex-col items-center justify-between h-full px-4 bg-background"
    >
      {/* Main content area */}
      <div className="flex-grow flex flex-col items-center justify-center w-full">
        <HeroHeading />
        <div className="w-full max-w-5xl flex flex-col items-center gap-4 mt-8">
          <TaskForm 
            ref={formRef} 
            text={text} 
            onTextChange={setText}
            onRepoValidationError={() => setRepoValidationError(true)}
          />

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
            {/* "Required" indicator when Existing project is selected */}
            {isExistingProject && (
              <div className="flex items-center gap-2 mb-2 text-sm">
                <span className="text-gray-400">Open a Repo</span>
                <span className="text-blue-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  Required
                </span>
              </div>
            )}
            
            {/* Enhanced visual feedback container */}
            <div className={`transition-all duration-300 ${
              repoValidationError
                ? 'ring-2 ring-red-500 shadow-lg shadow-red-500/50 rounded-lg p-2 animate-pulse'
                : isExistingProject 
                  ? 'ring-2 ring-blue-400 shadow-lg shadow-blue-500/50 rounded-lg p-2' 
                  : ''
            }`}>
              <GitHubRepositoriesSuggestionBox
                handleSubmit={() => formRef.current?.requestSubmit()}
                user={user}
              />
            </div>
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