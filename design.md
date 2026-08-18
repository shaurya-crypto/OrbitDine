# OrbitDine --- Owner Dashboard Design Specification

**Document:** `design.md`\
**Product:** OrbitDine\
**Surface:** Restaurant Owner Dashboard --- Light Theme\
**Design reference:** Supplied OrbitDine dashboard concept image +
OrbitDine Light Theme Color System PDF\
**Status:** Production design specification\
**Design language:** Premium SaaS × restaurant technology × restrained
glassmorphism

------------------------------------------------------------------------

## 1. Purpose

This document defines the visual and interaction system for the
**OrbitDine restaurant-owner dashboard**.

The supplied concept establishes the intended composition:

-   large light application canvas
-   centered premium dashboard shell
-   white/translucent sidebar
-   floating glass top navigation
-   warm amber brand accents
-   soft cream/amber atmospheric lighting
-   subtle blue/purple ambient depth
-   white analytics cards
-   restrained glassmorphism
-   restaurant food imagery
-   clean data visualization
-   floating contextual controls

The OrbitDine Light Theme specification is the source of truth for the
palette, semantic states, controls, typography colors, surfaces,
gradients, glass material and interaction states.

The system explicitly requires a predominantly neutral interface:
approximately **85% neutral UI, 10% semantic colors and 5% OrbitDine
amber**.

------------------------------------------------------------------------

# 2. Design Principles

## 2.1 Premium, not decorative

The dashboard must feel expensive because of:

-   spacing
-   typography
-   alignment
-   material hierarchy
-   subtle lighting
-   consistency
-   restrained color

It must not rely on:

-   excessive gradients
-   excessive blur
-   oversized icons
-   neon colors
-   thick borders
-   dramatic shadows
-   unnecessary animations

------------------------------------------------------------------------

## 2.2 Amber is the identity, not the background

OrbitDine amber `#F59E0B` is the recognizable brand signal.

Use it for:

-   logo mark
-   primary CTA
-   active navigation icon
-   important highlights
-   primary analytics series
-   focused controls
-   selected states

Do not use amber for:

-   every heading
-   every icon
-   every border
-   large page backgrounds
-   every card
-   all charts

The official color system specifically positions amber as the
brand/action accent rather than a dominant surface color.

------------------------------------------------------------------------

## 2.3 Depth comes from layers

The visual hierarchy should read approximately as:

``` text
Atmospheric background
        ↓
Dashboard shell
        ↓
Sidebar / main surface
        ↓
Cards and panels
        ↓
Glass/floating controls
        ↓
Primary interactive elements
```

Do not flatten everything into one surface.

Do not make everything glass.

------------------------------------------------------------------------

# 3. Visual Anatomy of the Reference

The reference composition is a 16:9 desktop dashboard concept.

At the outer level:

-   full-screen soft neutral background
-   warm amber glow toward the left
-   subtle cool blue/purple glow toward the right
-   OrbitDine wordmark outside the dashboard shell
-   small brand statement near the bottom-left
-   central dashboard application frame
-   floating glass interaction elements surrounding the shell

The dashboard itself is approximately centered and occupies the majority
of the canvas while preserving visible atmospheric space around it.

The application shell uses:

-   large rounded corners
-   white translucent material
-   subtle border
-   diffuse shadow
-   strong internal hierarchy

The left sidebar is visually separated from the main content but remains
part of the same application shell.

------------------------------------------------------------------------

# 4. Global Color Tokens

## 4.1 Brand

  ------------------------------------------------------------------------
  Token                    Value                   Use
  ------------------------ ----------------------- -----------------------
  `brand.primary`          `#F59E0B`               Primary CTA, active
                                                   states, key highlights,
                                                   primary chart

  `brand.highlight`        `#FBBF24`               Hover emphasis, subtle
                                                   glow

  `brand.deep`             `#D97706`               Hover/pressed primary
                                                   button

  `brand.active`           `#B45309`               Pressed/clicked primary
                                                   state

  `brand.warmBackground`   `#FFFDF7`               Warm page/restaurant
                                                   sections

  `brand.ambientCream`     `#FFF7D6`               Ambient gradient and
                                                   hero glow
  ------------------------------------------------------------------------

