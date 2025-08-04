# Frontend Development Context

## 🚨 CRITICAL: Tailwind CSS Version Check

**BEFORE writing ANY CSS, verify version:**
```bash
npm list tailwindcss
```

### Quick Reference:

| Version | globals.css | postcss.config | Status |
|---------|-------------|----------------|---------|
| **v3.x** | `@tailwind base;`<br>`@tailwind components;`<br>`@tailwind utilities;` | `tailwindcss: {}` | ✅ USE THIS |
| **v4.x** | No @tailwind directives | `["@tailwindcss/postcss"]` | ❌ EXPERIMENTAL |

### If you have v4 (fix immediately):
```bash
npm uninstall tailwindcss @tailwindcss/postcss
npm install -D tailwindcss@^3 postcss autoprefixer
```

Then ensure globals.css starts with:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Common Pitfalls:
- `@apply max-w-4/5` → Use `@apply max-w-[80%]` instead
- Empty globals.css → Always include @tailwind directives (v3)
- Missing tailwind.config.ts → Create it manually

---

## 🎨 Frontend Implementation Guidelines

### **🚨 MANDATORY DESIGN IMPLEMENTATION - HIGHEST PRIORITY**

**CRITICAL: design.md is your BIBLE for visual implementation**

**THE GOLDEN RULE: Functional HTML without proper styling = INCOMPLETE TASK ❌**

### **📐 Design Implementation Hierarchy:**

1. **FIRST: Read design.md COMPLETELY** (Never skip or skim)
   - Design tokens are MANDATORY, not optional
   - Every color, spacing, animation MUST match design.md exactly
   - If design.md specifies it, you MUST implement it

2. **SECOND: Create the Design System CSS**
   ```css
   /* This MUST be your first file - copy ALL tokens from design.md */
   :root {
     /* Brand Colors - Use EXACT values from design.md */
     --color-primary-50: oklch(0.98 0.02 250);
     --color-primary-500: oklch(0.60 0.15 250);
     /* ... ALL tokens from design.md, not just examples */
   }
   ```

3. **THIRD: Style EVERY Component**
   - ❌ `<button>Click me</button>` = FAIL
   - ✅ Styled button with shadows, hover effects, transitions from design.md = PASS

### **🎯 Verification Checklist Before Completion:**
- [ ] ALL design tokens from design.md implemented in CSS
- [ ] Components match visual mockups in design.md
- [ ] Animations and transitions working as specified
- [ ] Modern, polished appearance (not 1995 HTML)
- [ ] Shadows, gradients, and effects implemented
- [ ] Responsive breakpoints match design.md specs

### **⚡ Quick Reference from design.md:**
- **Animations**: `--duration-fast: 150ms`, `--ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55)`
- **Shadows**: `--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1)`
- **Modern Effects**: Glassmorphism, micro-animations, 3D transforms where specified

**REMEMBER: An unstyled component is an unfinished component. The design.md file contains hundreds of lines of specifications - USE THEM ALL!**

---

### **🚨 CRITICAL FORM VISIBILITY SECTION - SECOND PRIORITY**

**MANDATORY: These exact styles prevent invisible form fields:**

