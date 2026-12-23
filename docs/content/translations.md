# Bilingual Content & Translations (v4)

How Indonesian (`id`) and English (`en`) content works in `v4/`.

## Model

- UI chrome (navigation, buttons, filters, footer, showcase controls) is **English only**.
- The About page exists in both languages. Its text, labels, and resume links live in
  `v4/src/config/about.ts`, and the resumes are `v4/public/CV_Wahyu.pdf` (`en`) and
  `v4/public/CV_Wahyu_ID.pdf` (`id`). Update both languages together.
- Blog posts and showcase metadata support **`id`** and **`en`** (lowercase ISO 639-1).
- Every blog post has **one original** in `index.mdx` (its language comes from frontmatter `lang`)
  and **optional translations** in `index.<locale>.mdx` inside the same folder:

```
v4/content/blog/<slug>/
├─ index.mdx      # original (full frontmatter: title, date, description, lang, tags)
├─ index.en.mdx   # optional English translation (allowed only when original lang is "id")
├─ index.id.mdx   # optional Indonesian translation (allowed only when original lang is "en")
└─ *.png          # shared assets used by every version
```

### Translation frontmatter

Translation files hold **only** `title` and `description`:

```yaml
---
title: Translated Title
description: Translated one-sentence summary.
---
```

`date`, `tags`, and `slug` are inherited from the sibling `index.mdx` so versions can never drift.
Velite's `prepare` hook fails the build if:

- A translation has no sibling `index.mdx`.
- A translation's filename locale matches the original post's `lang`.
- An unsupported locale code is used (anything outside `id` or `en`).
- Extra frontmatter keys are added to a translation file (`.strict()` schema).

### Showcase metadata

Showcase entries (`v4/content/showcase/<slug>.json`) accept either a plain string (treated as `en`)
or `{ "en": "...", "id": "..." }` with at least one locale key for `title` and `description`.

## URLs

| Route                      | Content                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `/blog/<slug>/`            | Original post (unchanged from v3)                             |
| `/blog/<slug>/<locale>/`   | Translation (statically generated only when the file exists)  |
| `/about/`, `/about/id/`    | About page in English and Indonesian                          |
| `/?lang=<locale>`          | Home filtered to entries available in `<locale>`              |
| `/rss.xml`                 | Originals + showcases                                         |
| `/<locale>/rss.xml`        | All entries available in `<locale>`                           |

## Translation checklist

1. Create `v4/content/blog/<slug>/index.<other-locale>.mdx` with only `title` and `description` in
   frontmatter.
2. Translate prose, headings, and image `alt` descriptions. Keep code blocks, math formulas,
   relative image paths (`./foo.png`), and component markup intact.
3. Run `pnpm --dir v4 build` and `pnpm --dir v4 test` to confirm Velite validation and static
   export succeed.
4. Check `/blog/<slug>/<locale>/` in light and dark mode on mobile and desktop.
