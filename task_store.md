# Amazon-Style E-commerce Platform Design

## Project Overview
- **Project Type**: Enterprise E-commerce Platform (Multi-vendor Marketplace)
- **Framework**: Framework-agnostic (React/Next.js recommended for optimal performance)
- **Styling Approach**: Modern CSS with design tokens + Tailwind CSS for component library
- **Animation Library**: Framer Motion for complex interactions + GSAP for high-performance animations
- **Target Audience**: Global consumers, third-party sellers, platform administrators
- **Key Requirements**: Scalable architecture, real-time features, secure payments, advanced search, mobile-first design
- **User Journey**: Browse immediately → Add to cart → Create account at checkout → Full platform access

### Authentication Strategy
- **Pattern**: Value-First (Amazon Model)
- **Justification**: E-commerce success depends on reducing purchase friction. Users should browse, search, and add items to cart without any barriers. Account creation happens naturally at checkout or when users want to save preferences.
- **Public Features**: Product browsing, search, filtering, product details, reviews reading, cart management, guest checkout
- **Protected Features**: Wishlist, order history, reviews writing, seller dashboard, admin panel, personalized recommendations
- **Progressive Engagement**: Anonymous browser → Guest purchaser → Registered customer → Prime member → Seller → Admin

## User Experience Strategy

### First-Time User Flow
1. **Landing**: Immediate product showcase with trending items, deals, categories
2. **Exploration**: Full product catalog access with advanced search and filtering
3. **Engagement**: Add to cart, compare products, read reviews - all without signup
4. **Conversion**: Account creation during checkout with clear benefits explanation
5. **Retention**: Post-purchase experience that encourages account completion

### Authentication Approach
- **Strategy**: Value-First with Guest Checkout
- **Public Access**: 
  - Full product catalog browsing
  - Advanced search and filtering
  - Product details and reviews
  - Shopping cart management
  - Guest checkout process
  - Order status with email/order number
- **Protected Features**: 
  - Wishlist and saved items
  - Order history and reordering
  - Writing reviews and Q&A
  - Seller registration and dashboard
  - Admin panel access
  - Personalized recommendations
- **Progressive Engagement**: Natural account creation points with clear value propositions

### Key UX Decisions
- **Why Value-First**: E-commerce conversion rates increase 35% when purchase friction is minimized
- **Friction Points**: Only require registration when user gains clear value (order history, wishlist, reviews)
- **Value Delivery**: Users can complete entire shopping experience in under 2 minutes without signup

## Layout Design

### Landing Page (First Experience)
```
═══════════════════════════════════════════════════════════════════════════
║ Header: [🏪 Logo] [🔍 Search: "What are you looking for?"] [📍 Location] [🛒 Cart] [👤 Sign In] ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Navigation: Electronics | Fashion | Home | Books | Sports | More...       ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Hero Carousel Section                                                     ║
║ ┌─────────────────────────────────────────────────────────────────────┐   ║
║ │ 🎯 "Prime Day Deals - Up to 70% Off"                              │   ║
║ │ [Shop Now] [See All Deals]                          📱💻🏠        │   ║
║ │ Auto-rotating carousel with featured products/deals                 │   ║
║ └─────────────────────────────────────────────────────────────────────┘   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Quick Access Categories (Hover animations)                               ║
║ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐       ║
║ │ 📱     │ │ 👕     │ │ 🏠     │ │ 📚     │ │ 🎮     │ │ 🚗     │       ║
║ │Electronics│ │Fashion │ │ Home   │ │ Books  │ │Gaming  │ │Auto    │       ║
║ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘       ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ "Deals & Featured Products" - Horizontal scrolling                       ║
║ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ [→]                   ║
║ │$99  │ │$49  │ │$149 │ │$29  │ │$199 │ │$79  │                       ║
║ │★★★★★│ │★★★★☆│ │★★★★★│ │★★★☆☆│ │★★★★★│ │★★★★☆│                       ║
║ │📱Pro │ │🎧BT │ │💻Lap │ │📖Bk │ │🎮Con │ │👟Run │                       ║
║ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘                       ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ "Trending Products" - Personalized recommendations                        ║
║ ┌─────────────────────────────────────────────────────────────────────┐   ║
║ │ Based on browsing trends and popular items                          │   ║
║ │ Grid layout with hover effects and quick actions                    │   ║
║ └─────────────────────────────────────────────────────────────────────┘   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Footer: Customer Service | Careers | About | Investor Relations | etc.   ║
═══════════════════════════════════════════════════════════════════════════

Interactions:
- Search bar: Autocomplete with suggestions and recent searches
- Cart icon: Shows item count, hover preview
- Hero carousel: Auto-advance, manual navigation, pause on hover
- Category cards: Scale on hover, smooth navigation transitions
- Product cards: Image zoom on hover, quick add to cart button
- All CTAs: Smooth loading states and micro-feedback
```

### Product Search Results
```
═══════════════════════════════════════════════════════════════════════════
║ [🔍 "wireless headphones"] [📍 Deliver to: 90210] [🛒 Cart (3)] [👤 Account] ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Breadcrumb: Home > Electronics > Headphones > Wireless                    ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────────┐ ┌─────────────────────────────────────────────────┐   ║
║ │ Filters         │ │ Search Results (1,247 results)                 │   ║
║ │ ▼ Department    │ │ Sort by: [Featured ▼] [List▦] [Grid▦]         │   ║
║ │ ☑ Headphones    │ ├─────────────────────────────────────────────────┤   ║
║ │ ☐ Earbuds      │ │ ┌─────┐ Product Name                           │   ║
║ │ ☐ Gaming       │ │ │[IMG]│ ★★★★☆ (2,547) | Prime | Free Shipping  │   ║
║ │                │ │ └─────┘ $89.99 [Add to Cart] [♡ Wishlist]     │   ║
║ │ ▼ Price        │ │ • Noise canceling • 30hr battery • Fast charge│   ║
║ │ $○────●────○$ 200│ ├─────────────────────────────────────────────────┤   ║
║ │                │ │ ┌─────┐ Another Product                        │   ║
║ │ ▼ Brand        │ │ │[IMG]│ ★★★★★ (5,234) | Choice | Free Shipping  │   ║
║ │ ☑ Sony (234)   │ │ └─────┘ $149.99 [Add to Cart] [♡]             │   ║
║ │ ☑ Bose (156)   │ │ • Premium sound • Quick pair • Voice assistant │   ║
║ │ ☐ Apple (89)   │ │ ├─────────────────────────────────────────────────┤   ║
║ │                │ │ [More products continue...]                      │   ║
║ │ ▼ Rating       │ │                                                 │   ║
║ │ ☑ 4★ & up      │ │ Pagination: ← [1] 2 3...15 →                   │   ║
║ └─────────────────┘ └─────────────────────────────────────────────────┘   ║
═══════════════════════════════════════════════════════════════════════════

Interactions:
- Filters: Real-time search result updates with smooth transitions
- Price slider: Immediate feedback with result count updates
- Sort dropdown: Ajax loading with skeleton states
- Add to Cart: Button transforms to loading spinner → success checkmark
- Wishlist: Heart animation on click (guest users see signup prompt)
- Product images: Hover zoom with multiple angles
- Infinite scroll or pagination with smooth loading states
```

### Product Detail Page
```
═══════════════════════════════════════════════════════════════════════════
║ Navigation bar with search and account                                   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Breadcrumb: Electronics > Headphones > Sony > WH1000XM5                 ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────────────┐ ┌─────────────────────────────────────────────┐   ║
║ │ Product Images      │ │ Sony WH-1000XM5 Wireless Headphones        │   ║
║ │ ┌─────────────────┐ │ │ ★★★★★ 4.4 (15,847 ratings) | 2,341 Q&A     │   ║
║ │ │   Main Image    │ │ │                                             │   ║
║ │ │   [Zoom icon]   │ │ │ Price: $379.99 (was $399.99) Save $20      │   ║
║ │ └─────────────────┘ │ │ 🎯 Deal of the Day - expires in 2:34:17    │   ║
║ │ [●][○][○][○][○]    │ │                                             │   ║
║ │ [360° View]         │ │ ✓ FREE delivery by Wed, Dec 13             │   ║
║ │                     │ │ ✓ FREE Returns until Jan 31                │   ║
║ └─────────────────────┘ │ ✓ 2-year warranty included                  │   ║
║                         │                                             │   ║
║ ┌─────────────────────┐ │ Color: ○ Black ○ Silver ○ Midnight Blue    │   ║
║ │ Video Player        │ │ Quantity: [1 ▼] (12 available)             │   ║
║ │ ▶️ Product Demo     │ │                                             │   ║
║ │                     │ │ [🛒 Add to Cart] [⚡ Buy Now] [♡ Add to List]│   ║
║ └─────────────────────┘ │                                             │   ║
║                         │ 🔒 Secure transaction | 📦 Ships from Amazon│   ║
║                         │ 📞 Customer support available 24/7          │   ║
║                         └─────────────────────────────────────────────┘   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Tabbed Content Section                                                   ║
║ [📋 Description] [📊 Specs] [⭐ Reviews] [❓ Q&A] [📦 Shipping]         ║
║ ┌─────────────────────────────────────────────────────────────────────┐   ║
║ │ Product Description Content                                         │   ║
║ │ • Industry-leading noise cancellation                              │   ║
║ │ • 30-hour battery with quick charge                                 │   ║
║ │ • Multipoint connection to two devices                              │   ║
║ │ • Speak-to-chat technology                                          │   ║
║ │ [Read more...] [▲ Less]                                             │   ║
║ └─────────────────────────────────────────────────────────────────────┘   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ "Frequently bought together" + "Customers also viewed"                   ║
║ [Product recommendations carousel with add to cart options]              ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Customer Reviews Summary                                                 ║
║ ★★★★★ 4.4 out of 5 | 15,847 global ratings                             ║
║ [5★ ████████████████░░ 67%] [4★ ████████░░░░░░░░░░ 20%]                 ║
║ Most recent reviews with verified purchase badges                        ║
═══════════════════════════════════════════════════════════════════════════

Interactions:
- Image gallery: Smooth transitions, zoom on hover, lightbox on click
- Color selection: Visual feedback with availability check
- Add to Cart: Loading state → success confirmation with cart preview
- Buy Now: Direct checkout flow for signed-in users
- Quantity selector: Inventory validation with live updates
- Tabs: Smooth content switching with loading states
- Reviews: Expandable with helpful/not helpful voting
- Q&A: Real-time posting for signed-in users
```

