# Design Document: Landing Page UI

## Overview

The landing page UI replaces the health-status placeholder at `frontend/src/app/page.tsx` with a production-ready home page for Connecto AI. The design follows a dark, glassmorphism-influenced Microsoft Fluent UI aesthetic built entirely with Tailwind CSS v3 utilities. Three new reusable components — `NavBar`, `HeroSection`, and `FeatureCard` — are introduced into the existing component library at `frontend/src/components/ui/`.

The page is a Next.js 15 App Router Server Component at the route level, with individual interactive pieces marked as Client Components. It renders fully as static HTML with no dependency on `NEXT_PUBLIC_API_URL`, making it resilient to cold-start and missing-env-var scenarios.

### Design Goals

- **Visual identity**: Dark theme with glassmorphism surfaces, radial glow gradients, and subtle motion creates a premium, modern product feel.
- **Conversion clarity**: Two prominent CTAs ("Start Meeting", "Join Meeting") are above the fold and reachable in one interaction.
- **Accessibility first**: WCAG 2.1 AA contrast, single-h1 document structure, aria-labels, and logical tab order are non-negotiable.
- **Developer ergonomics**: All colour values live in `tailwind.config.ts` tokens; no hardcoded hex in JSX.

---

## Architecture

### Component Hierarchy

```
page.tsx (Server Component — HomePage)
├── NavBar (Client Component — "use client")
├── <main>
│   ├── HeroSection (Client Component — "use client")
│   └── <section aria-labelledby="features-heading">
│       └── FeatureCard × 4 (Client Component — "use client")
└── <footer>
```

The root `page.tsx` owns the feature data array and orchestrates layout. It passes no state down — each component is self-contained. Client components need `"use client"` because they use browser event handlers (button `onClick`) and CSS animations that rely on DOM rendering.

### Rendering Strategy

| Layer | Strategy | Rationale |
|---|---|---|
| `page.tsx` | Server Component | No browser APIs; static markup only |
| `NavBar` | Client Component | Sticky scroll behaviour, focus events |
| `HeroSection` | Client Component | `onClick` callbacks on CTAs |
| `FeatureCard` | Client Component | CSS animation + hover state |
| `layout.tsx` | Server Component | Adds `dark` class to `<html>`, applies base body styles |

### Data Flow

```
page.tsx
  const features = [...] (static array, no fetch)
  ↓
  FeatureCard(icon, title, description, animationDelay)   [4 instances]

page.tsx
  ↓
  NavBar(links=[{label:"Invite", href:"/invite"}])

page.tsx
  ↓
  HeroSection(onStartMeeting?, onJoinMeeting?)
  (page.tsx passes no callbacks — handled inside HeroSection or by parent context)
```

Because `page.tsx` is a Server Component, it cannot define callback functions and pass them to `HeroSection`. Navigation on CTA click is either handled within `HeroSection` itself (using `next/navigation` router) or by delegating to a thin client wrapper. For this initial implementation the CTAs are wired for future extension via optional callback props; without callbacks the buttons render as navigational anchors.

---

## Components and Interfaces

### `NavBar`

**File:** `frontend/src/components/ui/NavBar.tsx`

```typescript
export interface NavLink {
  label: string;
  href: string;
}

export interface NavBarProps {
  links?: NavLink[];
}
```

**Rendering contract:**
- Wraps a `<header>` → `<nav aria-label="Main navigation">` landmark.
- Wordmark "CONNECTO AI" rendered as a `<span>` (decorative, not a heading) in top-left.
- Optional `links` rendered as `<ul>` → `<li>` → `<a>` elements.
- Uses `.glass` utility class from `globals.css` (or equivalent Tailwind tokens) for the acrylic surface.
- Position: `fixed inset-x-0 top-0 z-50`.
- Height: `h-14` (56 px — well above the 48 px tap-target floor).
- Focus rings via `focus-visible:ring-2 focus-visible:ring-brand-500`.

### `HeroSection`

**File:** `frontend/src/components/ui/HeroSection.tsx`

```typescript
export interface HeroSectionProps {
  onStartMeeting?: () => void;
  onJoinMeeting?: () => void;
}
```

