# Testing Designer Config Fix

## Quick Verification Tests

### Test 1: Check Config Keys Exist

Add temporary logging to verify both keys are populated:

```python
# In session.py, after line 285, add:
logger.info(f"🔍 Designer config check:")
logger.info(f"  - 'Designer' key exists: {'Designer' in self.config.agents}")
logger.info(f"  - 'Operator' key exists: {'Operator' in self.config.agents}")
logger.info(f"  - Same object: {self.config.agents.get('Designer') is self.config.agents.get('Operator')}")
if 'Operator' in self.config.agents:
    logger.info(f"  - Operator mode: {self.config.agents['Operator'].mode}")
    logger.info(f"  - Operator task_complexity: {self.config.agents['Operator'].task_complexity}")
```

**Expected Output:**
```
🔍 Designer config check:
  - 'Designer' key exists: True
  - 'Operator' key exists: True
  - Same object: True
  - Operator mode: EP
  - Operator task_complexity: S
```

---

### Test 2: Check Delegation to Designer

When Kooder delegates to Designer, check logs:

**Look for:**
```
Controller starting SUB-delegate for agent type: Operator with model: qwen_model
Using agent-specific config for Operator  # ✅ Should see this now
✓ Loaded template: EP_system_prompt.j2    # ✅ Should load mode-based prompt
```

**Should NOT see:**
```
No specific LLM config found for sub-delegate Operator  # ❌ This was the old error
```

---

### Test 3: Verify Operator Receives Mode

Add debug logging in Operator agent:

```python
# In operator.py, in __init__ after line 39, add:
logger.info(f"🔍 Operator initialized with:")
logger.info(f"  - Role: {self.role}")
logger.info(f"  - Mode: {self.config.mode if hasattr(self.config, 'mode') else 'None'}")
logger.info(f"  - Task Complexity: {self.config.task_complexity if hasattr(self.config, 'task_complexity') else 'None'}")
logger.info(f"  - Enable Browsing: {self.config.enable_browsing}")
```

**Expected Output:**
```
🔍 Operator initialized with:
  - Role: designer
  - Mode: EP
  - Task Complexity: S
  - Enable Browsing: True
```

---

### Test 4: Check Prompt Loading

Verify the correct prompt file is loaded based on mode:

**Start with mode='EP':**
```bash
# Should see in logs:
✓ Loaded template: EP_system_prompt.j2
```

**Start with mode='NP':**
```bash
# Should see in logs:
✓ Loaded template: NP_system_prompt.j2
```

**Start with mode='GP':**
```bash
# Should see in logs:
✓ Loaded template: GP_system_prompt.j2
```

---

## Integration Test

### Scenario: E-commerce Design Task

**Setup:**
```json
{
  "mode": "EP",
  "task_complexity": "C",
  "designer_enabled": true,
  "web_search_enabled": true
}
```

**User Request:**
```
"Design a complete e-commerce checkout flow with cart, payment, and confirmation pages"
```

**Expected Flow:**

1. **Kooder receives request**
   - Config: mode='EP', task_complexity='C'

2. **Kooder delegates to Designer**
   ```python
   DesignAssistant(task="Design checkout flow...")
   ```

3. **Session creates delegation**
   ```python
   AgentDelegateAction(
       agent='Operator',
       role='designer',
       inputs={...}
   )
   ```

4. **Agent Controller looks up config**
   ```python
   agent_config = self.agent_configs.get('Operator')  # ✅ Found!
   # Config has: mode='EP', task_complexity='C'
   ```

5. **Operator agent initializes**
   ```python
   Operator(llm=llm, config=agent_config, role='designer')
   # Receives: mode='EP', task_complexity='C'
   ```

6. **PromptManager loads correct prompt**
   ```python
   # Loads: operator/prompts/EP_system_prompt.j2
   # Because config.mode = 'EP'
   ```

7. **Designer works with EP-specific prompt**
   - Understands existing project context
   - Creates design.md with proper structure
   - Returns to Kooder with design

---

## Verification Checklist

After implementing the fix, verify:

- [ ] Session starts without errors
- [ ] Both 'Designer' and 'Operator' keys exist in config
- [ ] Both keys point to same object (same memory address)
- [ ] Operator config has mode set correctly
- [ ] Operator config has task_complexity set correctly
- [ ] Operator config has all feature flags (browsing, reviewer, etc.)
- [ ] Delegation to Designer works
- [ ] Operator loads mode-specific prompt (EP/NP/GP)
- [ ] Designer completes task successfully
- [ ] No "No specific config found" warnings in logs

