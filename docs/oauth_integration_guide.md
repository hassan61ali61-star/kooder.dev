# OAuth Integration Guide

This guide explains how to set up and use OAuth integrations with deployment providers (Netlify, Figma, Stripe Connect, Supabase) in Kooder.dev.

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Provider Setup](#provider-setup)
   - [Netlify](#netlify)
   - [Figma](#figma)
   - [Stripe Connect](#stripe-connect)
   - [Supabase](#supabase)
4. [Configuration](#configuration)
5. [Usage](#usage)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

## Overview

Kooder.dev supports OAuth 2.0 authorization flow for seamless integration with multiple deployment and service providers. Instead of manually entering API tokens, users can connect providers with a single click using OAuth.

### Supported Providers

- **Netlify**: Deploy static sites and manage deployments
- **Figma**: Access design files for design-to-code workflows
- **Stripe Connect**: Integrate payment processing
- **Supabase**: Manage Supabase projects (uses personal access tokens)

### Benefits

- **Security**: Tokens are securely exchanged and stored
- **User Experience**: One-click authorization instead of manual token entry
- **Token Management**: Automatic token refresh before expiry
- **Revocation**: Easy disconnect functionality

## Architecture

### Backend Components

1. **OAuth Provider Config** (`openhands/server/config/oauth_providers.py`)
   - Defines OAuth endpoints and scopes for each provider
   - Centralized provider configuration

2. **OAuth Handler** (`openhands/integrations/oauth/oauth_handler.py`)
   - Handles authorization URL generation
   - Exchanges authorization codes for access tokens
   - Refreshes expired tokens

3. **State Manager** (`openhands/integrations/oauth/state_manager.py`)
   - CSRF protection with state tokens
   - 5-minute token expiry
   - Single-use state tokens

4. **OAuth Routes** (`openhands/server/routes/oauth.py`)
   - `/api/oauth/authorize/{provider}` - Start OAuth flow
   - `/api/oauth/callback/{provider}` - Handle OAuth callback
   - `/api/oauth/status/{provider}` - Check connection status
   - `/api/oauth/disconnect/{provider}` - Disconnect provider

5. **Token Manager** (`openhands/integrations/oauth/token_manager.py`)
   - Automatic token refresh before expiry
   - Token validation
   - Settings persistence

6. **Provider Services**
   - `NetlifyServiceImpl` - Netlify API integration
   - `FigmaServiceImpl` - Figma API integration
   - `StripeServiceImpl` - Stripe API integration
   - `SupabaseIntegrationService` - Supabase Management API

### Frontend Components

1. **ProviderConnectButton** (`frontend/src/components/features/deployment/ProviderConnectButton.tsx`)
   - Connect button for OAuth providers
   - Loading state during authorization

2. **ProviderCard** (`frontend/src/components/features/deployment/ProviderCard.tsx`)
   - Displays provider status (connected/disconnected)
   - Shows user info when connected
   - Connect/Disconnect actions

3. **useOAuthConnection** (`frontend/src/hooks/use-oauth-connection.ts`)
   - React hook for OAuth flow management
   - Popup window handling
   - Connection state management

4. **Deployment Settings** (`frontend/src/routes/deployment-settings.tsx`)
   - UI for managing all provider connections

### OAuth Flow

```
1. User clicks "Connect" button
   ↓
2. Frontend calls /api/oauth/authorize/{provider}
   ↓
3. Backend generates state token and authorization URL
   ↓
4. Frontend opens authorization URL in popup
   ↓
5. User authorizes on provider's website
   ↓
6. Provider redirects to /api/oauth/callback/{provider}?code=...&state=...
   ↓
7. Backend validates state token
   ↓
8. Backend exchanges code for access token
   ↓
9. Backend stores tokens in user settings
   ↓
10. Popup closes, frontend refreshes settings
```

## Provider Setup

### Netlify

#### 1. Create OAuth Application

1. Go to [Netlify Applications](https://app.netlify.com/user/applications)
2. Click "New OAuth App"
3. Fill in details:
   - **Name**: `Kooder.dev` (or your app name)
   - **Redirect URI**: `http://localhost:3000/api/oauth/callback/netlify` (development)
     - For production: `https://your-domain.com/api/oauth/callback/netlify`
4. Click "Register application"
5. Copy **Client ID** and **Client Secret**

#### 2. Configure Environment

Add to `.env` or `config.toml`:

```bash
NETLIFY_CLIENT_ID=your_client_id_here
NETLIFY_CLIENT_SECRET=your_client_secret_here
```

#### 3. OAuth Scopes

Netlify OAuth provides access to:
- List and create sites
- Deploy to sites
- Manage site settings
- View deployment status

### Figma

#### 1. Create OAuth Application

1. Go to [Figma Developers](https://www.figma.com/developers/apps)
2. Click "Create new app"
3. Fill in details:
   - **App name**: `Kooder.dev`
   - **Description**: Brief description of your app
   - **Callback URL**: `http://localhost:3000/api/oauth/callback/figma` (development)
4. Submit for review (required for production use)
5. Copy **Client ID** and **Client Secret**

#### 2. Configure Environment

```bash
FIGMA_CLIENT_ID=your_client_id_here
FIGMA_CLIENT_SECRET=your_client_secret_here
```

#### 3. OAuth Scopes

- `file_read`: Read access to Figma files
- Access to comments, versions, and components

### Stripe Connect

#### 1. Create Connected Account Application

1. Go to [Stripe Dashboard > Settings > Applications](https://dashboard.stripe.com/settings/applications)
2. Configure your platform settings:
   - **Brand name**: Your application name
   - **Brand icon**: Upload your logo
   - **Redirect URIs**: Add `http://localhost:3000/api/oauth/callback/stripe`
3. Copy **Client ID** (starts with `ca_`)
4. Get **Client Secret** (your Stripe secret key, starts with `sk_test_` or `sk_live_`)

#### 2. Configure Environment

```bash
STRIPE_CLIENT_ID=ca_xxxxxxxxxxxxxxxxxxxxx
STRIPE_CLIENT_SECRET=sk_test_xxxxxxxxxxxxxxxxxxxxx
```

#### 3. OAuth Scopes

- `read_write`: Full access to connected account

**Note**: Stripe Connect stores additional metadata:
- `stripe_user_id`: Connected Stripe account ID
- `stripe_publishable_key`: Publishable key for client-side use

### Supabase

**Note**: As of 2024, Supabase Management API primarily uses personal access tokens rather than OAuth.

#### 1. Generate Personal Access Token

1. Go to [Supabase Dashboard > Account > Access Tokens](https://app.supabase.com/account/tokens)
2. Click "Generate new token"
3. Give it a descriptive name: "Kooder.dev Integration"
4. Copy the generated token (shown only once)

#### 2. Configure Environment

```bash
# Supabase uses personal access tokens
# Users will enter their tokens directly in the UI
# No OAuth client configuration needed
SUPABASE_OAUTH_CLIENT_ID=  # Optional, for future OAuth support
SUPABASE_OAUTH_CLIENT_SECRET=  # Optional
```

#### 3. API Access

Personal access token provides access to:
- List and manage projects
- Get project API keys
- Manage database schemas
- View project status

## Configuration

### Backend Configuration

Edit `config.toml`:

```toml
[oauth]
callback_base_url = "http://localhost:3000"

netlify_client_id = "your_netlify_client_id"
netlify_client_secret = "your_netlify_client_secret"

figma_client_id = "your_figma_client_id"
figma_client_secret = "your_figma_client_secret"

stripe_client_id = "ca_xxxxxxxxxxxxxxxxxxxxx"
stripe_client_secret = "sk_test_xxxxxxxxxxxxxxxxxxxxx"
```

### Environment Variables

For development, create `.env`:

```bash
# Copy from .env.example.oauth
OAUTH_CALLBACK_BASE_URL=http://localhost:3000
NETLIFY_CLIENT_ID=...
NETLIFY_CLIENT_SECRET=...
FIGMA_CLIENT_ID=...
FIGMA_CLIENT_SECRET=...
STRIPE_CLIENT_ID=...
STRIPE_CLIENT_SECRET=...
```

### Production Deployment

⚠️ **CRITICAL - Multi-Server Limitation**: The current implementation uses **in-memory state token storage** which does NOT support load-balanced, multi-server deployments. State tokens created by one server instance cannot be validated by another server instance.

**Deployment Options**:

1. **Single-Server Deployments** (✅ Supported):
   - Development environments
   - Small production deployments without load balancing
   - Single container/instance deployments
   - Current implementation works correctly

2. **Multi-Server Deployments** (⚠️ Requires Redis):
   - Load-balanced production environments
   - Multiple server instances
   - Kubernetes with >1 replica
   - **REQUIRED**: Implement Redis-backed state storage (see `openhands/integrations/oauth/state_manager.py` TODO)

**Production Setup (Single-Server)**:

1. Update `callback_base_url` to your production domain
2. Update redirect URIs in each provider's OAuth app settings
3. Use production credentials (not test mode)
4. Store credentials securely (environment variables, secrets manager)
5. Ensure single-server deployment (no load balancing)

**Production Setup (Multi-Server)**:

1. Complete all single-server steps above
2. Implement Redis-backed state storage
3. Configure Redis connection (host, port, credentials)
4. Test OAuth flow across multiple server instances
5. Monitor Redis for state token storage/retrieval

## Usage

### Connecting a Provider

1. Navigate to **Settings > Deployment Settings**
2. Find the provider card (e.g., Netlify, Figma, Stripe)
3. Click **Connect** button
4. Authorize the application in the popup window
5. Wait for popup to close automatically
6. Provider card will show "Connected" status

### Disconnecting a Provider

1. Go to provider card in Deployment Settings
2. Click **Disconnect** button
3. Confirm disconnection
4. Tokens will be removed from settings

### Using Connected Provider

Once connected, provider tokens are automatically used by the application:

```python
# Example: Using Netlify service
from openhands.integrations.netlify.netlify_service import NetlifyServiceImpl
from openhands.integrations.oauth.token_manager import OAuthTokenManager

# Get valid token (automatically refreshes if needed)
token_manager = OAuthTokenManager(settings_store)
access_token = await token_manager.get_valid_token(
    user_id=user_id,
    provider="netlify",
    oauth_config=OAuthProviders.NETLIFY,
)

# Use with service
netlify_service = NetlifyServiceImpl(
    user_id=user_id,
    access_token=access_token,
)

sites = await netlify_service.list_sites()
```

### Token Refresh

Tokens are automatically refreshed before expiry:
- Token Manager checks expiry with 5-minute buffer
- Refresh tokens are used to get new access tokens
- Updated tokens are saved to settings
- Process is transparent to the application

## Testing

### Manual Testing

1. **Authorization Flow**
   - Click Connect button
   - Verify popup opens with provider's authorization page
   - Authorize the application
   - Verify popup closes automatically
   - Check provider card shows "Connected"

2. **Token Storage**
   - Connect a provider
   - Check settings endpoint: `GET /api/settings`
   - Verify `deployment_tokens` contains provider token (masked)
   - Verify `deployment_refresh_tokens` contains refresh token

3. **Disconnection**
   - Click Disconnect button
   - Verify tokens are removed from settings
   - Verify UI updates to "Connect" button

4. **Token Refresh**
   - Wait for token to approach expiry
   - Make API call using provider service
   - Verify token is automatically refreshed
   - Check logs for refresh activity

### Integration Tests

See `tests/integration/test_oauth_flows.py` for automated tests:

```bash
# Run OAuth integration tests
pytest tests/integration/test_oauth_flows.py -v
```

### Test Scenarios

- ✅ Authorization URL generation
- ✅ State token validation
- ✅ Token exchange on callback
- ✅ Token refresh before expiry
- ✅ Disconnect removes tokens
- ✅ Invalid state token rejection
- ✅ Expired authorization code handling
- ✅ Network error handling

## Troubleshooting

### "Failed to open OAuth popup"

**Cause**: Browser is blocking popups

**Solution**: Allow popups for the application domain in browser settings

### "Invalid state token"

**Cause**: State token expired (5 minutes) or already used

**Solution**: Try connecting again. State tokens are single-use for security.

### "OAuth authorization timed out"

**Cause**: User didn't complete authorization within 5 minutes

**Solution**: Try connecting again and complete authorization promptly

### "Failed to exchange authorization code"

**Possible Causes**:
1. Invalid client credentials
2. Redirect URI mismatch
3. Authorization code already used

**Solutions**:
- Verify client ID and secret in configuration
- Ensure redirect URI matches exactly in provider settings
- Try authorizing again to get fresh code

### Token Refresh Failures

**Cause**: Refresh token expired or revoked

**Solution**: Disconnect and reconnect the provider to get new tokens

### Provider Not Appearing

**Cause**: Missing environment variables

**Solution**: 
1. Check `.env` or `config.toml` for provider credentials
2. Restart backend server after adding credentials

### CORS Errors

**Cause**: Frontend and backend on different origins

**Solution**: Ensure `OAUTH_CALLBACK_BASE_URL` matches backend URL

## Security Considerations

1. **CSRF Protection**: State tokens prevent cross-site request forgery
2. **Token Storage**: Tokens stored as SecretStr and never logged
3. **HTTPS Required**: Use HTTPS in production to encrypt token exchange
4. **Token Rotation**: Regular token refresh reduces exposure window
5. **Single-Use State**: Each authorization uses a unique, single-use state token
6. **Expiry Enforcement**: State tokens expire after 5 minutes

## API Reference

### Backend Endpoints

#### `GET /api/oauth/authorize/{provider}`

Generate authorization URL for provider.

**Response**:
```json
{
  "authorization_url": "https://provider.com/oauth/authorize?client_id=...&state=..."
}
```

#### `GET /api/oauth/callback/{provider}`

Handle OAuth callback and exchange code for tokens.

**Query Parameters**:
- `code`: Authorization code from provider
- `state`: State token for CSRF protection

**Response**: Redirects to frontend with success/error

#### `GET /api/oauth/status/{provider}`

Check if provider is connected.

**Response**:
```json
{
  "connected": true,
  "provider": "netlify",
  "username": "user@example.com"
}
```

#### `POST /api/oauth/disconnect/{provider}`

Disconnect provider and remove tokens.

**Response**:
```json
{
  "message": "Successfully disconnected from netlify"
}
```

### Frontend Hooks

#### `useOAuthConnection`

React hook for managing OAuth connections.

```typescript
const { connect, disconnect, isConnecting, error } = useOAuthConnection({
  provider: "netlify",
  onSuccess: () => console.log("Connected!"),
  onError: (err) => console.error(err),
});
```

## Additional Resources

- [OAuth 2.0 RFC](https://datatracker.ietf.org/doc/html/rfc6749)
- [Netlify OAuth Documentation](https://docs.netlify.com/api/get-started/#authentication)
- [Figma OAuth Documentation](https://www.figma.com/developers/api#oauth2)
- [Stripe Connect Documentation](https://stripe.com/docs/connect/oauth-reference)
- [Supabase Management API](https://supabase.com/docs/reference/api)

---

**Last Updated**: 2024
**Version**: 1.0
