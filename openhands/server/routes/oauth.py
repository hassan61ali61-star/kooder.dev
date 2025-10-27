"""OAuth routes for third-party provider integrations.

This module provides endpoints for OAuth authorization and callbacks
for providers like Netlify, Figma, Sentry, Notion, Linear, Stripe, Supabase, and Vercel.
"""

import os
import time
import json
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import RedirectResponse, JSONResponse
from pydantic import BaseModel, SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.config.oauth_providers import OAuthProviders, OAuthProviderConfig
from openhands.integrations.oauth.oauth_handler import OAuthHandler
from openhands.integrations.oauth.state_manager import get_state_manager
from openhands.integrations.oauth.dcr import discover_oauth_metadata, register_oauth_client
from openhands.server.settings import Settings
from openhands.server.shared import get_supabase
from openhands.storage.settings.supabase_settings_store import SupabaseSettingsStore

app = APIRouter(prefix='/api/oauth')


class OAuthInitiateResponse(BaseModel):
    """Response for OAuth initiation."""
    authorization_url: str
    state: str


class OAuthConnectionStatus(BaseModel):
    """OAuth connection status for a provider."""
    provider: str
    connected: bool
    enabled: bool = True  # Whether MCP tools are enabled for this provider
    user_info: dict | None = None
    connected_at: int | None = None