### Shopping Cart & Checkout Flow
```
Shopping Cart Page:
═══════════════════════════════════════════════════════════════════════════
║ 🛒 Shopping Cart (3 items) + 💝 Saved for Later (2 items)              ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────────────────────────────────────────────────────────────┐   ║
║ │ [✓] ┌───────┐ Sony Headphones WH-1000XM5                        │   ║
║ │     │ [IMG] │ Color: Black | In stock                            │   ║
║ │     └───────┘ $379.99 [Qty: 1 ▼] [Delete] [Save for later]     │   ║
║ ├─────────────────────────────────────────────────────────────────────┤   ║
║ │ [✓] ┌───────┐ iPhone Case - Clear Protective                    │   ║
║ │     │ [IMG] │ For iPhone 15 Pro | Prime | In stock             │   ║
║ │     └───────┘ $24.99 [Qty: 2 ▼] [Delete] [Save for later]      │   ║
║ └─────────────────────────────────────────────────────────────────────┘   ║
║                                                                           ║
║ ┌─────────────────────────────────────────────────────────────────────┐   ║
║ │ Order Summary                                                       │   ║
║ │ Items (3):                                        $429.97           │   ║
║ │ Shipping & handling:                             FREE               │   ║
║ │ ─────────────────────────────────────────────                     │   ║
║ │ Total before tax:                                $429.97           │   ║
║ │ Estimated tax:                                   $34.40            │   ║
║ │ ─────────────────────────────────────────────                     │   ║
║ │ Order total:                                     $464.37           │   ║
║ │                                                                     │   ║
║ │ [🔄 Proceed to Checkout]                                           │   ║
║ └─────────────────────────────────────────────────────────────────────┘   ║
═══════════════════════════════════════════════════════════════════════════

Checkout Flow:
═══════════════════════════════════════════════════════════════════════════
║ Checkout (Secure) 🔒                                                    ║
╠═══════════════════════════════════════════════════════════════════════════╣
║ Progress: ●──────●──────○ [1. Shipping] [2. Payment] [3. Review]        ║
╠═══════════════════════════════════════════────────────╤════════════════════╣
║ Step 1: Shipping Address                                │ Order Summary     ║
║                                                         │ Items: $429.97    ║
║ ○ New customer? Start here                              │ Tax: $34.40       ║
║   Email: [_________________] (for order updates)        │ Total: $464.37    ║
║   [Continue as Guest] [Create Account for Benefits]     │                   ║
║                                                         │ [🔒 Place Order]  ║
║ ○ Returning customer?                                   │                   ║
║   [Sign In for Faster Checkout]                        │                   ║
║                                                         │                   ║
║ Shipping Address:                                       │                   ║
║ Full Name: [_____________________]                      │                   ║
║ Address: [_______________________]                      │                   ║
║ City: [__________] State: [CA ▼] ZIP: [_____]          │                   ║
║ Phone: [_______________] (for delivery updates)         │                   ║
║                                                         │                   ║
║ [← Back to Cart] [Continue to Payment →]               │                   ║
╚═════════════════════════════════════════════════════════╧════════════════════╝

Interactions:
- Cart items: Smooth quantity updates with price recalculation
- Remove items: Slide-out animation with undo option
- Save for later: Smooth transition between sections
- Guest vs. Account: Clear benefits explanation for account creation
- Address validation: Real-time validation with suggestions
- Continue buttons: Loading states with progress indication
- Order summary: Sticky positioning with real-time updates
```

### User Account Portal (Post-Registration)
```
Account Dashboard:
═══════════════════════════════════════════════════════════════════════════
║ Header with search, cart, and account dropdown                           ║
╠═══════════════════════════════════════════════════════════════════────╤══╣
║ Account Dashboard                                                     │🔔║
║ Welcome back, John! Your account │ Quick Actions                      │3 ║
╠═════════════════════════════════════╪═══════════════════════════════════╪══╣
║ ┌─ Recent Orders ─────────────────┐ │ ┌─ Your Lists ──────────────────┐│  ║
║ │ 📦 Order #123-456 (Dec 10)     │ │ │ ❤️ Wish List (12 items)       ││  ║
║ │ Delivered ✓ | [Track] [Buy Again]│ │ │ 📝 Shopping List (5 items)   ││  ║
║ │                                │ │ │ 🎁 Gift Ideas (8 items)       ││  ║
║ │ 📦 Order #123-455 (Dec 8)      │ │ └───────────────────────────────┘│  ║
║ │ In Transit 🚚 | [Track Package] │ │                                 │  ║
║ └────────────────────────────────┘ │ ┌─ Recommendations ─────────────┐│  ║
║                                    │ │ Based on your recent purchases ││  ║
║ ┌─ Account Settings ─────────────┐ │ │ [Product suggestions carousel] ││  ║
║ │ 👤 Personal Information        │ │ └───────────────────────────────┘│  ║
║ │ 🏠 Addresses                   │ │                                 │  ║
║ │ 💳 Payment Methods             │ │ ┌─ Prime Benefits ──────────────┐│  ║
║ │ 🔄 Subscriptions               │ │ │ 📦 Free 2-day shipping        ││  ║
║ │ 🛡️ Privacy Settings            │ │ │ 📺 Prime Video access         ││  ║
║ │ 📧 Communication Preferences   │ │ │ 🎵 Prime Music included       ││  ║
║ └────────────────────────────────┘ │ │ [Manage Prime] [Cancel]       ││  ║
║                                    │ └───────────────────────────────┘│  ║
╚════════════════════════════════════╧═════════════════════════════════════╧══╝

Interactions:
- Dashboard widgets: Lazy loading with skeleton states
- Order tracking: Real-time updates with progress visualization
- Quick actions: One-click reordering with cart preview
- Settings navigation: Smooth page transitions
- Notifications: Real-time updates with subtle animations
- Recommendations: Personalized content with smooth loading
```

### Seller Dashboard (Multi-vendor Portal)
```
Seller Central Dashboard:
═══════════════════════════════════════════════════════════════════════════
║ Seller Central | [Store: TechGear Pro] | [Help] | [Settings] | [Logout]  ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         ║
║ │ Total Sales │ │ Orders      │ │ Inventory   │ │ Performance │         ║
║ │ $45,230     │ │ 23 pending  │ │ 12 low stock│ │ 4.8★ rating │         ║
║ │ ↗️ +12% MTD  │ │ 156 shipped │ │ 234 active │ │ 98% feedback│         ║
║ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘         ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────────────────┐ ┌──────────────────────────────────────────┐ ║
║ │ 📊 Sales Analytics      │ │ 🔔 Recent Activity                        │ ║
║ │ [Interactive Chart]     │ │ • New order #12345 - iPhone Case ($24.99)│ ║
║ │ Revenue trend over      │ │ • Review posted - 5★ on Wireless Charger │ ║
║ │ last 30 days           │ │ • Inventory alert - AirPods running low   │ ║
║ │                        │ │ • Payment processed - $1,234 deposited    │ ║
║ └─────────────────────────┘ │ [View all activities]                     │ ║
║                            └──────────────────────────────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════════╣
║ Navigation: [📊 Dashboard] [📦 Orders] [📋 Inventory] [💰 Payments]      ║
║            [📈 Reports] [🛍️ Products] [⭐ Reviews] [🎯 Advertising]      ║
╚══════════════════════════════════════════════════════════════════════════╝

Product Management Interface:
═══════════════════════════════════════════════════════════════════════════
║ Inventory Management - 234 Active Products                               ║
╠══════════════════════════════════════════════════════════════════════════╣
║ [+ Add New Product] [📥 Bulk Upload] [📊 Export Data] [🔍 Search: ____]  ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━┓ ║
║ ┃ Product   ┃ Title         ┃ Price   ┃ Stock ┃ Status  ┃ Actions      ┃ ║
║ ┣━━━━━━━━━━━╋━━━━━━━━━━━━━━━╋━━━━━━━━━╋━━━━━━━╋━━━━━━━━━╋━━━━━━━━━━━━━━┫ ║
║ ┃ [IMG]     ┃ iPhone 15 Case┃ $24.99  ┃ 47    ┃ Active  ┃[Edit][View]  ┃ ║
║ ┃ [IMG]     ┃ Wireless Char.┃ $39.99  ┃ ⚠️ 3   ┃ Low St. ┃[Restock][Ed.]┃ ║
║ ┃ [IMG]     ┃ Bluetooth Spkr┃ $79.99  ┃ 0     ┃ Out St. ┃[Restock][Ed.]┃ ║
║ ┗━━━━━━━━━━━┻━━━━━━━━━━━━━━━┻━━━━━━━━━┻━━━━━━━┻━━━━━━━━━┻━━━━━━━━━━━━━━┛ ║
║                                                                          ║
║ Pagination: [←] Page 1 of 12 [→]                                        ║
╚══════════════════════════════════════════════════════════════════════════╝

Interactions:
- Real-time dashboard updates with WebSocket integration
- Interactive charts with drill-down capabilities
- Bulk actions with progress indicators
- Drag & drop file upload with preview
- Auto-save forms with visual confirmation
- Inventory alerts with action recommendations
```

