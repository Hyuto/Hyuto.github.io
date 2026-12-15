# Conventions

Project-wide rules for code, docs, content, and git.

## Language

| What                                                            | Language                          |
| --------------------------------------------------------------- | --------------------------------- |
| Code: identifiers, comments, log/error messages, UI strings     | English                           |
| Documentation: `docs/`, READMEs, `AGENTS.md`, `CLAUDE.md`, ADRs | English                           |
| Commit messages, PR titles and descriptions, branch names       | English                           |
| Content: blog posts, showcase titles and descriptions           | Indonesian (`id`) and/or English (`en`) |

- Content is bilingual and reader-selectable. A piece of content has one **original** language
  and optional translations. Translations are never required. The full model (file naming, URLs,
  SEO) is in the migration plan, [section 4](plans/v4-migration.md#4-bilingual-content-id--en),
  and moves to `docs/content/translations.md` when implemented.
- Locale codes are exactly `id` and `en` (lowercase ISO 639-1) everywhere: frontmatter, file
  names, URLs, and code.
- When translating, translate prose only. Code blocks, math, image paths, component markup, and
  frontmatter `date`/`tags` stay identical to the original.
- Talking to the maintainer in chat can be in Indonesian; what gets written into the repo follows
  the table above.

## Code (v4)

- TypeScript `strict` with `noUncheckedIndexedAccess`. No `any`; use `unknown` and narrow. No
  non-null assertions to silence the compiler.
- Server Components by default. Add `"use client"` only to the smallest interactive leaf.
- Browser-only code (tfjs, onnxruntime-web, camera, canvas, `window`) lives in
  `src/features/showcase/**` and is loaded with `next/dynamic` `{ ssr: false }`.
- Pure logic (parsing, sorting, filtering, pre/post-processing) is separated from components so it
  can be unit-tested.
- Styling with Tailwind utilities and the semantic colour tokens. No hard-coded colours, no inline
  `style` except for truly dynamic values (e.g. canvas size). Every UI change works mobile-first
  and in both light and dark mode.
- File names in `kebab-case`; React components in `PascalCase`; hooks start with `use`. Prefer
  named exports; default exports only where Next.js requires them (`page.tsx`, `layout.tsx`, ...).
- Comments explain **why**, not what. No commented-out code.
- Formatting is Prettier's job (with `prettier-plugin-tailwindcss`); don't hand-format.
- Don't bump major versions of dependencies as part of unrelated work.

## Content

- Keep diffs to posts focused; never reformat a whole post as a side effect (they are large,
  notebook-converted files).
- Images live next to the post that uses them and are referenced relatively.
- Mention the size of any new binary (images, models) before adding it.

## Git

### Branches

| Branch           | Purpose                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| `master`         | **Release-only.** Holds what is live (or being released right now). Pushing it deploys the site (from the v4 cutover on). |
| `v4-dev`         | Long-lived development branch for v4. All v4 work is committed here.     |
| `<type>/<topic>` | Optional short-lived branch off `v4-dev` for a bigger piece (e.g. `feat/bilingual-content`, `fix/toc-mobile`), merged back into `v4-dev`. |

- Never commit directly to `master`. It only receives merges from `v4-dev` when the maintainer
  explicitly asks for a release.
- Release flow: CI green on `v4-dev` → `git switch master` → `git merge --no-ff v4-dev` → tag
  (`v4.0.0`, `v4.1.0`, ...) → push. The merge commit message follows Conventional Commits too
  (e.g. `chore(release): v4.0.0`).
- Until the first v4 release, `master` still tracks the old agent files (`AGENTS.md`, `CLAUDE.md`,
  `.claude/`). Git overwrites them when switching to `master` and deletes them when switching back
  to `v4-dev` (and during the first release merge), so back up the local copies before any
  `git switch master`.
- After a release, keep working on `v4-dev` (fast-forward it to `master` first if `master` got a
  merge commit).
- Why `v4-dev` and not `v4`: a branch named `v4` collides with the `v4/` folder in commands like
  `git log v4` ("ambiguous argument") and reads like a release tag.

### Commits

- Commit only when the maintainer asks, and always through the **`git-commit` skill**
  ([`Hyuto/skills`](https://github.com/Hyuto/skills)):

  ```sh
  npx skills add Hyuto/skills --skill git-commit
  ```

  It splits changes into logical commits, writes [Conventional Commits](https://www.conventionalcommits.org/)
  in English (`<type>(<scope>): <imperative description>`, ≤ 72 chars), shows the plan, and
  commits only after explicit confirmation.
- If the skill is not available in the current agent, ask the maintainer before installing it.
  Do not fall back to hand-written commits.
- No `Co-Authored-By` trailers or other AI attribution lines (e.g. "Generated with ...") in commit
  messages or PR descriptions.
- AI agent files (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`, `skills-lock.json`, ...) are
  gitignored and stay on the maintainer's machine; never commit them.
- Common scopes: `v4`, `content`, `showcase`, `ui`, `docs`, `ci`, `deps`, `v3` (archive only).
- Never use `--no-verify`, never force-push `master`, never amend pushed commits.
- Never commit `node_modules/`, build output (`.next/`, `out/`, `build/`, `v3-archived/public/`,
  `.cache/`), `build-report.html`, notebooks, or secrets. Blobs on `master` stay in history
  forever, even after deletion.
