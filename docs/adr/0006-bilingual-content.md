# ADR 0006: File-Based Bilingual Content Model (ID / EN)

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The blog contains posts written in Indonesian (`id`) and English (`en`). Previously in v3, each post
existed in only one language. For v4, the maintainer wants readers to be able to switch between
Indonesian and English versions when a translation exists, without breaking existing v3 URLs,
requiring every post to be translated, or translating the English UI chrome.

## Decision

Adopt a **file-based original + optional translation** content model with two supported locales
(`id`, `en`):

- The original post stays at `v4/content/blog/<slug>/index.mdx` and keeps the exact v3 URL
  `/blog/<slug>/`. Its language is declared by frontmatter `lang: id | en`.
- Optional translations live beside the original as `v4/content/blog/<slug>/index.<locale>.mdx` and
  export to `/blog/<slug>/<locale>/` (`dynamicParams = false`).
- Translation frontmatter contains **only** `title` and `description`; `date`, `tags`, and shared
  images come from the original post so metadata never drifts.
- Showcase metadata (`v4/content/showcase/<slug>.json`) stores localized strings as
  `{ "en": "...", "id": "..." }` (or a plain string normalized to `en`).
- UI chrome remains English only; no full i18n framework (`next-intl`, `i18next`) is added. Small
  locale helpers live in `v4/src/i18n/locales.ts`.

## Consequences

### Positive

- Zero breaking URL changes for existing links, search indexing, and Disqus threads.
- Translations can be added incrementally, one post at a time, with zero extra boilerplate.
- Build-time validation (`validateTranslations`) guarantees no orphan translations, unknown locales,
  or same-locale duplicates can ship.
- Minimal client bundle footprint (no runtime translation dictionary or middleware).

### Negative / Constraints

- Adding a third locale in the future requires updating `LOCALES` in `src/i18n/locales.ts` and the
  Velite schema enum.
- Because the site uses static export (`output: "export"`), locale negotiation cannot use
  server-side `Accept-Language` redirects; reader preference on `/` is handled client-side via
  query params (`?lang=`) and `localStorage` (phase 4).

## Alternatives considered

- **Prefix every URL with `/<locale>/...` (e.g. `/id/blog/...`, `/en/blog/...`):** Breaks all
  existing v3 URLs and requires client-side redirect shims on GitHub Pages.
- **Full i18n framework (`next-intl`):** Designed for localized UI chrome and server middleware,
  neither of which applies to an English-chrome static export.
- **Duplicate full frontmatter in each translation:** Prone to date/tag drift between original and
  translated versions.
