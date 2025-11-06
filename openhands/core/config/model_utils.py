# openhands/core/utils/model_utils.py

# List of smart models that can work with smaller/normal system prompts
# SMART_MODEL_SUBSTRS = [
#     # Anthropic models
#     'claude-sonnet-4-20250514',
#     'claude-sonnet-4',
#     'claude-opus-4-20250514',
#     'claude-opus-4-1-20250805',
    
#     # OpenAI models
#     'o3',
#     'gpt-5-2025-08-07',
#     'gpt-5',

#     # Alibaba/Dashscope models
#     'Qwen3-Coder-480B-A35B-Instruct',
# ]

# Anthropic models that use anthropic_system_prompt.j2
ANTHROPIC_MODEL_SUBSTRS = [
    'claude-sonnet-4-20250514',
    'claude-sonnet-4',
    'claude-opus-4-20250514',
    'claude-opus-4-1-20250805',
    # 'claude-sonnet-4-5-20250929',
    'claude-sonnet-4*',
    'claude-haiku-4-5-20251001',
    'claude-opus-4*',
    'claude-*',
    # Google Gemini models
    'gemini/gemini-2.5-pro',
]

# OpenAI/GPT models that use gpt_system_prompt.j2
GPT_MODEL_SUBSTRS = [
    # OpenAI models
    'o3',
    # 'gpt-5-2025-08-07',  # GPT-5 models removed per user request
    # 'gpt-5',             # GPT-5 models removed per user request
    
    # Moonshot models
    # 'moonshot/kimi-k2-0711-preview',
    # 'moonshot/kimi-k2-instruct',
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

def is_anthropic_model(llm) -> bool:
    """
    Check if a model is an Anthropic model.
    
    Args:
        llm: The LLM object
        
    Returns:
        True if the model is an Anthropic model, False otherwise
    """
    model_name = get_model_name_from_llm(llm)
    
    if model_name is None:
        return False
    
    # Convert to lowercase for case-insensitive comparison
    model_name_lower = model_name.lower()
    
    # Check if any Anthropic model substring is in the model name
    return any(
        model_substr.lower() in model_name_lower
        for model_substr in ANTHROPIC_MODEL_SUBSTRS
    )

def is_gpt_model(llm) -> bool:
    """
    Check if a model is a GPT/OpenAI model.
    
    Args:
        llm: The LLM object
        
    Returns:
        True if the model is a GPT model, False otherwise
    """
    model_name = get_model_name_from_llm(llm)
    
    if model_name is None:
        return False
    
    # Convert to lowercase for case-insensitive comparison
    model_name_lower = model_name.lower()
    
    # Check if any GPT model substring is in the model name
    return any(
        model_substr.lower() in model_name_lower
        for model_substr in GPT_MODEL_SUBSTRS
    )

def get_system_prompt_filename_for_llm(llm) -> str:
    """
    Get the appropriate system prompt filename based on the LLM's model type.
    
    Args:
        llm: The LLM object
        
    Returns:
        The appropriate system prompt filename:
        - 'anthropic_system_prompt.j2' for Anthropic models
        - 'gpt_system_prompt.j2' for GPT/OpenAI models
        - 'system_prompt.j2' for all other models (default)
    """
    if is_anthropic_model(llm):
        return 'anthropic_system_prompt.j2'
    elif is_gpt_model(llm):
        return 'gpt_system_prompt.j2'
    else:
        # Default for all other models (Gemini, Moonshot, Alibaba, etc.)
        return 'system_prompt.j2'