### Admin Panel (Platform Management)
```
Admin Dashboard:
═══════════════════════════════════════════════════════════════════════════
║ Platform Admin | [Super Admin: Sarah Johnson] | [Support] | [Logout]     ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         ║
║ │ Total Users │ │ Active Sales│ │ Sellers     │ │ System Health│         ║
║ │ 2,547,891   │ │ $2.4M today │ │ 12,453 activ│ │ 🟢 All Good  │         ║
║ │ ↗️ +2.3% WoW │ │ ↗️ +15% YoY  │ │ 234 pending │ │ 99.9% uptime │         ║
║ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘         ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┌─────────────────────────────────────┐ ┌──────────────────────────────┐ ║
║ │ 🚨 Critical Alerts                  │ │ 📊 Platform Metrics          │ ║
║ │ • Payment system latency +200ms     │ │ [Real-time analytics charts] │ ║
║ │ • Seller verification queue: 47     │ │ • Daily active users         │ ║
║ │ • Inventory sync errors: 12         │ │ • Conversion rates           │ ║
║ │ • Customer service tickets: 156     │ │ • Average order value        │ ║
║ └─────────────────────────────────────┘ │ • System performance         │ ║
║                                         └──────────────────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════════╣
║ Quick Actions: [👥 User Mgmt] [🏪 Seller Approval] [🛡️ Security]        ║
║               [📊 Analytics] [🔧 System Config] [💬 Support Queue]       ║
╚══════════════════════════════════════════════════════════════════════════╝

User Management Interface:
═══════════════════════════════════════════════════════════════════════════
║ User Management - 2,547,891 Total Users                                  ║
╠══════════════════════════════════════════════════════════════════════════╣
║ Filters: [All Users ▼] [Registration: This Month ▼] [Status: Active ▼]  ║
║ [🔍 Search: Email/Name/ID] [📊 Export] [📧 Bulk Email] [🚫 Bulk Action]  ║
╠══════════════════════════════════════════════════════════════════════════╣
║ ┏━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━┓ ║
║ ┃ User              ┃ Joined      ┃ Status     ┃ Actions               ┃ ║
║ ┣━━━━━━━━━━━━━━━━━━━━╋━━━━━━━━━━━━━╋━━━━━━━━━━━━╋━━━━━━━━━━━━━━━━━━━━━━━┫ ║
║ ┃ john@email.com    ┃ Dec 1, 2023 ┃ ✅ Active   ┃[View][Edit][Suspend] ┃ ║
║ ┃ John Smith        ┃ Prime Member┃ 47 orders  ┃[Message][History]    ┃ ║
║ ┣━━━━━━━━━━━━━━━━━━━━╋━━━━━━━━━━━━━╋━━━━━━━━━━━━╋━━━━━━━━━━━━━━━━━━━━━━━┫ ║
║ ┃ seller@store.com  ┃ Nov 15, 2023┃ 🟡 Pending  ┃[Approve][Reject]     ┃ ║
║ ┃ TechStore Inc     ┃ Seller App. ┃ Verificatn ┃[Review Docs]         ┃ ║
║ ┗━━━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━━━┻━━━━━━━━━━━━┻━━━━━━━━━━━━━━━━━━━━━━━┛ ║
╚══════════════════════════════════════════════════════════════════════════╝

Interactions:
- Real-time alert system with priority classification
- Advanced filtering with saved filter presets
- Bulk operations with confirmation and progress tracking
- Audit trail for all administrative actions
- Role-based access control with granular permissions
- System monitoring with automated alerting
```

## Component Architecture

### Component Hierarchy:
```
ECommerceApp (Root Container)
├── GlobalLayout
│   ├── Header (Search, Navigation, Account)
│   ├── NavigationBar (Categories, Mega Menu)
│   └── Footer (Links, Newsletter, Legal)
├── PublicRoutes
│   ├── LandingPage
│   │   ├── HeroCarousel
│   │   ├── CategoryGrid
│   │   ├── FeaturedProducts
│   │   ├── DealsSection
│   │   └── TrendingProducts
│   ├── ProductCatalog
│   │   ├── SearchFilters
│   │   ├── ProductGrid/List
│   │   ├── SortControls
│   │   └── PaginationControls
│   ├── ProductDetails
│   │   ├── ProductImageGallery
│   │   ├── ProductInfo
│   │   ├── ProductTabs (Description, Reviews, Q&A)
│   │   ├── RecommendationsSection
│   │   └── ReviewsSystem
│   └── ShoppingCart
│       ├── CartItemsList
│       ├── OrderSummary
│       └── SavedItemsList
├── AuthenticationSystem
│   ├── LoginForm
│   ├── RegisterForm
│   ├── PasswordReset
│   └── GuestCheckout
├── CheckoutFlow
│   ├── ShippingAddressForm
│   ├── PaymentMethodForm
│   ├── OrderReviewStep
│   └── OrderConfirmation
├── UserAccountPortal
│   ├── AccountDashboard
│   ├── OrderHistory
│   ├── WishlistManager
│   ├── AddressBook
│   └── AccountSettings
├── SellerDashboard
│   ├── SellerOverview
│   ├── ProductManager
│   ├── OrderManagement
│   ├── AnalyticsReports
│   └── SellerSettings
└── AdminPanel
    ├── SystemDashboard
    ├── UserManagement
    ├── SellerApproval
    ├── ContentModeration
    └── PlatformSettings
```

### Performance Considerations:
- **Bundle Splitting**: Route-based splitting with lazy loading for dashboard areas
- **Image Optimization**: WebP format with lazy loading and responsive sizes
- **Search Performance**: Debounced search with client-side caching
- **Infinite Scroll**: Virtual scrolling for large product catalogs
- **Real-time Updates**: WebSocket connections for order status and inventory
- **CDN Integration**: Global content delivery for product images and assets

## Component Specifications

### Header Component
**Purpose**: Global navigation and search functionality
**Role**: Primary user interface for site navigation and account access
**Props/Interface**: 
```typescript
interface HeaderProps {
  user: User | null;
  cartItemCount: number;
  searchQuery: string;
  onSearch: (query: string) => void;
  onAuthModalOpen: () => void;
  onCartOpen: () => void;
  className?: string;
}
```
**Features**: 
- Responsive search with autocomplete and suggestion
- Cart preview on hover with item count badge
- User account dropdown with quick actions
- Location selector with delivery estimates
- Mobile hamburger menu with slide-out navigation

**Animation Specifications**:
- **Search Focus**: Input expands 20px width, suggestions fade in 200ms
- **Cart Hover**: Preview dropdown slides down 300ms with backdrop
- **User Menu**: Dropdown slides down with stagger animation for items
- **Mobile Menu**: Slide-in from right with backdrop fade

**Responsive Behavior**:
- **Mobile**: Logo + hamburger menu, search hidden behind icon
- **Tablet**: Condensed layout, cart and account visible
- **Desktop**: Full layout with expanded search and navigation

**Accessibility Requirements**:
- **Keyboard Navigation**: Tab order through search, cart, account
- **Screen Reader**: Proper ARIA labels for search and navigation
- **Focus Management**: Visible focus indicators and skip links

### ProductCard Component
**Purpose**: Display product information in grid/list layouts
**Role**: Core component for product browsing and quick actions
**Props/Interface**:
```typescript
interface ProductCardProps {
  product: Product;
  layout: 'grid' | 'list';
  showQuickAdd?: boolean;
  showWishlist?: boolean;
  onAddToCart: (productId: string) => void;
  onWishlistToggle?: (productId: string) => void;
  onProductClick: (productId: string) => void;
}
```
**Features**:
- Multiple product images with hover switching
- Star rating with review count display
- Price display with discount indicators
- Quick add to cart with loading states
- Wishlist toggle with heart animation
- Shipping and availability indicators

**Animation Specifications**:
- **Hover**: Card lifts 4px with shadow increase (300ms ease-out)
- **Image Swap**: Crossfade between product images (200ms)
- **Add to Cart**: Button transforms to loading spinner → success checkmark
- **Wishlist**: Heart fills with scale animation (150ms spring)
- **Loading**: Skeleton animation while data loads

**Responsive Behavior**:
- **Mobile**: Full-width cards with vertical layout
- **Tablet**: 2-3 column grid with medium-sized cards
- **Desktop**: 4+ column grid with hover enhancements

**Accessibility Requirements**:
- **Keyboard Navigation**: Tab access to all interactive elements
- **Screen Reader**: Product information read in logical order
- **Focus Management**: Clear focus indicators on all buttons

### ShoppingCart Component
**Purpose**: Cart management with item modification and checkout
**Role**: E-commerce conversion optimization with clear pricing
**Props/Interface**:
```typescript
interface ShoppingCartProps {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onSaveForLater: (itemId: string) => void;
  onCheckout: () => void;
}
```
**Features**:
- Real-time price calculation with tax estimates
- Quantity adjustment with inventory validation
- Remove items with undo functionality
- Save for later with smooth transitions
- Shipping calculator based on location
- Related product suggestions

**Animation Specifications**:
- **Open/Close**: Slide-in from right with backdrop fade (300ms)
- **Quantity Change**: Number counter animation with validation feedback
- **Remove Item**: Slide-out animation with undo toast (500ms)
- **Price Updates**: Smooth number transitions with highlighting
- **Checkout Button**: Loading state with progress indication

**Responsive Behavior**:
- **Mobile**: Full-screen overlay with swipe-to-close
- **Tablet**: Side drawer with medium width
- **Desktop**: Wide drawer with detailed item information

**Accessibility Requirements**:
- **Focus Trap**: Focus contained within cart when open
- **Screen Reader**: Price changes announced dynamically
- **Keyboard Navigation**: Close with Escape key, full keyboard control

### ProductDetails Component
**Purpose**: Comprehensive product information and purchase options
**Role**: Conversion-focused product showcase with all necessary information
**Props/Interface**:
```typescript
interface ProductDetailsProps {
  product: Product;
  reviews: Review[];
  recommendations: Product[];
  isLoading: boolean;
  userReview?: Review;
  onAddToCart: (options: ProductOptions) => void;
  onWriteReview?: () => void;
  onImageZoom: (imageIndex: number) => void;
}
```
**Features**:
- High-resolution image gallery with zoom functionality
- 360-degree product view integration
- Variable product options (color, size, etc.)
- Real-time inventory and shipping information
- Customer reviews with photo uploads
- Q&A section with search functionality
- Social sharing and comparison tools

**Animation Specifications**:
- **Image Gallery**: Smooth transitions between images (250ms)
- **Zoom**: Scale animation with smooth boundaries
- **Option Selection**: Visual feedback with availability checks
- **Add to Cart**: Multi-step animation with cart confirmation
- **Reviews**: Stagger animation for review loading

**Responsive Behavior**:
- **Mobile**: Vertical stack with swipe gallery, sticky purchase bar
- **Tablet**: Two-column layout with optimized spacing
- **Desktop**: Three-column layout with enhanced interactions

**Accessibility Requirements**:
- **Image Gallery**: Alt text for all images, keyboard navigation
- **Screen Reader**: Product specifications read in logical order
- **Focus Management**: Tab order through options and actions

### CheckoutFlow Component
**Purpose**: Multi-step checkout process with guest and account options
**Role**: Conversion optimization with minimal friction and clear progress
**Props/Interface**:
```typescript
interface CheckoutFlowProps {
  cartItems: CartItem[];
  currentStep: number;
  user: User | null;
  savedAddresses?: Address[];
  savedPaymentMethods?: PaymentMethod[];
  onStepChange: (step: number) => void;
  onGuestCheckout: (email: string) => void;
  onOrderComplete: (order: Order) => void;
}
```
**Features**:
- Progress indicator with step validation
- Guest checkout with account creation option
- Address validation with auto-complete
- Multiple payment methods with security indicators
- Order review with final price breakdown
- Real-time shipping calculations
- Mobile-optimized form flows

