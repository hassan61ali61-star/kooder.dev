# Token Masking Investigation

## 🔍 **CRITICAL DISCOVERY**

**Database contains literal `"**********"` strings for OAuth tokens!**

User checked settings in database before new updates:
```json
{
  "deployment_tokens": {
    "notion": "**********",
    "vercel": "**********"
  }
}
```

**This is NOT logging masking - these are the ACTUAL stored values!**

---

## 📍 **Timeline of Bug Introduction**

1. **BEFORE Notion OAuth:** Vercel worked fine
2. **AFTER Notion OAuth:** BOTH Vercel and Notion tokens became `"**********"`

**User's Observation (100% Correct):**
> "this only happen when you added notion"

---

## 🔬 **Investigation Points**

### **Flow of a Token from OAuth to Database:**

```
1. OAuth Provider (Vercel/Notion)
   ↓ Returns access_token
   
2. oauth_handler.exchange_code_for_token()
   ↓ Extracts from JSON response
   
3. oauth.py callback route
   ↓ Gets token from token_data dict
   
4. settings.deployment_tokens[provider] = SecretStr(access_token)
   ↓ Wraps in SecretStr
   
5. settings_store.store(settings)
   ↓ Calls settings.model_dump(context={'expose_secrets': True})
   
6. Settings.deployment_tokens_serializer()
   ↓ Should call token.get_secret_value() when expose_secrets=True
   
7. Supabase database
   ✅ Should contain real token string
   ❌ ACTUALLY contains "**********"
```

---

## 🐛 **Possible Root Causes**

### **Theory A: OAuth Exchange Returns Masked Token**
**Likelihood:** Low  
**Reason:** OAuth providers don't return pre-masked tokens

**Evidence Needed:**
- `[TOKEN_EXCHANGE_DEBUG]` logs showing token length right after exchange

---

### **Theory B: Token Corrupted During Callback Processing**
**Likelihood:** Medium  
**Reason:** Something between exchange and database storage masks it

**Evidence Needed:**
- `[TOKEN_SAVE_DEBUG]` logs showing token before `SecretStr()` wrapping

---

### **Theory C: Serializer Not Using `expose_secrets`**
**Likelihood:** **HIGH** ⚠️  
**Reason:** Code says `expose_secrets=True` but database has masked values

**Evidence Needed:**
- `[SERIALIZER_DEBUG]` logs showing:
  - Is serializer even called?
  - What is `expose_secrets` value?
  - Which branch is taken (expose vs mask)?

**Code Locations:**
```python
# supabase_settings_store.py:183
settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})

# settings.py:130-133
elif expose_secrets:
    secret_value = token.get_secret_value()
    result[service] = secret_value
    logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: EXPOSED (length: {len(secret_value)})")
```

---

### **Theory D: Pydantic Not Calling Custom Serializer**
**Likelihood:** Medium  
**Reason:** Pydantic might be using default SecretStr serialization

**Evidence Needed:**
- If `[SERIALIZER_DEBUG]` logs DON'T appear → serializer not called
- Check if there are multiple Settings classes or serializer conflicts

---

### **Theory E: SecretStr Already Contains Masked Value**
**Likelihood:** Medium  
**Reason:** Token might be `"**********"` BEFORE being wrapped in SecretStr

**Evidence Needed:**
- `[TOKEN_SAVE_DEBUG]` showing token length = 10 before `SecretStr()` call

---

## 🧪 **Debug Logging Added**

### **1. OAuth Exchange Point** (`oauth.py:224-226`)
```python
access_token_raw = token_data.get('access_token')
logger.info(f"🔐 [TOKEN_EXCHANGE_DEBUG] access_token type from exchange: {type(access_token_raw)}")
logger.info(f"🔐 [TOKEN_EXCHANGE_DEBUG] access_token length from exchange: {len(access_token_raw)}")
```

**What This Shows:** Token value immediately after OAuth provider returns it

---

### **2. Before Database Save** (`oauth.py:238-242`)
```python
logger.info(f"🔐 [TOKEN_SAVE_DEBUG] Provider: {provider}")
logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token type: {type(access_token)}")
logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token length: {len(access_token)}")
logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token value (first 15): {access_token[:15]}")
logger.info(f"🔐 [TOKEN_SAVE_DEBUG] access_token value (last 10): {access_token[-10:]}")
```

