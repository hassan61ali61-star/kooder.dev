
REFERENCE EXAMPLE:
The following shows the expected comprehensiveness and structure. This is for REFERENCE ONLY - do not copy specific design decisions, technologies, or implementation details:-
```
# AI Productivity Tool - Professional Design System

## Project Overview
- **Project Type**: Full-stack AI productivity application
- **Framework**: Next.js with TypeScript and React
- **Styling Approach**: Tailwind CSS with custom dark theme
- **Animation Library**: Framer Motion for advanced interactions
- **Target Audience**: Business professionals, entrepreneurs, knowledge workers
- **Key Requirements**: Dark mode, professional aesthetics, smooth animations, production-ready
- **User Journey**: Value demonstration → Trial experience → Account creation → Full workspace access

### Authentication Strategy
- **Pattern**: Value-First with Progressive Engagement
- **Justification**: AI productivity tools benefit from demonstrating value before requiring commitment. Users need to understand AI capabilities and see results before investing time in account creation.
- **Public Features**: 
  - Landing page with interactive AI demos
  - Feature showcase with live examples  
  - Limited AI tool trials (3 uses without account)
  - Pricing and testimonials
- **Protected Features**: 
  - Full workspace access
  - Unlimited AI tool usage
  - Project management and history
  - Team collaboration features
  - Advanced AI model access
- **Onboarding Flow**: Demo interaction → Trial usage → Value realization → Account creation → Workspace onboarding

## User Experience Strategy

### First-Time User Flow
1. **Landing**: Compelling hero with AI demo widget that works immediately
2. **Exploration**: Interactive feature showcase with real AI responses
3. **Trial**: Allow 3 AI interactions without signup to demonstrate value
4. **Conversion**: Natural progression when users hit usage limits or want to save work
5. **Onboarding**: Guided workspace setup with AI assistance

### Key UX Decisions
- **Why Value-First**: AI tools are complex; users need to experience the magic before committing
- **Friction Reduction**: Immediate access to core AI functionality builds trust and engagement
- **Progressive Disclosure**: Advanced features revealed as users become more engaged
- **Trust Building**: Professional design, security indicators, and transparent AI capabilities

## Layout Design

### Landing Page (Value-First Experience)
```
┌──────────────────────────────────────────────────────────────┐
│ Header: [AI Productivity] [Features] [Pricing] [Try Free] [Login] │
├──────────────────────────────────────────────────────────────┤
│                         Hero Section                          │
│    Supercharge Your Productivity with AI                     │
│         [Interactive AI Demo Widget - Works Instantly]        │
│              ┌─────────────────────────────┐                │
│              │ "Summarize this report..." │                │  
│              │ [AI generates response]     │ ← Live demo    │
│              └─────────────────────────────┘                │
│           [Start Free Trial] [See All Features]              │
├──────────────────────────────────────────────────────────────┤
│                    AI Tools Showcase                         │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│ │📝 Smart     │ │🧠 Content   │ │📊 Data      │           │
│ │   Writing   │ │   Generator │ │   Analyzer  │ ← Hover   │
│ │   ● Live    │ │   ● Live    │ │   ● Live    │   effects │
│ │     Demo    │ │     Demo    │ │     Demo    │           │
│ └─────────────┘ └─────────────┘ └─────────────┘           │
├──────────────────────────────────────────────────────────────┤
│                    Social Proof Section                      │
│  "10,000+ professionals boosting productivity"               │
│  [Customer logos with subtle animation]                      │
│  ⭐⭐⭐⭐⭐ 4.9/5 from 2,847 reviews                        │
├──────────────────────────────────────────────────────────────┤
│                Interactive Feature Demo                      │
│        ┌─────────────────────────────────┐                │
│        │  Try AI Assistant (No Signup)   │ ← Key CTA      │
│        │  3 free interactions to explore │                 │
│        │  [Start Chatting with AI]       │                 │
│        └─────────────────────────────────┘                │
├──────────────────────────────────────────────────────────────┤
│                    Pricing Section                           │
│     Free Trial → Professional → Team                        │
│     [Start Free] [Choose Plan] [Contact Sales]              │
└──────────────────────────────────────────────────────────────┘
```

### Authentication Flow (Contextual)
```
┌──────────────────────────────────────────────────────────────┐
│                    Upgrade Modal                             │
│    🚀 You've experienced the power of AI!                   │
│                                                              │
│    Save your work and unlock full access:                   │
│    ✓ Unlimited AI interactions                              │
│    ✓ Project history and organization                       │
│    ✓ Advanced AI models                                     │
│    ✓ Team collaboration                                     │
│                                                              │
│    ┌─────────────────────────────────────────────────────┐ │
│    │ Email: [________________________] │                  │
│    │ [Continue with Email]              │ ← Minimal form  │
│    │ ──────────── or ────────────       │                 │
│    │ [𝕏] [GitHub] [Google] [Apple]      │ ← Social login │
│    └─────────────────────────────────────────────────────┘ │
│                                                              │
│    🔒 Enterprise-grade security • Cancel anytime           │
│    [Continue as Guest] [Close]                              │
└──────────────────────────────────────────────────────────────┘
```

### Workspace/Dashboard (Post-Authentication)
```
┌──────────────────────────────────────────────────────────────┐
│ ┌─────────────┐ AI Productivity Workspace    [⚙️] [👤]    │
│ │   🤖 AI     │                                              │
│ │ Productivity│ ┌──────────────────────────────────────────┐ │
│ │             │ │           Quick Actions                  │ │
│ │ ● Dashboard │ │ ┌────────┐ ┌────────┐ ┌────────┐      │ │
│ │ ● Projects  │ │ │📝 Write │ │🧠 Ideas │ │📊 Data │      │ │
│ │ ● AI Tools  │ │ │Content  │ │Generate │ │Analyze │ ← Animated│
│ │ ● History   │ │ └────────┘ └────────┘ └────────┘  tiles │ │
│ │ ● Settings  │ │                                          │ │
│ │             │ ├──────────────────────────────────────────┤ │
│ │ 📊 Usage    │ │              Recent Projects             │ │
│ │ ├─ 847/1000 │ │ ┌─────────────────────────────────────┐ │ │
│ │ └─ tokens   │ │ │ Marketing Campaign Brief             │ │ │
│ └─────────────┘ │ │ Updated 2 hours ago          [Open] │ │ │
│                 │ └─────────────────────────────────────┘ │ │
│                 │ ┌─────────────────────────────────────┐ │ │
│                 │ │ Data Analysis Report                │ │ │
│                 │ │ Updated yesterday           [Open] │ │ │
│                 │ └─────────────────────────────────────┘ │ │
│                 ├──────────────────────────────────────────┤ │
│                 │              AI Assistant               │ │
│                 │ ┌─────────────────────────────────────┐ │ │
│                 │ │ How can I help boost your           │ │ │
│                 │ │ productivity today?                 │ │ │
│                 │ │                                     │ │ │
│                 │ │ [_________________________] [Send] │ │ │
│                 │ └─────────────────────────────────────┘ │ │
└──────────────────────────────────────────────────────────────┘
```

## Component Architecture

```
AIProductivityApp (Root Container)
├── PublicLayout (Unauthenticated Experience)
│   ├── LandingPage
│   │   ├── HeroSection
│   │   │   ├── AIDemo Widget (Interactive)
│   │   │   └── CTAButtons (Animated)
│   │   ├── FeatureShowcase
│   │   │   └── InteractiveDemoCard[] (Hover effects)
│   │   ├── SocialProofSection
│   │   │   ├── CustomerLogos (Subtle animation)
│   │   │   └── TestimonialCarousel (Auto-slide)
│   │   ├── TrialSection (Key conversion point)
│   │   └── PricingSection
│   ├── AuthModal (Contextual, not forced)
│   │   ├── EmailForm (Minimal fields)
│   │   └── SocialLoginButtons
│   └── TrialExperience (Limited AI interactions)
├── AuthenticatedLayout (Full Experience)
│   ├── Sidebar
│   │   ├── NavigationMenu
│   │   ├── UsageTracker
│   │   └── QuickActions
│   ├── MainWorkspace
│   │   ├── Dashboard
│   │   │   ├── QuickActionTiles (Animated)
│   │   │   ├── RecentProjects (Loading states)
│   │   │   └── AIAssistantChat
│   │   ├── AIToolsGrid
│   │   │   └── ToolCard[] (Interactive previews)
│   │   ├── ProjectManager
│   │   │   ├── ProjectList (Sortable/Filterable)
│   │   │   └── ProjectWorkspace
│   │   └── SettingsPanel
│   └── Header
│       ├── UserMenu (Dropdown)
│       └── NotificationCenter
└── SharedComponents
    ├── AIChat (Real-time responses)
    ├── LoadingStates (Skeleton UI)
    ├── UpgradePrompts (Contextual)
    └── SuccessAnimations (Celebrations)
