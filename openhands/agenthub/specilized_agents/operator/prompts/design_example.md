# StreamForge - Prime Video-Style Streaming Platform Design Specification

## Project Overview
- **Project Type**: Full-stack streaming platform with consumer and admin interfaces
- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling Approach**: TailwindCSS + shadcn/ui components
- **Animation Library**: CSS animations with Framer Motion for complex interactions
- **Target Audience**: 
  - Public viewers (browsing, searching, watching content)
  - Admin/Editors (upload content, manage metadata, publishing)
- **Key Requirements**: Dark theme, Prime Video UX patterns, neutral branding, HLS playback, Supabase integration
- **User Journey**: Immediate content discovery → Deep content exploration → Seamless playback experience

### Authentication Strategy
- **Pattern**: Value-First with Guest Mode
- **Justification**: Users should experience the platform's content discovery and browsing before requiring authentication. This builds trust and demonstrates value immediately.
- **Public Features**: Browse content, view trailers, search, see recommendations
- **Protected Features**: Full playback, continue watching, watchlists, account management
- **Onboarding Flow**: Content browsing → Guest playback → Natural sign-up prompts → Account creation

## User Experience Strategy

### First-Time User Flow
1. **Landing**: Hero showcase with featured content and compelling value proposition
2. **Exploration**: Full content catalog browsing with search, filtering, and carousels
3. **Conversion**: Seamless playback experience with guest viewing option
4. **Onboarding**: Optional account creation after viewing content for watchlist/history features

### Authentication Approach
- **Strategy**: Value-First with Progressive Feature Gating
- **Public Access**: Browse all content, search, filter, view details, watch trailers
- **Protected Features**: Full playback, continue watching, saved lists, account management
- **Progressive Engagement**: Anonymous browser → Engaged viewer → Guest playback → Registered user

### Key UX Decisions
- **Why this approach**: Streaming platforms thrive on content discovery. Users need to experience the catalog before committing to sign-up.
- **Friction points**: Minimized by showing full functionality upfront, natural upgrade prompts
- **Value delivery**: Immediate content discovery and high-quality browsing experience within seconds of arrival

## Layout Design

### Consumer Experience (Desktop)
```
+--------------------------------------------------------------------------------+
| Header: Logo | Home | TV Shows | Movies | Categories | Search | Account      |
+--------------------------------------------------------------------------------+
| Hero Banner: Featured Content                                                  |
| ┌────────────────────────────────────────────────────────────────────────────┐ |
| |                                                                            | |
| | [Play] [More Info]                                                         | |
| |                                                                            | |
| └────────────────────────────────────────────────────────────────────────────┘ |
+--------------------------------------------------------------------------------+
| Continue Watching Carousel                                                 ≫   |
| ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       |
| │Content 1│ │Content 2│ │Content 3│ │Content 4│ │Content 5│ │Content 6│       |
| └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘       |
+--------------------------------------------------------------------------------+
| Trending Now Carousel                                                      ≫   |
| ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       |
| │Content 1│ │Content 2│ │Content 3│ │Content 4│ │Content 5│ │Content 6│       |
| └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘       |
+--------------------------------------------------------------------------------+
| New Releases Carousel                                                      ≫   |
| ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       |
| │Content 1│ │Content 2│ │Content 3│ │Content 4│ │Content 5│ │Content 6│       |
| └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘       |
+--------------------------------------------------------------------------------+
| By Genre: Action                                                           ≫   |
| ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       |
| │Content 1│ │Content 2│ │Content 3│ │Content 4│ │Content 5│ │Content 6│       |
| └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘       |
+--------------------------------------------------------------------------------+
| Footer: Links, Social, Legal                                               ≫   |
+--------------------------------------------------------------------------------+
```

### Content Detail Page (Desktop)
```
+--------------------------------------------------------------------------------+
| Header: Logo | Home | TV Shows | Movies | Categories | Search | Account      |
+--------------------------------------------------------------------------------+
| Content Detail                                                                 |
| ┌─────────────────┐ | Title Information                                      |
| │                 │ |                                                        |
| │   Hero Image    │ | Title                                                  |
| │                 │ | Year • Rating • Duration                             |
| │                 │ | Genres                                                 |
| └─────────────────┘ |                                                        |
|                     | Overview                                               |
|                     |                                                        |
|                     | [ ▶ Play ] [ ⓘ More Info ] [ + My List ]              |
|                     |                                                        |
|                     | Cast & Crew                                            |
|                     |                                                        |
|                     | Episodes (for series)                                  |
|                     |                                                        |
|                     | More Like This                                     ≫   |
|                     | ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       |
|                     | │Content 1│ │Content 2│ │Content 3│ │Content 4│       |
|                     | └─────────┘ └─────────┘ └─────────┘ └─────────┘       |
+--------------------------------------------------------------------------------+
```

