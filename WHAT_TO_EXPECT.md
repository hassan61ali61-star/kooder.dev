# What To Expect When You Test

## When You Navigate to `/settings/agent-config`

### First View
You'll see a clean, modern interface with:

1. **Header Section**
   - Large "Agent Configuration" title
   - On the right: Status badges showing "12 agents • 2 need setup"
   - Color-coded dots (blue for agents, yellow for those needing setup)

2. **Tab Navigation**
   - Two tabs: "Unified Configuration" and "Individual Agents"
   - Active tab has a blue underline
   - Clean border separator below tabs

3. **Default Tab: Unified Configuration**
   - Blue info banner explaining "Quick Setup"
   - Split into two panels:
     - Left (60%): Configuration form
     - Right (40%): Live preview of affected agents

### Colors You'll See
- Very dark backgrounds (almost black with subtle blue tint)
- Gray-800 for input fields and dropdowns
- Blue (#00a7fd) for active states and accents
- White/light gray text on dark backgrounds
- Green for success indicators
- Yellow for warnings

---

## Unified Configuration Tab

### What You'll See

**Info Banner (Top):**
- Light blue circular icon background
- "Quick Setup" title
- Explanatory text about bulk configuration

**Left Panel - Default Configuration:**
- Four form fields stacked vertically:
  1. **PROVIDER** - Dropdown (Anthropic, OpenAI, Google, Ollama)
  2. **MODEL** - Dropdown (models for selected provider)
  3. **REASONING LEVEL** - Three button segment (Low, Medium, High)
  4. **API KEY** - Password input with eye icon toggle

**Right Panel - Affected Agents:**
- "Affected Agents" title
- Summary line: "5 will be updated • 1 skipped"
- List of agent cards showing:
  - Agent icon (colored background)
  - Agent name
  - Description or status
  - Status icon (✓ checkmark, NEW badge, or − minus)

### Interactions

**When you select a provider:**
- Model dropdown updates automatically
- API key field updates to show that provider's key

**When you change reasoning level:**
- Button background changes to blue with border
- Other buttons return to gray

**When you toggle API key visibility:**
- Eye icon switches to eye-off
- Password dots change to actual text

**When you scroll the affected agents:**
- List scrolls smoothly
- Shows "6 of 12 agents shown" at bottom

---

## Individual Agents Tab

### What You'll See

**Info Banner:**
- Teal/cyan colored accent
- 🧩 emoji icon
- "Individual Configuration" title
- Explanatory text

**Agent Cards Grid:**
- 3 columns on desktop (2 on tablet, 1 on mobile)
- Each card shows:
  - Large gradient icon (top left)
  - Agent name and description
  - Toggle switch (top right)
  - Three form controls:
    - Provider dropdown
    - Model dropdown
    - Reasoning buttons (Low/Med/High)
  - "Advanced Settings" text button

### Card States

**Configured Agent (Toggle ON):**
- All fields are grayed out
- Toggle is blue and on the right
- Shows "Using default model" message

**Configured Agent (Toggle OFF):**
- All fields are active and editable
- Dropdown values can be changed
- Reasoning buttons are interactive

**Unconfigured Agent:**
- Center content shows:
  - Large circular icon
  - "Not Configured" text
  - "Click to set up" subtitle
  - Blue "Configure Agent" button

**Disabled Agent:**
- Entire card is grayed out (opacity 60%)
- All fields disabled
- Shows "Disabled" text

### Interactions

**When you hover over a card:**
- Card lifts slightly (moves up 2px)
- Shadow appears beneath it
- Smooth animation

**When you click the toggle:**
- Switch slides left/right
- Color changes (blue when on, gray when off)
- Form fields enable/disable

**When you change a dropdown:**
- If you change provider, model updates automatically
- Visual feedback on focus (blue border)

**When you click "Advanced Settings":**
- Button background changes on hover
- (Functionality depends on your implementation)

---

## Action Bar (Bottom)

### What You'll See
- Sticky bar at the bottom of the page
- Slightly transparent background with blur
- Left side: Status indicator
  - Dot (pulsing yellow if warnings, solid green if ready)
  - Text message
- Right side: Two buttons
  - "Reset" (secondary style)
  - "Save All Changes" (primary blue)

### Status Messages

**When you have missing API keys:**
- Yellow pulsing dot
- "Missing API keys for: Anthropic, OpenAI"

**When configuration is ready:**
- Green solid dot
- "Configuration is ready"

**When saving:**
- Button text changes to "Saving..."
- Button is disabled

### Interactions

**When you click Reset:**
- Modal pops up
- "Reset Configuration?" title
- Confirmation message
- Two buttons: "Cancel" and "Reset"

**When you click Save:**
- If API keys are missing, shows browser confirm dialog
- Otherwise saves immediately
- Shows "Saving..." state

---

## What You WON'T See Anymore

### Removed Elements
- ❌ Old emoji-based mode toggle buttons (🎯 🔧)
- ❌ Stats cards in a separate box (Total Agents, Models Used, API Keys Required)
- ❌ "Agent Overview" section in unified mode with disabled toggle switches
- ❌ Separate "Required API Keys" section with 3-column grid
- ❌ Nested expansion states in agent cards
- ❌ Neutral-colored backgrounds (neutral-800, neutral-900)

### Changed Elements
- Navigation changed from buttons to tabs
- Stats moved to header as badges
- API keys now inline with configuration panels
- Agent cards show controls immediately (no expansion)

---

## Color Theme Match

Your app's theme is very dark with blue tints. The redesign matches:

### Backgrounds
- Main: Almost black (`#0f0f10`)
- Cards: Slightly lighter (`#141517`)  
- Inputs: Dark gray (`#1a1c1e`)

### Borders
- Subtle gray borders (`#292a2e`)
- Focus state: Blue (#00a7fd)

### Text
- Primary: Near white (`#f8f8f8`)
- Secondary: Medium gray (`#9ca3af`)
- Labels: Light gray (`#d1d5db`)

### Accents
- Primary: Blue (`#00a7fd`)
- Success: Green (`#10b981`)
- Warning: Yellow (`#fbbf24`)
- Info: Cyan/Teal (`#00e7c1`)

---

## Expected Performance

### Load Time
- Should load instantly (no additional assets)
- Same performance as before

### Animations
- All hover effects are smooth (200ms)
- GPU-accelerated transforms
- No janky animations

### Responsiveness
- Should work on all screen sizes
- Touch-friendly on mobile/tablet

---

## Common Questions

**Q: Will my existing configurations load?**
A: Yes! All data compatibility is maintained.

**Q: Can I switch back to the old design?**
A: Yes, backup files are saved. Just restore from `.backup` or `.old` files.

**Q: Will save/load work the same?**
A: Yes, all backend API calls are unchanged.

**Q: Do I need to change my backend?**
A: No, the component uses the same props and API.

**Q: What if I see errors?**
A: Check the browser console. The component has the same TypeScript types as before.

---

## Testing Checklist

When you test, try:

- [ ] Switch between tabs
- [ ] Change provider in unified mode
- [ ] Watch affected agents update
- [ ] Toggle API key visibility
- [ ] Switch to individual agents tab
- [ ] Hover over agent cards (see lift effect)
- [ ] Toggle agent switches
- [ ] Change dropdowns in agent cards
- [ ] Click advanced settings
- [ ] Scroll through agent cards
- [ ] Click save (check console for API call)
- [ ] Click reset (see modal)
- [ ] Resize window (test responsive)
- [ ] Use keyboard navigation (tab through fields)

---

## If Something Looks Wrong

### Colors don't match?
- Check your tailwind config includes the color definitions
- Verify dark mode is active

### Layout broken?
- Check browser console for TypeScript errors
- Verify all imports are correct

### Functionality not working?
- Check if props are passed correctly from parent route
- Verify backend endpoints are responding

### Need to revert?
```bash
cd /workspace/kooder.dev/frontend/src/components/features/agent-config
mv agent-configuration.tsx agent-configuration-new.tsx
mv agent-configuration.tsx.backup agent-configuration.tsx
```

---

## Support Files

- **Design Spec**: `/workspace/design.md`
- **Summary**: `/workspace/kooder.dev/AGENT_CONFIG_REDESIGN_SUMMARY.md`
- **Visual Changes**: `/workspace/kooder.dev/VISUAL_CHANGES.md`
- **Interactive Demo**: `/workspace/demo-combined.html`
- **Backup**: `agent-configuration.tsx.backup`

Enjoy your beautifully redesigned Agent Configuration! 🎨✨
