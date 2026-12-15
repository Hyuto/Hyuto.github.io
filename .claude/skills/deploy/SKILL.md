---
name: deploy
description: Build v3-beta and publish it to the gh-pages branch (the live site at hyuto.github.io).
disable-model-invocation: true
---

# Deploy the site

This publishes the live site. Only run it because the user typed `/deploy`.

1. Make sure the working tree is committed (`git status`); if not, stop and ask the user.
2. In `v3-beta/`: `yarn install` (if needed), then `yarn build`. Stop on any error.
3. Replace the root `build/` folder with the fresh output:
   - Bash: `rm -rf build && cp -r v3-beta/public build`
   - PowerShell: `Remove-Item -Recurse -Force build -ErrorAction SilentlyContinue; Copy-Item -Recurse v3-beta/public build`
4. Check no source maps slipped in: `find build -name "*.map" | head` should print nothing.
5. From the repo root: `yarn install` (if needed), then `yarn deploy`
   (`gh-pages -d build --no-history`). This force-pushes a single, parentless commit to
   `origin/gh-pages`, replacing the previous deploy - that is intended.
6. Report the gh-pages commit (`git log origin/gh-pages -1 --oneline` after `git fetch`) and
   remind the user GitHub Pages can take a minute or two to update.