### Player Interface (Desktop)
```
+--------------------------------------------------------------------------------+
| [X] Close Player                                                               |
+--------------------------------------------------------------------------------+
|                                                                                |
|                              Video Content                                     |
|                                                                                |
|                                                                                |
|                                                                                |
|                                                                                |
|                                                                                |
|                                                                                |
|                                                                                |
| [Title]                                                             [Settings] |
| [Play/Pause] [Rewind] [Forward] [Time] [Progress] [Time] [Volume] [Captions]   |
|                                                                                |
+--------------------------------------------------------------------------------+
| Up Next:                                                                       |
| ┌────────────┐                                                                 |
| │Next Episode│ Title of Next Episode                                           |
| └────────────┘                                                                 |
+--------------------------------------------------------------------------------+
```

### Admin Interface (Desktop)
```
+--------------------------------------------------------------------------------+
| Header: Logo | Dashboard | Library | Upload | Activity | Account            |
+--------------------------------------------------------------------------------+
| Sidebar                    | Main Content Area                               |
| ┌────────────────────────┐ | ┌─────────────────────────────────────────────┐ |
| │ Dashboard              │ | │ Dashboard Overview                          │ |
| │ Library                │ | │                                             │ |
| │ Upload                 │ | │ Metrics:                                    │ |
| │ Activity               │ | │ - Total Content: 142                        │ |
| │ Settings               │ | │ - Encoding Queue: 3                         │ |
| │ Users                  │ | │ - Storage Used: 2.4TB                       │ |
| └────────────────────────┘ | └─────────────────────────────────────────────┘ |
+--------------------------------------------------------------------------------+
```

### Mobile Layout
```
Mobile Consumer Experience (320px+)
+----------------------------+
| [☰] Logo           [🔍][👤] |
+----------------------------+
| Hero Banner                |
|                            |
| [▶ Play] [ⓘ More Info]    |
+----------------------------+
| Continue Watching       ≫  |
| ┌─────┐ ┌─────┐ ┌─────┐    |
| │ C1  │ │ C2  │ │ C3  │    |
| └─────┘ └─────┘ └─────┘    |
+----------------------------+
| Trending Now            ≫  |
| ┌─────┐ ┌─────┐ ┌─────┐    |
| │ C1  │ │ C2  │ │ C3  │    |
| └─────┘ └─────┘ └─────┘    |
+----------------------------+

Mobile Admin Interface
+----------------------------+
| [☰] Admin          [🔔][👤] |
+----------------------------+
| Dashboard Overview         |
|                            |
| Metrics:                   |
| - Total Content: 142       |
| - Encoding Queue: 3        |
| - Storage Used: 2.4TB      |
+----------------------------+
| Quick Actions              |
| [Upload Content]          |
| [View Library]            |
| [Check Activity]          |
+----------------------------+
```

## Component Architecture

### Component Hierarchy:
```
StreamForgeApp (Root Container)
├── AppShell (Layout Manager)
│   ├── Header (Navigation)
│   │   ├── Logo
│   │   ├── PrimaryNavigation
│   │   ├── SearchBar
│   │   └── UserMenu
│   ├── MainContent (Page Router)
│   └── Footer
├── ConsumerArea
│   ├── HomePage
│   │   ├── HeroBanner
│   │   ├── ContentCarousel[] (Continue Watching, Trending, etc.)
│   │   └── GenreSection[]
│   ├── ContentDetailPage
│   │   ├── ContentHero
│   │   ├── ContentInfo
│   │   ├── ActionButtons
│   │   ├── CastCrew
│   │   ├── EpisodesList (for series)
│   │   └── Recommendations
│   ├── PlayerPage
│   │   ├── VideoPlayer
│   │   ├── PlayerControls
│   │   └── UpNextOverlay
│   ├── SearchPage
│   │   ├── SearchFilters
│   │   └── SearchResults
│   ├── CategoryPage
│   │   └── ContentGrid
│   ├── AccountPage
│   │   ├── ProfileManagement
│   │   ├── WatchHistory
│   │   └── Watchlist
│   └── AuthPages
│       ├── SignIn
│       ├── SignUp
│       └── PasswordReset
├── AdminArea
│   ├── AdminDashboard
│   │   ├── MetricsOverview
│   │   └── QuickActions
│   ├── ContentLibrary
│   │   ├── LibraryFilters
│   │   ├── ContentTable
│   │   └── BulkActions
│   ├── UploadContent
│   │   ├── FileUploader
│   │   ├── MetadataForm
│   │   └── AssetManagement
│   ├── EditMetadata
│   │   ├── ContentForm
│   │   └── PublishingControls
│   └── ActivityMonitor
│       ├── EncodingQueue
│       └── SystemLogs
└── Modals
    ├── AuthModal
    ├── AddToListModal
    └── ReportIssueModal
```

