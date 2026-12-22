# Styling and Theming (v4)

Design tokens, typography, dark mode, shadcn/ui primitives, and mobile-first rules for `v4/`.

## Design tokens

All semantic tokens live in [`v4/src/styles/globals.css`](../v4/src/styles/globals.css) and are
mapped into Tailwind CSS v4 via `@theme inline`. Components must use token utility classes
(`bg-background`, `text-foreground`, `text-primary`, `border-border`, `bg-badge`, …) and **never**
hard-code hex/rgb colours.

| Token                  | Light (v3 baseline) | Dark          | Role                                 |
| ---------------------- | ------------------- | ------------- | ------------------------------------ |
| `--background`         | `#ffffff`           | `#0d1117`     | Page background                      |
| `--foreground`         | `#2e353f`           | `#d6dde6`     | Body copy                            |
| `--muted`              | `#f6f8fa`           | `#161b22`     | Subtle surfaces, secondary badges    |
| `--muted-foreground`   | `#4f5969`           | `#9aa6b2`     | Dates, captions, footer copy         |
| `--heading`            | `#1a202c`           | `#f0f4f8`     | Section headings (`h2`–`h6`)         |
| `--heading-strong`     | `#000000`           | `#ffffff`     | Primary display heading (`h1`)       |
| `--primary`            | `#005b99`           | `#58a6ff`     | Links, focus rings, accents          |
| `--primary-foreground` | `#ffffff`           | `#0d1117`     | Text on `--primary` backgrounds      |
| `--popover`            | `#ffffff`           | `#161b22`     | Dropdowns, sheets, popovers          |
| `--accent`             | `#edf2f7`           | `#212834`     | Hover and active interactive fills   |
| `--border`             | `#d1dce5`           | `#2a3441`     | Dividers, borders, table rules       |
| `--badge` / `-fg`      | `#000000` / `#ffffff` | `#f0f4f8` / `#0d1117` | Showcase and locale badges  |
| `--destructive` / `-fg`| `#b91c1c` / `#ffffff` | `#f87171` / `#0d1117` | Inline error messages       |
| `--code-background`    | `#f6f8fa`           | `#161b22`     | Code block surface                   |
| `--figure`             | `#ffffff`           | `#ffffff`     | Post images (transparent plots with black labels) |
| `--overlay`            | `#000000`           | `#000000`     | Backdrop behind sheets (used at 50%) |

Every foreground/background pair meets WCAG AA contrast (≥ 4.5:1 for normal text).

## Dark mode

- Managed by `next-themes` in [`ThemeProvider`](../v4/src/components/layout/theme-provider.tsx)
  with `attribute="class"`, `defaultTheme="system"`, `enableSystem`, and
  `disableTransitionOnChange`.
- Tailwind v4's dark variant is declared with `@custom-variant dark (&:where(.dark, .dark *));`.
- `viewport.colorScheme = "light dark"` in [`layout.tsx`](../v4/src/app/layout.tsx) emits
  `<meta name="color-scheme" content="light dark">`, while `:root` and `.dark` set `color-scheme`
  explicitly so native scrollbars and controls stay aligned with the active theme.
- [`ThemeToggle`](../v4/src/components/layout/theme-toggle.tsx) provides Light, Dark, and System
  options via an accessible dropdown menu. Its sun/moon icons switch via CSS (`dark:hidden` /
  `hidden dark:block`) to avoid hydration mismatches.
- Dual-theme Shiki code blocks (`code[data-theme*=" "]`, using `github-light-high-contrast` and
  `github-dark-high-contrast` for WCAG AA contrast) and KaTeX display overflow hooks are wired in
  `globals.css`.
- `<canvas>` charts cannot use CSS variables. Read colours with
  [`useChartTheme`](../v4/src/components/ui/use-chart-theme.ts), not `useTheme()`, which changes
  before the new colours apply.

## Typography and layout shell

- **Fonts:** `Montserrat` (`--font-montserrat`, headings and UI) and `Merriweather`
  (`--font-merriweather`, serif reading body) loaded via `next/font/google` in `layout.tsx`.
- **Reading column:** single centered column with `max-w-[42rem]` and `px-5` (`1.25rem`) horizontal
  padding.
- **Prose:** `@tailwindcss/typography` is enabled via `@plugin "@tailwindcss/typography"` and tuned
  to the v3 minor-third (`1.2`) heading scale, token variables, and `overflow-wrap: anywhere` so
  long URLs wrap on narrow viewports.
- **Landmarks:** [`SkipLink`](../v4/src/components/layout/skip-link.tsx) → `<header>`
  ([`SiteHeader`](../v4/src/components/layout/site-header.tsx)) → `<main id="main">` → `<footer>`
  ([`SiteFooter`](../v4/src/components/layout/site-footer.tsx)).

## Spacing

| Where                                               | Space            |
| --------------------------------------------------- | ---------------- |
| Page sections (header, article, comments)           | `gap-6` (1.5rem) |
| Items inside a component                            | `gap-2`–`gap-4`  |
| Prose blocks: code, tables, images, charts, quotes  | 1.5rem           |
| A Python cell and its output                        | 0.5rem           |
| Above `h1` / `h2` / `h3` / `h4` in a post           | 3 / 2.5 / 2 / 1.5rem |

- Space siblings with `flex flex-col gap-*`, not `space-y-*`. In Tailwind v4 `space-y-*` has zero
  specificity, so any margin utility on a child, such as `m-0`, silently cancels it.
- Give flex and grid children that hold a chart, table, or code `min-w-0`
  (`minmax(0,1fr)` for grid columns). Without it they grow past their parent.
- Wide content scrolls inside its own wrapper; the page never scrolls sideways.

## shadcn/ui components

- Configured in [`v4/components.json`](../v4/components.json) (Tailwind v4 CSS-variables mode,
  `lucide-react` icons, `@/lib/cn` class merger).
- Primitives live in `v4/src/components/ui/` and are added only as needed (to keep `pnpm knip`
  clean): `badge`, `button`, `dropdown-menu`, `popover`, `separator`, `sheet`, `slider`, and `tabs`.

## Mobile-first and accessibility rules

- Design at `375px` first and verify down to `320px` with zero horizontal page scroll
  (`document.documentElement.scrollWidth <= window.innerWidth`).
- Interactive controls use at least `44×44px` tap targets (`min-h-11`, `size-11`). For controls that
  must look smaller, such as tags, add the `tap-target` utility: it enlarges only the touch area.
- Inputs use `text-base sm:text-sm`, because iOS zooms the page when a focused field is under 16px.
- Never rely on hover-only interactions; labels remain visible or focus-accessible.
- Keyboard focus indicators use `:focus-visible` outlines in `--ring` with `outline-offset: 2px`.
- `@media (prefers-reduced-motion: reduce)` disables smooth scrolling and animations.
