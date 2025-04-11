/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/types/github.d.ts
 * Action: REPLACE
 * Changes: [Allowed stargazers_count AND link_header to be null]
 */

// This definition should ideally align with or reuse the one in open-hands.types.ts
// Or potentially be removed if open-hands.types.ts becomes the single source of truth.
// For now, we align the problematic fields.

interface GitHubErrorReponse {
  message: string;
  documentation_url: string;
  status: number;
}

interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  company: string | null;
  name: string | null;
  email: string | null;
}

interface GitHubRepository {
  id: number;
  full_name: string;
  // CHANGE 1: Allow null for stargazers_count
  stargazers_count?: number | null;
  // CHANGE 2: Allow null for link_header
  link_header?: string | null;
  // Add other relevant fields from open-hands.types.ts if this definition is widely used
  html_url?: string;
  description?: string | null;
}

interface GitHubCommit {
  html_url: string;
  sha: string;
  commit: {
    author: {
      date: string; // ISO 8601
    };
  };
}

interface GithubAppInstallation {
  installations: { id: number }[];
}