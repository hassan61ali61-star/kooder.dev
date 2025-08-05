
=============================================================================REFERENCE_EXAMPLE=============================================================================
The following shows the expected comprehensiveness and structure. This is for REFERENCE ONLY - do not copy specific design decisions, technologies, or implementation details:-

=============================================================================Firt_Example=============================================================================

User Request: "I want you to build a productivity tool similar to notion or koda,etc."
                    Project Context: A new web application. The initial focus is on the core editor and page management experience. The tech stack will likely be React/Next.js.
                    Design Scope: A complete UI/UX design for a Notion-like productivity application.
                    Key elements to design:
                    1.  **Main Page Layout:** A clean layout with a collapsible sidebar on the left and a main content area on the right.
                    2.  **Sidebar:**
                        *   Workspace switcher/user profile section at the top.
                        *   A list of nested, collapsible pages for navigation.
                        *   Actions like "Add a new page".
                    3.  **Rich-Text Editor:**
                        *   A clean, "what you see is what you get" (WYSIWYG) editor.
                        *   Support for basic formatting (headings, bold, italic, lists).
                        *   A "slash command" menu (e.g., typing `/` brings up a menu of blocks to insert).
                        *   The concept of "blocks" for different content types (e.g., text, image, to-do).
                    4.  **Overall Theme:** A modern, clean, and minimalist aesthetic. Provide a color palette (light and dark mode), typography, and button styles.
                    Preferences: Minimalist, intuitive, and professional.
                    Target Users: Individuals and teams looking for a flexible workspace for notes, tasks, and documentation.

