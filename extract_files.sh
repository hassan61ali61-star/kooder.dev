#!/bin/bash

# File Extraction Script (Adjusted Format)
# Extracts content from specified files and outputs in a standardized format
# with both 'Adjusted' (content) and 'Original' (empty) sections.

# Configuration
AGENT_NAME="planner"
OUTPUT_FILE="for_${AGENT_NAME}_adjusted.md"
OUTPUT_PATH="$(pwd)/${OUTPUT_FILE}"
TASK_STATUS="SUCCESS"
FAILED_FILES=()

# Create output file with header
echo "<required_files>" > "${OUTPUT_FILE}"

# Process each file
declare -a FILE_PATHS=(
    "openhands/server/session/agent_session.py"
    "openhands/server/session/conversation.py"
    "openhands/server/conversation_manager/standalone_conversation_manager.py"
    "openhands/server/middleware.py"
    "openhands/runtime/base.py"
    "openhands/integrations/provider.py"
    "openhands/server/auth.py"
    "openhands/server/shared.py"
    "openhands/server/listen_socket.py"
    "openhands/server/routes/manage_conversations.py"
    "openhands/server/routes/conversation.py"
    "frontend/src/hooks/mutation/use-create-conversation.ts"
    "frontend/src/hooks/query/use-user-conversation.ts"
    "frontend/src/context/ws-client-provider.tsx"
    "frontend/src/routes/_oh.app/route.tsx"
    "frontend/src/api/open-hands-axios.ts"
    "frontend/src/context/auth-context.tsx"
)

for FILE_PATH in "${FILE_PATHS[@]}"; do
    # --- Adjusted Section ---
    echo "# ${FILE_PATH}(Adjusted):-" >> "${OUTPUT_FILE}"
    echo "'''" >> "${OUTPUT_FILE}"

    # Check if file exists and extract content
    if [ -f "${FILE_PATH}" ]; then
        cat "${FILE_PATH}" >> "${OUTPUT_FILE}"
    else
        echo "FILE NOT FOUND" >> "${OUTPUT_FILE}"
        FAILED_FILES+=("${FILE_PATH}")
        TASK_STATUS="FAILED" # Mark task as failed if any file is not found
    fi

    # Close adjusted content section
    echo "'''" >> "${OUTPUT_FILE}"
    echo "" >> "${OUTPUT_FILE}" # Add a blank line

    # --- Original Section (Empty) ---
    echo "# ${FILE_PATH}(Original):-" >> "${OUTPUT_FILE}"
    echo "'''" >> "${OUTPUT_FILE}"
    # Intentionally leave this section empty as requested
    echo "" >> "${OUTPUT_FILE}" # Optional: Add a blank line inside the empty block if preferred visually
    echo "'''" >> "${OUTPUT_FILE}"
    echo "" >> "${OUTPUT_FILE}" # Add a blank line after the second block
done

# Add footer
echo "</required_files>" >> "${OUTPUT_FILE}"

# Print status to terminal
echo "[TASK STATUS]: ${TASK_STATUS}"
echo "[OUTPUT FILE]: ${OUTPUT_PATH}"

# Print failed files if any
if [ ${#FAILED_FILES[@]} -gt 0 ]; then
    echo "[FAILED FILES]:"
    for FAILED_FILE in "${FAILED_FILES[@]}"; do
        echo "- ${FAILED_FILE} (NOT FOUND)"
    done
fi

exit 0