------------------------------------------------------------------------

## 4.2 Neutrals

  Token                Value       Use
  -------------------- ----------- ---------------------------------
  `bg.app`             `#F7F8FA`   Main application background
  `surface.white`      `#FFFFFF`   Cards, panels, sidebar, dialogs
  `surface.hover`      `#FAFAFA`   Neutral hover
  `surface.selected`   `#FFFBEB`   Selected/active surface
  `text.primary`       `#18181B`   Headings, metrics, navigation
  `text.secondary`     `#52525B`   Body and labels
  `text.muted`         `#71717A`   Metadata and helper text
  `text.subtle`        `#A1A1AA`   Disabled/low-priority text
  `border.default`     `#E4E4E7`   1px borders/dividers

------------------------------------------------------------------------

## 4.3 Semantic colors

  Token         Value       Use
  ------------- ----------- ----------------------------------------
  `success`     `#10B981`   Completed, positive movement
  `info`        `#3B82F6`   Information, orders, secondary data
  `secondary`   `#8B5CF6`   Secondary analytics
  `error`       `#EF4444`   Error, cancellation, destructive state
  `warning`     `#F59E0B`   Pending/attention

Status badge backgrounds:

``` text
Completed  → #ECFDF5 / #047857
Preparing  → #FFFBEB / #B45309
Pending    → #EFF6FF / #1D4ED8
Cancelled  → #FEF2F2 / #B91C1C
```

------------------------------------------------------------------------

# 5. Atmospheric Background

The background is one of the most important parts of the visual
identity.

Base:

``` css
background: #F7F8FA;
```

Use a very soft ambient composition:

``` text
#FFF7D6 → #FFFFFF → #F7F8FA
```

Recommended ambient zones:

### Left / brand zone

Very soft amber radial light:

``` text
#F59E0B
opacity: very low
blur: very high
```

### Right / analytics zone

Very subtle:

``` text
#8B5CF6
#3B82F6
```

at low opacity.

### Rules

-   no hard gradient boundaries
-   no visible color bands
-   no saturated orange background
-   no rainbow gradients
-   no strong color blobs
-   ambient light must remain behind the interface

The gradients should look like **diffused environmental light**.

------------------------------------------------------------------------

# 6. Application Shell

## 6.1 Outer shell

The central dashboard is a large floating application window.

Characteristics:

-   rounded corners: approximately `24–28px`
-   white/translucent surface
-   thin border
-   large soft shadow
-   subtle separation from atmospheric background

Recommended:

``` css
background: rgba(255,255,255,0.80);
border: 1px solid rgba(255,255,255,0.75);
border-radius: 24px;
box-shadow:
  0 24px 70px rgba(24,24,27,0.10),
  0 8px 30px rgba(24,24,27,0.06);
```

Do not use an opaque heavy border.

------------------------------------------------------------------------

# 7. Sidebar

## 7.1 Structure

Order:

1.  OrbitDine logo
2.  Dashboard
3.  Orders
4.  Menu
5.  Customers
6.  Analytics
7.  Reviews
8.  Restaurant
9.  Settings

The reference uses a compact, highly readable navigation system.

------------------------------------------------------------------------

## 7.2 Sidebar surface

``` text
Background: #FFFFFF
Border: #E4E4E7
```

The sidebar can have a very subtle translucent treatment when visually
integrated with the application shell, but the navigation itself should
remain highly legible.

------------------------------------------------------------------------

## 7.3 Navigation states

### Default

``` text
text: #52525B
icon: #52525B
background: transparent
```

### Hover

``` text
background: #FAFAFA
text: #18181B
```

### Active

``` text
background: #FFFBEB
text: #18181B
icon: #F59E0B
```

Active state must be obvious but quiet.

Do not create an orange filled navigation block.

------------------------------------------------------------------------

## 7.4 Sidebar spacing

Recommended:

``` text
Sidebar width: 156–180px desktop
Horizontal padding: 12–16px
Navigation item height: 34–40px
Item radius: 8–10px
Gap between items: 2–4px
```