Result that he got:-
'''
# Notion-like Productivity Application Design Specification
Project Overview

Project Type: Productivity Application (Notion-like workspace)
Framework: React/Next.js with TypeScript
Styling Approach: CSS Modules with design tokens + Tailwind CSS for utilities
Animation Library: Framer Motion for complex interactions + CSS animations for micro-interactions
Target Audience: Knowledge workers, students, teams, and creators who need flexible workspace management
Key Requirements: Rich-text editing, block-based content, hierarchical page management, real-time collaboration ready
User Journey: Immediate value through exploration → Progressive feature discovery → Workspace creation

Authentication Strategy

Pattern: Value-First with Guest Mode
Justification: Users should experience the power of the editor and workspace before committing to sign-up. This builds trust and demonstrates value immediately.
Public Features: Full editor experience with sample content, page creation, basic formatting, all block types
Protected Features: Cloud sync, collaboration, unlimited pages, workspace sharing, advanced integrations
Onboarding Flow: Demo workspace → Create content → Natural save/sync prompts → Account creation

User Experience Strategy
First-Time User Flow

Landing: Interactive demo workspace with sample content showcasing key features
Exploration: Full editor functionality with local storage, sample templates, onboarding tooltips
Conversion: Natural save prompts when creating valuable content, cloud sync benefits highlighted
Onboarding: Seamless account creation with workspace migration, team invitation options

Authentication Approach

Strategy: Value-First with Progressive Feature Gating
Public Access: Full editor, local storage, sample templates, all block types, basic page management
Protected Features: Cloud sync, real-time collaboration, unlimited storage, team workspaces, integrations
Progressive Engagement: Local work → Cloud benefits → Account creation → Team features

Key UX Decisions

Why this approach: Notion's power is in the editing experience - users need to feel this immediately
Friction points: Minimized by showing full functionality upfront, natural upgrade prompts
Value delivery: Users experience complete workspace power within 30 seconds of arrival

Layout Design
Main Application Layout (Desktop)
Copy┌────────────────────────────────────────────────────────────────────────────┐
│ App Header (Fixed)                                                         │
│ ┌──────────────────┐ │ Breadcrumb │ Share │ ⚙️  │ 👤 Guest │ [Upgrade] │   │
│ │ 🏠 My Workspace  │ │ Home > Getting Started                              │   │
│ └──────────────────┘                                                       │
├──────────────────┬─────────────────────────────────────────────────────────┤
│ Sidebar (280px)  │ Main Content Area                                       │
│ ┌──────────────┐ │ ┌─────────────────────────────────────────────────────┐ │
│ │ 👤 Workspace │ │ │ Page Title Area                                     │ │
│ │ ▼ Pages      │ │ │ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │ │
│ │   📄 Home    │ │ │ ┃ Getting Started with Your Workspace            ┃ │ │
│ │   📝 Notes   │ │ │ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │ │
│ │   ▶ Projects │ │ │                                                     │ │
│ │   ✅ Tasks   │ │ │ Rich Text Editor Content Area                      │ │
│ │              │ │ │ ┌─────────────────────────────────────────────────┐ │ │
│ │ + New Page   │ │ │ │ Welcome! Start typing or press '/' for commands│ │ │
│ │              │ │ │ │                                                 │ │ │
│ │ 🗂️ Templates │ │ │ │ • This is a bullet point block                  │ │ │
│ │ 🗑️ Trash     │ │ │ │ • You can add more by pressing Enter           │ │ │
│ │              │ │ │ │                                                 │ │ │
│ │ Settings     │ │ │ │ ## This is a heading block                      │ │ │
│ └──────────────┘ │ │ │                                                 │ │ │
│                  │ │ │ [ ] Todo item - click to check                  │ │ │
│ [Collapse ◀]     │ │ │ [x] Completed todo item                         │ │ │
│                  │ │ │                                                 │ │ │
│ Upgrade Banner   │ │ │ Type '/' to insert: text, heading, list, etc.  │ │ │
│ ┌──────────────┐ │ │ └─────────────────────────────────────────────────┘ │ │
│ │ ☁️ Sync to   │ │ └─────────────────────────────────────────────────────┘ │
│ │ Cloud?       │ │                                                         │
│ │ [Get Pro]    │ │                                                         │
│ └──────────────┘ │                                                         │
└──────────────────┴─────────────────────────────────────────────────────────┘
Mobile Layout (Responsive)
Copy┌────────────────────────────────────┐
│ Header                             │
│ ☰ │ Getting Started      │ ⚙️ │ 👤 │
├────────────────────────────────────┤
│ Main Content (Full Width)          │
│ ┌────────────────────────────────┐ │
│ │ Page Title                     │ │
│ │ Getting Started               │ │
│ └────────────────────────────────┘ │
│                                    │
│ Editor Content                     │
│ ┌────────────────────────────────┐ │
│ │ Welcome! Tap + to add blocks   │ │
│ │                                │ │ 
│ │ • Bullet point                 │ │
│ │ • Another point                │ │
│ │                                │ │
│ │ ## Heading Block               │ │
│ └────────────────────────────────┘ │
│                                    │
│ [+] Add Block Button               │
└────────────────────────────────────┘

Sidebar (Drawer - Hidden by default)
┌────────────────────────────────────┐
│ 👤 My Workspace                    │
│ ────────────────────────────────   │
│ 📄 Home                           │
│ 📝 Notes                          │
│ ▶ Projects                        │
│ ✅ Tasks                           │
│                                    │
│ + New Page                         │
│                                    │
│ 🗂️ Templates                       │
│ 🗑️ Trash                          │
│ ⚙️ Settings                        │
│                                    │
│ ☁️ Upgrade for Cloud Sync          │
│ [Get Pro]                          │
└────────────────────────────────────┘
Component Architecture
Component Hierarchy:
CopyProductivityApp (Root Container)
├── AppShell (Layout Manager)
│   ├── AppHeader (Top Navigation)
│   │   ├── WorkspaceSwitcher
│   │   ├── Breadcrumb
│   │   ├── ShareButton
│   │   └── UserMenu
│   ├── Sidebar (Left Navigation)
│   │   ├── WorkspaceProfile
│   │   ├── PageTree (Nested Navigation)
│   │   │   └── PageItem[] (Individual page entries)
│   │   ├── NewPageButton
│   │   ├── TemplatesSection
│   │   └── UpgradeBanner
│   └── MainContent (Editor Area)
│       ├── PageHeader (Title + Actions)
│       ├── BlockEditor (Rich Text Editor)
│       │   ├── EditorToolbar (Formatting Options)
│       │   ├── BlockContainer[] (Content Blocks)
│       │   │   ├── TextBlock
│       │   │   ├── HeadingBlock
│       │   │   ├── ListBlock
│       │   │   ├── TodoBlock
│       │   │   ├── ImageBlock
│       │   │   ├── CodeBlock
│       │   │   └── EmbedBlock
│       │   └── SlashMenu (Command Palette)
│       └── BlockTypeSelector (Mobile Add Button)
├── CommandPalette (Global Search/Actions)
├── AuthModal (Sign up/Sign in)
├── UpgradeModal (Pro Features)
└── NotificationSystem (Toast Messages)
Performance Considerations:

Bundle Splitting: Route-based splitting for workspace areas, lazy load editor components
Lazy Loading: Heavy blocks (code, embed, image) loaded on demand
Critical CSS: Inline editor and layout styles for immediate rendering
Virtual Scrolling: For large page lists and long documents

Component Specifications
AppShell (Layout Container)
Purpose: Main application layout manager with responsive sidebar behavior
Role: Orchestrates the overall application layout and handles responsive breakpoints
Props/Interface:
typescriptCopyinterface AppShellProps {
  children: React.ReactNode;
  sidebarCollapsed: boolean;
  onSidebarToggle: () => void;
  currentUser?: User | null;
  workspace: Workspace;
}
Features:

Responsive sidebar collapse/expand with smooth animations
Mobile drawer behavior with backdrop
Persistent sidebar state across sessions
Keyboard shortcuts (Cmd+\ to toggle sidebar)
Touch gestures for mobile sidebar control

Animation Specifications:

Sidebar Expand: Width animates from 0 to 280px over 250ms ease-out
Sidebar Collapse: Width animates to 0 with content fade-out
Mobile Drawer: Slide-in from left with backdrop fade
Content Reflow: Smooth width adjustments as sidebar toggles

Responsive Behavior:

Mobile (< 768px): Sidebar becomes full-screen drawer overlay
Tablet (768px-1024px): Sidebar can collapse to icon-only mode
Desktop (> 1024px): Full sidebar with smooth resize animations

Sidebar (Navigation Panel)
Purpose: Hierarchical page navigation with workspace management
Role: Primary navigation interface with page tree and workspace controls
Props/Interface:
typescriptCopyinterface SidebarProps {
  pages: PageNode[];
  currentPageId: string;
  workspace: Workspace;
  collapsed: boolean;
  onPageSelect: (pageId: string) => void;
  onPageCreate: (parentId?: string) => void;
  onPageDelete: (pageId: string) => void;
  onPageMove: (pageId: string, newParentId?: string) => void;
}

interface PageNode {
  id: string;
  title: string;
  icon?: string;
  children: PageNode[];
  isExpanded: boolean;
  createdAt: Date;
  updatedAt: Date;
}
Features:

Nested page tree with drag-and-drop reordering
Page creation with inline title editing
Contextual right-click menus for page actions
Keyboard navigation (arrow keys, enter, delete)
Search/filter functionality for large page lists
Recent pages quick access
Workspace switching with smooth transitions

Animation Specifications:

Page Tree Expand: Child pages slide down with stagger animation (50ms delay each)
Page Tree Collapse: Child pages slide up with reverse stagger
Drag & Drop: Ghost element follows cursor, drop zones highlight
Page Creation: New page slides in with highlight flash
Page Selection: Smooth background color transition with accent border

BlockEditor (Rich Text Editor)
Purpose: Core WYSIWYG editor with block-based content system
Role: Main content creation interface with extensible block system
Props/Interface:
typescriptCopyinterface BlockEditorProps {
  content: EditorContent;
  onChange: (content: EditorContent) => void;
  readonly?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  onSave?: () => void;
}

interface EditorContent {
  blocks: Block[];
  version: number;
  lastModified: Date;
}

interface Block {
  id: string;
  type: BlockType;
  content: any;
  properties: BlockProperties;
  children?: Block[];
}

type BlockType = 
  | 'text' 
  | 'heading' 
  | 'bulleted-list' 
  | 'numbered-list' 
  | 'todo' 
  | 'quote' 
  | 'code' 
  | 'image' 
  | 'embed' 
  | 'divider';
Features:

Block-based content system with drag-and-drop reordering
Slash command menu (/) for quick block insertion
Rich text formatting (bold, italic, underline, strikethrough, code)
Smart text transformations (markdown shortcuts)
Block selection and bulk operations
Undo/redo with granular history
Auto-save with visual feedback
Collaborative editing ready (conflict resolution)
Paste handling (HTML, markdown, plain text)
Export capabilities (markdown, PDF, HTML)

Animation Specifications:

Block Insert: New block slides in from above with gentle bounce
Block Delete: Block slides out with fade, content reflows smoothly
Slash Menu: Appears with scale-up animation, filters with smooth transitions
Drag & Drop: Block ghosts with semi-transparent preview, drop indicators
Text Selection: Smooth selection highlighting with proper contrast
Auto-save: Subtle pulse animation on save icon when changes detected

SlashMenu (Command Palette)
Purpose: Quick block insertion and formatting commands
Role: Contextual command interface triggered by "/" key
Props/Interface:
typescriptCopyinterface SlashMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  searchQuery: string;
  onSelectCommand: (command: Command) => void;
  onClose: () => void;
  availableCommands: Command[];
}

interface Command {
  id: string;
  title: string;
  description: string;
  icon: string;
  keywords: string[];
  category: 'basic' | 'media' | 'advanced' | 'database';
  action: () => void;
}
Features:

Fuzzy search filtering with keyboard navigation
Categorized commands with visual grouping
Recent/frequently used commands prioritization
Custom command creation and shortcuts
Preview of command results
Keyboard shortcuts display
Context-aware command availability

Animation Specifications:

Menu Open: Scale up from cursor position with backdrop blur
Menu Close: Scale down to cursor with fade out
Command Filtering: Smooth height transitions as results change
Command Selection: Highlight slides between options
Command Execution: Brief scale animation on selected command

Design System Specification
Design Tokens
cssCopy:root {
  /* Color System - Light Mode */
  --color-background: #ffffff;
  --color-surface: #f8f9fa;
  --color-surface-hover: #f1f3f4;
  --color-border: #e1e5e9;
  --color-border-hover: #d1d5da;
  
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #6c7781;
  --color-text-tertiary: #9ca3af;
  --color-text-placeholder: #a8a8a8;
  
  --color-primary-50: #f0f9ff;
  --color-primary-100: #e0f2fe;
  --color-primary-500: #0ea5e9;
  --color-primary-600: #0284c7;
  --color-primary-700: #0369a1;
  
  --color-accent-purple: #8b5cf6;
  --color-accent-pink: #ec4899;
  --color-accent-green: #10b981;
  --color-accent-orange: #f59e0b;
  --color-accent-red: #ef4444;
  
  /* Semantic Colors */
  --color-success: #16a34a;
  --color-success-bg: #dcfce7;
  --color-warning: #ca8a04;
  --color-warning-bg: #fef3c7;
  --color-error: #dc2626;
  --color-error-bg: #fee2e2;
  --color-info: #2563eb;
  --color-info-bg: #dbeafe;
  
  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
  
  --font-size-xs: 0.75rem;    /* 12px */
  --font-size-sm: 0.875rem;   /* 14px */
  --font-size-base: 1rem;     /* 16px */
  --font-size-lg: 1.125rem;   /* 18px */
  --font-size-xl: 1.25rem;    /* 20px */
  --font-size-2xl: 1.5rem;    /* 24px */
  --font-size-3xl: 1.875rem;  /* 30px */
  --font-size-4xl: 2.25rem;   /* 36px */
  
  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;
  
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  
  /* Spacing System (4px base unit) */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  
  /* Layout */
  --sidebar-width: 280px;
  --sidebar-collapsed-width: 0px;
  --header-height: 48px;
  --max-content-width: 768px;
  
  /* Border Radius */
  --radius-sm: 0.25rem;  /* 4px */
  --radius-md: 0.375rem; /* 6px */
  --radius-lg: 0.5rem;   /* 8px */
  --radius-xl: 0.75rem;  /* 12px */
  --radius-2xl: 1rem;    /* 16px */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.08), 0 4px 6px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04);
  
  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
  --duration-slower: 600ms;
  
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --easing-smooth: cubic-bezier(0.4, 0, 0.2, 1);
}

/* Dark Mode */
[data-theme="dark"] {
  --color-background: #0f0f0f;
  --color-surface: #1a1a1a;
  --color-surface-hover: #262626;
  --color-border: #2a2a2a;
  --color-border-hover: #3a3a3a;
  
  --color-text-primary: #f5f5f5;
  --color-text-secondary: #a3a3a3;
  --color-text-tertiary: #737373;
  --color-text-placeholder: #525252;
  
  --color-primary-500: #38bdf8;
  --color-primary-600: #0ea5e9;
  
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.2), 0 2px 4px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.25), 0 4px 6px rgba(0, 0, 0, 0.15);
}
Component Variants
Button System:
cssCopy/* Primary Button */
.btn-primary {
  background: var(--color-primary-500);
  color: white;
  border: none;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-medium);
  transition: all var(--duration-fast) var(--easing-smooth);
}

.btn-primary:hover {
  background: var(--color-primary-600);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-primary:active {
  transform: scale(0.98);
}

/* Ghost Button */
.btn-ghost {
  background: transparent;
  color: var(--color-text-secondary);
  border: none;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  transition: all var(--duration-fast) var(--easing-smooth);
}

.btn-ghost:hover {
  background: var(--color-surface-hover);
  color: var(--color-text-primary);
}

/* Icon Button */
.btn-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  transition: all var(--duration-fast) var(--easing-smooth);
}

.btn-icon:hover {
  background: var(--color-surface-hover);
  color: var(--color-text-primary);
}
Input System:
cssCopy.input-field {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  transition: all var(--duration-fast) var(--easing-smooth);
}

.input-field:focus {
  outline: none;
  border-color: var(--color-primary-500);
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.1);
}

.input-field::placeholder {
  color: var(--color-text-placeholder);
}
Block System Styling
cssCopy/* Text Block */
.block-text {
  padding: var(--space-1) 0;
  line-height: var(--line-height-relaxed);
  color: var(--color-text-primary);
}

.block-text:empty::before {
  content: 'Type "/" for commands';
  color: var(--color-text-placeholder);
  pointer-events: none;
}

/* Heading Blocks */
.block-heading-1 {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
  margin: var(--space-6) 0 var(--space-4) 0;
}

.block-heading-2 {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
  margin: var(--space-5) 0 var(--space-3) 0;
}

.block-heading-3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-normal);
  margin: var(--space-4) 0 var(--space-2) 0;
}

/* List Blocks */
.block-list {
  padding-left: var(--space-6);
  margin: var(--space-2) 0;
}

.block-list-item {
  padding: var(--space-1) 0;
  line-height: var(--line-height-relaxed);
}

/* Todo Block */
.block-todo {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-1) 0;
}

.todo-checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  margin-top: 2px;
  cursor: pointer;
  transition: all var(--duration-fast) var(--easing-smooth);
}

.todo-checkbox:checked {
  background: var(--color-success);
  border-color: var(--color-success);
}

.todo-checkbox:checked + .todo-text {
  text-decoration: line-through;
  color: var(--color-text-tertiary);
}

/* Code Block */
.block-code {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  margin: var(--space-4) 0;
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  overflow-x: auto;
}

/* Quote Block */
.block-quote {
  border-left: 3px solid var(--color-primary-500);
  padding-left: var(--space-4);
  margin: var(--space-4) 0;
  color: var(--color-text-secondary);
  font-style: italic;
}
Interactive Patterns & Micro-interactions
Editor Interactions
Block Hover States:

Idle: Transparent with subtle content focus
Hover: Light background with drag handle reveal
Selected: Border highlight with selection controls
Editing: Focus ring with enhanced contrast

Block Manipulation:

Drag Start: Block becomes semi-transparent with ghost preview
Drag Over: Drop zones show with animated borders
Drop Success: Brief highlight flash on successful move
Block Delete: Slide-out animation with undo toast

Slash Menu Interactions
Menu Behavior:

Trigger: Appears 100ms after "/" key with scale-up animation
Search: Real-time filtering with smooth height transitions
Navigate: Arrow key navigation with sliding highlight
Select: Brief scale animation before command execution
Cancel: ESC key or click outside triggers scale-down exit

Sidebar Interactions
Page Navigation:

Page Hover: Background color transition with subtle lift
Page Select: Smooth color transition with accent indicator
Page Expand: Child pages slide down with stagger (50ms delay)
Drag & Drop: Visual feedback with drop zone highlights

Page Tree Manipulation:

Add Page: Inline input appears with slide-down animation
Rename Page: Double-click triggers inline editing mode
Delete Page: Confirmation modal with page preview
Move Page: Drag preview with hierarchical drop indicators

Collaborative Features (Future)
Real-time Indicators:

User Cursors: Colored cursor indicators with user avatars
Selection Highlights: Semi-transparent overlays in user colors
Typing Indicators: Subtle pulse animations at cursor positions
Conflict Resolution: Highlighted conflict areas with merge options

Responsive Behavior Specifications
Breakpoint Strategy
cssCopy/* Mobile First Approach */
/* Base: 320px+ (mobile) */
/* sm: 640px+ (large mobile) */
/* md: 768px+ (tablet) */
/* lg: 1024px+ (desktop) */
/* xl: 1280px+ (large desktop) */
Layout Adaptations
Mobile (< 768px):

Sidebar becomes full-screen drawer overlay
Editor toolbar becomes sticky at bottom
Block selection uses touch-friendly targets
Slash menu adapts to smaller screen with fewer visible options
Page breadcrumbs collapse to show only current page

Tablet (768px - 1024px):

Sidebar can toggle between full and collapsed (icon-only) modes
Editor maintains full functionality with optimized touch targets
Split-screen mode for reference while editing
Swipe gestures for page navigation

Desktop (> 1024px):

Full three-panel layout (sidebar, editor, optional properties panel)
Advanced keyboard shortcuts and hotkeys
Drag and drop between multiple open documents
Hover states and advanced mouse interactions

Touch Interactions
cssCopy/* Touch-friendly targets */
.touch-target {
  min-height: 44px;
  min-width: 44px;
}

/* Touch feedback */
.touch-feedback:active {
  transform: scale(0.95);
  opacity: 0.7;
}

/* Scroll behavior */
.smooth-scroll {
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
}
Performance Specifications
Loading Strategy
Critical Path:

App shell loads first (layout, navigation)
Editor core loads second (basic text editing)
Advanced blocks load on demand (code, embed, etc.)
Collaboration features load after user interaction

Bundle Optimization:
javascriptCopy// Route-based code splitting
const Editor = lazy(() => import('./components/Editor'));
const Settings = lazy(() => import('./pages/Settings'));

// Block-based code splitting
const CodeBlock = lazy(() => import('./blocks/CodeBlock'));
const EmbedBlock = lazy(() => import('./blocks/EmbedBlock'));

// Progressive loading
const CollaborationFeatures = lazy(() => 
  import('./features/Collaboration').then(module => ({
    default: module.CollaborationProvider
  }))
);
Editor Performance
Optimization Strategies:

Virtual scrolling for documents > 1000 blocks
Debounced auto-save (500ms after last change)
Incremental DOM updates for large documents
Memory management for unused block components
Efficient diff algorithms for collaborative editing

Animation Performance:

Use transform and opacity for 60fps animations
GPU acceleration for block transitions
will-change property applied sparingly
Intersection Observer for scroll-based animations

Data Management
State Architecture:
typescriptCopy// Document state management
interface DocumentState {
  blocks: Block[];
  selection: SelectionState;
  history: HistoryState;
  collaborators: CollaboratorState[];
  syncStatus: 'synced' | 'syncing' | 'offline';
}

// Optimistic updates for better UX
const updateBlock = (blockId: string, changes: Partial<Block>) => {
  // Update UI immediately
  dispatch({ type: 'UPDATE_BLOCK_OPTIMISTIC', blockId, changes });
  
  // Sync to server
  syncToServer(blockId, changes).catch(() => {
    // Revert on failure
    dispatch({ type: 'REVERT_BLOCK_UPDATE', blockId });
  });
};
Accessibility Specifications (WCAG 2.1 AA+)
Keyboard Navigation
Editor Navigation:

Tab: Navigate between blocks and UI elements
Arrow Keys: Navigate within text content
Cmd/Ctrl + Arrow: Navigate between blocks
Enter: Create new block after current
Shift + Enter: Create line break within block
Backspace: Delete block if empty, merge with previous
Escape: Exit block selection mode

Slash Menu Navigation:

Arrow Keys: Navigate command options
Enter: Execute selected command
Escape: Close menu
Tab: Navigate to next focusable element

Screen Reader Support
ARIA Implementation:
htmlCopy<!-- Block Editor -->
<div 
  role="textbox" 
  aria-multiline="true"
  aria-label="Document editor"
  aria-describedby="editor-help"
>
  <div 
    role="article" 
    aria-label="Text block"
    tabindex="0"
  >
    Block content
  </div>
</div>

<!-- Slash Menu -->
<div 
  role="listbox" 
  aria-label="Insert block commands"
  aria-activedescendant="command-1"
>
  <div 
    role="option" 
    id="command-1"
    aria-selected="true"
  >
    Insert heading
  </div>
</div>

<!-- Page Tree -->
<nav aria-label="Page navigation">
  <ul role="tree">
    <li role="treeitem" aria-expanded="true">
      <a href="/page/1">Home</a>
      <ul role="group">
        <li role="treeitem">
          <a href="/page/2">Getting Started</a>
        </li>
      </ul>
    </li>
  </ul>
</nav>
Visual Accessibility
Focus Management:

High contrast focus indicators (3 minimum ratio)
Focus trap within modals and menus
Skip links for keyboard users
Logical tab order throughout application

Color Accessibility:

Text contrast ratio 4.5 minimum
UI component contrast 3 minimum
Color not sole indicator of meaning
Support for high contrast mode

Motion Accessibility
cssCopy@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  .smooth-scroll {
    scroll-behavior: auto;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .editor-block {
    transition: transform 0.2s ease, opacity 0.2s ease;
  }
}
Advanced Features Specification
Search & Command Palette
Global Search:
typescriptCopyinterface SearchState {
  query: string;
  results: SearchResult[];
  filters: SearchFilter[];
  recentSearches: string[];
}

interface SearchResult {
  type: 'page' | 'block' | 'command';
  title: string;
  content: string;
  path: string[];
  relevanceScore: number;
  lastModified: Date;
}
Command Palette Features:

Fuzzy search across all content
Command history and suggestions
Keyboard shortcut display
Context-aware commands
Plugin command integration

Templating System
Template Structure:
typescriptCopyinterface Template {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  blocks: Block[];
  variables: TemplateVariable[];
  preview: string;
}

interface TemplateVariable {
  key: string;
  label: string;
  type: 'text' | 'date' | 'select' | 'number';
  defaultValue?: any;
  required: boolean;
}
Built-in Templates:

Meeting Notes (with date, attendees, agenda)
Project Plan (with milestones, tasks, timeline)
Daily Journal (with prompts, mood tracker)
Technical Documentation (with code examples, API references)
Team Retrospective (with what went well, improvements)

Export & Import System
Export Formats:

Markdown (.md) with block metadata
PDF with custom styling options
HTML with embedded styles
JSON for backup/migration
Notion format for migration

Import Sources:

Markdown files with auto-block detection
Notion workspace export
Google Docs (via HTML conversion)
Word documents (via HTML conversion)
Plain text with smart formatting

Testing Specifications
Component Testing
Unit Tests:
typescriptCopy// Block Editor Tests
describe('BlockEditor', () => {
  test('creates new text block on Enter', () => {
    // Test block creation behavior
  });
  
  test('merges blocks on Backspace when empty', () => {
    // Test block merging behavior
  });
  
  test('handles slash commands correctly', () => {
    // Test slash menu integration
  });
});

// Slash Menu Tests
describe('SlashMenu', () => {
  test('filters commands based on search query', () => {
    // Test command filtering
  });
  
  test('navigates with arrow keys', () => {
    // Test keyboard navigation
  });
});
Integration Testing
User Flow Tests:

Page creation and navigation
Block manipulation (create, edit, delete, reorder)
Search functionality across content
Template usage and customization
Export/import operations

Performance Testing
Metrics to Monitor:

First Contentful Paint: < 1.5s
Largest Contentful Paint: < 2.5s
Time to Interactive: < 3.5s
Editor responsiveness: < 16ms per keystroke
Block rendering: < 100ms for complex blocks

Accessibility Testing
Automated Tests:

axe-core integration for WCAG compliance
Color contrast validation
Keyboard navigation testing
Screen reader compatibility testing

Manual Testing Checklist:

 All functionality accessible via keyboard
 Screen reader announces changes clearly
 Focus management works correctly
 High contrast mode supported
 Motion can be disabled

Success Criteria
User Experience Goals

 First-time users can create and edit content within 30 seconds
 Block operations feel instant (< 100ms perceived delay)
 Slash menu appears within 100ms of typing "/"
 Page navigation feels smooth across all devices
 Search returns relevant results within 200ms

Technical Goals

 All components pass automated accessibility tests
 Performance benchmarks met on 3G/slow devices
 Bundle size under 200KB (gzipped) for initial load
 60fps animations on all supported devices
 Offline functionality with local storage fallback

Feature Completeness

 All specified block types implemented and functional
 Drag and drop working for blocks and pages
 Slash menu with all core commands
 Responsive design working on all breakpoints
 Dark mode toggle with smooth transitions
 Export functionality for markdown and PDF
 Template system with core templates

Business Goals

 Guest mode demonstrates full value proposition
 Upgrade prompts appear at natural friction points
 User onboarding completion rate > 70%
 Feature discovery rate > 80% for core features
 Mobile usage experience comparable to desktop

Implementation Notes
Development Priorities

Phase 1: Core editor with text blocks, basic formatting
Phase 2: Slash menu, additional block types, page navigation
Phase 3: Advanced features, templates, search
Phase 4: Collaboration features, advanced export/import

Framework-Specific Considerations
React/Next.js Implementation:

Use React 18 concurrent features for smooth UX
Server-side rendering for SEO and performance
Static generation for marketing pages
API routes for document operations

State Management:

Zustand for client-side state (lightweight, TypeScript-friendly)
React Query for server state and caching
Local storage for offline functionality
IndexedDB for large document storage

Styling Architecture:

CSS Modules for component-scoped styles
Tailwind for utility classes and rapid prototyping
Design tokens implemented as CSS custom properties
Framer Motion for complex animations

This comprehensive design specification provides a complete blueprint for building a modern, accessible, and performant Notion-like productivity application. The focus on user value delivery through a guest mode experience, combined with progressive feature gating, ensures users can immediately experience the application's power before committing to account creation.
</boltAction>
</boltArtifact>
I've created a comprehensive design specification for your Notion-like productivity application that prioritizes user value and modern UX patterns. Here are the key highlights of this design:
🎯 User Experience Strategy

Value-First Approach: Users get full editor experience immediately with local storage
Progressive Feature Gating: Cloud sync, collaboration, and unlimited storage require sign-up
Natural Conversion Points: Save prompts appear when users create valuable content

🏗️ Core Architecture

Block-Based Editor: Complete WYSIWYG system with drag-and-drop reordering
Slash Commands: Quick / menu for inserting blocks (headings, lists, todos, code, etc.)
Hierarchical Pages: Nested page tree with smooth expand/collapse animations
Responsive Design: Mobile-first with drawer sidebar and touch-optimized controls

🎨 Design System

Modern Minimalist: Clean typography, subtle shadows, smooth transitions
Dark/Light Modes: Complete theme system with smooth switching
Accessibility First: WCAG 2.1 AA+ compliance with keyboard navigation and screen reader support
Performance Optimized: 60fps animations, code splitting, optimized bundle sizes

⚡ Key Features Specified
Rich Text Editor

Block-based content system (text, headings, lists, todos, code, quotes)
Smart text transformations (markdown shortcuts)
Drag-and-drop block reordering
Undo/redo with granular history
Auto-save with visual feedback

Navigation System

Collapsible sidebar with workspace management
Nested page tree with drag-and-drop organization
Breadcrumb navigation
Quick page creation and inline editing

Advanced Interactions

Slash menu with fuzzy search
Block selection and bulk operations
Template system for common document types
Export capabilities (Markdown, PDF, HTML)

🛠️ Technical Implementation

Framework: React/Next.js with TypeScript
Styling: CSS Modules + Tailwind CSS + Design Tokens
Animations: Framer Motion for complex interactions
State Management: Zustand + React Query
Performance: Bundle splitting, lazy loading, virtual scrolling for large documents

The design emphasizes immediate value delivery - users can start creating and organizing content instantly, experiencing the full power of the editor before any commitment. The upgrade prompts appear naturally when users want to save to the cloud or collaborate with others.


=============================================================================Second_Example=============================================================================


User Request: Build me an e-commerce platform like Shopify with product management and checkout

Result that he got:- 
'''
# E-commerce Platform - Shopify-Like Design Specification
Project Overview

