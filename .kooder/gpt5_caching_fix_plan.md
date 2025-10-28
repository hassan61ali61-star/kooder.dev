# GPT-5-Codex Caching Fix - Implementation Plan

## Summary
Commit `cdce516` added GPT-5-codex support but caching doesn't work because the Responses API handler converts messages to plain strings instead of structured message objects required for caching.

## Files to Modify

### 1. `openhands/llm/responses_api_handler.py`
**Changes needed:**

#### A. Update `_convert_messages_to_input()` signature and implementation
**Current:** Returns `str` (plain text concatenation)
**Required:** Returns `list[dict]` (structured message objects)

```python
# BEFORE:
def _convert_messages_to_input(self, messages: list[dict]) -> str:
    input_parts = []
    for msg in messages:
        role = msg.get('role', 'user')
        content = msg.get('content', '')
        if role == 'system':
            input_parts.append(f"System: {content}")
        # ...
    return "\n\n".join(input_parts)  # Returns string

# AFTER:
def _convert_messages_to_input(self, messages: list[dict]) -> list[dict]:
    structured_messages = []
    for msg in messages:
        role = msg.get('role', 'user')
        content = msg.get('content', '')
        
        # Map to Responses API format
        if role == 'system':
            structured_msg = {
                'type': 'message',
                'role': 'developer',  # GPT-5 uses 'developer' instead of 'system'
                'content': self._format_content(content)
            }
        elif role in ['user', 'assistant']:
            structured_msg = {
                'type': 'message',
                'role': role,
                'content': self._format_content(content)
            }
        elif role == 'tool':
            # Tool results go back as user messages in Responses API
            tool_name = msg.get('name', 'unknown')
            structured_msg = {
                'type': 'message',
                'role': 'user',
                'content': self._format_content(f"Tool result ({tool_name}): {content}")
            }
        
        structured_messages.append(structured_msg)
    
    return structured_messages
```

#### B. Add `_format_content()` helper method
```python
def _format_content(self, content: str | list) -> str | list:
    """Format content for Responses API.
    
    If content is already a list (structured format), return as-is.
    If content is a string, return it directly for simplicity.
    For full compatibility, could wrap in [{'type': 'input_text', 'text': content}]
    """
    if isinstance(content, list):
        return content
    return content  # Simple string format works
```

#### C. Add cache key generation method
```python
def _generate_cache_key(self, messages: list[dict]) -> str | None:
    """Generate a cache key based on static message prefix.
    
    For optimal caching, use a key that represents the static portion
    of your prompts (e.g., system instructions that don't change).
    """
    # Extract first system/developer message as cache key basis
    for msg in messages:
        if msg.get('role') in ['system', 'developer']:
            content = msg.get('content', '')
            if isinstance(content, str) and len(content) > 100:
                # Use hash of system prompt as cache key
                import hashlib
                return hashlib.md5(content[:1000].encode()).hexdigest()
    return None
```

#### D. Update `handle()` method to pass cache key
```python
def handle(self, llm_instance, messages: list[dict], kwargs: dict, mock_function_calling: bool, args: tuple) -> ModelResponse:
    # Convert messages to structured format (not string!)
    structured_input = self._convert_messages_to_input(messages)
    
    # Add cache key if caching is enabled
    if llm_instance.is_caching_prompt_active():
        cache_key = self._generate_cache_key(messages)
        if cache_key:
            kwargs['prompt_cache_key'] = cache_key
    
    # ... rest of the method
    
    # Call with structured input
    resp = llm_instance._completion_unwrapped(input=structured_input, *args, **kwargs)
```

#### E. Update `_convert_responses_to_completion_format()` - Fix cache token extraction
The current implementation may not properly extract `cached_tokens` from Responses API format.