---

## Debug Commands

### Check Config Keys
```python
# In Python shell or debugger:
print(f"Designer key: {'Designer' in session.config.agents}")
print(f"Operator key: {'Operator' in session.config.agents}")
print(f"Designer config: {session.config.agents.get('Designer')}")
print(f"Operator config: {session.config.agents.get('Operator')}")
print(f"Are they same? {session.config.agents['Designer'] is session.config.agents['Operator']}")
```

### Check Config Values
```python
# Check what Designer/Operator config contains:
operator_config = session.config.agents.get('Operator')
if operator_config:
    print(f"Mode: {operator_config.mode}")
    print(f"Task Complexity: {operator_config.task_complexity}")
    print(f"Enable Browsing: {operator_config.enable_browsing}")
    print(f"Enable Reviewer: {operator_config.enable_reviewer}")
    print(f"Enable Designer: {operator_config.enable_designer}")
```

### Check LLM Config
```python
# Verify LLM configs also have both keys:
print(f"Designer LLM: {'Designer' in session.config.llms}")
print(f"Operator LLM: {'Operator' in session.config.llms}")
print(f"Same LLM config? {session.config.llms['Designer'] is session.config.llms['Operator']}")
```

---

## Expected Log Output (Full Flow)

```
[Session Init]
INFO: Loaded LLM configurations for user: agents=['KooderAgent', 'ExecutorAgent', 'Designer']
INFO: Set mode to EP for agents
INFO: Set task_complexity to S for agents
INFO: 🔍 Designer config check:
INFO:   - 'Designer' key exists: True
INFO:   - 'Operator' key exists: True
INFO:   - Same object: True
INFO:   - Operator mode: EP
INFO:   - Operator task_complexity: S

[Delegation]
DEBUG: Controller starting SUB-delegate for agent type: Operator with model: qwen_model
DEBUG: Using agent-specific LLM config for Operator
DEBUG: Using agent-specific config for Operator

[Operator Init]
INFO: 🔍 Operator initialized with:
INFO:   - Role: designer
INFO:   - Mode: EP
INFO:   - Task Complexity: S
INFO:   - Enable Browsing: True

[Prompt Loading]
INFO: ✓ Loaded template: EP_system_prompt.j2
INFO: Base system prompt loaded
INFO: System prompt composed with 1 section(s)

[Execution]
INFO: Operator (designer) processing task...
INFO: Design created at /workspace/design.md
```

---

## Common Issues & Solutions

### Issue 1: "KeyError: 'Operator'" in agent_controller
**Cause:** Config not stored under 'Operator' key
**Solution:** Check session.py lines 284-285 are present

### Issue 2: Operator loads system_prompt.j2 instead of EP_system_prompt.j2
**Cause:** Config.mode is None or not set
**Solution:** Check session.py lines 271-275 apply mode to designer_agent_config

### Issue 3: "No specific config found for Operator"
**Cause:** agent_configs dict doesn't have 'Operator' key
**Solution:** Verify session.py passes agent_configs to agent_session.start()

### Issue 4: Designer has mode but wrong value
**Cause:** Settings applied before designer_agent_config created
**Solution:** Check designer_agent_config created at line 243 (before settings block)

---

## Performance Notes

**Memory Impact:** Minimal
- We're creating one additional reference to the same object
- No object duplication
- Python's garbage collector handles this efficiently

**Execution Impact:** None
- Config lookup is O(1) dictionary access
- No additional computation
- No latency increase

---

## Rollback Plan

If issues occur, revert by:

```bash
cd /workspace/kooder.dev
git diff openhands/server/session/session.py  # See changes
git checkout openhands/server/session/session.py  # Revert if needed
```

Or manually:
1. Remove line 236 (Operator LLM alias)
2. Remove line 243 (designer_agent_config creation)
3. Remove designer_agent_config from all setting blocks (lines 250, 256, 262, 268, 274, 280)
4. Remove lines 284-285 (Designer/Operator config storage)
5. Add back: `self.config.agents["Designer"] = self.config.get_agent_config("KooderAgent")` at line 238

---

## Success Criteria

✅ The fix is working correctly when:
1. No errors during session initialization
2. Designer delegates successfully
3. Operator receives mode='EP' (or NP/GP)
4. Operator loads EP_system_prompt.j2 (or NP/GP)
5. Designer completes design tasks
6. All logs show correct config values

🎉 Ready to test!