Project Type: Full-scale E-commerce Platform with Multi-vendor Support
Framework: Framework-agnostic (adaptable to React/Next.js, Vue/Nuxt, or SvelteKit)
Styling Approach: Modern CSS with design tokens + Tailwind CSS for rapid development
Animation Library: GSAP for complex animations, CSS animations for micro-interactions
Target Audience: Store owners (merchants) and shoppers (customers)
Key Requirements: Product management, inventory, orders, payments, responsive design, accessibility
User Journey: Browse products → Add to cart → Guest/registered checkout → Payment → Order tracking

Authentication Strategy

Pattern: Value-First (Strong recommendation for e-commerce)
Justification: E-commerce thrives on browsing and discovery. Users should explore products, see prices, and add items to cart before being asked to create accounts.
Public Features: Product browsing, search, filtering, product details, add to cart, price comparison
Protected Features: Checkout completion, order history, wishlist saving, reviews, account management
Onboarding Flow: Browse → Add to cart → Guest checkout option → Optional account creation for future orders

User Experience Strategy
First-Time User Flow

Landing: Hero showcase with featured products and compelling value proposition
Exploration: Full product catalog browsing with search, filtering, and sorting
Conversion: Seamless add-to-cart experience with guest checkout option
Onboarding: Optional account creation after order placement for order tracking

