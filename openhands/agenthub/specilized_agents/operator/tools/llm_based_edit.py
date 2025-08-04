from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk


_FILE_EDIT_DESCRIPTION = """Edit a file in plain-text format.
* The assistant MUST provide focused draft changes for most edits, NOT complete file content.
* Use complete file content ONLY for complete rewrites or new file creation.
* For any modification to existing files (adding/changing/removing parts), use targeted draft changes with structural markers.
* IMPORTANT: For large files (e.g., > 300 lines), specify the range of lines to edit using `start` and `end` (1-indexed, inclusive). The range should be smaller than 300 lines.
* To append to a file, set both `start` and `end` to `-1`.
* If the file doesn't exist, a new file will be created with the provided content.

**WHEN TO USE COMPLETE FILE CONTENT:**
- Creating entirely new design specifications from scratch
- Complete design system rewrites (changing fundamental structure)
- Converting between completely different design patterns/frameworks
- Replacing entire specification with different approach

**WHEN TO USE FOCUSED DRAFT (most cases):**
- Adding new component specifications
- Modifying existing component requirements (even multiple ones)  
- Adding/removing design sections
- Animation specification updates
- Design iteration and enhancements
- Refactoring within existing design structure
- ANY modification that keeps existing design file structure

**FOCUSED DRAFT APPROACH:**
Use structural markers for precise changes:
- `# ANCHOR: [description]` - Locate where changes belong
- `# KEEP: [description]` - Preserve existing design content  
- `# MODIFY: [description]` - Change specific requirements
- `# ADD: [description]` - Insert new design specifications
- `# REMOVE: [description]` - Delete design content

**Example 1: Small edit - updating animation timing in component spec**
Given an existing design.md with a button component that needs animation timing changed:

CORRECT approach:
path="design.md" start=145 end=155
content=```
# ANCHOR: Button Component animation specifications around line 148
### Button Component
**Animation Specifications**:
- **Hover**: Slight lift (translateY(-1px)) + shadow increase (150ms ease-out)
- # KEEP: Existing idle and active states unchanged
- **Loading**: Spinner animation + disabled state

# MODIFY: Update focus animation timing
- **Focus**: Ring outline (200ms ease-out)  # Was: (300ms ease-out)
```

WRONG approach (don't do this for modifications):
path="design.md" start=1 end=-1
content=```
# Project Management App - Full Design Specification

## Project Overview
- **Project Type**: Full-stack project management application
- **Framework**: Next.js with TypeScript

## Component Specifications

### Button Component
**Animation Specifications**:
- **Hover**: Slight lift (translateY(-1px)) + shadow increase (150ms ease-out)
- **Focus**: Ring outline (200ms ease-out)
- **Loading**: Spinner animation + disabled state

# ... rest of entire design file
```

**Example 2: Adding multiple new component specifications - still use focused draft**
CORRECT focused approach:
path="design.md" start=250 end=260
content=```
# ANCHOR: After existing component specifications
## Component Specifications

# KEEP: All existing component specs unchanged

# ADD: New component specifications
### Modal Component
**Purpose**: Overlay dialogs for user interactions
**Animation Specifications**:
- **Entrance**: Backdrop fade + scale up from 0.95 (300ms ease-out)
- **Exit**: Backdrop fade + scale down to 0.95 (200ms ease-in)

### Tooltip Component  
**Purpose**: Contextual information display
**Animation Specifications**:
- **Show**: Fade in + slight scale (150ms ease-out)
- **Hide**: Fade out (100ms ease-in)

### LoadingSpinner Component
**Purpose**: Loading state indication
**Animation Specifications**:
- **Rotation**: Continuous spin (1s linear infinite)
- **Appearance**: Fade in (200ms ease-out)
```

**Example 3: Complete rewrite - when full content is acceptable**
For complete design approach changes or new design files:
path="design.md" start=1 end=-1
content=```
# Mobile-First Design System - Complete New Approach

## Design Philosophy
Focus on mobile experience with progressive enhancement

## Component Architecture
ComponentApp (Mobile Root)
├── MobileHeader (Touch Navigation)
├── SwipeableDrawer (Mobile Menu)
└── TouchOptimizedContent (Gesture Support)

### Mobile Component Specifications
All components designed for touch-first interaction...
```

**CRITICAL: Default to focused draft format. Use complete file content only for total design rewrites or new file creation.**
"""

LLMBasedFileEditTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='edit_file',
        description=_FILE_EDIT_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'path': {
                    'type': 'string',
                    'description': 'The absolute path to the file to be edited.',
                },
                'content': {
                    'type': 'string',
                    'description': 'A draft of the new content for the file being edited. Note that the assistant may skip unchanged lines.',
                },
                'start': {
                    'type': 'integer',
                    'description': 'The starting line number for the edit (1-indexed, inclusive). Default is 1.',
                },
                'end': {
                    'type': 'integer',
                    'description': 'The ending line number for the edit (1-indexed, inclusive). Default is -1 (end of file).',
                },
            },
            'required': ['path', 'content'],
        },
    ),
)