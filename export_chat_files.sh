#!/usr/bin/env bash
# export_settings_files.sh
# Usage: run this from project root (/mnt/c/Users/mahmo/AI_Projects/Kooder)

set -euo pipefail

# Array of files in the settings component
declare -a FILES=(
  "openhands/server/session/session.py"
  "openhands/server/session/agent_session.py"
  "openhands/server/session/conversation_init_data.py"
  "openhands/server/session/conversation.py"
  "openhands/server/routes/manage_conversations.py"
)

# Iterate through each file
for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    # Print header
    echo "### $file:-"
    # Delimiter before content
    echo "'''"
    # Print file content
    cat "$file"
    # Delimiter after content
    echo "'''"
  else
    echo "Warning: File '$file' not found, skipping..." >&2
  fi
done