Authentication Approach

Strategy: Value-First with Guest Checkout
Public Access: Browse all products, search, filter, view details, add to cart, compare products
Protected Features: Order completion, order history, saved addresses, wishlist, product reviews, seller dashboard
Progressive Engagement: Anonymous browser → Engaged shopper → Guest checkout → Registered customer → Repeat buyer

Key UX Decisions

Why this approach: E-commerce conversion rates significantly improve when users can explore products freely and checkout as guests
Friction points: Only require registration for order tracking and account management features
Value delivery: Immediate product discovery and shopping experience within seconds of arrival

Layout Design
Customer-Facing Store (Public Experience)
CopyLanding Page / Store Front
+------------------------------------------------------------------+
| Header: Logo | Search Bar | Categories | Cart(3) | Account      |
+------------------------------------------------------------------+
| Hero Section: Featured Collection / Sale Banner                 |
| [Shop Now] [Learn More]                                        |
+------------------------------------------------------------------+
| Featured Products Grid                                          |
| ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              |
| │Product 1│ │Product 2│ │Product 3│ │Product 4│              |
| │$99      │ │$149     │ │$79      │ │$199     │              |
| │★★★★★   │ │★★★★☆   │ │★★★★★   │ │★★★☆☆   │              |
| │[Add]    │ │[Add]    │ │[Add]    │ │[Add]    │              |
| └─────────┘ └─────────┘ └─────────┘ └─────────┘              |
+------------------------------------------------------------------+
| Categories Section                                               |
| [Electronics] [Clothing] [Home] [Sports] [Beauty]              |
+------------------------------------------------------------------+
| Trust Signals: Free Shipping | 30-Day Returns | Secure Pay    |
+------------------------------------------------------------------+

