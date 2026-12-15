# ADR 0003: Tailwind CSS v4 with CSS-Variable Design Tokens

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

`v3-archived/` used a hand-authored global stylesheet (`style.css`), per-component Sass modules,
and inline styles with hard-coded light-only colours. Rebuilding the site mobile-first with both
light and dark themes requires a consistent token system that works across server components,
shadcn/ui primitives, MDX prose, Shiki code blocks, and interactive ML showcases.

## Decision

Adopt **Tailwind CSS v4** with CSS-first configuration in
[`v4/src/styles/globals.css`](../../v4/src/styles/globals.css):

- Load Tailwind via Next.js 16.5's `@tailwindcss/turbopack` rule in `v4/next.config.ts` and
  `@import "tailwindcss";` in `globals.css`.
- Enable prose styling via `@plugin "@tailwindcss/typography"`.
- Declare class-based dark mode via `@custom-variant dark (&:where(.dark, .dark *));` paired with
  `next-themes`.
- Define all colour tokens as semantic CSS custom properties on `:root` (light) and `.dark` (dark),
  mapped to Tailwind utilities with `@theme inline`.
- Pair with **shadcn/ui** (Radix UI primitives + `class-variance-authority` + `tailwind-merge` +
  `clsx`) generated into `v4/src/components/ui/`.

## Consequences

### Positive

- No `tailwind.config.js` needed; tokens, typography rules, and utilities live in one standard CSS
  entry point.
- Light/dark switching updates CSS custom properties instantaneously without duplicating `dark:`
  overrides across prose or component variants.
- Strict token usage eliminates hard-coded colours and makes WCAG AA contrast verification
  repeatable via `@axe-core/playwright`.
- Faster builds using Tailwind v4's native Oxide engine integrated with Turbopack.

### Negative / Constraints

- Tailwind v4 requires modern browsers (Baseline 2023+ CSS features such as cascade layers and
  modern `@property` / color syntax), which aligns with the site's modern browser target.
- Any component using raw hex colours or inline colour styles violates project conventions and must
  be refactored to semantic tokens.
- Third-party UI widgets (e.g., Chart.js canvases in showcases and MDX posts) must read resolved
  CSS variable values at runtime rather than hard-coding colours.

## Alternatives considered

- **Tailwind CSS v3:** Still widely used, but v4 is the current stable release bundled with
  `create-next-app` 16.5 and avoids carrying a legacy JS config file into a greenfield rewrite.
- **Sass modules (v3 approach):** Requires manual utility classes, responsive breakpoints, and
  design-system plumbing that Tailwind + shadcn/ui already provide out of the box.
- **CSS-in-JS (styled-components / Emotion):** Poor fit for React Server Components and adds
  unnecessary runtime overhead to static pages.
