import httpx
from typing import Dict, Any, Optional
from openhands.core.logger import openhands_logger as logger


class VercelServiceImpl:
    """Simple Vercel deployment service implementation"""
    
    def __init__(
        self, 
        user_id: str,
        external_auth_id: str,
        external_auth_token: str,
        token: str,
        base_domain: str = "api.vercel.com"
    ):
        self.user_id = user_id
        self.external_auth_id = external_auth_id
        self.external_auth_token = external_auth_token
        # TESTING: Use explicit token for now
        self.token = "8jziM5Bd6G4Frc61EdtZD9ce"  # Test token - remove in production
        self.base_url = f"https://{base_domain}/v2"
        
    async def deploy_project(
        self,
        repo_name: str,  # e.g., "username/repo"
        project_name: str,
        framework: Optional[str] = None,
        env_vars: Optional[Dict[str, str]] = None
    ) -> str:
        """Deploy a GitHub repository to Vercel using correct two-step API flow"""
        
        try:
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }
            
            # Step 1: Create or get project using v9/projects endpoint
            project_payload = {
                "name": project_name,
                "framework": framework or "nextjs",
                "gitRepository": {
                    "type": "github",
                    "repo": repo_name  # e.g., "username/repo"
                }
            }
            
            # Add environment variables if specified
            if env_vars:
                project_payload["environmentVariables"] = [
                    {"key": key, "value": value, "target": ["production"], "type": "encrypted"}
                    for key, value in env_vars.items()
                ]
            
            async with httpx.AsyncClient() as client:
                logger.info(f"Creating/getting Vercel project: {project_name}")
                
                # Create project first
                project_response = await client.post(
                    "https://api.vercel.com/v9/projects",
                    json=project_payload,
                    headers=headers,
                    timeout=60.0
                )
                
                if project_response.status_code not in [200, 201, 409]:
                    error_detail = project_response.text
                    logger.error(f"Vercel project creation failed: {project_response.status_code} - {error_detail}")
                    return f"❌ Failed to create project: {error_detail}"
                
                project_data = project_response.json()
                
                # Handle case where project already exists (409)
                if project_response.status_code == 409:
                    logger.info(f"Project '{project_name}' already exists, proceeding with deployment")
                    # For existing projects, we need to get the project details
                    get_project_response = await client.get(
                        f"https://api.vercel.com/v9/projects/{project_name}",
                        headers=headers,
                        timeout=30.0
                    )
                    if get_project_response.status_code == 200:
                        project_data = get_project_response.json()
                    else:
                        return f"❌ Could not retrieve existing project details: {get_project_response.text}"
                
                # Extract repoId from project data
                repo_id = project_data.get("link", {}).get("repoId")
                if not repo_id:
                    logger.error("No repoId found in project data")
                    return f"❌ Failed to get repository ID from project. Project data: {project_data}"
                
                logger.info(f"Got repoId: {repo_id}, proceeding with deployment")
                
                # Step 2: Deploy the project using v13/deployments endpoint
                deploy_payload = {
                    "gitSource": {
                        "ref": "main",  # Deploy from main branch
                        "repoId": repo_id,
                        "type": "github"
                    },
                    "name": project_name,
                    "projectSettings": {
                        "framework": framework or "nextjs"
                    }
                }
                
                deploy_response = await client.post(
                    "https://api.vercel.com/v13/deployments",
                    json=deploy_payload,
                    headers=headers,
                    timeout=60.0
                )
                
                if deploy_response.status_code in [200, 201]:
                    deploy_data = deploy_response.json()
                    deployment_url = deploy_data.get("url", "")
                    deployment_id = deploy_data.get("id", "")
                    
                    logger.info(f"Vercel deployment created: {deployment_id}")
                    
                    return f"✅ Successfully deployed to Vercel!\n\n🌐 **Deployment URL**: https://{deployment_url}\n📋 **Deployment ID**: {deployment_id}\n🚀 **Project**: {project_name}\n\n**Note**: Your deployment may take 1-2 minutes to build and become available."
                
                else:
                    error_detail = deploy_response.text
                    logger.error(f"Vercel deployment failed: {deploy_response.status_code} - {error_detail}")
                    return f"❌ Deployment failed: {error_detail}"
                    
        except httpx.TimeoutException:
            logger.error("Vercel deployment timed out")
            return "❌ Deployment timed out. Please try again."
            
        except Exception as e:
            logger.error(f"Vercel deployment error: {str(e)}")
            return f"❌ Deployment error: {str(e)}"