# CommerceX — Shopify-like E-commerce Platform (MVP to Scale)

## Project Overview
- Project Type: Multi-tenant e-commerce platform (Storefront + Merchant Admin + Checkout)
- Framework: Framework-agnostic specification; recommended implementation path: React/Next.js or Vue/Nuxt for SSR SEO, but adaptable to Angular/Svelte/Vanilla
- Styling Approach: Design tokens with CSS custom properties; utility CSS or Tailwind optional; supports component libraries
- Animation Library: CSS transitions for micro-interactions; optional GSAP/Framer Motion for complex flows
- Target Audience:
  - Merchants (owners, staff): create and manage catalogs, inventory, orders, discounts, themes
  - Shoppers: discover products, evaluate variants, checkout with minimal friction
- Key Requirements:
  - Storefront (SEO-friendly, fast, responsive)
  - Product model with variants/options, pricing, inventory, media
  - Collections/categories, search, filters, sort
  - Cart + checkout (guest checkout supported) with taxes, shipping, discounts
  - Merchant Admin (products, variants, inventory, media, discounts, orders, fulfillment, basic analytics)
  - Multi-tenant store configuration (brand, theme, currency, locale)
  - Accessibility (WCAG 2.1 AA), performance (Core Web Vitals), internationalization-ready
- User Journey:
  - Shoppers: browse → evaluate → add to cart → checkout (guest or account) → order confirmation
  - Merchants: onboard → create products → configure shipping/taxes/payments → launch → manage orders/discounts → monitor analytics

### Authentication Strategy
- Pattern: Hybrid
- Justification:
  - Storefront value-first for shoppers (browse without login, guest checkout)
  - Admin authentication-first for merchant/staff security
- Public Features:
  - Storefront browsing, product detail, cart, guest checkout, order status lookup
- Protected Features:
  - Shopper account dashboard, wishlists, order history
  - Merchant Admin (all back-office functions)
- Onboarding Flow:
  - Merchants: marketing landing → start trial → create store → guided setup (brand, payment, shipping, tax, domain) → publish
  - Shoppers: no account required to checkout; optional account creation post-purchase

## User Experience Strategy

### First-Time Shopper Flow
1. Landing/Home: Fast product discovery with featured collections and search
2. Exploration: Product list with filters, product detail with variants, price, availability
3. Conversion: Add to cart with in-context cart drawer; guest checkout default; optional account
4. Onboarding: Post-order prompt to create account for tracking and faster future checkout

### First-Time Merchant Flow
1. Marketing Landing (platform-level): Value proposition, demo store, template gallery
2. Trial Creation: Minimal form (store name, email, password); instant provision of default theme
3. Guided Setup: Stepper for brand, payment provider, shipping zones, taxes, initial product import
4. Activation: Publish store; track tasks checklist to complete setup

### Authentication Approach
- Strategy: Hybrid (Value-first storefront + Auth-first admin)
- Public Access (Storefront):
  - Home, PLP/Category, PDP, Cart, Checkout (guest), Content pages (About/FAQ)
- Protected Features:
  - Shopper: Profile, Addresses, Saved payment methods, Order history
  - Merchant: Admin suite (Products, Orders, Discounts, Settings)
- Progressive Engagement:
  - Shopper: Show value fast → ask for account after order success for account benefits
  - Merchant: Trial with limited features; upgrade gates on advanced features (custom theme, multi-channel, advanced reports)

### Key UX Decisions
- Why this approach: Minimize friction for shoppers; secure admin by design; boost trial conversion for merchants
- Friction points: Checkout complexity → one-page or stepper; shipping/tax clarity; variant selection errors → clear disabled states
- Value delivery: Immediate browsing and demo; for merchants, see store live asap with a default theme

## Layout Design

Storefront Home (Desktop)
+--------------------------------------------------------------------------------+
| Header: Logo | Search | Nav (Collections) | Account | Cart Icon (item count)  |
+--------------------------------------------------------------------------------+
| Hero Banner (seasonal/featured)                                                |
+--------------------------------------------------------------------------------+
| Collections Strip (Scrollable chips)                                          |
+--------------------------------------------------------------------------------+
| Product Grid (responsive)                                                     |
| [Card][Card][Card][Card]                                                      |
| [Card][Card][Card][Card]                                                      |
+--------------------------------------------------------------------------------+
| Footer: Nav links | Newsletter | Social | Policies                            |
+--------------------------------------------------------------------------------+

