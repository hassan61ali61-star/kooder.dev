#!/bin/bash

# Description: Extracts files marked for UPDATE or REPLACE from an embedded XML task description.
# Output: Creates a markdown file with the contents of the found files.
#         Only outputs errors for missing files to stdout/stderr.
# Requirements: grep with PCRE support (-P)

# --- Task Data ---
# The original task description is embedded here using a heredoc.
TASK_DATA=$(cat <<'EOF'
<task_request phase="Phase 1: Frontend Foundation & Basic Auth Flow" task_type="REPLACEMENT">
  <plan_context>
    This phase sets up the foundational Supabase client-side authentication. It involves creating the Supabase client, replacing the existing AuthContext with a Supabase-powered version, wrapping the application, creating a basic login page, integrating JWT with API calls via Axios, implementing Supabase sign-out, and removing old core auth hooks/utils/API methods. User profile data integration and complex UI logic (Header/Sidebar switching, modal) will be handled in subsequent phases.
  </plan_context>
  <objective>
    Initialize Supabase, implement AuthProvider using Supabase, provide signIn/signOut functions, create a basic /login route, inject Supabase JWT into API requests, and remove defunct auth code.
  </objective>
  <actions>
    <action type="CREATE" path="frontend/src/utils/supabaseClient.ts">Initialize and export the Supabase client instance using VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.</action>
    <action type="REPLACE" path="frontend/src/context/auth-context.tsx">Replace the entire content with a new AuthProvider and useAuth hook based on Supabase. It should manage user and session state using supabase.auth.onAuthStateChange, and provide signIn(provider) and signOut() methods interacting with supabase.auth.</action>
    <action type="UPDATE" path="frontend/src/entry.client.tsx">Ensure the root application component (HydratedRouter or similar) is wrapped with the new AuthProvider imported from the updated frontend/src/context/auth-context.tsx.</action>
    <action type="CREATE" path="frontend/src/components/features/login/OAuthButton.tsx">Create a reusable button component for OAuth providers, handling loading state and errors, calling useAuth().signIn. Based on previous implementation example.</action>
    <action type="CREATE" path="frontend/src/components/features/login/GitHubButton.tsx">Create a specific GitHub button using OAuthButton, passing the 'github' provider. Based on previous implementation example.</action>
    <action type="CREATE" path="frontend/src/components/features/login/GitLabButton.tsx">Create a specific GitLab button using OAuthButton, passing the 'gitlab' provider. Based on previous implementation example.</action>
    <action type="CREATE" path="frontend/src/routes/login.tsx">Create a new route component for the '/login' path. It should display the GitHubButton and GitLabButton, allowing users to initiate the Supabase OAuth flow.</action>
    <action type="UPDATE" path="frontend/src/routes.ts">Add a route definition for the new '/login' path, mapping it to the component created in frontend/src/routes/login.tsx.</action>
    <action type="UPDATE" path="frontend/src/api/open-hands-axios.ts">Add an Axios request interceptor. Inside the interceptor, get the current Supabase session (e.g., using supabase.auth.getSession()). If a session and access_token exist, set the 'Authorization' header as 'Bearer ${session.access_token}'. Remove the old setGitHubTokenHeader and removeGitHubTokenHeader functions and their usage.</action>
    <action type="REPLACE" path="frontend/src/hooks/mutation/use-logout.ts">Replace the mutation function with a call to supabase.auth.signOut(). Update onSuccess logic if needed (e.g., query invalidation might still be relevant).</action>
    <action type="REPLACE" path="frontend/src/hooks/use-app-logout.ts">Update the hook to use the modified useLogout hook (which now calls supabase.auth.signOut()). Remove the logic branch distinguishing between 'saas' and 'oss' modes for logout if it solely relied on the old API/settings token removal.</action>
    <action type="UPDATE" path="frontend/src/routes/_oh/route.tsx">Import and use the new useAuth hook. Replace checks like `githubTokenIsSet` or `useIsAuthed` with checks on `user` from `useAuth()`. Implement basic conditional rendering: if `user` exists, render `<Sidebar />` and `<Outlet />`. If `user` is null, render only `<Outlet />` (Header will be added in Phase 2). Remove the rendering logic for the old `WaitlistModal` and remove dependencies on `useIsAuthed` and `useGitHubAuthUrl`.</action>
    <action type="DELETE" path="frontend/src/hooks/query/use-is-authed.ts">Remove this file as authentication state is now managed by Supabase context.</action>
    <action type="DELETE" path="frontend/src/hooks/use-github-auth-url.ts">Remove this file as Supabase handles OAuth URLs.</action>
    <action type="DELETE" path="frontend/src/utils/generate-github-auth-url.ts">Remove this utility file.</action>
    <action type="UPDATE" path="frontend/src/api/open-hands.ts">Remove the static methods: `authenticate` and `getGitHubAccessToken`. Also remove the `logout` method as it's handled client-side now.</action>
  </actions>
  <reference_files>
    <file path="frontend/src/context/auth-context.tsx"/>
    <file path="frontend/src/entry.client.tsx"/>
    <file path="frontend/src/routes.ts"/>
    <file path="frontend/src/api/open-hands-axios.ts"/>
    <file path="frontend/src/hooks/mutation/use-logout.ts"/>
    <file path="frontend/src/hooks/use-app-logout.ts"/>
    <file path="frontend/src/routes/_oh/route.tsx"/>
    <file path="frontend/src/api/open-hands.ts"/>
    <!-- Include previous implementation examples as reference for new files -->
    <file path="frontend/src/context/AuthContext.tsx"/> <!-- Previous Example -->
    <file path="frontend/src/lib/supabaseClient.ts"/> <!-- Previous Example -->
    <file path="frontend/src/routes/login.tsx"/> <!-- Previous Example -->
    <file path="frontend/src/components/features/login/GitHubButton.tsx"/> <!-- Previous Example -->
    <file path="frontend/src/components/features/login/GitLabButton.tsx"/> <!-- Previous Example -->
    <file path="frontend/src/components/features/login/OAuthButton.tsx"/> <!-- Previous Example -->
  </reference_files>
  <additional_context>
    - Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables are configured and accessible.
    - The new AuthContext should follow the pattern shown in the provided "Previous Supabase Implementation" example, exposing `user`, `session`, `signIn`, and `signOut`.
    - The new OAuth button components should also follow the provided examples.
    - The Axios interceptor needs to correctly fetch the Supabase session token asynchronously if necessary before setting the header.
    - Basic conditional rendering in `_oh/route.tsx` is sufficient for this phase; full Header/Sidebar switching comes later.
  </additional_context>
</task_request>
EOF
)

