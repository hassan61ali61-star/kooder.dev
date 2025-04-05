#!/usr/bin/env bash
#
# collect_files.sh
#
# This script gathers the contents of listed Primary and Secondary files
# and appends them to a single Markdown file called "for_documentation.md"
# in the specified format.
#
# Usage:
#   bash collect_files.sh
#
# It will overwrite "for_documentation.md" if it exists.

# ------------------------
# Define lists of files
# ------------------------
primary_files=(
  # Frontend: Primary Files
  "frontend/src/components/features/auth/auth-modal.tsx"
  "frontend/src/components/features/login/GitHubButton.tsx"
  "frontend/src/components/features/login/GitLabButton.tsx"
  "frontend/src/components/features/login/OAuthButton.tsx"
  "frontend/src/components/features/header/Header.tsx"

  # Context: Primary Files
  "frontend/src/context/auth-context.tsx"

  # Additional Primary Files
  "frontend/src/hooks/mutation/use-logout.ts"
  "frontend/src/hooks/use-app-logout.ts"
  "frontend/src/hooks/query/use-is-authed.ts"
  "frontend/src/hooks/use-waitlist-modal.ts"
  "frontend/src/hooks/query/use-github-user.ts"

  # More Primary Files
  "frontend/src/routes/_oh/route.tsx"
  "frontend/src/routes/_oh.app/route.tsx"
  "frontend/src/routes/login.tsx"
  "frontend/src/routes/auth/callback.tsx"
  "frontend/src/routes/account-settings.tsx"

  # Server: Primary Files
  "openhands/server/auth.py"
  "openhands/server/middleware.py"
  "openhands/server/shared.py"
  "openhands/server/settings.py"

  # Additional Primary
  "frontend/src/lib/supabaseClient.ts"
)

secondary_files=(
  # Frontend: Secondary Files
  "frontend/src/components/features/waitlist/waitlist-modal.tsx"
  "frontend/src/components/features/sidebar/sidebar.tsx"
  "frontend/src/components/features/sidebar/user-actions.tsx"
  "frontend/src/components/features/context-menu/account-settings-context-menu.tsx"
  "frontend/src/components/features/chat/action-suggestions.tsx"
  "frontend/src/api/open-hands-axios.ts"
  "frontend/src/api/open-hands.ts"
  "frontend/src/lib/stores/chat.ts"
  "frontend/src/lib/stores/workbench.ts"
  "frontend/src/services/settings.ts"
  "frontend/src/lib/webcontainer/auth.client.ts"

  # Hooks: Secondary Files
  "frontend/src/hooks/query/use-user-conversations.ts"
  "frontend/src/hooks/query/use-config.ts"

  # Routes: Secondary Files
  "frontend/src/routes/waitlist.tsx"
  "frontend/src/routes/settings.tsx"
  "frontend/src/routes/app.tsx"
  "frontend/src/routes/_oh._index/route.tsx"

  # Server: Secondary Files
  "openhands/server/config/server_config.py"
  "openhands/server/routes/settings.py"
  "openhands/server/listen.py"
  "openhands/server/listen_socket.py"
  "openhands/server/routes/github.py"
  "openhands/server/routes/manage_conversations.py"
  "openhands/server/session/agent_session.py"
  "openhands/server/session/session.py"
)

# Markdown output file
OUTPUT_FILE="for_documentation.md"

# Overwrite the file initially
echo "<files>" > "$OUTPUT_FILE"

# ----------------------------------------------------
# Append PRIMARY FILES in the requested format
# ----------------------------------------------------
echo "# Primary Files" >> "$OUTPUT_FILE"
for file in "${primary_files[@]}"; do
  echo "## $file" >> "$OUTPUT_FILE"
  echo ":-" >> "$OUTPUT_FILE"
  echo "'''" >> "$OUTPUT_FILE"

  if [ -f "$file" ]; then
    cat "$file" >> "$OUTPUT_FILE"
  else
    echo "# File not found: $file" >> "$OUTPUT_FILE"
  fi

  echo "'''" >> "$OUTPUT_FILE"
done

# ----------------------------------------------------
# Append SECONDARY FILES in the requested format
# ----------------------------------------------------
echo "" >> "$OUTPUT_FILE"
echo "# Secondary Files" >> "$OUTPUT_FILE"
for file in "${secondary_files[@]}"; do
  echo "## $file" >> "$OUTPUT_FILE"
  echo ":-" >> "$OUTPUT_FILE"
  echo "'''" >> "$OUTPUT_FILE"

  if [ -f "$file" ]; then
    cat "$file" >> "$OUTPUT_FILE"
  else
    echo "# File not found: $file" >> "$OUTPUT_FILE"
  fi

  echo "'''" >> "$OUTPUT_FILE"
done

# Close the <files> block
echo "</files>" >> "$OUTPUT_FILE"

# End of script