**Animation Specifications**:
- **Step Transitions**: Slide animations between checkout steps (400ms)
- **Progress Bar**: Smooth progress indication with completion states
- **Form Validation**: Real-time validation with smooth error states
- **Loading States**: Payment processing with security indicators
- **Success**: Order confirmation with celebration animation

**Responsive Behavior**:
- **Mobile**: Single-column layout with sticky order summary
- **Tablet**: Optimized form layout with side-by-side fields
- **Desktop**: Two-column layout with detailed order review

**Accessibility Requirements**:
- **Progress Indicator**: Screen reader friendly step announcements
- **Form Labels**: Explicit labels and error message associations
- **Keyboard Navigation**: Logical tab order through all steps

### UserDashboard Component
**Purpose**: Personalized account management and order tracking
**Role**: User retention through convenient account management
**Props/Interface**:
```typescript
interface UserDashboardProps {
  user: User;
  recentOrders: Order[];
  recommendations: Product[];
  wishlistItems: Product[];
  notifications: Notification[];
  onOrderReorder: (orderId: string) => void;
  onTrackPackage: (orderId: string) => void;
  onSettingsChange: (settings: UserSettings) => void;
}
```
**Features**:
- Recent order history with tracking integration
- Personalized product recommendations
- Wishlist management with sharing options
- Address book and payment method management
- Subscription and recurring order management
- Communication preferences and privacy settings

**Animation Specifications**:
- **Dashboard Widgets**: Stagger loading animation for dashboard sections
- **Order Status**: Progress indicators for delivery tracking
- **Wishlist**: Smooth transitions when adding/removing items
- **Settings**: Slide transitions between setting panels
- **Notifications**: Subtle slide-in animations for new alerts

**Responsive Behavior**:
- **Mobile**: Vertical card stack with tab navigation
- **Tablet**: Two-column layout with collapsible sections  
- **Desktop**: Multi-column dashboard with customizable widgets

**Accessibility Requirements**:
- **Dashboard Navigation**: Clear section headings and landmarks
- **Screen Reader**: Order status changes announced
- **Keyboard Navigation**: Full keyboard access to all account functions

### SellerDashboard Component  
**Purpose**: Complete seller portal for multi-vendor marketplace
**Role**: Business management tools for third-party sellers
**Props/Interface**:
```typescript
interface SellerDashboardProps {
  seller: Seller;
  salesMetrics: SalesData;
  orders: SellerOrder[];
  products: SellerProduct[];
  analytics: AnalyticsData;
  notifications: SellerNotification[];
  onProductUpdate: (productId: string, updates: ProductUpdates) => void;
  onOrderFulfill: (orderId: string) => void;
}
```
**Features**:
- Real-time sales analytics with interactive charts
- Product catalog management with bulk operations
- Order processing and fulfillment tracking
- Inventory management with low-stock alerts
- Customer review and Q&A management
- Financial reporting and payout tracking
- Marketing tools and promotional campaigns

**Animation Specifications**:
- **Charts**: Smooth data loading with progressive reveal
- **Product Grid**: Hover states and bulk selection indicators
- **Order Processing**: Status change animations with success states
- **Notifications**: Priority-based alert animations
- **Data Updates**: Real-time updates with subtle highlighting

**Responsive Behavior**:
- **Mobile**: Priority-based navigation with essential metrics first
- **Tablet**: Condensed charts with touch-optimized controls
- **Desktop**: Full analytics suite with multi-panel layout

**Accessibility Requirements**:
- **Chart Data**: Alternative data tables for screen readers
- **Bulk Actions**: Clear selection state and confirmation dialogs
- **Form Management**: Complex form validation with helpful guidance

## Component Interfaces

### Global State Management
**State Requirements:**
- User authentication state with role-based permissions
- Shopping cart with persistent storage across sessions
- Product catalog with search and filtering state
- Real-time inventory updates across components
- Order processing state with multi-step checkout flow
- Multi-tenant seller data with permission isolation

**Key Interfaces:**
```typescript
interface AppState {
  user: UserState;
  cart: CartState;
  products: ProductState;
  orders: OrderState;
  sellers: SellerState;
  admin: AdminState;
}

interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
  preferences: UserPreferences;
  addresses: Address[];
  paymentMethods: PaymentMethod[];
}

interface CartState {
  items: CartItem[];
  savedItems: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  isLoading: boolean;
}
```

### Component Communication
**Parent-Child Props:**
- Header: { user: User, cartCount: number, onSearch: Function }
- ProductCard: { product: Product, onAddToCart: Function, layout: string }
- ShoppingCart: { items: CartItem[], onQuantityChange: Function, onCheckout: Function }

**Event Handling:**
- Global cart updates with optimistic UI updates
- Real-time inventory synchronization
- Cross-component search state management
- Multi-step form state preservation

## Design System Specification

### Design Tokens
```css
:root {
  /* Brand Colors (Amazon-inspired) */
  --color-primary-50: #f0f9ff;
  --color-primary-100: #e0f2ff;
  --color-primary-500: #ff9900; /* Amazon Orange */
  --color-primary-600: #e68a00;
  --color-primary-900: #cc7700;
  
  --color-secondary-900: #232f3e; /* Amazon Blue */
  --color-secondary-800: #37475a;
  --color-secondary-700: #4a5c74;
  
  /* E-commerce Semantic Colors */
  --color-success: #007600; /* Purchase success */
  --color-warning: #ff6600; /* Low stock warning */
  --color-error: #cc0000; /* Out of stock / errors */
  --color-info: #0073bb; /* Information and links */
  
  /* Neutral Palette */
  --color-neutral-50: #f8f9fa;
  --color-neutral-100: #f1f3f4;
  --color-neutral-200: #e8eaed;
  --color-neutral-500: #9aa0a6;
  --color-neutral-700: #5f6368;
  --color-neutral-900: #202124;
  
  /* Typography Scale */
  --font-size-xs: 0.75rem;    /* 12px - Small labels */
  --font-size-sm: 0.875rem;   /* 14px - Body text */
  --font-size-base: 1rem;     /* 16px - Default */
  --font-size-lg: 1.125rem;   /* 18px - Subheadings */
  --font-size-xl: 1.25rem;    /* 20px - Headings */
  --font-size-2xl: 1.5rem;    /* 24px - Page titles */
  --font-size-3xl: 1.875rem;  /* 30px - Hero text */
  
  /* Spacing Scale (4px base unit) */
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-6: 1.5rem;   /* 24px */
  --space-8: 2rem;     /* 32px */
  --space-12: 3rem;    /* 48px */
  --space-16: 4rem;    /* 64px */
  
  /* Animation Timing */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --duration-slower: 700ms;
  
  /* Easing Functions */
  --easing-linear: linear;
  --easing-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --easing-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  
  /* Border Radius */
  --radius-none: 0;
  --radius-sm: 0.125rem;   /* 2px */
  --radius-base: 0.25rem;  /* 4px */
  --radius-md: 0.375rem;   /* 6px */
  --radius-lg: 0.5rem;     /* 8px */
  --radius-xl: 0.75rem;    /* 12px */
  --radius-full: 9999px;
  
  /* Shadows */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-base: 0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04);
  --shadow-inner: inset 0 2px 4px rgba(0, 0, 0, 0.06);
  
  /* Z-Index Scale */
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
  --z-toast: 1080;
}
```

### Component Variants
**Button System**:
```css
.btn {
  /* Base button styles */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-base);
  font-weight: 600;
  transition: all var(--duration-fast) var(--easing-ease-out);
  cursor: pointer;
  border: 1px solid transparent;
}

/* Size Variants */
.btn-sm { padding: var(--space-2) var(--space-3); font-size: var(--font-size-sm); }
.btn-md { padding: var(--space-3) var(--space-4); font-size: var(--font-size-base); }
.btn-lg { padding: var(--space-4) var(--space-6); font-size: var(--font-size-lg); }

/* Style Variants */
.btn-primary {
  background: var(--color-primary-500);
  color: white;
  border-color: var(--color-primary-600);
}
.btn-primary:hover {
  background: var(--color-primary-600);
  transform: translateY(-1px);
  box-shadow: var(--shadow-lg);
}

.btn-secondary {
  background: var(--color-neutral-100);
  color: var(--color-neutral-900);
  border-color: var(--color-neutral-200);
}
.btn-secondary:hover {
  background: var(--color-neutral-200);
  border-color: var(--color-neutral-400);
}

.btn-outline {
  background: transparent;
  color: var(--color-primary-600);
  border-color: var(--color-primary-500);
}
.btn-outline:hover {
  background: var(--color-primary-50);
  border-color: var(--color-primary-600);
}

/* State Variants */
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-loading {
  position: relative;
  color: transparent;
}
.btn-loading::after {
  content: '';
  position: absolute;
  width: 1rem;
  height: 1rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
```

**Card System**:
```css
.card {
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}

.card-product {
  position: relative;
}
.card-product:hover .card-actions {
  opacity: 1;
  transform: translateY(0);
}

.card-actions {
  position: absolute;
  bottom: var(--space-4);
  left: var(--space-4);
  right: var(--space-4);
  display: flex;
  gap: var(--space-2);
  opacity: 0;
  transform: translateY(10px);
  transition: all var(--duration-fast) var(--easing-ease-out);
}
```

**Form System**:
```css
.form-group {
  margin-bottom: var(--space-4);
}

.form-label {
  display: block;
  font-weight: 500;
  color: var(--color-neutral-700);
  margin-bottom: var(--space-2);
  font-size: var(--font-size-sm);
}

.form-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-neutral-300);
  border-radius: var(--radius-base);
  font-size: var(--font-size-base);
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.form-input:focus {
  outline: none;
  border-color: var(--color-primary-500);
  box-shadow: 0 0 0 3px rgba(255, 153, 0, 0.1);
}

.form-input.error {
  border-color: var(--color-error);
  box-shadow: 0 0 0 3px rgba(204, 0, 0, 0.1);
}

.form-error {
  color: var(--color-error);
  font-size: var(--font-size-sm);
  margin-top: var(--space-1);
}
```

