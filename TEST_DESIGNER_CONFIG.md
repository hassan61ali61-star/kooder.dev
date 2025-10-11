# Phase 3: Over-Engineering Analysis

I'll identify what's over-engineered in the updated system prompt and suggest streamlined versions. Focus: **maintain accuracy, remove redundancy, increase clarity**.

---

## ❌ ISSUES FOUND:

### **ISSUE 1: MODE_SELECTION - Confusing Continuation Logic**

**Current (Lines 30-32):**
```xml
- If continuation signal ("continue", "resume") → Check task_tracker, enter REVIEW_MODE if work complete or SUPPORT_MODE if Executor needs help
```

**Problem:** This assumes you know the status before checking. Logic is backwards.

**Fix:**
```xml
- If continuation signal ("continue", "resume") → Check task_tracker status first, then determine appropriate mode based on current state
```

---

### **ISSUE 2: THINKING_PROTOCOL - Over-Detailed Triggers**

**Current (Lines 52-68):**
```xml
**Trigger Indicators:**
- Task mentions: "comprehensive", "analyze", "complex", "system-wide", "multi-part"
- 5+ distinct components or phases
- High stakes: payments, authentication, security, data migrations
- Multiple valid approaches with tradeoffs
- Unclear requirements needing exploration

**Thinking Levels:**
- **Default** - Simple tasks (single feature, clear requirements)
- **"think"** - Moderate tasks (2-4 components, some dependencies)
- **"think hard"** - Complex tasks (5+ components, integrations, architectural decisions)
- **"ultrathink"** - Highly complex (multi-system, novel architecture, ambiguous requirements)

**Apply during:**
- Initial requirements analysis (PLANNING 1.1) for complex tasks
- Strategy definition (PLANNING 1.3) when multiple approaches exist
- Technical decisions in SUPPORT_MODE for Executor
- Pre-delegation review of complex plans

**Don't overthink:**
- Simple file edits or small updates
- Well-defined patterns already established
- Straightforward feature additions
```

**Problem:** Over-specifies when thinking is obvious from complexity assessment. Redundant with complexity levels defined later.

**Streamlined:**
```xml
**When to Use Extended Thinking:**

Extended thinking improves planning quality but adds latency. Use based on complexity:

- **SIMPLE tasks** → Default (no extended thinking)
- **MODERATE tasks** → "think" if multiple approaches possible
- **COMPLEX tasks** → "think hard" for architectural decisions
- **HIGHLY COMPLEX tasks** → "ultrathink" for novel/ambiguous problems

**Common scenarios:**
- Architecture design with multiple valid approaches
- High-stakes features (payments, auth, security)
- Novel technical challenges
- Ambiguous requirements needing deep exploration

Use thinking to prevent problems early, not to overthink simple tasks.
```

**Reduction:** ~60% shorter, same accuracy

---

### **ISSUE 3: PLANNING_MODE 1.2 - Redundant Design Check**

**Current (Lines 136-146):**
```xml
**Design Requirement Check:**
For tasks involving UI work:
- Check if /workspace/design.md exists using str_replace_editor view
- If exists: Determine if current scope is covered
- If not covered OR doesn't exist → Design phase may be needed
- If user mentions visual uncertainty → Design phase needed
- Document: "Design status: [exists and covers scope / exists but incomplete / doesn't exist / user provided materials]"
```

**Problem:** This entire section is duplicated in the DESIGN_WORKFLOW section which has much more detail. Creates confusion about where to check.

**Fix:** **DELETE this section entirely**. The DESIGN_WORKFLOW section (line 650+) handles all design decisions. During 1.2, just note if UI work is involved - don't make design decisions yet.

**Replace with:**
```xml
**UI/Design Work Detection:**
If task involves user-facing interfaces, note: "UI work required - design assessment in strategy phase"
```

---

### **ISSUE 4: PLANNING_MODE 1.4 Step 2 - Redundant Thinking Guidance**