### Authentication-Aware Component Design:
```
StreamForgeRoot
├── PublicLayout (Always Accessible)
│   ├── ContentBrowsing
│   ├── ContentSearch
│   ├── ContentDetails
│   └── GuestPlayback
├── AuthModals (Contextual)
│   ├── QuickSignup ("Sign up to save your watchlist")
│   ├── LoginPrompt ("Sign in to continue watching")
│   └── AccountCreation ("Create account to track your viewing")
├── ProtectedLayout (Authenticated Users)
│   ├── ContinueWatching
│   ├── PersonalizedRecommendations
│   ├── WatchHistory
│   ├── Watchlist
│   └── AccountSettings
└── AdminLayout (Role-protected)
    ├── ContentManagement
    ├── UserManagement
    ├── AnalyticsDashboard
    └── SystemMonitoring
```

### Performance Considerations:
- **Bundle Splitting**: Separate consumer and admin areas, lazy load non-critical components
- **Lazy Loading**: Content images, non-critical components, admin features
- **Critical CSS**: Above-the-fold hero and navigation optimization
- **Image Optimization**: WebP format with lazy loading for content images
- **Virtualization**: For large content grids and lists

## Component Specifications

### Header Component
**Purpose**: Primary navigation with search and user authentication
**Role**: Global navigation and core platform functionality access
**Props/Interface**: 
```typescript
interface HeaderProps {
  currentUser?: User;
  searchQuery?: string;
  onSearchChange: (query: string) => void;
  onAuthOpen: (mode: 'login' | 'signup') => void;
}
```
**Features**: 
- Responsive navigation with mobile hamburger menu
- Real-time search with autocomplete suggestions
- User authentication state management
- Sticky header on scroll with background blur
- Dark theme with high contrast elements

**Animation Specifications**:
- **Search Expand**: Input width grows from 200px to 400px (300ms ease-out)
- **Mobile Menu**: Slide down with backdrop blur (250ms ease-out)
- **Scroll**: Header background opacity transition on scroll
- **Navigation Hover**: Underline animation on navigation items

**Responsive Behavior**:
- **Mobile**: Hamburger menu, search icon only, simplified user menu
- **Tablet**: Condensed navigation, search bar visible
- **Desktop**: Full navigation with search expansion

### ContentCard Component
**Purpose**: Display individual content information in grid/carousel layouts
**Role**: Primary content discovery interface
**Props/Interface**: 
```typescript
interface ContentCardProps {
  content: ContentItem;
  variant?: 'poster' | 'landscape';
  onPlay: (contentId: string) => void;
  onDetails: (contentId: string) => void;
  onAddToList?: (contentId: string) => void;
  isAuthenticated?: boolean;
}

interface ContentItem {
  id: string;
  title: string;
  year: number;
  rating: string;
  duration: string;
  genres: string[];
  imageUrl: string;
  isSeries?: boolean;
  episodeCount?: number;
  progress?: number; // For continue watching
}
```
**Features**: 
- Responsive image display (poster 2:3 or landscape 16:9)
- Hover state with play button overlay
- Progress indicator for partially watched content
- Genre badges and rating display
- Skeleton loading states
- Focus management for keyboard navigation

**Animation Specifications**:
- **Hover**: Card scale up with shadow increase (200ms ease-out)
- **Image Load**: Fade in with blur-up effect
- **Progress Bar**: Smooth fill animation when progressing
- **Skeleton**: Pulse animation during loading

**Responsive Behavior**:
- **Mobile**: Fixed width cards with touch-friendly targets
- **Tablet**: Responsive grid with 3-4 columns
- **Desktop**: Responsive grid with 5-6 columns, enhanced hover states

### HeroBanner Component
**Purpose**: Showcase featured content with immersive visual experience
**Role**: Primary marketing and content discovery interface
**Props/Interface**: 
```typescript
interface HeroBannerProps {
  featuredContent: FeaturedContent;
  onPlay: (contentId: string) => void;
  onDetails: (contentId: string) => void;
}

interface FeaturedContent {
  id: string;
  title: string;
  description: string;
  year: number;
  rating: string;
  duration: string;
  genres: string[];
  backdropUrl: string;
  logoUrl?: string;
  isSeries?: boolean;
}
```
**Features**: 
- Full-width backdrop with gradient overlay
- Content information overlay with title, description, metadata
- Primary and secondary action buttons (Play, More Info)
- Responsive image handling for different screen sizes
- Dynamic text sizing based on content length

