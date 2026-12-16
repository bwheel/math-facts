# CLAUDE.md

A kids' addition-facts game: plain HTML, CSS and JavaScript modules built with
Vite, plus a Tauri 2 desktop shell. Start from the doc table in `README.md`;
read the guide for the kind of work before changing things.

## Commands

```sh
npm run lint && npm run typecheck && npm test && npm run build   # before every commit; CI runs these
npm run dev                                                      # dev server
npm run e2e                                                      # browser smoke tests (local only, not in CI)
```

## Rules that must hold

- No runtime dependencies and no outside requests. npm packages are dev tools.
- Every graphic is SVG. No emoji or picture symbols in `src/`, `stories/` or
  `assets/` (a test fails on them). Icon rules: `docs/art.md`.
- Story text lives only in `stories/*.md`; never put story lines in code, and
  never edit or commit `src/story/stories.gen.js`. The icon sprite and app
  icon PNGs are generated too.
- Theme CSS is linked from `index.html`, never imported from a theme module
  (the story build imports themes under plain Node).
- Only `src/platform/` may know browser from desktop.
- Never change the desktop app identifier `com.mathfactsadventures.app`.
- When behavior changes, update `docs/SPEC.md` (current behavior only, no
  "as in v1" wording). Each fact lives in one doc; link instead of copying.

## Workflow

- Pushing `master` deploys to GitHub Pages at once. Work on a branch; the
  owner fast-forwards `master` and pushes.
- This Fedora host has no WebKitGTK dev packages: run Playwright WebKit in the
  Playwright container (`docs/development.md`) and build the desktop app in a
  Fedora container (`docs/desktop.md`).
