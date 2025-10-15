# Deep Analysis of Token Storage Issue

## Critical Observations from User's Logs

### 1. **BEFORE Reconnection - Token was MASKED in Database**
```
"deployment_tokens": {
    "vercel": "**********"
}
```

### 2. **Session Init Logs (BEFORE reconnection)**
```
02:56:42 - Token type: <class 'str'>, Length: 10
02:56:42 - Token preview: **********...**********
02:56:42 - Added Vercel MCP server with OAuth token (length: 10)
```

**KEY FINDING**: The token retrieved from database was literally `"**********"` (10 characters)!

### 3. **AFTER Reconnection - Real Token in Database**
```
"deployment_tokens": {
    "vercel": "vci_7f93qMV204B1i86v0YcNPkL3IRckosfdAEyw9iz4zfQEKOeR5V282S4r"
}
```

### 4. **Serializer Debug During OAuth Storage**
```
02:59:08 - 🔐 [SERIALIZER_DEBUG] context: {'expose_secrets': True}
02:59:08 - 🔐 [SERIALIZER_DEBUG] expose_secrets: True
02:59:08 - 🔐 [SERIALIZER_DEBUG] vercel: EXPOSED (length: 60)
```

**This shows the serializer IS working correctly during OAuth callback!**

### 5. **Serializer Debug During GET Request**
```
02:59:11 - 🔐 [SERIALIZER_DEBUG] context: None
02:59:11 - 🔐 [SERIALIZER_DEBUG] expose_secrets: None
02:59:11 - 🔐 [SERIALIZER_DEBUG] vercel: MASKED (value: **********)
```

**This is expected - GET responses should mask tokens.**

---

## The Real Question: HOW Did `"**********"` Get Into the Database Originally?

### Theory A: Old Code Path (BEFORE Sep 19 Fix)
The user had tokens stored BEFORE commit `3098b6f5` (Sep 19) which fixed the serializer.

**Timeline:**
- Sep 19: Bug fixed in `3098b6f5`
- Oct 11: OAuth system added (`9a35bd3a`)
- Oct 15: Notion added (`217ffb13`)
- User claim: "before I saw vercel token in the settings without *****"

### Theory B: Settings GET Response Confusion
User saw real tokens in **frontend GET response** (which should have been masked).

This would indicate:
1. User connected Vercel at some point
2. GET endpoint showed real token (BUG!)
3. Later, token became `"**********"` in database somehow

### Theory C: Token Re-Save Bug
Something triggered a re-save of settings WITHOUT `expose_secrets=True`, causing real tokens to be overwritten with `"**********"`.

**Possible triggers:**
- Updating another setting field
- Session initialization
- Settings reload/refresh

---

## Critical Evidence: User's Statement

> "in supbase settings I saw it with real toekn now I see it with ***"

This is **DEFINITIVE**: The database ACTUALLY contained real tokens, then LATER contained `"**********"`.

This means:
1. Initial OAuth storage worked (real token saved)
2. Something LATER overwrote it with `"**********"`

---

## Where Could Re-Save Happen?

### Suspect 1: Settings UPDATE endpoint
```python
# openhands/server/routes/settings.py
@app.post('/api/settings')
async def update_settings(...)
```

If user updates ANY setting (language, agent, etc.), does it re-save deployment_tokens?

### Suspect 2: Settings LOAD/INIT
When settings are loaded from database and then re-saved for some reason?

### Suspect 3: Model Validation
Pydantic field validators might be re-serializing tokens during validation?

---

## Next Steps: Find the Re-Save Bug

1. **Search for all places that call `settings_store.store()`**
2. **Check if any don't use `expose_secrets=True`**
3. **Check if settings UPDATE endpoint preserves deployment_tokens**
4. **Check if there's any background task that re-saves settings**