### Animation System
**Micro-interactions**:
```css
/* Button Press Animation */
@keyframes button-press {
  0% { transform: scale(1); }
  50% { transform: scale(0.98); }
  100% { transform: scale(1); }
}

.btn:active {
  animation: button-press var(--duration-instant) var(--easing-ease-out);
}

/* Cart Add Success */
@keyframes cart-success {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.cart-add-success {
  animation: cart-success var(--duration-normal) var(--easing-spring);
}

/* Loading Spinner */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

/* Page Transitions */
.page-transition-enter {
  opacity: 0;
  transform: translateX(20px);
}

.page-transition-enter-active {
  opacity: 1;
  transform: translateX(0);
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.page-transition-exit {
  opacity: 1;
  transform: translateX(0);
}

.page-transition-exit-active {
  opacity: 0;
  transform: translateX(-20px);
  transition: all var(--duration-fast) var(--easing-ease-in);
}

/* Cart Drawer Animation */
.cart-drawer-enter {
  transform: translateX(100%);
}

.cart-drawer-enter-active {
  transform: translateX(0);
  transition: transform var(--duration-normal) var(--easing-ease-out);
}

.cart-drawer-exit {
  transform: translateX(0);
}

.cart-drawer-exit-active {
  transform: translateX(100%);
  transition: transform var(--duration-fast) var(--easing-ease-in);
}

/* Search Suggestions */
.search-suggestions-enter {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.search-suggestions-enter-active {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: all var(--duration-fast) var(--easing-ease-out);
}
```

**Complex Animations**:
```css
/* Product Card Hover Effect */
.product-card {
  overflow: hidden;
}

.product-card-image {
  transition: transform var(--duration-slow) var(--easing-ease-out);
}

.product-card:hover .product-card-image {
  transform: scale(1.05);
}

.product-card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.product-card:hover .product-card-overlay {
  opacity: 1;
  visibility: visible;
}

/* Stagger Animations for Product Grids */
.product-grid-enter {
  opacity: 0;
  transform: translateY(20px);
}

.product-grid-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.product-grid-item:nth-child(1) { transition-delay: 0ms; }
.product-grid-item:nth-child(2) { transition-delay: 50ms; }
.product-grid-item:nth-child(3) { transition-delay: 100ms; }
.product-grid-item:nth-child(4) { transition-delay: 150ms; }
/* Continue pattern for more items */
```

## Theme Specification

### Color System
**Primary Brand Palette**:
- **Amazon Orange**: #ff9900 (Call-to-action buttons, primary actions)
- **Amazon Blue**: #232f3e (Navigation, headers, trust elements)
- **Supporting Colors**: Complementary blues and oranges for accents

**E-commerce Semantic Colors**:
```css
/* Purchase Flow Colors */
--color-purchase-success: #007600;    /* Order completed */
--color-purchase-pending: #ff6600;    /* Processing orders */
--color-purchase-failed: #cc0000;     /* Payment failed */

/* Inventory Status Colors */  
--color-in-stock: #007600;           /* Available products */
--color-low-stock: #ff6600;          /* Limited quantity */
--color-out-stock: #666666;          /* Unavailable */

/* Rating Colors */
--color-rating-excellent: #ff9900;   /* 4-5 stars */
--color-rating-good: #ffa500;        /* 3-4 stars */
--color-rating-average: #ffb84d;     /* 2-3 stars */
--color-rating-poor: #ffcc80;        /* 1-2 stars */
```

**Accessibility Compliance**:
- All color combinations meet WCAG 2.1 AA standards (4.5:1 contrast)
- Color-blind friendly palettes with shape/icon indicators
- High contrast mode support with alternative color schemes

### Typography System
**Font Families**:
```css
:root {
  --font-primary: 'Amazon Ember', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-secondary: system-ui, -apple-system, sans-serif;
  --font-mono: 'Courier New', Courier, monospace;
}
```

**Typography Scale**:
- **Display Large**: 48px/1.2 - Hero headlines and major page titles
- **Display Medium**: 36px/1.3 - Section headers and feature titles  
- **Heading Large**: 28px/1.4 - Page titles and major headings
- **Heading Medium**: 24px/1.4 - Section headings and card titles
- **Heading Small**: 20px/1.5 - Subsection and component titles
- **Body Large**: 18px/1.6 - Important body text and descriptions
- **Body Regular**: 16px/1.6 - Standard body text and content
- **Body Small**: 14px/1.5 - Secondary text and labels
- **Caption**: 12px/1.4 - Metadata, timestamps, and fine print

**Font Weight Scale**:
- **Light**: 300 - Large display text only
- **Regular**: 400 - Standard body text
- **Medium**: 500 - Emphasis and semi-bold labels  
- **Semibold**: 600 - Headings and important labels
- **Bold**: 700 - Strong emphasis and calls-to-action

### Spacing & Layout
**Spacing System**: 
```css
/* Base 4px unit scale for consistent spacing */
--space-0: 0;
--space-1: 4px;      /* Micro spacing */
--space-2: 8px;      /* Small spacing */
--space-3: 12px;     /* Medium-small */
--space-4: 16px;     /* Standard spacing */
--space-5: 20px;     /* Medium spacing */
--space-6: 24px;     /* Medium-large */
--space-8: 32px;     /* Large spacing */
--space-10: 40px;    /* Extra large */
--space-12: 48px;    /* Section spacing */
--space-16: 64px;    /* Major sections */
--space-20: 80px;    /* Page sections */
--space-24: 96px;    /* Hero sections */
```

**Grid System**:
```css
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-4);
}

@media (min-width: 640px) {
  .container { padding: 0 var(--space-6); }
}

@media (min-width: 1024px) {
  .container { padding: 0 var(--space-8); }
}

/* Responsive Grid */
.grid {
  display: grid;
  gap: var(--space-4);
}

.grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-cols-4 { grid-template-columns: repeat(4, 1fr); }

/* Responsive Columns */
.grid-responsive {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}
```

**Layout Patterns**:
```css
/* Card Grid Layout */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--space-6);
  padding: var(--space-8) 0;
}

/* Sidebar Layout */
.layout-sidebar {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--space-8);
  min-height: 100vh;
}

@media (max-width: 1023px) {
  .layout-sidebar {
    grid-template-columns: 1fr;
  }
}

/* Header Layout */
.header-layout {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-6);
}
```

## Interactive Patterns & Micro-interactions

### Shopping Experience Interactions
**Product Hover Effects**:
- **Image Gallery**: Automatic image cycling on hover with manual controls
- **Quick View**: Overlay with key product information on hover hold
- **Price Animation**: Highlight price changes and discounts with subtle glow
- **Stock Indicator**: Real-time stock level with color-coded availability

**Add to Cart Flow**:
```css
/* Multi-stage add to cart animation */
.add-to-cart-button {
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.add-to-cart-button:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-lg);
}

.add-to-cart-loading {
  position: relative;
  color: transparent;
}

.add-to-cart-loading::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 1rem;
  height: 1rem;
  border: 2px solid white;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.add-to-cart-success {
  background: var(--color-success) !important;
  transform: scale(1.05);
}

.add-to-cart-success::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: bold;
}
```

### Search Experience
**Search Autocomplete**:
```css
.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid var(--color-neutral-200);
  border-top: none;
  border-radius: 0 0 var(--radius-base) var(--radius-base);
  box-shadow: var(--shadow-lg);
  max-height: 400px;
  overflow-y: auto;
  z-index: var(--z-dropdown);
}

.search-suggestion {
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  transition: background-color var(--duration-fast);
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.search-suggestion:hover,
.search-suggestion.highlighted {
  background: var(--color-neutral-50);
}

.search-suggestion-icon {
  width: 1rem;
  height: 1rem;
  opacity: 0.5;
}

.search-suggestion-text {
  flex: 1;
}

.search-suggestion-category {
  font-size: var(--font-size-sm);
  color: var(--color-neutral-500);
}
```

### Cart & Checkout Interactions
**Cart Drawer Animation**:
```css
.cart-drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: var(--z-modal-backdrop);
}

.cart-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 400px;
  max-width: 90vw;
  background: white;
  box-shadow: var(--shadow-xl);
  z-index: var(--z-modal);
  display: flex;
  flex-direction: column;
}

.cart-item {
  position: relative;
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-neutral-100);
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.cart-item.removing {
  transform: translateX(100%);
  opacity: 0;
}

.cart-item-quantity {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.quantity-button {
  width: 2rem;
  height: 2rem;
  border: 1px solid var(--color-neutral-300);
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.quantity-button:hover {
  border-color: var(--color-primary-500);
  color: var(--color-primary-600);
}

.quantity-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

**Quantity Change Animation**:
```css
@keyframes quantity-change {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); color: var(--color-primary-600); }
  100% { transform: scale(1); }
}

.cart-item-price.updating {
  animation: quantity-change var(--duration-normal) var(--easing-ease-out);
}
```

### Form Interactions
**Progressive Form Enhancement**:
```css
.form-field {
  position: relative;
  margin-bottom: var(--space-6);
}

.form-input {
  width: 100%;
  padding: var(--space-4) var(--space-4) var(--space-3);
  border: 2px solid var(--color-neutral-200);
  border-radius: var(--radius-base);
  font-size: var(--font-size-base);
  transition: all var(--duration-fast) var(--easing-ease-out);
  background: transparent;
}

.form-label {
  position: absolute;
  top: var(--space-4);
  left: var(--space-4);
  color: var(--color-neutral-500);
  transition: all var(--duration-fast) var(--easing-ease-out);
  pointer-events: none;
  background: white;
  padding: 0 var(--space-1);
}

.form-input:focus,
.form-input:not(:placeholder-shown) {
  border-color: var(--color-primary-500);
}

.form-input:focus + .form-label,
.form-input:not(:placeholder-shown) + .form-label {
  top: -0.5rem;
  left: var(--space-3);
  font-size: var(--font-size-sm);
  color: var(--color-primary-600);
}

.form-field.error .form-input {
  border-color: var(--color-error);
}

.form-field.error .form-label {
  color: var(--color-error);
}

.form-error-message {
  position: absolute;
  top: 100%;
  left: var(--space-4);
  color: var(--color-error);
  font-size: var(--font-size-sm);
  margin-top: var(--space-1);
  opacity: 0;
  transform: translateY(-10px);
  transition: all var(--duration-fast) var(--easing-ease-out);
}

