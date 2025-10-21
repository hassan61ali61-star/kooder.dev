#!/bin/bash

# Input and output file names
INPUT_FILE="container1_specific11.md"
OUTPUT_FILE="kooder-logs.md"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "Error: $INPUT_FILE not found!"
    exit 1
fi

# Remove lines containing '🔍 DELEGATION_DEBUG' or '🔍plan_debugging'
# Using grep with -v to invert match (exclude matching lines) and -E for extended regex
# grep -vE "🔍 SOLUTION_VERIFY|🔍plan_debugging" "$INPUT_FILE" > "$OUTPUT_FILE"
grep -vE "fastapi_timing|eyJpc3MiOiJodHRwczovL2l0Zm1lbWhudmtpbG5mcWRtYXllLnN1cGFiYXNlLmNvL" "$INPUT_FILE" > "$OUTPUT_FILE"

# Check if the operation was successful
if [ $? -eq 0 ]; then
    echo "Filtering complete!"
    echo "Original file: $INPUT_FILE"
    echo "Filtered file: $OUTPUT_FILE"
    
    # Display statistics
    ORIGINAL_LINES=$(wc -l < "$INPUT_FILE")
    FILTERED_LINES=$(wc -l < "$OUTPUT_FILE")
    LINES_REMOVED=$((ORIGINAL_LINES - FILTERED_LINES))
    
    echo "Original lines: $ORIGINAL_LINES"
    echo "Lines kept: $FILTERED_LINES"
    echo "Lines removed: $LINES_REMOVED"
    
    # Count occurrences of each pattern that was removed
    DELEGATION_DEBUG_COUNT=$(grep -c "🔍 DELEGATION_DEBUG" "$INPUT_FILE" 2>/dev/null || echo 0)
    PLAN_DEBUG_COUNT=$(grep -c "🔍plan_debugging" "$INPUT_FILE" 2>/dev/null || echo 0)
    
    echo ""
    echo "Breakdown of removed lines:"
    echo "  Lines with '🔍 DELEGATION_DEBUG': $DELEGATION_DEBUG_COUNT"
    echo "  Lines with '🔍plan_debugging': $PLAN_DEBUG_COUNT"
    
    # Check if output file is empty
    if [ $FILTERED_LINES -eq 0 ]; then
        echo ""
        echo "Warning: All lines were filtered out. Output file is empty."
    elif [ $LINES_REMOVED -eq 0 ]; then
        echo ""
        echo "Info: No lines matched the filter criteria. All lines were kept."
    fi
else
    echo "Error: Failed to filter the file"
    exit 1
fi