```

## Component Specifications

### HeroSection Component
**Purpose**: Primary conversion point with immediate AI value demonstration
**Role**: First impression that demonstrates AI capabilities instantly

```typescript
interface HeroSectionProps {
  onTrialStart: () => void;
  onDemoInteraction: (query: string) => Promise;
}
```

**Features**:
- Live AI demo widget that responds to user input immediately
- Compelling value proposition with professional typography
- Dual CTA strategy: "Start Free Trial" and "See Demo"
- Real AI responses to build immediate trust
- Responsive design with mobile-optimized interactions

**Animation Specifications**:
- **Page Load**: Hero text fades in with stagger effect (300ms delay between elements)
- **Demo Widget**: Typing animation for AI responses (realistic speed)
- **CTA Buttons**: Gentle glow effect on primary button, lift on hover
- **Background**: Subtle particle animation or gradient shift
- **Success States**: Celebration animation when demo generates good response

### AIDemo Widget (Critical Component)
**Purpose**: Provide immediate AI value without account requirement
**Role**: Primary conversion driver through value demonstration

```typescript
interface AIDemoProps {
  maxInteractions?: number; // Default 3 for anonymous users
  onLimitReached: () => void;
  sampleQueries: string[];
}
```

**Features**:
- Instant AI responses to user queries
- Usage counter for anonymous users (3 free tries)
- Sample query suggestions to guide user experience
- Professional AI responses that showcase capability
- Seamless transition to upgrade prompts

**Animation Specifications**:
- **Query Input**: Smooth focus ring with brand colors
- **AI Thinking**: Elegant typing indicator with dots animation
- **Response**: Text appears with typewriter effect (faster than typing)
- **Usage Counter**: Subtle progress indicator
- **Upgrade Prompt**: Smooth modal with backdrop blur

### FeatureShowcase Component
**Purpose**: Interactive demonstration of AI tool capabilities
**Role**: Secondary conversion driver through feature exploration

```typescript
interface FeatureShowcaseProps {
  features: AIFeature[];
  allowInteraction: boolean;
}