async def _get_oauth_config(provider: str) -> OAuthProviderConfig:
    """Get OAuth configuration for a provider.
    
    For providers supporting Dynamic Client Registration (DCR) like Notion and Linear MCP,
    this will automatically register the client if needed.
    
    Args:
        provider: Provider name (netlify, figma, sentry, notion, linear, stripe, supabase, vercel)
        
    Returns:
        OAuthProviderConfig
        
    Raises:
        HTTPException: If provider is not configured
    """
    callback_base_url = os.getenv("OAUTH_CALLBACK_BASE_URL", "http://localhost:3000")
    
    # Providers that use Dynamic Client Registration (DCR)
    dcr_providers = {
        "notion": "https://mcp.notion.com",
        "linear": "https://mcp.linear.app",
        "supabase": "https://api.supabase.com",
        "sentry": "https://mcp.sentry.dev",
    }
    
    if provider in dcr_providers:
        # Use Dynamic Client Registration
        logger.info(f"🔐 [DCR] Using Dynamic Client Registration for {provider}")
        logger.info(f"🔐 [DCR] DCR base URL for {provider}: {dcr_providers[provider]}")
        
        # Check if we already have registered client
        dcr_client = await _get_dcr_client(provider)
        logger.info(f"🔐 [DCR] Existing client for {provider}: {'FOUND' if dcr_client else 'NOT FOUND'}")
        
        if not dcr_client:
            # Need to register
            logger.info(f"🔐 [DCR] No existing client found, registering new client for {provider}")
            
            try:
                # Discover OAuth endpoints
                logger.info(f"🔐 [DCR] Discovering OAuth metadata from {dcr_providers[provider]}")
                metadata = await discover_oauth_metadata(dcr_providers[provider])
                registration_endpoint = metadata.get("registration_endpoint")
                logger.info(f"🔐 [DCR] Registration endpoint for {provider}: {registration_endpoint}")
                
                if not registration_endpoint:
                    logger.error(f"🔐 [DCR] No registration endpoint found for {provider}")
                    raise HTTPException(
                        status_code=500,
                        detail=f"{provider} doesn't support dynamic client registration"
                    )
                
                # Register client
                redirect_uri = f"{callback_base_url}/api/oauth/callback/{provider}"
                logger.info(f"🔐 [DCR] Registering client for {provider} with redirect_uri: {redirect_uri}")
                registration_result = await register_oauth_client(
                    registration_endpoint=registration_endpoint,
                    client_name="Kooder.dev",
                    redirect_uris=[redirect_uri],
                )
                logger.info(f"🔐 [DCR] Registration successful for {provider}, client_id: {registration_result.get('client_id', 'N/A')[:20]}...")
                
                # Store credentials
                logger.info(f"🔐 [DCR] Storing client credentials for {provider}")
                await _store_dcr_client(provider, registration_result, metadata)
                logger.info(f"🔐 [DCR] Client credentials stored successfully for {provider}")
                
                dcr_client = {
                    "client_id": registration_result["client_id"],
                    "client_secret": registration_result["client_secret"],
                }
                
            except Exception as e:
                logger.error(f"🔐 [DCR] Registration failed for {provider}: {e}")
                raise HTTPException(
                    status_code=500,
                    detail=f"Failed to register OAuth client with {provider}: {str(e)}"
                )
        
        client_id = dcr_client["client_id"]
        client_secret = dcr_client["client_secret"]
        logger.info(f"🔐 [DCR] Using client_id for {provider}: {client_id[:20] if client_id else 'N/A'}...")
        logger.info(f"🔐 [DCR] Client secret exists for {provider}: {bool(client_secret)}")
        
    else:
        # Traditional OAuth: Get credentials from environment
        provider_upper = provider.upper()
        client_id = os.getenv(f"{provider_upper}_CLIENT_ID")
        client_secret = os.getenv(f"{provider_upper}_CLIENT_SECRET")
        
        if not client_id or not client_secret:
            logger.warning(f"OAuth credentials not configured for {provider}")
            raise HTTPException(
                status_code=503,
                detail=f"OAuth not configured for {provider}. Set {provider_upper}_CLIENT_ID and {provider_upper}_CLIENT_SECRET environment variables."
            )
    
    try:
        return OAuthProviders.get_provider_config(
            provider_name=provider,
            client_id=client_id,
            client_secret=client_secret,
            callback_base_url=callback_base_url,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


async def _get_settings_store(user_id: str) -> SupabaseSettingsStore:
    """Get settings store instance.
    
    Args:
        user_id: The user ID to associate with the settings store
    
    Returns:
        SupabaseSettingsStore instance for the specified user
    """
    supabase = await get_supabase()
    if not supabase:
        raise HTTPException(status_code=503, detail="Settings storage unavailable")
    return SupabaseSettingsStore(supabase, user_id)


async def _get_dcr_client(provider: str) -> Dict[str, Any] | None:
    """Get stored Dynamic Client Registration credentials.
    
    Uses a system settings entry to store DCR credentials per provider.
    The settings table has (user_id, settings JSONB) structure.
    
    Args:
        provider: OAuth provider name
        
    Returns:
        Dictionary with client_id and client_secret, or None if not found
    """
    supabase = await get_supabase()
    if not supabase:
        return None
    
    # Use a reserved UUID for DCR storage (shared across all users)
    # Using all zeros UUID as a reserved system identifier
    system_user_id = "00000000-0000-0000-0000-000000000000"
    
    try:
        # Try to get existing system settings
        logger.info(f"🔐 [DCR_LOOKUP] Querying database for {provider} client credentials (system_user_id={system_user_id})")
        result = await supabase.table("settings").select("settings").eq("user_id", system_user_id).execute()
        logger.info(f"🔐 [DCR_LOOKUP] Query result for {provider}: found {len(result.data) if result.data else 0} rows")
        
        if result.data and len(result.data) > 0:
            settings_json = result.data[0].get("settings", {})
            logger.info(f"🔐 [DCR_LOOKUP] Settings JSON keys for {provider}: {list(settings_json.keys())}")
            
            # DCR credentials are stored under oauth_dcr key
            oauth_dcr = settings_json.get("oauth_dcr", {})
            logger.info(f"🔐 [DCR_LOOKUP] oauth_dcr keys for {provider}: {list(oauth_dcr.keys())}")
            
            dcr_client = oauth_dcr.get(provider)
            
            if dcr_client:
                client_id_preview = dcr_client.get("client_id", "N/A")[:20] if dcr_client.get("client_id") else "N/A"
                logger.info(f"🔐 [DCR_LOOKUP] ✅ Retrieved stored client for {provider}, client_id: {client_id_preview}...")
                logger.info(f"🔐 [DCR_LOOKUP] Client data keys: {list(dcr_client.keys())}")
                return dcr_client
        
        logger.warning(f"🔐 [DCR_LOOKUP] ❌ No stored client found for {provider}")
        return None
    except Exception as e:
        logger.error(f"🔐 [DCR_LOOKUP] ❌ Failed to retrieve DCR client for {provider}: {e}", exc_info=True)
        return None


async def _store_dcr_client(provider: str, client_data: Dict[str, Any], metadata: Dict[str, Any]) -> None:
    """Store Dynamic Client Registration credentials.
    
    Args:
        provider: OAuth provider name
        client_data: Registration response containing client_id and client_secret
        metadata: OAuth metadata containing token_endpoint and other configuration
    """
    supabase = await get_supabase()
    if not supabase:
        raise HTTPException(status_code=503, detail="Settings storage unavailable")
    
    # Use a reserved UUID for DCR storage (shared across all users)
    # Using all zeros UUID as a reserved system identifier
    system_user_id = "00000000-0000-0000-0000-000000000000"
    
    # Store only essential data
    dcr_entry = {
        "client_id": client_data["client_id"],
        "client_secret": client_data["client_secret"],
        "token_url": metadata.get("token_endpoint"),  # NEW: Store from metadata
        "auth_method": client_data.get("token_endpoint_auth_method", "client_secret_basic"),  # NEW
        "registered_at": int(time.time()),
    }
    
    client_id_preview = client_data.get("client_id", "N/A")[:20] if client_data.get("client_id") else "N/A"
    logger.info(f"🔐 [DCR_STORE] Preparing to store credentials for {provider}, client_id: {client_id_preview}...")
    
    try:
        # Get existing settings or create new
        logger.info(f"🔐 [DCR_STORE] Checking for existing DCR settings (system_user_id={system_user_id})")
        result = await supabase.table("settings").select("settings").eq("user_id", system_user_id).execute()
        logger.info(f"🔐 [DCR_STORE] Found {len(result.data) if result.data else 0} existing rows")
        
        if result.data and len(result.data) > 0:
            # Update existing
            settings_json = result.data[0].get("settings", {})
            logger.info(f"🔐 [DCR_STORE] Updating existing settings, current keys: {list(settings_json.keys())}")
            if "oauth_dcr" not in settings_json:
                settings_json["oauth_dcr"] = {}
                logger.info(f"🔐 [DCR_STORE] Created new oauth_dcr section")
            settings_json["oauth_dcr"][provider] = dcr_entry
            logger.info(f"🔐 [DCR_STORE] Updated oauth_dcr with {provider}, total providers: {list(settings_json['oauth_dcr'].keys())}")
        else:
            # Create new
            logger.info(f"🔐 [DCR_STORE] Creating new settings entry for {provider}")
            settings_json = {
                "oauth_dcr": {
                    provider: dcr_entry
                }
            }
        
        # Upsert the settings (on_conflict ensures UPDATE instead of INSERT if row exists)
        logger.info(f"🔐 [DCR_STORE] Upserting settings to database for {provider}")
        upsert_result = await supabase.table("settings").upsert({
            "user_id": system_user_id,
            "settings": settings_json,
        }, on_conflict="user_id").execute()
        logger.info(f"🔐 [DCR_STORE] ✅ Upsert successful for {provider}, affected rows: {len(upsert_result.data) if upsert_result.data else 0}")
        
        logger.info(f"🔐 [DCR_STORE] ✅ Stored client credentials for {provider}")
    except Exception as e:
        logger.error(f"🔐 [DCR_STORE] ❌ Failed to store DCR client for {provider}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to store OAuth client: {e}")


@app.get('/authorize/{provider}')
async def oauth_authorize(
    provider: str,
    user_id: str = Depends(require_user),
) -> OAuthInitiateResponse:
    """Initiate OAuth authorization flow for a provider.
    
    Args:
        provider: Provider name (netlify, figma, notion, linear, stripe, supabase, vercel)
        user_id: Authenticated user ID
        
    Returns:
        Authorization URL for user to visit
    """
    logger.info(f"🔐 [OAUTH_FLOW] Initiating OAuth for provider={provider}, user_id={user_id}")
    
    # Validate provider
    supported_providers = [
        OAuthProviders.NETLIFY,
        OAuthProviders.FIGMA,
        OAuthProviders.SENTRY,
        OAuthProviders.NOTION,
        OAuthProviders.LINEAR,
        OAuthProviders.STRIPE,
        OAuthProviders.SUPABASE,
        OAuthProviders.VERCEL,
    ]
    
    if provider not in supported_providers:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported provider: {provider}. Supported: {supported_providers}"
        )
    
    # Get OAuth configuration
    config = await _get_oauth_config(provider)
    
    # Generate authorization URL with PKCE (only for providers that support it)
    oauth_handler = OAuthHandler(config)
    
    # Providers that support PKCE
    pkce_providers = ['figma', 'notion', 'linear', 'supabase']
    use_pkce = provider in pkce_providers
    
    # Generate authorization URL (with or without PKCE)
    auth_url, code_verifier = oauth_handler.get_authorization_url(state="", use_pkce=use_pkce)
    
    # Create state token for CSRF protection (store code_verifier if using PKCE)
    state_manager = get_state_manager()
    state = state_manager.create_state(user_id, provider, code_verifier if use_pkce else None)
    
    # Replace state parameter in auth URL (keep same code_challenge from first generation)
    # This avoids regenerating code_verifier which would mismatch
    import urllib.parse
    parsed_url = urllib.parse.urlparse(auth_url)
    query_params = urllib.parse.parse_qs(parsed_url.query)
    query_params['state'] = [state]
    new_query = urllib.parse.urlencode(query_params, doseq=True)
    auth_url = urllib.parse.urlunparse((
        parsed_url.scheme,
        parsed_url.netloc,
        parsed_url.path,
        parsed_url.params,
        new_query,
        parsed_url.fragment
    ))
    
    logger.info(f"🔐 [OAUTH_FLOW] Generated auth URL for {provider}, state={state[:10]}..., redirect_uri={config.redirect_uri}")
    
    return OAuthInitiateResponse(
        authorization_url=auth_url,
        state=state,
    )


