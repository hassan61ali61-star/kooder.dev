# SOP: OAuth Provider Integration

**Version:** 1.0  
**Last Updated:** April 9, 2025  
**Status:** Active

---

## 📋 Purpose

This Standard Operating Procedure (SOP) provides step-by-step instructions for integrating new OAuth providers into Kooder.dev deployment settings.

---

## 🎯 Scope

This procedure applies to:
- Adding new deployment service OAuth providers (Netlify, Vercel, Supabase, etc.)
- Configuring OAuth 2.0 authorization code flow
- Implementing PKCE when required
- Setting up provider-specific configurations

---

## 🔧 Prerequisites

Before starting integration:
- [ ] Provider OAuth app created and configured
- [ ] Client ID and Client Secret obtained
- [ ] Redirect URI registered with provider
- [ ] Required scopes/permissions identified
- [ ] Provider API documentation reviewed

---

## 📝 Procedure

### Step 1: Configure OAuth Provider

**File:** `openhands/server/config/oauth_providers.py`

1. Add provider constant to `OAuthProviders` class:
```python
class OAuthProviders:
    NETLIFY = "netlify"
    FIGMA = "figma"
    STRIPE = "stripe"
    SUPABASE = "supabase"
    YOUR_PROVIDER = "your_provider"  # Add this
```

2. Add provider configuration in `get_provider_config()` method:
```python
elif provider_name == OAuthProviders.YOUR_PROVIDER:
    return OAuthProviderConfig(
        provider_name=provider_name,
        client_id=client_id,
        client_secret=client_secret,
        authorize_url="https://provider.com/oauth/authorize",
        token_url="https://provider.com/oauth/token",
        scopes=["scope1", "scope2"],  # or [] for no scopes
        redirect_uri=redirect_uri,
        user_info_url="https://api.provider.com/user",  # optional
        revoke_url="https://api.provider.com/revoke",  # optional
    )
```

**Special Cases:**

**If provider uses PKCE:**
```python
# PKCE is automatic for Figma
# For other providers, set in additional_params:
additional_params={
    "code_challenge_method": "S256",
}
```

**If provider doesn't use scopes:**
```python
scopes=[],  # Empty list = send empty scope parameter
scopes=None,  # None = don't send scope parameter at all
```

### Step 2: Set Environment Variables

**File:** `.env` or environment configuration

Add these variables:
```bash
# Provider OAuth Configuration
YOUR_PROVIDER_CLIENT_ID=your_client_id_here
YOUR_PROVIDER_CLIENT_SECRET=your_client_secret_here

# These should already exist:
OAUTH_CALLBACK_BASE_URL=https://kooder.dev
FRONTEND_URL=https://kooder.dev
```

**Verification:**
```bash
# Check variables are set
echo $YOUR_PROVIDER_CLIENT_ID
echo $YOUR_PROVIDER_CLIENT_SECRET
```

### Step 3: Update Supported Providers List

**File:** `openhands/server/routes/oauth.py`

Add to `supported_providers` list in `oauth_authorize` endpoint:
```python
supported_providers = [
    OAuthProviders.NETLIFY,
    OAuthProviders.FIGMA,
    OAuthProviders.STRIPE,
    OAuthProviders.SUPABASE,
    OAuthProviders.YOUR_PROVIDER,  # Add this
]
```

### Step 4: Create Provider Icon/Logo Component

