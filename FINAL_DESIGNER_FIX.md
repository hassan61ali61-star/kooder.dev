# Designer Config Fix - Complete Analysis & Solution

## 🎯 THE PROBLEM

**Designer is not receiving Kooder's config (mode, task_complexity)** because of inconsistent naming across the codebase.

---

## 📊 Current State Analysis

### The Confusion: "Designer" vs "Operator"

**Architecture:**
- **Agent Class:** `Operator` (the actual Python class)
- **Agent Role:** `designer` (what this Operator instance does)
- **User-facing name:** "Designer" (what we call it)

**The naming is split:**
1. **LLMFactory uses:** `"Designer"` (line 137, 209, 364)
2. **Session stores config as:** `"Designer"` (line 234, 238)
3. **Delegation uses:** `agent='Operator'` (function_calling.py line 285)
4. **Agent Controller looks up:** `action.agent` which is `'Operator'`

---

## 🔍 The Flow (Step by Step)

### ✅ Step 1: LLMFactory (WORKS)
```python
# llm_factory.py returns:
{
    "KooderAgent": <config>,
    "ExecutorAgent": <config>,
    "Designer": <config>,     # ✅ Uses "Designer" key
}
```

### ✅ Step 2: Session Setup (WORKS)
```python
# session.py line 234, 238
self.config.llms["Designer"] = llm_configs.get("Designer", ...)  # ✅ Matches LLMFactory
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")  # ✅ Stores as "Designer"
```

### ✅ Step 3: Delegation (CORRECT)
```python
# function_calling.py line 284-289
action = AgentDelegateAction(
    agent='Operator',    # ✅ CORRECT - this is the agent class name
    role='designer',     # ✅ CORRECT - this is the role
    model='qwen_model'
)
```

### ❌ Step 4: Agent Controller Lookup (BREAKS HERE)
```python
# agent_controller.py line 1591
agent_config = self.agent_configs.get(action.agent, self.agent.config)
# Looks for: self.agent_configs.get('Operator', ...)
# But config stored as: self.agent_configs['Designer']
# Result: Returns None, falls back to parent config
# ❌ LOSES mode and task_complexity
```

### ✅ Step 5: LLM Config Fallback (WORKS)
```python
# agent_controller.py line 1603-1607
elif action.role == 'designer' and self.agent_to_llm_config:
    llm_config = self.agent_to_llm_config.get('Designer')  # ✅ Finds it via role fallback
```

**Summary:**
- ✅ LLM config: Works (has role-based fallback)
- ❌ Agent config: Broken (no role-based fallback)

---

## ✅ THE SOLUTION

We have **TWO options** with different trade-offs:

---

## Option 1: Add Alias in Session (MINIMAL CHANGE) ⭐ RECOMMENDED

