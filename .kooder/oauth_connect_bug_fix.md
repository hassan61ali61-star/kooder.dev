# OAuth Connect Button Bug Fix

## Problem Summary
**Issue**: Clicking "Connect" button for OAuth integrations (Stripe, Netlify, Figma, Supabase) required two clicks:
- First click: Error popup showing "Unexpected token '<', '<!DOCTYPE'... is not valid JSON"
- Second click: Worked correctly

## Root Cause
React state timing issue where `activeProvider` state wasn't updated before the OAuth hook's `connect()` method was called. The hook was instantiated with an empty provider string on first click.

## Solution Implemented
Modified the `useMcpOAuth` hook to accept the provider as a parameter to the `connect()` and `disconnect()` methods instead of as a hook configuration option.

### Changes Made

#### 1. `/workspace/kooder.dev/frontend/src/hooks/use-mcp-oauth.ts`
**Before:**
```typescript
interface UseMcpOAuthOptions {
  provider: string;  // Provider passed at hook creation
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseMcpOAuthReturn {
  connect: () => Promise<void>;  // No parameter
  disconnect: () => Promise<void>;  // No parameter
  isConnecting: boolean;
  error: Error | null;
}
```

**After:**
```typescript
interface UseMcpOAuthOptions {
  // Removed provider from hook options
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseMcpOAuthReturn {
  connect: (provider: string) => Promise<void>;  // Provider as parameter
  disconnect: (provider: string) => Promise<void>;  // Provider as parameter
  isConnecting: boolean;
  error: Error | null;
}
```

#### 2. `/workspace/kooder.dev/frontend/src/routes/mcp-settings.tsx`
**Before:**
```typescript
const [activeProvider, setActiveProvider] = useState<string | null>(null);

const mcpOAuth = useMcpOAuth({
  provider: activeProvider || "",  // Empty string on first render
  onSuccess: () => { refetchConnectionStatus(); },
  onError: (error) => { toast.error(error.message); },
});

const handleConnect = (provider: string) => {
  setActiveProvider(provider);  // State update queued
  mcpOAuth.connect();           // Called with OLD provider ("")
};

const handleDisconnect = async (provider: string) => {
  setActiveProvider(provider);  // State update queued
  await mcpOAuth.disconnect();  // Called with OLD provider ("")
  refetchConnectionStatus();
};
```

**After:**
```typescript
// Removed activeProvider state - no longer needed

const mcpOAuth = useMcpOAuth({
  // Provider removed from hook options
  onSuccess: () => { refetchConnectionStatus(); },
  onError: (error) => { toast.error(error.message); },
});

const handleConnect = (provider: string) => {
  mcpOAuth.connect(provider);  // Provider passed directly
};

const handleDisconnect = async (provider: string) => {
  await mcpOAuth.disconnect(provider);  // Provider passed directly
  refetchConnectionStatus();
};
```

## Benefits
1. **Immediate functionality**: Provider is passed directly when needed, avoiding state timing issues
2. **Simpler code**: Removed unnecessary `activeProvider` state management
3. **Better error handling**: Added validation to ensure provider is not empty
4. **More predictable**: No reliance on React state update timing

## Testing Recommendations
1. Test all four providers (Stripe, Netlify, Figma, Supabase)
2. Verify single-click connection works
3. Verify disconnect functionality works
4. Test error scenarios (invalid provider, network errors)
5. Verify OAuth callback redirects work correctly

## Files Modified
1. `/workspace/kooder.dev/frontend/src/hooks/use-mcp-oauth.ts`
2. `/workspace/kooder.dev/frontend/src/routes/mcp-settings.tsx`