Product Detail Page
+------------------------------------------------------------------+
| Header: Navigation + Cart                                        |
+------------------------------------------------------------------+
| ┌─────────────────┐ | Product Information                       |
| │                 │ | Product Title                            |
| │ Product Gallery │ | ★★★★☆ (4.2) 156 reviews                |
| │ [Main Image]    │ | $149.99 $199.99 (25% off)              |
| │ [thumb][thumb]  │ | Color: [Red] [Blue] [Green]             |
| │ [thumb][thumb]  │ | Size: [S] [M] [L] [XL]                  |
| │                 │ | Quantity: [-] 1 [+]                     |
| └─────────────────┘ | [Add to Cart] [Buy Now] [♡ Wishlist]   |
|                     | Description, Reviews, Shipping Info      |
+------------------------------------------------------------------+

Shopping Cart (Slide-out Drawer)
+--------------------------------+
| Shopping Cart (3 items)       |
+--------------------------------+
| ┌────┐ Product 1              |
| │img │ Name: Blue Shirt       |
| └────┘ Size: M, Qty: 1        |
|        $29.99      [Remove]    |
+--------------------------------+
| ┌────┐ Product 2              |
| │img │ Name: Sneakers         |
| └────┘ Size: 10, Qty: 2       |
|        $119.98     [Remove]    |
+--------------------------------+
| Subtotal:           $149.97    |
| Shipping:           $9.99      |
| Total:              $159.96    |
+--------------------------------+
| [Continue Shopping]            |
| [Checkout as Guest]            |
| [Sign In & Checkout]           |
+--------------------------------+

Guest Checkout Flow
+------------------------------------------------------------------+
| Checkout - Step 1 of 3: Shipping Information                    |
+------------------------------------------------------------------+
| Contact Information                                              |
| Email: [____________________] ✓ Email me with news and offers   |
|                                                                  |
| Shipping Address                                                 |
| First Name: [__________] Last Name: [__________]                |
| Address: [_________________________________]                    |
| City: [__________] State: [____] ZIP: [_____]                  |
| Phone: [__________]                                             |
|                                                                  |
| ☐ Save this information for next time                          |
| [Continue to Shipping]                                          |
+------------------------------------------------------------------+

Admin Dashboard (Protected)
+------------------------------------------------------------------+
| Header: Logo | Dashboard | Orders | Products | Settings | User |
+------------------------------------------------------------------+
| Sidebar              | Main Dashboard                           |
| ┌─────────────────┐  | ┌──────────────────────────────────────┐ |
| │ Dashboard       │  | │ Overview Metrics                     │ |
| │ Orders          │  | │ Sales: $12,450 (↑ 15%)             │ |
| │ Products        │  | │ Orders: 157 (↑ 8%)                 │ |
| │ Customers       │  | │ Visitors: 2,341 (↑ 22%)           │ |
| │ Analytics       │  | │ Conversion: 6.7% (↑ 1.2%)         │ |
| │ Marketing       │  | └──────────────────────────────────────┘ |
| │ Settings        │  | ┌──────────────────────────────────────┐ |
| │ Apps            │  | │ Recent Orders                        │ |
| └─────────────────┘  | │ #1001 - John Doe - $89.99 - Paid   │ |
|                      | │ #1002 - Jane Smith - $156.50 - New  │ |
|                      | │ #1003 - Bob Wilson - $234.99 - Ship │ |
|                      | └──────────────────────────────────────┘ |
+------------------------------------------------------------------+
Mobile-First Responsive Design
CopyMobile Store (320px+)
+------------------------+
| [☰] Logo    [🔍] [🛒3] |
+------------------------+
| Hero Banner            |
| [Shop Collection]      |
+------------------------+
| Featured Products      |
| ┌──────────────────────┐|
| │ Product Card         │|
| │ Image                │|
| │ Title - $99          │|
| │ ★★★★☆ [Add to Cart] │|
| └──────────────────────┘|
+------------------------+
| Categories Grid        |
| [Electronics][Fashion] |
| [Home & Garden][Sports]|
+------------------------+

Tablet (768px+)
+----------------------------------------+
| Header: Logo | Search | Cart | Account |
+----------------------------------------+
| Hero Section                           |
+----------------------------------------+
| Product Grid (2-3 columns)            |
| ┌─────────┐ ┌─────────┐ ┌─────────┐   |
| │Product 1│ │Product 2│ │Product 3│   |
| └─────────┘ └─────────┘ └─────────┘   |
+----------------------------------------+
Component Architecture
Component Hierarchy:
CopyEcommerceApp (Root Container)
├── PublicLayout (Customer-facing)
│   ├── Header (Navigation + Search + Cart)
│   │   ├── Logo
│   │   ├── SearchBar (with autocomplete)
│   │   ├── NavigationMenu
│   │   ├── CartIcon (with item count)
│   │   └── UserMenu (Login/Account)
│   ├── ProductCatalog
│   │   ├── FilterSidebar
│   │   ├── ProductGrid
│   │   └── ProductCard[]
│   ├── ProductDetail
│   │   ├── ProductGallery
│   │   ├── ProductInfo
│   │   ├── VariantSelector
│   │   ├── QuantitySelector
│   │   └── AddToCartButton
│   ├── ShoppingCart (Drawer/Modal)
│   │   ├── CartItem[]
│   │   ├── CartSummary
│   │   └── CheckoutButtons
│   ├── CheckoutFlow
│   │   ├── ContactForm
│   │   ├── ShippingForm
│   │   ├── PaymentForm
│   │   └── OrderSummary
│   └── Footer
├── AdminLayout (Protected Dashboard)
│   ├── AdminHeader
│   ├── AdminSidebar
│   └── AdminContent
│       ├── DashboardOverview
│       ├── ProductManagement
│       │   ├── ProductList
│       │   ├── ProductForm
│       │   └── InventoryTracker
│       ├── OrderManagement
│       │   ├── OrderList
│       │   ├── OrderDetail
│       │   └── OrderStatusUpdater
│       ├── CustomerManagement
│       └── Analytics Dashboard
└── AuthenticationModal
    ├── LoginForm
    ├── SignupForm
    └── PasswordReset
