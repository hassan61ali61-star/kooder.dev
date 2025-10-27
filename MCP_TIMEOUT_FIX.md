# MCP Connection Timeout Fix

## Problem Summary

**Issue:** MCP was attempting to connect to disabled providers (e.g., `context7: False`), causing 30-second timeout errors during conversation initialization.

**Root Cause:** The `deployment_tokens` dictionary included ALL tokens from user settings, regardless of their enabled/disabled status in `mcp_enabled_status`. These tokens were passed to `agent_session.py` which added them as environment variables, causing MCP to attempt connections to disabled providers.

## Evidence from Logs

```
Line 53:  🔧 [MCP_ENABLED] Loaded enabled status: {'context7': False}
Line 83:  Adding deployment token for service: context7   ❌ WRONG!
Line 150: McpError connecting to http://host.docker.internal:36230/mcp/sse: 
          Timed out while waiting for response to ClientRequest. Waited 30.0 seconds.
```

## Solution Implemented

### File: `openhands/server/session/session.py`

**Changes:**

1. **Moved `mcp_enabled_status` loading before token filtering** (lines 290-296)
   - Extract enabled/disabled status FIRST

2. **Added filtering logic** (lines 298-311)
   - Created `filtered_deployment_tokens` dictionary
   - Only includes providers where `mcp_enabled_status.get(service, True) == True`
   - Logs which providers are included vs skipped
   - **Disabled providers are completely excluded**

3. **Updated all MCP server configuration blocks** (lines 313+)
   - Changed from `deployment_tokens` to `filtered_deployment_tokens`
   - Affects: Vercel, Notion, Linear, Supabase, Netlify, Sentry, Context7, Figma, Stripe

### Key Code Changes

**Before:**
```python
self.deployment_tokens = deployment_tokens  # Includes ALL tokens
logger.info(f"📦 Total deployment tokens in session: {list(deployment_tokens.keys())}")
```

**After:**
```python
# Filter to only ENABLED providers
filtered_deployment_tokens = {}
for service, token in deployment_tokens.items():
    is_enabled = mcp_enabled_status.get(service, True)
    if is_enabled:
        filtered_deployment_tokens[service] = token
        logger.info(f"✅ [MCP_FILTER] Including {service} (enabled)")
    else:
        logger.info(f"⏭️  [MCP_FILTER] Skipping {service} (disabled by user)")

self.deployment_tokens = filtered_deployment_tokens
logger.info(f"📦 Total deployment tokens in session (after filtering): {list(filtered_deployment_tokens.keys())}")
```

## Expected Behavior After Fix

### When context7 is DISABLED (`mcp_enabled_status['context7'] = False`):

1. ✅ Token is extracted: `"✅ Extracted token for context7 (length: 7)"`
2. ✅ Enabled status loaded: `"🔧 [MCP_ENABLED] Loaded enabled status: {'context7': False}"`
3. ✅ **NEW:** Token filtered out: `"⏭️ [MCP_FILTER] Skipping context7 (disabled by user)"`
4. ✅ **NEW:** Not added to env vars: **NO** `"Adding deployment token for service: context7"` message
5. ✅ **NEW:** No MCP connection attempt: **NO** timeout errors
6. ✅ **NEW:** Conversation starts immediately

### When context7 is ENABLED (`mcp_enabled_status['context7'] = True`):

1. ✅ Token is extracted
2. ✅ Enabled status loaded: `{'context7': True}`
3. ✅ Token included: `"✅ [MCP_FILTER] Including context7 (enabled)"`
4. ✅ Added to env vars
5. ✅ MCP connects successfully
6. ✅ Tools available to agents

## Testing Checklist

- [ ] Create conversation with context7 disabled → No timeout
- [ ] Create conversation with context7 enabled → Connects successfully
- [ ] Verify enabled MCP providers still work (Vercel, Notion, etc.)
- [ ] Check logs for new `[MCP_FILTER]` messages
- [ ] Confirm no `"Adding deployment token for service: context7"` when disabled

## Related Files

- `openhands/server/session/session.py` - Main fix location
- `openhands/server/session/agent_session.py` - Receives filtered tokens
- `openhands/integrations/oauth/token_refresh.py` - Token refresh (Phase 3, already working)

## Phase 3 Token Refresh Status

✅ **Phase 3 is COMPLETE and WORKING** (see `/workspace/PHASE3_FINAL_ANALYSIS.md`)

- Token refresh logic is functional
- Settings passing is correct
- Background task is configured
- This timeout issue was **NOT** a Phase 3 problem

## Commit Message

```
fix(mcp): Prevent connection attempts to disabled MCP providers

- Filter deployment_tokens based on mcp_enabled_status before passing to agent_session
- Only include providers where enabled status is True or not explicitly False
- Prevents 30-second timeout errors when providers are disabled via UI
- Adds logging for included/skipped providers

Fixes: MCP timeout when context7 (or other providers) are disabled
Related: Phase 3 token refresh implementation (already working)
```
