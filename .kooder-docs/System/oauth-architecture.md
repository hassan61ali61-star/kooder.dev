# OAuth Architecture Documentation

**Version:** 1.0  
**Last Updated:** April 9, 2025  
**Status:** Current Implementation

---

## 📋 Overview

This document describes the OAuth 2.0 architecture implemented in Kooder.dev for integrating third-party deployment services (Figma, Netlify, Supabase, etc.).

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Frontend (React Router v7)                              │  │
│  │  • Deployment Settings Page                              │  │
│  │  • OAuth Connection Hook                                 │  │
│  │  • Provider Cards UI                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Kooder.dev Backend                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  FastAPI Server                                          │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │  OAuth Routes (/api/oauth)                         │ │  │
│  │  │  • /authorize/{provider}                           │ │  │
│  │  │  • /callback/{provider}                            │ │  │
│  │  │  • /status/{provider}                              │ │  │
│  │  │  • /disconnect/{provider}                          │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │  OAuth Handler                                     │ │  │
│  │  │  • Authorization URL generation                    │ │  │
│  │  │  • PKCE implementation                             │ │  │
│  │  │  • Token exchange                                  │ │  │
│  │  │  • Token refresh                                   │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │  State Manager                                     │ │  │
│  │  │  • In-memory state storage                         │ │  │
│  │  │  • CSRF protection                                 │ │  │
│  │  │  • Code verifier storage (PKCE)                    │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Supabase Settings Store                                 │  │
│  │  • Token storage (encrypted)                             │  │
│  │  • User settings persistence                             │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS OAuth
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   Third-Party Providers                         │
│  • Figma MCP (https://www.figma.com/oauth/mcp)                 │
│  • Netlify (https://app.netlify.com/authorize)                 │
│  • Supabase (https://api.supabase.com/v1/oauth/authorize)      │
│  • Stripe Connect (https://connect.stripe.com/oauth/authorize) │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 OAuth Flow Sequence

### Full-Page Redirect Flow (Current Implementation)

```
┌──────┐              ┌──────────┐              ┌──────────┐              ┌──────────┐
│User  │              │Frontend  │              │Backend   │              │Provider  │
└──┬───┘              └────┬─────┘              └────┬─────┘              └────┬─────┘
   │                       │                         │                         │
   │ 1. Click Connect      │                         │                         │
   │──────────────────────>│                         │                         │
   │                       │                         │                         │
   │                       │ 2. GET /authorize/{provider}                      │
   │                       │────────────────────────>│                         │
   │                       │                         │                         │
   │                       │                         │ 3. Generate PKCE        │
   │                       │                         │    (if needed)          │
   │                       │                         │                         │
   │                       │                         │ 4. Create state token   │
   │                       │                         │    (store code_verifier)│
   │                       │                         │                         │
   │                       │ 5. Return auth URL      │                         │
   │                       │<────────────────────────│                         │
   │                       │                         │                         │
   │                       │ 6. Redirect (window.location.href)                │
   │<──────────────────────│                         │                         │
   │                       │                         │                         │
   │ 7. Authorization Request                                                  │
   │───────────────────────────────────────────────────────────────────────────>│
   │                       │                         │                         │
   │ 8. Authorization Page │                         │                         │
   │<───────────────────────────────────────────────────────────────────────────│
   │                       │                         │                         │
   │ 9. User authorizes    │                         │                         │
   │───────────────────────────────────────────────────────────────────────────>│
   │                       │                         │                         │
   │ 10. Redirect to /callback?code=...&state=...                              │
   │<───────────────────────────────────────────────────────────────────────────│
   │                       │                         │                         │
   │                       │                         │ 11. Validate state      │
   │                       │                         │     Get code_verifier   │
   │                       │                         │                         │
   │                       │                         │ 12. Exchange code       │
   │                       │                         │     + code_verifier     │
   │                       │                         │────────────────────────>│
   │                       │                         │                         │
   │                       │                         │ 13. Access token        │
   │                       │                         │<────────────────────────│
   │                       │                         │                         │
   │                       │                         │ 14. Store token in DB   │
   │                       │                         │                         │
   │                       │                         │ 15. Redirect to         │
   │                       │                         │     /settings/deployment│
   │                       │                         │     ?oauth_success=true │
   │<──────────────────────────────────────────────────────────────────────────│
   │                       │                         │                         │
   │                       │ 16. Show success toast  │                         │
   │                       │     Update UI           │                         │
   │<──────────────────────│                         │                         │
   │                       │                         │                         │
```

---

## 🗂️ Component Descriptions

### Frontend Components

#### 1. Deployment Settings Page
**File:** `frontend/src/routes/deployment-settings.tsx`

**Responsibilities:**
- Render provider cards
- Handle OAuth callback with URL parameters
- Display success/error toasts
- Manage connection status
- Trigger settings refresh

**Key Features:**
- Uses `useSearchParams` to detect OAuth callback
- `useEffect` handles `oauth_success` and `oauth_error` parameters
- Cleans up URL after processing
- Invalidates settings query to refresh connection status

#### 2. OAuth Connection Hook
**File:** `frontend/src/hooks/use-oauth-connection.ts`

**Responsibilities:**
- Fetch authorization URL from backend
- Initiate full-page redirect to provider
- Handle disconnect flow
- Track connection state

**Key Methods:**
```typescript
interface UseOAuthConnection {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isConnecting: boolean;
  error: Error | null;
}
```

#### 3. Provider Card Component
**File:** `frontend/src/components/features/deployment/ProviderCard.tsx`

**Responsibilities:**
- Display provider information
- Show connection status
- Render connect/disconnect buttons
- Display user info when connected

**Props:**
```typescript
interface ProviderCardProps {
  provider: OAuthProvider;
  name: string;
  description: string;
  icon?: React.ReactNode;
  status?: ProviderStatus;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}
```

---

### Backend Components

#### 4. OAuth Routes
**File:** `openhands/server/routes/oauth.py`

**Endpoints:**

**GET /api/oauth/authorize/{provider}**
- Generate authorization URL
- Create state token with PKCE
- Return URL to frontend

**GET /api/oauth/callback/{provider}**
- Validate state token
- Exchange authorization code for access token
- Store tokens in database
- Redirect to deployment settings with success indicator

**GET /api/oauth/status/{provider}**
- Check if provider is connected
- Return connection metadata
- Validate token expiry

**POST /api/oauth/disconnect/{provider}**
- Remove provider tokens
- Clear provider metadata
- Return success confirmation

#### 5. OAuth Handler
**File:** `openhands/integrations/oauth/oauth_handler.py`

**Class:** `OAuthHandler`

**Key Methods:**

```python
def get_authorization_url(
    self, 
    state: str, 
    use_pkce: bool = False
) -> tuple[str, Optional[str]]:
    """Generate authorization URL with optional PKCE.
    
    Returns:
        (authorization_url, code_verifier)
    """

async def exchange_code_for_token(
    self, 
    code: str,
    code_verifier: Optional[str] = None
) -> Dict[str, Any]:
    """Exchange authorization code for access token.
    
    Includes code_verifier for PKCE flow.
    """

async def refresh_access_token(
    self, 
    refresh_token: str
) -> Dict[str, Any]:
    """Refresh expired access token."""

async def get_user_info(
    self, 
    access_token: str
) -> Optional[Dict[str, Any]]:
    """Fetch user info from provider (if supported)."""
```

**PKCE Implementation:**

```python
@staticmethod
def _generate_code_verifier() -> str:
    """Generate random 32-byte code verifier."""
    random_bytes = secrets.token_bytes(32)
    return base64.urlsafe_b64encode(random_bytes).decode('utf-8').rstrip('=')

@staticmethod
def _generate_code_challenge(code_verifier: str) -> str:
    """Generate SHA256 code challenge from verifier."""
    digest = hashlib.sha256(code_verifier.encode('utf-8')).digest()
    return base64.urlsafe_b64encode(digest).decode('utf-8').rstrip('=')
```

#### 6. State Manager
**File:** `openhands/integrations/oauth/state_manager.py`

**Class:** `OAuthStateManager`

**Data Structure:**
```python
@dataclass
class StateToken:
    token: str
    user_id: str
    provider: str
    created_at: float
    expires_at: float
    code_verifier: Optional[str] = None  # For PKCE
```

**Key Methods:**
```python
def create_state(
    self, 
    user_id: str, 
    provider: str, 
    code_verifier: Optional[str] = None
) -> str:
    """Create state token with optional code_verifier."""

def validate_state(
    self, 
    state_token: str, 
    expected_provider: str
) -> Optional[Tuple[str, str, Optional[str]]]:
    """Validate state and return (user_id, provider, code_verifier)."""
```

**Storage:**
- In-memory dictionary
- 5-minute expiry
- Single-use tokens
- ⚠️ **Production Note:** Requires Redis for multi-server deployments

#### 7. Provider Configuration
**File:** `openhands/server/config/oauth_providers.py`

**Class:** `OAuthProviderConfig`

```python
@dataclass
class OAuthProviderConfig:
    provider_name: str
    client_id: str
    client_secret: str
    authorize_url: str
    token_url: str
    scopes: Optional[list[str]]
    redirect_uri: str
    revoke_url: Optional[str] = None
    user_info_url: Optional[str] = None
    additional_params: Optional[dict[str, str]] = None
```

**Configured Providers:**

```python
class OAuthProviders:
    NETLIFY = "netlify"
    FIGMA = "figma"
    STRIPE = "stripe"
    SUPABASE = "supabase"
```

---

## 🔐 Security Architecture

### CSRF Protection (State Tokens)

**Mechanism:**
1. Generate cryptographically random state token
2. Store with user_id and provider
3. Include in authorization URL
4. Validate on callback
5. Single-use (deleted after validation)
6. 5-minute expiry

**Implementation:**
```python
# Create state
state = secrets.token_urlsafe(32)  # 256-bit entropy

# Validate state
if state not in stored_states:
    return None  # Invalid
if time.time() > state.expires_at:
    return None  # Expired
if state.provider != expected_provider:
    return None  # Mismatched
```

### PKCE (Proof Key for Code Exchange)

**Purpose:**
- Prevent authorization code interception
- Secure public clients
- Required by some providers (Figma MCP)

**Flow:**
1. Generate code_verifier (random 32 bytes, base64url)
2. Generate code_challenge (SHA256 of code_verifier, base64url)
3. Send code_challenge in authorization request
4. Store code_verifier with state token
5. Send code_verifier in token exchange
6. Provider validates verifier matches challenge

**Security Properties:**
- Even if authorization code is intercepted
- Attacker cannot exchange without code_verifier
- code_verifier never sent to provider during authorization
- Only code_challenge hash is sent

**Implementation:**
```python
# Generate verifier
code_verifier = base64.urlsafe_b64encode(
    secrets.token_bytes(32)
).decode('utf-8').rstrip('=')

# Generate challenge
code_challenge = base64.urlsafe_b64encode(
    hashlib.sha256(code_verifier.encode('utf-8')).digest()
).decode('utf-8').rstrip('=')

# Authorization: send challenge
params = {
    "code_challenge": code_challenge,
    "code_challenge_method": "S256"
}

# Token exchange: send verifier
payload = {
    "code": authorization_code,
    "code_verifier": code_verifier
}
```

### Token Storage

**Storage Location:** Supabase database (encrypted)

**Data Structure:**
```python
class Settings:
    deployment_tokens: dict[str, SecretStr]        # Access tokens
    deployment_refresh_tokens: dict[str, SecretStr]  # Refresh tokens
    token_expiry: dict[str, int]                   # Expiry timestamps
    provider_metadata: dict[str, dict]             # Provider-specific data
```

**Security Measures:**
- Use SecretStr type for sensitive data
- Database-level encryption
- Never log token values
- Automatic token refresh when supported

---

## 📊 Data Flow Diagrams

### Authorization Flow

```
User Click
    │
    ├──> Frontend: useOAuthConnection.connect()
    │
    ├──> Backend: GET /api/oauth/authorize/{provider}
    │         │
    │         ├──> Get provider config
    │         ├──> Generate code_verifier (if PKCE)
    │         ├──> Generate code_challenge (if PKCE)
    │         ├──> Create state token
    │         │    └──> Store: {token, user_id, provider, code_verifier}
    │         │
    │         └──> Return authorization URL
    │                   │
    │                   └──> Contains: code_challenge, state, scopes
    │
    ├──> Frontend: window.location.href = auth_url
    │
    └──> User redirected to provider
```

### Callback Flow

```
Provider Redirect
    │
    ├──> Backend: GET /api/oauth/callback/{provider}?code=XXX&state=YYY
    │         │
    │         ├──> Validate state token
    │         │    └──> Returns: (user_id, provider, code_verifier)
    │         │
    │         ├──> Exchange code for token
    │         │    ├──> POST to provider token_url
    │         │    ├──> Include code_verifier (if PKCE)
    │         │    └──> Receive access_token, refresh_token
    │         │
    │         ├──> Store tokens in database
    │         │    └──> Supabase Settings Store
    │         │         └──> Encrypted storage
    │         │
    │         └──> Redirect to /settings/deployment?oauth_success=true
    │
    ├──> Frontend: useEffect detects oauth_success
    │         │
    │         ├──> Show success toast
    │         ├──> Invalidate settings query
    │         │    └──> Triggers refetch
    │         │         └──> Updates connection status
    │         │
    │         └──> Clean up URL params
    │
    └──> User sees "Connected" status
```

---

## 🌐 API Specifications

### Authorization Endpoint

**Request:**
```http
GET /api/oauth/authorize/{provider}
Authorization: Bearer {user_session_token}
```

**Response:**
```json
{
  "authorization_url": "https://provider.com/oauth/authorize?client_id=...&state=...&code_challenge=...",
  "state": "abc123xyz..."
}
```

**Response Headers:**
```http
Content-Type: application/json
```

### Callback Endpoint

**Request:**
```http
GET /api/oauth/callback/{provider}?code=auth_code&state=state_token
```

**Response:**
```http
HTTP/1.1 302 Found
Location: https://kooder.dev/settings/deployment?oauth_success=true&provider=figma
```

**Error Response:**
```http
HTTP/1.1 302 Found
Location: https://kooder.dev/settings/deployment?oauth_error=invalid_state&provider=figma
```

### Status Endpoint

**Request:**
```http
GET /api/oauth/status/{provider}
Authorization: Bearer {user_session_token}
```

**Response:**
```json
{
  "provider": "figma",
  "connected": true,
  "user_info": {
    "username": "user123",
    "email": "user@example.com"
  },
  "connected_at": 1704844800
}
```

### Disconnect Endpoint

**Request:**
```http
POST /api/oauth/disconnect/{provider}
Authorization: Bearer {user_session_token}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully disconnected from figma"
}
```

---

## 🔧 Configuration

### Environment Variables

```bash
# Provider OAuth Credentials
FIGMA_CLIENT_ID=your_figma_client_id
FIGMA_CLIENT_SECRET=your_figma_client_secret
NETLIFY_CLIENT_ID=your_netlify_client_id
NETLIFY_CLIENT_SECRET=your_netlify_client_secret

# OAuth Configuration
OAUTH_CALLBACK_BASE_URL=https://kooder.dev
FRONTEND_URL=https://kooder.dev

# Database
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
```

### Provider Redirect URIs

Must be registered with each provider:

```
Figma:    https://kooder.dev/api/oauth/callback/figma
Netlify:  https://kooder.dev/api/oauth/callback/netlify
Supabase: https://kooder.dev/api/oauth/callback/supabase
Stripe:   https://kooder.dev/api/oauth/callback/stripe
```

---

## 📈 Scalability Considerations

### Current Limitations

**State Manager:**
- ⚠️ In-memory storage
- ⚠️ Not suitable for multi-server deployments
- ⚠️ State lost on server restart

**Required for Production Scale:**
- Replace with Redis or similar distributed cache
- Share state across all server instances
- Persist state tokens to survive restarts

### Migration to Redis

**Implementation Required:**
```python
class RedisStateManager(OAuthStateManager):
    def __init__(self, redis_client):
        self.redis = redis_client
    
    def create_state(self, user_id, provider, code_verifier=None):
        state_token = secrets.token_urlsafe(32)
        state_data = {
            "user_id": user_id,
            "provider": provider,
            "code_verifier": code_verifier,
            "expires_at": time.time() + 300
        }
        self.redis.setex(
            f"oauth_state:{state_token}",
            300,  # 5 minutes TTL
            json.dumps(state_data)
        )
        return state_token
    
    def validate_state(self, state_token, expected_provider):
        data = self.redis.get(f"oauth_state:{state_token}")
        if not data:
            return None
        state = json.loads(data)
        if state["provider"] != expected_provider:
            return None
        self.redis.delete(f"oauth_state:{state_token}")
        return (state["user_id"], state["provider"], state.get("code_verifier"))
```

---

## 🧪 Testing Strategy

### Unit Tests

**State Manager:**
- State creation
- State validation
- Expiry handling
- Single-use enforcement

**OAuth Handler:**
- PKCE generation
- URL construction
- Token exchange
- Error handling

### Integration Tests

**Full OAuth Flow:**
- Authorization URL generation
- State token lifecycle
- Token exchange with mock provider
- Database storage
- Frontend callback handling

### Manual Testing

See [SOP: OAuth Provider Integration](../SOP/oauth-provider-integration.md) for detailed testing procedures.

---

## 📚 References

- [OAuth 2.0 RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)
- [PKCE RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)
- [OAuth 2.0 Security Best Practices](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)
- [Figma OAuth Documentation](https://www.figma.com/developers/api#oauth2)

---

**Document Version:** 1.0  
**Last Updated:** April 9, 2025  
**Next Review:** July 9, 2025