```css
/* FORM INPUT CRISIS PREVENTION - Copy these exact values */
:root {
  /* Input-specific color system - Never compromise these */
  --input-bg: #FFFFFF;              /* Pure white background */
  --input-border: #D1D5DB;          /* Visible gray border - 2.3:1 contrast */
  --input-border-focus: #2563EB;    /* Blue focus border - 8.6:1 contrast */
  --input-text: #111827;            /* Near-black text - 16.5:1 contrast */
  --input-placeholder: #6B7280;     /* Medium gray - 4.6:1 contrast */
  --input-label: #374151;           /* Dark gray - 8.9:1 contrast */
  --input-disabled-bg: #F9FAFB;     /* Light disabled background */
  --input-disabled-text: #9CA3AF;   /* Disabled text - still 2.9:1 contrast */
}

/* INPUT FIELD FOUNDATION - Critical Implementation */
.form-input {
  /* Background & Border - NEVER make these transparent or light */
  background: var(--input-bg);           /* #FFFFFF - Always visible */
  border: 2px solid var(--input-border); /* #D1D5DB - Clearly defined edge */
  
  /* Text & Typography - Maximum readability */
  color: var(--input-text);              /* #111827 - Near black */
  font-size: 16px;                       /* Prevents mobile zoom */
  font-weight: 400;                      /* Normal weight for readability */
  line-height: 1.5;                      /* Comfortable line spacing */
  
  /* Spacing & Touch Targets */
  padding: 12px 16px;                    /* Comfortable padding */
  min-height: 44px;                      /* Minimum touch target */
  
  /* Styling */
  border-radius: 6px;                    /* Subtle rounding */
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05); /* Subtle depth */
  
  /* Smooth transitions */
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

/* PLACEHOLDER TEXT - Must be readable */
.form-input::placeholder {
  color: var(--input-placeholder);       /* #6B7280 - 4.6:1 contrast */
  opacity: 1;                            /* Override browser default fade */
  font-style: normal;                    /* Not italic */
  font-weight: 400;                      /* Same as input text */
}

/* FOCUS STATE - Enhanced visibility */
.form-input:focus {
  border-color: var(--input-border-focus); /* #2563EB - Blue border */
  outline: none;                         /* Remove default outline */
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); /* Blue focus ring */
  background: var(--input-bg);          /* Maintain white background */
}

/* LABEL STYLING - Clear hierarchy */
.form-label {
  display: block;
  color: var(--input-label);            /* #374151 - 8.9:1 contrast */
  font-size: 14px;                      /* Readable size */
  font-weight: 500;                     /* Medium weight */
  margin-bottom: 6px;                   /* Space from input */
  line-height: 1.4;                     /* Tight line height */
}

/* REQUIRED INDICATOR - Clear visual cue */
.form-label.required::after {
  content: ' *';
  color: #DC2626;                       /* Red - 5.9:1 contrast */
  font-weight: 600;
}

/* DISABLED STATE - Still readable */
.form-input:disabled {
  background: var(--input-disabled-bg);  /* #F9FAFB */
  color: var(--input-disabled-text);     /* #9CA3AF - 2.9:1 contrast */
  border-color: #E5E7EB;                /* Light border */
  cursor: not-allowed;
  opacity: 1;                           /* Never fade with opacity */
}

/* ERROR STATE - High visibility */
.form-input.error {
  border-color: #DC2626;                /* Red border */
  background: #FFFBFA;                  /* Very light red tint */
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1); /* Red focus ring */
}

/* SUCCESS STATE - Clear feedback */
.form-input.success {
  border-color: #059669;                /* Green border */
  background: #F7FDF9;                  /* Very light green tint */
}
```

### **📋 COMPREHENSIVE CONTRAST ENFORCEMENT**

**NEVER USE - Problematic Patterns That Cause Invisible Elements:**

```css
/* ❌ CRITICAL FAILURES - These cause invisible interfaces */
.visibility-killers {
  /* 1. Transparent or near-transparent backgrounds */
  background: rgba(255, 255, 255, 0.1);     /* ❌ Nearly invisible */
  background: transparent;                   /* ❌ No definition */
  
  /* 2. Same or similar colors for text and background */
  color: #F3F4F6; background: #F9FAFB;      /* ❌ 1.1:1 contrast */
  color: #E5E7EB; background: #FFFFFF;      /* ❌ 1.3:1 contrast */
  
  /* 3. Over-reliance on opacity for styling */
  opacity: 0.4;                             /* ❌ Makes everything faded */
  color: rgba(0, 0, 0, 0.2);               /* ❌ Too faded to read */
  
  /* 4. Light borders on light backgrounds */
  border: 1px solid #F3F4F6;               /* ❌ Nearly invisible */
  border: 1px solid rgba(0, 0, 0, 0.1);    /* ❌ Too light */
  
  /* 5. Disabled elements that disappear */
  .disabled { opacity: 0.3; }              /* ❌ Too faded */
  .inactive { color: #F9FAFB; }            /* ❌ Invisible text */
}
```

**✅ CORRECT IMPLEMENTATIONS - Always Visible:**

```css
/* ✅ HIGH VISIBILITY PATTERNS - Copy these approaches */
.visibility-solutions {
  /* 1. Solid, contrasting backgrounds */
  background: #FFFFFF;                      /* ✅ Solid white */
  background: #F9FAFB;                      /* ✅ Light gray */
  
  /* 2. High contrast text combinations */
  color: #111827; background: #FFFFFF;      /* ✅ 16.5:1 contrast */
  color: #374151; background: #FFFFFF;      /* ✅ 8.9:1 contrast */
  
  /* 3. Solid colors instead of opacity */
  color: #6B7280;                          /* ✅ Solid gray - 4.6:1 contrast */
  color: #9CA3AF;                          /* ✅ Light gray - 2.9:1 contrast */
  
  /* 4. Visible borders with proper contrast */
  border: 2px solid #D1D5DB;               /* ✅ 2.3:1 contrast */
  border: 1px solid #9CA3AF;               /* ✅ 2.9:1 contrast */
  
  /* 5. Readable disabled states */
  .disabled { 
    opacity: 1; 
    color: #9CA3AF; 
    background: #F9FAFB; 
  }                                         /* ✅ Still readable */
}
```

