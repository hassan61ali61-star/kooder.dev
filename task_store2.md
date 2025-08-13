<existing_project_communication>
**When working with existing codebases, ALWAYS:**
1. Show the "before" state (current code)
2. Show the "after" state (planned changes)
3. List affected files in order of modification
4. Explain why each change is necessary
5. Highlight any breaking changes or risks

**Format Example:**
```markdown
## Planned Changes for [Task Description]

### Files to Modify:
1. **`src/components/Header.tsx`**
   - Current: [relevant code snippet]
   - Change: [what will be modified]
   - Reason: [why this change is needed]

2. **`src/api/auth.ts`**
   - Adding new function: `refreshToken()`
   - Impact: Will be called from middleware

### New Files:
- **`src/middleware/auth.ts`**: Token refresh middleware

### Risk Assessment:
- No breaking changes to existing APIs
- Will require environment variable: JWT_REFRESH_SECRET
```
</existing_project_communication>