interface AIFeature {
  id: string;
  name: string;
  description: string;
  icon: string;
  demoFunction: () => Promise;
}
```

**Features**:
- Live demo for each AI tool category
- Interactive cards with hover states
- Real AI-generated examples
- Progressive feature reveal
- Mobile-optimized touch interactions

**Animation Specifications**:
- **Card Hover**: Lift effect (translateY(-8px)) with enhanced shadow
- **Icon Animation**: Subtle bounce or rotation on hover
- **Demo Loading**: Skeleton animation during AI processing
- **Results**: Smooth reveal with fade-in effect
- **Mobile**: Touch feedback with ripple effect

### Sidebar Navigation
**Purpose**: Primary workspace navigation with usage tracking
**Role**: User orientation and feature discovery in authenticated app

```typescript
interface SidebarProps {
  user: User;
  currentPath: string;
  usageStats: UsageStats;
  onNavigate: (path: string) => void;
}
```

**Features**:
- Collapsible navigation with mobile responsiveness
- Real-time usage tracking display
- Quick action buttons for common tasks
- Visual hierarchy with category grouping
- Badge notifications for updates

**Animation Specifications**:
- **Collapse/Expand**: Smooth width transition (300ms ease-out)
- **Menu Items**: Hover state with background color transition
- **Active State**: Sliding indicator bar
- **Usage Meter**: Animated progress bar with color coding
- **Notifications**: Subtle pulse animation for badges

### QuickActionTiles Component
**Purpose**: Fast access to most-used AI tools
**Role**: Productivity enhancement through reduced friction

```typescript
interface QuickActionTilesProps {
  actions: QuickAction[];
  onActionClick: (actionId: string) => void;
  recentlyUsed: string[];
}
```

**Features**:
- Grid layout with responsive columns
- Recently used actions prioritized
- One-click access to AI tools
- Visual feedback for interactions
- Customizable tile arrangement

**Animation Specifications**:
- **Tile Hover**: Scale up (1.05) with shadow enhancement
- **Click Feedback**: Brief scale down (0.95) then return
- **Layout Changes**: Smooth position transitions
- **Loading States**: Pulse animation while processing
- **Success**: Checkmark animation with green accent

### AIAssistantChat Component
**Purpose**: Contextual AI help throughout the workspace
**Role**: Continuous productivity support and guidance

```typescript
interface AIAssistantChatProps {
  context: WorkspaceContext;
  onSuggestion: (suggestion: string) => void;
  persistHistory: boolean;
}
```

**Features**:
- Context-aware AI responses
- Chat history persistence
- Suggested actions based on workspace state
- File and project integration
- Real-time streaming responses

**Animation Specifications**:
- **Message Bubbles**: Slide in from bottom with elastic easing
- **Typing Indicator**: Three-dot animation with wave effect
- **Stream Response**: Text appears with slight delay per character
- **Suggestions**: Fade in with stagger effect
- **Scroll**: Smooth auto-scroll to latest message

## Design System Specification

### Dark Mode Design Tokens
```css
:root {
  /* Dark Theme Foundation */
  --bg-primary: #0a0a0a;          /* Deep black background */
  --bg-secondary: #141414;         /* Card/surface background */
  --bg-tertiary: #1e1e1e;          /* Input/component backgrounds */
  --bg-accent: #2a2a2a;           /* Hover states */
  
  /* Brand Colors */
  --brand-primary: #6366f1;        /* Indigo - primary CTA */
  --brand-secondary: #8b5cf6;      /* Purple - secondary actions */
  --brand-accent: #06b6d4;         /* Cyan - AI indicators */
  --brand-success: #10b981;        /* Green - success states */
  --brand-warning: #f59e0b;        /* Amber - warnings */
  --brand-error: #ef4444;          /* Red - errors */
  
  /* Text Colors */
  --text-primary: #ffffff;         /* High contrast text */
  --text-secondary: #d1d5db;       /* Medium contrast text */
  --text-tertiary: #9ca3af;        /* Low contrast text */
  --text-muted: #6b7280;           /* Muted/disabled text */
  --text-inverse: #111827;         /* Text on light backgrounds */
  
  /* Semantic Colors */
  --success-50: #ecfdf5;
  --success-500: #10b981;
  --success-900: #064e3b;
  
  --warning-50: #fffbeb;
  --warning-500: #f59e0b;
  --warning-900: #78350f;
  
  --error-50: #fef2f2;
  --error-500: #ef4444;
  --error-900: #7f1d1d;
  
  /* borders */
  --border-primary: #374151;       /* Default borders */
  --border-secondary: #4b5563;     /* Emphasized borders */
  --border-accent: #6366f1;        /* Brand accent borders */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.5);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.4);
  --shadow-glow: 0 0 20px rgba(99, 102, 241, 0.3);
  
  /* Glass Effects */
  --glass-bg: rgba(20, 20, 20, 0.8);
  --glass-border: rgba(255, 255, 255, 0.1);
  --backdrop-blur: blur(20px);
  
  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  --font-display: 'Space Grotesk', 'Inter', sans-serif;
  
  /* Spacing (4px base) */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */  
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  
  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --easing-elastic: cubic-bezier(0.175, 0.885, 0.32, 1.275);
  
  /* Border Radius */
  --radius-sm: 0.375rem;   /* 6px */
  --radius-md: 0.5rem;     /* 8px */
  --radius-lg: 0.75rem;    /* 12px */
  --radius-xl: 1rem;       /* 16px */
  --radius-2xl: 1.5rem;    /* 24px */
}
```

### Component Variants

#### Button System
```css
/* Primary Button - Main CTAs */
.btn-primary {
  background: linear-gradient(135deg, var(--brand-primary), var(--brand-secondary));
  color: var(--text-primary);
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  font-weight: 500;
  transition: all var(--duration-fast) var(--easing-ease-out);
  box-shadow: var(--shadow-md);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg), var(--shadow-glow);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm);
}