@app.get('/callback/{provider}')
async def oauth_callback(
    provider: str,
    code: str = Query(..., description="Authorization code from provider"),
    state: str | None = Query(None, description="State token for CSRF protection"),
    error: str | None = Query(None, description="Error from provider"),
    error_description: str | None = Query(None, description="Error description"),
    request: Request = None,
):
    """Handle OAuth callback from provider.
    
    This endpoint receives the authorization code and exchanges it for
    an access token, then stores the token in user settings.
    
    Args:
        provider: Provider name
        code: Authorization code
        state: State token for validation
        error: Optional error from provider
        error_description: Optional error description
    """
    # Log incoming callback with all parameters
    query_params = dict(request.query_params) if request else {}
    logger.info(f"🔐 [OAUTH_FLOW] Callback received: provider={provider}, has_code={bool(code)}, has_state={bool(state)}, query_params={query_params}")
    
    # Check for authorization errors
    if error:
        logger.warning(f"OAuth error for {provider}: {error} - {error_description}")
        # Redirect to frontend with error
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            url=f"{frontend_url}/settings/mcp?oauth_error={error}&provider={provider}"
        )
    
    # Validate state token (if provided)
    # When users click "Connect Account" from Vercel Marketplace, no state is sent
    user_id = None
    code_verifier = None
    
    if state:
        logger.info(f"🔐 [OAUTH_FLOW] Validating state: {state[:10]}...")
        state_manager = get_state_manager()
        validation_result = state_manager.validate_state(state, provider)
        
        if not validation_result:
            logger.error(f"🔐 [OAUTH_FLOW] ❌ Invalid or expired state token for {provider}")
            frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
            return RedirectResponse(
                url=f"{frontend_url}/settings/mcp?oauth_error=invalid_state&provider={provider}"
            )
        
        user_id, validated_provider, code_verifier = validation_result
        logger.info(f"🔐 [OAUTH_FLOW] ✅ State validated: user_id={user_id}, provider={validated_provider}")
    else:
        # No state - marketplace installation flow
        logger.warning(f"🔐 [OAUTH_FLOW] ⚠️ OAuth callback without state for {provider} - marketplace installation (not supported)")
        # For now, return error since we need user_id to store tokens
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            url=f"{frontend_url}/settings/mcp?oauth_error=no_state&provider={provider}&message=Please+connect+from+Kooder+settings+page"
        )
    
    # Get OAuth configuration
    try:
        logger.info(f"🔐 [OAUTH_FLOW] Getting OAuth config for {provider}")
        config = await _get_oauth_config(provider)
        logger.info(f"🔐 [OAUTH_FLOW] ✅ OAuth config loaded for {provider}: client_id={config.client_id[:20] if config.client_id else 'N/A'}..., token_url={config.token_url}")
    except HTTPException as e:
        logger.error(f"🔐 [OAUTH_FLOW] ❌ Failed to get OAuth config for {provider}: {e}")
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            url=f"{frontend_url}/settings/mcp?oauth_error=not_configured&provider={provider}"
        )
    
    # Exchange code for token
    oauth_handler = OAuthHandler(config)
    
    try:
        logger.info(f"🔐 [OAUTH_FLOW] Exchanging authorization code for access token: provider={provider}")
        logger.info(f"🔐 [OAUTH_FLOW] Authorization code (first 30 chars): {code[:30] if code else 'N/A'}...")
        logger.info(f"🔐 [OAUTH_FLOW] Code verifier exists: {bool(code_verifier)}")
        token_data = await oauth_handler.exchange_code_for_token(code, code_verifier)
        logger.info(f"🔐 [OAUTH_FLOW] ✅ Token received: has_access_token={bool(token_data.get('access_token'))}, has_refresh_token={bool(token_data.get('refresh_token'))}")
        
        # DEBUG: Log token_data details
        access_token_raw = token_data.get('access_token')
        logger.info(f"🔐 [TOKEN_EXCHANGE_DEBUG] access_token type from exchange: {type(access_token_raw)}")
        logger.info(f"🔐 [TOKEN_EXCHANGE_DEBUG] access_token length from exchange: {len(access_token_raw) if access_token_raw else 0}")
        
        # Get user info if available
        access_token = token_data.get("access_token")
        user_info = await oauth_handler.get_user_info(access_token) if access_token else None
        if user_info:
            logger.info(f"🔐 [OAUTH_FLOW] User info retrieved: {list(user_info.keys())}")
        
        # Store tokens in user settings
        settings_store = await _get_settings_store(user_id)
        settings = await settings_store.load() or Settings(user_id=user_id)
        
        # Store access token in deployment_tokens
        if not settings.deployment_tokens:
            settings.deployment_tokens = {}
        
        # DEBUG: Log token details BEFORE storing
        logger.info(f"🔐 [TOKEN_SAVE_DEBUG] Provider: {provider}")
        logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token type: {type(access_token)}")
        logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token length: {len(access_token) if access_token else 0}")
        logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token value (first 15): {access_token[:15] if access_token else 'None'}")
        logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token value (last 10): {access_token[-10:] if access_token else 'None'}")
        
        settings.deployment_tokens[provider] = SecretStr(access_token)
        
        # Store refresh token if provided
        refresh_token = token_data.get("refresh_token")
        if refresh_token:
            if not settings.deployment_refresh_tokens:
                settings.deployment_refresh_tokens = {}
            settings.deployment_refresh_tokens[provider] = SecretStr(refresh_token)
        
        # Store token expiry
        expires_in = token_data.get("expires_in")
        if expires_in:
            if not settings.token_expiry:
                settings.token_expiry = {}
            settings.token_expiry[provider] = int(time.time()) + expires_in
        
        # Store provider-specific data (e.g., Stripe user_id)
        if provider == OAuthProviders.STRIPE:
            stripe_user_id = token_data.get("stripe_user_id")
            stripe_publishable_key = token_data.get("stripe_publishable_key")
            if stripe_user_id or stripe_publishable_key:
                if not settings.provider_metadata:
                    settings.provider_metadata = {}
                settings.provider_metadata[provider] = {
                    "stripe_user_id": stripe_user_id,
                    "stripe_publishable_key": stripe_publishable_key,
                    "livemode": token_data.get("livemode", False),
                }
        
        # Enable MCP tools by default when connecting
        if not settings.mcp_enabled_status:
            settings.mcp_enabled_status = {}
        settings.mcp_enabled_status[provider] = True
        
        # Clear OAuth reconnection flag (user has successfully reconnected)
        if settings.oauth_reconnection_required and provider in settings.oauth_reconnection_required:
            settings.oauth_reconnection_required[provider] = False
            logger.info(f"✅ Cleared OAuth reconnection flag for {provider}")
        
        # Save settings
        logger.info(f"🔐 [OAUTH_FLOW] Storing tokens for user_id={user_id}")
        await settings_store.store(settings)
        logger.info(f"🔐 [OAUTH_FLOW] ✅ Successfully connected {provider} for user {user_id}")
        
        # Redirect back to MCP settings page (full page redirect, like Claude)
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            url=f"{frontend_url}/settings/mcp?oauth_success=true&provider={provider}"
        )
        
    except Exception as e:
        logger.error(f"🔐 [OAUTH_FLOW] ❌ Failed to complete OAuth flow for {provider}: {e}", exc_info=True)
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(
            url=f"{frontend_url}/settings/mcp?oauth_error=token_exchange_failed&provider={provider}"
        )