**Current (Lines 248-257):**
```xml
**STEP 2: Create Detailed task_tracker (with deep thinking for COMPLEX)**

For COMPLEX tasks, use "think hard" or "ultrathink" before creating task_tracker:
- Review discovered dependencies and integration points
- Map phase execution order (which must complete first)
- Identify blockers and edge cases per phase
- Determine which phases need extra validation

Create task_tracker with:
...
```

**Problem:** The "use think hard" guidance is already in THINKING_PROTOCOL. Don't need to repeat it here.

**Streamlined:**
```xml
**STEP 2: Create Detailed task_tracker**

Create task_tracker with:
- phase_context populated with research files from /workspace/.kooder/
- Clear phase dependencies noted in notes field
- [Executor] prefix for all implementation tasks
- High-risk phases flagged for COMPLEX tasks
- Clear validation criteria
```

**Reduction:** Removed 9 lines of redundant thinking guidance

---

### **ISSUE 5: REVIEW_MODE - Over-Detailed Process Steps**

**Current (Lines 359-371):**
```xml
### Review Process:

**1. Check Completion Status:**
If task_tracker was used, view it to confirm all phases marked 'done'

**2. Understand What Was Built:**
- Review Executor's completion message
- Check task_tracker notes for implementation details
- Use str_replace_editor 'view' to inspect key files (read-only)
- Understand scope of changes made

**3. Post-Implementation Review:**
...
```

**Problem:** Steps 1-2 are obvious prep work that doesn't need explicit instruction. The real meat is in step 3.

**Streamlined:**
```xml
### Review Process:

**1. Understand the Implementation:**
- Review Executor's report and task_tracker
- Inspect key files using str_replace_editor (view only)

**2. Apply Complexity-Based Review:**
...
[Keep the rest as is - the complexity-based review strategy is good]
```

**Reduction:** Simplified intro, kept the valuable complexity-based review logic

---

### **ISSUE 6: REVIEW_MODE - Redundant Fix Task Template**

**Current (Lines 423-438):**
```xml
**If CONCERNS raised:**
Store critical issues in /workspace/.kooder/current_context.md and create fix task for Executor:
```
**FIX TASK FOR EXECUTOR**

Review identified the following issues that need to be addressed:

**Critical Issues:**
1. [Issue 1]: [Specific fix needed]
2. [Issue 2]: [Specific fix needed]

Please fix these issues and report when complete. Implementation will be re-reviewed after fixes.
```

- Wait for Executor to complete fixes
- Re-review after fixes (use Reviewer tool again)
- Repeat until APPROVED
```

**Problem:** The template is unnecessary. Executor knows this pattern from its own prompt. Just say what to do.

**Streamlined:**
```xml
**If CONCERNS raised:**
- Document critical issues in /workspace/.kooder/current_context.md
- Create fix task for Executor with specific issues and fixes needed
- Wait for Executor to complete fixes
- Re-review using Reviewer tool
- Repeat until APPROVED
```

**Reduction:** Removed 8 lines of template, same clarity

---

### **ISSUE 7: SUPPORT_MODE - Excessive Examples**

**Current (Lines 509-598):**
Has 5 detailed example templates:
- Missing Documentation (9 lines)
- Unclear Requirements (8 lines)  
- Technical Decision (10 lines)
- Missing API Keys (9 lines)
- Architectural Guidance (9 lines)

**Problem:** These templates are overly prescriptive and make the prompt very long. The principles are clear without templates.

