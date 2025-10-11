"""Supabase Management API service for project management.

This service is for connecting to and managing user's Supabase projects via the Management API.
This is SEPARATE from the Supabase auth system used for user authentication in the application.

Note: As of 2024, Supabase Management API primarily uses personal access tokens
rather than OAuth. This implementation supports both approaches.
"""

import httpx
from typing import Dict, Any, Optional, List
from openhands.core.logger import openhands_logger as logger


class SupabaseIntegrationService:
    """Supabase Management API service implementation.
    
    This service allows managing Supabase projects (databases, APIs, etc.)
    and is separate from the Supabase auth used for user authentication.
    """
    
    BASE_URL = "https://api.supabase.com/v1"
    
    def __init__(
        self,
        user_id: str,
        access_token: str,
    ):
        """Initialize Supabase Management service with access token.
        
        Args:
            user_id: ID of the user
            access_token: Personal access token or OAuth token for Supabase Management API
        """
        self.user_id = user_id
        self.access_token = access_token
    
    def _get_headers(self) -> Dict[str, str]:
        """Get headers for Supabase Management API requests."""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
    
    async def list_projects(self) -> List[Dict[str, Any]]:
        """List all projects for the authenticated user.
        
        Returns:
            List of project objects
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_project(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Get details for a specific project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Project object with details
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_project(
        self,
        name: str,
        organization_id: str,
        db_pass: str,
        region: str = "us-east-1",
        plan: str = "free",
    ) -> Dict[str, Any]:
        """Create a new Supabase project.
        
        Args:
            name: Project name
            organization_id: Organization ID to create project under
            db_pass: Database password
            region: AWS region for project
            plan: Pricing plan (free, pro, team, enterprise)
            
        Returns:
            Created project object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        payload = {
            "name": name,
            "organization_id": organization_id,
            "db_pass": db_pass,
            "region": region,
            "plan": plan,
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/projects",
                headers=self._get_headers(),
                json=payload,
                timeout=60.0,  # Project creation can take time
            )
            response.raise_for_status()
            return response.json()
    
    async def get_project_api_keys(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Get API keys for a project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            API keys (anon, service_role, etc.)
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}/api-keys",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_project_config(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Get project configuration.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Project configuration
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}/config",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_organizations(self) -> List[Dict[str, Any]]:
        """List organizations the user belongs to.
        
        Returns:
            List of organization objects
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/organizations",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_database_details(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Get database connection details for a project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Database connection information
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        # This might be part of project config or a separate endpoint
        # depending on Supabase Management API version
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}/database",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def pause_project(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Pause a project (available for paid plans).
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Updated project status
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/projects/{project_ref}/pause",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def restore_project(
        self,
        project_ref: str,
    ) -> Dict[str, Any]:
        """Restore a paused project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Updated project status
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/projects/{project_ref}/restore",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_project_status(
        self,
        project_ref: str,
    ) -> str:
        """Get simplified project status.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            Status string: "active", "paused", "inactive", etc.
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        project = await self.get_project(project_ref)
        return project.get("status", "unknown")
    
    async def get_functions(
        self,
        project_ref: str,
    ) -> List[Dict[str, Any]]:
        """List edge functions for a project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            List of edge functions
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}/functions",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_storage_buckets(
        self,
        project_ref: str,
    ) -> List[Dict[str, Any]]:
        """List storage buckets for a project.
        
        Args:
            project_ref: Project reference ID
            
        Returns:
            List of storage buckets
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/projects/{project_ref}/storage/buckets",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