@app.get('/status/{provider}')
async def oauth_connection_status(
    provider: str,
    user_id: str = Depends(require_user),
) -> OAuthConnectionStatus:
    """Check OAuth connection status for a provider.
    
    Args:
        provider: Provider name
        user_id: Authenticated user ID
        
    Returns:
        Connection status with user info if connected
    """
    try:
        settings_store = await _get_settings_store(user_id)
        settings = await settings_store.load()
        
        if not settings or not settings.deployment_tokens:
            return OAuthConnectionStatus(
                provider=provider,
                connected=False,
            )
        
        # Check if token exists
        token_secret = settings.deployment_tokens.get(provider)
        connected = bool(token_secret)
        
        # Get expiry if available
        connected_at = None
        if settings.token_expiry and provider in settings.token_expiry:
            # Return when token was obtained (approximate)
            expires_at = settings.token_expiry[provider]
            # Assume 3600 seconds expiry if we don't know
            connected_at = expires_at - 3600
        
        # Try to get user info (only for OAuth providers)
        user_info = None
        NON_OAUTH_PROVIDERS = ['context7']
        if connected and token_secret and provider not in NON_OAUTH_PROVIDERS:
            try:
                # Extract actual token value from SecretStr
                access_token = token_secret.get_secret_value()
                config = await _get_oauth_config(provider)
                oauth_handler = OAuthHandler(config)
                user_info = await oauth_handler.get_user_info(access_token)
            except Exception as e:
                logger.debug(f"Could not fetch user info for {provider}: {e}")
        
        # Check if MCP tools are enabled (default to True if not set)
        enabled = settings.mcp_enabled_status.get(provider, True) if settings.mcp_enabled_status else True
        
        return OAuthConnectionStatus(
            provider=provider,
            connected=connected,
            enabled=enabled,
            user_info=user_info,
            connected_at=connected_at,
        )
        
    except Exception as e:
        logger.error(f"Error checking OAuth status for {provider}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to check connection status")


