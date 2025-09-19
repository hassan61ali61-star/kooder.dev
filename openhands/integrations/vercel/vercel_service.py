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
        base_domain: str = "api.vercel.com",
        team_id: str | None = None
    ):
        self.user_id = user_id
        self.external_auth_id = external_auth_id
        self.external_auth_token = external_auth_token
        # TESTING: Use explicit token for now
        self.token = "8jziM5Bd6G4Frc61EdtZD9ce"  # Test token - remove in production
        self.base_url = f"https://{base_domain}"
        self.team_id = team_id
        now i want you to deploy my app on vercel.
    async def deploy_project(
        self,
        repo_name: str,
        project_name: str,
        branch: str | None = None,
        target: str | None = None,  # None=preview | "production" | "staging" | custom environment
        framework: str | None = None,
        env_vars: dict[str, str] | None = None,
        github_token: str | None = None
    ) -> str:
        """Deploy a GitHub repository to Vercel using current API endpoints"""
        
        try:
            # Setup request parameters
            base = self.base_url
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }
            params = {}
            if self.team_id:
                params["teamId"] = self.team_id  # team scope when needed
            
            async with httpx.AsyncClient() as client:
                
                # Step 1: Create/ensure project using v11/projects endpoint 
                logger.info(f"Creating/ensuring Vercel project: {project_name}")
                
                project_payload = {
                    "name": project_name,
                    "gitRepository": {
                        "type": "github", 
                        "repo": repo_name
                    }
                }
                if framework:
                    project_payload["framework"] = framework
                
                project_response = await client.post(
                    f"{base}/v11/projects",
                    json=project_payload,
                    headers=headers,
                    params=params,
                    timeout=60.0
                )
                
                # Store project info for later use
                project_data = None
                if project_response.status_code == 409:
                    logger.info(f"Project '{project_name}' already exists")
                    # Try to get existing project info
                    get_project_response = await client.get(
                        f"{base}/v9/projects/{project_name}",
                        headers=headers,
                        params=params,
                        timeout=30.0
                    )
                    if get_project_response.status_code == 200:
                        project_data = get_project_response.json()
                        logger.info(f"Retrieved existing project data")
                elif project_response.status_code not in [200, 201]:
                    try:
                        project_response.raise_for_status()
                    except httpx.HTTPStatusError as e:
                        error_detail = e.response.text
                        logger.error(f"Project creation failed: {error_detail}")
                        return f"❌ Failed to create project: {error_detail}"
                else:
                    # Project created successfully
                    project_data = project_response.json()
                    logger.info(f"Project created successfully")
                
                # Step 2: Set environment variables if provided using v10/projects/{idOrName}/env
                if env_vars:
                    env_keys = list(env_vars.keys())
                    logger.info(f"Setting {len(env_keys)} environment variables for project: {project_name} (keys: {env_keys})")
                    
                    env_payload = [
                        {
                            "key": key,
                            "value": value, 
                            "target": ["production", "preview", "development"],
                            "type": "encrypted"
                        }
                        for key, value in env_vars.items()
                    ]
                    
                    env_params = params.copy()
                    env_params["upsert"] = "true"
                    
                    env_response = await client.post(
                        f"{base}/v10/projects/{project_name}/env",
                        json=env_payload,
                        headers=headers,
                        params=env_params,
                        timeout=60.0
                    )
                    
                    if env_response.status_code not in [200, 201]:
                        try:
                            env_response.raise_for_status()
                        except httpx.HTTPStatusError as e:
                            logger.warning(f"Environment variables failed: {e.response.text}")
                            # Continue with deployment even if env vars fail
                
                # Step 3: Handle branch selection properly  
                # Priority: user-specified branch > project production branch > GitHub default > "main"
                effective_branch = None
                
                if branch and branch.strip():
                    # User specified a branch - this always wins
                    effective_branch = branch.strip()
                    logger.info(f"Using user-specified branch: {effective_branch}")
                else:
                    # No user branch specified, use fallback hierarchy
                    logger.info("No branch specified by user, using fallback logic")
                    
                    # Try project's production branch first
                    if project_data and "link" in project_data:
                        link = project_data["link"]
                        if "productionBranch" in link:
                            effective_branch = link["productionBranch"]
                            logger.info(f"Using project's production branch: {effective_branch}")
                    
                    # If still no branch and we have GitHub token, auto-detect
                    if not effective_branch and github_token:
                        logger.info(f"Auto-detecting default branch for {repo_name}")
                        
                        github_headers = {
                            "Authorization": f"Bearer {github_token}",
                            "Accept": "application/vnd.github.v3+json"
                        }
                        
                        owner, repo = repo_name.split('/')
                        repo_response = await client.get(
                            f"https://api.github.com/repos/{owner}/{repo}",
                            headers=github_headers,
                            timeout=30.0
                        )
                        
                        if repo_response.status_code == 200:
                            repo_data = repo_response.json()
                            effective_branch = repo_data.get("default_branch", "main")
                            logger.info(f"Detected default branch from GitHub: {effective_branch}")
                        else:
                            logger.warning(f"Could not detect default branch, using 'main' as fallback")
                            effective_branch = "main"
                    
                    # Final fallback
                    if not effective_branch:
                        effective_branch = "main"
                        logger.info(f"Using final fallback branch: {effective_branch}")
                
                logger.info(f"Final effective branch for deployment: {effective_branch}")
                
                # Step 4: Create deployment using v13/deployments endpoint
                logger.info(f"Creating deployment for branch: {effective_branch}, target: {target}")
                
                # Generate deployment name using timestamp
                import time
                deployment_name = f"{project_name}-{int(time.time())}"
                
                deploy_payload = {
                    "name": deployment_name,  # Required field
                    "project": project_name
                }
                
                # Only set target if it's not None (for preview, we omit the field entirely)
                if target is not None:
                    deploy_payload["target"] = target
                
                # Add framework if specified
                if framework:
                    deploy_payload["projectSettings"] = {"framework": framework}
                
                # For project-based deployments, we can specify the Git reference directly
                # Use effective_branch (either user-provided or detected branch)
                # TODO: Add optional branch existence validation here in future
                if effective_branch:
                    logger.info(f"Adding gitSource for branch: {effective_branch}")
                    git_source = {"type": "github", "ref": effective_branch}
                    
                    # Try to get repoId from project data if available
                    if project_data and "link" in project_data:
                        link = project_data["link"]
                        if "repoId" in link:
                            git_source["repoId"] = link["repoId"]
                            logger.info(f"Using repoId: {link['repoId']}")
                    
                    deploy_payload["gitSource"] = git_source
                
                deploy_response = await client.post(
                    f"{base}/v13/deployments",
                    json=deploy_payload, 
                    headers=headers,
                    params=params,
                    timeout=60.0
                )
                
                # Be tolerant of success status codes
                if deploy_response.status_code in (200, 201):
                    data = deploy_response.json()
                    url = data.get("url", "")
                    dep_id = data.get("id", "")
                    
                    logger.info(f"Deployment created successfully: {dep_id}")
                    logger.info(f"Deployed branch: {effective_branch}, target: {target}")
                    
                    return f"✅ Deployed https://{url} (id: {dep_id})\n\n🚀 **Project**: {project_name}\n🌿 **Branch**: {effective_branch}\n🎯 **Target**: {target}"
                else:
                    try:
                        deploy_response.raise_for_status()
                    except httpx.HTTPStatusError as e:
                        error_detail = e.response.text
                        logger.error(f"Deployment failed: {error_detail}")
                        return f"❌ Deployment failed: {error_detail}"
                    
        except httpx.TimeoutException:
            logger.error("Vercel deployment timed out")
            return "❌ Deployment timed out. Please try again."
            
        except Exception as e:
            logger.error(f"Vercel deployment error: {str(e)}")
            return f"❌ Deployment error: {str(e)}"