Product Detail (PDP)
+--------------------------------------------------------------------------------+
| Breadcrumbs                                                                    |
+--------------------------------------------------------------------------------+
| [Image Gallery (zoom, thumbnails)] | [Title, Ratings, Price, Availability]     |
|                                     | [Variant Selectors: Size, Color]         |
|                                     | [Quantity Stepper] [Add to Cart]          |
|                                     | [Shipping/Returns Info]                   |
|                                     | [Accordion: Details, Materials, Care]     |
+--------------------------------------------------------------------------------+
| [Related Products Carousel]                                                     |
+--------------------------------------------------------------------------------+

Cart Drawer (Overlay from Right)
+--------------------------------------+
| Items (image, title, variant, qty x) |
| Subtotal                             |
| [Checkout] [Continue Shopping]       |
+--------------------------------------+

Checkout (Stepper or Single Page)
+--------------------------------------------------+
| Contact Info | Shipping Address | Payment Method |
| Order Summary (sticky on desktop)                |
| Coupon Code | Shipping Options | Taxes Est.      |
| [Place Order]                                    |
+--------------------------------------------------+

Merchant Admin — Dashboard
+--------------------------------------------------------------------------------+
| Topbar: Store Switcher | Search | User Menu                                    |
+--------------------------------------------------------------------------------+
| Sidebar: Dashboard | Orders | Products | Inventory | Discounts | Customers     |
|           Analytics | Sales Channels | Settings                                 |
+--------------------------------------------------------------------------------+
| Content: KPI Cards | Recent Orders | Low Stock | Quick Actions                 |
+--------------------------------------------------------------------------------+

Merchant Admin — Products List
+--------------------------------------------------------------------------------+
| Toolbar: [Add Product] [Import] [Export] [Filter] [Search]                     |
+--------------------------------------------------------------------------------+
| Table: Checkbox | Image | Title | Status | SKU | Price | Inventory | Updated   |
| Row actions: Edit | Duplicate | Archive                                     |
+--------------------------------------------------------------------------------+

Merchant Admin — Product Editor
+--------------------------------------------------------------------------------+
| Header: Product Title [Status Badge] [Save] [More]                             |
+--------------------------------------------------------------------------------+
| Left: Details Card                                                             |
| - Title, Description (Rich text), Media (Uploader & Gallery)                   |
| - Pricing (Price, Compare-at, Taxable)                                         |
| - Variants (Options, Variant Table with SKUs)                                  |
| Right: Organization                                                            |
| - Status (Draft/Active), Collections, Tags                                     |
| - Inventory (per variant), Shipping (weight), SEO preview                      |
+--------------------------------------------------------------------------------+

## Component Architecture