# --- Configuration ---
OUTPUT_FILE="extracted_files_$(date +%Y%m%d_%H%M%S).md"
SUCCESS_COUNT=0
ERROR_COUNT=0

# --- Functions ---
# Function to extract file paths marked for UPDATE or REPLACE using grep
extract_file_paths() {
    # Use grep with PCRE (-P) to find action tags with type UPDATE or REPLACE
    # Then extract the value of the path attribute
    # -o: only print matching part
    # \K: discard everything matched before it
    # [^"]+: match one or more characters that are not a double quote
    echo "$TASK_DATA" | grep -oP '<action\s+type="(?:UPDATE|REPLACE)"\s+path="\K[^"]+'
}

# --- Main Script ---
echo "Starting file extraction process..."
echo "Output will be saved to: $OUTPUT_FILE"

# Initialize or clear the output file
# Add a title to the markdown file
echo "# Extracted Files for Update/Replace" > "$OUTPUT_FILE"
echo "" >> "$OUTPUT_FILE"

# Extract file paths
files_to_process=$(extract_file_paths)

if [ -z "$files_to_process" ]; then
  echo "INFO: No files marked for UPDATE or REPLACE found in the task description." >&2
else
  # Process each file
  while IFS= read -r file_path; do
    # Skip empty lines that might result from the extraction
    if [ -z "$file_path" ]; then
        continue
    fi

    # Check if the file exists and is readable
    if [ -f "$file_path" ] && [ -r "$file_path" ]; then
      # Silently append file content to the markdown file
      echo "## \`$file_path\`" >> "$OUTPUT_FILE"
      echo "\`\`\`" >> "$OUTPUT_FILE" # Start code block - determine extension for syntax highlighting if possible later
      cat "$file_path" >> "$OUTPUT_FILE"
      # Ensure there's a newline before the closing fence if file doesn't end with one
      if [ "$(tail -c1 "$file_path" | wc -l)" -eq 0 ]; then echo >> "$OUTPUT_FILE"; fi
      echo "\`\`\`" >> "$OUTPUT_FILE" # End code block
      echo "" >> "$OUTPUT_FILE" # Add a blank line after the code block
      ((SUCCESS_COUNT++))
      # CRITICAL: No "Found:" or success message printed to stdout/stderr for this file
    else
      # Print ONLY error messages to stderr
      echo "WARNING: File not found or not readable: $file_path" >&2
      ((ERROR_COUNT++))
    fi
  done <<< "$files_to_process"
fi

# --- Final Summary ---
# This section IS printed to stdout
echo "----------------------------------------"
echo "Extraction Complete"
echo "----------------------------------------"
echo "Successfully extracted files: $SUCCESS_COUNT"
echo "Issues encountered (file not found/readable): $ERROR_COUNT"
echo "Output saved to: $OUTPUT_FILE"
echo "----------------------------------------"

# Exit with success code regardless of file errors, as the script itself ran correctly.
# Specific error handling logic could modify this if needed.
exit 0