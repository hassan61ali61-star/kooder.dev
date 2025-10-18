# Claude Haiku 4.5 Extended Thinking Fix

## Problem Summary

When using `claude-haiku-4-5-20251001` model via LiteLLM, the application was encountering this error:

```
litellm.BadRequestError: AnthropicException - {"type":"error","error":{"type":"invalid_request_error","message":"messages.1.content.0.type: Expected `thinking` or `redacted_thinking`, but found `text`. When `thinking` is enabled, a final `assistant` message must start with a thinking block (preceeding the lastmost set of `tool_use` and `tool_result` blocks). We recommend you include thinking blocks from previous turns. To avoid this requirement, disable `thinking`. Please consult our documentation at https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking"}}
```

## Root Cause

Claude Haiku 4.5 is **the first Haiku model to support extended thinking**. When extended thinking is enabled:

1. **Assistant messages must start with a thinking block** - Not regular text blocks
2. **In multi-turn conversations with tool use** - Thinking blocks must precede `tool_use` and `tool_result` blocks
3. **Thinking blocks from previous turns must be included** - For proper conversation continuity
4. **Signature verification** - Anthropic requires a base64 encoded signature from previous thinking blocks

### Why This Happens

- LiteLLM may auto-enable thinking for models that support it
- The application's message construction doesn't properly handle thinking blocks in multi-turn conversations
- The Operator agent uses tools extensively, triggering the multi-turn + tool use scenario
- The message history doesn't preserve and re-include thinking blocks from previous turns

## Solution Implemented

### Quick Fix: Disable Extended Thinking for Haiku 4.5

Modified `/workspace/kooder.dev/openhands/llm/llm.py` to explicitly disable extended thinking for Claude Haiku 4.5:

```python
# Explicitly disable Anthropic extended thinking for Opus 4.1 and Haiku 4.5 to avoid
# requiring 'thinking' content blocks. See issue #10510.
# Haiku 4.5 requires proper thinking block handling in multi-turn conversations
# which is not fully implemented yet.
_model_check = self.config.model.lower()
if 'claude-opus-4-1' in _model_check or 'claude-haiku-4-5' in _model_check or 'claude-haiku-4.5' in _model_check:
    kwargs['thinking'] = {'type': 'disabled'}
```

This fix:
- ✅ Prevents the error from occurring
- ✅ Allows Haiku 4.5 to work immediately
- ✅ Follows the same pattern as Opus 4.1 (which had similar issues)
- ✅ Is easy to revert when proper thinking block support is implemented

## Alternative Solutions (For Future Implementation)

### Option 1: Proper Thinking Block Handling

To fully support extended thinking with Haiku 4.5:

1. **Preserve thinking blocks in message history**
   - When processing LLM responses, extract and store thinking blocks
   - Include them in subsequent assistant messages

2. **Handle signatures correctly**
   - Store the base64 signature from thinking blocks
   - Pass it back in subsequent requests with tool use

3. **Message structure validation**
   - Ensure assistant messages start with thinking blocks when thinking is enabled
   - Order: thinking → tool_use → text

**Example proper implementation:**
```python
response = litellm.completion(
    model='anthropic/claude-haiku-4-5-20251001',
    messages=[
        {"role": "user", "content": "What's the weather?"},
        {
            "role": "assistant",
            "content": [
                {
                    "type": "thinking",
                    "thinking": "I need to use the weather tool...",
                    "signature": "WaUjzkypQ2mUEVM..."  # From previous response
                },
                {
                    "type": "tool_use",
                    "name": "get_weather",
                    "input": {"location": "Paris"}
                }
            ]
        }
    ],
    thinking={"type": "enabled", "budget_tokens": 1024}
)
```

### Option 2: Conditional Thinking Enablement

Only enable thinking for simple single-turn requests:
- Detect if conversation involves tool use
- Automatically disable thinking for multi-turn + tool scenarios
- Enable thinking for straightforward Q&A

### Option 3: Use Interleaved Thinking (Beta)

Anthropic offers "interleaved thinking" beta feature:
- Supports thinking blocks within tool use flows
- Requires beta header: `interleaved-thinking-2025-05-14`
- Budget tokens can exceed max_tokens (up to 200K context)

## Testing the Fix

After applying the fix, test with:

1. **Simple request:**
   ```python
   response = litellm.completion(
       model='anthropic/claude-haiku-4-5-20251001',
       messages=[{"role": "user", "content": "What is 2+2?"}]
   )
   ```

2. **Multi-turn with tools:**
   ```python
   # Should now work without thinking block errors
   # The system automatically disables thinking
   ```

3. **Verify in logs:**
   - Check that `thinking: {type: 'disabled'}` is in the request
   - No more "Expected thinking or redacted_thinking" errors

## Related Issues & References

### GitHub Issues
- **LiteLLM Issue #9020**: Extended thinking not working with 128k window
  - https://github.com/BerriAI/litellm/issues/9020
  
- **LiteLLM Issue #8961**: Pass "thinking" content back to Anthropic
  - https://github.com/BerriAI/litellm/issues/8961
  - Root cause: Thinking blocks not preserved in tool-calling scenarios

- **CrewAI Issue #2323**: Expected thinking or redacted_thinking error
  - https://github.com/crewAIInc/crewAI/issues/2323

### Documentation
- **Anthropic Extended Thinking Guide**:
  https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking

- **LiteLLM Reasoning Content**:
  https://docs.litellm.ai/docs/reasoning_content

- **LiteLLM Anthropic Provider**:
  https://docs.litellm.ai/docs/providers/anthropic

### Key Learnings from Community

1. **Thinking blocks must be preserved**: When using thinking with tools, you must include thinking blocks from previous turns with their signatures

2. **Order matters**: In assistant messages, thinking blocks must come before tool_use blocks

3. **Disable thinking for tool-heavy workflows**: Many projects disable thinking when extensive tool use is required

4. **AWS Bedrock has same issue**: The problem occurs across providers (Anthropic direct, Bedrock, Vertex AI)

## Model Specifications: Claude Haiku 4.5

- **Model ID**: `claude-haiku-4-5-20251001`
- **Release Date**: October 15, 2025
- **Context Window**: 200K tokens
- **Max Output**: 64K tokens
- **Pricing**: $1/M input, $5/M output
- **Extended Thinking**: ✅ Supported (first Haiku with this feature)
- **Thinking Budget**: Minimum 1,024 tokens, recommended start at minimum
- **Tool Use**: ✅ Supported with proper thinking block handling

### Performance Notes
- 2x faster than Sonnet 4 for many workloads
- Near-frontier coding capabilities
- Supports both "near-instant" and "extended thinking" modes
- Best for: fast responses, high-volume workloads, cost-sensitive applications

## Rollback Instructions

If you need to revert this fix:

```bash
cd /workspace/kooder.dev
git diff openhands/llm/llm.py  # Review the change
git checkout openhands/llm/llm.py  # Revert if needed
```

## Future Work

To fully support extended thinking with Haiku 4.5:

1. [ ] Implement thinking block preservation in conversation history
2. [ ] Add signature handling for multi-turn conversations
3. [ ] Create message structure validator for thinking mode
4. [ ] Add tests for thinking + tool use scenarios
5. [ ] Consider implementing interleaved thinking beta support
6. [ ] Update documentation for enabling thinking per-request

## Status

✅ **FIXED** - Extended thinking is now disabled for Claude Haiku 4.5, preventing the error.

The model works normally without extended thinking. When proper thinking block support is implemented, the fix can be reverted to enable the feature.