AppRoot
├── StorefrontApp (Public)
│   ├── StorefrontLayout
│   │   ├── Header
│   │   ├── NavPrimary
│   │   ├── SearchBar + Autocomplete
│   │   ├── CartIcon
│   │   └── Footer
│   ├── HomePage
│   │   ├── HeroBanner
│   │   ├── CollectionChips
│   │   └── ProductGrid
│   ├── PLP (Product Listing Page)
│   │   ├── FilterSidebar / FilterBar
│   │   ├── SortControl
│   │   └── ProductGrid → ProductCard[]
│   ├── PDP
│   │   ├── Breadcrumbs
│   │   ├── ImageGallery
│   │   ├── PriceDisplay
│   │   ├── RatingSummary
│   │   ├── InventoryBadge
│   │   ├── VariantSelector (Options, Swatches)
│   │   ├── QuantityStepper
│   │   ├── AddToCartButton
│   │   ├── AccordionDetails
│   │   └── RelatedProducts
│   ├── CartDrawer
│   │   └── CartLineItem[]
│   └── Checkout
│       ├── CheckoutStepper | OnePageCheckout
│       ├── AddressForm
│       ├── ShippingMethodSelector
│       ├── PaymentMethodSelector
│       ├── CouponField
│       └── OrderSummary
├── ShopperAccount (Protected)
│   ├── Profile
│   ├── Addresses
│   ├── Orders
│   └── SavedPaymentMethods
├── MerchantAdmin (Protected)
│   ├── AdminLayout
│   │   ├── Sidebar
│   │   └── Topbar
│   ├── Dashboard
│   ├── Products
│   │   ├── ProductTable
│   │   └── ProductFilters
│   ├── ProductEditor
│   │   ├── DetailsForm (Title, Description)
│   │   ├── MediaUploader + MediaGallery
│   │   ├── PricingForm
│   │   ├── VariantManager (Options, VariantTable)
│   │   ├── InventoryPanel
│   │   ├── ShippingPanel
│   │   ├── SEOCard
│   │   └── SaveBar
│   ├── Orders
│   │   ├── OrderTable
│   │   └── OrderDetailPanel (Timeline, Fulfillment, Refund)
│   ├── Discounts
│   │   ├── DiscountTable
│   │   └── DiscountEditor
│   ├── Customers
│   ├── Analytics (Charts)
│   └── Settings
│       ├── StoreBranding
│       ├── PaymentsConfig
│       ├── ShippingZones
│       ├── Taxes
│       └── SalesChannels
└── Shared
    ├── Modal, Drawer, Tooltip, Toast
    ├── DataTable, Pagination, EmptyState
    ├── Breadcrumbs, Tabs, Accordion
    ├── Button, Input, Select, Toggle, Badge, Chip
    ├── Skeletons/Shimmers
    └── ThemeProvider (Design Tokens)

### Authentication-Aware Component Design
AppRoot
├── PublicLayout (Storefront)
├── AuthLayout (Shopper account, Merchant login)
└── ProtectedLayout
    ├── ShopperAccount
    └── MerchantAdmin

### Performance Considerations
- Bundle Splitting: Route-based splitting for storefront pages and admin sections
- Lazy Loading: CartDrawer, Modals, rich-text editor, media uploader, analytics charts
- Critical CSS: Inline above-the-fold for homepage hero + header; defer rest
- Image Optimization: Responsive images, lazy loading below the fold, WebP/AVIF
- Caching Strategy: SSR/SSG for SEO pages; edge caching; CDN for media
- Search: Debounced search with incremental results; worker/off-main-thread parsing where applicable

## Component Specifications

### ProductCard
Purpose: Compact representation for PLP and grids
Role: Core discovery unit
Props/Interface:
```typescript
interface Money {
  amount: number; // in minor units or decimal (specify globally)
  currency: string;
  compareAtAmount?: number;
}
interface VariantSummary { id: string; title: string; available: boolean; }
interface ProductCardProps {
  id: string;
  title: string;
  handle: string;
  price: Money;
  image: { src: string; alt: string };
  rating?: { average: number; count: number };
  badges?: string[]; // "New", "Sale"
  variants?: VariantSummary[];
  onClick?: (id: string) => void;
}
```
Features:
- Image hover zoom, quick add (if single variant), sale/stock badges
- Wishlist icon (optional)
- Responsive grid resizing
Animation:
- Entrance: fade-in + slight rise (0.3s ease-out, staggered)
- Hover: lift + shadow increase; image pan 2-3%
- Loading: skeleton shimmer
Responsive:
- Mobile: full-width rows or 2-col grid
- Desktop: 3-5 columns
Accessibility:
- Semantic figure/content; alt text; focus ring; keyboard-activatable

### VariantSelector
Purpose: Select product options (size, color)
Props:
```typescript
interface VariantOption {
  name: string; // "Size"
  values: { value: string; available: boolean }[];
}
interface VariantSelectorProps {
  options: VariantOption[];
  selected: Record<string, string>;
  onChange: (name: string, value: string) => void;
}
```
Features:
- Disabled/unavailable combinations reflected instantly
- Swatches for color, pill buttons for size
Animation:
- Hover/focus states; disabled state dim
Responsive:
- Stack on mobile
Accessibility:
- Use radio groups; ARIA role="radiogroup"; announce availability

