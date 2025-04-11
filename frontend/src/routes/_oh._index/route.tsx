/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/_oh._index/route.tsx
 * Action: UPDATE
 * Changes: [Replaced useGitHubUser with useAuth][Removed useGitHubAuthUrl][Passed Supabase user to GitHubRepositoriesSuggestionBox]
 */

import React from "react";
import { useConfig } from "#/hooks/query/use-config";
import { GitHubRepositoriesSuggestionBox } from "#/components/features/github/github-repositories-suggestion-box";
import { HeroHeading } from "#/components/shared/hero-heading";
import { TaskForm } from "#/components/shared/task-form";
import { useAuth } from "#/context/auth-context";

function Home() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const { data: config } = useConfig();
  const { user } = useAuth();

  return (
    <div
      data-testid="home-screen"
      className="bg-base-secondary h-full rounded-xl flex flex-col items-center justify-center relative overflow-y-auto px-2"
    >
      <HeroHeading />
      <div className="flex flex-col gap-1 w-full mt-8 md:w-[600px] items-center">
        <div className="flex flex-col gap-2 w-full">
          <TaskForm ref={formRef} />
        </div>

        <div className="flex gap-4 w-full flex-col md:flex-row mt-8">
          <GitHubRepositoriesSuggestionBox
            handleSubmit={() => formRef.current?.requestSubmit()}
            user={user}
          />
        </div>
      </div>
    </div>
  );
}

export default Home;