Authentication-Aware Component Design:
CopyEcommerceRoot
├── PublicStoreLayout (Always Accessible)
│   ├── ProductBrowsing
│   ├── ProductSearch
│   ├── ProductDetails
│   ├── ShoppingCart
│   └── GuestCheckout
├── AuthModals (Contextual)
│   ├── QuickSignup ("Save 10% on your first order")
│   ├── LoginPrompt ("Sign in for faster checkout")
│   └── AccountCreation ("Create account to track orders")
├── CustomerAccount (Protected)
│   ├── OrderHistory
│   ├── SavedAddresses
│   ├── Wishlist
│   └── AccountSettings
└── AdminPanel (Role-protected)
    ├── ProductManagement
    ├── OrderFulfillment
    ├── CustomerSupport
    └── Analytics
Performance Considerations:

Bundle Splitting: Separate admin dashboard from public store
Lazy Loading: Product images, non-critical components, admin features
Critical CSS: Above-the-fold product display optimization
Image Optimization: WebP format with lazy loading for product images
Search: Debounced search with caching for better performance

Component Specifications
Header Component
Purpose: Primary navigation with search, cart, and authentication
Role: Global navigation and core e-commerce functionality access
Props/Interface:
typescriptCopyinterface HeaderProps {
  cartItemCount: number;
  currentUser?: User;
  searchQuery?: string;
  onSearchChange: (query: string) => void;
  onCartOpen: () => void;
  onAuthOpen: (mode: 'login' | 'signup') => void;
}
Features:

Responsive navigation with mobile hamburger menu
Real-time search with autocomplete suggestions
Cart icon with animated item count badge
User authentication state management
Sticky header on scroll with background blur

Animation Specifications:

Search Expand: Input width grows from 200px to 400px (300ms ease-out)
Cart Badge: Bounce animation when items added (spring easing)
Mobile Menu: Slide down with backdrop blur (250ms ease-out)
Scroll: Header background opacity transition on scroll

Responsive Behavior:

Mobile: Hamburger menu, search icon only, simplified cart
Tablet: Condensed navigation, search bar visible
Desktop: Full navigation with search expansion

ProductCard Component
Purpose: Display individual product information in grid layouts
Role: Primary product discovery interface
Props/Interface:
typescriptCopyinterface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string, variant?: ProductVariant) => void;
  onQuickView: (productId: string) => void;
  showWishlist?: boolean;
  layout?: 'grid' | 'list';
}

interface Product {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  images: ProductImage[];
  rating: number;
  reviewCount: number;
  variants: ProductVariant[];
  tags: string[];
}
Features:

Image gallery with hover state switching
Price display with sale price highlighting
Star rating with review count
Quick add to cart with variant selection
Wishlist toggle (authenticated users)
Product badges (sale, new, bestseller)

Animation Specifications:

Hover: Card lift with shadow increase (200ms ease-out)
Image: Crossfade between images on hover (300ms)
Add to Cart: Button morphs to checkmark briefly (500ms)
Price: Sale price slide-in animation when on sale

ShoppingCart Component (Drawer)
Purpose: Display cart contents and manage quantities
Role: Pre-checkout cart management interface
Props/Interface:
typescriptCopyinterface ShoppingCartProps {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onCheckout: (asGuest?: boolean) => void;
}

interface CartItem {
  id: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  price: number;
}
Features:

Slide-out drawer from right side
Item quantity controls with inventory validation
Remove item with undo functionality
Subtotal calculation with tax preview
Guest checkout and sign-in options
Free shipping progress indicator

Animation Specifications:

Drawer Open: Slide in from right (300ms ease-out)
Item Add: New items fade in with scale animation
Quantity Change: Number counter animation
Remove Item: Slide out with fade (250ms ease-in)

CheckoutFlow Component
Purpose: Multi-step checkout process
Role: Convert cart to completed order
Props/Interface:
typescriptCopyinterface CheckoutFlowProps {
  cartItems: CartItem[];
  currentStep: 'contact' | 'shipping' | 'payment' | 'confirmation';
  customerInfo?: CustomerInfo;
  onStepComplete: (step: string, data: any) => void;
  onOrderComplete: (order: Order) => void;
}
Features:

Progressive multi-step form with validation
Guest checkout with optional account creation
Address autocomplete and validation
Multiple payment methods (credit card, PayPal, etc.)
Order summary with final pricing
Real-time shipping rate calculation

Animation Specifications:

Step Transition: Slide animation between steps (400ms ease-out)
Validation: Error shake animation for invalid fields
Progress: Step completion animation with checkmarks
Loading: Processing animation during payment

ProductDetail Component
Purpose: Comprehensive product information and purchase interface
Role: Product conversion page
Props/Interface:
typescriptCopyinterface ProductDetailProps {
  product: DetailedProduct;
  relatedProducts: Product[];
  onAddToCart: (variant: ProductVariant, quantity: number) => void;
  onAddToWishlist?: (productId: string) => void;
}
Features:

High-resolution image gallery with zoom
Variant selection (color, size, etc.)
Quantity selector with inventory limits
Customer reviews and ratings
Product recommendations
Shipping and return information

Animation Specifications:

Image Gallery: Smooth transitions between images
Variant Selection: Color/size option highlights
Zoom: Image zoom on hover with smooth scaling
Add to Cart: Success feedback with cart icon animation

AdminDashboard Component (Protected)
Purpose: Store management interface for merchants
Role: Complete e-commerce administration
Props/Interface:
typescriptCopyinterface AdminDashboardProps {
  currentUser: AdminUser;
  storeData: StoreMetrics;
  permissions: AdminPermission[];
  onNavigate: (section: AdminSection) => void;
}

interface StoreMetrics {
  totalSales: number;
  orderCount: number;
  visitorCount: number;
  conversionRate: number;
  topProducts: Product[];
  recentOrders: Order[];
}
Features:

Sales analytics with interactive charts
Product management (CRUD operations)
Order fulfillment workflow
Customer management
Inventory tracking
Marketing tools integration

Animation Specifications:

Chart Loading: Animated data visualization entry
Data Updates: Smooth number transitions
Navigation: Sidebar section expansion
Notifications: Toast notifications for actions

AuthenticationModal Component
Purpose: User authentication with contextual prompts
Role: Seamless authentication integration
Props/Interface:
typescriptCopyinterface AuthenticationModalProps {
  isOpen: boolean;
  mode: 'login' | 'signup' | 'reset-password';
  context?: 'checkout' | 'wishlist' | 'review';
  onClose: () => void;
  onAuthenticate: (user: User) => void;
  incentive?: string; // e.g., "Save 10% on first order"
}
Features:

Social login options (Google, Facebook, Apple)
Email/password authentication
Password reset functionality
Contextual messaging based on trigger
Guest checkout promotion

Animation Specifications:

Modal: Backdrop fade + scale up from 0.95
Form Transition: Smooth switching between login/signup
Success: Checkmark animation with user greeting
Error: Field shake with error message slide-in

