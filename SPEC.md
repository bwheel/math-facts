# Math Facts Flash Cards (v1 Spec)

An animated flash-card game, with an optional timer, for kids in kindergarten through 2nd grade (ages 5–8) to practice addition facts. It runs in a web browser. Players pick a theme (undersea, outer space, dinosaurs and more) that changes the look, mascot, words and level map, but never the math.

## Scope

- **v1 covers addition only.** Subtraction, multiplication and division are planned for later versions. The level system should be built so new operations can be added as more level groups later.
- It runs on a laptop, Chromebook or tablet. Touch and keyboard both work, and nothing needs to be installed.

## Facts

- The facts are **1–10 + 1–10**: 100 facts, largest sum 20 (10+10).
- There are no zeros.
- Each level draws from its own **fact set**, a part of these 100 facts chosen by addition strategy (see [Levels](#levels)).
- Order matters: 3+5 and 5+3 count as different facts.
- A fact appears at most once per round.
- Problems are shown horizontally, e.g. `7 + 8 = ?`.

## Levels

There are 6 levels, played in order. A level unlocks when the one before it is passed. **Levels get harder by the kind of addition problem**, following the usual K–2 order for learning fact strategies. The time per card is the same on every level.

| Level | Fact set | Which facts | Examples | Facts | Map chip |
|-------|----------|-------------|----------|-------|----------|
| 1 | Plus 1 and Plus 2 | One number is 1 or 2 (counting on) | 3+1, 2+7, 10+2 | 36 | `+1 +2` |
| 2 | Sums to 10 | The answer is 10 or less | 4+5, 6+3, 7+3 | 45 | `≤ 10` |
| 3 | Doubles and Near Doubles | Both numbers are the same, or differ by 1 | 6+6, 6+7, 9+8 | 28 | `Doubles` |
| 4 | Plus 9 and Plus 10 | One number is 9 or 10 | 10+4, 9+6, 3+9 | 36 | `+9 +10` |
| 5 | Bridge Ten | The answer is 11–20 (crossing ten) | 7+5, 8+6, 9+4 | 55 | `> 10` |
| 6 | All Mixed | Every fact, 1–10 + 1–10 | any | 100 | `All` |

- Fact sets overlap where strategies overlap (e.g. 1+1 is in levels 1, 2 and 3). Each round draws only from its own level's set; level 6 is the review level.
- Every set has at least 20 facts, so a 20-card round never repeats a fact.
- **Time per card:** 10 seconds on every level when the [timer](#timer-toggle) is on.
- A round is **20 cards**.
- **To pass, get at least 90% right** (18 of 20 correct). Wrong answers and timeouts both count against the score.
- Players can replay any unlocked level.
- Levels are shown as a map with one stop per level. The current theme names the stops and draws the path, e.g. undersea goes deeper into the ocean (Tide Pool → … → Deep Trench) and space goes further from Earth (Launch Pad → … → Far Galaxy). See [Themes](#themes).
- Each stop shows the level's map chip (e.g. `Doubles`) so a grown-up can see what the level practices, plus a `10s` chip when the timer is on. The stop's spoken label names the fact set, e.g. "Level 3, Coral Reef. Doubles and Near Doubles."

## Timer toggle

- A **timer button** (a stopwatch icon) sits on the level map, just below the mute button. It is only on the level map, never during a round, so the setting can't change mid-round.
- It switches the timer **on** (the default) or **off**. When off, the stopwatch is shown crossed out and the button is greyed like the muted sound button. Its label says the state, e.g. "Timer is on. Turn timer off".
- Pressing it plays a pop and saves the choice right away, like mute.
- **Timer on:** each card gets 10 seconds, with the draining timer bar and time-outs.
- **Timer off:**
  - There is no timer bar and no time limit: a card waits until it's answered, and nothing can time out.
  - The game's level tag hides the seconds.
  - Rounds count fully: passing still unlocks the next level, and stars and personal bests are earned and kept the same way as timed rounds (one set of stars and bests per level, shared by both modes).
  - Answer time is still measured, so average speed, personal bests and extra-practice weights still work.

## Stars (per level, best result kept)

| Stars | Score |
|-------|-------|
| ★ | 18/20 (passed) |
| ★★ | 19/20 |
| ★★★ | 20/20 |

## Round flow

1. **Start:** a "Ready… Set… Go!" countdown with animation, where the theme picks the last word (e.g. "Swim!", "Blast off!", "Build!").
2. **Card:** the problem shows on a flash card. When the timer is on, a draining timer bar below it (decorated by the theme, e.g. water, a fuel gauge or a leafy vine) runs out over 10 seconds and turns green → yellow → red. When the timer is off, there is no bar.
3. **Answer input:**
   - A big on-screen number pad (0–9, backspace, ✓ check).
   - Keyboard: digits, Backspace, and Enter to submit.
   - Answers are at most 2 digits.
4. **Correct:** a happy sound, a burst in the theme's style (bubbles, stars, leaves…), a mascot reaction and an encouraging phrase. The next card comes after about 0.6s.
5. **Incorrect:** a gentle "oops" sound. The correct answer is shown for about 1.5s, then the next card. The tone stays encouraging and is never scolding.
6. **Timed out** (timer on only): like incorrect, with a distinct "time's up" sound. The correct answer is shown for about 1.5s.
7. The timer pauses while feedback is on screen.

## Encouragement and rewards

- **Mascot:** each theme has its own friendly character (e.g. an octopus undersea, a little robot in space) that reacts to every answer.
- **Encouraging phrases** rotate so they don't repeat. A shared set works in every theme, and each theme adds a few of its own. For example:
  - Shared, after a correct answer: "Awesome!", "You're on a roll!"
  - Shared, after a miss: "Nice try!", "You've got this!"
  - Theme phrases: see [The v1 themes](#the-v1-themes).
- **Streak celebrations** at 3, 5 and 10 correct in a row, each bigger than the last: a special sound, an animation and a streak counter.
- **Wording:** very little text, big fonts, and icons wherever possible, for early readers.

## Results screen

- The counts that matter most, shown large: **Correct**, **Timed out**, **Incorrect**. **Timed out** is left out when the round was played with the timer off.
- Stars earned, and whether the level was passed or the next one unlocked.
- **Average answer speed**, e.g. "2.8 seconds per card", counting correct answers only.
- A **New personal best!** highlight when it applies. The best is ranked by most correct, then by faster average speed.
- A **list of missed facts**: every incorrect or timed-out problem with its correct answer.
- Buttons: **Play Again**, **Next Level** (only when unlocked), and **Level Map**.

## Extra practice on missed facts

- Each fact has a weight, and cards are picked at random using those weights.
- A fact's weight goes up when it is missed or times out, and goes up a little when it's answered correctly but slowly (more than 5 seconds, half the 10-second limit; the same threshold applies with the timer off).
- The weight goes back down after correct, fast answers.

## Saving

- One anonymous progress record is saved in the browser (`localStorage`). There are no profiles and no accounts.
- The record is stored under a key with a game-specific prefix such as `mathFacts.v1`. Every GitHub Pages project on the same `<user>.github.io` address shares one `localStorage`, so the prefix keeps this game's data separate.
- It holds unlocked levels, stars, personal bests, fact weights, the mute setting, the timer setting and the chosen theme.
- Progress is shared across themes: switching themes never resets or splits levels, stars or bests.
- A **Reset progress** button (with a confirmation step) clears levels, stars, bests and weights. It keeps the mute setting, the timer setting and the chosen theme, since those are device preferences.
- The record has a version number. A record saved before levels were grouped by fact set (version 1) keeps its weights, mute setting and theme, but its unlocked levels, stars and bests are cleared, because those levels practiced different facts.

## Sound

- All sound is generated in code with the Web Audio API, so there are no audio files. Sounds:
  - Bubbly blips on key presses
  - A chime for correct answers
  - A soft "bloop" for incorrect answers
  - A distinct "time's up" sound
  - Rising fanfares for streaks
  - A celebration for the results screen
- A **mute toggle** is always visible.
- There is no background music in v1.

## Themes

Kids pick a theme they like. A theme is a "skin": it changes how the game looks and sounds and what it says, but the facts, levels, timers, scoring and saved progress are the same in every theme. **v1 ships six themes**, with Undersea as the default.

### Picking a theme

- The mascot at the top of the level map is a big **theme button**, marked with a small paint-palette badge. It is only on the level map, never during a round.
- It opens a picker with one large picture tile per theme: the theme's colors with its mascot and name, so no reading is needed. The current theme is marked with a check. Tiles are much larger than 64px and work by touch or keyboard.
- Tapping a tile switches the theme right away, and the new mascot says hello with a cheer and a sound. The choice is saved.
- On first launch the picker opens once, with Undersea marked, so a child can choose before playing. Closing it without choosing keeps Undersea.

### What a theme defines

Each theme is a data module in its own file (`js/themes/<id>.js`) with its own stylesheet (`css/themes/<id>.css`), so adding a theme never touches game logic. It provides:

| Part | Example (Undersea) |
|------|-------------------|
| Name, picker tile and map subtitle | "Undersea", "Undersea Flash Cards" |
| Color palette (CSS custom properties) | blue water gradient, sea-blue accents |
| Animated background scene | rising bubbles, swaying seaweed, swimming fish |
| Mascot, with idle / happy / oops / cheer poses | octopus |
| Level map: 6 stop names and icons, stop colors and path | Tide Pool → Kelp Forest → Coral Reef → Shipwreck → Twilight Zone → Deep Trench |
| Countdown "go" word | "Swim!" |
| Correct-answer burst | bubbles |
| Big-celebration parade (10 in a row, 3 stars) | a school of fish |
| Timer bar decoration | water with a wave and bubbles |
| Extra encouraging phrases, and a "keep going" line for a missed pass | "Fin-tastic!", "Keep swimming!" |
| Sound flavor | bubbly pops |

- All art is drawn in code (inline SVG and CSS), like the rest of the game, so themes add no image or audio files and no outside requests. Map stop icons are emoji.
- **The timer bar keeps its meaning in every theme:** it always drains and always turns green → yellow → red. A theme only changes the bar's decoration.
- **Sounds:** the correct, oops and time's-up sounds are the same in every theme so they stay easy to tell apart. A theme's sound flavor adds a flourish to the countdown "go", streaks, the results celebration and the mascot's hello, and changes the key-press blip.
- Every theme must keep text contrast readable (WCAG AA for large text), keep the correct / incorrect / timed-out feedback paired with icons, and respect `prefers-reduced-motion`.
- Themes use original characters only: no licensed characters, brands or look-alikes.

### The v1 themes

| Theme | Mascot | Level map (6 stops) | Go word | Correct burst | Parade | Timer bar decoration | Sound flavor | Theme phrases |
|-------|--------|---------------------|---------|---------------|--------|----------------------|--------------|---------------|
| **Undersea** (default) | Octopus | 🐚 Tide Pool → 🌿 Kelp Forest → 🐠 Coral Reef → ⚓ Shipwreck → 🦑 Twilight Zone → 🐡 Deep Trench | Swim! | Bubbles | Fish | Water with a wave and bubbles | Bubbly pops | "Fin-tastic!", "Whale done!", "Keep swimming!" |
| **Outer Space** | Little robot astronaut | 🚀 Launch Pad → 🌙 Moon → 🔴 Mars → ☄️ Asteroid Belt → 🪐 Ringed Planet → 🌌 Far Galaxy | Blast off! | Stars | Rockets | Fuel-gauge marks and twinkles | Laser zaps | "Out of this world!", "Stellar!", "Keep flying!" |
| **Dinosaurs** | Baby dinosaur hatching from its egg | 🥚 Nest → 🌱 Fern Forest → 🐊 Swamp → 🌋 Volcano → 🏜️ Canyon → 🦕 Dino Peak | Stomp! | Leaves and footprints | Running baby dinos | Bubbling swamp | Low stomps | "Dino-mite!", "Roar-some!", "Keep stomping!" |
| **Jungle Safari** | Monkey | 🐸 River Bank → 🌾 Tall Grass → 💧 Waterfall → 🌴 Treetops → 🏛️ Hidden Temple → 🏔️ Mountain Top | Swing! | Butterflies and leaves | Butterflies | Leafy vine | Bird chirps | "Wild!", "Go bananas!", "You toucan do it!" |
| **Magic Rainbow** | Unicorn | 🌼 Flower Meadow → 🌈 Rainbow Bridge → 💎 Crystal Cave → ☁️ Cloud Island → ⭐ Star Garden → 🏰 Sky Castle | Sparkle! | Hearts and stars | Rainbow shooting stars | Rainbow shimmer | Twinkles | "Magical!", "Unicorn-tastic!", "Keep sparkling!" |
| **Construction Site** | Dump truck | 🚧 Dirt Lot → ⛏️ Dig Site → 🌉 Bridge → 🚇 Tunnel → 🏢 Tower → 🏗️ Crane Top | Build! | Bricks and dust puffs | Dump trucks | Hazard stripes | Clanks | "Nailed it!", "Rock solid!", "Keep building!" |

More ideas for later: Pirates (treasure map levels), Farm (barnyard animals), Arctic (penguins and polar bears), Candy Shop, and Superheroes (an original hero, not a licensed one).

## Look and feel

- The scene, colors and mascot come from the current theme (see [Themes](#themes)).
- Lots of motion: cards flip or slide in, and answers pop and bounce.
- Respects the system's `prefers-reduced-motion` setting.
- Large touch targets, at least 64px, for small hands.
- Feedback never relies on red/green color alone. It always pairs color with an icon and a sound.

## Tech and hosting

- Plain HTML, CSS and JavaScript (ES modules), with no framework, no build step and no dependencies.
- Hosted on **GitHub Pages**. `index.html` sits at the repo root, and Pages serves it straight from the default branch.
- All links between files are relative paths, so the game works both at `<user>.github.io/<repo>/` and on a local dev server.
- Fonts are system fonts or one self-hosted web font, so the game has no outside requests (no CDNs, analytics or tracking).

## Out of scope for v1

- Subtraction, multiplication and division
- Player profiles or accounts
- Voice narration
- Background music
- Teacher or parent dashboard
- Themes beyond the six v1 themes, unlockable themes, and custom or user-made themes
