# Development

Read this to change code, tooling, tests, CI or deploy. For what the game
does, see [SPEC.md](SPEC.md).

## Constraints

- Plain HTML, CSS and JavaScript modules, with no framework and **no runtime
  dependencies**. npm packages are development tools only.
- **No outside requests** (no CDNs, analytics or tracking), in the browser or
  the desktop app. Fonts are system fonts or one self-hosted font in
  `assets/fonts/`.
- **Relative paths** everywhere (Vite `base: './'`, the service worker and the
  manifest), so the game works at `<user>.github.io/<repo>/`, on a local server
  and inside the desktop app.
- **Story text only comes from `src/story/stories.gen.js`.** The code holds no
  story lines ([stories.md](stories.md)).
- **Every graphic is SVG**, with no emoji anywhere in `src/`, `stories/` or
  `assets/` ([art.md](art.md)).
- Generated files are never committed: `src/story/stories.gen.js`, the icon
  sprite, and the app icon PNGs.

## Tools

| Tool | Used for |
|------|----------|
| [Vite](https://vite.dev) | Dev server and production build (bundled, minified, hashed files in `dist/`), plus the story, icon and service worker builds as plugins |
| [Vitest](https://vitest.dev) | Unit tests |
| [Playwright](https://playwright.dev) | Browser smoke tests in Chromium, Firefox and WebKit, local only |
| [Biome](https://biomejs.dev) | Lint and format (`biome.json`) |
| TypeScript | Type checks the JavaScript (`tsconfig.json`, `checkJs`, no emit). Types come from inference and JSDoc; there are no `.ts` files |
| Tauri CLI | Runs and packages the desktop app, and makes the icon PNGs ([desktop.md](desktop.md)) |

## Run locally

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # dev server with live reload
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Dev server with live reload (stories and icons rebuild on save) |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve `dist/` locally (offline play works here) |
| `npm test` | Unit tests (`test:watch` to rerun on changes, `coverage` for a report) |
| `npm run e2e` | Browser smoke tests in Chromium, Firefox and WebKit (local only) |
| `npm run lint` | Lint and format check (`lint:fix` to fix, `format` to format only) |
| `npm run typecheck` | Type check the JavaScript |
| `npm run stories` | Build the story module by hand |
| `npm run desktop` | Open the desktop app on the dev server, with live reload |
| `npm run desktop:build` | Build `dist/`, make the app icons and package the desktop app |
| `npm run desktop:icons` | Make the desktop icon PNGs from `assets/app-icon.svg` |

**Before pushing, run `lint`, `typecheck`, `test` and `build`.** CI runs the
same four.

## Tests

### Unit tests

`tests/unit/` covers the game logic, the story build, the icons and the
adventure data. The story module is rebuilt first, and a story error fails the
run. Among other things they check: every adventure provides what the game
needs and every id its story uses exists; every stop and quest has an icon and
no icon file goes unused; no emoji in `src/`, `stories/` or `assets/`; the
fact sets, strategies and hints of each operation; the race rules (wrong
answers in the operation's range, never the correct answer or each other; no
correct answer in the same lane three rows running; place and trophy per miss
count; unlocking on any trophy); and the save record upgrades.

### Browser smoke tests (local only)

`tests/e2e/` builds the game and drives it in Chromium, Firefox and WebKit
(close to Safari and to the desktop app's WebKitGTK): the title screen and
settings, a new game in every adventure, a flash-card level with a right and a
wrong answer in addition and in subtraction, an upgraded save, the pause menu and reloading the save, a race steered with the
keyboard (turbo, a miss that lets a rival pass, pause hiding the row), demo
mode on and off with real saves untouched, a
subtraction race with every equation fitting its vehicle, a bonus
quest, icons coming from the sprite with no emoji on screen, offline play
after one visit, and the desktop-only controls (with a stand-in for Tauri).
Any page or console error fails a test. They are not run in CI.

```sh
npx playwright install chromium firefox webkit   # once
npm run e2e
npx playwright show-report        # after a failure: screenshots and traces
```

Playwright's WebKit needs Ubuntu or Debian libraries. On another Linux (e.g.
Fedora), run that project in Playwright's container:

```sh
npm run build
podman run --rm --ipc=host -v "$PWD":/work:Z -w /work mcr.microsoft.com/playwright:v1.66.0-noble \
  bash -c 'npx vite preview --port 4173 --strictPort & sleep 3; npx playwright test --project=webkit'
```

To reach any level or result by hand, use [demo mode](SPEC.md#demo-mode): open
`http://localhost:5173/?demo`. A browser test can start with `page.goto('./?demo')`
in place of a hand-made record.

## CI and deploy

- `.github/workflows/deploy.yml` runs lint, type check, unit tests and build
  on every push and pull request.
- **Every push to `master` deploys** `dist/` to GitHub Pages at
  <https://bwheel.github.io/math-facts/> once the checks pass (Settings →
  Pages → Source: GitHub Actions). A manual run of the workflow on `master`
  deploys too. Pull requests run the checks only.
- `.github/workflows/desktop.yml` builds the desktop packages on version tags
  ([desktop.md](desktop.md#release)).
- `.github/dependabot.yml` opens weekly grouped updates for npm and actions.
- `.git-blame-ignore-revs` lists the bulk reformat commit.

## Install and offline (browser)

`scripts/build-service-worker.mjs` runs in `vite build` only. It writes the
web app manifest, the install icon PNGs and the service worker (`sw.js`), made
from the list of built files with no runtime library. `src/platform/`
registers the service worker in the browser only: never in the dev server or
the desktop app. Service workers only run over `https` or on `localhost`. What
the player sees is in [SPEC.md](SPEC.md#install-and-offline).

## Layout

| Path | What it is |
|------|------------|
| `index.html` | All screens (title, load, new game, map, intro, game, race, results), the cutscene layer, and the dialogs (confirm, adventure picker, settings, pause). Links every stylesheet |
| `src/` | The game (below) |
| `stories/` | The story files ([stories.md](stories.md)) |
| `assets/` | Every non-code file ([art.md](art.md#assets-folder)) |
| `src-tauri/` | The desktop app shell ([desktop.md](desktop.md)) |
| `scripts/build-stories.mjs` | Compiles and checks the story files |
| `scripts/vite-plugin-stories.mjs` | Runs the story build in Vite, Vitest and the dev server |
| `scripts/icons.mjs` | Reads and checks the icon files, finds the icons the code names, builds the sprite |
| `scripts/vite-plugin-icons.mjs` | Inlines the icon sprite into the page; fails the build on icon errors |
| `scripts/vite-plugin-assets.mjs` | Serves and copies `assets/audio/` and `assets/fonts/` |
| `scripts/build-service-worker.mjs` | Web app manifest, install icons and service worker (production build only) |
| `tests/unit/`, `tests/e2e/` | Unit tests (Vitest) and browser smoke tests (Playwright) |
| `docs/` | The design spec and the guides for each kind of work |
| `.github/` | CI and deploy, desktop release, Dependabot |
| `vite.config.js` | Build, dev server and Vitest settings |
| `biome.json`, `tsconfig.json`, `playwright.config.js` | Lint and format, type check, and browser test settings |

### `src/`

| File | What it does |
|------|--------------|
| `main.js` | Screens and flow: title, load and new game, settings and pause, map and story steps, intro, round, miss hints, results, picker |
| **`game/`** | **Rules and data, no DOM** |
| `game/facts.js` | Each operation's facts, fact sets, spoken word and answer range |
| `game/levels.js` | The nine levels, and what they practice in each operation (fact set, name, chip; story levels are untimed), slow-answer threshold, pass mark, stars |
| `game/quests.js` | The four bonus quests: their fact sets in each operation, three timed stops (10, 6, 3 s), quest 4's random level set |
| `game/saves.js` | The twelve preset names (each with an avatar) and the four save slots |
| `game/round.js` | Deck building (with repeats for small fact sets), scoring, personal bests and best trophies, unlocking |
| `game/race.js` | Race rules: rows and wrong answers, correct lanes, place and trophy from misses, race results, screen-reader lines |
| `game/weights.js` | Extra-practice weights (per save, shared by its adventures) and weighted picking |
| `game/storage.js` | The `localStorage` record (version 6) under `mathFacts.v1`, the progress percentage, and upgrades from versions 1–5 |
| `game/strategies.js` | Which strategy a level teaches and which one fits a fact; hint numbers |
| `game/demo.js` | [Demo mode](SPEC.md#demo-mode): switching it on and off, its record, level jumps and made-up round results |
| `game/pacing.js` | Typing speeds, reading holds and cutscene limits (shared by the game and the story build) |
| **`ui/`** | **What's on screen** |
| `ui/race.js` | The race screen: road and scenery, rows, steering, rivals, place and speedometer, finish line, and the results podium |
| `ui/worldmap.js` | The adventure map: world, path and bonus branches, fog, camera, drag to look back, travel, branch reveal and player icon moves |
| `ui/menus.js` | Title screen guides, save slot tiles and the name grid |
| `ui/avatars.js` | The twelve preset avatars |
| `ui/cutscene.js` | The cutscene player: panels, poses, props, typed bubbles, beats, skip |
| `ui/typewriter.js` | Typewriter text in reading order, with a full copy for screen readers |
| `ui/visuals.js` | Animated strategy pictures for each operation's tricks (number line, twins, ten-frames, trick cards) |
| `ui/art.js` | `icon()` (draws an icon from the sprite), the UI icon set, and the guide face kit |
| `platform/index.js` | The only code that knows browser from desktop ([desktop.md](desktop.md#rules-that-must-hold)), and the service worker registration |
| `audio/music.js` | Generated music per adventure (map, levels, race loops, cutscene moods, results and trophy stings) and the title theme |
| `audio/audio.js` | Web Audio sound effects and each racing vehicle's engine; ducks the music under effects |
| `story/story-kit.js` | Poses, prop actions and shared beats a story may use |
| `story/phrases.js` | Shared encouragement plus each adventure's, rotated without repeats |
| `story/stories.gen.js` | Generated from `stories/*.md`, not committed. Do not edit |
| `themes/index.js` | Adventure registry, and the field list for an adventure ([adventures.md](adventures.md)) |
| `themes/<id>.js`, `themes/<id>.css` | One adventure's module and stylesheet |
| `themes/racing-kit.js` | Shared racing art: road markers, finish line, podium |
| `themes/scene.js` | Building blocks for animated background scenes and story props |
| `styles/style.css` | Layout, controls, map, cutscenes, strategy visuals, shared motion, reduced-motion rules |
| `styles/race.css` | The race screen, trophies, the podium, picker groups and the racing map trails |

## Operations

Each adventure's `op` (`'add'` or `'sub'`, in `src/themes/<id>.js`) picks what
its nine levels and four quests practice. A stop's place in the adventure (its
id, order, time and unlocking: `LEVELS`, `QUEST_STOPS`, `getStop`) is the same
everywhere. What it practices comes from `levelsFor(op)` and `getRound(op, id)`.
Level ids are `add1`…`add9` in every adventure, because saves hold them.

To add an operation (multiplication, division):

1. `src/game/facts.js`: its facts, fact sets, spoken word and answer range in
   `OPERATIONS`.
2. `src/game/levels.js` and `src/game/quests.js`: its nine levels in
   `LEVEL_GROUPS` and four quests in `QUEST_GROUPS`.
3. `src/game/strategies.js`: its tricks (`BEST_ORDER`, `TRICKS`, `PICK_TRICK`,
   `SET_STRATEGY`, `fits`), hint numbers, template keys, intro examples and
   trick icons.
4. `stories/strategies.md`: a section per trick ([stories.md](stories.md#strategies-file)).
   `assets/icons/strategies/`: an icon per trick ([art.md](art.md#icon-files)).
5. `src/ui/visuals.js`: an animation per trick in `BUILDERS`.
6. `src/main.js`: its badge in the adventure picker.
7. Set `op` in the adventures that practice it. If they practiced something
   else before, bump the record version in `src/game/storage.js` and reset
   their progress in the upgrade.

## Follow-ups

- Turn on TypeScript `strict`.
- Consider converting test assertions from `node:assert` to Vitest's `expect`.