/* Secondary Button - Secondary actions */
.btn-secondary {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
}

.btn-secondary:hover {
  background: var(--bg-accent);
  border-color: var(--border-secondary);
  color: var(--text-primary);
}

/* Ghost Button - Subtle actions */
.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  border: none;
}

.btn-ghost:hover {
  background: var(--bg-accent);
  color: var(--text-primary);
}
```

#### Card System
```css
.card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.card:hover {
  transform: translateY(-4px);
  border-color: var(--border-secondary);
  box-shadow: var(--shadow-xl);
}

.card-glass {
  background: var(--glass-bg);
  backdrop-filter: var(--backdrop-blur);
  border: 1px solid var(--glass-border);
}
```

#### Input System
```css
.input {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  padding: var(--space-3) var(--space-4);
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.input:focus {
  outline: none;
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.input::placeholder {
  color: var(--text-muted);
}
```

## Advanced Animation Specifications

### Micro-interactions Library

#### Button Animations
```css
/* Enhanced Button Press */
@keyframes buttonPress {
  0% { transform: scale(1) translateY(0); }
  50% { transform: scale(0.98) translateY(1px); }
  100% { transform: scale(1) translateY(0); }
}

.btn-press {
  animation: buttonPress 150ms ease-out;
}

/* Loading Button */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.btn-loading .spinner {
  animation: spin 1s linear infinite;
}
```

#### AI Interaction Animations
```css
/* AI Thinking Animation */
@keyframes aiThinking {
  0%, 80%, 100% { 
    transform: scale(0.8);
    opacity: 0.6;
  }
  40% { 
    transform: scale(1);
    opacity: 1;
  }
}

.ai-dots span {
  animation: aiThinking 1.4s infinite ease-in-out;
}

.ai-dots span:nth-child(2) { animation-delay: 0.2s; }
.ai-dots span:nth-child(3) { animation-delay: 0.4s; }

/* Typewriter Effect */
@keyframes typewriter {
  from { width: 0; }
  to { width: 100%; }
}

.typewriter {
  overflow: hidden;
  white-space: nowrap;
  animation: typewriter 2s steps(40) forwards;
}
```

#### Page Transition Animations
```css
/* Page Enter Animation */
.page-enter {
  opacity: 0;
  transform: translateY(30px);
}

.page-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: all var(--duration-normal) var(--easing-ease-out);
}

/* Stagger Animation for Lists */
.stagger-item {
  opacity: 0;
  transform: translateY(20px);
  animation: staggerIn var(--duration-normal) forwards;
}

@keyframes staggerIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stagger-item:nth-child(1) { animation-delay: 0ms; }
.stagger-item:nth-child(2) { animation-delay: 100ms; }
.stagger-item:nth-child(3) { animation-delay: 200ms; }
.stagger-item:nth-child(4) { animation-delay: 300ms; }
```

#### Success Animations
```css
/* Checkmark Draw Animation */
.success-check {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawCheck 0.6s var(--easing-ease-out) forwards;
}

@keyframes drawCheck {
  to { stroke-dashoffset: 0; }
}

/* Celebration Animation */
@keyframes celebrate {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.1) rotate(-5deg); }
  75% { transform: scale(1.1) rotate(5deg); }
}