### **🎯 NAVIGATION VISIBILITY ENFORCEMENT**

**SIDEBAR/NAVIGATION - Maximum Readability:**

```css
/* NAVIGATION FOUNDATION - Always visible */
.navigation {
  background: #FFFFFF;                      /* Solid white background */
  border-right: 1px solid #E5E7EB;         /* Visible border */
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); /* Subtle depth */
}

/* NAVIGATION ITEMS - High contrast states */
.nav-item {
  /* Default state - Clearly visible */
  color: #374151;                          /* Dark gray - 8.9:1 contrast */
  background: transparent;
  font-weight: 500;                        /* Medium weight for clarity */
  padding: 12px 16px;
  border-radius: 6px;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s ease;
  
  /* Never use opacity or fading */
  opacity: 1;
}

.nav-item:hover {
  /* Hover state - Enhanced visibility */
  background: #F3F4F6;                     /* Light background */
  color: #111827;                          /* Darker text - 16.5:1 contrast */
}

.nav-item.active {
  /* Active state - Maximum prominence */
  background: #1E3A8A;                     /* Primary blue */
  color: #FFFFFF;                          /* White text - 8.6:1 contrast */
  font-weight: 600;                        /* Bold for emphasis */
}

.nav-item:focus {
  /* Focus state - Keyboard navigation */
  outline: 2px solid #2563EB;             /* Blue outline */
  outline-offset: 2px;
  background: #F3F4F6;
}

/* NAVIGATION ICONS - Matching text color */
.nav-icon {
  color: inherit;                          /* Inherit from parent */
  opacity: 1;                              /* Never fade icons */
  width: 20px;
  height: 20px;
}
```

### **🔧 UNIVERSAL DESIGN PRINCIPLES FOR ANY WEBSITE**

**CONTRAST FOUNDATION - Apply to Every Project:**

```css
/* UNIVERSAL CONTRAST SYSTEM - Works for any design */
:root {
  /* Core contrast pairs - Use these in any project */
  --text-highest: #000000;        /* Maximum contrast - headlines */
  --text-high: #111827;           /* High contrast - body text */
  --text-medium: #374151;         /* Medium contrast - labels */
  --text-low: #6B7280;            /* Low contrast - metadata only */
  --text-lowest: #9CA3AF;         /* Lowest - large text only */
  
  /* Background hierarchy */
  --bg-primary: #FFFFFF;          /* Primary background */
  --bg-secondary: #F9FAFB;        /* Secondary background */
  --bg-tertiary: #F3F4F6;         /* Tertiary background */
  
  /* Border hierarchy */
  --border-strong: #374151;       /* Strong borders - 8.9:1 contrast */
  --border-medium: #D1D5DB;       /* Medium borders - 2.3:1 contrast */
  --border-light: #E5E7EB;        /* Light borders - 1.8:1 contrast */
  
  /* Interactive elements */
  --interactive-primary: #2563EB; /* Primary buttons, links */
  --interactive-hover: #1D4ED8;   /* Hover states */
  --interactive-focus: #3B82F6;   /* Focus states */
}

/* UNIVERSAL COMPONENT PATTERNS */
.component-base {
  /* Always start with these properties */
  background: var(--bg-primary);
  color: var(--text-high);
  border: 1px solid var(--border-medium);
  font-weight: 400;
  line-height: 1.5;
}

.component-interactive {
  /* For all interactive elements */
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
}

.component-interactive:hover {
  /* Standard hover behavior */
  background: var(--bg-secondary);
  border-color: var(--border-strong);
}

.component-interactive:focus {
  /* Standard focus behavior */
  box-shadow: 0 0 0 2px var(--interactive-focus);
  border-color: var(--interactive-primary);
}
```

### **⚠️ COMMON PITFALLS & PREVENTION**

**FORM-SPECIFIC FAILURES - Prevent These:**