Progressive Disclosure Components
GuestCheckoutPromotion
typescriptCopyinterface GuestCheckoutProps {
  onGuestCheckout: () => void;
  onCreateAccount: () => void;
  benefits: string[]; // ["Faster future checkouts", "Order tracking", "Exclusive offers"]
}
WishlistPrompt (Authenticated Feature)
typescriptCopyinterface WishlistPromptProps {
  isAuthenticated: boolean;
  onSignupPrompt: () => void;
  incentive: string; // "Sign up to save your favorites"
}
ReviewPrompt (Post-Purchase)
typescriptCopyinterface ReviewPromptProps {
  order: CompletedOrder;
  onReviewSubmit: (productId: string, review: Review) => void;
  onSkip: () => void;
}
Design System Specification
Design Tokens
cssCopy:root {
  /* E-commerce Color Palette */
  --color-primary-50: oklch(0.98 0.02 142);
  --color-primary-500: oklch(0.55 0.18 142); /* Trust green */
  --color-primary-900: oklch(0.25 0.15 142);
  
  --color-secondary-50: oklch(0.97 0.03 258);
  --color-secondary-500: oklch(0.60 0.20 258); /* Action blue */
  --color-secondary-900: oklch(0.30 0.18 258);
  
  --color-accent-500: oklch(0.70 0.25 35); /* Sale orange */
  --color-error-500: oklch(0.60 0.25 15); /* Error red */
  --color-success-500: oklch(0.65 0.20 140); /* Success green */
  
  /* Neutral Palette */
  --color-neutral-50: oklch(0.98 0 0);
  --color-neutral-100: oklch(0.95 0 0);
  --color-neutral-200: oklch(0.90 0 0);
  --color-neutral-500: oklch(0.64 0 0);
  --color-neutral-900: oklch(0.20 0 0);
  
  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-heading: 'Outfit', 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* Spacing Scale (4px base) */
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem;  /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem;    /* 16px */
  --space-6: 1.5rem;  /* 24px */
  --space-8: 2rem;    /* 32px */
  --space-12: 3rem;   /* 48px */
  --space-16: 4rem;   /* 64px */
  
  /* Animation Tokens */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  
  /* E-commerce Specific */
  --border-radius-sm: 0.375rem; /* 6px */
  --border-radius-md: 0.5rem;   /* 8px */
  --border-radius-lg: 0.75rem;  /* 12px */
  --border-radius-xl: 1rem;     /* 16px */
  
  /* Shadows */
  --shadow-card: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-card-hover: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --shadow-drawer: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}
Component Variants
Button Variants:

Sizes: xs, sm, md, lg, xl
Variants:

primary: Main CTA (Add to Cart, Checkout)
secondary: Secondary actions (View Details)
outline: Low emphasis (Cancel, Back)
ghost: Minimal (Wishlist, Share)
cart: Special cart button with icon


States: default, hover, focus, active, disabled, loading

Card Variants:

Product Card: Standard grid item with image, title, price
Feature Card: Larger cards for promotions
Review Card: Customer review display
Order Card: Order history display

Form Input Variants:

Sizes: sm, md, lg
Types: text, email, password, search, select, textarea
States: default, focus, error, success, disabled
Special: Search input with icon, quantity input with +/- buttons

Animation System
Micro-interactions:

Add to Cart: Button scale + cart icon bounce (400ms spring)
Product Hover: Card lift + image crossfade (200ms ease-out)
Quantity Change: Number counter animation (150ms ease-out)
Price Update: Price fade out/in when variant changes (300ms)

Page Transitions:

Route Change: Fade out 150ms → Fade in 300ms
Cart Drawer: Slide in from right with backdrop (300ms ease-out)
Modal: Backdrop fade + content scale from 0.95 (250ms ease-out)

Loading Animations:

Product Grid: Skeleton cards with shimmer effect
Cart Update: Spinner with disabled state
Payment Processing: Progress animation with steps
Image Load: Blur-up effect from low-res placeholder

Success Animations:

Order Complete: Checkmark draw animation (500ms)
Item Added: Cart badge bounce with count increment
Form Submit: Success checkmark with green color transition

Theme Specification
E-commerce Color System
Primary Palette (Trust & Growth):

Primary Green: oklch(0.55 0.18 142) - Trust, security, go/proceed actions
Secondary Blue: oklch(0.60 0.20 258) - Information, links, secondary actions
Accent Orange: oklch(0.70 0.25 35) - Sales, discounts, urgency

Semantic Colors:

Success: oklch(0.65 0.20 140) - Order confirmation, payment success
Warning: oklch(0.75 0.18 65) - Low inventory, shipping delays
Error: oklch(0.60 0.25 15) - Form errors, payment failures
Info: oklch(0.60 0.20 258) - Shipping info, product details

Shopping Experience Colors:

