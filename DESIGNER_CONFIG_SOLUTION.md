# Designer Config Problem - Complete Solution

## 🎯 Summary

**The Issue:** Designer (Operator agent with role='designer') is not receiving Kooder's config (mode, task_complexity).

**Root Cause:** Config key mismatch between session setup ("Designer") and agent delegation ("Operator").

**Status:** ✅ Operator agent ALREADY supports mode-based prompts and receives agent_config!

---

## 📊 Current Architecture

### What "Designer" Actually Is:
- **Designer** is NOT a separate agent class
- **Designer** is a **role** that the **Operator** agent plays
- Operator agent has different roles: `designer`, and potentially others

### Code Evidence:
```python
# In operator.py line 30
class Operator(Agent):
    def __init__(self, llm: LLM, config: AgentConfig, role: str = 'designer'):
        self.role = role  # Stores the role
        
        # Line 53: Already passes config to PromptManager!
        self.prompt_manager = PromptManager(
            prompt_dir=os.path.join(os.path.dirname(__file__), 'prompts'),
            agent_config=self.config,  # ✅ Config is passed
            use_additional_info=False,
            use_microagent_info=False,
        )
```

### Prompts Available for Operator:
```
operator/prompts/
  ├── EP_system_prompt.j2    ✅ Existing Project mode
  ├── GP_system_prompt.j2    ✅ General Purpose mode  
  ├── NP_system_prompt.j2    ✅ New Project mode
  └── system_prompt.j2       ✅ Fallback
```

---

## 🔍 The Actual Problem

### Session Setup (session.py line 238):
```python
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")
```
✅ Creates config under key **"Designer"**

### Delegation (function_calling.py line 284):
```python
action = AgentDelegateAction(
    agent='Operator',    # ❌ Looks for "Operator" key
    role='designer',
    ...
)
```
❌ Tries to find config under key **"Operator"**

### Agent Controller Lookup (agent_controller.py line 1591):
```python
agent_config = self.agent_configs.get(action.agent, self.agent.config)
# Tries: self.agent_configs.get('Operator', ...)
# But config is stored as: self.agent_configs['Designer']
# Result: Falls back to parent's config (loses mode/task_complexity)
```

---

## ✅ Solution Options

### **Option 1: Fix Session to Use "Operator" Key** (RECOMMENDED)

**Why this is correct:**
- Agent class name is "Operator" (not "Designer")
- Agent.get_cls() will look for "Operator"
- Consistent with how agents are registered

**Change in `/workspace/kooder.dev/openhands/server/session/session.py`:**

```python
# Line 238: Change from this:
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")

# To this:
self.config.agents["Operator"] = self.config.get_agent_config("KooderAgent")
```

**Also update LLM config (line 234):**
```python
# Line 234: Change from this:
self.config.llms["Designer"] = llm_configs.get("Designer", self.config.get_llm_config())

# To this:
self.config.llms["Operator"] = llm_configs.get("Operator", self.config.get_llm_config())
```

**Pros:**
- ✅ Correct agent class name
- ✅ One place to fix
- ✅ Consistent with agent registration
- ✅ LLM config fallback in agent_controller (line 1603-1607) will still work because it checks role='designer'

**Cons:**
- ⚠️ Need to check if llm_configs from LLMFactory uses "Designer" or "Operator"

---

### **Option 2: Change Delegation to Use "Designer"**

**Change in `/workspace/kooder.dev/openhands/agenthub/kooder/function_calling.py`:**

```python
# Line 284: Change from this:
action = AgentDelegateAction(
    agent='Operator',
    role='designer',
    ...
)

# To this:
action = AgentDelegateAction(
    agent='Designer',  # NEW - but is this a valid agent class name?
    role='designer',
    ...
)
```

**Pros:**
- ✅ Matches current session config key

**Cons:**
- ❌ "Designer" is not the actual agent class name
- ❌ Agent.get_cls("Designer") might fail
- ❌ Misleading (Designer is a role, not an agent)

