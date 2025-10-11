"""Figma API service with OAuth token authentication.

This service allows accessing Figma files and design data using OAuth-acquired access tokens.
"""

import httpx
from typing import Dict, Any, Optional, List
from openhands.core.logger import openhands_logger as logger


class FigmaServiceImpl:
    """Figma API service implementation with OAuth support."""
    
    BASE_URL = "https://api.figma.com/v1"
    
    def __init__(
        self,
        user_id: str,
        access_token: str,
    ):
        """Initialize Figma service with OAuth access token.
        
        Args:
            user_id: ID of the user
            access_token: OAuth access token for Figma API
        """
        self.user_id = user_id
        self.access_token = access_token
    
    def _get_headers(self) -> Dict[str, str]:
        """Get headers for Figma API requests."""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
    
    async def get_user_info(self) -> Dict[str, Any]:
        """Get current user information.
        
        Returns:
            User information from Figma
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/me",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_file(
        self,
        file_key: str,
        version: Optional[str] = None,
        geometry: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get a Figma file's document structure.
        
        Args:
            file_key: Figma file key (from URL)
            version: Specific version ID to retrieve
            geometry: Specific geometry type (paths, abs)
            
        Returns:
            File document structure
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params: Dict[str, str] = {}
        if version:
            params["version"] = version
        if geometry:
            params["geometry"] = geometry
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}",
                headers=self._get_headers(),
                params=params or None,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_file_nodes(
        self,
        file_key: str,
        node_ids: List[str],
        version: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get specific nodes from a Figma file.
        
        Args:
            file_key: Figma file key
            node_ids: List of node IDs to retrieve
            version: Specific version ID to retrieve
            
        Returns:
            Node data
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params: Dict[str, str] = {
            "ids": ",".join(node_ids),
        }
        if version:
            params["version"] = version
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/nodes",
                headers=self._get_headers(),
                params=params,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_file_images(
        self,
        file_key: str,
        node_ids: List[str],
        scale: float = 1.0,
        format: str = "png",
    ) -> Dict[str, Any]:
        """Get image exports for specific nodes.
        
        Args:
            file_key: Figma file key
            node_ids: List of node IDs to export as images
            scale: Scale factor (0.01 to 4.0)
            format: Image format (png, jpg, svg, pdf)
            
        Returns:
            Dictionary mapping node IDs to image URLs
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params = {
            "ids": ",".join(node_ids),
            "scale": str(scale),
            "format": format,
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/images/{file_key}",
                headers=self._get_headers(),
                params=params,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_team_projects(
        self,
        team_id: str,
    ) -> Dict[str, Any]:
        """List projects for a team.
        
        Args:
            team_id: Team ID
            
        Returns:
            List of projects in the team
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/teams/{team_id}/projects",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_project_files(
        self,
        project_id: str,
    ) -> Dict[str, Any]:
        """List files in a project.
        
        Args:
            project_id: Project ID
            
        Returns:
            List of files in the project
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_id}/files",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_file_versions(
        self,
        file_key: str,
    ) -> Dict[str, Any]:
        """Get version history for a file.
        
        Args:
            file_key: Figma file key
            
        Returns:
            Version history
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/versions",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_comments(
        self,
        file_key: str,
    ) -> Dict[str, Any]:
        """Get comments on a file.
        
        Args:
            file_key: Figma file key
            
        Returns:
            List of comments
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/comments",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def post_comment(
        self,
        file_key: str,
        message: str,
        client_meta: Optional[Dict[str, Any]] = None,
        comment_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Post a comment on a file.
        
        Args:
            file_key: Figma file key
            message: Comment message
            client_meta: Position information for the comment
            comment_id: Optional parent comment ID for replies
            
        Returns:
            Created comment
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        payload: Dict[str, Any] = {
            "message": message,
        }
        
        if client_meta:
            payload["client_meta"] = client_meta
        
        if comment_id:
            payload["comment_id"] = comment_id
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/files/{file_key}/comments",
                headers=self._get_headers(),
                json=payload,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_component_sets(
        self,
        file_key: str,
    ) -> Dict[str, Any]:
        """Get component sets from a file.
        
        Args:
            file_key: Figma file key
            
        Returns:
            Component sets metadata
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/component_sets",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_components(
        self,
        file_key: str,
    ) -> Dict[str, Any]:
        """Get components from a file.
        
        Args:
            file_key: Figma file key
            
        Returns:
            Components metadata
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/components",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_styles(
        self,
        file_key: str,
    ) -> Dict[str, Any]:
        """Get styles from a file.
        
        Args:
            file_key: Figma file key
            
        Returns:
            Styles metadata
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/files/{file_key}/styles",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
