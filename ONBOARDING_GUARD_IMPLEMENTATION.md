# Onboarding Route Protection Implementation

## Overview
Implemented comprehensive route protection to prevent users from bypassing the onboarding flow and to prevent completed users from accessing the onboarding page.

## Issues Addressed

### Issue 1: Bypass Prevention
**Problem:** Authenticated users with incomplete onboarding could bypass the flow by manually changing URL to '/' or other routes.

**Solution:** OnboardingGuard checks status on every route change and redirects incomplete users to /onboarding.

### Issue 2: Completed User Redirect
**Problem:** Users who already completed onboarding could still access /onboarding page.

**Solution:** OnboardingGuard redirects completed users from /onboarding to home page.

## Implementation

### 1. Created OnboardingGuard Component
**File:** `frontend/src/components/onboarding-guard.tsx`

#### Features:
- **Authentication Check**: Only runs for authenticated users (checks session and user)
- **Public Route Bypass**: Skips onboarding check for public routes
- **Status Fetching**: Calls `/api/onboarding/status` with Bearer token
- **Bidirectional Redirect**: 
  - Incomplete onboarding + non-onboarding route → Redirects to /onboarding
  - Complete onboarding + onboarding route → Redirects to /
- **Loading State**: Shows centered loading indicator while checking
- **Error Handling**: Fails open (allows access on error to prevent lockouts)
- **Replace Navigation**: Uses `replace: true` to prevent back button issues

#### Public Routes (Exempted from Onboarding Check):
- `/login`
- `/waitlist`
- `/waitlist-pending`
- `/auth/callback`
- `/github-app/callback`
- `/oauth-success`
- `/oauth-error`

#### Component Logic Flow:
```
1. User navigates to any route
2. OnboardingGuard checks authentication
   ├─ Not authenticated? → Skip check, render children
   └─ Authenticated? → Continue to step 3

3. Check if route is public
   ├─ Public route? → Skip check, render children
   └─ Protected route? → Continue to step 4

4. Fetch onboarding status from API
   ├─ API error? → Log error, allow access (fail open)
   └─ API success? → Continue to step 5

5. Check onboarding completion status
   ├─ Completed + on /onboarding? → Redirect to /
   ├─ Not completed + not on /onboarding? → Redirect to /onboarding
   └─ Otherwise? → Render children normally
```

### 2. Integrated Guard in Root Layout
**File:** `frontend/src/root.tsx`

#### Changes Made:

**Import Added:**
```typescript
import { OnboardingGuard } from "#/components/onboarding-guard";
```

**App Component Updated:**
```typescript
export default function App() {
  return (
    <OnboardingGuard>
      <Outlet />
    </OnboardingGuard>
  );
}
```

#### Why This Location?
- React Router v7 uses root.tsx as the outermost route component
- App function wraps the entire route tree via `<Outlet />`
- Placing OnboardingGuard here ensures it runs on EVERY route change
- Guard has access to AuthProvider context from entry.client.tsx

### React Router v7 Structure Context

**Application Structure Found:**
```
entry.client.tsx
  └─ Provider (Redux)
      └─ AuthProvider
          └─ QueryClientProvider
              └─ HydratedRouter
                  └─ root.tsx (Layout + App)
                      └─ OnboardingGuard (ADDED HERE)
                          └─ Outlet (All routes)
```

**Why Not in entry.client.tsx?**
- HydratedRouter needs to be inside the component tree for routing hooks (useNavigate, useLocation) to work
- OnboardingGuard uses these hooks, so it must be inside the router
- root.tsx's App component is the first component inside the router tree

## Expected Behavior

### Scenario 1: New User (Onboarding Incomplete)
1. User completes authentication
2. User lands on `/auth/callback`
3. Auth callback redirects to `/` (per auth-callback.tsx logic from previous implementation)
4. OnboardingGuard intercepts
5. Guard fetches status: `onboarding_completed: false`
6. Guard redirects to `/onboarding` with `replace: true`
7. User sees onboarding page
8. **Manual URL change attempt:**
   - User types `/app` in browser
   - OnboardingGuard intercepts
   - Redirects back to `/onboarding`

