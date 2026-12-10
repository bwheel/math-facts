# Math Facts Flash Cards

An animated addition flash-card game for kids in K–2. Six levels build up
addition strategies (counting on, sums to 10, doubles, +9/+10, bridging ten,
then all mixed), the 10-second timer can be switched off, and there are six
themes to pick from: Undersea, Outer Space, Dinosaurs, Jungle Safari, Magic
Rainbow and Construction Site. Plain HTML, CSS and JavaScript modules: no build step, no dependencies, no outside requests. See
[SPEC.md](SPEC.md) for the full design.

## Run locally

ES modules need to be served over HTTP (opening `index.html` as a file won't work):

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Tests

The game logic (facts, levels, scoring, weights, saving, theme data) has unit tests using
Node's built-in test runner:

```sh
node --test
```

## Deploy

GitHub Pages: Settings → Pages → "Deploy from a branch", pick the default branch
and `/ (root)`. All paths are relative, so it works at `<user>.github.io/<repo>/`.

## Layout

| File | What it does |
|------|--------------|
| `index.html` | All three screens (map, game, results), overlays and the theme picker |
| `css/style.css` | Layout, controls, shared motion, reduced-motion rules |
| `css/themes/<id>.css` | One theme's colors, scene styling, mascot motion and timer decoration |
| `js/main.js` | Screens, round flow, timer, input, effects, theme picker |
| `js/facts.js` | All facts per operation, and the fact set each level draws from |
| `js/levels.js` | Level table (fact set per level), timer length, pass mark, stars |
| `js/round.js` | Deck building, scoring, personal bests, unlocking |
| `js/weights.js` | Extra-practice weights and weighted picking |
| `js/storage.js` | `localStorage` record under `mathFacts.v1` |
| `js/audio.js` | Web Audio sound effects |
| `js/art.js` | SVG icons and the mascot face kit |
| `js/themes/<id>.js` | One theme: mascot, map stops, phrases, burst, parade, scene |
| `js/themes/index.js` | Theme registry (documents the fields a theme provides) |
| `js/themes/scene.js` | Building blocks for animated background scenes |
| `js/phrases.js` | Shared plus theme encouragement, rotated without repeats |

Adding an operation later: add its facts and fact sets to `OPERATIONS` in
`facts.js` and a new group to `LEVEL_GROUPS` in `levels.js`.

Adding a theme: write `js/themes/<id>.js` (see the field list at the top of
`js/themes/index.js`) and `css/themes/<id>.css`, link the stylesheet in
`index.html`, and add the theme to `THEMES` in `js/themes/index.js`. The tests
check that every theme provides what the game needs.
