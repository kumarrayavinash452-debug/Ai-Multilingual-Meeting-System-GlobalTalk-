# Requirements Document

## Introduction

The Landing Page UI feature replaces the current health-status placeholder at `frontend/src/app/page.tsx` with a polished, production-ready home page for Connecto AI. The page presents the product brand, two primary call-to-action flows (Start Meeting and Join Meeting), and four feature-highlight cards. It is built with a dark, glassmorphism-influenced Microsoft Fluent UI aesthetic using Tailwind CSS, and is fully responsive across mobile, tablet, and desktop viewports. New reusable components — `NavBar`, `HeroSection`, and `FeatureCard` — are introduced alongside updates to the global layout and Tailwind configuration to support dark mode.

---

## Glossary

- **Landing_Page**: The root route (`/`) of the frontend application; the first page a visitor sees.
- **NavBar**: The top navigation component displaying the product logo and (optionally) navigation links.
- **HeroSection**: The above-the-fold section containing the product title, subtitle, and CTA buttons.
- **FeatureCard**: A reusable card component that presents one product feature with an icon, title, and description.
- **CTA_Button**: A call-to-action button — either "Start Meeting" (primary variant) or "Join Meeting" (secondary variant).
- **Dark_Theme**: A visual mode using deep dark (non-pure-black) background colours with light-coloured foreground text and acrylic/glassmorphism surface treatments.
- **Glassmorphism**: A UI aesthetic combining translucent surfaces, backdrop blur, and subtle borders to suggest depth.
- **Fluent_UI_Aesthetic**: Microsoft Fluent Design System principles: acrylic materials, smooth motion, clean sans-serif typography, and consistent depth cues.
- **Viewport**: One of three target breakpoints — mobile (< 768 px), tablet (768 px – 1023 px), desktop (≥ 1024 px).
- **App_Router**: The Next.js 15 file-system router under `frontend/src/app/`.
- **Tailwind**: Tailwind CSS v3, the utility-first CSS framework already installed in the project.
- **Component_Library**: Shared React components under `frontend/src/components/ui/`.

---

## Requirements

### Requirement 1: Dark Theme Foundation

**User Story:** As a visitor, I want the page to appear in a deep dark theme, so that the product feels modern, premium, and easy on the eyes in low-light environments.

#### Acceptance Criteria

1. THE `layout.tsx` SHALL set the `<html>` element's `class` attribute to include `"dark"` to activate Tailwind's dark-mode class strategy.
2. THE `layout.tsx` `<body>` SHALL apply a deep dark background colour (minimum contrast ratio 4.5:1 against default foreground text) using a Tailwind dark-mode utility class, replacing the current `bg-white text-gray-900` classes.
3. THE `globals.css` SHALL define a `--color-background-dark` CSS custom property with a value between `#0a0a0f` and `#111827` (deep dark, not pure black).
4. THE `tailwind.config.ts` SHALL set `darkMode: "class"` so that dark-mode utilities are activated by the `dark` class on the `<html>` element.
5. WHEN the browser is actively rendering the Landing_Page, THE Landing_Page SHALL display no flash of white/light background at any point during the rendering lifecycle — including any brief flash between initial HTML delivery and stylesheet application (no FOUC).

---

### Requirement 2: NavBar Component

**User Story:** As a visitor, I want a top navigation bar, so that I can identify the product and access top-level navigation.

#### Acceptance Criteria

1. THE `NavBar` SHALL render the product wordmark "CONNECTO AI" in the top-left region of every viewport width.
2. THE `NavBar` SHALL use a glassmorphism surface style: semi-transparent dark background (`bg-opacity` ≤ 60%), `backdrop-filter: blur(12px)`, and a 1 px bottom border with low-opacity white.
3. THE `NavBar` SHALL be sticky (fixed to the top of the viewport) so that it remains visible as the user scrolls.
4. THE `NavBar` SHALL accept an optional `links` prop of type `Array<{ label: string; href: string }>` and, WHERE links are provided, THE `NavBar` SHALL render them as accessible anchor elements.
5. WHEN a keyboard user focuses a `NavBar` link, THE `NavBar` SHALL display a visible focus ring that meets WCAG 2.1 AA contrast requirements.
6. THE `NavBar` component file SHALL be located at `frontend/src/components/ui/NavBar.tsx` and exported from `frontend/src/components/ui/index.ts`.

---

### Requirement 3: HeroSection Component

