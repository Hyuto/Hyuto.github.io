# ADR 0001: Next.js App Router with Static Export

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The site at <https://hyuto.github.io/> is a personal blog and in-browser ML showcase hosted on
GitHub Pages. It previously ran on Gatsby 4 (`v3-archived/`), which requires Node 18 and relies on
an older React 17 / MDX v1 ecosystem.

GitHub Pages only serves static files — there is no Node.js runtime or image optimization server at
request time. At the same time, the site needs modern React (React 19), TypeScript, file-based
routing, first-class metadata/SEO APIs, and clean isolation between static pages and browser-only ML
run-times (`@tensorflow/tfjs`, `onnxruntime-web`).

## Decision

Build v4 in `v4/` using **Next.js App Router** configured with:

- `output: "export"` to emit a fully static site into `v4/out/`.
- `trailingSlash: true` so every route exports to `<route>/index.html`, preserving v3 URLs
  (`/about/`, `/blog/<slug>/`, `/showcase/<slug>/`) with zero broken links.
- `images: { unoptimized: true }` because GitHub Pages has no server-side image optimizer.
- `reactStrictMode: true`.
- Server Components by default, with browser-only ML showcase code restricted to
  `src/features/showcase/**` and loaded via `next/dynamic(..., { ssr: false })`.

## Consequences

### Positive

- Static output deploys directly to GitHub Pages via GitHub Actions with zero hosting cost and
  predictable caching.
- Existing v3 URLs remain intact (SEO, bookmarks, and Disqus thread URLs stay valid).
- Modern React 19, TypeScript, Tailwind CSS v4, and Next.js Metadata API support.
- Heavy ML dependencies stay out of blog and home page bundles.

### Negative / Constraints

- Server-only Next.js features cannot be used: middleware, Server Actions, ISR, `cookies()` /
  `headers()`, runtime redirects/rewrites, and dynamic routes without `generateStaticParams`.
- Static Route Handlers (e.g., RSS feeds) must declare `export const dynamic = "force-static"`.
- Client components reading query parameters (`useSearchParams` / `nuqs`) must be wrapped in a
  `<Suspense>` boundary to pass static prerendering.
- Client-side interactive state (filters, comments, ML apps) must handle hydration cleanly without
  server assistance.

## Alternatives considered

- **Upgrade Gatsby (`v3-archived/`):** Gatsby's ecosystem momentum has slowed, MDX v1 → v2/v3
  migration is non-trivial, and the plugin graph adds maintenance overhead compared to Next.js.
- **Astro:** Strong fit for content sites, but Next.js + React 19 provides a unified component model
  for the interactive React-based ML showcases and shadcn/ui without managing island boundaries
  across multiple frameworks.
- **Next.js hosted on Vercel/Cloudflare:** Adds external hosting dependencies when the canonical
  domain is already `hyuto.github.io` on GitHub Pages.