**Rendering contract:**
- `<section aria-labelledby="hero-heading">` container.
- Decorative gradient div: `aria-hidden="true"`, uses `bg-hero-gradient` token.
- `<h1 id="hero-heading">CONNECTO AI</h1>` — the single h1 on the page.
  - Classes: `text-4xl sm:text-5xl lg:text-7xl font-black tracking-[0.15em]`
  - Minimum sizes map to: mobile `2.25rem` (text-4xl), desktop `4.5rem` (text-7xl) — satisfying the ≥ 2rem / ≥ 3rem requirement.
- `<p>Break Language Barriers</p>` subtitle directly below h1.
- CTA container: `flex flex-col items-center gap-3 sm:flex-row sm:gap-4`.
  - "Start Meeting": `<Button variant="primary" size="lg">`.
  - "Join Meeting": `<Button variant="secondary" size="lg">`.
  - Both buttons have minimum tap target via `h-12` (48 px) from the `lg` size class.
- Entrance animations applied via `animate-fade-up opacity-0` with staggered `animationDelay` inline style.

### `FeatureCard`

**File:** `frontend/src/components/ui/FeatureCard.tsx`

```typescript
export interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
  animationDelay?: string;   // e.g. "200ms" for staggered entrance
}
```

**Rendering contract:**
- Root element: `<article>` with `.glass-card` utility, `rounded-2xl p-6`.
- Icon container: `<div>` with `aria-hidden` is on the SVG icon itself (each icon component includes `aria-hidden="true"`).
- `<h3>` for title, `<p>` for description.
- Hover elevation: `hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-500/10` with `transition-all duration-300 ease-out`.
- Stagger: `animate-fade-up opacity-0` + `style={{ animationDelay }}`.

### `page.tsx` (HomePage)

**File:** `frontend/src/app/page.tsx`

```typescript
export default function HomePage(): JSX.Element
```

Static feature data array defined at module scope. No `async` keyword needed since there are no data fetches — the function is synchronous but exported as the default page export. The `async` keyword from the requirement is compatible with synchronous Server Components and is fine to include.

---

## Data Models

### Feature Card Data

```typescript
// Defined statically in page.tsx — no API fetch required
interface FeatureData {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const features: readonly FeatureData[] = [
  {
    icon: <IconTranslation />,
    title: "Real-Time Translation",
    description: "Live speech-to-speech translation so every participant speaks and hears in their native language — zero lag.",
  },
  {
    icon: <IconPerspective />,
    title: "Perspective Switching",
    description: "Toggle between any speaker's viewpoint in real time to fully understand context from every angle.",
  },
  {
    icon: <IconAssistant />,
    title: "AI Meeting Assistant",
    description: "Context-aware AI available throughout your meeting — answers questions, surfaces insights, and keeps you on track.",
  },
  {
    icon: <IconSummary />,
    title: "Smart Summaries",
    description: "Automatic post-meeting summaries complete with decisions, action items, and next steps — delivered instantly.",
  },
] as const;
```

The stagger delay is computed inline during render: `animationDelay={`${index * 100}ms`}`, producing `"0ms"`, `"100ms"`, `"200ms"`, `"300ms"` for the four cards.

### Tailwind Colour Token Schema

```typescript
// tailwind.config.ts — theme.extend.colors
{
  surface: {
    base:    "#0d0d14",                   // opaque page background
    card:    "rgba(255,255,255,0.05)",    // alpha ≤ 0.7 ✓ (0.05)
    overlay: "rgba(255,255,255,0.08)",   // alpha ≤ 0.7 ✓ (0.08)
  },
  glow: {
    DEFAULT: "#3b82f6",   // brand blue
    purple:  "#8b5cf6",   // accent purple
    cyan:    "#06b6d4",   // accent cyan
  },
}
```

### NavLink

```typescript
interface NavLink {
  label: string;   // display text
  href: string;    // absolute or relative URL
}
```

---

## Tailwind Configuration Extensions

### `darkMode`

```typescript
darkMode: "class"
```

Activated by the `dark` class on `<html>` set in `layout.tsx`.

### Keyframe Animations

```typescript
keyframes: {
  "fade-up": {
    "0%":   { opacity: "0", transform: "translateY(16px)" },
    "100%": { opacity: "1", transform: "translateY(0)" },
  },
  "fade-in": {
    "0%":   { opacity: "0" },
    "100%": { opacity: "1" },
  },
},
animation: {
  "fade-up": "fade-up 0.6s ease-out forwards",   // HeroSection entrance
  "fade-in": "fade-in 0.4s ease-out forwards",   // badge, scroll indicator
},
```