**What This Shows:** Token value before being wrapped in `SecretStr()` and stored

---

### **3. Inside Serializer** (`settings.py:120-137`)
```python
logger.info(f"🔐 [SERIALIZER_DEBUG] deployment_tokens_serializer called")
logger.info(f"🔐 [SERIALIZER_DEBUG] context: {context}")
logger.info(f"🔐 [SERIALIZER_DEBUG] expose_secrets: {expose_secrets}")
logger.info(f"🔐 [SERIALIZER_DEBUG] tokens to serialize: {list(deployment_tokens.keys())}")

# For each token:
if expose_secrets:
    logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: EXPOSED (length: {len(secret_value)})")
else:
    logger.info(f"🔐 [SERIALIZER_DEBUG] {service}: MASKED (value: {masked})")
```

**What This Shows:** 
- Is the custom serializer being called?
- What is the context and expose_secrets value?
- Which branch is taken?
- What values are being returned?

---

## 📋 **Next Steps for User**

### **Step 1: Disconnect Both Providers**
Go to `/settings/mcp` and disconnect Vercel and Notion to clear bad tokens.

### **Step 2: Reconnect Vercel First**
1. Click "Connect" on Vercel
2. Complete OAuth flow
3. **Immediately check backend logs** for these log groups:

```
🔐 [TOKEN_EXCHANGE_DEBUG] access_token length from exchange: ???
🔐 [TOKEN_SAVE_DEBUG] access_token length: ???
🔐 [SERIALIZER_DEBUG] expose_secrets: ???
🔐 [SERIALIZER_DEBUG] vercel: EXPOSED/MASKED ???
```

### **Step 3: Reconnect Notion Second**
1. Click "Connect" on Notion
2. Complete OAuth flow
3. **Immediately check backend logs** for same log groups

### **Step 4: Share Complete Logs**
Send ALL logs from OAuth callback including:
- `[OAUTH_FLOW]` logs
- `[TOKEN_EXCHANGE_DEBUG]` logs
- `[TOKEN_SAVE_DEBUG]` logs  
- `[SERIALIZER_DEBUG]` logs

---

## 🎯 **What Each Log Will Tell Us**

| Log Shows | Diagnosis |
|-----------|-----------|
| Exchange length = 10 | OAuth provider returns masked (unlikely) |
| Exchange = 85, Save = 10 | Token corrupted between exchange and save |
| Save = 85, Serializer not called | Pydantic not using custom serializer |
| Save = 85, expose_secrets = False | Context not being passed correctly |
| Save = 85, expose_secrets = True, MASKED | Serializer logic bug |
| Save = 85, expose_secrets = True, EXPOSED | Token corrupted AFTER serializer |

---

## 📦 **Commits**

| Commit | Description |
|--------|-------------|
| `8a10f6c4` | Add TOKEN_EXCHANGE_DEBUG and TOKEN_SAVE_DEBUG logs |
| `b94ff7a8` | Add SERIALIZER_DEBUG logs to track masking |

**Branch:** `my-new-branch`

---

## ✅ **Expected Correct Flow**

When working properly, logs should show:

```
🔐 [TOKEN_EXCHANGE_DEBUG] access_token length from exchange: 85
🔐 [TOKEN_SAVE_DEBUG] access_token length: 85
🔐 [SERIALIZER_DEBUG] deployment_tokens_serializer called
🔐 [SERIALIZER_DEBUG] expose_secrets: True
🔐 [SERIALIZER_DEBUG] vercel: EXPOSED (length: 85)

✅ Database should contain real 85-character token
```

---

## 🚨 **Current Failure Mode**

What we're seeing now (when loading from database):

```
✅ Extracted deployment token for service: vercel
   Token type: <class 'str'>, Length: 10
   Token preview: **********...

❌ MCP Connection: Authorization: Bearer **********
❌ API Response: 401 Unauthorized
```

**Root Cause:** Database contains `"**********"` instead of real token.

**Next Goal:** Find WHERE and WHY tokens become `"**********"` during the OAuth callback flow.