```python
def _convert_responses_to_completion_format(self, resp: Any, model_name: str) -> ModelResponse:
    # ... existing code ...
    
    # IMPROVED: Extract cache statistics properly
    usage = getattr(resp, 'usage', None) or (resp.get('usage') if hasattr(resp, 'get') else None)
    if usage:
        # Handle both dict and Pydantic usage object
        if isinstance(usage, dict):
            input_tokens = usage.get('input_tokens', 0)
            output_tokens = usage.get('output_tokens', 0)
            
            # Extract cached tokens from input_tokens_details
            input_tokens_details = usage.get('input_tokens_details', {})
            cached_tokens = input_tokens_details.get('cached_tokens', 0)
            
            completion_resp.usage = Usage(
                prompt_tokens=input_tokens,
                completion_tokens=output_tokens,
                total_tokens=input_tokens + output_tokens,
                prompt_tokens_details=PromptTokensDetails(
                    cached_tokens=cached_tokens  # This is critical!
                )
            )
        else:
            # Handle Pydantic usage object
            input_tokens = getattr(usage, 'input_tokens', 0)
            output_tokens = getattr(usage, 'output_tokens', 0)
            
            # Extract from input_tokens_details
            input_details = getattr(usage, 'input_tokens_details', None)
            cached_tokens = getattr(input_details, 'cached_tokens', 0) if input_details else 0
            
            completion_resp.usage = Usage(
                prompt_tokens=input_tokens,
                completion_tokens=output_tokens,
                total_tokens=input_tokens + output_tokens,
                prompt_tokens_details=PromptTokensDetails(
                    cached_tokens=cached_tokens
                )
            )
```

### 2. `openhands/llm/llm.py`
**Changes needed:**

#### A. Add GPT-5 models to cache supported list
```python
# Line 56-71 - Update CACHE_PROMPT_SUPPORTED_MODELS
CACHE_PROMPT_SUPPORTED_MODELS = [
    'claude-3-7-sonnet-20250219',
    # ... existing Claude models ...
    
    # Add OpenAI models with caching support
    'gpt-5-codex',
    'gpt-5*',      # All GPT-5 variants
    'o3-mini',
    'gpt-4o',
    'gpt-4o-mini',
]
```

#### B. Import PromptTokensDetails (if not already)
Make sure this is imported at the top:
```python
from litellm import PromptTokensDetails
```

## Testing Checklist

After implementation:

### 1. Basic Caching Test
```python
# Make request with >1024 token system prompt
# Check that cached_tokens > 0 on second identical request
```

### 2. Cache Key Test
```python
# Verify prompt_cache_key is being passed in kwargs
# Check logs for "prompt_cache_key" parameter
```

### 3. Cache Statistics Test
```python
# Verify cache hit tokens appear in:
# - Response usage.input_tokens_details.cached_tokens
# - Metrics tracking
# - Log output: "Input tokens (cache hit): X"
```

### 4. Cost Reduction Test
```python
# Compare cost of first vs second identical request
# Should see ~50-90% reduction in input token costs
```

## Implementation Notes

### Why Structured Messages Matter
OpenAI's Responses API uses structured message objects for:
1. **Cache key generation** - Hash is based on structured format
2. **Message role preservation** - System vs developer vs user
3. **Content format handling** - Text vs multimodal content
4. **Conversation state** - Multi-turn conversation tracking

Plain string concatenation breaks all of these features.

### Why `developer` Role
GPT-5 models use a three-tier authority system:
1. **Platform** - OpenAI's base instructions
2. **Developer** - Your system instructions (highest priority for you)
3. **User** - End user inputs

Using `developer` instead of `system` gives your instructions higher priority.

### Cache Key Strategy
The `prompt_cache_key` helps OpenAI route requests to the same server/cache:
- Use consistent keys for similar workloads
- Hash system prompt content for uniqueness
- Don't include dynamic data in the key
- Keep it under 15 RPM per unique key to avoid cache overflow

## Potential Issues

### 1. Content Format Compatibility
**Issue:** Messages with complex content (lists of dicts) need proper handling
**Solution:** The `_format_content()` helper handles both string and list content

### 2. Tool Call Formatting
**Issue:** Tool calls in Responses API format differ from Chat Completions
**Solution:** Existing `_convert_tools_to_responses_format()` handles this

### 3. GPT-5 Caching Backend Issues
**Warning:** Some community reports suggest GPT-5 caching had backend issues
**Mitigation:** Our implementation follows best practices; issues are on OpenAI's side

## Expected Results

After implementation:
- ✅ `cached_tokens > 0` in usage statistics
- ✅ 50-90% cost reduction on repeated prompts
- ✅ 50-80% latency improvement on cache hits
- ✅ Cache hit rate visible in logs and metrics
- ✅ Proper prompt_cache_key parameter passed to API

## Rollback Plan

If issues occur:
1. The changes are isolated to `responses_api_handler.py`
2. Can quickly revert to string-based input
3. Responses API models can fall back to Chat Completions API if needed