### ImageGallery
Props:
```typescript
interface ImageGalleryProps {
  images: { src: string; alt: string }[];
}
```
Features:
- Thumbnails with keyboard nav; zoom modal; swipe on mobile
Animation:
- Fade between images (0.2s)
A11y:
- Proper labeling; escape closes zoom modal; focus trap in modal

### PriceDisplay
Props:
```typescript
interface PriceDisplayProps {
  price: Money;
  showCompareAt?: boolean;
  currencyDisplay?: 'symbol' | 'code';
}
```
Features:
- Compare-at with strike-through; currency formatting with locale
A11y:
- Screen reader announcements: “on sale for X, regular price Y”

### AddToCartButton
Props:
```typescript
interface AddToCartButtonProps {
  variantId?: string; // required when product has variants
  quantity: number;
  disabled?: boolean;
  onAdd: (variantId: string, quantity: number) => Promise<void>;
}
```
Features:
- Loading state; success toast; update cart drawer
Animation:
- Press scale 0.98; loading spinner; success checkmark

### CartDrawer
Props:
```typescript
interface CartLineItem {
  id: string;
  title: string;
  variantTitle?: string;
  price: Money;
  quantity: number;
  image?: { src: string; alt: string };
}
interface CartDrawerProps {
  items: CartLineItem[];
  subtotal: Money;
  onChangeQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}
```
Features:
- Editable quantities; remove; show shipping/tax at checkout
Animation:
- Slide-in from right (0.35s ease-out), backdrop fade
A11y:
- Drawer focus trap; ESC to close; announce item changes

### CheckoutForm (One-page or Stepper)
Props:
```typescript
interface Address { firstName: string; lastName: string; line1: string; line2?: string; city: string; region?: string; postalCode: string; country: string; phone?: string; }
interface CheckoutFormProps {
  email: string;
  shippingAddress: Address;
  billingAddress?: Address | 'same';
  shippingMethods: { id: string; label: string; price: Money; eta?: string }[];
  paymentMethods: { id: string; type: 'card' | 'wallet' | 'cod'; label: string }[];
  onSubmit: (payload: any) => Promise<void>;
}
```
Features:
- Address validation; auto-complete; show taxes/shipping after address
- Coupon entry; order notes
Animation:
- Step transitions slide/fade; inline validation micro-jiggle on error
A11y:
- Clear field labels; error associations; SR-friendly totals

### Admin: ProductTable
Props:
```typescript
interface ProductRow {
  id: string; title: string; status: 'Draft'|'Active'|'Archived';
  sku?: string; price?: Money; inventory?: number; updatedAt: string;
}
interface ProductTableProps {
  rows: ProductRow[];
  selection: string[];
  onSelect: (ids: string[]) => void;
  onAction: (action: 'edit'|'duplicate'|'archive'|'delete', ids: string[]) => void;
}
```
Features:
- Sorting, filtering, bulk actions, inline status badges
Animation:
- Row hover highlight; sort icon rotate
A11y:
- Data table semantics; keyboard selection; ARIA for sorting

### Admin: ProductEditor
Purpose: Full CRUD for product
Features:
- Rich text description; media drag-and-drop; variant matrix (auto-generate SKUs), per-variant price/inventory
- SaveBar with dirty state detection; autosave draft
Animation:
- Save state feedback: saving… saved ✓
A11y:
- Form structure; section headings; error summaries

[Add similar specs for MediaUploader, VariantManager, OrderTable, OrderDetailPanel, DiscountEditor, ShippingMethodSelector, AddressForm, CouponField, RatingSummary, InventoryBadge, FilterBar, SortControl, SearchAutocomplete, Toast, Modal, Drawer, Tabs, Accordion, etc.]

## Component Interfaces

Example: VariantManager
State Requirements:
- options: e.g., [{ name: 'Size', values: ['S','M','L'] }]
- variants: derived Cartesian product; editable matrix for price/SKU/inventory
- dirty state tracking; validation for duplicate SKUs

Child Component Props:
- OptionEditor: { option, onAddValue, onRemoveValue }
- VariantTable: { variants, onChangeField, onBulkEdit }
- SKUGenerator: { pattern, onGenerate }

