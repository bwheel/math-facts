# Math Facts Adventures

An animated math adventure game for kids around age 8 (grade 2) to practice
addition facts. Pick one of six adventures (Undersea, Outer Space, Dinosaurs,
Jungle Safari, Magic Rainbow, Construction Site). Each has its own story,
guide, map and music. The player reaches the story's goal by passing nine
flash-card levels, one addition strategy each: +1, +2, doubles, doubles plus
one, sums to 10, +10, +9, bridging ten, then all mixed. Before each level the guide
shows that level's trick with an animated picture, and after a miss it shows
the trick for that exact fact.

Plain HTML, CSS and JavaScript modules, with no runtime dependencies and no
outside requests (npm packages are development tools only). See [docs/SPEC.md](docs/SPEC.md) for the full design.

## Run locally

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # dev server with live reload
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Dev server with live reload (stories rebuild on save) |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm test` | Unit tests (`test:watch` to rerun on changes, `coverage` for a report) |
| `npm run e2e` | Browser smoke tests (local only) |
| `npm run lint` | Lint and format check (`lint:fix` to fix, `format` to format only) |
| `npm run typecheck` | Type check the JavaScript |
| `npm run stories` | Build the story module by hand |

CI runs `lint`, `typecheck`, `test` and `build`; run them before pushing.

## Stories

The story text lives in Markdown, one file per adventure in `stories/`, plus
`stories/strategies.md` for the strategy lines and miss-hint templates. They
compile into `src/story/stories.gen.js`, which is generated and not committed:
`npm run dev`, `npm run build` and `npm test` build it, and the dev server
rebuilds it and reloads the page when a story file changes. To build it by hand:
`npm run stories`.

Each story file holds the opening, the nine levels' lines, the chapter
cutscenes and the ending, plus four bonus quests: `# Quest N` (its `name:` and
`icon:`), `# Quest N Opening`, `# Quest N Stop 1`–`3` (intro, pass and retry
lines; quest 4's intros may use `{set}` for the level set drawn that play) and
`# Quest N Ending` (which `unlocks:` the quest's map prop).

The story build fails with a clear message when a scene is missing, a cutscene has the wrong
number of panels or runs too long or short (story cutscenes 3–5 panels and
30–90 seconds, quest cutscenes 3–4 panels and 30–60 seconds), a quest has no
name or icon, a speech bubble is over 20 words or
3 sentences, a panel has more than 2 bubbles, or an id (backdrop, pose, prop,
action, beat or music mood) is unknown.

## Tests

The game logic, story build and adventure data have unit tests in
`tests/unit/`, run with [Vitest](https://vitest.dev). The story module is
rebuilt first, and a story error fails the run.

```sh
npm test               # run once
npm run test:watch     # rerun on changes (including story edits)
npm run coverage       # coverage report in the terminal and coverage/
```

### Browser smoke tests (local only)

`tests/e2e/` has [Playwright](https://playwright.dev) tests that build the game
and drive it in Chromium: the title screen and settings, a new game in every
adventure (slot, name, adventure, opening, map), level 1 untimed with a right
answer, a wrong answer with its hint, the pause menu and loading the save after
a reload, and a bonus quest's opening and timed round. Any page or console error fails a test. They are not run in CI.

```sh
npx playwright install chromium   # once
npm run e2e
npx playwright show-report        # after a failure: screenshots and traces
```

## Lint and format

[Biome](https://biomejs.dev) lints and formats the JavaScript, CSS and JSON
(`biome.json`). CI fails on lint errors or unformatted files.

```sh
npm run lint       # check lint and formatting
npm run lint:fix   # apply safe fixes and formatting
npm run format     # format only
```

## Type checking

The JavaScript is type checked by TypeScript (`tsconfig.json`, `checkJs`, no
emit). Types come from inference plus JSDoc comments; there are no `.ts` files.
CI fails on type errors.

```sh
npm run typecheck
```

## CI and deploy

GitHub Actions (`.github/workflows/deploy.yml`) runs the lint, type check, tests
and build on every push and pull request. Dependabot
(`.github/dependabot.yml`) opens weekly update PRs for npm packages and actions.

The site is run locally for now (`npm run dev`, or `npm run build && npm run
preview`). The workflow can also deploy `dist/` to GitHub Pages on pushes to
`master`. That needs a public repo or a paid GitHub plan, then:

1. Settings → Pages → Source: **GitHub Actions**.
2. Settings → Secrets and variables → Actions → Variables: add `DEPLOY_PAGES` = `true`.

Asset paths are relative, so the site works at `<user>.github.io/<repo>/`.

## Layout

| Path | What it is |
|------|------------|
| `index.html` | All screens (title, load, new game, map, intro, game, results), the cutscene layer, and the dialogs (confirm, adventure picker, settings, pause) |
| `src/` | The game (below) |
| `stories/` | The story files (Markdown) |
| `public/` | Files copied into the build as they are (create it for audio files) |
| `scripts/build-stories.mjs` | Compiles and checks the story files |
| `scripts/vite-plugin-stories.mjs` | Runs the story build in Vite, Vitest and the dev server |
| `tests/unit/` | Unit tests (Vitest) |
| `tests/e2e/` | Browser smoke tests (Playwright, local only) |
| `docs/` | `SPEC.md` (the full design) and `TOOLING-PLAN.md` |
| `.github/` | CI workflow and Dependabot |
| `vite.config.js` | Build, dev server and Vitest settings |
| `biome.json`, `tsconfig.json`, `playwright.config.js` | Lint and format, type check, and browser test settings |

### `src/`

| File | What it does |
|------|--------------|
| `main.js` | Screens and flow: title, load and new game, settings and pause, map and story steps, intro, round, miss hints, results, picker |
| **`game/`** | **Rules and data, no DOM** |
| `game/facts.js` | All facts per operation, and the fact set each level draws from |
| `game/levels.js` | Level table (fact set per level; story levels are untimed), slow-answer threshold, pass mark, stars |
| `game/quests.js` | The four bonus quests: their fact sets, three timed stops (10, 6, 3 s), quest 4's random level set |
| `game/saves.js` | The twelve preset names (each with an avatar) and the four save slots |
| `game/round.js` | Deck building (with repeats for small fact sets), scoring, personal bests, unlocking |
| `game/weights.js` | Extra-practice weights (per save, shared by its adventures) and weighted picking |
| `game/storage.js` | `localStorage` record (version 4: device settings and four save slots, each with its adventures) under `mathFacts.v1`, progress percentage, and upgrades from versions 1–3 (an old record becomes slot 1) |
| `game/strategies.js` | Which strategy a level teaches and which one fits a fact; hint numbers |
| `game/pacing.js` | Typing speeds and reading holds (shared by the game and the story build) |
| **`ui/`** | **What's on screen** |
| `ui/worldmap.js` | The adventure map: world, path and bonus branches, fog, camera, drag to look back, travel, branch reveal and player icon moves |
| `ui/menus.js` | Title screen guides, save slot tiles and the name grid |
| `ui/avatars.js` | The twelve preset avatars (SVG) |
| `ui/cutscene.js` | The cutscene player: panels, poses, props, typed bubbles, beats, skip |
| `ui/typewriter.js` | Typewriter text in reading order, with a full copy for screen readers |
| `ui/visuals.js` | Animated strategy pictures (number line, twins, ten-frames, add ten/nine, make ten, trick cards) |
| `ui/art.js` | SVG icons (pause, gear, home, music…) and the guide face kit |
| **`audio/`** | |
| `audio/music.js` | Generated music per adventure (map, levels, cutscene moods, results sting) |
| `audio/audio.js` | Web Audio sound effects; ducks the music under effects |
| **`story/`** | |
| `story/story-kit.js` | Poses, prop actions and shared beats a story may use |
| `story/phrases.js` | Shared plus adventure encouragement, rotated without repeats |
| `story/stories.gen.js` | Generated from `stories/*.md`, not committed. Do not edit |
| **`themes/`** | |
| `themes/<id>.js` | One adventure: guide, map layout and world art, story props, backdrops, actions, beats, music |
| `themes/<id>.css` | One adventure's colors, scene styling, guide motion and timer decoration |
| `themes/index.js` | Adventure registry (documents the fields an adventure provides) |
| `themes/scene.js` | Building blocks for animated background scenes and story props |
| **`styles/`** | |
| `styles/style.css` | Layout, controls, map, cutscenes, strategy visuals, shared motion, reduced-motion rules |

## Music

Every track is generated in code from note and pattern data in each
adventure's `music` field. To use a recorded track instead, add the file
under `public/` (e.g. `public/audio/undersea/map.mp3`) and name it, without
`public/`, in that adventure's `music.files`, e.g.
`files: { map: 'audio/undersea/map.mp3' }`. Track ids are
`map`, `level1`…`level9`, the quest loops `quest1s1`…`quest4s3` (quest, stop)
and the cutscene moods `mystery`, `happy`, `adventure`, `tense` and
`triumph`. The shared title theme (title, load, new game and settings screens)
is `TITLE_MUSIC` in `src/audio/music.js`, with its own `files: { title }`. If a
file is missing or fails to load, the generated track plays.

The settings screen's Music and Sound effects switches, and the quick mute
button, are device settings saved in the record, shared by all four saves.

## Extending

Adding an operation later: add its facts and fact sets to `OPERATIONS` in
`src/game/facts.js` and a new group to `LEVEL_GROUPS` in `src/game/levels.js`.

Adding an adventure: write `src/themes/<id>.js` (see the field list at the top
of `src/themes/index.js`), `src/themes/<id>.css` and `stories/<id>.md`, link the
stylesheet in `index.html`, add the adventure to `THEMES` in
`src/themes/index.js`, and run `npm test`. The tests check that every adventure
provides what the game needs and that every id its story uses exists. Restart
`npm run dev` after adding an adventure, so the story build sees it.
