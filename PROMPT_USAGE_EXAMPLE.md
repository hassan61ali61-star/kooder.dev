# Prompt System Usage Examples

## Quick Reference

### Task Complexity Levels for EP Mode

| Complexity | Code | When to Use | Example Tasks |
|------------|------|-------------|---------------|
| **Simple** | `S` | Single file changes, quick fixes | Fix a typo, update a config value, add a simple function |
| **Medium** | `M` | 2-3 file changes, single feature | Add a new API endpoint, implement a UI component |
| **Complex** | `C` | Multi-file changes, architectural changes | Refactor authentication system, add payment integration |

## Configuration Examples

### Example 1: Simple Bug Fix (EP + S)
```python
# User: "Fix the typo in the login button text"
agent_config = AgentConfig(
    mode='EP',              # Existing project
    task_complexity='S'     # Simple - just text change
)
# Loads: prompt_type/EP_S_anthropic_system_prompt.j2
```

### Example 2: Add New Feature (EP + M)
```python
# User: "Add a search bar component to the header"
agent_config = AgentConfig(
    mode='EP',              # Existing project
    task_complexity='M'     # Medium - new component, few files
)
# Loads: prompt_type/EP_M_anthropic_system_prompt.j2
```

### Example 3: Major Refactor (EP + C)
```python
# User: "Migrate from REST API to GraphQL"
agent_config = AgentConfig(
    mode='EP',              # Existing project
    task_complexity='C'     # Complex - affects many files, architectural change
)
# Loads: prompt_type/EP_C_anthropic_system_prompt.j2
```

### Example 4: New Project (NP)
```python
# User: "Create a new blog app with authentication"
agent_config = AgentConfig(
    mode='NP',              # New project
    task_complexity=None    # Not needed for NP mode
)
# Loads: NP_anthropic_system_prompt.j2
```

### Example 5: General Question (GP)
```python
# User: "Explain how React hooks work"
agent_config = AgentConfig(
    mode='GP',              # General purpose
    task_complexity=None    # Not needed for GP mode
)
# Loads: GP_anthropic_system_prompt.j2
```

### Example 6: EP Without Complexity
```python
# User: "Update the project dependencies"
agent_config = AgentConfig(
    mode='EP',              # Existing project
    task_complexity=None    # No specific complexity set
)
# Loads: EP_anthropic_system_prompt.j2 (default EP prompt)
```

## Programmatic Usage

### In Application Code
```python
from openhands.agenthub.kooder.kooder_agent import KooderAgent
from openhands.core.config.agent_config import AgentConfig
from openhands.llm.llm import LLM
from openhands.core.config.llm_config import LLMConfig

# Configure LLM
llm_config = LLMConfig(model="claude-sonnet-4-20250514")
llm = LLM(config=llm_config)

# Simple task configuration
agent_config = AgentConfig(
    mode='EP',
    task_complexity='S',
    enable_browsing=True,
    enable_reviewer=True
)

# Create agent
agent = KooderAgent(llm=llm, config=agent_config)

# The agent will automatically use the EP_S_anthropic_system_prompt.j2
```

### Dynamic Complexity Selection
```python
def determine_complexity(user_input: str) -> str:
    """
    Example function to automatically determine task complexity
    (You would implement more sophisticated logic here)
    """
    keywords_simple = ['fix', 'typo', 'update text', 'change color']
    keywords_complex = ['refactor', 'migrate', 'redesign', 'architecture']
    
    user_input_lower = user_input.lower()
    
    if any(kw in user_input_lower for kw in keywords_complex):
        return 'C'
    elif any(kw in user_input_lower for kw in keywords_simple):
        return 'S'
    else:
        return 'M'  # Default to medium

# Usage
user_request = "Refactor the authentication system to use JWT"
complexity = determine_complexity(user_request)  # Returns 'C'

agent_config = AgentConfig(
    mode='EP',
    task_complexity=complexity
)
```