------------------------------------------------------------------------

# 8. Top Navigation

The reference uses a floating/glass top navigation bar inside the
dashboard.

Components:

-   restaurant selector
-   search icon
-   notification icon
-   owner avatar
-   owner dropdown

Recommended material:

``` css
background: rgba(255,255,255,0.65);
backdrop-filter: blur(24px);
border: 1px solid rgba(255,255,255,0.70);
```

Height:

``` text
48–54px
```

Border radius:

``` text
12–16px
```

The top bar should remain visually lighter than the main content.

------------------------------------------------------------------------

# 9. Restaurant Selector

The selector should look like a compact professional SaaS control.

Example:

``` text
[ restaurant icon ] Restaurant 1... [ chevron ]
```

Default:

``` text
background: #FFFFFF
border: #E4E4E7
text: #18181B
```

Hover:

``` text
background: #FAFAFA
```

Focus:

``` text
border: #F59E0B
ring: rgba(245,158,11,0.20)
```

------------------------------------------------------------------------

# 10. Hero / Greeting

Reference hierarchy:

``` text
Good evening, Shaurya.
Here's how your restaurant is performing today.
```

The heading is intentionally neutral rather than amber.

### Heading

``` text
color: #18181B
font-weight: 650–750
```

### Supporting copy

``` text
color: #71717A
```

The hero should have generous vertical spacing and a subtle warm ambient
glow behind it.

The glow must never interfere with text readability.

------------------------------------------------------------------------

# 11. KPI Cards

Four primary KPI cards:

1.  Revenue
2.  Orders
3.  Average Order Value
4.  Customers

The reference shows a compact horizontal row.

------------------------------------------------------------------------

## 11.1 Card structure

Recommended:

``` text
Card
 ├── label
 ├── metric
 ├── trend/value indicator
 ├── icon
 └── mini sparkline
```

Example:

``` text
Revenue
₹7,8710k
        +8.4%
              [sparkline]
```

------------------------------------------------------------------------

## 11.2 Surface

Default:

``` text
background: #FFFFFF
border: 1px solid #E4E4E7
```

Selected/emphasized KPI:

``` text
background: #FFFBEB
```

Selected border:

``` text
rgba(245,158,11,0.25)
```

One or two cards may use subtle glass treatment.

Do not make every KPI card glass.

------------------------------------------------------------------------

## 11.3 KPI hierarchy

Label:

``` text
#52525B
```

Metric:

``` text
#18181B
```

Positive trend:

``` text
#10B981
```

Primary accent:

``` text
#F59E0B
```

Muted comparison:

``` text
#71717A
```

------------------------------------------------------------------------

# 12. Sparkline Rules

Small KPI charts should be:

-   thin
-   smooth
-   low visual weight
-   directly associated with the KPI
-   free of unnecessary axes

Revenue sparkline:

``` text
#F59E0B
```

Positive performance:

``` text
#10B981
```

Secondary metrics:

``` text
#3B82F6
#8B5CF6
```

Do not use gradients inside every sparkline.

------------------------------------------------------------------------

# 13. Analytics Panel

The main analytics card is the visual center of the dashboard.

Structure:

``` text
Analytics
--------------------------------
Legend
Revenue / Primary / Pending / Emerald
--------------------------------
Chart
--------------------------------
```

------------------------------------------------------------------------

## 13.1 Card

``` text
background: #FFFFFF
border: 1px solid #E4E4E7
radius: 18–24px
```

------------------------------------------------------------------------

## 13.2 Chart palette

Primary:

``` text
Revenue → #F59E0B
```

Secondary:

``` text
Blue → #3B82F6
Purple → #8B5CF6
Emerald → #10B981
```

Reference/previous period:

``` text
#A1A1AA
```

Grid:

``` text
#E4E4E7
```

Gridlines must be visually weaker than the data.

------------------------------------------------------------------------

## 13.3 Chart treatment

Use:

-   smooth curves
-   subtle area fill
-   low-opacity area gradient
-   rounded endpoints where appropriate
-   clear legend
-   compact axis labels
-   enough whitespace