**File:** `frontend/src/components/features/deployment/ProviderIcons.tsx` (create if doesn't exist)

```typescript
export const YourProviderIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    {/* Provider logo SVG */}
  </svg>
);
```

### Step 5: Add Provider Card to UI

**File:** `frontend/src/routes/deployment-settings.tsx`

1. Import provider icon:
```typescript
import { YourProviderIcon } from "#/components/features/deployment/ProviderIcons";
```

2. Add status fetch (inside component):
```typescript
const yourProviderStatus: ProviderStatus = useMemo(() => {
  const token = currentSettings.deployment_tokens?.your_provider;
  return {
    connected: !!(token && token.length > 0),
    username: currentSettings.provider_metadata?.your_provider?.username,
    email: currentSettings.provider_metadata?.your_provider?.email,
    lastConnected: currentSettings.token_expiry?.your_provider 
      ? new Date(currentSettings.token_expiry.your_provider * 1000).toISOString()
      : undefined,
  };
}, [currentSettings]);
```

3. Add provider card to JSX:
```typescript
<OAuthProviderCard
  provider="your_provider"
  name="Your Provider"
  description="Brief description of what this provider does"
  icon={<YourProviderIcon />}
  status={yourProviderStatus}
  onConnect={() => {
    // Connection handled automatically by ProviderConnectButton
  }}
  onDisconnect={async () => {
    try {
      await openHands.post(`/api/oauth/disconnect/your_provider`);
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      displaySuccessToast("Your Provider disconnected");
    } catch (error) {
      displayErrorToast("Failed to disconnect Your Provider");
    }
  }}
  onError={(error) => {
    displayErrorToast(`Your Provider connection failed: ${error.message}`);
  }}
/>
```

### Step 6: Test Integration

**Manual Testing Checklist:**

- [ ] **Environment Setup**
  - [ ] Environment variables set correctly
  - [ ] Backend restarted to load new environment variables

- [ ] **UI Display**
  - [ ] Provider card appears in deployment settings
  - [ ] Provider icon displays correctly
  - [ ] "Connect" button is visible
  - [ ] Description is clear and accurate

- [ ] **Connection Flow**
  - [ ] Click "Connect" button
  - [ ] Page redirects to provider authorization
  - [ ] Authorization page displays correct permissions
  - [ ] Authorize and verify redirect back to kooder.dev
  - [ ] Success toast appears
  - [ ] Provider card shows "Connected" status
  - [ ] Green badge appears

- [ ] **Persistence**
  - [ ] Refresh page
  - [ ] Connection status persists
  - [ ] User info displays (if available)

- [ ] **Disconnection**
  - [ ] Click "Disconnect" button
  - [ ] Confirm disconnection works
  - [ ] Card returns to "Connect" state

- [ ] **Error Handling**
  - [ ] Test with invalid credentials (if possible)
  - [ ] Verify error messages display
  - [ ] Test canceling authorization
  - [ ] Verify graceful handling

### Step 7: Update Documentation

**Files to update:**

1. **README.md** - Add provider to supported list
2. **Deployment docs** - Document new provider setup
3. **Environment variables** - Document new env vars
4. **.kooder-docs/SOP/** - Update this SOP if needed

### Step 8: Commit Changes

```bash
# Add files
git add openhands/server/config/oauth_providers.py
git add openhands/server/routes/oauth.py
git add frontend/src/routes/deployment-settings.tsx
git add frontend/src/components/features/deployment/ProviderIcons.tsx

# Commit with descriptive message
git commit -m "feat: Add [Provider Name] OAuth integration

- Configure OAuth provider in oauth_providers.py
- Add provider card to deployment settings UI
- Set up environment variables
- Implement connect/disconnect functionality

Tested and working with [Provider Name] OAuth flow."

# Push changes
git push origin your-branch-name
```

---

## 🔐 Security Considerations

### Environment Variables
- ✅ Never commit Client IDs or Client Secrets to repository
- ✅ Use environment variables or secrets management
- ✅ Rotate secrets regularly

### PKCE Implementation
- ✅ Use PKCE for mobile or public clients
- ✅ Figma MCP requires PKCE (automatic)
- ✅ Generate cryptographically random code_verifier

### State Tokens
- ✅ Always validate state tokens on callback
- ✅ State tokens expire after 5 minutes
- ✅ Single-use tokens (deleted after validation)

### Token Storage
- ✅ Store tokens securely in database
- ✅ Use SecretStr type for sensitive data
- ✅ Implement token refresh when available

---

## 🐛 Troubleshooting

### Issue: "OAuth not configured for provider"

**Symptom:** Error when clicking Connect button  
**Cause:** Environment variables not set  
**Solution:**
1. Verify environment variables exist
2. Restart backend service
3. Check variable names match exactly (uppercase with underscores)

### Issue: "Invalid redirect URI"

**Symptom:** Provider rejects authorization request  
**Cause:** Redirect URI mismatch  
**Solution:**
1. Check provider app configuration
2. Ensure redirect URI matches exactly: `https://kooder.dev/api/oauth/callback/provider_name`
3. Include protocol (https://)
4. Match domain exactly

### Issue: Token exchange fails

**Symptom:** Redirect back but no connection  
**Cause:** Token exchange error  
**Solution:**
1. Check backend logs for specific error
2. Verify Client Secret is correct
3. Verify token_url is correct
4. Check if provider requires specific headers
5. For PKCE providers, ensure code_verifier is sent

### Issue: Provider not in supported list

**Symptom:** "Unsupported provider" error  
**Cause:** Provider not added to supported_providers list  
**Solution:**
1. Add provider to list in `oauth.py`
2. Rebuild and restart backend

---

## 📊 Provider-Specific Notes

### Figma (MCP)
- **Endpoint:** `/oauth/mcp` (not standard `/oauth`)
- **Scope:** `mcp:connect`
- **PKCE:** Required (automatic)
- **Token URL:** `https://api.figma.com/v1/oauth/token`

### Netlify
- **Scopes:** None (empty list)
- **User Info:** Available via API
- **Token Refresh:** Supported

### Stripe Connect
- **Additional Params:** `response_type: code`
- **Scopes:** `read_write`
- **Special:** Returns stripe_user_id

### Supabase
- **Note:** May use personal access tokens instead
- **OAuth:** Placeholder configuration
- **Verify:** Check Supabase docs for OAuth support

---

## ✅ Quality Checklist

Before considering integration complete:

**Configuration:**
- [ ] Provider added to OAuthProviders class
- [ ] OAuth configuration complete and correct
- [ ] Environment variables documented
- [ ] Supported providers list updated

**UI Implementation:**
- [ ] Provider icon created
- [ ] Provider card added to UI
- [ ] Status tracking implemented
- [ ] Connect/disconnect handlers implemented

**Testing:**
- [ ] Manual testing completed
- [ ] All test cases passed
- [ ] Error handling verified
- [ ] Persistence verified

**Documentation:**
- [ ] README updated
- [ ] Environment variables documented
- [ ] Deployment guide updated
- [ ] Commit message descriptive

**Security:**
- [ ] Secrets not in repository
- [ ] State validation implemented
- [ ] PKCE used if required
- [ ] Token storage secure

---

## 📚 References

- [OAuth 2.0 Specification](https://oauth.net/2/)
- [PKCE Specification (RFC 7636)](https://datatracker.ietf.org/doc/html/rfc7636)
- [OAuth Provider Configuration](../System/oauth-architecture.md)
- [Complete Integration Example](../Tasks/oauth-integration-complete.md)

---

## 📝 Revision History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2025-04-09 | Initial SOP creation | Kooder AI |

---

**Next Review Date:** 2025-07-09 (3 months)  
**SOP Owner:** Development Team