**Animation Specifications**:
- **Entrance**: Fade in with slide up animation (500ms ease-out)
- **Button Hover**: Scale up with shadow enhancement (150ms ease-out)
- **Background Load**: Blur-up effect from low-res placeholder
- **Text Reveal**: Staggered animation for title and description

**Responsive Behavior**:
- **Mobile**: Compact layout with vertical stacking
- **Tablet**: Medium layout with reduced text
- **Desktop**: Full immersive experience with large backdrop

### ContentCarousel Component
**Purpose**: Horizontal scrolling content sections with navigation controls
**Role**: Content organization and discovery interface
**Props/Interface**: 
```typescript
interface ContentCarouselProps {
  title: string;
  contents: ContentItem[];
  onViewAll?: () => void;
  onPlay: (contentId: string) => void;
  onDetails: (contentId: string) => void;
  onAddToList?: (contentId: string) => void;
  isAuthenticated?: boolean;
}
```
**Features**: 
- Horizontal scroll with snap points
- Navigation arrows for desktop
- Touch/drag support for mobile
- Responsive item counts based on screen size
- "View All" option for category exploration
- Focus management for keyboard navigation

**Animation Specifications**:
- **Scroll**: Smooth scrolling with momentum
- **Arrow Hover**: Fade in with scale animation
- **Item Focus**: Highlight with border and scale
- **Snap Point**: Magnetic snapping to items

**Responsive Behavior**:
- **Mobile**: 2-3 items visible with 16px gutters
- **Tablet**: 3-4 items visible with 24px gutters
- **Desktop**: 5-6 items visible with 24px gutters

### VideoPlayer Component
**Purpose**: HLS video playback with comprehensive controls
**Role**: Core content consumption interface
**Props/Interface**: 
```typescript
interface VideoPlayerProps {
  src: string;
  title: string;
  onNext?: () => void;
  onNextTitle?: string;
  onExit: () => void;
  captions?: CaptionTrack[];
  subtitles?: SubtitleTrack[];
}
```
**Features**: 
- HLS.js integration for adaptive streaming
- Fullscreen and theater mode support
- Playback controls (play/pause, seek, volume)
- Captions and subtitle support
- Quality selection menu
- Up-next overlay for series
- Keyboard shortcuts (space, arrow keys, f, m)
- Touch-friendly controls for mobile

**Animation Specifications**:
- **Controls Fade**: Smooth fade in/out on hover/movement
- **Fullscreen Transition**: Scale animation with backdrop
- **Up Next**: Slide in from bottom with timer
- **Volume Control**: Smooth slider animation

**Responsive Behavior**:
- **Mobile**: Large touch targets, simplified controls
- **Tablet**: Balanced control layout
- **Desktop**: Full feature set with keyboard shortcuts

### AdminLibraryTable Component
**Purpose**: Content management table for administrators
**Role**: Content inventory and management interface
**Props/Interface**: 
```typescript
interface AdminLibraryTableProps {
  contents: AdminContentItem[];
  onEdit: (contentId: string) => void;
  onDelete: (contentId: string) => void;
  onPublish: (contentId: string) => void;
  filters: LibraryFilters;
  onFiltersChange: (filters: LibraryFilters) => void;
}

interface AdminContentItem {
  id: string;
  title: string;
  type: 'movie' | 'series';
  status: 'draft' | 'published' | 'encoding' | 'error';
  createdAt: Date;
  updatedAt: Date;
  views: number;
  encodingProgress?: number;
}

interface LibraryFilters {
  status: string[];
  type: string[];
  search: string;
  sortBy: string;
}
```
**Features**: 
- Sortable columns with visual indicators
- Filterable content with multi-select options
- Bulk action support (publish, delete)
- Status indicators with color coding
- Responsive design for different screen sizes
- Loading states and empty states

**Animation Specifications**:
- **Row Hover**: Background color transition
- **Status Change**: Smooth color transition
- **Filter Apply**: Table refresh with fade animation
- **Bulk Action**: Slide down confirmation panel

**Responsive Behavior**:
- **Mobile**: Card-based layout with stacked information
- **Tablet**: Condensed table with horizontal scroll
- **Desktop**: Full table with all columns visible

## Design System Specification

