# Documentation

Detailed docs for the site. Start with [conventions.md](conventions.md); read the other pages when
the task needs them. (AI agents get a short local `AGENTS.md`, not committed, that routes here.)

## Available

| Doc                                                                  | Read when                                                                              |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [conventions.md](conventions.md)                                     | Writing code, docs, or content; translating; committing                                |
| [getting-started.md](getting-started.md)                             | Setting up Node, Corepack/pnpm, and running dev/build/test commands in `v4/`           |
| [architecture.md](architecture.md)                                   | Understanding folder layout, server/client boundaries, and Velite content flow         |
| [styling-and-theming.md](styling-and-theming.md)                     | Using design tokens, dark mode, shadcn/ui primitives, and mobile/a11y styling rules    |
| [testing.md](testing.md)                                             | Running or writing Vitest unit/component tests and Playwright E2E/a11y tests           |
| [content/writing-blog-posts.md](content/writing-blog-posts.md)       | Authoring blog posts, frontmatter, MDX v3 features, images, and components             |
| [content/translations.md](content/translations.md)                   | Adding or maintaining Indonesian/English post translations and localized showcases     |
| [plans/v4-migration.md](plans/v4-migration.md)                       | Implementing v4: handover doc with rules, specs, phases, parity checklist, progress log |
| [legacy/v3.md](legacy/v3.md)                                         | Reading or (when asked) changing `v3-archived/`, or checking v3 behaviour for parity   |
| [adr/0001-nextjs-static-export.md](adr/0001-nextjs-static-export.md) | Understanding why v4 uses Next.js App Router with static export                        |
| [adr/0002-velite.md](adr/0002-velite.md)                             | Understanding why v4 uses Velite for typed MDX and co-located asset handling           |
| [adr/0003-tailwind-v4.md](adr/0003-tailwind-v4.md)                   | Understanding why v4 uses Tailwind CSS v4 with CSS-variable design tokens              |
| [adr/0005-pnpm.md](adr/0005-pnpm.md)                                 | Understanding why v4 uses pnpm pinned via Corepack                                     |
| [adr/0006-bilingual-content.md](adr/0006-bilingual-content.md)       | Understanding the file-based ID/EN bilingual content model and URL structure           |

## Planned

Written as v4 is built (see the plan, [section 14](plans/v4-migration.md#14-documentation)).
Until a page exists, the matching section of the migration plan is the reference.

| Doc                            | Covers                                            | Phase |
| ------------------------------ | ------------------------------------------------- | ----- |
| `content/adding-a-showcase.md` | Steps, model-loading pattern, tensor disposal     | 5     |
| `deployment.md`                | GitHub Actions, Pages settings, rollback          | 8     |
| `adr/` (remaining)             | 0004 Actions deploy                               | 8     |