**User Story:** As a visitor, I want to see the product title, subtitle, and primary actions immediately on arrival, so that I understand the product value proposition and can take action without scrolling.

#### Acceptance Criteria

1. THE `HeroSection` SHALL render the heading text "CONNECTO AI" as an `<h1>` element with a minimum font size of `3rem` on desktop viewports (≥ 1024 px) and `2rem` on mobile viewports (< 768 px).
2. THE `HeroSection` SHALL render the subtitle text "Break Language Barriers" as a `<p>` element positioned directly below the `<h1>`.
3. THE `HeroSection` SHALL render two CTA_Buttons in a horizontally aligned row on tablet and desktop viewports, and in a vertically stacked column on mobile viewports.
4. THE `HeroSection` "Start Meeting" CTA_Button SHALL use the existing `Button` component with `variant="primary"` and `size="lg"`.
5. THE `HeroSection` "Join Meeting" CTA_Button SHALL use the existing `Button` component with `variant="secondary"` and `size="lg"`.
6. THE `HeroSection` SHALL apply a decorative radial gradient overlay behind the heading to add visual depth, without obscuring the text (text contrast ratio ≥ 4.5:1 against the gradient background).
7. WHEN a user activates the "Start Meeting" CTA_Button, THE `HeroSection` SHALL invoke the `onStartMeeting` callback prop if provided.
8. WHEN a user activates the "Join Meeting" CTA_Button, THE `HeroSection` SHALL invoke the `onJoinMeeting` callback prop if provided.
9. THE `HeroSection` component file SHALL be located at `frontend/src/components/ui/HeroSection.tsx` and exported from `frontend/src/components/ui/index.ts`.

---

### Requirement 4: FeatureCard Component

**User Story:** As a visitor, I want to see feature highlights presented as individual cards, so that I can quickly understand what Connecto AI offers.

#### Acceptance Criteria

1. THE `FeatureCard` SHALL accept the following props: `icon` (React node), `title` (string), `description` (string), and an optional `className` (string).
2. THE `FeatureCard` SHALL render the `title` inside a semantic heading element (`<h3>`) and the `description` inside a `<p>` element.
3. THE `FeatureCard` SHALL apply a glassmorphism surface style: semi-transparent dark background, `backdrop-filter: blur(8px)`, rounded corners (`border-radius` ≥ `0.75rem`), and a 1 px border with low-opacity white.
4. WHEN a pointer device hovers over a `FeatureCard`, THE `FeatureCard` SHALL apply a smooth CSS transition (duration ≤ 300 ms) that elevates the card visually (e.g., `translateY(-4px)` or increased box-shadow) to communicate interactivity.
5. THE `FeatureCard` component file SHALL be located at `frontend/src/components/ui/FeatureCard.tsx` and exported from `frontend/src/components/ui/index.ts`.

---

### Requirement 5: Feature Cards Grid on the Landing Page

**User Story:** As a visitor, I want to see all four product features displayed together, so that I can evaluate the full set of capabilities at a glance.

#### Acceptance Criteria

1. THE Landing_Page SHALL render exactly four `FeatureCard` instances with the following titles and a short description for each:
   - "Real-Time Translation" — live speech-to-speech translation during meetings.
   - "Perspective Switching" — toggle between speaker viewpoints in real time.
   - "AI Meeting Assistant" — context-aware assistant available throughout the meeting.
   - "Smart Summaries" — automatic post-meeting summaries with action items.
2. WHILE the Viewport is desktop (≥ 1024 px), THE Landing_Page SHALL display the four `FeatureCard` components in a 4-column grid row.
3. WHILE the Viewport is tablet (768 px – 1023 px), THE Landing_Page SHALL display the four `FeatureCard` components in a 2-column grid.
4. WHILE the Viewport is mobile (< 768 px), THE Landing_Page SHALL display the four `FeatureCard` components in a 1-column stack.
5. THE Landing_Page SHALL assign each `FeatureCard` a distinct icon represented as an inline SVG or a Tailwind-styled icon element.

---

### Requirement 6: Responsive Layout

**User Story:** As a visitor on any device, I want the landing page to adapt its layout, so that the content is readable and usable regardless of screen size.

#### Acceptance Criteria

