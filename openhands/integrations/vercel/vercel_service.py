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
        self.token = token
        self.base_url = f"https://{base_domain}/v2"
        
    async def deploy_project(
        self,
        repo_name: str,  # e.g., "username/repo"
        project_name: str,
        framework: Optional[str] = None,
        env_vars: Optional[Dict[str, str]] = None
    ) -> str:
        """Deploy a GitHub repository to Vercel"""
        
        try:
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }
            
            # Prepare deployment payload
            payload = {
                "name": project_name,
                "gitRepository": {
                    "repo": repo_name,
                    "type": "github"
                }
            }
            
            # Add framework if specified
            if framework:
                payload["framework"] = framework
                
            # Add environment variables if specified
            if env_vars:
                payload["env"] = [
                    {"key": key, "value": value, "type": "encrypted"}
                    for key, value in env_vars.items()
                ]
            
            async with httpx.AsyncClient() as client:
                # Create deployment
                response = await client.post(
                    f"{self.base_url}/deployments",
                    json=payload,
                    headers=headers,
                    timeout=60.0
                )
                
                if response.status_code == 200:
                    data = response.json()
                    deployment_url = data.get("url", "")
                    deployment_id = data.get("id", "")
                    
                    logger.info(f"Vercel deployment created: {deployment_id}")
                    
                    return f"✅ Successfully deployed to Vercel!\n\n🌐 **Deployment URL**: https://{deployment_url}\n📋 **Deployment ID**: {deployment_id}\n\n**Note**: Your deployment may take 1-2 minutes to build and become available."
                
                elif response.status_code == 409:
                    return f"⚠️ Project '{project_name}' already exists on Vercel. Please use a different project name or check your existing deployments."
                
                else:
                    error_detail = response.text
                    logger.error(f"Vercel deployment failed: {response.status_code} - {error_detail}")
                    return f"❌ Deployment failed: {error_detail}"
                    
        except httpx.TimeoutException:
            logger.error("Vercel deployment timed out")
            return "❌ Deployment timed out. Please try again."
            
        except Exception as e:
            logger.error(f"Vercel deployment error: {str(e)}")
            return f"❌ Deployment error: {str(e)}"