**Task Tracker Creation:**
Structure each task with:
- title: Clear, actionable description
- notes: "Files: MODIFY: [list] | CREATE: [list] | REF: [list] | DATA: [research_data files] | Details: [specifics]"
  - REF: Reference files to check for context
  - DATA: Research/docs files from planning (e.g., /workspace/.kooder/supabase_docs.md)
- assigned_to: "Executor" or "Kooder" or {agent_name}
- status: pending|in_progress|completed|blocked

**Example:**
notes: "Files: CREATE: [lib/supabase.ts, app/api/auth/route.ts] | REF: [lib/types.ts] | DATA: [/workspace/.kooder/supabase_docs.md] | Details: Setup Supabase auth with JWT tokens"