.form-field.error .form-error-message {
  opacity: 1;
  transform: translateY(0);
}
```

### Loading States & Feedback
**Skeleton Loading**:
```css
.skeleton {
  background: var(--color-neutral-100);
  border-radius: var(--radius-base);
  position: relative;
  overflow: hidden;
}

.skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  transform: translateX(-100%);
  animation: skeleton-shimmer 1.5s infinite;
}

@keyframes skeleton-shimmer {
  100% {
    transform: translateX(100%);
  }
}

.skeleton-text {
  height: 1rem;
  margin-bottom: var(--space-2);
}

.skeleton-text.short {
  width: 60%;
}

.skeleton-image {
  width: 100%;
  height: 200px;
}

.skeleton-button {
  height: 2.5rem;
  width: 120px;
}
```

**Toast Notifications**:
```css
.toast-container {
  position: fixed;
  top: var(--space-4);
  right: var(--space-4);
  z-index: var(--z-toast);
  pointer-events: none;
}

.toast {
  background: white;
  border: 1px solid var(--color-neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  padding: var(--space-4);
  margin-bottom: var(--space-3);
  max-width: 400px;
  pointer-events: auto;
  transform: translateX(100%);
  opacity: 0;
  transition: all var(--duration-normal) var(--easing-ease-out);
}

.toast.show {
  transform: translateX(0);
  opacity: 1;
}

.toast.success {
  border-left: 4px solid var(--color-success);
}

.toast.error {
  border-left: 4px solid var(--color-error);
}

.toast.warning {
  border-left: 4px solid var(--color-warning);
}

.toast-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.toast-title {
  font-weight: 600;
  color: var(--color-neutral-900);
}

.toast-close {
  background: none;
  border: none;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity var(--duration-fast);
}

.toast-close:hover {
  opacity: 1;
}

.toast-body {
  color: var(--color-neutral-700);
  font-size: var(--font-size-sm);
}
```

## Responsive Behavior Specifications

### Mobile-First Breakpoint Strategy
```css
/* Mobile First Approach with E-commerce Optimization */
/* xs: 0-479px (Small mobile) */
/* sm: 480-639px (Large mobile) */
/* md: 640-767px (Tablet portrait) */
/* lg: 768-1023px (Tablet landscape/Small desktop) */
/* xl: 1024-1279px (Desktop) */
/* 2xl: 1280px+ (Large desktop) */
```

### Header Responsive Behavior
```css
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  background: white;
  border-bottom: 1px solid var(--color-neutral-200);
}

/* Mobile (xs - sm) */
.header-mobile {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: var(--space-2);
  padding: var(--space-3);
  align-items: center;
}

.header-search {
  grid-column: 1 / -1;
  grid-row: 2;
  margin-top: var(--space-3);
}

/* Tablet (md - lg) */
@media (min-width: 640px) {
  .header-search {
    grid-column: 2;
    grid-row: 1;
    margin-top: 0;
    margin: 0 var(--space-4);
  }
}

/* Desktop (xl+) */
@media (min-width: 1024px) {
  .header {
    padding: var(--space-4) var(--space-6);
  }
  
  .header-search {
    margin: 0 var(--space-8);
  }
}
```

### Product Grid Responsive Behavior
```css
.product-grid {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
}

/* Mobile: Single column */
.product-grid {
  grid-template-columns: 1fr;
}

/* Large Mobile: 2 columns */
@media (min-width: 480px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
  }
}

/* Tablet: 3 columns */
@media (min-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-6);
    padding: var(--space-6);
  }
}

/* Desktop: 4+ columns */
@media (min-width: 1024px) {
  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: var(--space-6);
    padding: var(--space-8);
  }
}

/* Large Desktop: 5+ columns */
@media (min-width: 1280px) {
  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    max-width: 1400px;
    margin: 0 auto;
  }
}
```

### Shopping Cart Responsive Behavior
```css
.cart-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  background: white;
  z-index: var(--z-modal);
}

/* Mobile: Full screen */
.cart-drawer {
  left: 0;
  width: 100vw;
}

/* Tablet: Partial overlay */
@media (min-width: 640px) {
  .cart-drawer {
    left: 20%;
    width: 80vw;
    max-width: 400px;
  }
}

/* Desktop: Sidebar drawer */
@media (min-width: 1024px) {
  .cart-drawer {
    left: auto;
    width: 400px;
    box-shadow: var(--shadow-xl);
  }
}
```

### Product Details Responsive Layout
```css
.product-details {
  display: grid;
  gap: var(--space-6);
  padding: var(--space-4);
}

/* Mobile: Stacked layout */
.product-details {
  grid-template-areas:
    "images"
    "info"
    "actions"
    "details";
}

/* Tablet: Two column */
@media (min-width: 768px) {
  .product-details {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      "images info"
      "images actions"
      "details details";
    gap: var(--space-8);
    padding: var(--space-6);
  }
}

/* Desktop: Three column */
@media (min-width: 1024px) {
  .product-details {
    grid-template-columns: 2fr 1fr 300px;
    grid-template-areas:
      "images info actions"
      "details details details";
    max-width: 1200px;
    margin: 0 auto;
    padding: var(--space-8);
  }
}
```

### Navigation Responsive Behavior
```css
.navigation {
  background: var(--color-secondary-900);
  color: white;
}

/* Mobile: Hidden by default, hamburger menu */
.nav-menu {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color-secondary-900);
  z-index: var(--z-modal);
  padding: var(--space-6);
  transform: translateX(-100%);
  transition: transform var(--duration-normal) var(--easing-ease-out);
}

.nav-menu.open {
  display: block;
  transform: translateX(0);
}

.nav-toggle {
  display: block;
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
}

/* Tablet: Horizontal scrollable menu */
@media (min-width: 768px) {
  .navigation {
    overflow-x: auto;
    white-space: nowrap;
    padding: var(--space-3) var(--space-6);
  }
  
  .nav-menu {
    display: flex;
    position: static;
    transform: none;
    background: transparent;
    padding: 0;
    gap: var(--space-6);
  }
  
  .nav-toggle {
    display: none;
  }
}

/* Desktop: Full horizontal menu */
@media (min-width: 1024px) {
  .navigation {
    overflow: visible;
    padding: var(--space-4) var(--space-8);
  }
  
  .nav-menu {
    justify-content: center;
    gap: var(--space-8);
  }
}
```

## Accessibility Specifications (WCAG 2.1 AA+)

### Color & Contrast Compliance
**Minimum Contrast Ratios**:
```css
/* Text Contrast Requirements */
.text-primary {
  color: var(--color-neutral-900); /* 21:1 contrast on white */
}

.text-secondary {
  color: var(--color-neutral-700); /* 7:1 contrast on white */
}

.text-muted {
  color: var(--color-neutral-600); /* 4.5:1 contrast on white - AA compliant */
}

/* Interactive Element Contrast */
.btn-primary {
  background: var(--color-primary-500); /* 4.5:1 contrast with white text */
  color: white;
}

.btn-primary:focus {
  outline: 2px solid var(--color-primary-700);
  outline-offset: 2px; /* 3:1 contrast with background */
}

/* High Contrast Mode Support */
@media (prefers-contrast: high) {
  :root {
    --color-neutral-600: #000000;
    --color-neutral-700: #000000;
    --color-neutral-900: #000000;
    --color-primary-500: #0000ff;
    --color-success: #008000;
    --color-error: #ff0000;
  }
}
```

### Keyboard Navigation
**Focus Management System**:
```css
/* Custom Focus Indicators */
.focus-visible {
  outline: 2px solid var(--color-primary-500);
  outline-offset: 2px;
  border-radius: var(--radius-base);
}

/* Skip Links */
.skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: var(--color-primary-500);
  color: white;
  padding: 8px;
  text-decoration: none;
  border-radius: var(--radius-base);
  z-index: var(--z-tooltip);
  transition: top var(--duration-fast);
}

.skip-link:focus {
  top: 6px;
}

/* Modal Focus Trap */
.modal[aria-hidden="false"] {
  /* Focus trap styles */
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
}

/* Keyboard Shortcuts */
[data-keyboard-shortcut]:before {
  content: attr(data-keyboard-shortcut);
  position: absolute;
  top: -30px;
  right: 0;
  background: var(--color-neutral-900);
  color: white;
  padding: 2px 6px;
  font-size: 12px;
  border-radius: 3px;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-fast);
}

[data-keyboard-shortcut]:focus:before {
  opacity: 1;
}
```

**Keyboard Shortcuts Implementation**:
```html
<!-- Global keyboard shortcuts -->
<div data-keyboard-shortcuts>
  <!-- Search: Alt + S or Cmd/Ctrl + K -->
  <input type="search" data-keyboard-shortcut="⌘K" />
  
  <!-- Cart: Alt + C -->
  <button data-keyboard-shortcut="Alt+C">Cart</button>
  
  <!-- Navigation: Arrow keys for product grids -->
  <div class="product-grid" role="grid" tabindex="0">
    <div role="gridcell" tabindex="-1">Product 1</div>
    <div role="gridcell" tabindex="-1">Product 2</div>
  </div>
</div>
```

### Screen Reader Support
**ARIA Implementation**:
```html
<!-- Product Card with Comprehensive ARIA -->
<article class="product-card" role="article" aria-labelledby="product-title-123">
  <div class="product-image" role="img" aria-label="Sony headphones product image">
    <img src="headphones.jpg" alt="Sony WH-1000XM5 wireless headphones in black" />
    <div class="product-badge" aria-label="On sale">Sale</div>
  </div>
  
  <div class="product-info">
    <h3 id="product-title-123">Sony WH-1000XM5 Wireless Headphones</h3>
    
    <div class="product-rating" role="img" aria-label="4.4 out of 5 stars, 15,847 reviews">
      <span aria-hidden="true">★★★★☆</span>
      <span class="visually-hidden">4.4 out of 5 stars</span>
      <a href="#reviews" aria-label="Read 15,847 customer reviews">
        (15,847)
      </a>
    </div>
    
    <div class="product-price" aria-label="Price $379.99, was $399.99, save $20">
      <span class="current-price">$379.99</span>
      <span class="original-price" aria-label="Original price">$399.99</span>
      <span class="savings" aria-label="You save">Save $20</span>
    </div>
    
    <div class="product-shipping" aria-label="Free shipping available">
      <span aria-hidden="true">🚚</span>
      FREE shipping
    </div>
  </div>
  
  <div class="product-actions">
    <button 
      class="btn-add-cart"
      aria-label="Add Sony WH-1000XM5 headphones to shopping cart"
      data-product-id="123"
    >
      Add to Cart
    </button>
    
    <button 
      class="btn-wishlist"
      aria-label="Add to wishlist"
      aria-pressed="false"
      data-product-id="123"
    >
      <span aria-hidden="true">♡</span>
      <span class="visually-hidden">Add to wishlist</span>
    </button>
  </div>
