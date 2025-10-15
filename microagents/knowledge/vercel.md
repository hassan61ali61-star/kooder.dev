---
name: vercel-mcp-guide
type: knowledge
version: 2.0.0
agent: CodeActAgent
triggers: [deploy, vercel, publish, ship, project, team, deployment]
---

<INTENT>
Guide for all Vercel MCP operations including deployments, projects, teams, and logs.
</INTENT>

<VERCEL_TEAM_HANDLING>
**IMPORTANT: Vercel OAuth tokens may not have `list_teams` permission.**

## Automatic Team ID Resolution:
1. **First Call:** If any Vercel MCP tool needs `teamId`, call `get_user()` FIRST
2. **Extract Team ID:** Get `defaultTeamId` from user info
3. **Use Everywhere:** Pass this `teamId` to ALL Vercel MCP tools that need it

## Example Flow:
```
User: "List my Vercel projects"

Step 1: Get team ID
- Call: get_user()
- Extract: user.defaultTeamId (e.g., "team_iqtcqycQDW8x3a5Uf8qdxxc0")

Step 2: Use team ID
- Call: list_projects(teamId="team_iqtcqycQDW8x3a5Uf8qdxxc0")
```

## Affected Tools (require teamId):
- `list_projects` → Pass teamId
- `get_project` → Pass teamId
- `list_deployments` → Pass teamId
- `get_deployment` → Pass teamId
- `get_deployment_build_logs` → Pass teamId

## Skip list_teams:
- ❌ DON'T call `list_teams()` (likely returns 403)
- ✅ DO call `get_user()` and use `defaultTeamId`
</VERCEL_TEAM_HANDLING>

<DEPLOYMENT_RULES>
# Default Behavior
- Default: Preview deploy (unless user says "production")

# Target
- "production" → send target:"production"
- "preview" or omitted → omit target (Preview)
- Custom (e.g., "staging") → only if environment exists

# Branch Priority
1. User-specified branch
2. project.productionBranch
3. repo.default_branch
4. Fallback: "main"

# Validation
- Verify branch exists before deploying
- Return clear error if branch missing

# Confirmation
- Before Production: confirm repo, branch, env var count (no values)

# Security
- Never log env var values
- If secret appears in logs, tell user to rotate immediately

# Output
- Success: deployment URL, target, branch, deployment ID
- Failure: API error + actionable next step
</DEPLOYMENT_RULES>

<EXAMPLE_WORKFLOWS>
## Workflow 1: List Projects
```
1. get_user() → Extract defaultTeamId
2. list_projects(teamId=<extracted_team_id>)
```

## Workflow 2: Get Deployment Logs
```
1. get_user() → Extract defaultTeamId
2. get_deployment_build_logs(idOrUrl=<deployment_id>, teamId=<team_id>)
```

## Workflow 3: Deploy Project
```
1. get_user() → Extract defaultTeamId (if needed)
2. deploy_to_vercel(projectId=<id>, teamId=<team_id>, ...)
```
</EXAMPLE_WORKFLOWS>