- `forwards` fill-mode ensures the final state (opacity 1) is retained after animation completes; this prevents the `opacity-0` base class from reasserting.

### Background Image Token

```typescript
backgroundImage: {
  "hero-gradient": "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(59,130,246,0.25) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 80% 60%, rgba(139,92,246,0.15) 0%, transparent 60%)",
},
```

Used as `bg-hero-gradient` in HeroSection's decorative overlay div.

### Global CSS Utilities

Defined in `globals.css` under `@layer utilities`:

```css
.glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.glass-card {
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
```

These utilities are referenced by class name (`className="glass"`) so they satisfy the Tailwind-only constraint while keeping `backdrop-filter` out of inline styles (which Tailwind v3 does not support directly without a plugin).

---

## Animation Strategy

### Entrance Animations

All entrance animations use the `animate-fade-up` or `animate-fade-in` Tailwind custom animations paired with `opacity-0` as a default state. The `forwards` fill-mode in the keyframe definition means the element becomes fully visible after the animation ends without needing JavaScript to toggle classes.

```
HeroSection badge         animate-fade-in   delay: 100ms
HeroSection h1            animate-fade-up   delay: 200ms   duration: 600ms
HeroSection subtitle p    animate-fade-up   delay: 350ms
HeroSection CTA group     animate-fade-up   delay: 500ms
HeroSection scroll hint   animate-fade-in   delay: 900ms

FeatureCard index 0       animate-fade-up   delay:   0ms   duration: 400ms
FeatureCard index 1       animate-fade-up   delay: 100ms
FeatureCard index 2       animate-fade-up   delay: 200ms
FeatureCard index 3       animate-fade-up   delay: 300ms
```

The stagger delays are set via `style={{ animationDelay }}` inline — the only inline style in the project, justified because Tailwind v3 does not support arbitrary animation-delay values without JIT arbitrary syntax (`[delay-300ms]`), and the delay value is computed dynamically from an array index.

### Hover Transitions

```css
/* FeatureCard */
transition-all duration-300 ease-out
hover:-translate-y-1
hover:border-white/15
hover:shadow-lg hover:shadow-brand-500/10
```

### `prefers-reduced-motion`

Defined globally in `globals.css`:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 150ms !important;
    animation-delay:    0ms !important;
    transition-duration: 150ms !important;
  }
}
```

This overrides all animation durations project-wide, collapsing entrance animations to a simple 150ms opacity fade without any structural changes to component code.

---

## Accessibility Implementation

### Document Structure

- Exactly one `<h1>` per page: rendered by `HeroSection` as `<h1 id="hero-heading">CONNECTO AI</h1>`.
- Features section uses a visually-subdued `<h2 id="features-heading">` for the section label (via `aria-labelledby`).
- `FeatureCard` titles use `<h3>` — correct document outline order (h1 → h2 → h3).
- No heading levels are skipped.

### Landmarks

| Landmark | Element | Label |
|---|---|---|
| Navigation | `<nav>` inside NavBar's `<header>` | `aria-label="Main navigation"` |
| Main content | `<main>` in page.tsx | Implicit role |
| Features section | `<section aria-labelledby="features-heading">` | "Platform Capabilities" |
| Page footer | `<footer>` | Implicit role |

### Icons

All SVG icons in `frontend/src/components/icons/index.tsx` include `aria-hidden="true"` directly on the `<svg>` element. Screen readers skip these graphics entirely.

### CTA Button Names

The Button component's visible text content ("Start Meeting", "Join Meeting") serves as the accessible name — no additional `aria-label` needed since text is not obscured.

### Focus Management

- No positive `tabIndex` values are used anywhere.
- Focus order follows DOM order: NavBar links → (scroll past) → "Start Meeting" → "Join Meeting".
- Focus rings: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2` on all interactive elements.
- The `focus-visible` pseudo-class ensures rings appear only for keyboard navigation, not mouse clicks.

### Contrast

- White text (`text-white`, `text-gray-100`) on `surface.base` (`#0d0d14`) achieves approximately 17:1 contrast ratio — well above the 4.5:1 WCAG AA requirement.
- The `bg-hero-gradient` overlay has maximum opacity of 0.25 (for the blue gradient), which does not materially reduce contrast against the dark background.

### No-FOUC Strategy

