# Writing Blog Posts (v4)

Guide to authoring blog posts in `v4/content/blog/`.

## Folder structure

Every post lives in its own folder; the folder name is the URL slug (`/blog/<slug>/`):

```
v4/content/blog/<slug>/
├─ index.mdx          # Original post (required)
├─ index.<locale>.mdx # Optional translation (see translations.md)
└─ *.png              # Co-located images referenced relatively
```

## Frontmatter

Original posts (`index.mdx`) require all five fields:

```yaml
---
title: Post Title
date: "2026-12-15T10:00:00"
description: One-sentence summary used on the home page, SEO metadata, and RSS feed.
lang: id # "id" or "en"
tags: nlp, classification, python # comma + single-space separated string
---
```

Rules enforced by Velite at build time:

- `lang` must be `"id"` or `"en"`.
- `tags` must match comma + single-space separation (`a, b, c`); Velite trims, deduplicates, and
  sorts them into `string[]`.
- Bare ISO dates without timezone offsets (e.g. `"2020-10-17T00:28:47"`) are normalized as UTC so
  dates render identically on Windows and CI.

## Supported MDX features

- **GFM:** tables (wrapped automatically for horizontal scroll on mobile), task lists, strikethrough.
- **Math:** `$inline$` and `$$block$$` via `remark-math` + `rehype-katex` (KaTeX CSS loads on post
  pages; wide display blocks scroll horizontally).
- **Code blocks:** fenced blocks with a language (e.g. ```` ```python ````) are highlighted at build
  time with Shiki (`github-light` + `github-dark`) via `rehype-pretty-code`, showing a `$ <language>`
  header and a Copy button.
- **Images:** place images next to `index.mdx` and reference them relatively (`![alt](./chart.png)`).
  Velite copies them to `v4/public/static/` with hashed filenames and rewrites URLs.
- **Tabbed images:** wrap `<img>` tags in `<div className="tabbed">`. A remark plugin transforms the
  block into accessible Radix `<Tabs>` where each tab label is taken from the image's `alt` text:

```mdx
<div className="tabbed">
  <img src="./train_loss.png" alt="Training Loss" />
  <img src="./val_loss.png" alt="Validation Loss" />
</div>
```

- **Iframes:** rendered inside a responsive `aspect-video` container; always include a descriptive
  `title` attribute.
- **Heading anchors & TOC:** `rehype-slug` + `rehype-autolink-headings` add IDs and links; Velite
  extracts a depth-2 TOC (`post.toc`).
- **Registered React components:** `<BarChart />` and `<PieChart />` are registered globally in
  [`src/components/mdx/mdx-components.tsx`](../../v4/src/components/mdx/mdx-components.tsx). Do not
  use `import` statements inside `.mdx` files (Velite compiles MDX in function-body mode).

## MDX v3 pitfalls (notebook conversions)

When converting Jupyter/Kaggle notebooks to `.mdx`:

- **No 4-space indented code blocks:** MDX v3 disables indented code blocks. Wrap plain-text cell
  outputs (especially ones containing `<class '...'>` or `<object at 0x...>`) in fenced
  ```` ```text ```` blocks.
- **Curly braces & angle brackets in prose:** Escape literal `{`, `}`, or `<` outside code spans so
  MDX does not parse them as JSX expressions or tags.
- **Keep diffs focused:** Never run Prettier over existing posts (`content/**/*.mdx` is ignored in
  `.prettierignore`).
