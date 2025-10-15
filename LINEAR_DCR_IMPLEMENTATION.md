# Linear MCP OAuth with DCR Implementation

## Summary

Successfully added Linear MCP support using Dynamic Client Registration (DCR), following the same pattern as Notion MCP.

## What Was Changed

### 1. **openhands/server/routes/oauth.py**
- Added `"linear": "https://mcp.linear.app"` to `dcr_providers` dictionary
- Added `OAuthProviders.LINEAR` to supported providers list
- Updated docstrings to include Linear

### 2. **openhands/server/config/oauth_providers.py**
- Added `LINEAR = "linear"` to `OAuthProviders` class
- Implemented Linear provider configuration in `get_provider_config()`:
  - Authorization URL: `https://mcp.linear.app/authorize`
  - Token URL: `https://mcp.linear.app/token`
  - Registration URL: `https://mcp.linear.app/register` (auto-discovered via DCR)
  - Uses OAuth 2.1 with PKCE
  - No fixed scopes (handled by Linear MCP)
- Updated docstrings to include Linear

## How It Works

### OAuth Flow for Linear:

1. **User initiates OAuth**: `GET /api/oauth/authorize/linear`
2. **DCR Check**: System checks if Linear client already registered
3. **Auto-Registration** (if needed):
   - Fetches metadata from `https://mcp.linear.app/.well-known/oauth-authorization-server`
   - Registers client at `https://mcp.linear.app/register`
   - Stores credentials in system settings (UUID: `00000000-0000-0000-0000-000000000000`)
4. **Authorization**: Redirects user to Linear OAuth page with PKCE
5. **Callback**: `GET /api/oauth/callback/linear?code=...&state=...`
6. **Token Exchange**: Exchanges code for access token using DCR credentials
7. **Token Storage**: Stores user's access token in user settings

## DCR Providers

Currently supporting DCR:
- ✅ **Notion MCP** - `https://mcp.notion.com`
- ✅ **Linear MCP** - `https://mcp.linear.app`

Both use the same DCR implementation pattern.

## Testing Linear OAuth

### Prerequisites:
- Server must be running
- `OAUTH_CALLBACK_BASE_URL` must be set (e.g., `https://kooder.dev`)

### Test Flow:
1. Navigate to: `https://kooder.dev/api/oauth/authorize/linear`
2. System auto-registers client with Linear (first time only)
3. Redirects to Linear OAuth authorization page
4. User approves access
5. Linear redirects back to callback
6. Token exchange completes
7. User is redirected with success status

### Verify Registration:
```bash
# Check system settings for Linear DCR credentials
SELECT settings->'oauth_dcr'->'linear' 
FROM user_settings 
WHERE user_id = '00000000-0000-0000-0000-000000000000';
```

Expected result:
```json
{
  "client_id": "xxx",
  "client_secret": "yyy",
  "registered_at": 1234567890
}
```

## Linear MCP Endpoints

- **MCP Server (SSE)**: `https://mcp.linear.app/sse`
- **MCP Server (HTTP)**: `https://mcp.linear.app/mcp`
- **OAuth Authorization**: `https://mcp.linear.app/authorize`
- **OAuth Token**: `https://mcp.linear.app/token`
- **OAuth Registration**: `https://mcp.linear.app/register`
- **OAuth Metadata**: `https://mcp.linear.app/.well-known/oauth-authorization-server`

## Documentation

- Linear MCP Docs: https://linear.app/docs/mcp
- OAuth 2.1 Spec: https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1
- DCR Spec (RFC 7591): https://datatracker.ietf.org/doc/html/rfc7591

## Commit

```
feat: add Linear MCP OAuth with DCR support

- Add Linear to DCR providers list (alongside Notion)
- Configure Linear OAuth endpoints (mcp.linear.app)
- Add Linear to supported providers in authorization flow
- Update all docstrings to include Linear
- Linear uses same DCR pattern as Notion MCP

Commit: b7d50878
Branch: my-new-branch
```

## Related Files

- `openhands/integrations/oauth/dcr.py` - Generic DCR implementation
- `openhands/integrations/oauth/oauth_handler.py` - OAuth flow handler
- `openhands/server/routes/oauth.py` - OAuth endpoints
- `openhands/server/config/oauth_providers.py` - Provider configurations
- `UUID_FIX.md` - Explains system settings UUID pattern
- `PKCE_FIX.md` - Explains PKCE implementation

## Next Steps

If you want to add more DCR providers in the future:

1. Verify provider supports DCR by checking `/.well-known/oauth-authorization-server`
2. Add to `dcr_providers` dict in `oauth.py`
3. Add to `OAuthProviders` class in `oauth_providers.py`
4. Add configuration in `get_provider_config()` method
5. Add to `supported_providers` list
6. Update docstrings
7. Test the flow

That's it! The DCR code handles everything else automatically.