### Design Tokens
```css
:root {
  /* Color System - Dark Theme */
  --color-background: oklch(0.15 0 0); /* Deep navy/ink */
  --color-surface: oklch(0.20 0 0); /* Slightly lighter surface */
  --color-surface-hover: oklch(0.25 0 0); /* Hover state */
  --color-border: oklch(0.30 0 0); /* Subtle borders */
  --color-overlay: rgba(0, 0, 0, 0.7); /* Modal overlays */
  
  --color-text-primary: oklch(0.95 0 0); /* Primary text */
  --color-text-secondary: oklch(0.75 0 0); /* Secondary text */
  --color-text-tertiary: oklch(0.60 0 0); /* Tertiary text */
  --color-text-disabled: oklch(0.45 0 0); /* Disabled text */
  
  --color-primary-50: oklch(0.90 0.10 250); /* Light primary */
  --color-primary-500: oklch(0.65 0.25 250); /* Primary brand */
  --color-primary-900: oklch(0.35 0.20 250); /* Dark primary */
  
  --color-accent-red: oklch(0.65 0.25 25); /* Error/accent red */
  --color-accent-green: oklch(0.70 0.20 140); /* Success green */
  --color-accent-yellow: oklch(0.80 0.20 80); /* Warning yellow */
  
  /* Semantic Colors */
  --color-success: var(--color-accent-green);
  --color-warning: var(--color-accent-yellow);
  --color-error: var(--color-accent-red);
  --color-info: var(--color-primary-500);
  
  /* Typography */
  --font-display: 'Space Grotesk', 'Outfit', system-ui, sans-serif;
  --font-heading: 'Space Grotesk', 'Outfit', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  
  /* Spacing Scale (4px base) */
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem;  /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem;    /* 16px */
  --space-5: 1.25rem; /* 20px */
  --space-6: 1.5rem;  /* 24px */
  --space-8: 2rem;    /* 32px */
  --space-10: 2.5rem; /* 40px */
  --space-12: 3rem;   /* 48px */
  --space-16: 4rem;   /* 64px */
  
  /* Animation Tokens */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  
  /* Layout */
  --border-radius-sm: 0.25rem; /* 4px */
  --border-radius-md: 0.5rem;  /* 8px */
  --border-radius-lg: 0.75rem; /* 12px */
  --border-radius-xl: 1rem;    /* 16px */
  --border-radius-full: 9999px;
  
  /* Shadows */
  --shadow-card: 0 4px 6px -1px rgba(0, 0, 0, 0.25);
  --shadow-card-hover: 0 10px 15px -3px rgba(0, 0, 0, 0.35);
  --shadow-modal: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  
  /* Z-Index */
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
}
```

### Component Variants
**Button Variants**:
- **Sizes**: xs, sm, md, lg, xl
- **Variants**: primary, secondary, outline, ghost, link
- **States**: default, hover, focus, active, disabled, loading
- **Special**: play button with icon, icon-only controls

**Input Variants**:
- **Sizes**: sm, md, lg
- **States**: default, focus, error, success, disabled
- **Types**: text, email, password, search, textarea, select
- **Special**: search input with icon, file uploader

**Card Variants**:
- **Poster**: 2:3 aspect ratio for movie/show posters
- **Landscape**: 16:9 aspect ratio for featured content
- **Skeleton**: Loading state with shimmer animation
- **Interactive**: Hover states with play button overlay

### Animation System
**Micro-interactions**:
- **Button Press**: Scale down 0.95 for 100ms
- **Card Hover**: Lift with shadow increase (200ms ease-out)
- **Input Focus**: Border color transition + ring appearance
- **Loading States**: Pulse animation for skeletons

**Page Transitions**:
- **Route Change**: Fade out 150ms → Fade in 300ms
- **Modal**: Backdrop fade + scale up from 0.95
- **Drawer**: Slide in from edge with backdrop

**Data Animations**:
- **Chart Load**: Stagger animation 100ms delay per element
- **List Items**: Stagger fade-in 50ms delay per item
- **Progress**: Smooth fill animation with easing

## Theme Specification

### Color System
**Primary Palette**:
- Primary: oklch(0.65 0.25 250) - Deep blue for primary actions
- Secondary: oklch(0.70 0.15 300) - Complementary accent color
- Accent: oklch(0.75 0.20 25) - Red for important actions/errors

**Semantic Colors**:
- Success: oklch(0.70 0.20 140) - Green for success states
- Warning: oklch(0.80 0.20 80) - Yellow for warnings
- Error: oklch(0.65 0.25 25) - Red for errors
- Info: oklch(0.65 0.25 250) - Blue for informational messages

**Neutral Palette**:
- Background: oklch(0.15 0 0) - Deep navy/ink background
- Surface: oklch(0.20 0 0) - Slightly lighter surface
- Text: oklch(0.95 0 0) - High contrast text
- Border: oklch(0.30 0 0) - Subtle borders

### Typography System
**Font Families**:
- Display: 'Space Grotesk', 'Outfit', system-ui, sans-serif
- Headings: 'Space Grotesk', 'Outfit', system-ui, sans-serif
- Body: 'Inter', system-ui, sans-serif
- Code: 'JetBrains Mono', monospace

