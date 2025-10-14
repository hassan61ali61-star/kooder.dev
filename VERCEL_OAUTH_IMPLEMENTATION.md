# Vercel OAuth Integration Implementation

## Summary
This document describes the implementation of Vercel OAuth integration for Kooder.dev, enabling users to connect their Vercel accounts and deploy projects directly from the platform.

## Changes Made

### 1. Backend Configuration (`openhands/server/config/oauth_providers.py`)
- **Added VERCEL constant** to `OAuthProviders` class:
  ```python
  VERCEL = "vercel"
  ```

- **Added Vercel OAuth configuration** in `get_provider_config()` method:
  ```python
  elif provider_name == OAuthProviders.VERCEL:
      return OAuthProviderConfig(
          provider_name=provider_name,
          client_id=client_id,
          client_secret=client_secret,
          authorize_url="https://api.vercel.com/oauth/authorize",
          token_url="https://api.vercel.com/oauth/access_token",
          scopes=["projects", "deployments"],
          redirect_uri=redirect_uri,
          user_info_url="https://api.vercel.com/v2/user",
      )
  ```

### 2. Backend Routes (`openhands/server/routes/oauth.py`)
- **Added Vercel to supported providers list** in `oauth_authorize()` endpoint:
  ```python
  supported_providers = [
      OAuthProviders.NETLIFY,
      OAuthProviders.FIGMA,
      OAuthProviders.STRIPE,
      OAuthProviders.SUPABASE,
      OAuthProviders.VERCEL,  # Added
  ]
  ```

### 3. Frontend Integration Status (`frontend/src/data/integrations.ts`)
- **Changed Vercel status from 'coming-soon' to 'active'**:
  ```typescript
  {
    id: 'vercel',
    name: 'Vercel',
    description: 'Deploy and manage projects on Vercel',
    logoUrl: 'https://cdn.builder.io/api/v1/image/assets%2Ff11e2abd32874d5a81c338dbec16dcea%2Fca074a7b2f7f4afc9df7285338a3d2dc',
    status: 'active',  // Changed from 'coming-soon'
    action: 'connect',
    actionText: 'Connect',
  }
  ```

### 4. Environment Configuration (`.env.example.oauth`)
- **Added Vercel OAuth credentials section** with setup instructions:
  ```
  # =============================================================================
  # Vercel OAuth
  # =============================================================================
  # Register your OAuth app at: https://vercel.com/account/integrations
  # Redirect URI: ${OAUTH_CALLBACK_BASE_URL}/api/oauth/callback/vercel
  #
  # Steps to create Vercel OAuth integration:
  # 1. Go to https://vercel.com/dashboard/integrations/console
  # 2. Click "Create Integration" 
  # 3. Name: "Kooder.dev" (or your app name)
  # 4. Redirect URL: http://localhost:3000/api/oauth/callback/vercel
  # 5. Enable OAuth Scopes: projects, deployments
  # 6. Copy Client ID and Client Secret below
  VERCEL_CLIENT_ID=
  VERCEL_CLIENT_SECRET=
  ```

## OAuth Flow

### 1. Authorization
- User clicks "Connect" button on Vercel integration in settings
- Frontend calls `/api/oauth/authorize/vercel` endpoint
- Backend generates authorization URL with:
  - Client ID
  - Redirect URI: `${CALLBACK_BASE_URL}/api/oauth/callback/vercel`
  - Scopes: `["projects", "deployments"]`
  - State token for CSRF protection
- User is redirected to Vercel's OAuth consent page

### 2. Callback & Token Exchange
- Vercel redirects back to `/api/oauth/callback/vercel` with authorization code
- Backend validates state token
- Backend exchanges authorization code for access token at `https://api.vercel.com/oauth/access_token`
- Access token is stored in user's settings under `deployment_tokens.vercel`

### 3. API Access
- When deploying to Vercel, the MCP tool retrieves the stored token
- Token is used to authenticate Vercel API requests
- User info can be fetched from `https://api.vercel.com/v2/user`

