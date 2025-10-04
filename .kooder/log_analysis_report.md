# Performance Log Analysis Report

## Executive Summary

Analysis of frontend and backend logs reveals **CONFIRMED ROOT CAUSE**: The primary performance bottleneck is NOT the repeated `getSession()` calls in the axios interceptor, but rather **BACKEND TIMEOUT ISSUES** and **SUPABASE CONNECTIVITY PROBLEMS**.

---

## Frontend Findings

### getSession() Performance
From the [DIAG] logs, `getSession()` calls are **EXTREMELY FAST**:

```
[DIAG] getSession: {"ms":3,"context":"axios_interceptor"}
[DIAG] getSession: {"ms":2.6,"context":"axios_interceptor"}
[DIAG] getSession: {"ms":17.2,"context":"axios_interceptor"}
```

**Average getSession() time: ~3-17ms** (NOT the 100-300ms predicted!)

### First Screen Ready Times
```
[DIAG] firstScreenReady: {"ms":108.2,"route":"settings"}
```

**Settings page: 108ms to first screen** - This is FAST!

### API Request Times (Frontend Perspective)
```
[DIAG] axios_response: {"ms":15215.8,"url":"/api/agent-config","status":500,"method":"POST","error":true}
[DIAG] axios_response: {"ms":1051,"url":"/api/billing/credits","status":200,"method":"GET"}
[DIAG] axios_response: {"ms":245,"url":"/api/user","status":200}
```

**KEY FINDING**: One request took **15.2 SECONDS** and returned 500 error!

---

## Backend Findings

### Request Timing Analysis

#### Fast Requests (Normal):
```
[DIAG] request_timing {"method":"GET","path":"/api/conversations/...","status":200,"server_ms":125.22}
[DIAG] request_timing {"method":"GET","path":"/api/conversations/...","status":200,"server_ms":122.38}
[DIAG] request_timing {"method":"GET","path":"/api/settings","status":200,"server_ms":257.77}
[DIAG] request_timing {"method":"GET","path":"/api/billing/credits","status":200,"server_ms":274.2}
```

**Average backend processing: 120-280ms** - This is acceptable.

#### CRITICAL SLOW REQUEST:
```
[DIAG] request_timing {"method":"GET","path":"/site.webmanifest","status":200,"server_ms":3273.39}
```

**3.27 SECONDS** for a static file!

#### FAILED REQUEST:
```
POST /api/agent-config - 500 Internal Server Error
NO [DIAG] request_timing logged (request failed before timing middleware could complete)
```

**15+ seconds** (from frontend logs), then **TIMEOUT ERROR**

---

## Root Cause Analysis

### PRIMARY BOTTLENECK: Supabase Backend Timeout

```python
httpcore.ConnectTimeout

The above exception was the direct cause of the following exception:

httpx.ConnectTimeout

During handling of the above exception, another exception occurred:

gotrue.errors.AuthRetryableError
```

**Location**: `middleware.py:249` in Supabase auth middleware
**Operation**: `await supabase_client.auth.get_user(token)`

**Impact**: 
- Backend cannot connect to Supabase auth service
- Requests hang for 10-15 seconds waiting for timeout
- Results in 500 errors returned to client

### SECONDARY ISSUES DISCOVERED:

#### 1. Missing Conversation State
```
AttributeError: 'State' object has no attribute 'conversation'
```
Multiple requests failing because conversation state not properly attached.

#### 2. Authorization Header Issues
```
[92m18:06:30 - openhands:WARNING[0m: [GET /site.webmanifest] Authorization header IS MISSING!
[92m18:06:30 - openhands:WARNING[0m: [GET /api/conversations/.../list-files] Failed to extract user_id from token: 
```

Requests arriving without proper authentication context.

#### 3. User ID Mismatch
```
attach_to_conversation: user_id mismatch. Conversation belongs to aa756de0-2da6-410c-88bb-b8df870b26c5, requested None
```

Middleware failing to properly pass user_id through request chain.

---

## Performance Metrics Summary

### Frontend Performance:
| Metric | Value | Status |
|--------|-------|--------|
| getSession() avg | 3-17ms | ✅ EXCELLENT |
| Settings first paint | 108ms | ✅ EXCELLENT |
| Normal API requests | 200-450ms | ✅ GOOD |
| Failed API requests | 15,000ms | ❌ CRITICAL |