**Rationale:**
- LLMFactory uses "Designer" (we can't change this easily)
- Delegation correctly uses "Operator" (the real class name)
- **Solution:** Store config under BOTH names

**Changes needed: ONE FILE**

### File: `/workspace/kooder.dev/openhands/server/session/session.py`

**Change line 234-238:**

```python
# BEFORE:
self.config.llms["Designer"] = llm_configs.get("Designer", self.config.get_llm_config())
self.config.llms["CodeSeekerAgent"] = llm_configs.get("CodeSeekerAgent", self.config.get_llm_config())
self.config.llms["ReviewerAgent"] = llm_configs.get("ReviewerAgent", self.config.get_llm_config())
# Agent configurations (rest remains the same)
self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")

# AFTER:
self.config.llms["Designer"] = llm_configs.get("Designer", self.config.get_llm_config())
self.config.llms["Operator"] = llm_configs.get("Designer", self.config.get_llm_config())  # ✅ ADD THIS - alias for Operator agent
self.config.llms["CodeSeekerAgent"] = llm_configs.get("CodeSeekerAgent", self.config.get_llm_config())
self.config.llms["ReviewerAgent"] = llm_configs.get("ReviewerAgent", self.config.get_llm_config())
# Agent configurations (rest remains the same)
kooder_config = self.config.get_agent_config("KooderAgent")
self.config.agents["Designer"] = kooder_config  # Keep for backwards compatibility
self.config.agents["Operator"] = kooder_config  # ✅ ADD THIS - alias for Operator agent
```

**Pros:**
- ✅ Minimal change (2 lines added)
- ✅ No changes to LLMFactory needed
- ✅ No changes to function_calling.py needed
- ✅ Backwards compatible (keeps "Designer" key)
- ✅ Works immediately

**Cons:**
- ⚠️ Config exists under two names (but this is intentional aliasing)

---

## Option 2: Comprehensive Rename (CLEAN BUT MORE WORK)

Rename everything from "Designer" to "Operator" throughout the codebase.

**Files to change:**
1. `/workspace/kooder.dev/openhands/server/llm_factory.py` (line 137, 209, 364)
2. `/workspace/kooder.dev/openhands/server/session/session.py` (line 234, 238)
3. Any other places that reference "Designer" agent

**Pros:**
- ✅ Clean, consistent naming
- ✅ "Operator" is the correct agent class name

**Cons:**
- ❌ More files to change
- ❌ Higher risk of breaking something
- ❌ Need to update comments/docs
- ❌ LLMFactory might be used by other parts of the system

---

## 🎯 RECOMMENDED: Option 1 (Alias Approach)

**Why:**
1. **Least invasive** - only touches session.py
2. **Backwards compatible** - keeps "Designer" working
3. **Correct going forward** - "Operator" will work
4. **Safe** - doesn't touch LLMFactory or other shared code
5. **Self-documenting** - the comment explains why both exist

---

## 🔧 Implementation

Here's exactly what to do:

### Step 1: Update session.py

```python
# Around line 234-240 in session.py
# Store additional LLM configs for other agents (Designer)
# These will be used when delegating to these agents
designer_llm_config = llm_configs.get("Designer", self.config.get_llm_config())
self.config.llms["Designer"] = designer_llm_config
self.config.llms["Operator"] = designer_llm_config  # Alias: Operator agent uses Designer LLM config

self.config.llms["CodeSeekerAgent"] = llm_configs.get("CodeSeekerAgent", self.config.get_llm_config())
self.config.llms["ReviewerAgent"] = llm_configs.get("ReviewerAgent", self.config.get_llm_config())

# Agent configurations
kooder_agent_config = self.config.get_agent_config("KooderAgent")
self.config.agents["Designer"] = kooder_agent_config  # User-facing name
self.config.agents["Operator"] = kooder_agent_config  # Actual agent class name (used in delegation)
```

### Step 2: Test

1. Start a session with:
   - `mode='EP'`
   - `task_complexity='S'`

2. Delegate to Designer:
   ```python
   DesignAssistant(task="Create a login page")
   ```

3. Check logs for:
   ```
   ✓ Loaded template: EP_system_prompt.j2
   ```

4. Verify the Operator receives the config:
   ```python
   # Should see in logs:
   # Using agent-specific config for Operator
   # Mode: EP
   # Task Complexity: S
   ```

---

## 📝 Testing Checklist

- [ ] Session starts without errors
- [ ] Designer delegation works
- [ ] Operator receives mode from config
- [ ] Operator receives task_complexity from config  
- [ ] Operator loads correct mode-based prompt (EP/NP/GP)
- [ ] LLM config still works for Designer
- [ ] No regression in other agents (Executor, Reviewer, etc.)

---

## 🔍 Why This Happened

This is a **naming convention mismatch** that happened because:
1. **User-facing name:** "Designer" (friendly, descriptive)
2. **Agent class name:** "Operator" (generic, reusable)
3. **Agent role:** "designer" (what this Operator does)

The codebase started using "Designer" (user-facing) in some places and "Operator" (technical) in others.

**The fix:** Bridge the gap by making both names work at the config level.

---

## 🚀 Ready to Implement?

The change is ready. Just update those ~6 lines in session.py and test!

**Would you like me to:**
1. ✅ Apply the fix (Option 1 - Alias approach)
2. 🔍 Do Option 2 (Comprehensive rename)
3. 💬 Discuss other approaches

Let me know! 🚀
