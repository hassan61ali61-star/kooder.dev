# GPT-5-Codex Caching Analysis

## Problem Statement
The commit `cdce516` added support for GPT-5-codex using the Responses API, but **prompt caching is not working**. This is a critical issue because:
1. Prompt caching can reduce costs by up to 90% for repeated prompts
2. It can reduce latency by up to 80%
3. GPT-5 models are likely more expensive than previous models

## Root Cause Analysis

### 1. **Responses API Format Mismatch**
The current implementation converts messages to a simple string format:
```python
# Current implementation in responses_api_handler.py
def _convert_messages_to_input(self, messages: list[dict]) -> str:
    input_parts = []
    for msg in messages:
        role = msg.get('role', 'user')
        content = msg.get('content', '')
        
        if role == 'system':
            input_parts.append(f"System: {content}")
        elif role == 'user':
            input_parts.append(f"User: {content}")
    
    return "\n\n".join(input_parts)
```

**Problem:** This simple string conversion does NOT preserve the structured message format needed for caching.

### 2. **Missing Structured Message Format**
According to OpenAI documentation and community reports, the Responses API requires **structured message objects** for caching to work:

```python
# Required format for caching
input=[
    {'type': 'message', 'role': 'developer', 'content': 'static system prompt'},
    {'type': 'message', 'role': 'user', 'content': 'User query'},
    {'type': 'message', 'role': 'assistant', 'content': 'Previous response'}
]
```

Not a simple concatenated string.

### 3. **Missing prompt_cache_key Parameter**
The Responses API supports a `prompt_cache_key` parameter that helps optimize cache hit rates:
- Not currently being passed in the implementation
- Helps OpenAI route requests to the same cache
- Especially useful when many requests share common prefixes

### 4. **Role Mapping Issues**
- Current code uses `'system'` role
- For GPT-5 models, the `'developer'` role should be used for system-level instructions
- This affects caching effectiveness

### 5. **Cache Statistics Not Tracked**
The Responses API returns cache statistics in `usage.input_tokens_details.cached_tokens`, but the current implementation doesn't properly extract or track these for Responses API.

## What Needs to Be Fixed

### 1. **Convert to Structured Message Format** ✅ CRITICAL
Change `_convert_messages_to_input()` to return structured message objects instead of strings:

```python
def _convert_messages_to_input(self, messages: list[dict]) -> list[dict]:
    """Convert Chat Completions messages to Responses API structured format."""
    structured_messages = []
    
    for msg in messages:
        role = msg.get('role', 'user')
        content = msg.get('content', '')
        
        # Map roles appropriately
        if role == 'system':
            # Use 'developer' role for GPT-5 system instructions
            structured_msg = {
                'type': 'message',
                'role': 'developer',  # Changed from 'system'
                'content': content
            }
        elif role == 'user':
            structured_msg = {
                'type': 'message',
                'role': 'user',
                'content': content
            }
        elif role == 'assistant':
            structured_msg = {
                'type': 'message',
                'role': 'assistant',
                'content': content
            }
        elif role == 'tool':
            # Tool results need special handling
            tool_name = msg.get('name', 'unknown')
            structured_msg = {
                'type': 'message',
                'role': 'user',  # Tool results typically go back as user messages
                'content': f"Tool result ({tool_name}): {content}"
            }
        
        structured_messages.append(structured_msg)
    
    return structured_messages
```

### 2. **Add prompt_cache_key Parameter** ✅ IMPORTANT
Generate and pass a consistent cache key:

```python
# In responses_api_handler.py handle() method
def handle(self, llm_instance, messages: list[dict], kwargs: dict, ...):
    # Convert messages to structured format
    structured_input = self._convert_messages_to_input(messages)
    
    # Generate cache key based on system/developer messages
    cache_key = self._generate_cache_key(messages)
    if cache_key:
        kwargs['prompt_cache_key'] = cache_key
    
    # Call API with structured input
    resp = llm_instance._completion_unwrapped(input=structured_input, *args, **kwargs)
```

### 3. **Update API Call Parameters** ✅ CRITICAL
Change from passing `input=string` to `input=list[dict]`:

```python
# BEFORE (not working for cache):
resp = llm_instance._completion_unwrapped(input=input_text, *args, **kwargs)

# AFTER (works with cache):
resp = llm_instance._completion_unwrapped(input=structured_messages, *args, **kwargs)
```

### 4. **Extract Cache Statistics** ✅ IMPORTANT
Update `_convert_responses_to_completion_format()` to properly extract cache hit tokens:

```python
# In _convert_responses_to_completion_format()
usage = getattr(resp, 'usage', None) or (resp.get('usage') if hasattr(resp, 'get') else None)
if usage:
    input_tokens = usage.get('input_tokens', 0)
    output_tokens = usage.get('output_tokens', 0)
    
    # Extract cache statistics
    input_tokens_details = usage.get('input_tokens_details', {})
    cached_tokens = input_tokens_details.get('cached_tokens', 0)
    
    # Create usage with cache info
    completion_resp.usage = Usage(
        prompt_tokens=input_tokens,
        completion_tokens=output_tokens,
        total_tokens=input_tokens + output_tokens,
        prompt_tokens_details={
            'cached_tokens': cached_tokens  # This enables cache tracking
        }
    )
```

### 5. **Add GPT-5-Codex to Cache Supported Models** ✅ CRITICAL
Update `CACHE_PROMPT_SUPPORTED_MODELS` in `llm.py`:

```python
CACHE_PROMPT_SUPPORTED_MODELS = [
    # ... existing models ...
    'gpt-5-codex',  # Add this
    'gpt-5*',       # Add this for all GPT-5 variants
    'o3-mini',      # Already works according to reports
]
```

### 6. **Content Format for Responses API** ✅ OPTIONAL
For better compatibility, wrap content in proper format:

```python
# Instead of plain string content:
'content': 'Hello world'

# Use structured content:
'content': [{'type': 'input_text', 'text': 'Hello world'}]
```

## Implementation Priority

### Phase 1: Critical Fixes (Required for caching to work)
1. ✅ Change `_convert_messages_to_input()` to return structured messages (list[dict])
2. ✅ Update role mapping (system → developer for GPT-5)
3. ✅ Add gpt-5-codex to `CACHE_PROMPT_SUPPORTED_MODELS`
4. ✅ Update API call to pass structured input instead of string

### Phase 2: Cache Optimization (Important for tracking)
1. ✅ Extract and track cached_tokens from response usage
2. ✅ Add `prompt_cache_key` parameter support
3. ✅ Implement cache key generation based on static message prefix

### Phase 3: Enhancement (Nice to have)
1. Use structured content format `[{'type': 'input_text', 'text': '...'}]`
2. Add cache hit rate monitoring and logging
3. Implement cache key strategies for different use cases

## Testing Strategy

After implementation, verify caching works by:

1. **Make two identical requests** with >1024 token system prompt
2. **Check response usage statistics**:
   ```python
   print(response.usage.input_tokens_details.cached_tokens)
   # Should be > 0 on second request
   ```
3. **Monitor cost reduction** in logs
4. **Test with different scenarios**:
   - Same system prompt, different user input
   - Using prompt_cache_key
   - Multi-turn conversations

## Expected Outcomes

After fixes:
- ✅ Cache hit tokens > 0 for repeated prompts
- ✅ 50-90% cost reduction on input tokens (for cached portions)
- ✅ 50-80% latency reduction on cached requests
- ✅ Proper cache statistics in metrics and logs

## References

1. OpenAI Community: "Caching is borked for GPT 5 models" - https://community.openai.com/t/caching-is-borked-for-gpt-5-models/1359574
2. OpenAI Docs: Prompt Caching Guide - https://platform.openai.com/docs/guides/prompt-caching
3. OpenAI Docs: Responses API Reference - https://platform.openai.com/docs/api-reference/responses
4. AI SDK Provider Docs: OpenAI Responses - https://ai-sdk.dev/providers/ai-sdk-providers/openai

## Known Issues with GPT-5 Caching

Based on community reports (as of Sept 2024):
- Some users report caching "not working" for GPT-5 models
- Works fine for o3-mini with same code
- May be an OpenAI backend issue being resolved
- Our implementation should still follow best practices regardless