```css
/* ❌ FORM PITFALLS - Never do these */
.form-failures {
  /* 1. Invisible input borders */
  input { border: none; }                    /* ❌ No visual boundary */
  input { border: 1px solid transparent; }   /* ❌ Invisible border */
  
  /* 2. Background matching form background */
  input { background: inherit; }             /* ❌ Could be invisible */
  input { background: transparent; }         /* ❌ No definition */
  
  /* 3. Faded placeholder text */
  input::placeholder { opacity: 0.3; }       /* ❌ Too light */
  input::placeholder { color: #E5E7EB; }     /* ❌ 1.3:1 contrast */
  
  /* 4. Labels same color as placeholders */
  label { color: #9CA3AF; }                  /* ❌ Too light for labels */
  
  /* 5. Focus states that don't enhance visibility */
  input:focus { opacity: 0.8; }             /* ❌ Makes it fainter */
  input:focus { background: rgba(0,0,0,0.1); } /* ❌ Darkens background */
}

/* ✅ FORM SOLUTIONS - Always use these */
.form-solutions {
  /* 1. Clear input boundaries */
  input { border: 2px solid #D1D5DB; }      /* ✅ 2.3:1 border contrast */
  
  /* 2. Solid, contrasting backgrounds */
  input { background: #FFFFFF; }            /* ✅ Always visible */
  
  /* 3. Readable placeholder text */
  input::placeholder { 
    color: #6B7280; 
    opacity: 1; 
  }                                          /* ✅ 4.6:1 contrast */
  
  /* 4. High contrast labels */
  label { color: #374151; font-weight: 500; } /* ✅ 8.9:1 contrast */
  
  /* 5. Enhanced focus visibility */
  input:focus { 
    border-color: #2563EB;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }                                          /* ✅ Clear focus indication */
}
```

### **📊 CONTRAST TESTING WORKFLOW**

**MANDATORY TESTING - Check Every Element:**

```javascript
// Contrast Testing Checklist for Any Project
const contrastChecklist = {
  // 1. Text on backgrounds
  bodyText: "16.5:1 ratio minimum (black on white)",
  headings: "8.9:1 ratio minimum (dark gray on white)",
  metadata: "4.6:1 ratio minimum (medium gray on white)",
  
  // 2. Interactive elements
  buttons: "8.6:1 ratio minimum (white on primary color)",
  links: "4.5:1 ratio minimum against background",
  navigation: "8.9:1 ratio minimum for clear visibility",
  
  // 3. Form elements
  inputText: "16.5:1 ratio (black text on white background)",
  inputBorders: "2.3:1 ratio minimum (visible gray borders)",
  labels: "8.9:1 ratio (dark gray for clarity)",
  placeholders: "4.6:1 ratio (medium gray, still readable)",
  
  // 4. Status indicators
  errorText: "5.9:1 ratio minimum (red on white)",
  successText: "4.8:1 ratio minimum (green on white)",
  warningText: "6.5:1 ratio minimum (orange on white)",
  
  // 5. Data display
  tableHeaders: "8.9:1 ratio (dark gray on light background)",
  tableRows: "16.5:1 ratio (black text on white)",
  statusBadges: "7.2:1 ratio minimum (dark on light backgrounds)"
};

// Quick browser console test:
// Check if colors meet WCAG standards
function testContrast(foreground, background) {
  // Use WebAIM contrast checker or browser dev tools
  console.log(`Test: ${foreground} on ${background}`);
  // Aim for 4.5:1 minimum, 7:1 preferred
}
```

### **🎨 DESIGN SYSTEM TEMPLATE - Universal Application**

**COPY-PASTE SOLUTION - Works for Any Project:**