**Result:** ✅ User CANNOT bypass onboarding

### Scenario 2: Returning User (Onboarding Complete)
1. User completes authentication
2. User lands on `/auth/callback`
3. Auth callback redirects to `/` (per auth-callback.tsx logic)
4. OnboardingGuard intercepts
5. Guard fetches status: `onboarding_completed: true`
6. Guard allows navigation to `/`
7. User sees main app
8. **Manual access attempt to onboarding:**
   - User types `/onboarding` in browser
   - OnboardingGuard intercepts
   - Redirects to `/` with `replace: true`

**Result:** ✅ User CANNOT access onboarding page again

### Scenario 3: Unauthenticated User
1. User not logged in
2. User navigates to any route
3. OnboardingGuard checks auth
4. No session/user found
5. Guard skips onboarding check
6. Routes render normally (existing auth guards handle login redirects)

**Result:** ✅ Unauthenticated users not affected

### Scenario 4: Public Routes (Auth Callback, Login, etc.)
1. User navigating through auth flow
2. User lands on `/auth/callback`
3. OnboardingGuard checks route
4. Route in publicRoutes list
5. Guard skips onboarding check
6. Route renders normally

**Result:** ✅ Auth flow not interrupted

### Scenario 5: API Error
1. User authenticated, onboarding incomplete
2. User navigates to `/app`
3. OnboardingGuard fetches status
4. API returns error (network issue, server down, etc.)
5. Guard logs error to console
6. Guard allows access (fail open)
7. User sees requested page

**Result:** ✅ Users not locked out due to transient errors

## Security Considerations

### Fail Open vs Fail Closed
**Decision:** Implemented "fail open" approach

**Reasoning:**
- Transient API errors shouldn't lock users out of the application
- Backend endpoints still validate onboarding status independently
- User experience prioritized (avoids frustrating error loops)
- Error logged for monitoring and debugging

**Security Mitigation:**
- Backend API endpoints must still enforce onboarding requirements
- Frontend guard is UX layer, not security layer
- Server-side validation remains the source of truth

### Session Validation
- Guard checks both `session?.access_token` AND `user` presence
- Ensures fully authenticated state before checking onboarding
- Prevents unnecessary API calls for unauthenticated users

### Replace Navigation
- Uses `navigate(path, { replace: true })`
- Prevents back button from creating redirect loops
- Improves UX by preventing "bouncing" between routes

## Files Modified/Created

### Created:
- ✅ `frontend/src/components/onboarding-guard.tsx` - Main guard component (83 lines)

### Modified:
- ✅ `frontend/src/root.tsx` - Integrated guard into App component
  - Added import (line 13)
  - Wrapped Outlet with OnboardingGuard (lines 98-102)

## Integration with Existing System

### Works With:
- ✅ `auth-callback.tsx` - Still performs initial onboarding check
- ✅ `AuthProvider` - Uses session and user state from context
- ✅ `/api/onboarding/status` - Backend endpoint for status check
- ✅ Existing route structure - No route definitions modified

### Differences from auth-callback.tsx Implementation:
- **auth-callback.tsx**: One-time check after OAuth callback
- **OnboardingGuard**: Continuous check on every route change

### Why Both Are Needed:
- auth-callback.tsx provides immediate redirect after login
- OnboardingGuard prevents bypassing via manual URL changes
- Both create defense-in-depth for onboarding flow

## Testing Checklist

### Manual Testing:
1. **New User Flow:**
   - [ ] Create fresh test account
   - [ ] Complete OAuth login
   - [ ] Verify redirect to /onboarding
   - [ ] Try typing / in URL bar
   - [ ] Verify redirect back to /onboarding
   - [ ] Try typing /app in URL bar
   - [ ] Verify redirect back to /onboarding
   - [ ] Complete onboarding (select payment method)
   - [ ] Verify redirect to main app