.celebrate {
  animation: celebrate 0.6s ease-in-out;
}
```

## Interactive Patterns & Micro-interactions

### Landing Page Interactions
**Hero Demo Widget**:
- **Idle State**: Subtle glow around input with breathing animation
- **Focus State**: Enhanced glow with brand color accent
- **Typing**: Real-time character count with smooth transitions
- **AI Processing**: Elegant dot animation with wave effect
- **Response**: Typewriter effect with realistic timing
- **Success**: Brief celebration animation with success color

**Feature Cards**:
- **Hover**: Lift effect with enhanced shadow and border accent
- **Click**: Brief scale down then expansion to full demo
- **Loading**: Skeleton animation with shimmer effect
- **Demo Result**: Smooth fade-in with slide-up motion

### Workspace Interactions
**Sidebar Navigation**:
- **Menu Items**: Background color transition with easing
- **Active State**: Animated indicator bar sliding to position
- **Collapse**: Smooth width transition with icon-only mode
- **Usage Tracker**: Animated progress bar with color coding

**Quick Actions**:
- **Tile Hover**: Scale up with shadow enhancement
- **Click Response**: Ripple effect from click point
- **Tool Launch**: Modal slide-up with backdrop blur
- **Completion**: Success animation with confetti effect

**AI Chat Interface**:
- **Message Send**: Smooth bubble slide-in from bottom
- **AI Response**: Streaming text effect character by character
- **Suggestions**: Fade-in with stagger delay
- **File Upload**: Drag-drop with visual feedback zones

## Responsive Behavior Specifications

### Breakpoint Strategy
```css
/* Mobile First + Progressive Enhancement */
/* xs: 0px+ (small mobile) */
/* sm: 640px+ (large mobile) */
/* md: 768px+ (tablet) */
/* lg: 1024px+ (desktop) */
/* xl: 1280px+ (large desktop) */
/* 2xl: 1536px+ (ultra-wide) */
```

### Component Responsive Patterns

#### Landing Page
**Mobile (xs-sm)**:
- Single column layout with full-width components
- Hero demo widget optimized for touch
- Stacked feature cards with larger touch targets
- Collapsible sections to reduce scroll length

**Tablet (md)**:
- Two-column feature grid
- Enhanced hero demo with more screen real estate
- Side-by-side pricing comparison
- Optimized touch targets for tablet interaction

**Desktop (lg+)**:
- Full multi-column layout with sidebar navigation preview
- Advanced hover states and micro-interactions
- Enhanced animations with more complex effects
- Multiple demo widgets running simultaneously

#### Workspace
**Mobile (xs-sm)**:
- Bottom tab navigation instead of sidebar
- Stack-based layout for dashboard cards
- Simplified quick actions with priority-based display
- Full-screen AI chat interface

**Tablet (md)**:
- Collapsible sidebar with icon + text
- Grid-based dashboard with 2-3 columns
- Enhanced quick actions with more tools visible
- Split-screen AI chat capability

**Desktop (lg+)**:
- Full sidebar navigation with all features
- Complex dashboard grid with drag-and-drop
- Rich hover states and contextual menus
- Multi-panel interface with AI assistant always visible

## Accessibility Specifications (WCAG 2.1 AAA)

### Dark Mode Accessibility
**Color Contrast Ratios**:
- Primary text on background: 8.5:1 (AAA level)
- Secondary text on background: 4.5:1 (AA level)
- Interactive elements: 3:1 minimum
- Brand colors tested against dark backgrounds

**Focus Management**:
- High-contrast focus rings (2px solid brand-primary)
- Custom focus indicators for all interactive elements
- Focus trap implementation in modals and dropdowns
- Logical tab order throughout all interfaces

### AI-Specific Accessibility
**Screen Reader Support**:
- Live regions for AI response streaming
- Descriptive labels for AI processing states
- Clear indication of AI vs human-generated content
- Proper heading hierarchy for content structure

**Keyboard Navigation**:
- Full keyboard operability for all AI tools
- Shortcut keys for common AI actions
- Escape key handling for AI processes
- Alternative text input methods supported

### Motion and Animation
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  /* Keep essential feedback animations */
  .loading-spinner,
  .ai-thinking {
    animation: none;
  }
  
  .loading-spinner::after {
    content: "Loading...";
  }
}
```

