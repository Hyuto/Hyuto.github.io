# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- Project skills live in `.claude/skills/`:
  - `/new-blog-post` - scaffold an MDX post with the correct frontmatter.
  - `/new-showcase` - scaffold an in-browser ML showcase (JSON + page + README + SCSS).
  - `/check` - run format, lint, and a production build in `v3-beta/` and report problems.
  - `/deploy` - build and publish to the `gh-pages` branch (manual only; never auto-invoked).
- `.claude/launch.json` defines the `gatsby-dev` preview server (port 8000) for verifying pages
  in the browser pane.
- The shell may be PowerShell or Git Bash on Windows; `cd v3-beta` before running yarn scripts.