The primary amber series should be immediately identifiable.

Do not turn the entire chart amber.

------------------------------------------------------------------------

# 14. Order Activity Panel

Right of analytics on desktop.

Structure:

``` text
Order activity                         View all

Order       Status             Last ended
-----------------------------------------
Order #5    Completed         Jun 13
Order #23   Preparing         Jun 28
Order #9    Pending           Jun 12
Order #12   Cancelled        Jun 23
Order #18   Completed         Nov 18
```

The table should prioritize scanning speed.

------------------------------------------------------------------------

## 14.1 Table colors

Header:

``` text
#71717A
```

Primary values:

``` text
#18181B
```

Secondary metadata:

``` text
#71717A
```

Row separator:

``` text
#F4F4F5
```

Hover:

``` text
#FAFAFA
```

------------------------------------------------------------------------

# 15. Status Badges

Badges use soft semantic backgrounds rather than saturated fills.

### Completed

``` text
background: #ECFDF5
text: #047857
```

### Preparing

``` text
background: #FFFBEB
text: #B45309
```

### Pending

``` text
background: #EFF6FF
text: #1D4ED8
```

### Cancelled

``` text
background: #FEF2F2
text: #B91C1C
```

Badge:

``` text
border-radius: 999px
font-size: 11–12px
font-weight: 550–650
padding: 4px 8px
```

Avoid adding borders unless needed for contrast.

------------------------------------------------------------------------

# 16. Popular Dishes

The lower dashboard area contains a horizontally arranged
restaurant-content section.

Each card contains:

-   image
-   dish name
-   supporting metric
-   optional trend
-   optional price/revenue

------------------------------------------------------------------------

## 16.1 Food image treatment

Images should be:

-   high quality
-   realistic
-   warm
-   appetizing
-   naturally lit
-   not oversaturated

The image area should use rounded top corners.

Suggested card:

``` text
radius: 16–20px
background: #FFFFFF
border: #E4E4E7
```

Image container:

``` text
aspect ratio: approximately 4:3
```

Avoid excessive image filters.

------------------------------------------------------------------------

# 17. Floating Glass Controls

The reference contains floating contextual elements outside/around the
dashboard shell.

Examples:

### Notification

``` text
Notification
Quick action
```

### Live order

``` text
Live order
30 mins ago
```

### Floating action

``` text
Live order
```

These elements create depth and make the dashboard feel like a living
operating system.

------------------------------------------------------------------------

## 17.1 Floating material

``` css
background: rgba(255,255,255,0.60–0.75);
backdrop-filter: blur(24px);
border: 1px solid rgba(255,255,255,0.70);
box-shadow:
  0 16px 40px rgba(24,24,27,0.08);
```

Radius:

``` text
14–18px
```

Do not overpopulate the canvas.

2--4 floating elements are sufficient.

------------------------------------------------------------------------

# 18. Buttons

## Primary

``` text
background: #F59E0B
color: #18181B
hover: #D97706
active: #B45309
```

Use a very subtle amber glow.

Recommended:

``` css
box-shadow:
  0 6px 18px rgba(245,158,11,0.16);
```

------------------------------------------------------------------------

## Secondary

``` text
background: #FFFFFF
border: #E4E4E7
color: #18181B
hover: #FAFAFA
```

Can become glass when used in a floating context.

------------------------------------------------------------------------

## Ghost

``` text
background: transparent
color: #52525B
hover-background: #FAFAFA
```

------------------------------------------------------------------------

## Danger

``` text
background: #EF4444
color: #FFFFFF
```

Only for clearly destructive actions.

------------------------------------------------------------------------

# 19. Inputs and Search

Default:

``` text
background: #FFFFFF
border: #E4E4E7
color: #18181B
placeholder: #A1A1AA
```

Focus:

``` text
border: #F59E0B
box-shadow: 0 0 0 3px rgba(245,158,11,0.20);
```

Disabled:

``` text
background: #F4F4F5
color: #A1A1AA
```

Inputs should have:

``` text
radius: 10–12px
height: 38–44px
```

------------------------------------------------------------------------