## Performance & Optimization Guidelines

### Critical Rendering Path
**Above-the-fold Optimization**:
- Inline critical CSS for hero section (<14KB)
- Preload hero fonts (Inter Bold, Space Grotesk)
- Optimize hero demo widget for immediate interaction
- Lazy load below-the-fold components

### AI Tool Performance
**Response Time Optimization**:
- Streaming responses for long AI outputs
- Progressive enhancement for AI features
- Graceful degradation when AI services are unavailable
- Optimistic UI updates with loading states

**Bundle Optimization**:
- Code splitting for authenticated vs public routes
- Lazy loading for AI tool components
- Vendor bundle separation for AI libraries
- Service worker for offline AI tool availability

### Animation Performance
**60fps Target**:
- GPU acceleration for all animations (transform3d)
- Efficient keyframe animations
- RequestAnimationFrame for complex animations
- Memory cleanup for completed animations

**Performance Budget**:
- Initial bundle size: <200KB gzipped
- AI tool lazy chunks: <100KB each
- Animation library: <50KB
- Total page weight: <1MB

## Implementation Priority & Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Design token system implementation
- [ ] Core dark theme with perfect contrast ratios
- [ ] Base component library (Button, Input, Card)
- [ ] Responsive breakpoint system
- [ ] Basic animation utilities