Example: Cart Store
- State: items[], subtotal, currency
- Actions: add(variantId, qty), remove(itemId), setQty(itemId, qty), clear()
- Persistence: localStorage/sessionStorage; sync with server on login

## Design System Specification

### Design Tokens
```css
:root {
  /* Colors */
  --color-primary-50: #eef2ff;
  --color-primary-500: #6366f1;
  --color-primary-900: #1e1b4b;

  --color-accent-500: #22c55e;

  --color-neutral-50: #f9fafb;
  --color-neutral-200: #e5e7eb;
  --color-neutral-500: #6b7280;
  --color-neutral-900: #111827;

  --color-success-500: #16a34a;
  --color-warning-500: #f59e0b;
  --color-error-500: #ef4444;
  --color-info-500: #3b82f6;

  /* Typography */
  --font-sans: 'Inter', system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;

  /* Spacing (4px scale) */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;

  /* Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.15);

  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
}
```

### Component Variants
- Buttons:
  - Sizes: sm, md, lg
  - Variants: primary, secondary, outline, ghost, destructive
  - States: default, hover, active, focus, disabled, loading
- Inputs:
  - Sizes: sm, md
  - States: default, focus, error, success, disabled
- Badges:
  - Variants: info, success, warning, error, sale, new

### Animation System
Micro-interactions:
- Button press: scale 0.98 for 100ms
- Card hover: translateY(-2px) + shadow lift
- Drawer: slide-in with backdrop fade
Page transitions:
- Storefront route: fade/slide subtle
- Admin route: fade only for speed
Data animations:
- Tables: row fade-in on filter; skeletons on load

## Theme Specification
- Color System: Primary (brand), Neutral (text/background), Semantic (status)
- Light/Dark Modes: tokens flip text/background; maintain contrast
- Typography System:
  - Headings: Inter 600-700; body: Inter 400-500
  - Scale: 1.125 modular for admin; 1.2 for storefront hero
- Font Loading:
  - Preload hero font weights; font-display: swap

## Advanced CSS Specifications

Modern Layout:
```css
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-6);
}
.checkout-layout {
  display: grid;
  grid-template-columns: 1fr minmax(320px, 420px);
  gap: var(--space-8);
}
@container (min-width: 480px) {
  .card { padding: var(--space-4); }
}
```

Performance:
- Inline critical CSS for header/hero
- Defer non-critical CSS; use preload hints for fonts
- Use transform/opacity for 60fps animations
- Use contain where isolating complex components

## Interactive Patterns & Micro-interactions
- Header: sticky with slight shadow on scroll
- Search: input expands on focus; results dropdown with keyboard nav
- Filters: accordion with smooth open; applied filters show as chips with removable animation
- PDP: swatch selection with availability tooltips; error shake if unavailable combo clicked
- Checkout: auto-progress to next step on valid completion; spinner on payment submission
- Admin: SaveBar appears when dirty; toast to confirm saved; drag-and-drop in media uploader with progress bars

## Design Patterns for Better UX
- Guest Checkout by default; optional account creation post-purchase
- Lazy Registration for shoppers
- Social Proof on storefront (reviews count); on platform marketing (merchant testimonials)
- Contextual Auth for shopper account-only features
- Guided Setup for merchants with checklist and progress bar

## Responsive Behavior Specifications
Breakpoints (mobile-first):
- Base: 320+, sm: 640+, md: 768+, lg: 1024+, xl: 1280+
Navigation:
- Mobile: hamburger → full-screen drawer; cart as icon with badge
- Desktop: full nav with dropdown megamenus (optional, accessible)
Product Grid:
- 1-2 columns mobile, 3-4 tablet, 4-6 desktop
Checkout:
- One column mobile; two columns desktop (form + summary sticky)

## Accessibility Specifications (WCAG 2.1 AA+)
- Contrast: ≥4.5:1 text, ≥3:1 large text and focus indicators
- Keyboard:
  - Logical tab order, skip links, focus traps in modals/drawers
  - ESC closes modals/drawers; ENTER/SPACE activates buttons
- Screen Reader:
  - ARIA for tables, dialogs, alerts, live regions for cart updates
  - Proper labels for inputs and controls
- Semantics:
  - Landmarks (header, main, nav, footer, aside), h1-h6 hierarchy
  - Data tables with scoped headers, captions where needed
