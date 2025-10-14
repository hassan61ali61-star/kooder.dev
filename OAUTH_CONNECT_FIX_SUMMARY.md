# OAuth Connect Button Fix - Summary

## Issue Resolved
Fixed the bug where clicking "Connect" button for OAuth integrations required two clicks and showed a JSON parse error on the first click.

## Problem Description
**Symptom**: When clicking "Connect" for any OAuth provider (Stripe, Netlify, Figma, Supabase):
- **First click**: Error popup showing "Unexpected token '<', '<!DOCTYPE'... is not valid JSON"
- **Second click**: Worked correctly and initiated OAuth flow

**Root Cause**: React state timing issue where the provider value wasn't available when `connect()` was called:

```typescript
// OLD CODE - BUGGY
const [activeProvider, setActiveProvider] = useState<string | null>(null);

const mcpOAuth = useMcpOAuth({
  provider: activeProvider || "",  // Initially empty string
  onSuccess: () => {...},
  onError: (error) => {...},
});

const handleConnect = (provider: string) => {
  setActiveProvider(provider);  // State update is async
  mcpOAuth.connect();           // Called immediately with OLD state ("")
};
```

On first click, the hook was called with `provider: ""`, resulting in a request to `/api/oauth/authorize/` (empty provider), which returned a 404 HTML page. The frontend tried to parse HTML as JSON, causing the error.

## Solution Implemented
Modified the `useMcpOAuth` hook to accept provider as a parameter in the `connect()` and `disconnect()` methods instead of as a hook configuration option.

### Changes Made

#### 1. Hook Interface (`/frontend/src/hooks/use-mcp-oauth.ts`)
```typescript
// NEW CODE - FIXED
interface UseMcpOAuthOptions {
  // Removed provider from options
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseMcpOAuthReturn {
  connect: (provider: string) => Promise<void>;    // Provider as parameter ✓
  disconnect: (provider: string) => Promise<void>; // Provider as parameter ✓
  isConnecting: boolean;
  error: Error | null;
}

// Added validation
const connect = useCallback(async (provider: string) => {
  if (!provider) {
    const error = new Error("Provider is required for OAuth connection");
    setError(error);
    onError?.(error);
    return;
  }
  // ... rest of implementation
}, [onSuccess, onError, session]);
```

#### 2. Usage (`/frontend/src/routes/mcp-settings.tsx`)
```typescript
// NEW CODE - FIXED
// Removed activeProvider state - no longer needed

const mcpOAuth = useMcpOAuth({
  // Provider removed from hook options
  onSuccess: () => { refetchConnectionStatus(); },
  onError: (error) => { toast.error(error.message); },
});

const handleConnect = (provider: string) => {
  // Provider passed directly - no state timing issues ✓
  mcpOAuth.connect(provider);
};

const handleDisconnect = async (provider: string) => {
  // Provider passed directly - no state timing issues ✓
  await mcpOAuth.disconnect(provider);
  refetchConnectionStatus();
};
```

## Technical Benefits
1. **Immediate functionality**: Provider value is passed directly when needed
2. **Simpler code**: Eliminated unnecessary state management
3. **Better error handling**: Added explicit validation for empty provider
4. **More predictable**: No reliance on React state update timing
5. **Less code**: Removed `activeProvider` state and `setActiveProvider` calls

## Files Modified
1. `/workspace/kooder.dev/frontend/src/hooks/use-mcp-oauth.ts`
2. `/workspace/kooder.dev/frontend/src/routes/mcp-settings.tsx`

## Testing Checklist
- [ ] Test Stripe OAuth connection (single click)
- [ ] Test Netlify OAuth connection (single click)
- [ ] Test Figma OAuth connection (single click)
- [ ] Test Supabase OAuth connection (single click)
- [ ] Test disconnect functionality for all providers
- [ ] Verify no JSON parse errors in console
- [ ] Verify OAuth callback redirects work correctly
- [ ] Test error scenarios (network errors, invalid credentials)

## Additional Documentation
- Investigation details: `/workspace/kooder.dev/.kooder/oauth_connect_bug_investigation.md`
- Fix details: `/workspace/kooder.dev/.kooder/oauth_connect_bug_fix.md`

## Status
✅ **COMPLETE** - Fix implemented and ready for testing