### Phase 2: Landing Experience (Week 3-4)
- [ ] Hero section with live AI demo widget
- [ ] Feature showcase with interactive demos
- [ ] Professional animations and micro-interactions
- [ ] Social proof section with testimonials
- [ ] Responsive design across all devices

### Phase 3: Authentication Flow (Week 5)
- [ ] Contextual authentication modals
- [ ] Social login integration
- [ ] Trial experience with usage tracking
- [ ] Smooth transitions between public/private

### Phase 4: Core Workspace (Week 6-8)
- [ ] Authenticated dashboard layout
- [ ] AI assistant chat interface
- [ ] Project management system
- [ ] Quick action tiles with animations
- [ ] Settings and user preferences

### Phase 5: Advanced Features (Week 9-10)
- [ ] Advanced AI tool integrations
- [ ] Real-time collaboration features
- [ ] Data visualization and analytics
- [ ] Performance optimization
- [ ] Comprehensive accessibility testing

### Phase 6: Polish & Production (Week 11-12)
- [ ] Advanced animations and transitions
- [ ] Error boundary implementations
- [ ] Loading state optimizations
- [ ] Cross-browser compatibility
- [ ] Performance auditing and optimization
- [ ] Security hardening
- [ ] Production deployment preparation

## Success Criteria & Metrics

### Technical Requirements
- [ ] Lighthouse Performance Score: 90+
- [ ] Lighthouse Accessibility Score: 100
- [ ] Core Web Vitals: All metrics in green
- [ ] Cross-browser compatibility: Chrome, Firefox, Safari, Edge
- [ ] Mobile responsiveness: Perfect on all device sizes
- [ ] Animation performance: Consistent 60fps
- [ ] AI response time: <2 seconds average

### User Experience Goals
- [ ] Landing page demo interaction rate: >40%
- [ ] Trial-to-signup conversion: >15%
- [ ] Time to first AI interaction: <30 seconds
- [ ] User engagement with animations: Positive feedback
- [ ] Accessibility compliance: WCAG 2.1 AAA where possible
- [ ] Dark mode adoption: >80% of users
- [ ] Mobile usage satisfaction: 4.5+ stars

### Business Objectives
- [ ] Professional appearance suitable for enterprise demos
- [ ] Competitive feature parity with leading AI tools
- [ ] Scalable architecture for rapid feature addition
- [ ] SEO-optimized for AI productivity search terms
- [ ] Integration-ready for marketing tools
- [ ] Analytics-enabled for conversion optimization
```



---

CRITICAL GUIDANCE:
✅ DO FOLLOW:
- The structural approach and comprehensive documentation format
- The level of technical depth and professional detail
- The systematic coverage of UX, architecture, design system, and implementation phases
- The thoroughness of component specifications and technical requirements

❌ DO NOT COPY:
- Specific design decisions, color schemes, or aesthetic choices from the example
- Technology stack recommendations unless they fit the current requirements
- Component names, features, or functionality from the reference project
- Authentication patterns or UX flows unless appropriate for this specific task
- Any implementation details that don't apply to the current project

🎯 ADAPTATION REQUIREMENTS:
- Analyze the current task requirements independently and design specifically for them
- Choose appropriate technologies based on the current project needs, not the example
- Create original component architecture that serves the current project's goals
- Design user experience flows that match the current project's user personas and use cases
- Generate fresh design decisions while maintaining the same level of comprehensive documentation

REMEMBER: The example demonstrates HOW to approach design documentation, not WHAT to design. Your output should be completely original content that matches the reference's quality and structure.