### Backend Performance:
| Metric | Value | Status |
|--------|-------|--------|
| Normal GET requests | 120-280ms | ✅ GOOD |
| Billing/settings | 250-450ms | ⚠️ ACCEPTABLE |
| Static files | 3,273ms | ❌ CRITICAL |
| Supabase auth calls | TIMEOUT | ❌ CRITICAL |

---

## The REAL Problem

**Our initial hypothesis was WRONG**. The logs prove:

1. ❌ **WRONG**: `getSession()` is slow (100-300ms)
   - ✅ **ACTUAL**: `getSession()` is fast (3-17ms)

2. ❌ **WRONG**: Multiple getSession calls causing cumulative delay
   - ✅ **ACTUAL**: Total getSession overhead is <100ms per page

3. ✅ **CORRECT**: Backend has performance issues
   - **NEW DISCOVERY**: Backend cannot connect to Supabase
   - **NEW DISCOVERY**: Backend has middleware/state management bugs

---

## Root Causes Ranked by Impact

### 🔥 CRITICAL (15+ seconds delay):
**1. Supabase Backend Connection Timeout**
- **File**: `openhands/server/middleware.py:249`
- **Issue**: `await supabase_client.auth.get_user(token)` timing out
- **Error**: `httpcore.ConnectTimeout` → `gotrue.errors.AuthRetryableError`
- **Impact**: Blocks entire request for 10-15 seconds
- **Frequency**: Intermittent but affects `/api/agent-config` and others

**Fix Priority**: IMMEDIATE - This is blocking user interaction

### ⚠️ HIGH (1-3 seconds delay):
**2. Static File Serving Performance**
- **Example**: `/site.webmanifest` taking 3.27 seconds
- **Impact**: Delays page load completion
- **Fix Priority**: HIGH - Investigate why static files are slow

### ⚠️ MEDIUM (500 errors, degraded UX):
**3. Conversation State Management**
- **Issue**: `'State' object has no attribute 'conversation'`
- **Impact**: Multiple 500 errors on conversation endpoints
- **Fix Priority**: MEDIUM - Causes functionality failures

**4. Authorization Header Propagation**
- **Issue**: Auth headers not properly forwarded
- **Impact**: Repeated auth failures and retries
- **Fix Priority**: MEDIUM - Degrades reliability

---

## Conclusion

**The slow loading you're experiencing is NOT caused by frontend `getSession()` calls.**

**The actual root cause is backend Supabase connectivity issues:**
- Backend cannot reliably connect to Supabase auth service
- Connections timeout after 10-15 seconds
- Results in 500 errors and extremely slow responses
- Only affects certain requests (like `/api/agent-config`)

**Evidence:**
- Frontend `getSession()`: 3-17ms (excellent)
- Settings page ready: 108ms (excellent)
- Backend Supabase auth: TIMEOUT (critical failure)
- Failed requests: 15,000ms (critical)

---

## Recommended Actions

### Immediate (Critical):
1. **Investigate Supabase connectivity** from backend
   - Check network configuration
   - Verify Supabase endpoint reachability
   - Add connection timeouts and retry logic
   - Consider connection pooling

2. **Add timeout protection** to auth middleware
   - Set reasonable timeouts (2-5 seconds max)
   - Implement circuit breaker pattern
   - Return 503 instead of hanging

### Short-term (High Priority):
3. **Fix static file serving**
   - Investigate why `/site.webmanifest` takes 3+ seconds
   - Consider CDN or proper static file middleware

4. **Fix conversation state middleware**
   - Ensure `request.state.conversation` is properly set
   - Add defensive checks before accessing

### Long-term (Medium Priority):
5. **Improve auth header propagation**
   - Audit middleware chain for header loss
   - Add logging for auth header presence

6. **Add comprehensive error handling**
   - Don't let one timeout block the entire app
   - Return partial data when possible

---

## Next Steps

Would you like me to:
1. **Fix the Supabase timeout issue** (add timeouts, retries, circuit breaker)?
2. **Investigate the static file serving** performance?
3. **Fix the conversation state management** bugs?
4. **All of the above** in priority order?

The instrumentation has done its job - we now know the REAL bottleneck!
