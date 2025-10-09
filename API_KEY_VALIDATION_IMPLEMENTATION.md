# API Key Validation for Multi-Agent System

## Overview
This implementation adds a verification system that prevents users from starting conversations when required API keys are missing for the agents in the multi-agent system.

## Problem Statement
Previously, the system only checked for a single LLM API key (from settings). With the multi-agent system, different agents can use different LLM providers, and the API key validation needed to be updated to:
1. Check all agents' configured providers
2. Identify which providers need API keys
3. Validate that all required providers have API keys configured
4. Provide detailed error messages indicating which agents are affected

## Implementation Details

### Backend Changes

#### 1. New Validation Function (`openhands/server/routes/manage_conversations.py`)

Added `_validate_agent_api_keys()` function that:
- Loads the user's settings and multi-agent configuration
- Uses the unified API key management system via `MultiAgentConfig.get_missing_api_keys()`
- Maps missing providers to affected agents with their roles
- Returns validation status, missing providers list, and affected agents mapping

```python
async def _validate_agent_api_keys(user_id: str) -> tuple[bool, list[str], dict[str, list[str]]]:
    """
    Validate that all agents in the multi-agent system have API keys configured.
    
    Returns:
        tuple: (is_valid, missing_providers, agents_affected_by_provider)
    """
```

#### 2. Integration into Conversation Creation

Modified `_create_new_conversation()` to:
- Call validation immediately after loading settings
- Construct detailed error messages listing:
  - Which provider is missing API keys
  - Which agents are affected by each missing provider
- Raise `LLMAuthenticationError` with comprehensive error message
- Block conversation creation before any resources are allocated

```python
# Validate API keys for all agents before starting conversation
is_valid, missing_providers, agents_affected = await _validate_agent_api_keys(user_id)
if not is_valid:
    # Construct detailed error message
    error_details = []
    for provider, agents in agents_affected.items():
        agent_list = ", ".join(agents)
        error_details.append(f"Provider '{provider}' is missing API key. Affected agents: {agent_list}")
    
    error_message = "Cannot start conversation: Missing API keys for agents. " + "; ".join(error_details)
    
    raise LLMAuthenticationError(error_message)
```

### Frontend Changes

#### Updated Hook (`frontend/src/hooks/mutation/use-create-conversation.ts`)

Added error handling to the `useCreateConversation` hook:
- Added `onError` callback to the mutation
- Extracts error message from backend response
- Displays error message using toast notification
- Logs detailed error information for debugging

```typescript
onError: (error: unknown) => {
  // Handle API key validation errors and other errors
  if (error instanceof AxiosError && error.response?.data) {
    const errorData = error.response.data;
    const errorMessage = errorData.message || "Failed to create conversation";
    displayErrorToast(errorMessage);
    
    console.error("Failed to create conversation:", {
      message: errorMessage,
      msg_id: errorMsgId,
      status: error.response.status,
    });
  } else {
    displayErrorToast("Failed to create conversation. Please try again.");
  }
}
```

## How It Works

### Flow Diagram
```
User clicks "Start Conversation"
    ↓
Frontend: useCreateConversation() hook
    ↓
Backend: POST /api/conversations
    ↓
Backend: _create_new_conversation()
    ↓
Backend: Load user settings
    ↓
Backend: _validate_agent_api_keys()
    ↓
Backend: Load multi-agent configuration
    ↓
Backend: Check each agent's provider
    ↓
Backend: Validate API keys exist for all providers
    ↓
    ├─ Valid → Continue with conversation creation
    │
    └─ Invalid → Construct error message
              → Raise LLMAuthenticationError
              → Return 400 status with detailed message
              → Frontend displays error toast
              → User sees which providers need configuration
```

### Validation Logic

1. **Unified Mode**: All agents use the same provider
   - Checks if the unified provider has an API key
   - If missing, all agents are listed as affected

2. **Individual Mode**: Each agent can have a different provider
   - Checks each agent's configured provider
   - Groups agents by provider
   - Reports missing keys for each provider
   - Lists which agents are affected by each missing provider

### Error Message Example

