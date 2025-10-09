# API Key Validation Flow

## Visual Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          USER STARTS CONVERSATION                        │
│                    (Clicks button or submits task)                       │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│                                                                          │
│  useCreateConversation() Hook                                           │
│    └─→ mutationFn: OpenHands.createConversation()                      │
│        POST /api/conversations                                          │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              BACKEND                                     │
│                                                                          │
│  Route: POST /api/conversations                                         │
│    └─→ new_conversation()                                               │
│         └─→ _create_new_conversation()                                  │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         LOAD USER SETTINGS                               │
│                                                                          │
│  settings_store.load()                                                  │
│    └─→ Get user's LLM configuration                                     │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    ⚠️ API KEY VALIDATION CHECK ⚠️                        │
│                                                                          │
│  _validate_agent_api_keys(user_id)                                      │
│    │                                                                     │
│    ├─→ Load multi-agent configuration                                   │
│    │   (unified or individual mode)                                     │
│    │                                                                     │
│    ├─→ Get required providers for all agents                            │
│    │   • Unified mode: 1 provider for all agents                        │
│    │   • Individual mode: Each agent may use different provider         │
│    │                                                                     │
│    ├─→ Check API keys for each provider                                 │
│    │   Sources checked:                                                 │
│    │   1. multi_agent_config.provider_api_keys                          │
│    │   2. settings.llm_api_key (fallback)                               │
│    │   3. Environment variables (via api_key_manager)                   │
│    │                                                                     │
│    └─→ Map missing providers to affected agents                         │
│        Example: "anthropic" → [Kooder, Executor, Designer, ...]         │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
        ┌───────────────────┐       ┌──────────────────────┐
        │   VALIDATION OK   │       │  VALIDATION FAILED   │
        │                   │       │                      │
        │ All API keys      │       │ One or more API keys │
        │ configured        │       │ missing              │
        └─────────┬─────────┘       └──────────┬───────────┘
                  │                             │
                  ▼                             ▼
    ┌─────────────────────────┐   ┌───────────────────────────────────────┐
    │ Continue Conversation   │   │ Construct Detailed Error Message      │
    │ Creation                │   │                                       │
    │                         │   │ For each missing provider:            │
    │ • Generate ID           │   │   "Provider 'X' is missing API key.   │
    │ • Initialize agents     │   │    Affected agents: A, B, C"          │
    │ • Start session         │   │                                       │
    └─────────┬───────────────┘   └───────────────┬───────────────────────┘
              │                                   │
              ▼                                   ▼
    ┌─────────────────────────┐   ┌───────────────────────────────────────┐
    │ Return Success          │   │ Raise LLMAuthenticationError          │
    │                         │   │                                       │
    │ {                       │   │ Error contains:                       │
    │   status: "ok",         │   │ • Message with all missing providers  │
    │   conversation_id: "x"  │   │ • List of affected agents             │
    │ }                       │   │ • HTTP 400 status                     │
    └─────────┬───────────────┘   └───────────────┬───────────────────────┘
              │                                   │
              ▼                                   ▼
    ┌─────────────────────────┐   ┌───────────────────────────────────────┐
    │ FRONTEND: onSuccess     │   │ FRONTEND: onError                     │
    │                         │   │                                       │
    │ • Track event           │   │ • Extract error.response.data.message │
    │ • Invalidate queries    │   │ • displayErrorToast(message)          │
    │ • Navigate to /conv/X   │   │ • Log error details                   │
    └─────────────────────────┘   └───────────────────────────────────────┘
```

## Key Components

### 1. Validation Function

**Location**: `openhands/server/routes/manage_conversations.py:48-104`

**Purpose**: Central validation logic for all agents

**Returns**:
```python
(is_valid, missing_providers, agents_affected_by_provider)
# Example:
(False, ["anthropic"], {"anthropic": ["Kooder (Main Orchestrator)", ...]})
```

### 2. Integration Point

**Location**: `openhands/server/routes/manage_conversations.py:148-164`

**Purpose**: Block conversation creation early if validation fails

**Logic**:
```python
is_valid, missing_providers, agents_affected = await _validate_agent_api_keys(user_id)
if not is_valid:
    # Build detailed error message
    # Raise LLMAuthenticationError
    # User gets clear feedback
```

### 3. Error Handling

**Location**: `frontend/src/hooks/mutation/use-create-conversation.ts:48-69`

**Purpose**: Display backend error messages to user

**Features**:
- Extracts detailed message from backend
- Shows toast notification
- Logs for debugging

## Configuration Examples

### Scenario 1: Unified Mode (All agents use Anthropic)

```json
{
  "configuration_mode": "unified",
  "unified_provider": "anthropic",
  "provider_api_keys": {
    "anthropic": null  ← MISSING!
  }
}
```

**Result**: ❌ Validation fails  
**Error**: "Provider 'anthropic' is missing API key. Affected agents: Kooder, Executor, Designer, CodeSeeker, Reviewer"

### Scenario 2: Individual Mode (Mixed providers)

```json
{
  "configuration_mode": "individual",
  "provider_api_keys": {
    "anthropic": "sk-ant-xxx",  ← OK
    "openai": null              ← MISSING!
  },
  "agent_configs": {
    "Kooder": { "provider": "anthropic", "use_default": false },
    "Executor": { "provider": "openai", "use_default": false }
  }
}
```

**Result**: ❌ Validation fails  
**Error**: "Provider 'openai' is missing API key. Affected agents: Executor"

### Scenario 3: All Keys Configured

```json
{
  "configuration_mode": "unified",
  "unified_provider": "anthropic",
  "provider_api_keys": {
    "anthropic": "sk-ant-xxx"  ← OK
  }
}
```

**Result**: ✅ Validation passes  
**Action**: Conversation creation proceeds normally

## Error Response Format

When validation fails, the backend returns:

```json
{
  "status": "error",
  "message": "Cannot start conversation: Missing API keys for agents. Provider 'anthropic' is missing API key. Affected agents: Kooder (Main Orchestrator), Executor (Task Execution), Designer (UI/UX Design), CodeSeeker (Code Seeker), Reviewer (Code Review & Analysis)",
  "msg_id": "STATUS$ERROR_LLM_AUTHENTICATION"
}
```

**HTTP Status**: 400 Bad Request

## Success vs Failure Comparison

| Aspect | ✅ Validation Success | ❌ Validation Failure |
|--------|----------------------|----------------------|
| **Check** | All required API keys present | One or more API keys missing |
| **Action** | Continue to conversation creation | Stop and return error |
| **User Experience** | Redirected to conversation page | Error toast with details |
| **Resources** | Conversation ID created, session started | No resources allocated |
| **Message** | None (success flow) | Detailed error listing providers and agents |

## Benefits of This Approach

1. **Early Validation**: Checks before any resources are created
2. **Comprehensive**: Covers all agents and providers
3. **Clear Feedback**: Users know exactly what's missing
4. **Smart Detection**: Uses existing API key management system
5. **Flexible**: Works with both unified and individual modes
6. **Safe**: Prevents partial/broken conversation creation

## Integration Points

The validation integrates with:
- ✅ MultiAgentConfig system
- ✅ Unified API key manager
- ✅ Settings store
- ✅ Existing error handling (LLMAuthenticationError)
- ✅ Frontend toast system
- ✅ Backend logging

## Future Enhancements

Potential improvements:
1. Pre-validation before user clicks (show warning icon)
2. "Configure Keys" button in error message
3. Detailed configuration guide link
4. Caching of validation results
5. Batch validation endpoint for checking before user interaction
