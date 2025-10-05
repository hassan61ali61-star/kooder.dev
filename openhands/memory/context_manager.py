"""
Simple function-based context manager for loading context files.

This provides a simpler alternative to the class-based approach.
"""

from pathlib import Path
from typing import List, Optional
from openhands.core.logger import openhands_logger as logger


def get_guidelines_path() -> Path:
    """Get the path to the guidelines directory."""
    return Path(__file__).parent.parent / 'guidelines'


def load_context_file(filename: str, base_path: Optional[Path] = None) -> Optional[str]:
    """
    Load content from a specific context file.
    
    Args:
        filename: Name of the context file to load
        base_path: Base path for context files. If None, uses default.
        
    Returns:
        File content as string, or None if file doesn't exist or error occurs
    """
    if base_path is None:
        base_path = get_guidelines_path()
    
    file_path = base_path / filename
    
    if not file_path.exists():
        logger.warning(f"Context file not found: {file_path}")
        return None
        
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read().strip()
        logger.debug(f"Successfully loaded context file: {filename}")
        return content
    except Exception as e:
        logger.error(f"Error reading context file {file_path}: {e}")
        return None


def format_contexts(loaded_contexts: List[dict]) -> str:
    """
    Format loaded contexts into a standardized format.
    
    Args:
        loaded_contexts: List of context dictionaries with 'flag', 'filename', and 'content'
        
    Returns:
        Formatted context string
    """
    if not loaded_contexts:
        return ""
    
    formatted_parts = ["Additional Context:"]
    
    for i, ctx in enumerate(loaded_contexts, 1):
        formatted_parts.append(f"{i}. **{ctx['flag'].title()} Context** (from {ctx['filename']}):")
        formatted_parts.append("")
        formatted_parts.append(ctx['content'])
        formatted_parts.append("")  # Add blank line between contexts
    
    return "\n".join(formatted_parts)


def load_context_for_triggers(context_flags: List[str], base_path: Optional[Path] = None) -> str:
    """
    Load context content for multiple flags and format them.
    
    Args:
        context_flags: List of context flag names
        base_path: Base path for context files. If None, uses default.
        
    Returns:
        Formatted context string with all loaded contexts
    """
    if not context_flags:
        return ""
    
    if base_path is None:
        base_path = get_guidelines_path()
        
    loaded_contexts = []
    
    for flag in context_flags:
        # Direct filename approach: flag.md
        filename = f"{flag.lower()}.md"
        logger.debug(f"Loading context file for flag '{flag}': {filename}")
        
        # Load the context file
        content = load_context_file(filename, base_path)
        
        if content:
            loaded_contexts.append({
                'flag': flag,
                'filename': filename,
                'content': content
            })
        else:
            logger.warning(f"Failed to load context for flag: {flag}")
    
    # Format the contexts
    return format_contexts(loaded_contexts)


def validate_context_files(context_flags: List[str], base_path: Optional[Path] = None) -> dict:
    """
    Validate that specific context files exist.
    
    Args:
        context_flags: List of context flags to validate
        base_path: Base path for context files. If None, uses default.
        
    Returns:
        Dictionary mapping flags to their file existence status
    """
    if base_path is None:
        base_path = get_guidelines_path()
        
    validation_results = {}
    
    for flag in context_flags:
        filename = f"{flag.lower()}.md"
        file_path = base_path / filename
        validation_results[flag] = file_path.exists()
        
    return validation_results


def list_available_contexts(base_path: Optional[Path] = None) -> List[str]:
    """
    Get list of available context files by scanning the guidelines directory.
    
    Args:
        base_path: Base path for context files. If None, uses default.
        
    Returns:
        List of available context flag names (without .md extension)
    """
    if base_path is None:
        base_path = get_guidelines_path()
        
    if not base_path.exists():
        logger.warning(f"Guidelines directory not found: {base_path}")
        return []
        
    context_files = []
    for file_path in base_path.glob("*.md"):
        # Remove .md extension to get the flag name
        flag_name = file_path.stem
        context_files.append(flag_name)
        
    return sorted(context_files)


# Backward compatibility function
def load_task_guidelines(task_type: str) -> str:
    """
    Load task-specific guidelines (backward compatibility function).
    
    Args:
        task_type: Type of task to load guidelines for
        
    Returns:
        Guidelines content with formatting
    """
    if not task_type:
        return ""
    
    content = load_context_file(f'{task_type.lower()}.md')
    return f"\n\n{content}" if content else ""


# Example usage
if __name__ == "__main__":
    # Test loading multiple contexts
    test_flags = ['guidelines', 'run_apps', 'debugging']
    context = load_context_for_triggers(test_flags)
    print("=== Generated Context ===")
    print(context)
    
    # Test validation
    print("\n=== File Validation ===")
    validation = validate_context_files(test_flags)
    for flag, exists in validation.items():
        status = "✓" if exists else "✗"
        filename = f"{flag.lower()}.md"
        print(f"{status} {flag}: {filename}")
    
    # List available contexts
    available = list_available_contexts()
    print(f"\nAvailable contexts: {available}")