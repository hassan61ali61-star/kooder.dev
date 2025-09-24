#!/bin/bash

# Input and output file names
INPUT_FILE="container1.md"
OUTPUT_FILE="container1_specific.md"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "Error: $INPUT_FILE not found!"
    exit 1
fi

# Keep only lines containing 'agent_controller.py' or 'kooder_agent.py'
# Using grep with -E for extended regex to match either pattern
grep -E "agent_controller\.py|kooder_agent\.py" "$INPUT_FILE" > "$OUTPUT_FILE"

# Check if the operation was successful
if [ $? -eq 0 ]; then
    echo "Filtering complete!"
    echo "Original file: $INPUT_FILE"
    echo "Filtered file: $OUTPUT_FILE"
    
    # Display statistics
    ORIGINAL_LINES=$(wc -l < "$INPUT_FILE")
    FILTERED_LINES=$(wc -l < "$OUTPUT_FILE")
    
    echo "Original lines: $ORIGINAL_LINES"
    echo "Lines kept: $FILTERED_LINES"
    echo "Lines removed: $((ORIGINAL_LINES - FILTERED_LINES))"
    
    # Count occurrences of each file
    AGENT_CONTROLLER_COUNT=$(grep -c "agent_controller\.py" "$OUTPUT_FILE")
    KOODER_AGENT_COUNT=$(grep -c "kooder_agent\.py" "$OUTPUT_FILE")
    
    echo ""
    echo "Breakdown of kept lines:"
    echo "  Lines with agent_controller.py: $AGENT_CONTROLLER_COUNT"
    echo "  Lines with kooder_agent.py: $KOODER_AGENT_COUNT"
    
    # Check if output file is empty
    if [ $FILTERED_LINES -eq 0 ]; then
        echo ""
        echo "Warning: No lines matched the filter criteria. Output file is empty."
    fi
else
    echo "Error: Failed to filter the file"
    exit 1
fi