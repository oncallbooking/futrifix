# FutriFix Design Guidelines

## Design Approach
**Reference-Based Hybrid**: Drawing inspiration from Linear's dark interface sophistication + Uber's service marketplace clarity + Stripe's payment trust signals, while maintaining the established glassmorphism aesthetic from the existing dashboard.

## Core Design Principles
1. **Trust & Transparency**: Every interaction must reinforce platform credibility (verified badges, clear pricing, technician credentials)
2. **Speed & Efficiency**: Minimize clicks to booking—users need technicians fast
3. **Role-Appropriate Experiences**: Customer, Technician, and Admin interfaces share visual language but optimize for different workflows

---

## Typography System
**Font Stack**: Inter (primary), system fallbacks
- **Headings**: 24px/32px (H1), 20px/28px (H2), 16px/24px (H3) — Weight 700
- **Body**: 15px/22px (primary), 14px/20px (secondary) — Weight 400
- **UI Elements**: 13px/18px (labels, chips, metadata) — Weight 500
- **Micro Copy**: 12px/16px (timestamps, captions) — Weight 400

---

## Layout & Spacing System
**Tailwind Units**: Consistently use 2, 4, 6, 8, 12, 16, 20, 24 for spacing
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Container max-width: max-w-7xl with px-4 horizontal padding

**Grid Patterns**:
- Technician cards: 2-3 column grid (md:grid-cols-2 lg:grid-cols-3)
- Job listings: Single column stack for scanability
- Dashboard stats: 3-4 column grid for metrics
- Admin tables: Full-width responsive tables

---

## Visual Design System

### Glassmorphism Foundation
- **Primary cards**: `background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))` with `border: 1px solid rgba(255,255,255,0.03)` and `backdrop-filter: blur(12px)`
- **Elevated panels**: Stronger glass effect `rgba(255,255,255,0.04)` for modals and sticky headers
- **Subtle depth**: Layer cards over backgrounds using `box-shadow: 0 8px 30px rgba(2,6,23,0.5)`

### Accent Gradients
- **Primary CTA**: `linear-gradient(90deg, #06b39a, #03a4f3)` — used for main actions (Book Now, Submit Bid, Accept)
- **Status indicators**: Green gradient `linear-gradient(90deg, #06b39a, #04c0b2)` for success states
- **Alert/Premium**: Orange-yellow `linear-gradient(90deg, #ffd166, #ff8c42)` for ratings and premium badges
- **Danger**: Red gradient `linear-gradient(90deg, #ef4444, #dc2626)` for cancellations

### Component Patterns

**Cards (Technician/Job)**:
- 12px border-radius, glassmorphic background
- Header with avatar/logo (64px circular or square)
- Title (15px bold) + subtitle (13px muted #94a3b8)
- Metadata row with chips (availability, distance, rating)
- Action buttons aligned right (WhatsApp green #25D366, primary gradient)

**Subscription Paywalls**:
- Three-column comparison table on desktop (stack on mobile)
- Feature checkmarks with gradient icons
- Highlighted "recommended" tier with subtle glow
- Clear pricing: Large numerals (32px) with /mo suffix
- CTA buttons use primary gradient

**Forms**:
- Input fields: `background: transparent`, `border: 1px solid rgba(255,255,255,0.06)`, 10px radius
- Focus state: Border changes to accent color with subtle glow `box-shadow: 0 0 0 3px rgba(6,179,154,0.1)`
- Labels above inputs (13px, weight 500)
- Error states: Red border + helper text below

**Navigation**:
- Sticky header with blur backdrop at top of viewport
- Logo + brand (46px rounded square with gradient fill)
- Desktop: Horizontal nav links (13px, muted hover to white)
- Mobile: Hamburger menu expanding to full-screen overlay

**Bidding Interface**:
- Collapsible bid list under each job card
- Bid rows: Technician name + bid amount + "Accept" button
- Visual separator (dashed border) between job details and bids
- Accepted bid highlighted with green background tint

---

## Images

### Hero Section Image
**Large hero image** (1200x600px): Professional technician with EV/solar equipment or service in action. Placement: Right side of hero on desktop (360px width), hidden on mobile. Image should convey trust and expertise.

### Technician Avatars
Placeholder gradient circles with initials when no photo. When photos exist, 64px rounded squares showing professional headshots.

### Job Detail Images
Customer-uploaded issue photos displayed as 2-3 column gallery within job cards (aspect ratio 4:3, 200px width each).

### Empty States
Illustrative icons or simple graphics for "No jobs yet", "No technicians nearby" scenarios.

---

## Interaction Patterns

**Buttons**: 
- Primary: Gradient background, weight 700, 10px radius, px-4 py-2
- Secondary: Transparent with border, muted text
- Icon buttons: 40px square, centered icon
- Blur backgrounds when overlaying images

**Status Chips**:
- Available: Green background tint
- Busy: Orange tint
- Offline: Gray with low opacity
- Premium: Gradient border with transparent fill

**Loading States**:
- Skeleton screens with pulsing gradient animation for card placeholders
- Spinner with gradient stroke for async actions

**Notifications/Toasts**:
- Top-right corner, slide-in animation
- Glass background with appropriate accent border (green success, red error)
- Auto-dismiss after 4 seconds

---

## Mobile Optimization
- Horizontal scroll for two-panel layouts (technician + jobs panels)
- Bottom tab navigation for main customer/technician app sections
- Floating action button (bottom-right) for quick job posting
- Touch-friendly tap targets (minimum 44px)
- Reduced motion preference respected

---

## Platform-Specific Screens

**Customer Dashboard**: Job cards + nearby technicians in scrollable panels
**Technician Dashboard**: Available jobs feed + earnings summary + bid management
**Admin Panel**: Data tables with sorting/filtering + verification queues + analytics graphs (gradient line charts)

**Authentication**: Centered card (max-w-md) with role selection toggle, gradient logo, OTP input fields

This system creates a modern, trustworthy marketplace that feels fast and professional while maintaining visual consistency across all user roles.