# 20. Iconography

Icons should be:

-   simple
-   geometric
-   1.5--2px stroke
-   consistent
-   monochrome by default

Default icon:

``` text
#52525B
```

Active icon:

``` text
#F59E0B
```

Success:

``` text
#10B981
```

Error:

``` text
#EF4444
```

Do not use colorful icons everywhere.

------------------------------------------------------------------------

# 21. Typography

Use a font comparable to:

-   Inter
-   Geist
-   SF Pro

Recommended hierarchy:

``` text
Display / Hero:
32–40px
font-weight: 650–750

Section heading:
16–20px
font-weight: 600–700

KPI:
24–32px
font-weight: 650–750

Body:
13–15px
font-weight: 400–500

Label:
11–13px
font-weight: 500–600

Caption:
10–12px
font-weight: 400–500
```

Color hierarchy:

``` text
H1 / H2: #18181B
Body: #52525B
Caption: #71717A
Disabled: #A1A1AA
Metric: #18181B
```

Do not use amber to create typographic hierarchy.

Use size, weight and whitespace instead.

------------------------------------------------------------------------

# 22. Border System

Default:

``` text
1px solid #E4E4E7
```

Active:

``` text
1px solid rgba(245,158,11,0.25)
```

Glass:

``` text
1px solid rgba(255,255,255,0.70)
```

Never use:

-   2--3px decorative borders
-   saturated colored card borders
-   dark outlines around every element

------------------------------------------------------------------------

# 23. Shadow System

Use layered, low-opacity shadows.

### Small

``` text
0 2px 8px rgba(24,24,27,0.05)
```

### Card

``` text
0 8px 24px rgba(24,24,27,0.06)
```

### Floating

``` text
0 16px 40px rgba(24,24,27,0.08)
```

### Dashboard shell

``` text
0 24px 70px rgba(24,24,27,0.10)
```

The exact implementation may be adjusted by the frontend system, but the
visual rule remains:

**large radius + low opacity + diffuse shadow.**

------------------------------------------------------------------------

# 24. Corner Radius System

``` text
Small controls:      8–10px
Buttons:             10–14px
Inputs:              10–12px
Badges:              999px
KPI cards:           18–20px
Content cards:       18–24px
Large panels:        24–28px
Application shell:   24–28px
```

Do not mix many unrelated radius values.

------------------------------------------------------------------------

# 25. Spacing System

Use an 8px base spacing system.

``` text
4px   micro gap
8px   compact gap
12px  control gap
16px  standard gap
24px  card padding
32px  section spacing
40px  major separation
48px+ hero spacing
```

Dashboard should feel spacious without wasting the viewport.

------------------------------------------------------------------------

# 26. Desktop Layout

Reference target:

``` text
Viewport:
16:9 desktop

Outer canvas:
full viewport

Dashboard shell:
centered

Sidebar:
~160–180px

Main content:
fluid

Top navigation:
~48–54px

Content grid:
12-column conceptual grid
```

Suggested desktop structure:

``` text
┌──────────────────────────────────────────────────────────┐
│                    Ambient Background                    │
│                                                          │
│   Brand                 Dashboard Shell                  │
│                         ┌──────────────────────────────┐ │
│                         │ Top Navigation               │ │
│                         ├──────┬───────────────────────┤ │
│                         │      │ Hero                  │ │
│                         │ Side │ KPI KPI KPI KPI       │ │
│                         │ bar  │                       │ │
│                         │      │ Analytics | Orders    │ │
│                         │      │                       │ │
│                         │      │ Popular Dishes        │ │
│                         └──────┴───────────────────────┘ │
│                                                          │
│                  Floating glass controls                 │
└──────────────────────────────────────────────────────────┘
```

------------------------------------------------------------------------

# 27. Responsive Behavior

The visual reference is desktop-first, but the system must degrade
cleanly.

## Tablet

-   collapse sidebar labels
-   preserve icons
-   reduce KPI cards from 4 columns to 2
-   analytics and order activity may stack
-   reduce floating elements

## Mobile

Do not simply scale the desktop screenshot.

Use:

``` text
Top bar
↓
Hero
↓
KPI cards
↓
Analytics
↓
Orders
↓
Popular dishes
```

Sidebar becomes a bottom navigation or drawer.

Floating glass elements should be minimized.

------------------------------------------------------------------------

# 28. Motion Design

Motion must support hierarchy.

## Page entrance

Use subtle:

``` text
opacity: 0 → 1
translateY: 8–16px → 0
```

Duration:

``` text
300–500ms
```

Ease:

``` text
cubic-bezier(0.22, 1, 0.36, 1)
```

------------------------------------------------------------------------

## Card hover

Very subtle:

``` text
translateY(-1px)
shadow increases slightly
```

Do not make cards jump.

------------------------------------------------------------------------

## Glass floating controls

Use slow, almost imperceptible movement only if necessary.

Avoid:

-   continuous bouncing
-   excessive parallax
-   spinning icons
-   flashy transitions

------------------------------------------------------------------------

# 29. Accessibility

The premium visual style must not compromise usability.

Requirements:

-   maintain strong text contrast
-   never communicate status through color alone
-   include icons/text alongside status colors
-   visible keyboard focus
-   minimum comfortable touch targets
-   respect `prefers-reduced-motion`
-   maintain readable chart labels
-   do not put text over bright ambient glow
-   ensure glass backgrounds remain readable

The amber accent must not be the sole signal for critical information.

------------------------------------------------------------------------

# 30. Dashboard Content Hierarchy

Priority order:

### Level 1 --- Operational overview

-   greeting
-   revenue
-   orders
-   AOV
-   customers

### Level 2 --- Decision support

-   revenue analytics
-   order activity
-   trends

### Level 3 --- Content intelligence

-   popular dishes
-   customer insights
-   secondary analytics

### Level 4 --- Navigation/system controls

-   restaurant selector
-   notifications
-   profile
-   settings

This hierarchy prevents decorative UI from competing with restaurant
operations.

------------------------------------------------------------------------

# 31. Visual Ratio

Maintain this approximate distribution:

``` text
85%  Neutral UI
     white / off-white / graphite / gray

10%  Semantic UI
     green / blue / purple / red

5%   OrbitDine identity
     amber
```

This is a core design constraint.

If a screen visually reads as "orange", it has violated the intended
balance.

------------------------------------------------------------------------

# 32. Do / Don't

## DO

-   use white surfaces
-   use soft atmospheric light
-   use amber strategically
-   use subtle glass
-   use large whitespace
-   use thin borders
-   use diffuse shadows
-   use neutral typography
-   use semantic colors consistently
-   use realistic food imagery
-   maintain strong alignment

## DON'T

-   make the entire interface orange
-   make every card glass
-   use heavy black shadows
-   use thick borders
-   use neon gradients
-   use rainbow gradients
-   use oversized decorative icons
-   use excessive blur
-   use amber headings everywhere
-   sacrifice contrast for aesthetics
-   turn the dashboard into a marketing landing page

------------------------------------------------------------------------

# 33. Component Inventory

The implementation should include reusable components for:

``` text
AppShell
Sidebar
SidebarItem
TopBar
RestaurantSelector
SearchControl
NotificationButton
ProfileMenu
HeroHeader

KpiCard
MetricValue
TrendIndicator
Sparkline

AnalyticsCard
RevenueChart
ChartLegend

OrderActivity
OrderRow
StatusBadge

PopularDishes
DishCard

PrimaryButton
SecondaryButton
GhostButton
DangerButton

Input
SearchInput
Select
DatePicker
Toggle
FilterChip

GlassPanel
FloatingNotification
FloatingQuickAction
LiveOrderCard

Modal
Popover
Tooltip
Toast
EmptyState
LoadingState
Skeleton
```

All components should consume the same design tokens.

------------------------------------------------------------------------

# 34. Suggested Design Tokens