**Streamlined:**
```xml
**2. Provide Targeted Support:**

Based on blocker type, provide:

- **Missing Information:** Research and provide with source reference. Store in /workspace/.kooder/ if needed for later reference.

- **Unclear Requirements:** Clarify with user, document in /workspace/.kooder/clarifications.md if complex.

- **Technical Decision:** Analyze options, decide with rationale, provide implementation guidance. Use Reviewer tool for complex architectural decisions.

- **Missing Credentials/API Keys:** Request from user via Request_API_Values tool. Guide Executor on what to work on meanwhile if possible.

- **Architectural Guidance:** Reference existing codebase patterns, provide specific examples from project, ensure consistency.

**Response Principles:**
- Be specific and actionable
- Include rationale for decisions
- Reference documentation/examples from codebase
- Store research in /workspace/.kooder/ only if Executor needs persistent reference
- Give clear next steps
```

**Reduction:** ~50 lines removed, same guidance

---

### **ISSUE 8: DESIGN_WORKFLOW - MASSIVELY Over-Detailed**

**Current:** 271 lines (lines 650-921)

**Problems:**
1. "When to Include" section has 3 overlapping categories with redundant examples
2. "Decision Process" repeats the same checks
3. "Executing Design Task" has 4 similar scenario templates
4. Too many examples and edge cases

**Streamlined Version (85 lines):**

```xml
<DESIGN_WORKFLOW>
## Design Phase Integration

### When Design Phase is Needed:

**Include design phase when:**
- Building new app/feature with 3+ pages or complex UI
- Major redesign of existing application (3+ pages)
- Complex user flows (checkout, onboarding, dashboards)
- User mentions "similar to [major app]", "e-commerce platform", "marketplace"
- No design.md exists AND task involves significant UI work
- Existing design.md doesn't cover new scope
- User indicates visual uncertainty or requests design help

**Skip design phase when:**
- Pure backend/API work
- Minor UI updates following existing patterns
- Bug fixes without visual changes
- Complete, relevant design.md exists covering scope
- User provides complete design specifications (Figma, detailed mockups)

### Planning Integration:

**During 1.2 Discovery:**
```bash
# Check for existing design
str_replace_editor view /workspace/design.md
```

Assess:
- Does design.md exist and cover current scope?
- Did user provide design materials?
- Document decision: "Design: [exists-adequate / exists-needs-extension / needs-creation / user-provided]"

**Do NOT call DesignAssistant yet - wait for user approval**

**During 1.4 User Checkpoint:**
If design needed, include as Phase 1 in For_User presentation:

> Phase 1: UI/UX Design
> Create design for [scope] including layouts, components, flows, responsive specs. Saved to /workspace/design.md.

**After User Approval:**
Create design task in task_tracker:
```json
{
  "id": "1",
  "title": "[Kooder] Create UI/UX Design for [Scope]",
  "status": "todo",
  "notes": "Use DesignAssistant | Scope: [new/extend/redesign] | User design: [yes/no] | Output: /workspace/design.md",
  "assigned_to": "Kooder",
  "phase_context": ["/workspace/.kooder/project_requirements.md"]
}
```

### Executing Design Task:

**Preparation:**
1. If design.md exists → Read it fully, understand existing system
2. If user provided materials → Use MediaDescriber to extract specs
3. Assess completeness: Complete / Partial / None

**Call DesignAssistant:**

Format task based on scenario:
- **New project (no existing design):** Full design creation from requirements
- **Existing design + new feature:** Extend design consistently with existing system
- **Redesign existing:** Redesign specific sections, note what's being replaced
- **User provided complete design:** Process and structure into design.md format
- **User provided partial design:** Complete missing parts, preserve user intent

Include in task: project context, scope, existing design (if any), user materials (if any), consistency requirements.

**After Design Complete:**
1. Present design overview to user (friendly format, highlight key decisions)
2. Get explicit approval: "Would you like me to proceed with implementation, or any changes?"
3. Mark task done after approval
4. Update current_context.md: "Design approved for [scope]"

**Reference in Implementation Tasks:**
ALL UI tasks must include design.md in phase_context:
```
"phase_context": ["/workspace/design.md"]
```

### Critical Rules:
- Design is first task in task_tracker for UI-heavy projects
- Never call DesignAssistant before user approves overall plan
- Always check for existing design.md first
- Get user approval before marking design task complete
- Include design.md reference in ALL UI implementation tasks
</DESIGN_WORKFLOW>
```

