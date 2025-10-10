# Dynamic Prompt System Enhancement

## Overview
Enhanced the Kooder agent's prompt loading system to support task complexity-based prompt selection for EP (Existing Project) mode.

## Changes Made

### 1. **Modified `/workspace/kooder.dev/openhands/utils/prompt.py`**

#### A. Added Task Complexity Support to `__init__`
```python
# Extract mode and task_complexity from agent config
self.mode = agent_config.mode if agent_config and hasattr(agent_config, 'mode') else None
self.task_complexity = agent_config.task_complexity if agent_config and hasattr(agent_config, 'task_complexity') else None

# Load environment - include prompt_type subdirectory for complexity-based prompts
self.env = Environment(loader=FileSystemLoader([prompt_dir, os.path.join(prompt_dir, 'prompt_type')]))
```

**What this does:**
- Extracts `task_complexity` from the agent configuration
- Adds the `prompt_type` subdirectory to the Jinja2 template loader search path
- This allows loading templates from both the main prompts folder and the `prompt_type` subfolder

#### B. Updated `_determine_base_system_prompt()` Method
```python
def _determine_base_system_prompt(self) -> str:
    """
    Determine the base system prompt filename (without model prefix).
    Returns just 'system_prompt.j2' so that the model prefix can be added in _load_mode_aware_template.
    """
    if self.agent_config and hasattr(self.agent_config, 'resolved_system_prompt_filename'):
        return self.agent_config.resolved_system_prompt_filename
    
    return 'system_prompt.j2'
```

**What changed:**
- Simplified to return just `'system_prompt.j2'` instead of model-prefixed versions
- The model prefix (like `anthropic_` or `gpt_`) is now added by `_load_mode_aware_template()`
- This prevents double-prefixing (e.g., `NP_anthropic_anthropic_system_prompt.j2`)

#### C. Enhanced `_load_mode_aware_template()` Method
```python
def _load_mode_aware_template(self, base_filename: str, model_prefix: str = '', optional: bool = False) -> Template | None:
    """
    Load a template with mode and task_complexity awareness, trying in this order:
    For EP mode with task_complexity:
    1. prompt_type/{mode}_{complexity}_{model_prefix}{base_filename} (e.g., prompt_type/EP_S_anthropic_system_prompt.j2)
    2. {mode}_{model_prefix}{base_filename} (e.g., EP_anthropic_system_prompt.j2)
    
    For other modes or EP without complexity:
    1. {mode}_{model_prefix}{base_filename} (e.g., NP_anthropic_system_prompt.j2)
    2. {mode}_{base_filename} (e.g., NP_system_prompt.j2)
    3. {model_prefix}{base_filename} (e.g., anthropic_system_prompt.j2)
    4. {base_filename} (e.g., system_prompt.j2)
    """
    attempts = []
    
    # Priority 1: For EP mode with task_complexity, try complexity-specific prompts from prompt_type folder
    if self.mode == 'EP' and self.task_complexity and model_prefix:
        complexity_template = f"{self.mode}_{self.task_complexity}_{model_prefix}{base_filename}"
        attempts.append(complexity_template)
        logger.debug(f"EP mode with task_complexity {self.task_complexity}, will try: {complexity_template}")
    
    # Priority 2-5: Standard fallback hierarchy...
```

**What changed:**
- Added complexity-aware template loading as the highest priority for EP mode
- When `mode='EP'` and `task_complexity` is set (S, M, or C), it first tries to load from `prompt_type/EP_{complexity}_anthropic_system_prompt.j2`
- Falls back to standard mode-specific prompts if complexity prompts don't exist
- Maintains backward compatibility for non-EP modes and EP without complexity

## How It Works

### Template Search Order

#### For **NP mode** (New Project):
1. `NP_anthropic_system_prompt.j2` ✓ (loaded)
2. `NP_system_prompt.j2` (fallback)
3. `anthropic_system_prompt.j2` (fallback)
4. `system_prompt.j2` (fallback)

#### For **GP mode** (General Project):
1. `GP_anthropic_system_prompt.j2` ✓ (loaded)
2. `GP_system_prompt.j2` (fallback)
3. `anthropic_system_prompt.j2` (fallback)
4. `system_prompt.j2` (fallback)

#### For **EP mode WITHOUT task_complexity**:
1. `EP_anthropic_system_prompt.j2` ✓ (loaded)
2. `EP_system_prompt.j2` (fallback)
3. `anthropic_system_prompt.j2` (fallback)
4. `system_prompt.j2` (fallback)

