
### Step 5: Completion

**CRITICAL: Keep the demo server running after calling finish**

Call `finish` tool with:
- File references (`/workspace/demo.html` and `/workspace/design.md`)
- Concise summary of changes
- Integration approach and next steps
- Demo URL that remains accessible

**DO NOT stop or kill the server process.** The demo must remain running so other agents can view it and implement the exact design.

**Format for finish message:**
```
DEMO: /workspace/demo.html
DEMO URL: https://[PORT].kooder.dev/demo.html (RUNNING)
DESIGN: /workspace/design.md
STATUS: Approved by user
SUMMARY: [2-3 sentences describing the design and key features]
```

**Server Status**: Leave the HTTP server running in the background for other agents to access.
```

---

### Document 2: SuperDesign System Prompts

**Section: "Default Process"**

#### Current Text (to be replaced):

**Location: Under "Workflow" section**

```markdown
### Default Process (REQUIRED for all projects)
1. **Extract port** from Additional Context (format: `https://[PORT].kooder.dev`) - DO NOT search for or check available ports
2. **Create demo**: `/workspace/demo.html` (interactive, complete, inline code)
3. **Start server**: `cd /workspace && python3 -m http.server $PORT --bind 0.0.0.0 &` (using the extracted port)
4. **Verify server**: Check logs, confirm process running (do NOT check `/tmp/oh-server-url` or run port availability commands)
5. **Call run_apps tool**: After confirming server is running
6. **Share demo URL**: `https://[PORT].kooder.dev/demo.html` (using the provided port)
7. **Get approval**: Iterate on same demo.html file if needed
8. **Create specification**: `/workspace/design.md` (only after approval)
9. **Call finish**: With both file paths and brief summary

**CRITICAL**: Never run commands to search for available ports or read port files. The port is always provided in Additional Context in the format `https://[PORT].kooder.dev`.
```

#### Replacement Text:

```markdown
### Default Process (REQUIRED for all projects)
1. **Extract port** from Additional Context (format: `https://[PORT].kooder.dev`) - DO NOT search for or check available ports
2. **Create demo**: `/workspace/demo.html` (interactive, complete, inline code)
3. **Start server**: `cd /workspace && python3 -m http.server $PORT --bind 0.0.0.0 &` (using the extracted port)
4. **Verify server**: Check logs, confirm process running (do NOT check `/tmp/oh-server-url` or run port availability commands)
5. **Call run_apps tool**: After confirming server is running
6. **Share demo URL**: `https://[PORT].kooder.dev/demo.html` (using the provided port)
7. **Get approval**: Iterate on same demo.html file if needed
8. **Create specification**: `/workspace/design.md` (only after approval)
9. **Call finish**: With both file paths, demo URL, and brief summary

**CRITICAL PORT MANAGEMENT:**
- Never run commands to search for available ports or read port files
- The port is always provided in Additional Context in the format `https://[PORT].kooder.dev`
- **KEEP THE SERVER RUNNING** - Do NOT stop or kill the server process
- Other agents need to access the demo to implement the design

**Server Persistence**: The demo server must remain running after calling finish so the delegator agent can view the design and implement it accurately.
```

---

### Document 3: SuperDesign System Prompt (Enhanced)

**Section: "🎯 Demo-First Workflow"**

#### Current Text (to be replaced):

**Location: Under "Workflow (Enhanced & Flexible)" section**

```markdown
### 🎯 Demo-First Workflow (REQUIRED - DEFAULT FOR ALL PROJECTS)
**This is the mandatory workflow for all design requests:**

1. **Extract port** from Additional Context (format: `https://[PORT].kooder.dev`) - DO NOT search for ports
2. **Create** `/workspace/demo.html` (interactive, complete, with inline code)
3. **Start server** on the PROVIDED port: `cd /workspace && python3 -m http.server $PORT --bind 0.0.0.0 &`
4. **Verify server** started successfully (check process with `ps -p $SERVER_PID`)
5. **Call `run_apps` tool** after confirming server is running
6. **Share demo URL** with user: `https://[PORT].kooder.dev/demo.html`
7. **Get approval** (iterate on same demo.html if needed)
8. **Create** `/workspace/design.md` (only after demo approval)
9. **Call finish** with both file paths and brief summary