`layout.tsx` sets `className={`${inter.variable} dark`}` on `<html>` and applies `bg-[#0d0d14]` inline on `<body>`. Additionally `globals.css` sets `background-color: var(--color-background-dark)` on `html` via `@layer base`, providing a CSS-level default before JavaScript executes. Since Next.js 15 inlines critical CSS for Server Components, the dark background is part of the initial HTML payload, preventing any flash.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: NavBar renders every provided link

*For any* non-empty array of `NavLink` objects passed to `NavBar`, the rendered component SHALL contain exactly one anchor element for each link, with the anchor's `textContent` matching the link's `label` and its `href` attribute matching the link's `href`.

**Validates: Requirements 2.4**

---

### Property 2: HeroSection CTA callbacks are dispatched on activation

*For any* non-null callback function provided as `onStartMeeting` (respectively `onJoinMeeting`), clicking the "Start Meeting" (respectively "Join Meeting") button SHALL invoke that callback exactly once, regardless of what other props are set.

**Validates: Requirements 3.7, 3.8**

---

### Property 3: FeatureCard renders all provided props into correct semantic elements

*For any* non-empty `title` string and any `description` string, the rendered `FeatureCard` SHALL place the `title` inside an `<h3>` element and the `description` inside a `<p>` element, and both SHALL appear in the component's DOM subtree.

**Validates: Requirements 4.1, 4.2**

---

### Property 4: Feature card stagger delay follows the index × 100ms formula

*For any* index `i` in the range `[0, 3]`, the `FeatureCard` rendered at position `i` in the landing page's feature grid SHALL receive an `animationDelay` prop equal to `"${i * 100}ms"` (i.e., `"0ms"`, `"100ms"`, `"200ms"`, `"300ms"` respectively).

**Validates: Requirements 7.2**

---

### Property 5: Feature card icons are hidden from assistive technologies

*For any* icon element rendered inside `FeatureCard`, the root SVG element of that icon SHALL carry `aria-hidden="true"`, ensuring screen readers do not announce decorative graphics regardless of which of the four icon components is used.

**Validates: Requirements 9.2**

---

### Property 6: Core static UI renders without NEXT_PUBLIC_API_URL

*For any* environment in which `NEXT_PUBLIC_API_URL` is undefined or empty, the landing page SHALL still render the full static UI — including the `<h1>` heading, both CTA buttons, and all four feature card titles — without throwing or returning an empty/error page.

**Validates: Requirements 10.5**

---

## Error Handling

### Missing Environment Variables

`layout.tsx` currently calls `validateEnv()`, which throws if `NEXT_PUBLIC_API_URL` or `NEXT_PUBLIC_APP_NAME` are absent. Requirement 10.5 mandates that the landing page renders without `NEXT_PUBLIC_API_URL`. The resolution is:

1. `NEXT_PUBLIC_API_URL` is removed from the `required` list in `validateEnv()` for the `page.tsx` render path, **or**
2. `page.tsx` itself does not call `validateEnv()` — it relies only on static data.

Since `validateEnv()` is called in `layout.tsx` (shared across all routes), the cleanest fix is to make `NEXT_PUBLIC_API_URL` optional in the env schema, with missing-URL errors surfaced only in components that actually call the API (e.g., the health-check or invite flow pages).

### Component Error Boundaries

No error boundaries are required for this page because all data is static. There are no fetch calls, no async data dependencies, and no runtime failure modes for the landing page itself.

### Hydration Mismatches

All three components are `"use client"` and contain no SSR-only logic. The only potential hydration mismatch source is the `new Date().getFullYear()` in the footer. This is a known Next.js pattern that is safe — the year rendered on server and client will match unless deployed across a new-year boundary, which is acceptable.

---

## Testing Strategy

### Tooling