#### For **EP mode WITH task_complexity = "S"**:
1. `prompt_type/EP_S_anthropic_system_prompt.j2` ✓ (loaded)
2. `EP_anthropic_system_prompt.j2` (fallback)
3. `EP_system_prompt.j2` (fallback)
4. `anthropic_system_prompt.j2` (fallback)
5. `system_prompt.j2` (fallback)

#### For **EP mode WITH task_complexity = "M"**:
1. `prompt_type/EP_M_anthropic_system_prompt.j2` ✓ (loaded)
2. (same fallbacks as above)

#### For **EP mode WITH task_complexity = "C"**:
1. `prompt_type/EP_C_anthropic_system_prompt.j2` ✓ (loaded)
2. (same fallbacks as above)

## Existing Prompt Files

### Main Prompts Directory (`openhands/agenthub/kooder/prompts/`)
- `NP_anthropic_system_prompt.j2` - New Project mode
- `EP_anthropic_system_prompt.j2` - Existing Project mode (default)
- `GP_anthropic_system_prompt.j2` - General Project mode
- `anthropic_system_prompt.j2` - Generic Anthropic fallback
- `gpt_system_prompt.j2` - Generic GPT fallback
- `system_prompt.j2` - Ultimate fallback

### Complexity-Based Prompts Directory (`openhands/agenthub/kooder/prompts/prompt_type/`)
- `EP_S_anthropic_system_prompt.j2` - EP mode + Simple complexity
- `EP_M_anthropic_system_prompt.j2` - EP mode + Medium complexity
- `EP_C_anthropic_system_prompt.j2` - EP mode + Complex complexity

## Configuration Usage

### In Agent Configuration
```python
from openhands.core.config.agent_config import AgentConfig

# EP mode without complexity (uses default EP prompt)
config = AgentConfig(
    mode='EP'
)

# EP mode with Simple complexity
config = AgentConfig(
    mode='EP',
    task_complexity='S'
)

# EP mode with Medium complexity
config = AgentConfig(
    mode='EP',
    task_complexity='M'
)

# EP mode with Complex complexity
config = AgentConfig(
    mode='EP',
    task_complexity='C'
)

# NP mode (task_complexity is ignored for non-EP modes)
config = AgentConfig(
    mode='NP',
    task_complexity='S'  # This is ignored, NP_anthropic_system_prompt.j2 is used
)
```

### In Kooder Agent Initialization
The KooderAgent already passes both `mode` and `task_complexity` from the config:

```python
# In kooder_agent.py (no changes needed)
self.prompt_manager = PromptManager(
    prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
    agent_config=self.config,  # Includes both mode and task_complexity
    llm=self.llm,
)
```

## Testing

Created `/workspace/kooder.dev/test_prompt_loading.py` to verify the implementation:

```bash
cd /workspace/kooder.dev
python test_prompt_loading.py
```

### Test Results
All 6 test cases passed successfully:
- ✓ NP mode loads `NP_anthropic_system_prompt.j2`
- ✓ GP mode loads `GP_anthropic_system_prompt.j2`
- ✓ EP mode without complexity loads `EP_anthropic_system_prompt.j2`
- ✓ EP mode with complexity S loads `EP_S_anthropic_system_prompt.j2`
- ✓ EP mode with complexity M loads `EP_M_anthropic_system_prompt.j2`
- ✓ EP mode with complexity C loads `EP_C_anthropic_system_prompt.j2`

## Backward Compatibility

✅ **Fully backward compatible:**
- Existing configurations without `task_complexity` work exactly as before
- Non-EP modes are unaffected
- If complexity-specific prompts are missing, the system falls back to standard prompts
- No breaking changes to the API or configuration structure

## Benefits

1. **Flexibility**: Different prompt strategies for different complexity levels
2. **Maintainability**: Separate prompt files are easier to manage than conditional logic
3. **Scalability**: Easy to add new complexity levels or modes
4. **Performance**: No runtime overhead - templates are loaded once during initialization
5. **Clarity**: Clear separation between simple, medium, and complex task handling strategies

## Future Enhancements

Possible future improvements:
1. Add complexity-based prompts for NP and GP modes if needed
2. Support GPT-specific complexity prompts (e.g., `EP_S_gpt_system_prompt.j2`)
3. Add metrics/logging to track which prompts are being used in production
4. Consider auto-detecting task complexity based on user input
