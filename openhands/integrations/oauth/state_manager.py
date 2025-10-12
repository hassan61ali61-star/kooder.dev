"""OAuth state token manager for CSRF protection.

This module manages OAuth state tokens to prevent CSRF attacks during
the OAuth authorization flow.
"""

import secrets
import time
from typing import Dict, Optional, Tuple
from dataclasses import dataclass


@dataclass
class StateToken:
    """OAuth state token with metadata."""
    
    token: str
    user_id: str
    provider: str
    created_at: float
    expires_at: float
    code_verifier: Optional[str] = None  # For PKCE (Figma MCP)


class OAuthStateManager:
    """Manages OAuth state tokens with expiry for CSRF protection.
    
    **IMPORTANT - PRODUCTION LIMITATION**: 
    This implementation uses in-memory storage which does NOT work with multiple
    server instances. Each server has its own memory space, so state tokens created
    by one server cannot be validated by another server.
    
    **Required for Production**: 
    Replace in-memory storage with Redis or similar distributed cache to support
    load-balanced, multi-server deployments. State tokens must be shared across
    all server instances.
    
    **Single-Server Deployments**: 
    This implementation works correctly for single-server deployments (e.g., 
    development, small production deployments without load balancing).
    
    TODO: Implement Redis-backed state storage for production multi-server setups.
    """
    
    # State tokens expire after 5 minutes
    STATE_EXPIRY_SECONDS = 300
    
    def __init__(self):
        """Initialize the state manager with an in-memory store."""
        self._states: Dict[str, StateToken] = {}
    
    def create_state(self, user_id: str, provider: str, code_verifier: Optional[str] = None) -> str:
        """Create a new state token for OAuth flow.
        
        Args:
            user_id: ID of the user initiating OAuth
            provider: Name of the OAuth provider
            code_verifier: Optional PKCE code verifier for Figma MCP
            
        Returns:
            Cryptographically random state token
        """
        # Generate a secure random token
        state_token = secrets.token_urlsafe(32)
        
        # Store with metadata
        now = time.time()
        self._states[state_token] = StateToken(
            token=state_token,
            user_id=user_id,
            provider=provider,
            created_at=now,
            expires_at=now + self.STATE_EXPIRY_SECONDS,
            code_verifier=code_verifier,
        )
        
        # Clean up expired tokens
        self._cleanup_expired()
        
        return state_token
    
    def validate_state(
        self, 
        state_token: str, 
        expected_provider: str
    ) -> Optional[Tuple[str, str, Optional[str]]]:
        """Validate a state token and return associated metadata.
        
        Args:
            state_token: State token to validate
            expected_provider: Expected provider name
            
        Returns:
            Tuple of (user_id, provider, code_verifier) if valid, None otherwise
        """
        # Check if token exists
        if state_token not in self._states:
            return None
        
        state = self._states[state_token]
        
        # Check expiry
        if time.time() > state.expires_at:
            # Remove expired token
            del self._states[state_token]
            return None
        
        # Check provider matches
        if state.provider != expected_provider:
            return None
        
        # Remove token (single use)
        del self._states[state_token]
        
        return (state.user_id, state.provider, state.code_verifier)
    
    def _cleanup_expired(self):
        """Remove expired state tokens from memory."""
        now = time.time()
        expired = [
            token 
            for token, state in self._states.items() 
            if now > state.expires_at
        ]
        for token in expired:
            del self._states[token]


# Global state manager instance
# In production, consider using Redis-backed implementation
_state_manager = OAuthStateManager()


def get_state_manager() -> OAuthStateManager:
    """Get the global state manager instance."""
    return _state_manager
