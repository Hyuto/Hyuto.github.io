---
name: check
description: Run the v3-beta quality gate - prettier, eslint, and a production Gatsby build - and fix or report what fails. Use after changing site code or content, before committing, or when the user asks to check, lint, or verify the site builds.
---

# Check the site

All commands run in `v3-beta/`. Install first if `node_modules/` is missing: `yarn install`.

1. **Format** the files you changed (not the whole repo, to keep diffs small):
   `npx prettier --write <changed files>`. Get them from `git status --porcelain`.
2. **Lint:** `yarn lint`. Fix real errors. Unresolved import warnings for the aliases
   (`components/...`, `templates/...`, `style/...`, `showcase/...`, `main/...`) are expected.
3. **Build:** `yarn build` (run in the background; it takes a few minutes and processes many
   images). Common failures:
   - `window is not defined` / `document is not defined` / `navigator is not defined` during
     "Building static HTML" -> browser-only code runs at module scope or during render; move
     it into `useEffect` or guard it.
   - GraphQL "Cannot query field" or stale-cache weirdness -> `yarn clean` then rebuild; if a
     frontmatter field is new, add it to the schema in `gatsby-node.js`.
   - MDX parse errors -> unescaped `{`, `<`, `class=`, or unclosed tags in a post.
   - Native module errors (`sharp`, `lmdb`) -> Node version too new for Gatsby 4; tell the user
     to use Node 18 rather than upgrading packages.
4. Report: what passed, what failed (with the key error lines), and what you fixed.

Do not commit or deploy as part of this skill.