@app.post('/disconnect/{provider}')
async def oauth_disconnect(
    provider: str,
    user_id: str = Depends(require_user),
) -> JSONResponse:
    """Disconnect OAuth provider by removing stored tokens.
    
    For non-OAuth providers like Context7, this disables the integration.
    
    Args:
        provider: Provider name
        user_id: Authenticated user ID
        
    Returns:
        Success response
    """
    try:
        settings_store = await _get_settings_store(user_id)
        settings = await settings_store.load()
        
        if not settings:
            return JSONResponse(content={"ok": True, "message": "No settings found"})
        
        # Remove tokens
        if settings.deployment_tokens and provider in settings.deployment_tokens:
            del settings.deployment_tokens[provider]
        
        if settings.deployment_refresh_tokens and provider in settings.deployment_refresh_tokens:
            del settings.deployment_refresh_tokens[provider]
        
        if settings.token_expiry and provider in settings.token_expiry:
            del settings.token_expiry[provider]
        
        if settings.provider_metadata and provider in settings.provider_metadata:
            del settings.provider_metadata[provider]
        
        # Save updated settings
        await settings_store.store(settings)
        
        logger.info(f"Disconnected {provider} for user {user_id}")
        
        return JSONResponse(content={"ok": True, "message": f"Disconnected {provider}"})
        
    except Exception as e:
        logger.error(f"Error disconnecting {provider}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to disconnect provider")