**Type Scale**:
- Display: 3.5rem / 1.1 / 700
- H1: 2.5rem / 1.2 / 600
- H2: 1.875rem / 1.3 / 600
- H3: 1.5rem / 1.4 / 500
- H4: 1.25rem / 1.4 / 500
- Body Large: 1.125rem / 1.6 / 400
- Body: 1rem / 1.6 / 400
- Small: 0.875rem / 1.5 / 400
- Caption: 0.75rem / 1.4 / 400

**Font Loading Strategy**:
- **Preload**: Space Grotesk for headings, Inter for body text
- **Swap**: Font-display: swap for performance
- **Fallbacks**: System font stack for immediate rendering

### Spacing & Layout
**Spacing Scale**: 4px base unit (0.25rem)
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

**Layout Patterns**:
- **Container**: Max-width with responsive padding
- **Grid System**: CSS Grid with responsive columns
- **Card Layouts**: Consistent padding and spacing

**Border Radius**: 
- sm: 4px, md: 8px, lg: 12px, xl: 16px, full: 9999px

**Shadows**: 
- sm: subtle depth, md: card elevation, lg: modal/dropdown, xl: drawer

## Interactive Patterns & Micro-interactions

### Content Card Interactions
**Default Card**:
- **Idle**: Base state with subtle shadow
- **Hover**: Scale up (1.05) + shadow increase + play button fade in
- **Focus**: Ring outline with keyboard navigation
- **Loading**: Skeleton animation
- **Progress**: Progress bar at bottom with smooth fill

### Navigation Interactions
**Menu Items**:
- **Hover**: Background color transition + text color change
- **Active**: Bold text + accent color + indicator line
- **Submenu**: Slide down with stagger animation

**Mobile Navigation**:
- **Menu Toggle**: Hamburger to X transformation
- **Menu Slide**: Full-height overlay with backdrop blur
- **Menu Items**: Stagger animation on open/close

### Video Player Interactions
**Player Controls**:
- **Idle**: Controls fade out after 3 seconds of inactivity
- **Active**: Controls fade in on mouse movement
- **Hover**: Button scale up with shadow enhancement
- **Seek**: Smooth progress bar scrubbing with preview thumbnail
- **Volume**: Vertical slider with smooth transition

**Fullscreen**:
- **Enter**: Scale animation with backdrop
- **Exit**: Reverse scale animation
- **Controls**: Re-positioned for fullscreen layout

### Form Interactions
**Input Fields**:
- **Focus**: Border color transition + ring appearance
- **Valid**: Green border with checkmark icon
- **Invalid**: Red border with shake animation
- **Typing**: Character counter with color coding

**File Upload**:
- **Drag Over**: Border color change + background highlight
- **Uploading**: Progress bar with percentage
- **Success**: Checkmark animation with file preview
- **Error**: Error message with retry option

## Responsive Behavior Specifications

### Breakpoint Strategy
```css
/* Mobile First Approach */
/* xs: 320px+ (mobile) */
/* sm: 640px+ (large mobile) */
/* md: 768px+ (tablet) */
/* lg: 1024px+ (desktop) */
/* xl: 1280px+ (large desktop) */
/* 2xl: 1536px+ (ultra-wide) */
```

### Component Responsive Patterns
**Navigation**:
- **Mobile**: Hamburger menu with full-screen overlay
- **Tablet**: Collapsible sidebar with icons
- **Desktop**: Full horizontal navigation with mega menus

**Content Grid**:
- **Mobile**: 2 columns with 16px gutters
- **Tablet**: 3-4 columns with 24px gutters
- **Desktop**: 5-6 columns with 24px gutters

**Hero Banner**:
- **Mobile**: Stacked layout with compact text
- **Tablet**: Medium layout with reduced text
- **Desktop**: Full immersive experience with large backdrop

**Video Player**:
- **Mobile**: Fullscreen by default with large touch targets
- **Tablet**: Theater mode option with responsive controls
- **Desktop**: Full feature set with keyboard shortcuts

## Accessibility Specifications (WCAG 2.1 AA+)

### Color & Contrast
- **Text Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Interactive Elements**: Minimum 3:1 contrast for focus indicators
- **Color Independence**: Information not conveyed by color alone

### Keyboard Navigation
**Tab Order**:
- Logical reading order
- Skip links for main content
- Focus traps for modals and dropdowns

**Keyboard Shortcuts**:
- **ESC**: Close modals, dropdowns, cancel actions
- **ENTER/SPACE**: Activate buttons and controls
- **Arrow Keys**: Navigate menus and lists
- **F**: Toggle fullscreen
- **M**: Toggle mute
- **Space**: Play/pause

### Screen Reader Support
**ARIA Labels**:
- Descriptive labels for all interactive elements
- Live regions for dynamic content updates
- Landmarks for page structure navigation

**Semantic HTML**:
- Proper heading hierarchy (h1-h6)
- Lists for grouped content
- Tables with proper headers and captions
- Form labels explicitly associated with inputs