2. **Returning User Flow:**
   - [ ] Login with completed user
   - [ ] Verify redirect to / (main app)
   - [ ] Try typing /onboarding in URL bar
   - [ ] Verify redirect back to /
   - [ ] Navigate normally through app
   - [ ] Verify no interruptions

3. **Public Routes:**
   - [ ] Access /login while authenticated
   - [ ] Verify no onboarding check triggered
   - [ ] Access /auth/callback
   - [ ] Verify normal auth flow

4. **Error Handling:**
   - [ ] Simulate API error (stop backend)
   - [ ] Try navigating with incomplete onboarding
   - [ ] Verify error logged to console
   - [ ] Verify user not locked out
   - [ ] Restart backend
   - [ ] Verify guard resumes normal function

5. **Loading State:**
   - [ ] Slow network conditions
   - [ ] Verify "Loading..." displayed
   - [ ] Verify smooth transition after check

### Browser Console Tests:
```javascript
// Check if guard is active
console.log("Current route:", window.location.pathname);

// After login with incomplete onboarding
// Should see: "Current route: /onboarding"

// Try programmatic navigation
window.history.pushState({}, '', '/app');
// Should immediately redirect back to /onboarding

// Complete onboarding, then try:
window.history.pushState({}, '', '/onboarding');
// Should immediately redirect back to /
```

## Performance Considerations

### API Calls:
- **Frequency:** Once per route change
- **Caching:** Not implemented (intentional - ensures fresh status)
- **Optimization opportunity:** Could add short-term caching (5-10 seconds)

### Loading State:
- **Duration:** Typically < 100ms for status check
- **UX Impact:** Minimal flash on route change
- **Future enhancement:** Could use React Suspense for smoother transitions

### Render Blocking:
- **Behavior:** Guard blocks render until check completes
- **Reason:** Prevents flash of unauthorized content
- **Trade-off:** Slight delay vs security

## Future Enhancements

1. **Status Caching:**
   - Cache onboarding status for 5-10 seconds
   - Reduce API calls on rapid navigation
   - Clear cache on onboarding completion

2. **Optimistic Rendering:**
   - Show previous route while checking
   - Only redirect if status changed
   - Smoother UX for fast networks

3. **Webhook Integration:**
   - WebSocket notification when onboarding completes
   - Update guard state in real-time
   - No need to re-fetch on route change

4. **Analytics:**
   - Track bypass attempts
   - Monitor guard effectiveness
   - Identify UX friction points

## Troubleshooting

### Issue: Guard Not Running
**Check:**
- Verify import in root.tsx
- Confirm guard wraps `<Outlet />`
- Check browser console for errors

### Issue: Infinite Redirect Loop
**Possible Causes:**
- `/onboarding` added to publicRoutes by mistake
- Backend returning inconsistent status
- Session token invalid

**Debug:**
```javascript
// In onboarding-guard.tsx, add logging:
console.log('Guard check:', {
  pathname: location.pathname,
  hasSession: !!session,
  hasUser: !!user,
  onboardingComplete
});
```

### Issue: Guard Runs on Public Routes
**Check:**
- Verify publicRoutes array includes the route
- Confirm exact path match (no trailing slashes)

### Issue: Users Locked Out After Error
**Solution:**
- Guard should fail open (already implemented)
- Check error handling in try/catch block
- Verify `setIsChecking(false)` called in finally block

## Summary

**Status:** ✅ Implementation Complete

**Files Changed:** 2 (1 created, 1 modified)

**Protection Scope:** All routes except public auth routes

**User Impact:**
- ✅ New users: Cannot bypass onboarding
- ✅ Returning users: Cannot access onboarding again  
- ✅ Unauthenticated: No impact on auth flow
- ✅ Error scenarios: Fail open prevents lockouts

**Integration:** Seamlessly works with existing auth and routing system

**Next Steps:** Testing with real user flow (Phase 9-10 for Kooder agent)
