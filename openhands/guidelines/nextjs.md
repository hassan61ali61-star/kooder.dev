# Essential Next.js Initialization Context

## 🚨 CRITICAL: Tailwind Version Warning

**Next.js may install Tailwind v4 (experimental). Always use v3 for production.**

### Post-Creation Verification (MANDATORY):
```bash
# 1. Check version immediately after create-next-app
npm list tailwindcss

# 2. If shows 4.x.x, fix it:
npm uninstall tailwindcss @tailwindcss/postcss
npm install -D tailwindcss@^3 postcss autoprefixer

# 3. Fix postcss.config.mjs:
echo 'export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};' > postcss.config.mjs

# 4. Ensure globals.css starts with:
# @tailwind base;
# @tailwind components;
# @tailwind utilities;
```

**Red flags in package.json:**
- `"@tailwindcss/postcss"` → You have v4, fix immediately
- `"tailwindcss": "^4"` → Wrong version

---

## 🔴 CRITICAL: Package Version Compatibility 

**Root Problem:** Mixing incompatible package versions causes cascading build failures.

**✅ CORE PRINCIPLES:**

1. **Avoid alpha/beta packages in production**
   - Check package versions: if you see `@4.x` and it's marked as `alpha/beta`, use the latest stable instead
   - Example: `tailwindcss@4.x` is alpha → use `tailwindcss@3.x` (stable)

2. **Keep CSS framework ecosystems consistent**
   - If using PostCSS: ensure all plugins are compatible with your PostCSS version
   - If using CSS framework: check their docs for compatible PostCSS setup

3. **CSS import order matters**
   - `@import` statements must come before any other CSS rules
   - Framework directives (like `@tailwind`) come after imports

**Quick Diagnostic:**
```bash
npm ls | grep -E "(alpha|beta|rc)" # Check for unstable packages
```

This approach works for any CSS framework, not just Tailwind.

## 📝 NOTE: Command Decision Tree

**Task mentions UI/styling/design/components?** → Add `--tailwind`
**Task is backend/API/logic only?** → No `--tailwind`

**Base command:**
```bash
yes | npx create-next-app@latest PROJECT_NAME --typescript --eslint --app --src-dir --import-alias @/*
```

**With styling (UI tasks):**
```bash
yes | npx create-next-app@latest PROJECT_NAME --typescript --tailwind --eslint --app --src-dir --import-alias @/*
```

Replace `PROJECT_NAME` with actual project name from task.

## 🔴 CRITICAL: Always Enable Turbo Mode

**Root Problem:** Default Next.js runs slower without Turbo

**✅ ALWAYS add turbo flag to dev command:**

```bash
# Update package.json dev script:
npm pkg set scripts.dev="next dev --turbo"
```

## 📝 NOTE: Tailwind Setup
**CRITICAL: tailwind.config.ts is NEVER created with automated setup**
- `yes | npx create-next-app --tailwind` installs Tailwind packages but NEVER creates `tailwind.config.ts`
- **DO NOT check if file exists** - it will not exist
- **IMMEDIATELY create the file** after project creation without any verification checks

**MANDATORY ACTION after any `--tailwind` project:**
Create tailwind.config.ts with standard Next.js configuration appropriate for the project structure

## 📋 Setup Checklist
After creating project with --tailwind:
- [ ] Verify Tailwind is v3.x (`npm list tailwindcss`)
- [ ] Create tailwind.config.ts (won't exist by default)
- [ ] Check globals.css has @tailwind directives
- [ ] Test with `className="bg-blue-500"`
- [ ] Enable turbo in dev script