``` css
:root {
  --od-brand: #F59E0B;
  --od-brand-highlight: #FBBF24;
  --od-brand-deep: #D97706;
  --od-brand-active: #B45309;

  --od-bg: #F7F8FA;
  --od-bg-warm: #FFFDF7;
  --od-surface: #FFFFFF;
  --od-surface-hover: #FAFAFA;
  --od-surface-selected: #FFFBEB;

  --od-text-primary: #18181B;
  --od-text-secondary: #52525B;
  --od-text-muted: #71717A;
  --od-text-subtle: #A1A1AA;

  --od-border: #E4E4E7;

  --od-success: #10B981;
  --od-info: #3B82F6;
  --od-purple: #8B5CF6;
  --od-error: #EF4444;

  --od-glass-fill: rgba(255,255,255,0.70);
  --od-glass-border: rgba(255,255,255,0.70);
  --od-amber-border: rgba(245,158,11,0.25);
  --od-focus-ring: rgba(245,158,11,0.20);

  --od-radius-control: 12px;
  --od-radius-card: 20px;
  --od-radius-panel: 24px;
  --od-radius-shell: 28px;
}
```

------------------------------------------------------------------------

# 35. Final Visual Target

The finished dashboard should communicate:

> **"This is the operating system for a modern restaurant."**

Not:

> "This is an orange food-ordering website."

The strongest visual qualities should be:

1.  clean neutral canvas
2.  premium white surfaces
3.  warm atmospheric amber lighting
4.  restrained glass depth
5.  excellent typography
6.  highly legible analytics
7.  operational clarity
8.  subtle restaurant warmth
9.  recognizable OrbitDine amber
10. calm, sophisticated motion

The design should remain believable as a real production application at
every level of detail.

------------------------------------------------------------------------

# 36. Source-of-Truth Rules

When implementing this dashboard, prioritize in this order:

``` text
1. This design specification
2. OrbitDine Light Theme Color System
3. Supplied dashboard reference composition
4. Existing OrbitDine product architecture
```

Do not introduce a new visual language without a deliberate
design-system decision.

The official light-theme specification establishes the palette,
surfaces, glass treatment, button states, form controls, navigation,
status badges, charts, shadows, radii and typography hierarchy. The
reference image demonstrates how those rules are composed into the owner
dashboard.

------------------------------------------------------------------------

# 37. Acceptance Checklist

Before considering the dashboard visually complete:

-   [ ] Background is predominantly `#F7F8FA`
-   [ ] Cards are predominantly `#FFFFFF`
-   [ ] Primary text is `#18181B`
-   [ ] Amber primary is `#F59E0B`
-   [ ] Amber is not overused
-   [ ] Active navigation uses `#FFFBEB` + amber icon
-   [ ] Primary CTA uses amber with dark text
-   [ ] Secondary CTA is neutral/glass
-   [ ] Default borders are `#E4E4E7`
-   [ ] Focus state uses amber border/ring
-   [ ] Completed status uses emerald
-   [ ] Preparing uses soft amber
-   [ ] Pending uses soft blue
-   [ ] Cancelled uses soft red
-   [ ] Revenue chart uses amber
-   [ ] Secondary chart series use blue/purple/green
-   [ ] Gridlines remain subtle
-   [ ] Glass is selective
-   [ ] Backdrop blur is approximately 20--30px where glass is used
-   [ ] Gradients are ambient rather than obvious
-   [ ] Shadows are soft and diffuse
-   [ ] Cards use approximately 18--24px radius
-   [ ] Large panels use approximately 24--28px radius
-   [ ] Buttons use approximately 10--14px radius
-   [ ] Typography remains neutral
-   [ ] Food photography is realistic and restrained
-   [ ] Dashboard feels operational rather than promotional
-   [ ] Mobile layout is intentionally redesigned rather than merely
    scaled
-   [ ] Keyboard/focus states remain visible
-   [ ] Reduced-motion behavior is supported

------------------------------------------------------------------------

## Final Statement

**OrbitDine Light Theme = neutral precision + warm restaurant
atmosphere + controlled depth.**

The interface should feel bright and premium, while the amber brand
accent provides identity. Glass, gradients and ambient lighting should
create depth without becoming the primary visual language. The dashboard
must remain calm, data-first and operationally useful.

**ORBITDINE --- One Platform. Three Systems.**
