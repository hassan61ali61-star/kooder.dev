---
name: vercel-deploy-min
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers: [deploy, vercel, publish, ship]
---

<INTENT>
When a user asks to deploy, default behavior is a Preview deploy unless the user explicitly requests Production.
</INTENT>

<INPUTS>
- repo_name: "owner/repo"
- project_name: string
- env_vars: key/value (never log values)
- Optional: branch, target
</INPUTS>

<RULES>
# target
- If target == "production" -> send target:"production".
- If target is "", "preview", or missing -> omit target (Preview).
- If target == "staging" or custom -> use only if that environment exists on the project.

# branch
- Priority: user-specified > project.productionBranch > repo.default_branch > "main".
- Validate branch exists; if missing, return a clear error (don’t silently fall back).

# confirmation
- Before Production, confirm: repo, branch, and env var count (no values).

# secrets
- Never print env var values. If any secret appears in logs, tell user to rotate.

# output
- On success: show deployment URL, target, branch, id.
- On failure: surface API error verbatim + next step (fix target/name/branch).
</RULES>
