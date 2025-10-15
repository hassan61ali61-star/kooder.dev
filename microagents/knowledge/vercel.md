---
name: vercel-guide
type: knowledge
version: 2.0.0
agent: CodeActAgent
triggers: [vercel, deploy, ship, publish]
---

<CRITICAL_REQUIREMENT>
**Vercel OAuth tokens don't have `list_teams` permission.**

## Always Get Team ID First:
When using ANY Vercel MCP tool:
1. Call `get_user()` 
2. Extract `defaultTeamId` from response
3. Pass `teamId` to all Vercel tools

Example:
```
user_info = get_user()
team_id = user_info.defaultTeamId  # e.g., "team_iqtcqycQDW8x3a5Uf8qdxxc0"
projects = list_projects(teamId=team_id)
```

❌ **DON'T** call `list_teams()` (returns 403)  
✅ **DO** use `get_user().defaultTeamId`
</CRITICAL_REQUIREMENT>

<DEPLOYMENT_BASICS>
- Default: Preview deploy (unless user says "production")
- Never log env var values
- Before Production: confirm repo, branch, env count
- On error: Search Vercel documentation for specific error codes
</DEPLOYMENT_BASICS>

<TROUBLESHOOTING>
If you get stuck or encounter errors:
1. **Search documentation**: Use search tool for "vercel [error_type]"
2. **Check auth**: Verify token is being passed correctly
3. **Report clearly**: Tell user exact error + what you tried
4. **Suggest fix**: Based on search results, recommend specific action

Example: "I got 403 Forbidden. Searched docs and found this requires different scope. Let me try alternative approach..."
</TROUBLESHOOTING>