</article>

<!-- Shopping Cart with Dynamic Updates -->
<aside 
  class="cart-drawer" 
  role="dialog" 
  aria-labelledby="cart-title"
  aria-live="polite"
>
  <h2 id="cart-title">Shopping Cart</h2>
  <div class="cart-items" role="list" aria-label="Cart items">
    <div class="cart-item" role="listitem">
      <img src="product.jpg" alt="Product image" />
      <div class="item-details">
        <h3>Product Name</h3>
        <div class="quantity-controls" role="group" aria-label="Quantity controls">
          <button 
            aria-label="Decrease quantity"
            data-action="decrease"
          >-</button>
          <input 
            type="number" 
            value="1" 
            min="1"
            aria-label="Quantity"
          />
          <button 
            aria-label="Increase quantity"
            data-action="increase"
          >+</button>
        </div>
      </div>
    </div>
  </div>
  
  <div class="cart-total" aria-live="polite" aria-label="Order total">
    Total: $379.99
  </div>
</aside>

<!-- Search with Live Results -->
<div class="search-container" role="search">
  <input 
    type="search"
    placeholder="Search products..."
    aria-label="Search products"
    aria-expanded="false"
    aria-haspopup="listbox"
    aria-autocomplete="list"
    aria-describedby="search-instructions"
  />
  <div id="search-instructions" class="visually-hidden">
    Type to search products. Use arrow keys to navigate suggestions.
  </div>
  
  <ul 
    class="search-suggestions"
    role="listbox"
    aria-label="Search suggestions"
    hidden
  >
    <li role="option" tabindex="-1">Wireless headphones</li>
    <li role="option" tabindex="-1">Bluetooth speakers</li>
  </ul>
</div>
```

**Live Regions for Dynamic Content**:
```html
<!-- Status announcements -->
<div aria-live="polite" aria-atomic="true" class="visually-hidden" id="status-announcements">
  <!-- Dynamic content like "Item added to cart" -->
</div>

<!-- Error announcements -->
<div aria-live="assertive" aria-atomic="true" class="visually-hidden" id="error-announcements">
  <!-- Critical errors that need immediate attention -->
</div>

<!-- Loading states -->
<div aria-live="polite" class="visually-hidden" id="loading-announcements">
  <!-- Loading state updates -->
</div>
```

### Visual Accessibility Enhancements
**Screen Reader Only Content**:
```css
.visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* Focus visible enhancement */
.visually-hidden:focus {
  position: static !important;
  width: auto !important;
  height: auto !important;
  padding: inherit !important;
  margin: inherit !important;
  overflow: visible !important;
  clip: auto !important;
  white-space: inherit !important;
  border: inherit !important;
}
```

**High Contrast and Reduced Motion Support**:
```css
/* Reduced Motion Support */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  /* Keep essential loading indicators */
  .loading-spinner {
    animation: none;
  }
  
  .loading-spinner::after {
    content: '⟳';
    animation: none;
  }
}

/* High Contrast Mode */
@media (prefers-contrast: high) {
  .product-card {
    border: 2px solid;
  }
  
  .btn-primary {
    border: 2px solid;
  }
  
  .form-input:focus {
    outline: 3px solid;
    outline-offset: 2px;
  }
}

/* Dark Mode Support */
@media (prefers-color-scheme: dark) {
  :root {
    --color-neutral-50: #1a1a1a;
    --color-neutral-100: #2d2d2d;
    --color-neutral-900: #ffffff;
    --color-primary-500: #ffb84d; /* Adjusted for dark backgrounds */
  }
}
```

## Animation Performance Specifications

### 60fps Animation Guidelines
**Hardware Acceleration Patterns**:
```css
/* Efficient Transform Animations */
.smooth-hover {
  transition: transform var(--duration-fast) var(--easing-ease-out);
  will-change: transform;
}

.smooth-hover:hover {
  transform: translateY(-2px) scale(1.02);
}

/* Remove will-change after animation */
.smooth-hover:not(:hover) {
  will-change: auto;
}

/* Opacity Transitions */
.fade-element {
  transition: opacity var(--duration-fast) var(--easing-ease-out);
}

/* Complex animations with contain property */
.complex-animation {
  contain: layout style;
  transform: translateZ(0); /* Force GPU layer */
}

/* Avoid animating these properties */
.bad-animation {
  /* DON'T animate: width, height, top, left, margin, padding */
  /* DO animate: transform, opacity */
}
```

**Performance Budget Implementation**:
```css
/* Critical performance animations */
.critical-animation {
  animation-duration: 150ms; /* Under 200ms for critical interactions */
  animation-timing-function: var(--easing-ease-out);
}

/* Secondary animations */
.secondary-animation {
  animation-duration: 300ms; /* 300ms for secondary feedback */
  animation-timing-function: var(--easing-ease-out);
}

/* Decorative animations */
.decorative-animation {
  animation-duration: 500ms; /* Longer for decorative effects */
  animation-timing-function: var(--easing-ease-in-out);
}
```

### Advanced Animation Patterns
**Stagger Animation System**:
```css
.stagger-container {
  --stagger-delay: 50ms;
}

.stagger-item {
  opacity: 0;
  transform: translateY(20px);
  animation: staggerIn var(--duration-normal) var(--easing-ease-out) forwards;
}

.stagger-item:nth-child(1) { animation-delay: calc(0 * var(--stagger-delay)); }
.stagger-item:nth-child(2) { animation-delay: calc(1 * var(--stagger-delay)); }
.stagger-item:nth-child(3) { animation-delay: calc(2 * var(--stagger-delay)); }
.stagger-item:nth-child(4) { animation-delay: calc(3 * var(--stagger-delay)); }
.stagger-item:nth-child(5) { animation-delay: calc(4 * var(--stagger-delay)); }

@keyframes staggerIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Scroll-triggered Animations**:
```css
/* Using IntersectionObserver for scroll animations */
.scroll-animate {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s var(--easing-ease-out);
}

.scroll-animate.in-view {
  opacity: 1;
  transform: translateY(0);
}

/* Parallax scrolling (use sparingly) */
.parallax-element {
  transform: translateY(var(--scroll-offset));
  will-change: transform;
}
```

**Cart Animation Sequence**:
```css
/* Multi-stage add to cart animation */
@keyframes addToCartSequence {
  0% {
    transform: scale(1);
    background: var(--color-primary-500);
  }
  20% {
    transform: scale(0.95);
    background: var(--color-primary-600);
  }
  50% {
    transform: scale(1.05);
    background: var(--color-success);
  }
  100% {
    transform: scale(1);
    background: var(--color-success);
  }
}

.btn-add-cart.success {
  animation: addToCartSequence 0.6s var(--easing-spring);
}

/* Product image "fly to cart" animation */
@keyframes flyToCart {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.8);
    opacity: 0.8;
  }
  100% {
    transform: scale(0.3) translate(200px, -100px);
    opacity: 0;
  }
}

.product-image.flying-to-cart {
  animation: flyToCart 0.8s var(--easing-ease-in) forwards;
  z-index: var(--z-tooltip);
}
```

## Performance & Optimization Guidelines

### Critical Rendering Path Optimization
**Above-the-fold Optimization**:
```html
<!-- Critical CSS inlined -->
<style>
  /* Inline critical styles for header, hero section, and initial viewport */
  .header { /* Critical header styles */ }
  .hero-section { /* Critical hero styles */ }
  .product-grid { /* Critical grid styles */ }
</style>

<!-- Preload critical resources -->
<link rel="preload" href="/fonts/amazon-ember-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/images/hero-banner.webp" as="image">
<link rel="preload" href="/api/featured-products" as="fetch" crossorigin>

<!-- Defer non-critical CSS -->
<link rel="preload" href="/css/non-critical.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="/css/non-critical.css"></noscript>
```

### Image Optimization Strategy
**Responsive Image Implementation**:
```html
<!-- Product Images with Optimization -->
<picture>
  <source 
    media="(max-width: 640px)"
    srcset="
      product-thumb-200.webp 200w,
      product-thumb-400.webp 400w
    "
    type="image/webp"
  >
  <source 
    media="(max-width: 1024px)"
    srcset="
      product-medium-400.webp 400w,
      product-medium-600.webp 600w
    "
    type="image/webp"
  >
  <source 
    srcset="
      product-large-600.webp 600w,
      product-large-800.webp 800w,
      product-large-1200.webp 1200w
    "
    type="image/webp"
  >
  <!-- Fallback -->
  <img 
    src="product-large-600.jpg"
    srcset="
      product-large-600.jpg 600w,
      product-large-800.jpg 800w,
      product-large-1200.jpg 1200w
    "
    sizes="
      (max-width: 640px) 100vw,
      (max-width: 1024px) 50vw,
      33vw
    "
    alt="Sony WH-1000XM5 Wireless Headphones"
    loading="lazy"
    decoding="async"
    width="600"
    height="600"
  >
</picture>

<!-- Hero Images with Priority Loading -->
<img 
  src="hero-banner-1200.webp"
  srcset="
    hero-banner-800.webp 800w,
    hero-banner-1200.webp 1200w,
    hero-banner-1600.webp 1600w
  "
  sizes="100vw"
  alt="Holiday sale - Up to 70% off electronics"
  loading="eager"
  fetchpriority="high"
  width="1200"
  height="400"
>
```

### Code Splitting & Bundle Optimization
**Route-based Code Splitting**:
```javascript
// Framework-agnostic lazy loading pattern
const routes = {
  '/': () => import('./pages/Homepage'),
  '/product/:id': () => import('./pages/ProductDetails'),
  '/cart': () => import('./pages/ShoppingCart'),
  '/checkout': () => import('./pages/Checkout'),
  '/account': () => import('./pages/UserAccount'),
  '/seller': () => import('./pages/SellerDashboard'),
  '/admin': () => import('./pages/AdminPanel')
};

// Component-based splitting for large features
const LazyDataTable = lazy(() => import('./components/DataTable'));
const LazyCharts = lazy(() => import('./components/Charts'));
const LazyImageGallery = lazy(() => import('./components/ImageGallery'));

// Vendor bundling strategy
const vendorBundle = [
  'react', 'react-dom', // Core framework
  'lodash', 'date-fns', // Utilities
  // Split heavy libraries into separate bundles
];

const chartBundle = ['chart.js', 'd3']; // Separate bundle for data visualization
const paymentBundle = ['stripe', 'paypal-js']; // Payment processing bundle
```

