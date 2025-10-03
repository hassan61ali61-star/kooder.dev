# Performance Instrumentation Summary

## Objective
Add comprehensive timing instrumentation across the entire stack to identify the SINGLE biggest performance bottleneck causing slow loading times.

## Instrumentation Added

### Frontend (React/Vite)

#### 1. Diagnostic Utilities (`frontend/src/utils/diag.ts`)
- `t0()`: Start timing marker
- `dt(start)`: Calculate elapsed milliseconds
- `diag(event, data)`: Log with [DIAG] marker

#### 2. Axios Interceptor (`frontend/src/api/open-hands-axios.ts`)
**Instrumented:**
- `supabase.auth.getSession()` calls with context tracking
- Request start time (added `x-diag-start` header)
- Response timing with URL, method, status, and duration

**Example logs:**
```
[DIAG] getSession: {"ms":142,"context":"axios_interceptor"}
[DIAG] axios_request: {"method":"GET","url":"/api/user","status":200,"ms":245}
```

#### 3. WebSocket Connection (`frontend/src/context/ws-client-provider.tsx`)
**Instrumented:**
- Connection start time
- `getSession()` during auth callback
- `getSession()` during reconnection attempts
- Connection success event
- Connection errors
- Disconnection events

**Example logs:**
```
[DIAG] ws_connect_start: {"conversationId":"abc123"}
[DIAG] getSession: {"ms":156,"context":"ws_auth"}
[DIAG] ws_connected: {"ms":1234}
[DIAG] ws_reconnect_attempt: {"conversationId":"abc123"}
[DIAG] getSession: {"ms":145,"context":"ws_reconnect"}
```

#### 4. Route First-Screen Timing
**Instrumented routes:**
- Home page (`frontend/src/routes/_oh._index/route.tsx`)
- Settings page (`frontend/src/routes/settings.tsx`)
- Conversation view (`frontend/src/routes/_oh.app/route.tsx`)

**Example logs:**
```
[DIAG] firstScreenReady: {"ms":2340,"route":"home"}
[DIAG] firstScreenReady: {"ms":1890,"route":"settings"}
[DIAG] firstScreenReady: {"ms":3120,"route":"conversation","conversationId":"abc123"}
```

### Backend (FastAPI/Python)

#### 1. Request Timing Middleware (`openhands/server/fastapi_timing.py`)
**Tracks:**
- Server-side processing time for all requests
- Client-to-server latency (if `x-diag-start` header present)
- HTTP method, path, and status code

**Registered in:** `openhands/server/app.py`

**Example logs:**
```
[DIAG] request_timing {"method":"GET","path":"/api/conversations","status":200,"server_ms":234.56,"client_ms":456.78}
```

#### 2. Outbound Call Timing (`openhands/utils/timed.py`)
**Provides:**
- `@timed(operation_name)` decorator for async/sync functions
- `TimedContext(operation_name)` context manager for code blocks
- Automatic success/error tracking

**Usage examples:**
```python
# Decorator usage
@timed("supabase_admin_query")
async def fetch_user_data(user_id: str):
    return await supabase.table("users").select("*").eq("id", user_id).execute()

# Context manager usage
with TimedContext("llm_generation"):
    response = await llm.generate(prompt)
```

**Example logs:**
```
[DIAG] outbound_call operation=supabase_admin_query ms=123.45 status=success
[DIAG] outbound_call operation=llm_generation ms=2345.67 status=success
[DIAG] outbound_call operation=s3_upload ms=456.78 status=error error=TimeoutError
```

## Log Filtering

All diagnostic logs use the `[DIAG]` marker for easy filtering:

```bash
# Frontend (browser console)
# Filter: [DIAG]

# Backend (server logs)
grep "\[DIAG\]" server.log

# Or in real-time
tail -f server.log | grep "\[DIAG\]"
```

## Next Steps

### 1. Apply @timed Decorator to Hot Paths
Identify and instrument these common outbound calls:
- **Supabase operations:** User queries, conversation fetches, auth checks
- **S3 operations:** File uploads, downloads, presigned URLs
- **External APIs:** GitHub, OpenAI, Anthropic, etc.

### 2. Run Production Build
```bash
cd /workspace/kooder.dev/frontend
npm run build
cd /workspace/kooder.dev
# Start server with appropriate config
```

### 3. Capture Logs for Key User Flows
**Flow 1: Open Home**
- Navigate to home page
- Capture all [DIAG] logs from browser console and server

**Flow 2: Open Settings**
- Navigate to settings page
- Capture all [DIAG] logs

**Flow 3: Open Conversation**
- Navigate to existing conversation
- Capture WebSocket connection + history load
- Capture all [DIAG] logs

### 4. Generate Metrics Report
Extract and analyze:
- **Frontend:**
  - Median/95th percentile `getSession` timing
  - `firstScreenReady` per route
  - WebSocket connection timing
  - API request timing distribution

- **Backend:**
  - Top 5 slowest endpoints (by median response time)
  - Outbound operations > 300ms
  - Request timing breakdown

- **Root Cause:**
  - Single highest-impact bottleneck
  - Specific recommendation for fix

## Current Status
✅ Frontend instrumentation complete
✅ Backend infrastructure ready
⏳ Awaiting decorator application to hot paths
⏳ Awaiting production build and log capture
