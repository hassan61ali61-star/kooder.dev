# Provider OAuth Analysis - DCR Requirements

## Summary

Analysis of all MCP providers to determine which require Dynamic Client Registration (DCR) implementation.

---

## ✅ DCR PROVIDERS (Implemented)

### 1. **Notion MCP** ✅ WORKING
- **Status**: Fully implemented and tested
- **Base URL**: `https://mcp.notion.com`
- **OAuth Endpoints**: 
  - Authorization: `/authorize`
  - Token: `/token`
  - Registration: `/register`
- **Implementation**: Uses generic DCR code
- **User Confirmation**: "Perfect, It worked."

### 2. **Linear MCP** ✅ IMPLEMENTED
- **Status**: Just implemented (not yet tested)
- **Base URL**: `https://mcp.linear.app`
- **OAuth Endpoints**:
  - Authorization: `/authorize`
  - Token: `/token`
  - Registration: `/register`
- **Implementation**: Uses same DCR pattern as Notion
- **Documentation**: https://linear.app/docs/mcp

---

## 📋 STANDARD OAUTH PROVIDERS (No DCR Needed)

### 3. **Figma**
- **Type**: Standard OAuth 2.0
- **Method**: Pre-registered OAuth app
- **Auth URL**: `https://www.figma.com/oauth/mcp`
- **Scopes**: `mcp:connect`
- **Notes**: Uses Figma's standard OAuth system

### 4. **Sentry**
- **Type**: Standard OAuth 2.0
- **Method**: Pre-registered OAuth app
- **Remote MCP**: Available
- **Notes**: OAuth configuration recommended but not DCR

### 5. **Neon Database**
- **Type**: API Key + Standard OAuth
- **Method**: API key for remote access OR standard OAuth
- **Remote MCP**: `https://neon.tech` (not mcp.neon.tech)
- **Notes**: Supports both auth methods

### 6. **Netlify**
- **Type**: Personal Access Token (PAT)
- **Method**: PAT-based authentication
- **Remote MCP**: No (local only)
- **Notes**: Uses Netlify CLI with PAT

---

## ❌ NO REMOTE MCP / NO OAUTH

### 7. **Stripe**
- **Type**: API Key only
- **Method**: Stripe API key
- **Remote MCP**: No
- **Notes**: Local MCP server only, uses Stripe secret key

### 8. **Zapier**
- **Type**: OAuth (but problematic)
- **Method**: OAuth with issues
- **Remote MCP**: Yes, but authentication fails
- **Notes**: Users reporting OAuth errors, not DCR

### 9. **Prisma Postgres**
- **Type**: GitHub OAuth (not Prisma OAuth)
- **Method**: Uses GitHub for authentication
- **Remote MCP**: Yes
- **Notes**: Not Prisma's own OAuth system, no DCR

### 10. **Convex**
- **Type**: Local only
- **Method**: N/A
- **Remote MCP**: No
- **Notes**: Local MCP server only

### 11. **Context7**
- **Type**: Documentation server
- **Method**: N/A
- **Remote MCP**: Yes (docs only)
- **Notes**: Provides documentation context, not a service provider

### 12. **Semgrep**
- **Type**: No MCP server
- **Method**: N/A
- **Remote MCP**: No
- **Notes**: No MCP server implementation found

---

## 🔄 FUTURE DCR CANDIDATES

### Supabase (Coming Soon)
- **Status**: OAuth 2.1 with DCR in development
- **Current Method**: API key authentication
- **Future**: Will support DCR like Notion/Linear
- **GitHub Discussion**: https://github.com/orgs/supabase/discussions/38022
- **Remote MCP**: `https://mcp.supabase.com/mcp`

---

## Implementation Summary

### Already Implemented:
```python
dcr_providers = {
    "notion": "https://mcp.notion.com",    # ✅ Working
    "linear": "https://mcp.linear.app",    # ✅ Implemented
}
```

### To Add Later:
```python
# When Supabase DCR becomes available:
dcr_providers = {
    "notion": "https://mcp.notion.com",
    "linear": "https://mcp.linear.app",
    "supabase": "https://mcp.supabase.com",  # Future
}
```

---

## Testing Checklist

### Notion MCP ✅
- [x] DCR registration working
- [x] PKCE flow working
- [x] Token exchange successful
- [x] User confirmed working

### Linear MCP ⏳
- [ ] DCR registration (should work automatically)
- [ ] PKCE flow
- [ ] Token exchange
- [ ] End-to-end test

### Supabase MCP 🔜
- [ ] Waiting for Supabase to release OAuth 2.1 + DCR
- [ ] Monitor GitHub discussion for updates
- [ ] Add when available

---

## Key Insights

1. **Only 2 providers currently need DCR**: Notion and Linear
2. **Both use identical patterns**: OAuth 2.1 + PKCE + DCR (RFC 7591)
3. **Generic DCR code works for both**: No provider-specific logic needed
4. **Most providers don't use DCR**: Standard OAuth or API keys are more common
5. **Supabase will be third DCR provider**: When they release it

---

## References

- **MCP Spec**: https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization
- **OAuth 2.1**: https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1
- **DCR (RFC 7591)**: https://datatracker.ietf.org/doc/html/rfc7591
- **Notion MCP Docs**: https://github.com/makenotion/notion-mcp-server
- **Linear MCP Docs**: https://linear.app/docs/mcp
- **Supabase OAuth Discussion**: https://github.com/orgs/supabase/discussions/38022

---

## Next Steps

1. ✅ **Notion DCR**: Complete and working
2. ✅ **Linear DCR**: Implementation complete, needs testing
3. ⏳ **Test Linear**: Verify full OAuth flow works
4. 🔜 **Monitor Supabase**: Watch for OAuth 2.1 release
5. 📚 **Documentation**: Guide for adding future DCR providers