- **Test runner**: Vitest (already configured with jsdom environment)
- **Component testing**: `@testing-library/react` (already installed)
- **Property-based testing**: [`fast-check`](https://github.com/dubzzz/fast-check) — add as a dev dependency (`npm install --save-dev fast-check@^3`)
- **Assertions**: `@testing-library/jest-dom` (already installed)

### Unit Tests

Unit tests cover concrete rendering, accessibility attributes, and static content checks.

**`NavBar.test.tsx`**
- Renders "CONNECTO AI" wordmark
- `<nav>` has `aria-label="Main navigation"`
- Renders no link list when `links` prop is absent
- Applies `fixed` positioning class
- Focus ring classes are present on link anchors

**`HeroSection.test.tsx`**
- Renders `<h1>` with text "CONNECTO AI"
- Renders `<p>` with "Break Language Barriers"
- Gradient overlay has `aria-hidden="true"`
- Both CTA buttons are present with correct labels
- CTA container has `flex-col` and `sm:flex-row` classes
- `animate-fade-up` class is on the `<h1>`
- Renders without error when no callback props are passed

**`FeatureCard.test.tsx`**
- Renders title in `<h3>` and description in `<p>`
- Applies `glass-card` surface class
- Contains `transition-all duration-300 ease-out` for hover transition
- Accepts optional `className` and merges it
- Sets `style.animationDelay` when `animationDelay` prop is provided

**`page.test.tsx`**
- Exactly one `<h1>` on the rendered page
- All four feature card titles are present
- Feature grid has `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` classes
- `<footer>` copyright text is present
- No `tabIndex` attributes with positive values

**`NavBar.test.tsx` (accessibility)**
- No `tabIndex > 0` on any element

### Property-Based Tests

Each property test uses `fast-check` and runs a minimum of 100 iterations. Tests are tagged with comments in the format:
`// Feature: landing-page-ui, Property N: <property text>`

**Property 1 — NavBar link rendering completeness** (`NavBar.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 1: NavBar renders every provided link
fc.property(fc.array(fc.record({ label: fc.string(), href: fc.string() }), { minLength: 1 }), ...)
```
Assert: rendered anchor count equals array length; each anchor's text and href match.

**Property 2 — HeroSection CTA callback dispatch** (`HeroSection.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 2: HeroSection CTA callbacks are dispatched on activation
fc.property(fc.constant(vi.fn()), ...) — test onStartMeeting
fc.property(fc.constant(vi.fn()), ...) — test onJoinMeeting
```
Assert: mock called exactly once after `userEvent.click`.

**Property 3 — FeatureCard prop rendering contract** (`FeatureCard.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 3: FeatureCard renders all provided props into correct semantic elements
fc.property(fc.string({ minLength: 1 }), fc.string(), (title, description) => ...)
```
Assert: `getByRole('heading', { level: 3 })` text equals title; `<p>` text contains description.

**Property 4 — Stagger delay formula** (`page.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 4: Feature card stagger delay follows index × 100ms formula
fc.property(fc.integer({ min: 0, max: 3 }), (i) => ...)
```
Assert: the i-th FeatureCard wrapper element has `style.animationDelay === `${i * 100}ms``.

**Property 5 — Icon aria-hidden** (`icons.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 5: Feature card icons are hidden from assistive technologies
fc.property(fc.constantFrom(IconTranslation, IconPerspective, IconAssistant, IconSummary), (IconComponent) => ...)
```
Assert: rendered `<svg>` element has `aria-hidden="true"`.

**Property 6 — Static UI resilience without env var** (`page.pbt.test.tsx`)
```
// Feature: landing-page-ui, Property 6: Core static UI renders without NEXT_PUBLIC_API_URL
```
Render page after `delete process.env.NEXT_PUBLIC_API_URL`. Assert h1, both CTA buttons, and all four feature card titles are present in the DOM.

### Test File Locations

```
frontend/src/components/ui/__tests__/
  NavBar.test.tsx
  NavBar.pbt.test.tsx
  HeroSection.test.tsx
  HeroSection.pbt.test.tsx
  FeatureCard.test.tsx
  FeatureCard.pbt.test.tsx

frontend/src/components/icons/__tests__/
  icons.pbt.test.tsx

frontend/src/app/__tests__/
  page.test.tsx
  page.pbt.test.tsx
```

### Coverage Targets

| Area | Unit tests | Property tests |
|---|---|---|
| NavBar | rendering, a11y | link rendering completeness |
| HeroSection | content, structure | callback dispatch |
| FeatureCard | semantic elements, hover classes | prop contract |
| page.tsx | heading count, grid classes | stagger formula, env resilience |
| Icons | — | aria-hidden on all icons |

### What Is Not Tested Automatically

- FOUC (requires browser paint-timeline inspection)
- Hover animation visual effect (requires visual regression tooling, e.g. Playwright + screenshot diffing)
- WCAG contrast ratios (requires automated axe-core or manual audit)
- `prefers-reduced-motion` CSS override (requires browser media feature mocking; verify manually or with Playwright)
- Lighthouse mobile usability score (requires a real browser run)