**Unified Mode** (all agents use Anthropic, but key is missing):
```
Cannot start conversation: Missing API keys for agents. Provider 'anthropic' is missing API key. Affected agents: Kooder (Main Orchestrator), Executor (Task Execution), Designer (UI/UX Design), CodeSeeker (Code Seeker), Reviewer (Code Review & Analysis)
```

**Individual Mode** (mixed providers, OpenAI key missing):
```
Cannot start conversation: Missing API keys for agents. Provider 'openai' is missing API key. Affected agents: Executor (Task Execution), Reviewer (Code Review & Analysis)
```

## Integration with Existing Systems

### Uses Existing API Key Management
The validation leverages the unified API key management system already in place:
- `MultiAgentConfig.get_missing_api_keys(settings)` - checks all possible sources
- `api_key_manager` - unified key resolution across configurations
- Settings store - loads user's LLM settings for fallback keys

### Consistent Error Handling
- Raises `LLMAuthenticationError` - same exception as before
- Returns 400 status code with `STATUS$ERROR_LLM_AUTHENTICATION` message ID
- Frontend uses existing error toast system

## Testing

### Unit Test Results
```bash
$ python test_api_key_validation.py

Test 1: Unified mode with no API keys
Missing providers: ['anthropic']
PASS

Test 2: Unified mode with API key configured
Missing providers: []
PASS

Test 3: Individual mode with multiple providers, some missing keys
Missing providers: ['openai']
PASS

Test 4: Mapping agents affected by missing providers
Agents affected by missing providers:
  anthropic: Kooder (Main Orchestrator), Executor (Task Execution), Designer (UI/UX Design), CodeSeeker (Code Seeker), Reviewer (Code Review & Analysis)
```

## Benefits

1. **Early Validation**: Prevents wasted resources by checking before conversation creation
2. **Clear Feedback**: Users know exactly which API keys are missing and which agents are affected
3. **Multi-Agent Aware**: Correctly handles both unified and individual configuration modes
4. **Comprehensive**: Checks all possible API key sources (multi-agent config, settings, env vars)
5. **User-Friendly**: Error messages include agent names and roles for clarity

## Files Modified

### Backend
- `openhands/server/routes/manage_conversations.py`
  - Added `_validate_agent_api_keys()` function
  - Integrated validation into `_create_new_conversation()`
  - Added imports for multi-agent configuration

### Frontend
- `frontend/src/hooks/mutation/use-create-conversation.ts`
  - Added error handling to mutation
  - Added AxiosError import
  - Added toast notification for errors

## Migration Notes

- **Backward Compatible**: Existing single-agent setups continue to work
- **No Database Changes**: Uses existing settings and configuration storage
- **No Breaking Changes**: API endpoints remain the same
- **Enhanced UX**: Users get better error messages

## Future Enhancements

Potential improvements for future iterations:
1. Add a visual indicator in the UI showing which agents are properly configured
2. Provide a "Configure API Keys" button in the error message
3. Add validation before the user starts typing (proactive validation)
4. Cache validation results to reduce database queries
5. Add API key validation endpoint that frontend can call independently

## Configuration Reference

### Example Multi-Agent Config with API Keys

**Unified Mode** (all agents share one provider):
```json
{
  "configuration_mode": "unified",
  "unified_provider": "anthropic",
  "unified_model": "claude-sonnet-4-20250514",
  "provider_api_keys": {
    "anthropic": "sk-ant-xxxxx"
  }
}
```

**Individual Mode** (agents use different providers):
```json
{
  "configuration_mode": "individual",
  "unified_provider": "anthropic",
  "provider_api_keys": {
    "anthropic": "sk-ant-xxxxx",
    "openai": "sk-xxxxx"
  },
  "agent_configs": {
    "Executor": {
      "provider": "openai",
      "model": "gpt-4",
      "use_default": false
    },
    "Kooder": {
      "provider": "anthropic",
      "use_default": true
    }
  }
}
```

## Summary

This implementation ensures that users cannot start conversations without proper API key configuration for all agents in the multi-agent system. It provides clear, actionable error messages that guide users to configure the necessary API keys before proceeding. The validation is comprehensive, checking all possible sources of API keys and correctly handling both unified and individual configuration modes.
