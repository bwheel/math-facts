# Writing stories

Read this to write or edit story text. Every line the guide or a character
says lives in Markdown in `stories/`: one file per adventure, plus
`stories/strategies.md` for the strategy lines and miss-hint templates. The
code holds no story text.

```
stories/
  undersea.md  space.md  dinosaurs.md  jungle.md  rainbow.md  construction.md   story adventures
  speedway.md  river.md  slopes.md  balloon.md  park.md  railway.md             racing adventures
  strategies.md                                                                 shared by all
```

## Workflow

- `npm run dev` rebuilds the stories and reloads the page when a story file
  changes. A story error shows in the browser and the terminal, and the last
  good stories keep playing.
- `npm test` and `npm run build` fail on a story error. `npm run stories`
  builds the stories by hand.
- `scripts/build-stories.mjs` compiles the files into
  `src/story/stories.gen.js`. That file is generated and not committed: never
  edit it.

## Writing rules

- **2nd grade reading level:** short sentences, common words, and no idioms
  that need explaining.
- **A speech bubble is at most 20 words and 3 sentences.** A panel has at most
  2 bubbles. Level and quest lines (`intro`, `pass`, `retry` and so on) and the
  `hello` line count as bubbles too.
- The guide calls the player **"adventurer"**.
- A quest name is at most 4 words.
- Results lines: a pass line says what was found or done. A `retry` line is a
  gentle in-story setback that makes it clear the player can try again; it
  never sounds like failure. In a racing adventure `silver` and `bronze` are
  happy lines too.
