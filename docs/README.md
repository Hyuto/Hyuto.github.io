# Documentation

Detailed docs for the site. Start with [conventions.md](conventions.md); read the other pages when
the task needs them. (AI agents get a short local `AGENTS.md`, not committed, that routes here.)

## Available

| Doc                                                                  | Read when                                                                              |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [conventions.md](conventions.md)                                     | Writing code, docs, or content; translating; committing                                |
| [getting-started.md](getting-started.md)                             | Setting up Node, Corepack/pnpm, and running dev/build/test commands in `v4/`           |
| [styling-and-theming.md](styling-and-theming.md)                     | Using design tokens, dark mode, shadcn/ui primitives, and mobile/a11y styling rules    |
| [testing.md](testing.md)                                             | Running or writing Vitest unit/component tests and Playwright E2E/a11y tests           |
| [plans/v4-migration.md](plans/v4-migration.md)                       | Implementing v4: handover doc with rules, specs, phases, parity checklist, progress log |
| [legacy/v3.md](legacy/v3.md)                                         | Reading or (when asked) changing `v3-archived/`, or checking v3 behaviour for parity   |
| [adr/0001-nextjs-static-export.md](adr/0001-nextjs-static-export.md) | Understanding why v4 uses Next.js App Router with static export                        |
| [adr/0003-tailwind-v4.md](adr/0003-tailwind-v4.md)                   | Understanding why v4 uses Tailwind CSS v4 with CSS-variable design tokens              |
| [adr/0005-pnpm.md](adr/0005-pnpm.md)                                 | Understanding why v4 uses pnpm pinned via Corepack                                     |

## Planned

Written as v4 is built (see the plan, [section 14](plans/v4-migration.md#14-documentation)).
Until a page exists, the matching section of the migration plan is the reference.

| Doc                             | Covers                                                                     | Phase |
| ------------------------------- | -------------------------------------------------------------------------- | ----- |
| `architecture.md`               | Folder layout, server/client boundary, content layer                       | 1-5   |
| `content/writing-blog-posts.md` | Frontmatter, MDX features, images, components, MDX v3 rules                | 3     |
| `content/translations.md`       | Bilingual model, file naming, URLs, translation checklist                  | 3     |
| `content/adding-a-showcase.md`  | Steps, model-loading pattern, tensor disposal                              | 5     |
| `deployment.md`                 | GitHub Actions, Pages settings, rollback                                   | 8     |
| `adr/` (remaining)              | 0002 Velite, 0004 Actions deploy, 0006 bilingual content                   | 3     |