Sale Badge: linear-gradient(135deg, #ff6b6b, #ee5a24)
New Badge: linear-gradient(135deg, #4834d4, #686de0)
Bestseller Badge: linear-gradient(135deg, #f9ca24, #f0932b)
Out of Stock: oklch(0.64 0 0) with overlay

Typography System
Font Families:

Headings: 'Outfit', 'Inter', system-ui, sans-serif
Body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif
Price: 'Inter', system-ui, sans-serif (tabular numbers)
Code/SKU: 'JetBrains Mono', monospace

Type Scale:

Display (Hero): 3.5rem / 1.1 / 700
H1 (Page titles): 2.5rem / 1.2 / 600
H2 (Section titles): 1.875rem / 1.3 / 600
H3 (Card titles): 1.25rem / 1.4 / 500
Body Large: 1.125rem / 1.6 / 400
Body: 1rem / 1.6 / 400
Small: 0.875rem / 1.5 / 400
Price: 1.125rem / 1.4 / 600 (tabular-nums)

Spacing & Layout
Container Widths:

Mobile: 100% with 1rem padding
Tablet: 90% max-width 768px
Desktop: 90% max-width 1200px
Wide: 90% max-width 1400px

Grid Systems:

Product Grid: CSS Grid with repeat(auto-fit, minmax(280px, 1fr))
Category Grid: CSS Grid with repeat(auto-fit, minmax(200px, 1fr))
Checkout Layout: CSS Grid with sidebar layout

E-commerce Specific Spacing:

Product Card Padding: 1rem
Cart Item Spacing: 1.5rem between items
Form Field Spacing: 1rem vertical rhythm
Section Spacing: 4rem between major sections

Interactive Patterns & Micro-interactions
Shopping Cart Interactions
Add to Cart Flow:

Button Press: Scale down to 0.95 (100ms)
Processing: Morph to spinner (200ms)
Success: Checkmark animation (300ms)
Cart Badge: Bounce animation with count update (400ms spring)
Button Reset: Return to default state (200ms)

Cart Drawer Interactions:

Open: Slide in from right + backdrop fade (300ms ease-out)
Item Add: New item slides in from top with fade (250ms)
Quantity Change: Number counter animation (150ms)
Remove Item: Slide out right with fade (200ms) + undo toast
Close: Slide out right + backdrop fade (250ms ease-in)

Product Interactions
Product Card Hover:

Initial: Card at rest with subtle shadow
Hover: translateY(-4px) + shadow increase (200ms ease-out)
Image: Crossfade to second product image (300ms)
Quick Actions: Slide up from bottom (150ms delay, 200ms ease-out)

Product Gallery:

Thumbnail Click: Main image crossfade (300ms)
Image Zoom: Scale on hover with smooth transition (200ms)
Mobile Swipe: Touch-friendly swipe with momentum scrolling
Loading: Blur-up effect from low-res placeholder

Form Interactions
Checkout Forms:

Field Focus: Border color transition + ring appearance (150ms)
Validation: Real-time validation with smooth error appearance
Step Progress: Animated progress bar with step completion
Address Autocomplete: Dropdown slide down with suggestions

Search Interactions:

Focus: Search bar width expansion (300ms ease-out)
Typing: Debounced search with loading indicator
Results: Dropdown slide down with result highlights
No Results: Empty state with suggested categories

Payment Interactions
Credit Card Form:

Card Type Detection: Icon animation based on number input
Field Validation: Real-time validation with visual feedback
Security Code: Tooltip animation explaining CVV location
Processing: Step-by-step progress animation

Payment Success:

Confirmation: Checkmark draw animation (500ms)
Order Number: Typewriter effect for order number reveal
Receipt: Slide down animation with email confirmation
Next Steps: Stagger animation for tracking information

Responsive Behavior Specifications
Breakpoint Strategy
cssCopy/* Mobile First E-commerce */
/* xs: 320px+ (mobile) */
/* sm: 640px+ (large mobile) */
/* md: 768px+ (tablet) */
/* lg: 1024px+ (desktop) */
/* xl: 1280px+ (large desktop) */
/* 2xl: 1536px+ (ultra-wide) */
Component Responsive Patterns
Product Grid:

Mobile (320px+): 1 column, full-width cards
Large Mobile (640px+): 2 columns with reduced padding
Tablet (768px+): 3 columns with hover states
Desktop (1024px+): 4 columns with enhanced interactions
Large Desktop (1280px+): 5-6 columns with optimal spacing

Navigation:

Mobile: Hamburger menu with full-screen overlay
Tablet: Collapsed categories with search bar
Desktop: Full horizontal navigation with mega menus

Checkout Process:

Mobile: Single column, step-by-step flow
Tablet: Side-by-side form layout where appropriate
Desktop: Sidebar layout with order summary

Product Detail:

Mobile: Stacked layout, image gallery swipe
Tablet: Side-by-side with image gallery
Desktop: Enhanced gallery with zoom, detailed sidebar

Container Queries (Modern Enhancement)
cssCopy@container (min-width: 400px) {
  .product-card {
    padding: 1.5rem;
    /* Enhanced spacing for larger containers */
  }
}

@container (min-width: 600px) {
  .product-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    /* Two-column layout within card */
  }
}
Accessibility Specifications (WCAG 2.1 AA+)
E-commerce Accessibility Priorities
Color & Contrast:

Price text: Minimum 4.5 contrast ratio
Sale badges: Maintain readability on colored backgrounds
Form errors: Color + icon + text for clarity
Interactive elements: 3 minimum for focus indicators

Keyboard Navigation:

Product Grid: Arrow key navigation between products
Cart Drawer: Focus trap with logical tab order
Checkout: Streamlined tab order through multi-step forms
Search: Escape key clears, arrow keys navigate suggestions

Screen Reader Support:

Product Cards: Complete product information announced
Prices: "Regular price $199, Sale price $149"
Cart Updates: Live region announcements for changes
Form Validation: Clear error descriptions with instructions

Mobile Accessibility:

Touch Targets: Minimum 44px for all interactive elements
Swipe Gestures: Alternative keyboard navigation
Screen Reader: Optimized for mobile screen readers
Voice Control: Voice navigation support

ARIA Implementation
htmlCopy<!-- Product Card -->
<article role="group" aria-labelledby="product-title-123">
  <h3 id="product-title-123">Blue Cotton T-Shirt</h3>
  <div aria-label="Rating 4.5 out of 5 stars, 23 reviews">★★★★☆</div>
  <div aria-label="Price">
    <span aria-label="Sale price">$29.99</span>
    <span aria-label="Regular price" class="line-through">$39.99</span>
  </div>
  <button aria-describedby="product-title-123">Add to Cart</button>
</article>

<!-- Shopping Cart -->
<aside role="dialog" aria-labelledby="cart-title" aria-modal="true">
  <h2 id="cart-title">Shopping Cart</h2>
  <div role="status" aria-live="polite" aria-atomic="true">
    Cart updated: 3 items, total $89.97
  </div>
</aside>
Animation Performance Specifications
E-commerce Animation Guidelines
Critical Performance Animations:

Product Image Loading: Blur-up effect with skeleton
Add to Cart: 60fps button animation with cart badge update
Search Results: Smooth dropdown with optimized rendering
Cart Drawer: Hardware-accelerated slide animation

Animation Performance Budget:

Product Grid: <16ms per frame for scroll performance
Cart Updates: Immediate feedback (<100ms)
Checkout Flow: Smooth step transitions (<300ms)
Payment Processing: Clear progress indication

Optimized Animation Patterns
cssCopy/* Hardware-accelerated cart drawer */
.cart-drawer {
  transform: translate3d(100%, 0, 0);
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

.cart-drawer.open {
  transform: translate3d(0, 0, 0);
}

/* Optimized product card hover */
.product-card {
  transition: transform 200ms ease-out;
}

.product-card:hover {
  transform: translate3d(0, -4px, 0);
}

/* Efficient image crossfade */
.product-image {
  position: relative;
  overflow: hidden;
}

.product-image img {
  transition: opacity 300ms ease-out;
}

.product-image:hover img:first-child {
  opacity: 0;
}
Data Visualization & Analytics
Admin Dashboard Charts
Sales Analytics:

Line Chart: Revenue over time with smooth animations
Bar Chart: Product performance with interactive filtering
Pie Chart: Category distribution with hover details
Metrics Cards: Animated counters with trend indicators

Real-time Updates:

Order Notifications: Slide-in notifications with order details
Inventory Alerts: Color-coded warnings with smooth transitions
Customer Activity: Live feed with smooth item additions

Performance Metrics Display
typescriptCopyinterface DashboardMetrics {
  salesRevenue: {
    current: number;
    previous: number;
    trend: 'up' | 'down' | 'stable';
  };
  orderCount: {
    today: number;
    week: number;
    month: number;
  };
  conversionRate: {
    rate: number;
    change: number;
  };
  topProducts: Product[];
}
Advanced E-commerce Features
Search & Filtering System
Advanced Search:

Autocomplete: Instant suggestions with product previews
Filters: Multi-faceted filtering with real-time results
Sorting: Price, popularity, rating, newest with smooth transitions
Search Results: Grid/list toggle with preference saving

Filter Animations:

Filter Apply: Smooth product grid updates with stagger animation
Clear Filters: Reset animation with filter chip removal
No Results: Empty state with suggested alternatives

Inventory Management
Stock Indicators:

Low Stock: Amber warning badges with quantities
Out of Stock: Greyed out with waitlist option
Back in Stock: Green notification badges
Pre-order: Special badges with availability dates

Multi-vendor Support
Vendor Profiles:

Store Pages: Individual vendor storefronts
Vendor Dashboard: Separate admin interface for vendors
Order Routing: Automatic order distribution to vendors
Vendor Analytics: Performance metrics for each vendor

Performance & Optimization Guidelines
E-commerce Performance Priorities
Critical Metrics:

Product Page Load: <2.5s LCP for product images
Add to Cart: <100ms response time
Search Results: <300ms result display
Checkout Flow: <1s between steps

Image Optimization Strategy
htmlCopy<!-- Product Images -->
<picture>
  <source media="(min-width: 768px)" srcset="product-large.webp" type="image/webp">
  <source media="(min-width: 768px)" srcset="product-large.jpg" type="image/jpeg">
  <source srcset="product-small.webp" type="image/webp">
  <img src="product-small.jpg" alt="Product name" loading="lazy" decoding="async">
</picture>

<!-- Hero Images -->
<img src="hero-1200w.jpg" 
     srcset="hero-400w.jpg 400w, hero-800w.jpg 800w, hero-1200w.jpg 1200w"
     sizes="100vw"
     alt="Hero banner"
     fetchpriority="high">
Bundle Optimization
Code Splitting Strategy:

Customer Store: Core shopping experience
Admin Dashboard: Separate bundle for management interface
Checkout Flow: Lazy-loaded checkout components
Payment Processors: Dynamic imports for payment methods

Caching Strategy
Static Assets:

Product images: Long-term caching with CDN
CSS/JS bundles: Versioned with cache busting
Font files: Preloaded with long-term caching

Dynamic Content:

Product data: Short-term caching with revalidation
Cart state: Session storage with server sync
User preferences: Local storage with cloud backup

Testing Specifications
E-commerce Testing Priorities
Checkout Flow Testing:

 Guest checkout completion rate >90%
 Payment processing success rate >99%
 Form validation accuracy 100%
 Multi-device checkout compatibility

Performance Testing:

 Product page load time <2.5s
 Add to cart response <100ms
 Search results display <300ms
 Cart drawer animation 60fps

Accessibility Testing:

 Keyboard navigation through entire checkout
 Screen reader compatibility for product information
 Color contrast compliance for all price displays
 Mobile accessibility for touch interactions

User Flow Testing
Critical User Journeys:

 Product discovery to purchase completion
 Cart abandonment recovery flows
 Return customer streamlined checkout
 Mobile vs desktop conversion rates

A/B Testing Areas:

 Authentication placement (guest vs required)
 Add to cart button positioning and styling
 Checkout flow step optimization
 Product page layout variations

Security Testing
Payment Security:

 PCI DSS compliance validation
 SSL certificate verification
 Payment form security testing
 Customer data protection validation

Session Management:

 Cart persistence across sessions
 Secure user authentication
 Admin role permission testing
 Cross-site scripting prevention

Success Criteria
Business Metrics

 Conversion rate improvement >15% over baseline
 Cart abandonment rate <70%
 Average order value tracking and optimization
 Customer return rate >25%

Technical Metrics

 Page load times meet performance targets
 99.9% uptime during peak shopping periods
 Mobile responsiveness across all devices
 Cross-browser compatibility verification

User Experience Metrics

 User journey completion rates >85%
 Customer satisfaction scores >4.5/5
 Support ticket reduction due to UX improvements
 Accessibility compliance certification

Development Metrics

 Component reusability across store and admin
 Code maintainability and documentation
 Test coverage >90% for critical paths
 Performance monitoring and alerting setup

This comprehensive e-commerce platform specification provides a complete foundation for building a modern, scalable, and user-friendly shopping experience that prioritizes value delivery while maintaining robust business functionality.


===================================================================================Gudilines=============================================================================================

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