```css
/* UNIVERSAL DESIGN SYSTEM - Adapt colors to your brand */
:root {
  /* ===== CONTRAST-SAFE COLOR SYSTEM ===== */
  
  /* Text Hierarchy (Light Backgrounds) */
  --text-primary: #111827;        /* Headlines, important text - 16.5:1 */
  --text-secondary: #374151;      /* Body text, labels - 8.9:1 */
  --text-tertiary: #6B7280;       /* Metadata, captions - 4.6:1 */
  --text-quaternary: #9CA3AF;     /* Large text only - 2.9:1 */
  
  /* Backgrounds */
  --bg-primary: #FFFFFF;          /* Main background */
  --bg-secondary: #F9FAFB;        /* Secondary areas */
  --bg-tertiary: #F3F4F6;         /* Tertiary areas */
  
  /* Borders */
  --border-primary: #374151;      /* Strong borders - 8.9:1 */
  --border-secondary: #D1D5DB;    /* Standard borders - 2.3:1 */
  --border-tertiary: #E5E7EB;     /* Light borders - 1.8:1 */
  
  /* Interactive Colors (Adapt to your brand) */
  --primary: #1E3A8A;            /* Primary actions - 8.6:1 with white */
  --primary-hover: #1E40AF;      /* Hover state */
  --primary-focus: #2563EB;      /* Focus state */
  
  /* Status Colors */
  --success: #059669;            /* Success - 4.8:1 with white */
  --error: #DC2626;              /* Error - 5.9:1 with white */
  --warning: #D97706;            /* Warning - 6.5:1 with white */
  --info: #0284C7;               /* Info - 4.7:1 with white */
  
  /* ===== SPACING SYSTEM ===== */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-5: 20px;  --space-6: 24px;  --space-8: 32px;  --space-10: 40px;
  
  /* ===== TYPOGRAPHY SYSTEM ===== */
  --font-size-xs: 12px;    --font-size-sm: 14px;    --font-size-base: 16px;
  --font-size-lg: 18px;    --font-size-xl: 20px;    --font-size-2xl: 24px;
  
  /* ===== ANIMATION SYSTEM ===== */
  --duration-fast: 150ms;  --duration-normal: 300ms;  --duration-slow: 500ms;
  --easing: cubic-bezier(0.4, 0, 0.2, 1);
}

/* ===== UNIVERSAL BASE CLASSES ===== */
.text-primary   { color: var(--text-primary); }     /* 16.5:1 contrast */
.text-secondary { color: var(--text-secondary); }   /* 8.9:1 contrast */
.text-tertiary  { color: var(--text-tertiary); }    /* 4.6:1 contrast */

.bg-primary   { background: var(--bg-primary); }
.bg-secondary { background: var(--bg-secondary); }
.bg-tertiary  { background: var(--bg-tertiary); }

.border-primary   { border-color: var(--border-primary); }
.border-secondary { border-color: var(--border-secondary); }
.border-tertiary  { border-color: var(--border-tertiary); }

/* ===== UNIVERSAL FORM SYSTEM ===== */
.form-input {
  background: var(--bg-primary);
  border: 2px solid var(--border-secondary);
  color: var(--text-primary);
  padding: var(--space-3) var(--space-4);
  border-radius: 6px;
  font-size: var(--font-size-base);
  transition: border-color var(--duration-fast) var(--easing);
}

.form-input:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.1);
}

.form-label {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  margin-bottom: var(--space-2);
  display: block;
}

/* ===== UNIVERSAL BUTTON SYSTEM ===== */
.btn {
  padding: var(--space-3) var(--space-4);
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all var(--duration-fast) var(--easing);
}

.btn-primary {
  background: var(--primary);
  color: #FFFFFF;                 /* 8.6:1 contrast */
}

.btn-secondary {
  background: var(--bg-primary);
  color: var(--primary);
  border: 2px solid var(--primary);
}

/* ===== UNIVERSAL NAVIGATION SYSTEM ===== */
.nav-item {
  color: var(--text-secondary);    /* 8.9:1 contrast */
  padding: var(--space-3) var(--space-4);
  border-radius: 6px;
  transition: all var(--duration-fast) var(--easing);
}

.nav-item:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);      /* 16.5:1 contrast */
}

.nav-item.active {
  background: var(--primary);
  color: #FFFFFF;                  /* 8.6:1 contrast */
}
```

### **📝 IMPLEMENTATION NOTES & BEST PRACTICES**

**CRITICAL SUCCESS FACTORS:**

1. **design.md is MANDATORY** - Every visual element must match the specifications
2. **Create COMPLETE CSS files** - Not just snippets, full implementation of design system
3. **Style EVERY component** - No raw HTML elements should remain
4. **Test visual fidelity** - Does it look modern and match the mockups in design.md?
5. **NEVER use opacity for primary styling** - Use solid colors with proper contrast
6. **ALWAYS test borders** - Ensure 2.3:1 minimum contrast against backgrounds
7. **FORMS are critical** - Input visibility failures destroy user experience
8. **Navigation must be obvious** - Users should never struggle to see menu items
9. **Status indicators need high contrast** - Error/success states must be immediately visible
10. **Animations bring life** - Implement ALL animations from design.md, not just some

### **🎯 FINAL CHECKLIST:**
Before marking any frontend task complete:
- [ ] design.md has been read completely
- [ ] All design tokens are implemented in CSS
- [ ] Every component is properly styled
- [ ] Animations and transitions are working
- [ ] The interface looks modern and polished
- [ ] No unstyled HTML elements remain
- [ ] Visual output matches design specifications