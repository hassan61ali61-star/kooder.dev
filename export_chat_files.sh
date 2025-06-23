#!/usr/bin/env bash
# export_expandable_message_files.sh
# Usage: run this from project root (/mnt/c/Users/mahmo/AI_Projects/Kooder)

set -euo pipefail

# Array of files related to ExpandableMessage component
declare -a FILES=(
  "frontend/src/components/features/chat/expandable-message.tsx"
  "frontend/src/components/features/chat/messages.tsx"
  "frontend/src/components/features/chat/chat-interface.tsx"
  "frontend/src/icons/angle-up-solid.svg"
  "frontend/src/icons/angle-down-solid.svg"
  "frontend/src/icons/check-circle-solid.svg"
  "frontend/src/icons/x-circle-solid.svg"
  "frontend/src/components/features/markdown/code.tsx"
  "frontend/src/components/features/markdown/list.tsx"
  "frontend/src/utils/utils.ts"
  "frontend/src/hooks/query/use-config.ts"
  "frontend/src/message.d.ts"
  "frontend/src/types/message.tsx"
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