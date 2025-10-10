# Designer Agent Configuration Flow Analysis

## 🔍 Problem Identified

The Designer agent is not getting the Kooder agent's configuration (mode, task_complexity) because of a **naming mismatch** in the configuration flow.

---

## 📋 Current Flow (What Happens Now)

### Step 1: Session Setup (`session.py` line 238)
```python
# This creates a config for "Designer" key
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")
```
✅ **Good:** Designer gets a copy of KooderAgent's config (includes mode, task_complexity)

### Step 2: Session Passes to AgentController (`session.py` line 342)
```python
await self.agent_session.start(
    agent_configs=self.config.get_agent_configs(),  # This includes "Designer"
    ...
)
```
✅ **Good:** Designer config is passed to agent_session

### Step 3: AgentController Receives (`agent_controller.py` line 227)
```python
self.agent_configs = agent_configs if agent_configs else {}
# This contains: {"Designer": AgentConfig with mode/task_complexity}
```
✅ **Good:** AgentController has Designer config in self.agent_configs

### Step 4: Kooder Delegates to Designer (`function_calling.py` line 284-289)
```python
action = AgentDelegateAction(
    agent='Operator',         # ❌ PROBLEM: Says "Operator"
    inputs=arguments,
    role='designer',          # ✅ Role is "designer"
    model='qwen_model'
)
```
❌ **PROBLEM:** The delegation says `agent='Operator'` but config is stored under `"Designer"`

### Step 5: AgentController Looks Up Config (`agent_controller.py` line 1591)
```python
agent_config = self.agent_configs.get(action.agent, self.agent.config)
# Looks up: self.agent_configs.get('Operator', ...)
# ❌ Doesn't find 'Operator' because config is stored as 'Designer'
# Falls back to self.agent.config (KooderAgent's config as fallback)
```
❌ **PROBLEM:** Can't find 'Operator' key, falls back to parent config

### Step 6: LLM Config Lookup (`agent_controller.py` line 1603-1607)
```python
# Special handling for Designer role
elif action.role == 'designer' and self.agent_to_llm_config:
    llm_config = self.agent_to_llm_config.get('Designer')
    if llm_config:
        logger.debug(f"Using Designer LLM config for role 'designer'")
```
✅ **Good:** LLM config IS found because it checks `action.role == 'designer'`

---

## 🎯 Root Cause

**Mismatch between:**
- **Config key:** `"Designer"` (stored in `session.py`)
- **Delegation agent name:** `"Operator"` (used in `function_calling.py`)

**Result:**
- ✅ LLM config works (uses role='designer' fallback)
- ❌ Agent config doesn't work (only checks agent='Operator')

---

## 🔧 Solution Options

### Option 1: Change Delegation to Use "Designer" (RECOMMENDED) ✅

**Change in:** `/workspace/kooder.dev/openhands/agenthub/kooder/function_calling.py`

```python
# Line 284-289: Change from this:
action = AgentDelegateAction(
    agent='Operator',         # ❌ OLD
    inputs=arguments,
    role='designer',
    model='qwen_model'
)

# To this:
action = AgentDelegateAction(
    agent='Designer',         # ✅ NEW - matches config key
    inputs=arguments,
    role='designer',
    model='qwen_model'
)
```

**Pros:**
- ✅ Simple one-line fix
- ✅ Consistent naming (Designer everywhere)
- ✅ No changes needed to session.py or agent_controller.py

**Cons:**
- ⚠️ Need to verify "Designer" is a valid agent class name

---

### Option 2: Add "Operator" Config in Session

**Change in:** `/workspace/kooder.dev/openhands/server/session/session.py`

```python
# Line 238: Change from this:
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")

# To this (add both keys):
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")
self.config.agents["Operator"] = self.config.get_agent_config("KooderAgent")  # NEW
```

**Pros:**
- ✅ No changes to function_calling.py
- ✅ Supports both "Designer" and "Operator" names

**Cons:**
- ❌ Duplicate config (confusing)
- ❌ Unclear which name is canonical

---

### Option 3: Add Role-Based Fallback in AgentController

**Change in:** `/workspace/kooder.dev/openhands/controller/agent_controller.py`

```python
# Line 1591: Change from this:
agent_config = self.agent_configs.get(action.agent, self.agent.config)

# To this:
agent_config = self.agent_configs.get(action.agent)
if not agent_config and action.role == 'designer':
    # Fallback: if agent='Operator' but role='designer', try 'Designer' config
    agent_config = self.agent_configs.get('Designer', self.agent.config)
else:
    agent_config = agent_config or self.agent.config
```

**Pros:**
- ✅ Handles the mismatch gracefully
- ✅ Similar to how LLM config works

**Cons:**
- ❌ More complex logic
- ❌ Hides the naming inconsistency

---

## 🎯 Recommended Solution: **Option 1**

**Why:**
1. **Simplest fix** - one line change
2. **Consistent naming** - Designer everywhere
3. **Follows existing pattern** - LLM config already uses "Designer"
4. **Clearer intent** - When you see "Designer" you know what it means

---

## 📝 Verification Checklist

After implementing Option 1, verify:

1. **Check agent class exists:**
   ```bash
   grep -rn "class.*Designer.*Agent" /workspace/kooder.dev/openhands/agenthub/
   ```

2. **Check if "Operator" is correct:**
   ```bash
   grep -rn "Operator.*designer" /workspace/kooder.dev/openhands/
   ```

3. **Test the flow:**
   - Start session with Designer enabled
   - Delegate to Designer
   - Check logs for: "Using Designer agent config" or similar

---

## 🔍 Additional Investigation Needed

**Question 1:** What is the "Operator" agent?
```bash
# Find Operator agent definition
find /workspace/kooder.dev/openhands/agenthub -name "*operator*" -o -name "*Operator*"
```

**Question 2:** Is "Designer" the correct agent class name?
```bash
# Find Designer agent definition
find /workspace/kooder.dev/openhands/agenthub -name "*designer*" -o -name "*Designer*"
```

**Question 3:** Does Operator agent have a "designer" role configuration?
```bash
# Check if Operator supports designer role
grep -rn "role.*designer" /workspace/kooder.dev/openhands/agenthub/specilized_agents/operator/
```

---

## 🚀 Next Steps

1. **Investigate:** Find out the correct agent name (Designer vs Operator)
2. **Implement:** Apply Option 1 or Option 3 based on findings
3. **Test:** Verify Designer gets mode and task_complexity
4. **Document:** Update any other places where Designer is delegated

Would you like me to investigate which agent class is actually correct ("Designer" vs "Operator")?
