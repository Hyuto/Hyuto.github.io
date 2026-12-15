# ADR 0002: Use Velite for Typed MDX & Content Pipeline

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

`v3-archived/` relied on Gatsby's GraphQL data layer (`gatsby-plugin-mdx`, `gatsby-remark-images`,
`gatsby-transformer-json`) to parse blog posts, rewrite co-located image paths, extract tables of
contents, and query showcase metadata.

In Next.js App Router with static export, we need a build-time content pipeline that:

- Compiles MDX v3 with GFM, KaTeX math (`remark-math` + `rehype-katex`), heading anchors, and
  dual-theme Shiki syntax highlighting (`rehype-pretty-code`).
- Copies co-located blog images into `public/static/` and rewrites relative paths automatically.
- Extracts a depth-2 TOC per post.
- Enforces strict schema and cross-file validation (original posts vs. optional translations).
- Generates strongly typed collections consumable from Server Components and unit tests.
- Works cleanly with Next.js 16.5 Turbopack and Windows 11.

## Decision

Use **Velite** (`velite.config.ts`), invoked explicitly via pnpm scripts (`velite build --clean &&
next build`, `velite dev` alongside `next dev`, and `velite build` before `tsc --noEmit`).

- Collections: `posts` (`blog/*/index.mdx`), `translations` (`blog/*/index.*.mdx`), and `showcases`
  (`showcase/*.json`).
- Generated output lives in `v4/.velite/` (imported via the `#content` path alias) and
  `v4/public/static/` (both gitignored).
- A small remark plugin (`remarkTabbedImages`) rewrites v3's `<div className="tabbed">` JSX blocks
  into `<TabbedImages>` so posts render accessible Radix Tabs without rewriting legacy post markup.
- Local per-post component imports (such as v3's `plot-bdc.js`) are moved into
  `src/components/mdx/charts.tsx` and registered in the shared MDX components map.

## Consequences

### Positive

- Zero custom filesystem/MDX loader code to maintain; full TypeScript inference via `#content`.
- Automatic relative asset hashing and copying works for both Markdown images and `<img>` elements
  inside `<div className="tabbed">`.
- Explicit CLI invocation avoids bundler plugin coupling with Turbopack.
- Build-time `prepare` hook enforces bilingual translation invariants before Next.js builds.

### Negative / Constraints

- Velite's function-body MDX output cannot resolve arbitrary per-post `import` statements; custom
  visualizations must be registered in `src/components/mdx/mdx-components.tsx`.
- Running `tsc --noEmit` on a clean checkout requires `velite build` first so `.velite/index.d.ts`
  exists (handled automatically by `pnpm typecheck`).
- Adding Velite requires approving `esbuild`'s postinstall script in `v4/pnpm-workspace.yaml`.

## Alternatives considered

- **`@next/mdx`:** Requires importing `.mdx` files as routes or manually wiring a filesystem index
  for metadata, TOC, bilingual relationships, and co-located asset copying.
- **Contentlayer:** Unmaintained and incompatible with React 19 / Next.js 16.
- **Content Collections:** Viable fallback (kept as mitigation R9 if Velite ever breaks), but
  Velite includes built-in `s.toc()`, `copyLinkedFiles`, and `prepare` cross-collection validation
  out of the box.
