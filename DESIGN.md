## Overview

**Design Read:** SaaS marketing landing page for creators and developers, in a dark monochrome + emerald accent visual language, **Dial: ENERGY 2 / RHYTHM 2 / MOTION 2**.

Branch presents itself as a focused digital identity platform through a **Dark SaaS Aesthetic** built on a high-contrast zinc monochrome base paired with **emerald (`#10b981` / `emerald-400`)** as the single deliberate brand accent.

The homepage opens with a left-aligned hero and username claim form paired with an interactive smartphone preview against a solid dark canvas (`#09090b`), without decorative blur blobs or background grids. Primary calls-to-action use high-contrast solid white buttons (`bg-white` with `text-zinc-950`), while emerald marks active states, verification checks, analytics series, and keyboard focus rings.

Below the hero, sections vary in composition (asymmetric hero split, full-width interactive analytics showcase, asymmetric canvas/operations split, interactive style sandbox, solid-surface comparison table, accessible FAQ accordion, and final CTA) separated by subtle horizontal borders.

**Key Characteristics:**
- **True Dark Canvas**: Dominant `#09090b` (`zinc-950`) page surface with `#18181b` (`zinc-900`) elevated panels.
- **Monochrome Base + One Deliberate Accent**: Zinc/white monochrome structure with **Emerald (`emerald-400` / `emerald-500`)** reserved for focus indicators, verification marks, active states, and data visualization highlights.
- **High-Contrast CTAs**: Solid white primary buttons (`bg-white text-zinc-950`) and bordered dark secondary buttons (`bg-zinc-950 border-zinc-500 text-zinc-100`).
- **Restrained Glassmorphism (Dose Cap)**: Backdrop blur (`backdrop-blur-xl`) is restricted to the sticky navigation bar and mobile drawer overlay; content cards and data tables use solid surfaces (`bg-zinc-900` / `bg-zinc-950`).
- **Accessible Borders & Contrast**: Interactive control borders use `border-zinc-500` (`>= 3:1` non-text contrast against `#09090b`), placeholders use `zinc-400` (`>= 4.5:1`), and animated previews include dark scrims plus pause controls.
- **Consistent Geometry**: `rounded-xl` for inputs/buttons, `rounded-2xl` for outer cards/sections, and `rounded-[2.5rem]` / `rounded-[1.75rem]` for the hero smartphone frame.

---

## Colors

### Surface & Background
- **Canvas Dark (`#09090b` / `bg-zinc-950`)**: Baseline page background and inset boxes.
- **Surface Card (`#18181b` / `bg-zinc-900`)**: Feature containers, studio panels, comparison table, and final CTA card.
- **Surface Hover (`#27272a` / `bg-zinc-800`)**: Interactive hover states on dark controls.

### Text & Ink
- **Text Primary (`text-white` / `text-zinc-100`)**: Headlines, primary labels, active data figures (`tabular-nums`).
- **Text Secondary (`text-zinc-300`)**: Body paragraphs, subtitles, support copy, and navigation links.
- **Text Muted (`text-zinc-400`)**: Placeholders, secondary metadata, and footer legal notes (minimum `>= 4.5:1` on dark surfaces).
- **Text Inverse (`text-zinc-950`)**: Used on solid white (`bg-white`) and emerald (`bg-emerald-500`) primary controls.

### Brand Accent & Semantic Borders
- **Primary Accent (`emerald-400` `#34d399` / `emerald-500` `#10b981`)**: Focus rings (`focus-visible:ring-emerald-400`), verification icons, chart stroke/area (`#10b981`), highlighted comparison column, and active preset states.
- **Interactive Control Border (`border-zinc-500`)**: Required minimum contrast (`>= 3:1`) for inputs, toggles, and outlined buttons.
- **Structural Divider (`border-white/[0.12]`)**: Section horizontal separators and outer card boundaries.

---

## Typography

### Font Families
- **Inter (`--font-sans`)**: Primary UI and body typeface.
- **Outfit (`--font-heading`)**: Display and section headings.
- **JetBrains Mono (`--font-mono`)**: Domain prefixes, telemetry badges, and technical tags.
- **Space Grotesk (`--font-space`) & Playfair Display (`--font-elegant`)**: Loaded in root layout for the Interactive Studio preview switcher.