@app.post('/toggle-enabled/{provider}')
async def toggle_mcp_enabled(
    provider: str,
    enabled: bool = Query(..., description="Enable or disable MCP tools for this provider"),
    user_id: str = Depends(require_user),
) -> JSONResponse:
    """Toggle whether MCP tools are loaded for a connected provider.
    
    This controls whether a connected integration's tools are available to the agent.
    The integration remains connected, but tools won't be loaded if disabled.
    
    Args:
        provider: Provider name (context7, notion, linear, etc.)
        enabled: True to enable tools, False to disable
        user_id: Authenticated user ID
        
    Returns:
        Success response with updated enabled status
    """
    try:
        settings_store = await _get_settings_store(user_id)
        settings = await settings_store.load()
        
        if not settings:
            settings = Settings()
        
        # Ensure mcp_enabled_status dict exists
        if not settings.mcp_enabled_status:
            settings.mcp_enabled_status = {}
        
        # Update enabled status
        settings.mcp_enabled_status[provider] = enabled
        
        # Save updated settings
        await settings_store.store(settings)
        
        logger.info(f"🔧 [MCP_TOGGLE] {provider} {'enabled' if enabled else 'disabled'} for user {user_id}")
        
        return JSONResponse(content={
            "ok": True,
            "provider": provider,
            "enabled": enabled,
            "message": f"{provider} tools {'enabled' if enabled else 'disabled'}"
        })
        
    except Exception as e:
        logger.error(f"Error toggling MCP enabled status for {provider}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to toggle MCP enabled status")