## Testing

### Unit Tests
A basic test was performed to verify:
- ✓ VERCEL constant exists with correct value
- ✓ OAuth configuration is correctly generated
- ✓ All OAuth URLs are correct:
  - Authorize URL: `https://api.vercel.com/oauth/authorize`
  - Token URL: `https://api.vercel.com/oauth/access_token`
  - User Info URL: `https://api.vercel.com/v2/user`
- ✓ Scopes are set to `["projects", "deployments"]`
- ✓ Redirect URI is correctly formatted: `{base_url}/api/oauth/callback/vercel`

### Integration Testing (Manual)
To fully test the OAuth flow:

1. **Set up Vercel OAuth credentials**:
   - Create integration at https://vercel.com/dashboard/integrations/console
   - Add redirect URI: `http://localhost:3000/api/oauth/callback/vercel`
   - Copy Client ID and Client Secret to `.env` file

2. **Start the application**:
   ```bash
   ./dev start
   ```

3. **Test OAuth flow**:
   - Navigate to Settings > MCP Integrations
   - Find Vercel integration (should show as "active")
   - Click "Connect" button
   - Verify redirect to Vercel OAuth page
   - Authorize the application
   - Verify redirect back to settings with success message
   - Check connection status shows "Connected"

4. **Test deployment**:
   - Use `deploy_to_vercel` MCP tool
   - Verify it automatically uses the OAuth token
   - Confirm deployment succeeds

## API Endpoints

### GET `/api/oauth/authorize/vercel`
Initiates OAuth flow for Vercel.

**Response**:
```json
{
  "authorization_url": "https://api.vercel.com/oauth/authorize?...",
  "state": "csrf_token"
}
```

### GET `/api/oauth/callback/vercel`
Handles OAuth callback from Vercel.

**Query Parameters**:
- `code`: Authorization code from Vercel
- `state`: CSRF protection token

**Response**: Redirects to frontend with success/error status

### GET `/api/oauth/status/vercel`
Checks connection status for Vercel.

**Response**:
```json
{
  "provider": "vercel",
  "connected": true,
  "user_info": { ... },
  "connected_at": 1234567890
}
```

### POST `/api/oauth/disconnect/vercel`
Disconnects Vercel by removing stored tokens.

**Response**:
```json
{
  "ok": true,
  "message": "Disconnected vercel"
}
```

## Required Environment Variables

For the OAuth integration to work, the following environment variables must be set:

- `VERCEL_CLIENT_ID`: OAuth client ID from Vercel
- `VERCEL_CLIENT_SECRET`: OAuth client secret from Vercel
- `OAUTH_CALLBACK_BASE_URL`: Base URL for callbacks (e.g., `http://localhost:3000`)
- `FRONTEND_URL`: Frontend URL for redirects (e.g., `http://localhost:3000`)

## Vercel API Scopes

The integration requests the following scopes:
- `projects`: Access to user's Vercel projects
- `deployments`: Ability to create and manage deployments

## Security Considerations

1. **State Token**: CSRF protection using cryptographically secure state tokens
2. **Token Storage**: Access tokens stored securely in user settings (Supabase)
3. **HTTPS**: Production environment must use HTTPS for OAuth callbacks
4. **Credential Management**: Client secrets stored as environment variables, never in code

## Future Enhancements

1. **Token Refresh**: Implement automatic token refresh if Vercel provides refresh tokens
2. **Webhook Integration**: Set up webhooks for deployment status updates
3. **Project Selection**: Allow users to select which Vercel project to deploy to
4. **Team Support**: Handle Vercel team accounts and permissions
5. **Deployment Configuration**: UI for configuring deployment settings (environment variables, build commands, etc.)

## References

- Vercel OAuth Documentation: https://vercel.com/docs/rest-api/authentication
- Vercel API Reference: https://vercel.com/docs/rest-api
- Vercel Integrations Console: https://vercel.com/dashboard/integrations/console
