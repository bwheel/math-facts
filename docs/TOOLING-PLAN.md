# Tooling upgrade plan

Decisions: Vite bundler, Biome (lint + format), TypeScript `checkJs`, Vitest,
Playwright for local use only (not in CI), a `src/` + `public/` layout, and
deploy to GitHub Pages from `master` (`git@github.com:bwheel/math-facts.git`).

**Status (2026-12-15): all nine phases are done, and the site is live at
<https://bwheel.github.io/math-facts/>.** Every push to `master` deploys it.
One item differs from the plan: `public/` is not used; optional audio lives in
`assets/audio/` and is copied into the build. Follow-ups: turn on TypeScript
`strict`, and consider converting test assertions to Vitest's `expect`.

## Target layout (moved with `git mv` to keep history)

```
index.html                  Vite entry (links src/styles + src/themes/*.css)
package.json, package-lock.json, .nvmrc (24)
vite.config.js, vitest.config.js (or merged), biome.json, tsconfig.json
playwright.config.js
.github/workflows/deploy.yml
.github/dependabot.yml
docs/SPEC.md
public/                     audio/<adventure>/*.mp3 later (served as-is)
src/
  main.js
  game/    facts, levels, round, weights, storage, strategies, pacing
  ui/      worldmap, cutscene, typewriter, visuals, art
  audio/   audio, music
  story/   story-kit, phrases, stories.gen.js (generated, gitignored)
  themes/  index, scene, <id>.js + <id>.css side by side
  styles/  style.css
stories/*.md
scripts/build-stories.mjs, scripts/vite-plugin-stories.mjs
tests/unit/*.test.js, tests/e2e/*.spec.js
```

Gotcha: keep theme CSS linked from `index.html` and do not import it from the
theme JS files. `build-stories.mjs` imports `themes/index.js` under plain Node,
and a CSS import would break it there.

## Phases (one commit or PR each)

1. **npm + Vite baseline**
   - Add `package.json` (`"type": "module"`, `engines.node >=24`), `.nvmrc`
     and `.gitignore` (`node_modules`, `dist`, generated stories, Playwright
     output).
   - Set Vite `base: './'` so the site works at `bwheel.github.io/math-facts/`
     and any other path. The relative `fetch()` in `music.js` keeps working
     once audio lives in `public/`.
   - Scripts: `dev`, `build`, `preview`.
   - Check: `npm run dev` and `npm run build && npm run preview` both play the
     game.
2. **Folder reorganization**
   - Move the files to the layout above and rewrite the relative imports in
     `src/`, `tests/` and `scripts/`.
   - Change paths in `build-stories.mjs` (`ROOT`, `OUT_FILE`).
   - Delete `.nojekyll`; Pages deployed by Actions doesn't run Jekyll.
   - Check: the existing tests pass, now pointing at the new paths.
3. **Generate stories at build time**
   - Stop committing `stories.gen.js`. A small Vite plugin calls
     `buildStories()` when the build starts and rebuilds it in dev when a
     `stories/*.md` file changes, which triggers a hot reload.
   - The story checks now fail `vite build`, so CI catches them.
   - Drop the "gen file is up to date" test, since the file is no longer
     committed. Keep `npm run stories` as a standalone command.
4. **Move tests to Vitest**
   - Mostly a one-line change per file: import `test` from `vitest` instead of
     `node:test`. `node:assert` still works, so converting to `expect` can wait.
   - Tests run in the `node` environment; no jsdom is needed.
   - Vitest shares the Vite config, so the stories plugin runs before the tests.
   - Scripts: `test`, `test:watch`, `coverage`.
5. **CI/CD and first deploy** (`.github/workflows/deploy.yml`)
   - Triggers: `push` to `master`, `pull_request`, `workflow_dispatch`.
   - `build` job: checkout → `setup-node` (from `.nvmrc`, npm cache) →
     `npm ci` → `biome ci` → `typecheck` → `test` → `build` →
     `upload-pages-artifact` from `dist/`.
   - `deploy` job: runs only for pushes to `master`, after `build` passes.
     Permissions `pages: write`, `id-token: write`; environment
     `github-pages`; uses `actions/deploy-pages`; `concurrency: pages` so
     deploys don't overlap.
   - On PRs, only `build` runs, so checks still gate merges.
   - The lint and typecheck steps are added in phases 6–7 as those tools land.
   - Manual steps: add the remote, `git push -u origin master`, then repo
     Settings → Pages → Source: GitHub Actions. Optionally protect `master` so
     the build must pass.
   - Add `dependabot.yml` for npm and GitHub Actions, weekly and grouped.
6. **Biome (lint + format)**
   - `biome.json` with formatting set close to the current style (2 spaces,
     single quotes, wide lines) to keep the diff small.
   - Make the reformat its own commit and list it in `.git-blame-ignore-revs`.
   - Scripts: `lint`, `format`.
7. **Type checking (`checkJs`)**
   - `tsconfig.json` with `allowJs`, `checkJs`, `noEmit`, the DOM lib and
     `strict: false` at first. Fix what it reports, adding JSDoc types where
     the data shapes are central (themes, stories, progress record).
   - Turn on `strict` later as a follow-up.
   - Script: `typecheck` (runs `npm run stories` first, since it needs the
     generated file).
8. **Playwright (local only)**
   - Add `@playwright/test` with Chromium only and a `webServer` running
     `vite preview`.
   - Smoke spec: load the page, pick an adventure, skip the cutscene, answer a
     card, and check there are no console errors.
   - Script: `e2e`. Not run in CI.
   - Fedora isn't an officially supported Playwright host; if the browser
     install has trouble, use the system Chromium through
     `channel`/`executablePath`.
9. **Docs**
   - README: new setup (`npm install`, `npm run dev`) with a table of scripts;
     the deploy section points to Actions; the layout table uses the new paths.
   - `docs/SPEC.md`: rewrite the Build section and constraints (no runtime
     dependencies, devDependencies only, still no outside requests) and note
     that the generated stories file is no longer committed.

## Notes

- Hosting: from 2026-12-10 the repo was private and the plan did not include
  Pages, so the deploy job was gated on a `DEPLOY_PAGES` repository variable
  and the site ran locally only. On 2026-12-15 the repo was made public, Pages
  was turned on (Source: GitHub Actions) and the gate was removed: every push
  to `master` (or manual run on `master`) deploys once the `build` job
  passes. The repository's website field points to the Pages URL.

- Linter: Biome over ESLint + Prettier: one fast tool with less config.
- Branch: only `master` exists; push it and make it the default on GitHub.
- Vite adds hashes to asset names. Saved progress is unaffected because it
  lives in `localStorage` under `mathFacts.v1`.
- Phases 1–4 keep the app working at every step. The site goes live at
  phase 5, and every later phase is checked by CI.
