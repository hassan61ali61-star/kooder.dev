
## 3. **Add this small addition to the `<context_flag_selection>` section** to ensure design.md is referenced:

Add after the existing content:
```markdown
**Design Context for UI Work:**
When delegating UI work after design creation:
- Always include: "📋 Check /workspace/design.md for complete specifications"
- Reference design.md in task description for Executor
- Never send UI work without confirming design.md exists
```

## Why These Minimal Changes Work:

1. **Clear Understanding**: Kooder now knows exactly what DesignAssistant produces (a design.md file with specific contents)
2. **Expected Output**: Kooder knows the exact return format to expect from DesignAssistant
3. **Blocking Enforcement**: Step 6 creates a hard stop that requires design.md before proceeding
4. **Context Passing**: Ensures design.md is always referenced when delegating UI work

These three focused edits directly address the core problem: Kooder didn't understand that DesignAssistant creates a comprehensive design specification file that MUST exist before any e-commerce or complex UI implementation begins. Now it will recognize e-commerce projects as requiring design-first approach and will wait for the design.md file before creating any implementation phases.