### Focus Management
**Visual Focus Indicators**:
- High contrast focus rings (3:1 minimum)
- Custom focus styles for branded experience
- Skip links for keyboard users

**Focus Behavior**:
- Focus trap in modals
- Focus restoration after modal close
- Logical tab order maintenance

## Animation Performance Specifications

### 60fps Animation Guidelines
**Optimized Properties**:
- Use `transform` instead of changing `left/top/width/height`
- Use `opacity` for fade effects
- Use `scale()` instead of changing dimensions
- Use `translate3d()` to trigger hardware acceleration

**Animation Performance Budget**:
- **Simple interactions**: <16ms per frame
- **Complex animations**: Use `requestAnimationFrame`
- **Scroll animations**: Use `IntersectionObserver`

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  .video-player-controls {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

### Animation Implementation Patterns
**CSS Animations** (for simple interactions):
```css
.fade-in {
  animation: fadeIn 0.3s ease-out;
}

.slide-up {
  animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
```

**JavaScript Animations** (for complex interactions):
- **Framer Motion**: For React projects with complex state-based animations
- **GSAP**: For high-performance timeline animations and morphing
- **Web Animations API**: For vanilla JavaScript projects

## Data Visualization Patterns

### Admin Dashboard Charts
**Metrics Display**:
- **Animated Counters**: Smooth number transitions with easing
- **Progress Bars**: Animated fill with percentage display
- **Status Indicators**: Color-coded badges with tooltips

**System Monitoring**:
- **Encoding Queue**: Real-time progress visualization
- **Storage Usage**: Donut charts with capacity indicators
- **Activity Logs**: Timeline with expandable details

### Table Enhancements
**Admin Library Table**:
- **Sorting**: Column header animations with indicators
- **Filtering**: Real-time filtering with row animations
- **Pagination**: Smooth page transitions
- **Row Selection**: Checkbox animations with bulk actions
- **Expandable Rows**: Smooth expand/collapse with content fade

**Performance Optimizations**:
- **Virtual Scrolling**: For large datasets (1000+ rows)
- **Progressive Loading**: Load data as user scrolls
- **Debounced Search**: Optimize filter performance

## Advanced Form Patterns

### Metadata Management
**Dynamic Forms**:
- **Conditional Fields**: Smooth slide transitions for conditional fields
- **Field Groups**: Collapsible sections with animations
- **Validation**: Real-time validation as fields appear

### File Upload Patterns
**Drag & Drop**:
- **Drop Zone**: Visual feedback with border and background changes
- **Preview**: Image thumbnails with loading states
- **Progress**: File upload progress with cancellation
- **Multiple Files**: List view with individual progress bars

## Performance & Optimization Guidelines

### Critical Rendering Path
**Above-the-fold Optimization**:
- Inline critical CSS (max 14KB)
- Preload critical fonts and images
- Defer non-critical JavaScript
- Optimize LCP (Largest Contentful Paint) to <2.5s

### Bundle Optimization
**Code Splitting Strategy**:
- Route-based splitting for pages
- Component-based splitting for large components
- Vendor bundling for third-party libraries
- Dynamic imports for conditional features

### Image Optimization
**Responsive Images**:
- Use `srcset` and `sizes` attributes
- WebP format with fallbacks
- Lazy loading for below-the-fold images
- Placeholder images during loading

### Animation Performance
**Hardware Acceleration**:
- Use `transform3d()` to trigger GPU acceleration
- Apply `will-change` property before animations
- Remove `will-change` after animations complete
- Use `contain` property for isolated animations

## Testing Specifications

### Visual Regression Testing
**Automated Testing**:
- Screenshot comparisons for component states
- Cross-browser visual testing
- Responsive design validation
- Dark/light mode variations

### Accessibility Testing
**Automated Tools**:
- axe-core integration for automated a11y testing
- Lighthouse accessibility audits
- Color contrast validation

**Manual Testing**:
- Keyboard navigation testing
- Screen reader testing (NVDA, JAWS, VoiceOver)
- Focus management validation

### Performance Testing
**Core Web Vitals**:
- LCP (Largest Contentful Paint): <2.5s
- FID (First Input Delay): <100ms
- CLS (Cumulative Layout Shift): <0.1

**Animation Performance**:
- 60fps validation for all animations
- Frame rate monitoring during interactions
- Memory usage optimization

### UX Testing Additions
**User Flow Testing**:
- [ ] Time to first content discovery (should be <5 seconds)
- [ ] Conversion funnel optimization (browsing → playback → signup)
- [ ] A/B testing for authentication placement
- [ ] User journey completion rates
- [ ] Drop-off point analysis

**Onboarding Metrics**:
- [ ] Signup conversion rate
- [ ] Time to first playback
- [ ] Feature discovery rate
- [ ] User retention after first session

### Success Criteria:
- [ ] All specified components created and functional
- [ ] Responsive design works on all breakpoints
- [ ] Accessibility requirements met (WCAG 2.1 AA)
- [ ] Performance targets achieved (Core Web Vitals)
- [ ] Animations run at 60fps with reduced motion support
- [ ] Code follows specified patterns and conventions
- [ ] Visual regression tests pass
- [ ] Cross-browser compatibility verified
- [ ] User experience optimized for value delivery
- [ ] Authentication pattern appropriate for application type

## Branding & Illustration

### StreamForge Brand Identity
**Brand Name**: StreamForge
**Concept**: A neutral, modern streaming platform name that suggests content creation and delivery

**Logo Design**:
- **Primary Mark**: Geometric 'S' formed by two overlapping triangles creating a play button impression
- **Color Variants**: 
  - Light: oklch(0.95 0 0) on dark backgrounds
  - Dark: oklch(0.15 0 0) on light backgrounds
  - Accent: oklch(0.65 0.25 250) for primary brand applications
- **Usage Guidelines**:
  - Minimum size: 24px for digital applications
  - Clear space: Equal to height of logo mark
  - Do not rotate or distort
  - Always maintain contrast with background

**Typography**:
- **Primary**: Space Grotesk for headings and display
- **Secondary**: Inter for body text and UI elements
- **Monospace**: JetBrains Mono for technical information

**Color Palette Application**:
- **Primary Actions**: oklch(0.65 0.25 250) - Play buttons, primary CTAs
- **Secondary Actions**: oklch(0.70 0.15 300) - Secondary buttons, links
- **Accents**: oklch(0.75 0.20 25) - Error states, important notifications
- **Neutrals**: oklch(0.15 0 0) to oklch(0.95 0 0) - Backgrounds, text, UI elements

## Content Model Cues

### Core Entities
**Video Content**:
```typescript
interface Video {
  id: string;
  title: string;
  description: string;
  type: 'movie' | 'series';
  genres: string[];
  releaseYear: number;
  rating: string;
  duration: number; // in minutes
  posterImageUrl: string;
  backdropImageUrl: string;
  trailerUrl?: string;
  hlsUrl: string;
  subtitles: SubtitleTrack[];
  cast: CastMember[];
  crew: CrewMember[];
  createdAt: Date;
  updatedAt: Date;
  status: 'draft' | 'published' | 'encoding' | 'error';
  views: number;
}

interface Series extends Video {
  seasons: Season[];
  totalEpisodes: number;
}

interface Season {
  id: string;
  seasonNumber: number;
  title: string;
  episodes: Episode[];
}

interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  duration: number;
  hlsUrl: string;
  subtitles: SubtitleTrack[];
  createdAt: Date;
  updatedAt: Date;
}

interface SubtitleTrack {
  id: string;
  language: string;
  label: string;
  url: string;
}

interface CastMember {
  id: string;
  name: string;
  character: string;
  imageUrl: string;
}

interface CrewMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  watchHistory: WatchHistoryItem[];
  watchlist: string[]; // content IDs
  preferences: UserPreferences;
}

interface WatchHistoryItem {
  contentId: string;
  progress: number; // 0-100
  lastWatched: Date;
  isCompleted: boolean;
}

interface UserPreferences {
  language: string;
  subtitles: boolean;
  autoplayNext: boolean;
  quality: 'auto' | 'hd' | 'sd';
}
```

## Implementation Notes

### Development Priorities
**Phase 1**: Core consumer experience
- Home page with carousels
- Content detail pages
- Basic video player
- User authentication

**Phase 2**: Enhanced consumer features
- Continue watching
- Search and filtering
- Watchlist functionality
- Account management

**Phase 3**: Admin interface
- Content management
- Upload pipeline
- Metadata editing
- System monitoring

**Phase 4**: Advanced features
- Recommendations engine
- Social features
- Mobile optimizations
- Performance enhancements

### Framework-Specific Considerations
**Next.js 14 Implementation**:
- App Router for file-based routing
- Server Components for data fetching
- Static generation for marketing pages
- API routes for content operations
- Middleware for authentication

**State Management**:
- React Context for global state (user, theme)
- Zustand for complex client-side state
- React Query for server state and caching
- Local storage for offline functionality

**Styling Architecture**:
- Tailwind CSS for utility classes
- shadcn/ui for accessible components
- CSS Modules for component-scoped styles
- Design tokens implemented as CSS custom properties
- Framer Motion for complex animations

This comprehensive design specification provides a complete blueprint for building a modern, accessible, and performant streaming platform that prioritizes user value delivery through a guest browsing experience, combined with progressive feature gating for authenticated users.