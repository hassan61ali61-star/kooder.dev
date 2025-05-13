#!/bin/bash

# Configuration
PROJECT_STRUCTURE_FILE="project_structure.md"
OUTPUT_DIR="project_paths_code"
MAX_BATCH_SIZE=100000  # Maximum batch size in bytes

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Extract file paths from project structure
TEMP_FILE=$(mktemp)
cat "$PROJECT_STRUCTURE_FILE" | grep -o '"path":"[^"]*"' | sed 's/"path":"//;s/"//g' > "$TEMP_FILE"

# Initialize variables
batch_num=1
current_batch_size=0
files_in_batch=0
total_files_processed=0
skipped_files=0
batch_file="$OUTPUT_DIR/batch_${batch_num}.txt"

# Write header for first batch
echo "Batch information:-" > "$batch_file"
echo "'''" >> "$batch_file"
echo "Batch number: $batch_num" >> "$batch_file"
echo "Files number: 0" >> "$batch_file"
echo "Files paths:-" >> "$batch_file"
echo "'''" >> "$batch_file"

# Temporary file to store file paths for the current batch
PATHS_FILE=$(mktemp)
> "$PATHS_FILE"

# Process each file
while read -r file_path; do
    # Skip directories and filtered files
    if [ -d "$file_path" ]; then
        continue
    fi
    
    # Get file size and line count
    file_size=$(stat --format="%s" "$file_path" 2>/dev/null || echo 0)
    line_count=$(wc -l < "$file_path" 2>/dev/null || echo 0)
    
    # Skip files with 0 lines
    if [ "$line_count" -eq 0 ]; then
        skipped_files=$((skipped_files + 1))
        continue
    fi
    
    # Check if adding this file would exceed the batch size
    if [ $((current_batch_size + file_size)) -gt $MAX_BATCH_SIZE ] && [ $files_in_batch -gt 0 ]; then
        # Update files count in the header
        sed -i "3s/Files number: [0-9]*/Files number: $files_in_batch/" "$batch_file"
        
        # Add file paths to the batch
        cat "$PATHS_FILE" >> "$batch_file"
        echo "'''" >> "$batch_file"
        
        # Add file contents
        echo "'''" >> "$batch_file"
        for i in $(seq 1 $files_in_batch); do
            current_file_path=$(sed -n "${i}p" "$PATHS_FILE" | sed 's/^[0-9]*\. //')
            echo "$i. $current_file_path:-" >> "$batch_file"
            echo "'''" >> "$batch_file"
            cat "$current_file_path" 2>/dev/null >> "$batch_file" || echo "ERROR: Failed to read file $current_file_path" >> "$batch_file"
            echo "'''" >> "$batch_file"
            echo "" >> "$batch_file"
        done
        
        # Print progress for completed batch
        echo "Finished creating Batch $batch_num."
        
        # Create new batch
        batch_num=$((batch_num + 1))
        current_batch_size=0
        files_in_batch=0
        batch_file="$OUTPUT_DIR/batch_${batch_num}.txt"
        
        # Write header for new batch
        echo "Batch information:-" > "$batch_file"
        echo "'''" >> "$batch_file"
        echo "Batch number: $batch_num" >> "$batch_file"
        echo "Files number: 0" >> "$batch_file"
        echo "Files paths:-" >> "$batch_file"
        echo "'''" >> "$batch_file"
        
        # Reset paths file
        > "$PATHS_FILE"
    fi
    
    # Add file to current batch
    files_in_batch=$((files_in_batch + 1))
    total_files_processed=$((total_files_processed + 1))
    current_batch_size=$((current_batch_size + file_size))
    
    # Add file path to the paths file
    echo "$files_in_batch. $file_path" >> "$PATHS_FILE"
done < "$TEMP_FILE"

# Update files count in the header of the last batch
sed -i "3s/Files number: [0-9]*/Files number: $files_in_batch/" "$batch_file"

# Add file paths to the batch
cat "$PATHS_FILE" >> "$batch_file"
echo "'''" >> "$batch_file"

# Add file contents for the last batch
echo "'''" >> "$batch_file"
for i in $(seq 1 $files_in_batch); do
    current_file_path=$(sed -n "${i}p" "$PATHS_FILE" | sed 's/^[0-9]*\. //')
    echo "$i. $current_file_path:-" >> "$batch_file"
    echo "'''" >> "$batch_file"
    cat "$current_file_path" 2>/dev/null >> "$batch_file" || echo "ERROR: Failed to read file $current_file_path" >> "$batch_file"
    echo "'''" >> "$batch_file"
    echo "" >> "$batch_file"
done

# Print progress for final batch
echo "Finished creating Batch $batch_num."

# Cleanup
rm "$TEMP_FILE" "$PATHS_FILE"

echo "Finished creating $batch_num batches in $OUTPUT_DIR directory. Total files processed: $total_files_processed, files skipped (0 lines): $skipped_files."
