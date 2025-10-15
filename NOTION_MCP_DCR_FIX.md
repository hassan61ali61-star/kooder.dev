# Notion MCP OAuth Fix - Dynamic Client Registration (DCR) Required

## Root Cause Identified ✅

Your application is using **traditional pre-registered OAuth**, but **Notion MCP requires Dynamic Client Registration (DCR)** per RFC 7591.

### The Real Problem:

1. **Your Notion Integration** (at notion.so/profile/integrations) → For **Notion API** (api.notion.com)
2. **Notion MCP** (mcp.notion.com) → Uses **completely different OAuth system** with DCR
3. Your code expects static `NOTION_CLIENT_ID` and `NOTION_CLIENT_SECRET` from environment variables
4. **Notion MCP doesn't recognize** these pre-registered credentials

### What is Dynamic Client Registration?

**Traditional OAuth:**
```
1. Developer manually registers app → Gets client_id/secret
2. Hard-code credentials in app
3. Users authorize → App exchanges code for token
```

**Dynamic Client Registration (DCR):**
```
1. App automatically registers itself at runtime → Receives client_id/secret
2. No pre-registration needed
3. Users authorize → App exchanges code for token
```

## Notion MCP OAuth Discovery

Notion MCP publishes its OAuth metadata at:
```
GET https://mcp.notion.com/.well-known/oauth-authorization-server
```

**Response:**
```json
{
  "issuer": "https://mcp.notion.com",
  "authorization_endpoint": "https://mcp.notion.com/authorize",
  "token_endpoint": "https://mcp.notion.com/token",
  "registration_endpoint": "https://mcp.notion.com/register",  ← KEY!
  "response_types_supported": ["code"],
  "response_modes_supported": ["query"],
  "grant_types_supported": ["authorization_code", "refresh_token"],
  "token_endpoint_auth_methods_supported": ["client_secret_basic", "client_secret_post", "none"],
  "revocation_endpoint": "https://mcp.notion.com/token",
  "code_challenge_methods_supported": ["plain", "S256"]
}
```

## The Correct Flow for Notion MCP

### Step 1: Dynamic Client Registration (NEW - Your app is missing this!)

```http
POST https://mcp.notion.com/register
Content-Type: application/json

{
  "client_name": "Kooder.dev",
  "redirect_uris": [
    "https://kooder.dev/api/oauth/callback/notion"
  ],
  "grant_types": ["authorization_code", "refresh_token"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "client_secret_basic",
  "application_type": "web",
  "logo_uri": "https://kooder.dev/logo.png",
  "policy_uri": "https://kooder.dev/privacy",
  "tos_uri": "https://kooder.dev/terms"
}
```

**Response (Dynamic Credentials):**
```json
{
  "client_id": "generated-uuid-client-id",
  "client_secret": "generated-client-secret",
  "client_id_issued_at": 1234567890,
  "client_secret_expires_at": 0,
  "registration_access_token": "optional-token",
  "registration_client_uri": "https://mcp.notion.com/register/client-id",
  "grant_types": ["authorization_code", "refresh_token"],
  "response_types": ["code"],
  "redirect_uris": ["https://kooder.dev/api/oauth/callback/notion"],
  "token_endpoint_auth_method": "client_secret_basic"
}
```

### Step 2: Authorization (Your app already does this ✓)

```
GET https://mcp.notion.com/authorize?
    client_id=<from-registration>&
    redirect_uri=https://kooder.dev/api/oauth/callback/notion&
    response_type=code&
    state=<random-state>&
    code_challenge=<pkce-challenge>&
    code_challenge_method=S256
```

### Step 3: Token Exchange (Your app already does this ✓, but fails because client_id is invalid)

```http
POST https://mcp.notion.com/token
Authorization: Basic <base64(client_id:client_secret)>
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
code=<authorization-code>&
redirect_uri=https://kooder.dev/api/oauth/callback/notion&
code_verifier=<pkce-verifier>
```

## Implementation Changes Required

### Option 1: Implement Dynamic Client Registration (Recommended)

**Add DCR support to your OAuth flow:**

1. **Check if provider supports DCR:**
   - Fetch `/.well-known/oauth-authorization-server`
   - Look for `registration_endpoint`

2. **Register client dynamically:**
   - Before authorization, check if client is already registered
   - If not, call registration endpoint
   - Store returned `client_id` and `client_secret` in database (NOT environment)
   - Cache for future requests (DCR should happen once, not per-user)

