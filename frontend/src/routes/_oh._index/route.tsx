/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/_oh._index/route.tsx
 * Action: UPDATE
 * Changes: [Replaced useGitHubUser with useAuth][Removed useGitHubAuthUrl][Passed Supabase user to GitHubRepositoriesSuggestionBox]
 */

import React from "react";
import { GitHubRepositoriesSuggestionBox } from "#/components/features/github/github-repositories-suggestion-box";
import { HeroHeading } from "#/components/shared/hero-heading";
import { TaskForm } from "#/components/shared/task-form";
import { useAuth } from "#/context/auth-context";
import { SuggestionBox } from "#/components/features/suggestions/suggestion-box";
import { SuggestionBubble } from "#/components/features/suggestions/suggestion-bubble";

function Home() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const { user } = useAuth();
  const [text, setText] = React.useState("");

  return (
    <div
      data-testid="home-screen"
      className="flex flex-col items-center justify-center h-full px-4"
    >
      <div className="flex-grow" /> {/* Spacer */}
      <HeroHeading />
      <div className="w-full max-w-5xl flex flex-col items-center gap-4 mt-8">
        <TaskForm ref={formRef} text={text} onTextChange={setText} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-4">
          <GitHubRepositoriesSuggestionBox
            handleSubmit={() => formRef.current?.requestSubmit()}
            user={user}
          />
          <SuggestionBox
            title="Need an idea?"
            content={<SuggestionBubble onSetSuggestion={setText} />}
          />
        </div>
      </div>
      <div className="flex-grow" /> {/* Spacer */}
    </div>
  );
}

export default Home;