# OAuth Connect Button Bug Investigation

## Problem Description
When clicking the "Connect" button for any provider in MCP & Integrations settings:
- **First click**: Shows popup error "Unexpected token '<', '<!DOCTYPE'... is not valid JSON"
- **Second click**: Works correctly and redirects to OAuth flow

## Root Cause
React state timing issue in `/frontend/src/routes/mcp-settings.tsx`:

```typescript
// Line 54-64: OAuth hook created with activeProvider state
const mcpOAuth = useMcpOAuth({
  provider: activeProvider || "",  // activeProvider is null initially
  onSuccess: () => { refetchConnectionStatus(); },
  onError: (error) => { toast.error(error.message); },
});

// Line 184-188: Connect handler
const handleConnect = (provider: string) => {
  setActiveProvider(provider);     // State update queued (not immediate)
  mcpOAuth.connect();               // Called with OLD provider value ("")
};
```

### The Issue
1. `setActiveProvider()` doesn't immediately update the state - it schedules an update
2. `mcpOAuth.connect()` is called with the hook that was created with `activeProvider = null`
3. First request goes to `/api/oauth/authorize/` (empty provider)
4. Backend returns 404 HTML page (no such route)
5. Frontend tries to parse HTML as JSON → error

## Solution
Pass the provider directly to the connect/disconnect functions instead of relying on state:

### Option 1: Modify hook to accept dynamic provider (RECOMMENDED)
Update `useMcpOAuth` to accept provider as parameter in connect/disconnect methods.

### Option 2: Create hook instance per call
Use a factory function to create the OAuth handler on-demand.

### Option 3: Use separate hooks per provider
Create individual hooks for each provider (not scalable).

## Files to Fix
1. `/workspace/kooder.dev/frontend/src/hooks/use-mcp-oauth.ts` - Update hook interface
2. `/workspace/kooder.dev/frontend/src/routes/mcp-settings.tsx` - Update usage

## Implementation Plan
Will implement Option 1 as it's the cleanest and most maintainable approach.