### Hierarchy & Scale
- **Hero Display (`<h1>`)**: `text-4xl sm:text-5xl lg:text-6xl`, `font-extrabold`, `tracking-tight`, `leading-none`, `mb-8` (`32px`).
- **Section Headlines (`<h2>`)**: `text-3xl sm:text-4xl lg:text-5xl`, `font-bold`, `tracking-tight`, `leading-none`, `mb-8` (`32px`).
- **Card Titles (`<h3>`)**: `text-lg sm:text-2xl`, `font-bold`.
- **Body & Primary Actions**: `text-base` (`16px` minimum) for paragraphs, FAQ questions, and primary button labels.
- **Support Copy**: `text-sm` (`14px` minimum) for descriptions, notes, and footer text.

---

## Layout & Structure

### Content Width & Rhythm
- **Canonical Container**: `max-w-7xl` (`1280px`) shared across navbar, sections, and footer (`max-w-6xl` / `max-w-5xl` / `max-w-3xl` only for focused table/CTA/FAQ reading columns).
- **Sticky Navbar Clearance**: `scroll-padding-top: 5rem` on `html`, `scroll-mt-20` on anchored sections, and `lg:pt-24` (`96px`) top padding on the hero section.
- **Responsive Section Padding**: `py-12 md:py-20 lg:py-28` so mobile viewports stay compact without tall empty gaps.

### Section Flow
1. **Hero (`#demo`)**: Left-aligned copy, `branch.bio/` claim form, 4-item highlight strip; right-aligned interactive smartphone preview with theme presets, contrast scrim, and pause control.
2. **Features (`#features`)**: Full-width interactive first-party analytics showcase (clearly labeled `Sample Data`), followed by an asymmetric 7/5 split for 6 Canvas 2D/CSS background effects (with Pause/Resume toggle) and Media/Domain/Scheduling cards.
3. **Style Preview (`#studio`)**: Fieldset/legend controls (shape, font, button colors, highlight effect) paired with an interactive live card preview.
4. **Comparison (`#compare`)**: Solid-surface feature table highlighting Branch with emerald column framing.
5. **FAQ (`#faq`)**: Accessible `<details>`/`<summary>` accordions with 44px+ click targets.
6. **Final CTA & Footer**: Clean conversion banner and 4-zone footer including Privacy Policy (`/privacy`) and Terms of Service (`/terms`).

---

## Motion & Accessibility

- **Reduced Motion**: All 6 background components (`AuroraBackground`, `MatrixBackground`, `ParticlesBackground`, `SnowfallBackground`, `StarsBackground`, `ConfettiBackground`), `PageTransition`, and CSS utility animations respect `prefers-reduced-motion: reduce`, and animated previews provide explicit Pause/Resume buttons.
- **Keyboard & Focus**: Includes a `"Skip to main content"` link, logical heading outline (`h1` -> `h2` -> `h3`), native `<button>`/`<a>`/`<fieldset>` semantics, Escape-closable mobile drawer with focus restoration, and visible `focus-visible:ring-2 focus-visible:ring-emerald-400` rings on every control.
- **Touch Targets**: Interactive controls maintain `>= 44x44px` (`h-11`/`w-11`/`min-h-11`) hit areas on mobile.

---

## Do's and Don'ts

### Do
- **Do** use `bg-white text-zinc-950` for primary CTAs and `emerald-400` / `emerald-500` as the single accent for focus rings, active highlights, and verification states.
- **Do** enforce `>= 4.5:1` text contrast and `>= 3:1` control border contrast (`border-zinc-500`) on dark surfaces.
- **Do** keep animated Canvas/CSS backgrounds controllable via `prefers-reduced-motion` and explicit Pause toggles.
- **Do** label demo analytics metrics as `Sample Data` and state only verifiable product capabilities.

### Don't
- **Don't** introduce off-palette accent hues (such as indigo, purple, or neon gradients) into landing UI chrome.
- **Don't** place `backdrop-blur` on content cards or data tables; reserve blur for the sticky navigation overlay.
- **Don't** ship decorative pulsing status dots, literal Unicode emojis as UI icons, or `cursor-pointer` elements without real behavior.
