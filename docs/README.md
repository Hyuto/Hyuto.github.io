# Documentation

Detailed docs for the site. Start with [conventions.md](conventions.md); read the other pages when
the task needs them. (AI agents get a short local `AGENTS.md`, not committed, that routes here.)

## Available

| Doc                                              | Read when                                                   |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [conventions.md](conventions.md)                 | Writing code, docs, or content; translating; committing     |
| [plans/v4-migration.md](plans/v4-migration.md)   | Implementing v4: handover doc with rules, specs, phases, parity checklist, progress log |
| [legacy/v3.md](legacy/v3.md)                     | Reading or (when asked) changing `v3-archived/`, or checking v3 behaviour for parity |

## Planned

Written as v4 is built (see the plan, [section 14](plans/v4-migration.md#14-documentation)).
Until a page exists, the matching section of the migration plan is the reference.

| Doc                                  | Covers                                                        | Phase |
| ------------------------------------ | ------------------------------------------------------------- | ----- |
| `getting-started.md`                 | Node, Corepack/pnpm, dev/build/test commands                  | 1     |
| `architecture.md`                    | Folder layout, server/client boundary, content layer          | 1-5   |
| `testing.md`                         | Vitest, Playwright, axe                                       | 1     |
| `styling-and-theming.md`             | Tokens, dark mode, `ui/` components, mobile rules             | 2     |
| `content/writing-blog-posts.md`      | Frontmatter, MDX features, images, components, MDX v3 rules   | 3     |
| `content/translations.md`            | Bilingual model, file naming, URLs, translation checklist     | 3     |
| `content/adding-a-showcase.md`       | Steps, model-loading pattern, tensor disposal                 | 5     |
| `deployment.md`                      | GitHub Actions, Pages settings, rollback                      | 8     |
| `adr/`                               | Architecture Decision Records                                 | 1+    |