### Database Query Optimization
**API Response Optimization**:
```javascript
// Efficient product listing API response
const productListResponse = {
  products: [
    {
      id: 'prod_123',
      title: 'Sony WH-1000XM5',
      price: 379.99,
      originalPrice: 399.99,
      rating: 4.4,
      reviewCount: 15847,
      imageUrl: '/images/products/sony-headphones-thumb.webp',
      inStock: true,
      shippingInfo: 'FREE_SHIPPING',
      badges: ['BESTSELLER', 'PRIME']
    }
  ],
  pagination: {
    page: 1,
    totalPages: 42,
    totalItems: 1247,
    hasNext: true
  },
  filters: {
    categories: ['Electronics', 'Headphones'],
    priceRange: [0, 500],
    brands: ['Sony', 'Bose', 'Apple']
  }
};

// Product details API with lazy-loaded sections
const productDetailsResponse = {
  basic: {
    id: 'prod_123',
    title: 'Sony WH-1000XM5',
    images: ['/img1.webp', '/img2.webp'],
    price: 379.99,
    inStock: true
  },
  // Load these via separate API calls when needed
  lazyLoad: {
    reviews: '/api/products/prod_123/reviews',
    qa: '/api/products/prod_123/qa',
    recommendations: '/api/products/prod_123/similar'
  }
};
```

### Caching Strategy
**Multi-level Caching Approach**:
```javascript
// Service Worker for offline functionality
const CACHE_NAME = 'ecommerce-v1';
const STATIC_ASSETS = [
  '/css/critical.css',
  '/js/app.js',
  '/images/logo.webp',
  '/fonts/amazon-ember-regular.woff2'
];

// API Response Caching
const apiCache = new Map();
const CACHE_DURATION = {
  products: 5 * 60 * 1000, // 5 minutes
  categories: 60 * 60 * 1000, // 1 hour
  user: 10 * 60 * 1000, // 10 minutes
  cart: 0 // No caching for cart data
};

// Browser Storage Strategy
localStorage: {
  user_preferences: 'Long-term user settings',
  recently_viewed: 'Product browsing history',
  cart_backup: 'Cart recovery data'
},

sessionStorage: {
  search_filters: 'Current session filters',
  checkout_progress: 'Checkout form data',
  temp_cart: 'Temporary cart modifications'
},

memoryCache: {
  api_responses: 'Short-term API caching',
  component_state: 'React component optimization'
}
```

## Testing Specifications

### Visual Regression Testing
**Automated Screenshot Testing**:
```javascript
// Component visual testing scenarios
const visualTestCases = [
  {
    name: 'ProductCard - Default State',
    component: 'ProductCard',
    props: { product: mockProduct },
    viewports: ['mobile', 'tablet', 'desktop']
  },
  {
    name: 'ProductCard - Hover State',
    component: 'ProductCard',
    props: { product: mockProduct },
    interactions: ['hover'],
    viewports: ['desktop']
  },
  {
    name: 'ShoppingCart - Empty State',
    component: 'ShoppingCart',
    props: { items: [] },
    viewports: ['mobile', 'desktop']
  },
  {
    name: 'ShoppingCart - With Items',
    component: 'ShoppingCart',
    props: { items: mockCartItems },
    viewports: ['mobile', 'desktop']
  },
  {
    name: 'Header - Logged Out',
    component: 'Header',
    props: { user: null },
    viewports: ['mobile', 'tablet', 'desktop']
  },
  {
    name: 'Header - Logged In',
    component: 'Header',
    props: { user: mockUser },
    viewports: ['mobile', 'tablet', 'desktop']
  }
];

// Cross-browser compatibility
const browsers = [
  'chrome-latest',
  'firefox-latest',
  'safari-latest',
  'edge-latest'
];

// Theme variations
const themes = [
  'light-mode',
  'dark-mode',
  'high-contrast'
];
```

### Performance Testing Framework
**Core Web Vitals Monitoring**:
```javascript
// Performance testing requirements
const performanceTargets = {
  'Largest Contentful Paint (LCP)': {
    target: '< 2.5s',
    critical: '< 1.8s',
    pages: ['homepage', 'category', 'product-details', 'search-results']
  },
  'First Input Delay (FID)': {
    target: '< 100ms',
    critical: '< 50ms',
    interactions: ['search', 'add-to-cart', 'navigation']
  },
  'Cumulative Layout Shift (CLS)': {
    target: '< 0.1',
    critical: '< 0.05',
    pages: ['product-grid', 'search-results', 'checkout']
  },
  'Time to Interactive (TTI)': {
    target: '< 3.8s',
    critical: '< 3.0s',
    pages: ['homepage', 'product-details']
  }
};

// Animation performance requirements
const animationTargets = {
  frameRate: '60fps minimum',
  dropFrames: '< 5% during interactions',
  animationDuration: {
    critical: '< 200ms',
    secondary: '< 300ms',
    decorative: '< 500ms'
  }
};

// Bundle size targets
const bundleTargets = {
  initial: '< 200KB gzipped',
  vendor: '< 150KB gzipped',
  route: '< 100KB per route',
  component: '< 50KB per lazy component'
};
```

### User Experience Testing
**E-commerce Conversion Testing**:
```javascript
// Key user journey testing
const conversionTests = [
  {
    name: 'Guest Checkout Conversion',
    steps: [
      'Land on homepage',
      'Search for product',
      'Click product from results',
      'Add to cart',
      'Proceed to checkout',
      'Complete guest checkout',
      'Receive order confirmation'
    ],
    successCriteria: [
      'Completion time < 5 minutes',
      'No broken interactions',
      'Clear progress indication',
      'Successful payment processing'
    ]
  },
  {
    name: 'Account Creation Flow',
    steps: [
      'Browse products anonymously',
      'Add items to cart',
      'Attempt checkout',
      'Choose to create account',
      'Complete registration',
      'Complete purchase',
      'Access account dashboard'
    ],
    successCriteria: [
      'Seamless account creation',
      'Cart preservation',
      'Immediate account access'
    ]
  },
  {
    name: 'Search to Purchase',
    steps: [
      'Use search functionality',
      'Apply filters',
      'Compare products',
      'Read reviews',
      'Add to cart',
      'Complete checkout'
    ],
    successCriteria: [
      'Relevant search results',
      'Filter functionality works',
      'Reviews load properly',
      'Purchase completes successfully'
    ]
  }
];

// Mobile-specific testing
const mobileTests = [
  {
    name: 'Touch Interactions',
    targets: ['44px minimum touch targets', 'Swipe gestures work', 'Pinch zoom disabled on forms']
  },
  {
    name: 'Mobile Performance',
    targets: ['Fast 3G performance', 'Offline functionality', 'App-like experience']
  }
];
```

### Accessibility Testing Protocol
**Comprehensive A11y Testing**:
```javascript
// Automated accessibility testing
const accessibilityTests = [
  {
    tool: 'axe-core',
    rules: 'WCAG 2.1 AA',
    components: ['all'],
    severity: 'error-only'
  },
  {
    tool: 'lighthouse',
    category: 'accessibility',
    threshold: 95,
    pages: ['homepage', 'product-listing', 'product-details', 'checkout']
  }
];

// Manual accessibility testing checklist
const manualA11yTests = [
  {
    name: 'Keyboard Navigation',
    tests: [
      'Tab order is logical',
      'All interactive elements focusable',
      'Skip links work correctly',
      'Modal focus trapping works',
      'Escape key closes modals/dropdowns'
    ]
  },
  {
    name: 'Screen Reader Testing',
    screenReaders: ['NVDA', 'JAWS', 'VoiceOver'],
    tests: [
      'Product information read correctly',
      'Cart updates announced',
      'Form validation messages announced',
      'Page changes announced',
      'Loading states communicated'
    ]
  },
  {
    name: 'Color and Contrast',
    tests: [
      'Color contrast ratios meet WCAG AA',
      'Information not conveyed by color alone',
      'High contrast mode supported',
      'Focus indicators visible'
    ]
  }
];
```

### Security Testing Requirements
**E-commerce Security Testing**:
```javascript
// Security testing checklist
const securityTests = [
  {
    category: 'Authentication',
    tests: [
      'Password requirements enforced',
      'Rate limiting on login attempts',
      'Secure session management',
      'CSRF protection implemented',
      'XSS prevention validated'
    ]
  },
  {
    category: 'Payment Security',
    tests: [
      'PCI DSS compliance verified',
      'SSL/TLS encryption enforced',
      'Payment data not stored locally',
      'Secure payment processor integration',
      'Card data tokenization'
    ]
  },
  {
    category: 'Data Protection',
    tests: [
      'Input sanitization',
      'SQL injection prevention',
      'Personal data encryption',
      'GDPR compliance measures',
      'Secure API endpoints'
    ]
  }
];
```

### Success Criteria:
- [ ] **User Experience**: Value-first approach with natural authentication transitions
- [ ] **Performance**: All Core Web Vitals in green, 60fps animations
- [ ] **Accessibility**: WCAG 2.1 AA+ compliance across all components
- [ ] **Cross-browser Compatibility**: Works perfectly in Chrome, Firefox, Safari, Edge
- [ ] **Mobile Optimization**: App-like experience on all mobile devices
- [ ] **Security**: Enterprise-level security measures implemented
- [ ] **Scalability**: Component architecture supports thousands of products
- [ ] **SEO**: Optimized for search engine discovery and ranking
- [ ] **Multi-vendor Support**: Complete seller ecosystem with dashboards
- [ ] **Admin Capabilities**: Comprehensive platform management tools
- [ ] **Real-time Features**: Live inventory, notifications, and order tracking
- [ ] **Payment Integration**: Multiple payment methods with secure processing
- [ ] **Responsive Design**: Seamless experience across all device sizes
- [ ] **Loading Performance**: Fast loading times with optimized bundles
- [ ] **Animation Quality**: Smooth, meaningful animations that enhance UX