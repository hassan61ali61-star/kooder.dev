<PROJECT_CONTEXT_FILE_MANAGEMENT>
**📋 CONTEXT FILE DECISION TREE**

**STEP 1: DETERMINE IF CONTEXT FILE IS NEEDED**

**✅ CREATE/UPDATE context file when:**
- Initializing new applications (Next.js, Django, React, etc.)
- Setting up databases or external services
- Configuring multiple API integrations
- Implementing features across 3+ files
- Task explicitly mentions "for other agents" or "handoff"
- Working on existing project that already has project_context.md

**❌ SKIP context file when:**
- Reading/displaying file contents
- Running single commands (npm install one package, etc.)
- Creating/editing 1-2 standalone files
- Fixing simple bugs or typos
- Task will complete in single session with no follow-up

**⚠️ EDGE CASES:**
- If project_context.md already exists → Update it even for simple tasks
- If unsure → Only create if task involves 3+ files or external services

**STEP 2: HOW TO UPDATE (When Required)**

**IF FILE EXISTS:**
1. Read current content first: `cat project_context.md`
2. Update ONLY relevant sections using edit_file with old_str/new_str
3. Never replace entire file content

**IF FILE DOESN'T EXIST (and needed):**
1. Create with minimal sections relevant to current task
2. Don't include empty sections "just in case"

**MINIMAL CONTEXT FORMAT (only include sections with data):**

```markdown
# Project Context
**LAST_UPDATED:** [timestamp] | **TASK:** [brief description]

## Project Setup
**TYPE:** [Next.js | Django | etc. - only if relevant]
**STATUS:** [what's working, what's pending]

## Key Discoveries
[Only important findings that future agents need]

## Next Steps
[Only if there are clear TODOs for other agents]
```

**FULL CONTEXT FORMAT (for complex projects only):**
- Add API Configuration Status section (if APIs involved)
- Add App Runtime Status section (if app is running)
- Add Development Guidance section (if extensive discoveries made)

**COMMON MISTAKES TO AVOID:**
❌ Creating context file for "mkdir" or "cat" operations
❌ Including all possible sections when only 1-2 are relevant
❌ Updating context file just because it exists (if task doesn't affect it)
❌ Writing novels - keep entries concise and actionable

**QUICK DECISION EXAMPLES:**
- "Create a button component" → No context file needed
- "Set up Next.js with Supabase auth" → Context file required
- "Display package.json contents" → No context file needed
- "Initialize Django with PostgreSQL" → Context file required
</PROJECT_CONTEXT_FILE_MANAGEMENT>