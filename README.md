# Math Facts Adventures

An animated math adventure game for kids around age 8 (grade 2) to practice
addition and subtraction facts. Pick one of twelve adventures: six story adventures played
with flash cards (Undersea, Outer Space, Dinosaurs, Jungle Safari, Magic
Rainbow, Construction Site) and six racing adventures (Speedway, River Run,
Snowy Slopes, Balloon Flight, Park Ride, Valley Railway). Each has its own
story, guide, map and music. The player reaches the story's goal by passing
nine levels. Half of the adventures practice addition and half practice
subtraction, and each level teaches one strategy, from counting on or back to
bridging ten, then all mixed
([the levels](docs/SPEC.md#levels)). Before each level the guide
shows that level's trick with an animated picture, and after a miss it shows
the trick for that exact fact.

In a racing adventure each level is a race on a three-lane road: the equation
rides on the vehicle, three answers come down the road, and the player steers
into the right one. Each miss lets a rival pass, and the place decides the
trophy.

Play it at <https://bwheel.github.io/math-facts/>. It runs in a web browser
(where it can be installed and played offline) and as a Linux desktop app.
Every graphic is SVG, and the game is plain HTML, CSS and JavaScript with no
runtime dependencies and no outside requests.

## Quick start

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # dev server with live reload
```

Before pushing, run `npm run lint`, `npm run typecheck`, `npm test` and
`npm run build`; CI runs the same. Every push to `master` deploys the site.
All scripts are listed in [docs/development.md](docs/development.md#run-locally).

## Docs

| If you're… | Read |
|------------|------|
| Changing how the game plays or looks | [docs/SPEC.md](docs/SPEC.md): the game design, as it is now |
| Writing or editing story text | [docs/stories.md](docs/stories.md): story file format, writing rules, build checks |
| Adding or reworking an adventure | [docs/adventures.md](docs/adventures.md): what an adventure is made of, the checklist, the twelve adventures |
| Drawing art or icons | [docs/art.md](docs/art.md): SVG rules, icon files, the sprite, the app icon |
| Working on code, tests, tooling, CI or deploy | [docs/development.md](docs/development.md): constraints, scripts, tests, layout |
| Building or releasing the desktop app | [docs/desktop.md](docs/desktop.md): Tauri, packages, release checklist |
| Curious how it got here | [docs/HISTORY.md](docs/HISTORY.md): changes between versions |