- Forms:
  - Error messages programmatically associated; summaries at top

## Animation Performance Specifications
- Use transform/opacity for animations; avoid layout thrashing
- prefers-reduced-motion support:
```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 1ms !important; transition-duration: 1ms !important; }
}
```

## Data Visualization Patterns (Admin)
- Sales Overview: line chart (revenue), bar chart (orders by day)
- Top Products: bar chart; click to filter products table
- Conversion Funnel: step bars; hover tooltips
- Refresh strategy: light transitions; no jarring redraws

## Advanced Form Patterns
- Product Editor:
  - Multi-section with collapsible groups
  - Variant matrix with bulk edit
  - Media drag-and-drop with progress and reordering
- Checkout:
  - Postal code auto-formatting; address autocompletion optional
  - Real-time validation; show shipping/tax after address step

## Performance & Optimization Guidelines
- Core Web Vitals:
  - LCP <2.5s, CLS <0.1, INP/FID <100ms
- SEO:
  - SSR/SSG for PLP/PDP; structured data (Product, Offer, Breadcrumb)
- Images:
  - srcset/sizes; AVIF/WebP; lazy load below fold; blur-up placeholder
- Code:
  - Split admin and storefront; dynamic import for heavy widgets (rich text, charts)
- Caching:
  - CDN for media; HTTP caching for product pages; ETag for API responses

## Platform Architecture Notes (Non-implementation, high-level “what”)
- Multi-tenant Store Model:
  - Store: id, domain(s), currency, locale, theme, settings
  - Catalog: Product, Variant, Option, Media, Collection
  - Commerce: Cart, Checkout, Order, Fulfillment, Discount, Tax lines
  - Customers: Shopper profiles, addresses, payment methods (vaulted via gateway)
- Integration Adapters (abstracted to interfaces):
  - PaymentGatewayAdapter: Stripe/Adyen/etc.
  - TaxAdapter: Built-in rules or TaxJar/Avalara
  - ShippingAdapter: Carrier rating (optional MVP: flat/rules-based)
  - SearchAdapter: Native + optional Algolia/Elastic
- Theming:
  - Theme tokens and template slots; safe areas for merchant customization

## Testing Specifications
- Visual Regression: component states (cards, buttons, forms), dark/light modes
- Accessibility: axe-core, Lighthouse, manual keyboard and SR passes
- Performance: Web Vitals monitoring; page-level budgets; image audit
- UX Testing:
  - Time to first value for shoppers <30s
  - Checkout completion time target <90s
  - Merchant: time-to-first-product <5 min
- Success Criteria:
  - Responsive across breakpoints
  - WCAG 2.1 AA compliance
  - Core Web Vitals in green
  - 60fps animations with reduced motion support

## Implementation Readiness Checklist (for developers)
Foundation
- [ ] Design tokens implemented
- [ ] Base components (Button, Input, Modal, Drawer, Toast)
Storefront
- [ ] Header/Nav/Search/Cart icon with badge
- [ ] Product Grid + ProductCard
- [ ] PDP with VariantSelector and ImageGallery
- [ ] Cart state + CartDrawer
- [ ] Checkout form with Address, Shipping, Payment, Summary
Admin
- [ ] Admin layout (Sidebar, Topbar)
- [ ] Products list with filters and actions
- [ ] Product Editor (Details, Media, Pricing, Variants, Inventory)
- [ ] Orders list + Order detail panel
System
- [ ] i18n hooks
- [ ] Accessibility pass
- [ ] Telemetry for funnel metrics
- [ ] Adapter interfaces for payments/tax/shipping

## Assumptions to Confirm
- Payment provider: default Stripe; adapters optional
- Taxes: simple inclusive/exclusive config to start; adapters optional
- Shipping: fixed/rules-based for MVP; carriers in phase 2
- Multi-tenant: one platform → many stores (subdomains or custom domain)
- Currencies/locales: single currency per store for MVP; multi-currency later
- Reviews: out-of-scope for MVP (integrate later)
- Gift cards, subscriptions: later phase
- Sales channels/marketplaces: later phase
- Theme editor: token-based starter; WYSIWYG editor later phase