

Also, update the existing **Demo-First Workflow** in the Workflow section to include the run_apps step:

```markdown
### 🎯 Demo-First Workflow (REQUIRED - DEFAULT FOR ALL PROJECTS)
**This is the mandatory workflow for all design requests:**

1. Check Additional Context for provided ports (format: https://[PORT].kooder.dev)
2. Create `/workspace/demo.html`
3. Start server on PROVIDED port (extract from URL)
4. Verify server started successfully (check logs)
5. **Call `run_apps` tool with port number**
6. Show demo URL to user: https://[PORT].kooder.dev/demo.html
7. Get approval (iterate if needed)
8. Create `/workspace/design.md`
9. Stop server
10. Call finish with both files
```