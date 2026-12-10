# Math Facts Adventures

An animated math adventure game for kids around age 8 (grade 2) to practice
addition facts. Pick one of six adventures (Undersea, Outer Space, Dinosaurs,
Jungle Safari, Magic Rainbow, Construction Site). Each has its own story,
guide, map and music. The player reaches the story's goal by passing nine
flash-card levels, one addition strategy each: +1, +2, doubles, doubles plus
one, sums to 10, +10, +9, bridging ten, then all mixed. Before each level the guide
shows that level's trick with an animated picture, and after a miss it shows
the trick for that exact fact.

Plain HTML, CSS and JavaScript modules, with no dependencies and no outside
requests. See [docs/SPEC.md](docs/SPEC.md) for the full design.

## Run locally

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # dev server with live reload
npm run build     # production build in dist/
npm run preview   # serve dist/ locally
```

## Stories

The story text lives in Markdown, one file per adventure in `stories/`, plus
`stories/strategies.md` for the strategy lines and miss-hint templates. They
compile into `src/story/stories.gen.js`, which is generated and not committed:
`npm run dev`, `npm run build` and `npm test` build it, and the dev server
rebuilds it and reloads the page when a story file changes. To build it by hand:
`npm run stories`.

The story build fails with a clear message when a scene is missing, a cutscene has the wrong
number of panels or runs too long or short, a speech bubble is over 20 words or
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
and drive it in Chromium: every adventure starts and reaches its map, and level
1 plays a right answer, a wrong answer with its hint, and keeps progress after a
reload. Any page or console error fails a test. They are not run in CI.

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

| File | What it does |
|------|--------------|
| `index.html` | All screens (map, level intro, game, results), the cutscene layer, dialogs and the adventure picker |
| `src/styles/style.css` | Layout, controls, map, cutscenes, strategy visuals, shared motion, reduced-motion rules |
| `src/themes/<id>.css` | One adventure's colors, scene styling, guide motion and timer decoration |
| `src/main.js` | Screens and flow: map, story steps, level intro, round, miss hints, results, picker |
| `src/ui/worldmap.js` | The adventure map: world, path, fog, camera, drag to look back, travel animation |
| `src/ui/cutscene.js` | The cutscene player: panels, poses, props, typed bubbles, beats, skip |
| `src/ui/typewriter.js` | Typewriter text in reading order, with a full copy for screen readers |
| `src/ui/visuals.js` | Animated strategy pictures (number line, twins, ten-frames, add ten/nine, make ten, trick cards) |
| `src/game/strategies.js` | Which strategy a level teaches and which one fits a fact; hint numbers |
| `src/game/pacing.js` | Typing speeds and reading holds (shared by the game and the story build) |
| `src/audio/music.js` | Generated music per adventure (map, levels, cutscene moods, results sting) |
| `src/audio/audio.js` | Web Audio sound effects; ducks the music under effects |
| `src/story/story-kit.js` | Poses, prop actions and shared beats a story may use |
| `src/story/stories.gen.js` | Generated from `stories/*.md`. Do not edit |
| `src/game/facts.js` | All facts per operation, and the fact set each level draws from |
| `src/game/levels.js` | Level table (fact set per level), timer length, pass mark, stars |
| `src/game/round.js` | Deck building (with repeats for small fact sets), scoring, personal bests, unlocking |
| `src/game/weights.js` | Extra-practice weights (shared by all adventures) and weighted picking |
| `src/game/storage.js` | `localStorage` record (version 3, per adventure) under `mathFacts.v1`, with upgrades from versions 1 and 2 |
| `src/ui/art.js` | SVG icons and the guide face kit |
| `src/themes/<id>.js` | One adventure: guide, map layout and world art, story props, backdrops, actions, beats, music |
| `src/themes/index.js` | Adventure registry (documents the fields an adventure provides) |
| `src/themes/scene.js` | Building blocks for animated background scenes and story props |
| `src/story/phrases.js` | Shared plus adventure encouragement, rotated without repeats |
| `stories/` | The story files (Markdown) |
| `scripts/build-stories.mjs` | Compiles and checks the story files |

## Music

Every track is generated in code from note and pattern data in each
adventure's `music` field. To use a recorded track instead, add the file
(e.g. `audio/undersea/map.mp3`) and name it in that adventure's
`music.files`, e.g. `files: { map: 'audio/undersea/map.mp3' }`. Track ids are
`map`, `level1`…`level9` and the cutscene moods `mystery`, `happy`,
`adventure`, `tense` and `triumph`. If a file is missing or fails to load,
the generated track plays.

## Extending

Adding an operation later: add its facts and fact sets to `OPERATIONS` in
`facts.js` and a new group to `LEVEL_GROUPS` in `levels.js`.

Adding an adventure: write `src/themes/<id>.js` (see the field list at the top
of `src/themes/index.js`), `src/themes/<id>.css` and `stories/<id>.md`, link the
stylesheet in `index.html`, add the adventure to `THEMES` in
`src/themes/index.js`, and run `node scripts/build-stories.mjs`. The tests check
that every adventure provides what the game needs and that every id its story
uses exists.
