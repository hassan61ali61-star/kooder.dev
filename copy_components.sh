#!/bin/bash

# File Extraction Script
# Extracts content from specified files and outputs in standardized format

# Configuration
AGENT_NAME="planner"
OUTPUT_FILE="for_${AGENT_NAME}.md"
OUTPUT_PATH="$(pwd)/${OUTPUT_FILE}"
TASK_STATUS="SUCCESS"
FAILED_FILES=()

# Create output file with header
echo "<required_files>" > "${OUTPUT_FILE}"

# Process each file
declare -a FILE_PATHS=(
    "frontend/src/components/features/chat/action-suggestions.tsx"
    "frontend/src/components/features/chat/chat-input-wrapper.tsx"
    "frontend/src/hooks/query/use-app-installations.ts"
    "frontend/src/hooks/query/use-app-repositories.ts"
    "frontend/src/hooks/query/use-user-repositories.ts"
)

for FILE_PATH in "${FILE_PATHS[@]}"; do
    # Add file path header
    echo "# ${FILE_PATH}:-" >> "${OUTPUT_FILE}"
    echo "'''" >> "${OUTPUT_FILE}"
    
    # Check if file exists and extract content
    if [ -f "${FILE_PATH}" ]; then
        cat "${FILE_PATH}" >> "${OUTPUT_FILE}"
    else
        echo "FILE NOT FOUND" >> "${OUTPUT_FILE}"
        FAILED_FILES+=("${FILE_PATH}")
        TASK_STATUS="FAILED"
    fi
    
    # Close file content section
    echo "'''" >> "${OUTPUT_FILE}"
    echo "" >> "${OUTPUT_FILE}"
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