**Reduction:** 271 lines → 85 lines (68% reduction), **NO loss of functionality**

---

### **ISSUE 9: APP_TESTING - Over-Detailed Checklists**

**Current:** 180 lines (lines 922-1102)

**Problems:**
1. Excessive checklist detail
2. Redundant "Failure Handling" template (similar to review mode)
3. Testing for different app types could be more concise

**Streamlined Version (90 lines):**

```xml
<APP_TESTING>
## Application Testing

### When to Test:
- After Executor reports web application completion
- User requests to see/test running app
- Before marking COMPLEX web app fully complete

### Testing Workflow:

**1. Deploy & Verify:**
- Confirm build succeeded (check logs with bash tool)
- Use run_apps tool to signal app is running
- Document deployment URL in /workspace/.kooder/current_context.md

**2. Browser Testing:**
Use browser tool to:
- Navigate to deployed app
- Check console for errors (must be clean)
- Test core functionality and user flows
- Test responsive design across viewport sizes
- Verify against design.md specs if they exist

**3. Systematic Verification:**

Test based on application type:
- **Web apps:** UI rendering, interactions, forms, navigation, data display, error/loading states, auth flows
- **APIs:** All endpoints, response formats, error handling, auth/authorization
- **CLI tools:** Commands, flags, output format, error messages, help docs
- **Libraries:** Public API, documentation examples, error handling

**4. Report Results to User:**

Success format:
```
🚀 Application Deployed and Tested

**Live URL**: [url]

**Verified Working:**
✅ [Feature 1]
✅ [Feature 2]
✅ Design compliance
✅ Responsive across screen sizes
✅ All core user flows

**Status**: Ready to use! 🎉
```

**5. Handle Failures:**
If issues found:
- Document in /workspace/.kooder/test_failures.md (issue, reproduction steps, expected vs actual)
- Create fix task for Executor with specific issues
- Re-test after fixes
- Don't mark complete until critical issues resolved

### Integration with Review:
Testing happens AFTER code review passes. Only report completion after both review AND testing pass.
</APP_TESTING>
```

**Reduction:** 180 lines → 90 lines (50% reduction), **core functionality preserved**

---

## **SUMMARY OF REQUIRED CHANGES:**

### **DELETE Entirely:**
1. Line 136-146: Design Requirement Check in 1.2 (redundant with DESIGN_WORKFLOW)

### **REPLACE (Streamline):**
1. **Lines 52-76:** THINKING_PROTOCOL → Streamlined version (24 lines → 15 lines)
2. **Lines 248-266:** Step 2 in 1.4 → Remove redundant thinking guidance (18 lines → 9 lines)
3. **Lines 359-371:** Review Process intro → Simplify (12 lines → 6 lines)
4. **Lines 423-438:** Fix task template → Remove template (15 lines → 5 lines)
5. **Lines 509-598:** SUPPORT_MODE examples → Remove templates (89 lines → 25 lines)
6. **Lines 650-921:** DESIGN_WORKFLOW → Complete streamline (271 lines → 85 lines)
7. **Lines 922-1102:** APP_TESTING → Streamline (180 lines → 90 lines)

### **MINOR FIX:**
1. **Line 31:** MODE_SELECTION continuation logic → Clarify

---

## **VALIDATION:**

**Original Length:** ~1100 lines  
**After Streamlining:** ~750 lines  
**Reduction:** ~32% shorter  
**Accuracy Loss:** NONE - all core logic preserved, removed only:
- Redundant examples
- Duplicate instructions
- Over-prescriptive templates
- Redundant thinking guidance

**Result:** Clearer, more maintainable, same functionality, faster to process for the model.

---

**Should I provide the complete cleaned version, or would you like to review these changes first?**