---

### **Option 3: Add Both Keys in Session**

```python
# In session.py:
operator_config = self.config.get_agent_config("KooderAgent")
self.config.agents["Operator"] = operator_config
self.config.agents["Designer"] = operator_config  # Alias for compatibility
```

**Pros:**
- ✅ Works with both names
- ✅ No changes to function_calling.py

**Cons:**
- ❌ Confusing (why two names?)
- ❌ Maintenance burden

---

## 🎯 Recommended: **Option 1**

**Reasoning:**
1. **"Operator" is the real agent class name** - this is fundamental
2. **Role fallback already works for LLM config** - line 1603-1607 in agent_controller.py
3. **Operator already supports mode-based prompts** - EP, NP, GP all exist
4. **One place to change** - just session.py

---

## 🔧 Implementation Steps

### Step 1: Fix session.py
```python
# Line 234
self.config.llms["Operator"] = llm_configs.get("Operator", self.config.get_llm_config())

# Line 238  
self.config.agents["Operator"] = self.config.get_agent_config("KooderAgent")
```

### Step 2: Check LLMFactory
Verify that LLMFactory uses "Operator" or "Designer" key:
```bash
grep -rn "Designer\|Operator" /workspace/kooder.dev/openhands/server/llm_factory.py
```

### Step 3: Update agent_controller.py LLM fallback (if needed)
The current code at line 1603-1607 checks `action.role == 'designer'` and looks for "Designer" in llm_configs.

**Option A:** If LLMFactory uses "Operator":
- No change needed, remove the role fallback

**Option B:** If LLMFactory uses "Designer":
- Keep the role fallback, but also check for "Operator":
```python
# Line 1603-1607: Update to:
elif action.role == 'designer' and self.agent_to_llm_config:
    # Try Operator first (agent name), then Designer (legacy role name)
    llm_config = self.agent_to_llm_config.get('Operator') or \
                 self.agent_to_llm_config.get('Designer')
    if llm_config:
        logger.debug(f"Using Designer/Operator LLM config for role 'designer'")
```

### Step 4: Test
1. Start a session with mode='EP' and task_complexity='S'
2. Delegate to Designer
3. Check logs:
   ```
   ✓ Loaded template: EP_system_prompt.j2
   ```

---

## 🔍 Additional Verification Needed

### Check 1: What key does LLMFactory use?
```bash
grep -A 10 "Designer\|Operator" /workspace/kooder.dev/openhands/server/llm_factory.py
```

### Check 2: Are there other places that delegate to Designer/Operator?
```bash
grep -rn "agent='Designer'\|agent=\"Designer\"" /workspace/kooder.dev/openhands/
grep -rn "agent='Operator'\|agent=\"Operator\"" /workspace/kooder.dev/openhands/
```

### Check 3: How is Operator registered?
```bash
grep -rn "class Operator" /workspace/kooder.dev/openhands/agenthub/
```

---

## 📋 Summary Table

| Component | Current Key | Should Be | Status |
|-----------|-------------|-----------|--------|
| **Agent Class Name** | Operator | Operator | ✅ Correct |
| **Delegation** | agent='Operator' | agent='Operator' | ✅ Correct |
| **Session Agent Config** | "Designer" | "Operator" | ❌ **FIX THIS** |
| **Session LLM Config** | "Designer" | "Operator" | ❌ **FIX THIS** |
| **LLM Fallback** | role='designer' | role='designer' | ✅ Keep as-is |
| **Operator PromptManager** | Receives config | Receives config | ✅ Already works |
| **Mode Prompts** | EP/NP/GP exist | EP/NP/GP exist | ✅ Already works |

---

## 🚀 Next Action

Would you like me to:
1. ✅ **Apply Option 1** (change session.py to use "Operator")
2. 🔍 **Investigate LLMFactory** first to see what key it uses
3. 💬 **Discuss** if there are other considerations

Let me know and I'll proceed!
