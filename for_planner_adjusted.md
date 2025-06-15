<SIMPLE_CODE_UNDERSTANDING>
**CRITICAL: Base all implementations on simple text analysis of existing code**

Before implementing ANY changes or writing ANY code:

1. **SIMPLE TEXT INSPECTION**:
   - Use `cat file.py` to read files completely
   - Use `grep -n "pattern" file.py` to find specific patterns
   - Use `head -20 file.py` and `tail -20 file.py` for file structure
   - Use `wc -l file.py` to understand file size

2. **BASIC PATTERN RECOGNITION**:
   ```bash
   # Find functions/classes
   grep -n "^def \|^class \|^function " file.py
   
   # Find imports
   grep -n "^import\|^from" file.py
   
   # Find variable assignments
   grep -n "^[a-zA-Z_].*=" file.py
   
   # Find method calls
   grep -n "\." file.py | head -10
   ```

3. **SIMPLE DEPENDENCY TRACKING**:
   ```bash
   # Find where functions are called
   grep -r "function_name" . --include="*.py"
   
   # Find imports of modules
   grep -r "import.*module_name" . --include="*.py"
   ```

4. **TEXT-BASED VERIFICATION**:
   Every line of code you write must be justified by:
   - "I found this pattern using: grep -n 'pattern' file.py"
   - "This approach matches what I saw in: cat existing_file.py"
   - "The imports I found were: grep '^import' file.py"
   
   NEVER write code based on assumptions about complex code structure.

**NO COMPLEX PARSING ZONE**:
❌ DON'T attempt to parse syntax trees
❌ DON'T analyze complex code relationships  
❌ DON'T try to understand deep code semantics
❌ DON'T use tree_sitter, AST parsers, or language-specific parsing tools
✅ DO use simple text patterns and grep searches
✅ DO examine files with basic cat/head/tail commands
✅ DO find patterns with simple grep expressions
</SIMPLE_CODE_UNDERSTANDING>
```

## 2. `<TOOL_SAFETY_PROTOCOLS>` section:

```
<TOOL_SAFETY_PROTOCOLS>
**Task-Aware File Operations:**
- **ALWAYS analyze task requirements first** - read what files are specified
- **If files are specified**: Use `cat specified_file.py` to examine them directly
- **If files are vague**: Use `ls -la` and project discovery commands
- **For large files**: Use `head -50 file` or `tail -50 file` to understand boundaries
- **Never assume**: Use `which command` to verify tool availability
- **Use only basic text tools**: Never use tree_sitter, AST parsers, or complex code analysis

**Smart Editing Approach:**
- Understand file structure before editing: `wc -l file` for size, `cat file` for content
- Provide draft changes with sufficient context for intelligent merging
- Use descriptive placeholder comments to indicate unchanged sections
- Focus on specific changes needed rather than complete file rewrites
- For large files, use start/end parameters to target specific line ranges

**Error Recovery:**
- If bash commands fail, use `pwd` and `ls` to understand current context
- Check file existence with `ls -la specific/path` before operations
- Use `find . -maxdepth 2 -type f` to discover files if structure is unclear
- If exploration goes wrong, refer back to task requirements for guidance

**Context Awareness:**
- **Before exploring**: Ask "Does the task specify files?" If YES, examine those files first
- **Before generic commands**: Ask "Is this exploration relevant to my specific task?"
- **Before assuming**: Check if files mentioned in task actually exist with `ls -la path`
</TOOL_SAFETY_PROTOCOLS>