@app.post('/enable/{provider}')
async def enable_provider(
    provider: str,
    user_id: str = Depends(require_user),
) -> JSONResponse:
    """Enable a non-OAuth provider (like Context7).
    
    This sets a flag in deployment_tokens to indicate the provider is enabled.
    Used for integrations that don't require OAuth authentication.
    
    Args:
        provider: Provider name (e.g., 'context7')
        user_id: Authenticated user ID
        
    Returns:
        Success response
    """
    try:
        # Only allow specific non-OAuth providers
        NON_OAUTH_PROVIDERS = ['context7']
        if provider not in NON_OAUTH_PROVIDERS:
            raise HTTPException(
                status_code=400, 
                detail=f"Provider '{provider}' requires OAuth authentication. Use /api/oauth/authorize/{provider} instead."
            )
        
        settings_store = await _get_settings_store(user_id)
        settings = await settings_store.load()
        
        if not settings:
            settings = Settings()
        
        # Initialize deployment_tokens if needed
        if not settings.deployment_tokens:
            settings.deployment_tokens = {}
        
        # Initialize mcp_enabled_status if needed
        if not settings.mcp_enabled_status:
            settings.mcp_enabled_status = {}
        
        # Set enabled flag as SecretStr (required by settings store)
        settings.deployment_tokens[provider] = SecretStr('enabled')
        
        # Enable MCP tools by default when connecting
        settings.mcp_enabled_status[provider] = True
        
        # Save updated settings
        await settings_store.store(settings)
        
        logger.info(f"✅ Enabled {provider} for user {user_id}")
        
        return JSONResponse(content={"ok": True, "message": f"Enabled {provider}"})
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error enabling {provider}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to enable {provider}")