- The [content rules](adventures.md#content-rules) apply: gentle, kind, and
  original characters only.

## Cutscene limits

A cutscene's length is estimated as the typing time, plus a reading hold of
0.75 seconds per word (at least 5 seconds per panel), plus each panel's beat
(1 second unless the beat sets its own). The numbers live in
`src/game/pacing.js`.

| Cutscene | Scenes | Panels | Length |
|----------|--------|--------|--------|
| Story | `# Opening`, `# After 1`…`8`, `# Ending` | 3–5 | 30–90 s |
| Quest | `# Quest N Opening`, `# Quest N Ending` | 3–4 | 30–60 s |

## File format

```markdown
---
adventure: undersea
title: Ollie and the Missing Glow Pearl
guide: Ollie
goal: Find the Glow Pearl and bring light back to the reef.
hello: Hi, adventurer! It's me, Ollie. Let's dive in and find the Glow Pearl!
---

# Opening
music: mystery

## Panel
backdrop: reef-dim
pose: surprised
props: pearl
action: pearl-fades
beat: wobble

Hello, adventurer! I'm Ollie. Something is wrong on the reef tonight.

## Panel
pose: thinking
props: glow-sand:enter

Seahorse: I saw something shiny swim that way!

Ollie: Will you help me find it, adventurer?

# Level 1
intro: The sand here glows! Let's follow the trail.
pass: We found the glowing trail!
retry: The tide washed the trail away. Let's look again, adventurer!

# After 1
music: happy
unlocks: glow-sand

## Panel
...

# Ending
music: triumph
...

# Quest 1
name: Seahorse Race
icon: race-flag

# Quest 1 Opening
music: adventure

## Panel
...

# Quest 1 Stop 1
intro: Ready to race, adventurer? Swim fast!
pass: We zipped past the first kelp!
retry: The seahorse got ahead. Let's race again!

# Quest 1 Stop 2
...

# Quest 1 Stop 3
...

# Quest 1 Ending
music: happy
unlocks: kelp-flags

## Panel
...
```

- **Front matter:** `adventure` (the theme id), `title`, `guide` (must match
  the theme's guide name), `goal`, and `hello` (said when the adventure is
  picked) are all required.
- **Scenes:** `# Opening`, `# Level 1` … `# Level 9`, `# After 1` … `# After 8`
  and `# Ending`. For each quest 1–4: `# Quest N`, `# Quest N Opening`,
  `# Quest N Stop 1` … `# Quest N Stop 3` and `# Quest N Ending`. Every file
  has all of them.
- **`# Quest N`** has only `name:` and `icon:`. The icon names a file in the
  adventure's icon folder: `icon: race-flag` is
  `assets/icons/undersea/race-flag.svg`.
- **Cutscene settings:** `music:` (required) picks a mood: `mystery`, `happy`,
  `adventure`, `tense` or `triumph`. `unlocks:` names the map prop that
  appears when the scene is unlocked: required on every `# After N`, the
  `# Ending` and every `# Quest N Ending`.
- **Panel settings:** `backdrop`, `pose`, `props` (comma-separated), `action`
  and `beat` (the beat before the next panel). `prop:anim` makes a prop do a
  simple action, e.g. `glow-sand:enter`. An `action` may only move the guide,
  the scene or a prop in that panel.
- **Text:** a paragraph with no speaker is the guide speaking.
  `Name: text` gives another character the line. Every panel has text.
- **Level and quest stop scenes** have no panels, only one-line `intro`,
  `pass` and `retry`.
- Quest 4's stop intros can use `{set}`, filled in with the name of the fact
  set that was drawn, e.g. "This time it's {set}!". Nothing else may use it.

### Ids a story can use

| Setting | Shared ids | The adventure's own ids |
|---------|-----------|-------------------------|
| `pose` | `idle`, `happy`, `oops`, `cheer`, `thinking`, `surprised` | none |
| `prop:anim` | `enter`, `exit`, `bounce`, `glow`, `float`, `spin`, `fade`, `grow` | none |
| `beat` | `pause`, `hop`, `wobble`, `spin` | `story.beats` |
| `backdrop` | `default` | `story.backdrops` |
| `props`, `unlocks` | none | `story.props` |
| `action` | none | `story.actions` |

The shared ids are in `src/story/story-kit.js`; the adventure's own are in the
`story` field of `src/themes/<id>.js`.

### Racing story files

A racing adventure's file has every scene above, with these changes:

- The front matter adds `kind: racing`.
- **Level and quest stop scenes** hold `intro`, then a results line for each
  place, `gold`, `silver` and `bronze`, and `retry` for 4th place. They have no
  `pass` line.
- A **`# Rivals`** scene names exactly three rivals (`## Name`). Each has a
  `vehicle:` (one of the theme's `race.vehicles`, a different one each), at
  least three `pass:` lines (said when they pass the player) and a `cheer:`
  line (said on the podium).

```markdown
# Level 3
intro: The dunes are bumpy! Hold on tight, adventurer.
gold: First place over the dunes! Tilly says you're fast!
silver: Second place! Tilly just beat us. What a race!
bronze: Third place! We made it over the dunes.
retry: The sand slowed us down. One more race, adventurer?

# Rivals

## Tilly
vehicle: dune-buggy
pass: Slow and steady, here I go!
pass: Beep beep! Coming through!
pass: Catch you later, friend!
cheer: Great race, everyone!
```

## Strategies file

`stories/strategies.md` has one `# id` section per strategy in
`src/game/strategies.js`, with these keys:

- `name`: the trick's name. Addition and subtraction tricks have sections of
  their own, and so does each operation's "Pick your trick".
- `intro`: what the guide says in the level intro. Count on has `intro1` and
  `intro2`, for addition levels 1 and 2.
- `card`: the short line on its "Pick your trick" card (every strategy but
  the two "Pick your trick" ones).
- `hint` (count on and count back: `hint1`, `hint2`, for 1 or 2 hops; tens and
  ones: `hintTen`, `hintOnes`, for which part is taken away): the miss-hint template. Its
  `{placeholders}` are filled with the fact's numbers; each strategy's allowed
  names are in `TEMPLATE_KEYS` in `src/game/strategies.js`.

## What the build checks

The story build stops with the file, line and problem when:

- the front matter is missing a key, names the wrong adventure or guide, or
  has `kind: racing` in the wrong kind of adventure;
- a scene is missing, unknown or appears twice, or text or settings are in the
  wrong place;
- a cutscene has too many or too few panels, or runs too long or too short
  (see [Cutscene limits](#cutscene-limits));
- a bubble is over 20 words or 3 sentences, or a panel has no text or more
  than 2 bubbles;
- a cutscene has no `music`, or needs an `unlocks` prop and has none;
- a backdrop, pose, prop, prop action, action, beat or music mood is unknown;
- a quest is missing its name or icon, its name is over 4 words, or its icon
  has no SVG file in the adventure's icon folder or breaks the
  [icon rules](art.md#icon-files);
- `{set}` is used anywhere but quest 4's stop intros;
- `strategies.md` is missing a strategy or a key, has an unknown key, or a
  template uses a placeholder its strategy doesn't have;
- a racing file is missing a `gold`, `silver`, `bronze` or `retry` line, or
  its `# Rivals` scene doesn't name exactly three rivals, each with their own
  known vehicle, at least three `pass:` lines and a `cheer:` line.
