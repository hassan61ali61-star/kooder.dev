# App Verification & Running Guide

## 1. Start App
```bash
npm install  # if needed
npm run dev -- --port [PROVIDED_PORT] > server.log 2>&1 &
echo $! > app.pid  # Save process ID for management
# App runs in background, logs go to server.log
```

## 2. Server Management Decision Tree

### 🚀 TURBO MODE DETECTION (Next.js, Vite, etc.)
**Check if app has live updates:**
```bash
grep -E "(Turbopack|Vite|Fast Refresh|HMR)" server.log
```

**IF TURBO MODE ACTIVE (Turbopack/Vite/HMR):**
- ✅ **NEVER RESTART** for code changes - they auto-reload!
- ✅ Fix syntax errors in files directly
- ✅ Fix missing imports/components in place
- ❌ **DON'T KILL PROCESS** unless port conflict or crash

**IF NO TURBO MODE:**
- May need restart after fixes
- Follow traditional fix → stop → start cycle

## 3. Port Conflict Resolution
**ONLY if "address already in use" error:**
```bash
# Method 1: Kill by PID (if saved)
kill -9 $(cat app.pid) 2>/dev/null || true

# Method 2: Find and kill by port
lsof -ti:$PORT | xargs kill -9 2>/dev/null || true
# OR
fuser -k $PORT/tcp 2>/dev/null || true

# Method 3: If all else fails, use PORT+1
PORT=$((PORT + 1))
npm run dev -- --port $PORT > server.log 2>&1 &
```

## 4. Fix Strategies by Error Type

### For Turbo-Enabled Apps (Keep Running):
| Error Type | Fix Strategy | Restart Needed? |
|------------|--------------|-----------------|
| Syntax errors in .tsx/.ts | Edit files directly | ❌ NO |
| Missing imports | Add imports to files | ❌ NO |
| Component not found | Create component file | ❌ NO |
| CSS/Tailwind errors | Fix in config/files | ❌ NO |

### When Restart IS Required:
- Package.json changes (new dependencies)
- .env file changes
- Next.config.js modifications
- Port conflicts that can't be resolved
- Complete server crash (process died)

## 5. Smart Error Handling
```bash
# Check if fix requires restart
if grep -q "Turbopack\|Fast Refresh" server.log; then
    echo "🚀 TURBO MODE: Fixing without restart..."
    # Apply fixes to files
    # Changes will auto-reload!
else
    echo "📦 Standard mode: May need restart after fixes"
fi
```

## 6. Success Criteria
```
## Verification Complete ✅
- **RUNNING**: Port [PROVIDED_PORT] 
- **TURBO MODE**: [Yes/No - affects fix strategy]
- **CURL TESTS**: ✅ All routes return 200
- **AUTO-FIXES**: [Applied without restart if turbo]
- **LIVE UPDATES**: [Enabled/Disabled]
```

## Critical Rules
- **DETECT TURBO MODE FIRST** - This determines your strategy
- **PREFER LIVE FIXES** - If turbo mode active, fix in place
- **RESTART ONLY WHEN NECESSARY** - See restart required list
- **PORT FLEXIBILITY** - Use PORT+1 if original port stuck
- **SAVE PROCESS INFO** - Store PID for reliable management