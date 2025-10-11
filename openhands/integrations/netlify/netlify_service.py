"""Netlify deployment service with OAuth token authentication.

This service allows deploying sites to Netlify using OAuth-acquired access tokens.
"""

import httpx
from typing import Dict, Any, Optional, List
from openhands.core.logger import openhands_logger as logger


class NetlifyServiceImpl:
    """Netlify deployment service implementation with OAuth support."""
    
    BASE_URL = "https://api.netlify.com/api/v1"
    
    def __init__(
        self,
        user_id: str,
        access_token: str,
    ):
        """Initialize Netlify service with OAuth access token.
        
        Args:
            user_id: ID of the user
            access_token: OAuth access token for Netlify API
        """
        self.user_id = user_id
        self.access_token = access_token
    
    def _get_headers(self) -> Dict[str, str]:
        """Get headers for Netlify API requests."""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
    
    async def get_user_info(self) -> Dict[str, Any]:
        """Get current user information.
        
        Returns:
            User information from Netlify
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/user",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_sites(
        self,
        page: int = 1,
        per_page: int = 100,
    ) -> List[Dict[str, Any]]:
        """List all sites for the authenticated user.
        
        Args:
            page: Page number (1-indexed)
            per_page: Number of results per page (max 100)
            
        Returns:
            List of site objects
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/sites",
                headers=self._get_headers(),
                params={
                    "page": page,
                    "per_page": min(per_page, 100),
                },
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_site(self, site_id: str) -> Dict[str, Any]:
        """Get details for a specific site.
        
        Args:
            site_id: Site ID or custom domain
            
        Returns:
            Site object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/sites/{site_id}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_site(
        self,
        name: Optional[str] = None,
        custom_domain: Optional[str] = None,
        repo_url: Optional[str] = None,
        build_settings: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """Create a new Netlify site.
        
        Args:
            name: Site name (optional, will be auto-generated if not provided)
            custom_domain: Custom domain for the site
            repo_url: Repository URL for continuous deployment
            build_settings: Build configuration (build command, publish directory, etc.)
            
        Returns:
            Created site object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        payload: Dict[str, Any] = {}
        
        if name:
            payload["name"] = name
        
        if custom_domain:
            payload["custom_domain"] = custom_domain
        
        if repo_url:
            payload["repo"] = {
                "repo": repo_url,
                "provider": "github",  # Assume GitHub by default
            }
        
        if build_settings:
            payload["build_settings"] = build_settings
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/sites",
                headers=self._get_headers(),
                json=payload,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def update_site(
        self,
        site_id: str,
        name: Optional[str] = None,
        custom_domain: Optional[str] = None,
        build_settings: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """Update an existing Netlify site.
        
        Args:
            site_id: Site ID
            name: New site name
            custom_domain: New custom domain
            build_settings: Updated build configuration
            
        Returns:
            Updated site object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        payload: Dict[str, Any] = {}
        
        if name:
            payload["name"] = name
        
        if custom_domain:
            payload["custom_domain"] = custom_domain
        
        if build_settings:
            payload["build_settings"] = build_settings
        
        async with httpx.AsyncClient() as client:
            response = await client.patch(
                f"{self.BASE_URL}/sites/{site_id}",
                headers=self._get_headers(),
                json=payload,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def delete_site(self, site_id: str) -> None:
        """Delete a Netlify site.
        
        Args:
            site_id: Site ID
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.delete(
                f"{self.BASE_URL}/sites/{site_id}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
    
    async def deploy_site(
        self,
        site_id: str,
        deploy_files: Optional[Dict[str, bytes]] = None,
        deploy_title: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Deploy a site with files.
        
        Note: For simple file deployments. For Git-based deployments,
        use create_build() or trigger via webhook.
        
        Args:
            site_id: Site ID
            deploy_files: Dictionary of file paths to file contents
            deploy_title: Optional deployment title
            
        Returns:
            Deploy object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        # For file-based deployments, we need to create a deploy first
        # then upload files. This is a simplified version.
        
        payload: Dict[str, Any] = {}
        if deploy_title:
            payload["title"] = deploy_title
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            # Create deploy
            response = await client.post(
                f"{self.BASE_URL}/sites/{site_id}/deploys",
                headers=self._get_headers(),
                json=payload,
            )
            response.raise_for_status()
            deploy = response.json()
            
            # Note: Actual file upload would require additional API calls
            # This is a placeholder for the deploy creation
            
            return deploy
    
    async def get_deploy(
        self,
        site_id: str,
        deploy_id: str,
    ) -> Dict[str, Any]:
        """Get deployment status.
        
        Args:
            site_id: Site ID
            deploy_id: Deploy ID
            
        Returns:
            Deploy object with status
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/sites/{site_id}/deploys/{deploy_id}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_deploys(
        self,
        site_id: str,
        page: int = 1,
        per_page: int = 20,
    ) -> List[Dict[str, Any]]:
        """List deployments for a site.
        
        Args:
            site_id: Site ID
            page: Page number
            per_page: Results per page
            
        Returns:
            List of deploy objects
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/sites/{site_id}/deploys",
                headers=self._get_headers(),
                params={
                    "page": page,
                    "per_page": per_page,
                },
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_build(
        self,
        site_id: str,
        clear_cache: bool = False,
    ) -> Dict[str, Any]:
        """Trigger a new build for a site (for Git-connected sites).
        
        Args:
            site_id: Site ID
            clear_cache: Whether to clear build cache
            
        Returns:
            Build object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        payload = {
            "clear_cache": clear_cache,
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/sites/{site_id}/builds",
                headers=self._get_headers(),
                json=payload,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_deploy_status(
        self,
        site_id: str,
        deploy_id: str,
    ) -> str:
        """Get simplified deployment status.
        
        Args:
            site_id: Site ID
            deploy_id: Deploy ID
            
        Returns:
            Status string: "ready", "building", "error", etc.
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        deploy = await self.get_deploy(site_id, deploy_id)
        return deploy.get("state", "unknown")