1. THE Landing_Page SHALL use Tailwind responsive prefixes (`sm:`, `md:`, `lg:`) exclusively for all layout breakpoint changes — no inline styles or media queries in component files.
2. WHILE the Viewport is mobile (< 768 px), THE Landing_Page SHALL stack all major layout sections (NavBar, HeroSection, feature grid) vertically with a minimum horizontal padding of `1rem`.
3. WHILE the Viewport is desktop (≥ 1024 px), THE Landing_Page SHALL constrain the content to a maximum width of `1280 px` and centre it horizontally.
4. THE Landing_Page SHALL pass Lighthouse mobile usability checks: no horizontal scroll, tap targets ≥ 48 × 48 px.

---

### Requirement 7: Smooth Animations and Transitions

**User Story:** As a visitor, I want subtle animations on the landing page, so that the experience feels polished and responsive to my interactions.

#### Acceptance Criteria

1. WHEN the Landing_Page first renders in the browser, THE HeroSection SHALL apply a fade-in-and-slide-up entrance animation (opacity `0 → 1`, `translateY` `16px → 0`) with a duration of 600 ms or less using Tailwind's `animate-` utilities or CSS `@keyframes` defined in `globals.css`.
2. WHEN the Landing_Page first renders in the browser, THE feature grid SHALL apply a staggered fade-in animation, with each successive `FeatureCard` delayed by 100 ms relative to the previous one, and a total per-card duration ≤ 400 ms.
3. THE `FeatureCard` hover transition defined in Requirement 4.4 SHALL use `transition-all` or individual transition properties; the easing function SHALL be `ease-out` or `cubic-bezier` equivalent.
4. IF the user has enabled the "prefers-reduced-motion" OS accessibility setting, THEN THE Landing_Page SHALL disable or minimise all animations to a simple opacity transition (duration ≤ 150 ms).

---

### Requirement 8: Tailwind Dark-Mode Colour Tokens

**User Story:** As a developer, I want a consistent set of dark-mode colour tokens in the Tailwind config, so that all components share the same design language without hardcoding colour values.

#### Acceptance Criteria

1. THE `tailwind.config.ts` SHALL extend the `theme.colors` object with a `surface` colour scale containing at minimum: `surface.base` (page background), `surface.card` (card background), and `surface.overlay` (navbar/modal background), each with an alpha value ≤ 0.7 for the card and overlay levels.
2. THE `tailwind.config.ts` SHALL extend `theme.colors` with a `glow` colour used for accent highlights and gradient overlays in the HeroSection.
3. THE `NavBar`, `HeroSection`, and `FeatureCard` components SHALL reference only Tailwind utility classes derived from the tokens defined in `tailwind.config.ts` — no hardcoded hex or rgb values in JSX `className` strings.

---

### Requirement 9: Accessibility

**User Story:** As a visitor using assistive technologies, I want the landing page to be accessible, so that I can navigate and understand all content regardless of ability.

#### Acceptance Criteria

1. THE Landing_Page `<h1>` (HeroSection title) SHALL be the only `<h1>` on the page; all other headings SHALL use `<h2>` or lower in document order.
2. THE `FeatureCard` icon element SHALL include an `aria-hidden="true"` attribute so that screen readers skip the decorative graphic.
3. THE two CTA_Buttons SHALL each have distinct, descriptive accessible names ("Start Meeting" and "Join Meeting") that are conveyed to screen readers.
4. THE `NavBar` landmark SHALL be wrapped in a `<nav>` element with `aria-label="Main navigation"`.
5. WHEN a keyboard user navigates the Landing_Page using Tab, THE Landing_Page SHALL present focus indicators on all interactive elements in a logical top-to-bottom, left-to-right order.

---

### Requirement 10: Replacement of the Health-Status Placeholder

**User Story:** As a developer, I want the current health-status page to be replaced cleanly, so that the production home page is the one users see at the root route.

#### Acceptance Criteria

1. THE `frontend/src/app/page.tsx` SHALL be replaced with the new Landing_Page implementation; the health-status UI (API status panel, StatusBadge component) SHALL be removed from this file.
2. THE new `page.tsx` SHALL remain a Next.js Server Component (no `"use client"` directive at the file level) unless client interactivity explicitly requires a Client Component boundary lower in the tree.
3. THE `NavBar`, `HeroSection`, and `FeatureCard` components that require browser APIs or event handlers SHALL be marked with `"use client"` at the top of their respective component files.
4. THE new `page.tsx` SHALL export a default async function named `HomePage`.
5. IF the `NEXT_PUBLIC_API_URL` environment variable is unavailable at build time, THEN THE Landing_Page SHALL still render the full static UI; the health-check call SHALL be deferred to a separate client component or removed from the landing page entirely.