3. **Use dynamic credentials:**
   - Load from database instead of environment variables
   - Include in authorization and token exchange

**Storage Strategy:**
```python
# Database table: oauth_clients
# Columns: provider, client_id, client_secret, client_id_issued_at, registration_data (JSONB)

# Per-deployment registration (not per-user)
# All users share the same dynamically-registered client
```

### Option 2: Manual Registration Workaround (Not Recommended)

Some MCP servers (not Notion) allow manual client registration. This doesn't apply to Notion MCP.

## Code Changes Needed

### 1. Add DCR Handler

**File:** `openhands/integrations/oauth/dcr_handler.py` (NEW FILE)

```python
"""Dynamic Client Registration (RFC 7591) for MCP OAuth."""

import httpx
from typing import Optional, Dict, Any
from openhands.core.logger import openhands_logger as logger


class DCRHandler:
    """Handles Dynamic Client Registration for OAuth 2.0."""
    
    @staticmethod
    async def discover_metadata(base_url: str) -> Dict[str, Any]:
        """Fetch OAuth Authorization Server Metadata (RFC 8414).
        
        Args:
            base_url: Base URL of the authorization server (e.g., https://mcp.notion.com)
            
        Returns:
            Metadata dictionary containing endpoints
        """
        metadata_url = f"{base_url}/.well-known/oauth-authorization-server"
        
        async with httpx.AsyncClient() as client:
            response = await client.get(metadata_url, timeout=10.0)
            response.raise_for_status()
            return response.json()
    
    @staticmethod
    async def register_client(
        registration_endpoint: str,
        client_name: str,
        redirect_uris: list[str],
        logo_uri: Optional[str] = None,
        policy_uri: Optional[str] = None,
        tos_uri: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Register OAuth client dynamically (RFC 7591).
        
        Args:
            registration_endpoint: DCR endpoint URL
            client_name: Human-readable client name
            redirect_uris: List of allowed redirect URIs
            logo_uri: Optional logo URL
            policy_uri: Optional privacy policy URL
            tos_uri: Optional terms of service URL
            
        Returns:
            Registration response with client_id and client_secret
        """
        registration_data = {
            "client_name": client_name,
            "redirect_uris": redirect_uris,
            "grant_types": ["authorization_code", "refresh_token"],
            "response_types": ["code"],
            "token_endpoint_auth_method": "client_secret_basic",
            "application_type": "web",
        }
        
        if logo_uri:
            registration_data["logo_uri"] = logo_uri
        if policy_uri:
            registration_data["policy_uri"] = policy_uri
        if tos_uri:
            registration_data["tos_uri"] = tos_uri
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                registration_endpoint,
                json=registration_data,
                headers={"Content-Type": "application/json"},
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
```

### 2. Add Database Storage for Dynamic Clients

**Create migration:**
```sql
CREATE TABLE oauth_clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL,
    client_id TEXT NOT NULL,
    client_secret TEXT NOT NULL,
    client_id_issued_at BIGINT,
    client_secret_expires_at BIGINT DEFAULT 0,
    registration_data JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(provider, client_id)
);

-- Index for quick lookup
CREATE INDEX idx_oauth_clients_provider ON oauth_clients(provider);
```

### 3. Update OAuth Configuration Loader

**File:** `openhands/server/routes/oauth.py`

Modify `_get_oauth_config` to check for DCR support:

```python
async def _get_oauth_config(provider: str) -> OAuthProviderConfig:
    """Get OAuth configuration, using DCR if needed."""
    
    # Check if provider supports DCR
    dcr_providers = ["notion"]  # Providers requiring DCR
    
    if provider in dcr_providers:
        # Check if we already have registered client
        stored_client = await get_registered_client(provider)
        
        if not stored_client:
            # Perform dynamic registration
            logger.info(f"🔐 [DCR] Performing dynamic client registration for {provider}")
            stored_client = await register_client_for_provider(provider)
        
        client_id = stored_client["client_id"]
        client_secret = stored_client["client_secret"]
    else:
        # Traditional: load from environment
        provider_upper = provider.upper()
        client_id = os.getenv(f"{provider_upper}_CLIENT_ID")
        client_secret = os.getenv(f"{provider_upper}_CLIENT_SECRET")
        
        if not client_id or not client_secret:
            raise HTTPException(
                status_code=503,
                detail=f"OAuth not configured for {provider}"
            )
    
    callback_base_url = os.getenv("OAUTH_CALLBACK_BASE_URL", "http://localhost:3000")
    
    return OAuthProviders.get_provider_config(
        provider_name=provider,
        client_id=client_id,
        client_secret=client_secret,
        callback_base_url=callback_base_url,
    )


async def register_client_for_provider(provider: str) -> Dict[str, Any]:
    """Register client using DCR for MCP providers."""
    
    if provider == "notion":
        metadata = await DCRHandler.discover_metadata("https://mcp.notion.com")
        registration_endpoint = metadata.get("registration_endpoint")
        
        if not registration_endpoint:
            raise HTTPException(
                status_code=500,
                detail="Provider doesn't support dynamic client registration"
            )
        
        callback_base_url = os.getenv("OAUTH_CALLBACK_BASE_URL", "http://localhost:3000")
        redirect_uri = f"{callback_base_url}/api/oauth/callback/notion"
        
        registration_result = await DCRHandler.register_client(
            registration_endpoint=registration_endpoint,
            client_name="Kooder.dev",
            redirect_uris=[redirect_uri],
            logo_uri=f"{callback_base_url}/logo.png",
            policy_uri=f"{callback_base_url}/privacy",
            tos_uri=f"{callback_base_url}/terms",
        )
        
        # Store in database
        await store_registered_client(provider, registration_result)
        
        logger.info(f"🔐 [DCR] Successfully registered client for {provider}: {registration_result['client_id']}")
        
        return registration_result
```

### 4. Database Helper Functions

```python
async def get_registered_client(provider: str) -> Optional[Dict[str, Any]]:
    """Retrieve stored dynamic client credentials."""
    supabase = await get_supabase()
    if not supabase:
        return None
    
    result = supabase.table("oauth_clients").select("*").eq("provider", provider).limit(1).execute()
    
    if result.data:
        return result.data[0]
    return None


async def store_registered_client(provider: str, registration_data: Dict[str, Any]) -> None:
    """Store dynamic client credentials."""
    supabase = await get_supabase()
    if not supabase:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    client_data = {
        "provider": provider,
        "client_id": registration_data["client_id"],
        "client_secret": registration_data["client_secret"],
        "client_id_issued_at": registration_data.get("client_id_issued_at"),
        "client_secret_expires_at": registration_data.get("client_secret_expires_at", 0),
        "registration_data": registration_data,
    }
    
    supabase.table("oauth_clients").upsert(client_data, on_conflict="provider,client_id").execute()
```

## Alternative: Use Existing MCP Client Libraries

Instead of implementing DCR from scratch, consider using existing MCP client libraries that handle this automatically:

- **Python:** `@modelcontextprotocol/sdk` 
- **TypeScript:** `@modelcontextprotocol/sdk`
- **oauth-callback library:** Kriasoft's `oauth-callback` package (Node.js)

These libraries automatically handle:
- OAuth metadata discovery
- Dynamic Client Registration
- Token storage and refresh
- PKCE flow

## Testing the Fix

1. **Remove environment variables** (no longer needed):
   ```bash
   unset NOTION_CLIENT_ID
   unset NOTION_CLIENT_SECRET
   ```

2. **Trigger OAuth flow:**
   - Click "Connect to Notion" in your app
   - DCR should happen automatically
   - Check logs for: `"🔐 [DCR] Successfully registered client"`

3. **Verify stored credentials:**
   ```sql
   SELECT provider, client_id, created_at FROM oauth_clients WHERE provider = 'notion';
   ```

4. **Complete authorization:**
   - User authorizes in Notion
   - Token exchange should succeed

## Key Differences: Notion API vs Notion MCP

| Feature | Notion API | Notion MCP |
|---------|------------|------------|
| **Base URL** | api.notion.com | mcp.notion.com |
| **Registration** | Manual at notion.so | Dynamic (RFC 7591) |
| **Credentials** | Static (env vars) | Dynamic (per deployment) |
| **Integration Type** | Public/Internal | MCP Server |
| **Purpose** | Direct API access | AI agent context |
| **Auth Flow** | Traditional OAuth | OAuth + DCR |

## Summary

**Your existing Notion integration at notion.so/profile/integrations IS NOT COMPATIBLE with Notion MCP.**

You need to:
1. ✅ Remove `NOTION_CLIENT_ID` and `NOTION_CLIENT_SECRET` from environment (they don't work)
2. ✅ Implement Dynamic Client Registration (DCR)
3. ✅ Store registered client credentials in database
4. ✅ Use dynamic credentials for OAuth flow

**The integration you created is for the Notion API, not Notion MCP. They are separate systems.**

