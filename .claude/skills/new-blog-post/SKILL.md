---
name: new-blog-post
description: Scaffold a new MDX blog post in v3-beta/src/content/blog with the frontmatter this Gatsby site requires, or convert a Jupyter/Kaggle notebook into one. Use when the user wants to write, add, or import a blog post or article.
argument-hint: "<title or notebook path>"
---

# New blog post

Create `v3-beta/src/content/blog/<slug>/index.mdx`. The folder name becomes the URL
(`/blog/<slug>/`), so pick a short kebab-case slug from the title and confirm it doesn't exist.

## 1. Frontmatter (every field is read by the site)

```mdx
---
title: <Title>
date: "<YYYY-MM-DD>T10:00:00"
description: <one sentence; used for SEO and RSS>
lang: <id|en>
tags: <tag1, tag2, tag3>
---
```

- `date` must be a quoted ISO string. Use today's date unless the user gives one.
- `tags` is a **comma + space separated string**, not a YAML list - the template does
  `tags.split(", ")`, so a list or a missing field crashes the page.
- `lang`: ask or infer from the text; most existing posts are Indonesian (`id`).

## 2. Body

- Use `##` / `###` headings; they feed the floating table of contents.
- Math: `$x^2$` inline and `$$ ... $$` on their own lines for blocks (KaTeX via remark-math 3).
- Code: fenced blocks with a language (` ```python `) for Prism highlighting.
- Images: put files in the post folder and reference them relatively: `![alt](./plot.png)`.
- Side-by-side image tabs:
  ```mdx
  <div className="tabbed">
    <img src="./a.png" alt="A" />
    <img src="./b.png" alt="B" />
  </div>
  ```
- Interactive charts: write a small React component in a `.js` file inside the post folder and
  `import { MyChart } from "./my-chart";` at the top of the MDX (see
  `bdc-satria-data-2020/plot-bdc.js`). Never put it under `src/pages/`.
- MDX v1 is strict: use `className` not `class`, self-close `<img />` and `<br />`, and escape
  stray `{`, `}`, `<` in prose (wrap them in inline code).

## 3. Converting a notebook

1. `jupyter nbconvert --to markdown <notebook>.ipynb --output-dir <post folder>` (outputs are
   saved as `output_<cell>_<n>.png`, matching existing posts).
2. Rename the `.md` to `index.mdx`, add frontmatter, then fix MDX-incompatible bits: raw HTML
   tables from pandas (`class=` -> `className=`, `style="..."` strings must become objects or be
   removed), `<style>` blocks (delete), and bare `{`/`<` characters.
3. Remove noisy cells (pip installs, long logs) unless the user wants them.

## 4. Verify

From `v3-beta/`: `yarn lint` and `yarn format` (format only the new folder if possible:
`npx prettier --write src/content/blog/<slug>`), then open `/blog/<slug>/` in `yarn start`
and check that math, images, and code render with no console errors.