## REST API Configuration Example

If you're using Kooder via REST API:

```json
POST /api/agent/start
{
  "mode": "EP",
  "task_complexity": "S",
  "enable_browsing": true,
  "enable_reviewer": true,
  "user_message": "Fix the typo in the README.md file"
}
```

## CLI Configuration Example

If you're using Kooder via command line:

```bash
kooder --mode EP --task-complexity S "Fix the login button styling"
```

## Environment Variable Configuration

```bash
export KOODER_MODE=EP
export KOODER_TASK_COMPLEXITY=M
kooder "Add a new user profile component"
```

## Decision Tree for Selecting Task Complexity

```
Start
  │
  ├─ Is it a new project?
  │    └─ YES → mode=NP (no complexity needed)
  │
  ├─ Is it a general question/explanation?
  │    └─ YES → mode=GP (no complexity needed)
  │
  └─ Existing project task → mode=EP
       │
       ├─ Single file change?
       │    └─ YES → task_complexity=S
       │
       ├─ 2-3 files, one feature?
       │    └─ YES → task_complexity=M
       │
       └─ Many files, architectural?
            └─ YES → task_complexity=C
```

## Common Patterns

### Pattern 1: Progressive Complexity
```python
# Start with simple assumption
config = AgentConfig(mode='EP', task_complexity='S')

# If agent detects task is more complex, it can communicate this
# and you can restart with higher complexity
if agent_reports_complex_task():
    config = AgentConfig(mode='EP', task_complexity='C')
    restart_agent(config)
```

### Pattern 2: Explicit User Choice
```python
# Let user select complexity via UI
def handle_user_task(task: str, user_selected_complexity: str):
    config = AgentConfig(
        mode='EP',
        task_complexity=user_selected_complexity  # 'S', 'M', or 'C'
    )
    return execute_agent(config, task)
```

### Pattern 3: Auto-Detection with Override
```python
# Auto-detect but allow override
auto_complexity = detect_complexity(task)
final_complexity = user_override if user_override else auto_complexity

config = AgentConfig(mode='EP', task_complexity=final_complexity)
```

## Prompt Customization

To customize prompts for your specific needs:

1. **Edit existing complexity prompts:**
   ```bash
   # Edit the simple complexity prompt
   nano openhands/agenthub/kooder/prompts/prompt_type/EP_S_anthropic_system_prompt.j2
   ```

2. **Add new complexity levels:**
   ```bash
   # Create a new 'Extra Complex' level
   cp openhands/agenthub/kooder/prompts/prompt_type/EP_C_anthropic_system_prompt.j2 \
      openhands/agenthub/kooder/prompts/prompt_type/EP_XC_anthropic_system_prompt.j2
   
   # Use it
   config = AgentConfig(mode='EP', task_complexity='XC')
   ```

3. **Add GPT-specific complexity prompts:**
   ```bash
   # Create GPT versions of complexity prompts
   cp openhands/agenthub/kooder/prompts/prompt_type/EP_S_anthropic_system_prompt.j2 \
      openhands/agenthub/kooder/prompts/prompt_type/EP_S_gpt_system_prompt.j2
   ```

## Logging and Debugging

To see which prompt is being loaded:

```python
import logging
logging.basicConfig(level=logging.INFO)

# When you create the agent, you'll see logs like:
# INFO: ✓ Loaded template: EP_S_anthropic_system_prompt.j2
# INFO: Base system prompt loaded
# INFO: System prompt composed with 1 section(s)
```

## Testing Your Configuration

```python
from openhands.utils.prompt import PromptManager
import os

# Test what prompt would be loaded
prompt_dir = 'openhands/agenthub/kooder/prompts'
pm = PromptManager(
    prompt_dir=prompt_dir,
    agent_config=your_config,
    llm=your_llm
)

print(f"Loaded prompt length: {len(pm.get_system_message())} characters")
print(f"First 200 chars: {pm.get_system_message()[:200]}")
```
