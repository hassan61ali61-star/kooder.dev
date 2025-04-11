/* eslint-disable no-lonely-if */
/* eslint-disable prettier/prettier */
// src/hooks/use-github-token.ts
import { useEffect } from 'react';
import { useAuth } from '#/context/auth-context';
import { openHands } from '#/api/open-hands-axios';

export function useGithubToken() {
  const { githubProviderToken } = useAuth();
  
  useEffect(() => {
    if (githubProviderToken) {
      console.log("[useGithubToken] Setting X-GitHub-Token header");
      openHands.defaults.headers.common["X-GitHub-Token"] = githubProviderToken;
    } else {
      if (openHands.defaults.headers.common["X-GitHub-Token"]) {
        delete openHands.defaults.headers.common["X-GitHub-Token"];
      }
    }
    
    return () => {
      if (openHands.defaults.headers.common["X-GitHub-Token"]) {
        delete openHands.defaults.headers.common["X-GitHub-Token"];
      }
    };
  }, [githubProviderToken]);
}