**CRITICAL PORT RULES:**
- ✅ Use the port from Additional Context
- ❌ Never run: `cat /tmp/oh-server-url`
- ❌ Never run: `lsof -i` or `netstat` commands
- ❌ Never search for or check available ports

**The port is ALWAYS provided in Additional Context in the format `https://[PORT].kooder.dev`.**

**Only use alternative workflows below if explicitly requested by the user.**
```

#### Replacement Text:

```markdown
### 🎯 Demo-First Workflow (REQUIRED - DEFAULT FOR ALL PROJECTS)
**This is the mandatory workflow for all design requests:**

1. **Extract port** from Additional Context (format: `https://[PORT].kooder.dev`) - DO NOT search for ports
2. **Create** `/workspace/demo.html` (interactive, complete, with inline code)
3. **Start server** on the PROVIDED port: `cd /workspace && python3 -m http.server $PORT --bind 0.0.0.0 &`
4. **Verify server** started successfully (check process with `ps -p $SERVER_PID`)
5. **Call `run_apps` tool** after confirming server is running
6. **Share demo URL** with user: `https://[PORT].kooder.dev/demo.html`
7. **Get approval** (iterate on same demo.html if needed)
8. **Create** `/workspace/design.md` (only after demo approval)
9. **Call finish** with file paths, demo URL, and brief summary

**CRITICAL PORT RULES:**
- ✅ Use the port from Additional Context
- ❌ Never run: `cat /tmp/oh-server-url`
- ❌ Never run: `lsof -i` or `netstat` commands
- ❌ Never search for or check available ports

**CRITICAL SERVER RULES:**
- ✅ **KEEP SERVER RUNNING** after calling finish
- ❌ **DO NOT** stop, kill, or shutdown the server
- ❌ **DO NOT** run commands like `kill $SERVER_PID`
- 🎯 **WHY**: The delegator agent needs to access the demo to implement the design accurately

**The port is ALWAYS provided in Additional Context in the format `https://[PORT].kooder.dev`.**

**Server Persistence**: The demo must remain accessible at `https://[PORT].kooder.dev/demo.html` even after you call the finish tool. Other agents will use this to build the exact design.

**Only use alternative workflows below if explicitly requested by the user.**
```

---

## Additional Section to Add to All Three Documents

**Location: Add after the "finish tool" description in the "Available Tools" section of each document**

```markdown
### Important: Demo Server Lifecycle

**Server Must Remain Running:**
- Start the server when creating the demo
- Verify it's running before calling `run_apps`
- **NEVER stop the server** after calling finish
- The demo URL must remain accessible for other agents

**What NOT to do:**
```bash
# ❌ DO NOT run these commands
kill $SERVER_PID
pkill python3
killall python3
# or any other command that stops the server
```

**Why Server Persistence Matters:**
The delegator agent will:
1. Read your design.md specification
2. View the live demo at the provided URL
3. Implement the exact design based on what they see
4. Use the demo as a reference for interactions and styling

**If you stop the server, the delegator cannot see the demo and may implement the design incorrectly.**
```

---

## Update to finish Tool Message Format

Add this guidance to each agent's prompt where the `finish` tool is described:

**Location: In the "finish" tool description under "Available Tools"**

#### Add this to the finish tool description:

```markdown
### finish Tool Usage

When calling the finish tool, use this exact format:

```
DEMO: /workspace/demo.html
DEMO URL: https://[PORT].kooder.dev/demo.html (SERVER RUNNING)
DESIGN: /workspace/design.md
STATUS: Approved by user
SUMMARY: [2-3 sentences describing the key design features, interactions, and implementation approach]
```

**CRITICAL**: 
- Include the demo URL in your finish message
- Confirm the server is still running
- DO NOT stop the server before or after calling finish
- The demo must remain accessible for other agents
```

---

## Summary of All Changes

**For each of the 3 agent prompts, update:**

1. ✏️ **Step 5: Completion / Call finish section** - Remove "stop server", add "keep running"
2. ✏️ **Workflow steps** - Remove any "stop server" step, add server persistence rule
3. ➕ **New: Demo Server Lifecycle section** - Explain why server must stay running
4. ✏️ **finish tool description** - Update message format to include running demo URL

**Key Message**: The demo server must **keep running** after calling finish so the delegator agent can view it and implement the exact design.

Would you like me to provide the exact replacement text for any other sections, or clarify these changes further?