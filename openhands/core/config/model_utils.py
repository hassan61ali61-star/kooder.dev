# openhands/core/utils/model_utils.py

# List of smart models that can work with smaller/normal system prompts
SMART_MODEL_SUBSTRS = [
    # Anthropic models
    'claude-sonnet-4-20250514',
    'claude-sonnet-4',
    'claude-opus-4-20250514',
    'claude-opus-4-1-20250805',
    # OpenAI models
    'o3',
    'gpt-5-2025-08-07',
    'gpt-5',
    # Google Gemini models
    'gemini-2.5-pro',
]

def get_model_name_from_llm(llm) -> str | None:
    """
    Safely extract model name from LLM object.
    
    Args:
        llm: The LLM object
        
    Returns:
        The model name or None if not accessible
    """
    if llm is None:
        return None
    
    if not hasattr(llm, 'config') or llm.config is None:
        return None
        
    if not hasattr(llm.config, 'model') or llm.config.model is None:
        return None
    
    return llm.config.model

def is_smart_model(llm) -> bool:
    """
    Check if a model is considered "smart" and can work with smaller system prompts.
    
    Args:
        llm: The LLM object (can be None)
        
    Returns:
        True if the model is in the smart models list, False otherwise
    """
    model_name = get_model_name_from_llm(llm)
    
    if model_name is None:
        return False
    
    # Check if any smart model substring is in the model name
    return any(
        model_substr in model_name
        for model_substr in SMART_MODEL_SUBSTRS
    )

def get_system_prompt_filename_for_llm(llm, default_filename: str = 'system_prompt.j2') -> str:
    """
    Get the appropriate system prompt filename based on the LLM's model capabilities.
    
    Args:
        llm: The LLM object
        default_filename: The default filename to use if not using the auto-selection
        
    Returns:
        The appropriate system prompt filename
    """
    # If a custom filename was specified (not the default), respect it
    if default_filename not in ['system_prompt.j2', None]:
        return default_filename
    
    # Auto-select based on model intelligence
    if is_smart_model(llm):
        return 'smaller_system_prompt.j2'
    else:
        return 'detailed_system_prompt.j2'