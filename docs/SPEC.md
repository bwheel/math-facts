# Math Facts Adventures (v2 Spec)

An animated math adventure game for kids around **age 8 (grade 2)** to practice addition facts. It runs in a web browser. The player picks one of six **adventures** (undersea, outer space, dinosaurs and more). Each adventure has its own short story, its own guide character, its own map and its own music. The player reaches the story's goal by completing its levels, which are flash-card rounds. The math is the same in every adventure.

The guide talks to the player in typed-out text (there is no voice) and calls them **"adventurer"**. Before each level, the guide explains the level and shows a helpful way to think about the problems. Short cutscenes play between levels, with longer ones at the start and end of each adventure.

## What changed from v1

| Area | v1 | v2 |
|------|----|----|
| Audience | K–2, ages 5–8 | About age 8, grade 2 reading level |
| Levels | 6 levels, some mixing two strategies | **9 levels**, one strategy each: +1 and +2, doubles and doubles plus one, and +10 and +9 become separate levels |
| Themes | Skins that only change the look | **Adventures**: a story, guide, map layout, music and progress of their own |
| Progress | Shared across themes | **Tracked per adventure**. Fact weights stay shared. |
| Map | Same layout in every theme, all stops visible | Different layout per adventure, fog of war, a moving player icon, camera travel, story props that appear as you play |
| Level start | Countdown only | Guide intro with an animated strategy explanation, then the countdown |
| A miss | Correct answer shown for 1.5s | Animated strategy hint for that fact |
| Story | None | Opening, between-level and ending cutscenes, which can be rewatched |
| Text | Appears all at once | Typewriter reveal, in reading order |
| Music | None | Map, level and cutscene music for each adventure |
| Build | No build step | Vite bundles the game into `dist/`; the Markdown stories compile into a JS module as part of the build |

## Scope

- **v2 covers addition only.** Subtraction, multiplication and division are planned for later versions. The level system should still be built so new operations can be added later as more level groups.
- It runs on a laptop, Chromebook or tablet. Touch and keyboard both work, and nothing needs to be installed.

## Facts

Unchanged from v1, except that a level with fewer than 20 facts can repeat a fact in a round.

- The facts are **1–10 + 1–10**: 100 facts, largest sum 20 (10+10).
- There are no zeros.
- Each level draws from its own **fact set**, a part of these 100 facts chosen by addition strategy (see [Levels](#levels)).
- Order matters: 3+5 and 5+3 count as different facts.
- A fact appears at most once per round, unless the level's set has fewer than 20 facts (see [Levels](#levels)).
- Problems are shown horizontally, e.g. `7 + 8 = ?`.

## Levels

There are 9 levels in every adventure, in the same order and with the same fact sets. A level unlocks when the one before it in **the same adventure** is passed. Each level is one **chapter** of the adventure's story and one stop on its map.

| Level | Fact set | Which facts | Examples | Facts | Map chip | Strategy the guide teaches |
|-------|----------|-------------|----------|-------|----------|---------------------------|
| 1 | Plus 1 | One number is 1 | 4+1, 1+7, 10+1 | 19 | `+1` | **Count on**: start at the bigger number and hop 1 more |
| 2 | Plus 2 | One number is 2 | 5+2, 2+8, 10+2 | 19 | `+2` | **Count on**: start at the bigger number and hop, hop: 2 more |
| 3 | Doubles | Both numbers are the same | 3+3, 6+6, 9+9 | 10 | `Doubles` | **Doubles**: twins! Two of the same number |
| 4 | Doubles Plus One | The numbers differ by 1 | 6+7, 9+8, 4+5 | 18 | `Doubles +1` | **Doubles plus one**: double the smaller number, then add one more |
| 5 | Sums to 10 | The answer is 10 or less | 4+5, 6+3, 7+3 | 45 | `≤ 10` | **Ten-frame**: fill a ten-frame with two colors |
| 6 | Plus 10 | One number is 10 | 10+4, 3+10, 10+8 | 19 | `+10` | **Add ten**: +10 adds a full ten |
| 7 | Plus 9 | One number is 9 | 9+6, 3+9, 9+9 | 19 | `+9` | **Add nine**: +9 is +10, then take one away |
| 8 | Bridge Ten | The answer is 11–20 | 7+5, 8+6, 9+4 | 55 | `> 10` | **Make ten**: move some over to fill a ten, then add the rest |
| 9 | All Mixed | Every fact, 1–10 + 1–10 | any | 100 | `All` | **Pick your trick**: a quick recap of all seven tricks |

- Fact sets overlap where strategies overlap (e.g. 1+1 is in levels 1, 3 and 5, and 9+10 is in levels 4, 6, 7, 8 and 9). Each round draws only from its own level's set. Level 9 is the review level.
- **Small sets:** six sets have fewer than 20 facts (Doubles has only 10). Their rounds are still 20 cards, so facts repeat: every fact in the set comes up once, and the extra-practice weights pick which facts get a second showing to fill the round (in Doubles, every fact comes up twice). A fact never comes up twice in a row. Sets with 20 or more facts never repeat a fact in a round.
- **Time per card:** 10 seconds on every level when the [timer](#timer-toggle) is on.
- A round is **20 cards**.
- **To pass, get at least 90% right** (18 of 20 correct). Wrong answers and timeouts both count against the score.
- Players can replay any unlocked level in an adventure.

## Adventures

The player picks an adventure. Each one is a self-contained story with a goal, and finishing all nine levels reaches that goal. Each adventure has:

- A **guide**: the adventure's mascot, with a name. The guide does all the talking and calls the player "adventurer".
- A **player icon** that fits the adventure. It marks where the player is on the map. The player is never drawn as a character.
- A **map** with its own layout (see [The map](#the-map)).
- An **animated background scene**, a **color palette**, a countdown "go" word, a correct-answer **burst**, a big-celebration **parade**, a **timer bar decoration**, encouraging **phrases** and a **sound flavor**, all as in v1.
- **Story props**: small drawn objects and characters (a seahorse, a shell lantern, a rocket part). They appear in cutscenes and are unlocked onto the map as the story moves forward.
- **Music**: a map loop, one loop per level, and cutscene cues (see [Music](#music)).
- **Story text**: cutscenes, level intro lines, and pass, retry and results lines. These live in a Markdown file (see [Story files](#story-files)).

### The six adventures

| Adventure | Guide | Player icon | Goal | Map layout |
|-----------|-------|-------------|------|------------|
| **Undersea**: *Ollie and the Missing Glow Pearl* (default) | Ollie the octopus | A little yellow submarine | Find the Glow Pearl and bring light back to the reef | A dive **downward**: the path zigzags from the sunny surface down into the dark trench, and the water darkens with depth |
| **Outer Space**: *Bolt's Trip Home* | Bolt the robot astronaut | A rocket | Fix up Bolt's rocket and fly Bolt home to the Far Galaxy | A **spiral outward** from Earth along a dotted orbit trail, past planets and stars |
| **Dinosaurs**: *Pip Finds the Herd* | Pip the baby dinosaur | A dino footprint | Follow the herd's tracks and find Pip's family on Dino Peak | A trail running **left to right** over hills, down into a swamp, past a volcano, then switchbacks **up** the peak |
| **Jungle Safari**: *Mango and the Sunrise Drum* | Mango the monkey | A compass | Find the lost drumsticks and play the Sunrise Drum so the jungle sings again | A **climb upward**: from the river at the bottom, up vines and past the waterfall into the treetops, then up stone stairs to the mountain |
| **Magic Rainbow**: *Luna and the Lost Colors* | Luna the unicorn | A glowing star | Collect the rainbow's six lost colors and paint the rainbow again | **Floating islands** in the clouds, joined by rainbow arcs that gain color as you go |
| **Construction Site**: *Dusty Builds the Clock Tower* | Dusty the dump truck | A hard hat | Build the town a new clock tower before the big festival | A **top-down town map**: roads with right-angle turns, a river crossing and a hill, ending at the town square |

### Story outlines

Each chapter matches one stop. "Map prop" is what appears on the map at that stop after the chapter is passed. Full scripts live in the story files.

**Undersea: Ollie and the Missing Glow Pearl.** The Glow Pearl that lights the reef at night is gone, and the reef is getting dark.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🐚 Tide Pool | Ollie spots a trail of glowing sand | Glowing sand trail |
| 🌿 Kelp Forest | A tangled seahorse saw something shiny swim by | Seahorse friend |
| 🐢 Turtle Rock | A wise old sea turtle saw the glow sink deeper | Sea turtle |
| 🐠 Coral Reef | The crabs lend a shell lantern for the dark water | Crab with a shell lantern |
| 🫧 Bubble Vents | A warm, bubbly current carries Ollie down fast | Bubble stream |
| ⚓ Shipwreck | An old chest holds a map of the deep | Open treasure chest |
| 🐋 Whale Pass | A gentle whale sings to show the way to the trench | Singing whale |
| 🦑 Twilight Zone | Friendly jellyfish light the way down | Line of glowing jellyfish |
| 🐡 Deep Trench | A shy anglerfish took the pearl because it was scared of the dark. Ollie invites it to share the light, and the reef glows again | Glow Pearl and anglerfish |

**Outer Space: Bolt's Trip Home.** Bolt's rocket is too old to make it home. Bolt needs new parts along the way.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🚀 Launch Pad | Fill the fuel tank and lift off | Fuel tank |
| 🛰️ Space Station | Robot friends fix the rocket's wobbly fin | Space station |
| 🌙 Moon | Find a moon-rock battery | Flag and battery |
| 🔴 Mars | A rover friend trades a new antenna | Rover friend |
| ☄️ Asteroid Belt | Build a shield from space rocks | Shield |
| 🧊 Ice Comet | A friendly comet gives Bolt ice to cool the engine | Smiling comet |
| 🪐 Ringed Planet | Ring crystals light up the star map | Star map |
| 🌠 Star Cloud | Glowing star dust charges the rocket's lights | Sparkly star cloud |
| 🌌 Far Galaxy | Bolt lands home, and the robot family throws a party | Bolt's family waving |

**Dinosaurs: Pip Finds the Herd.** Pip hatched after the herd left for Dino Peak, so Pip follows their footprints.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🥚 Nest | Pip hatches and finds the first big footprint | Cracked egg |
| 🌱 Fern Forest | A trail of giant footprints through the ferns | Giant footprints |
| 🍓 Berry Bushes | A friendly triceratops shares berries and says the herd went this way | Triceratops friend |
| 🐊 Swamp | Snap the crocodile gives a ride across | Snap the crocodile |
| 🌧️ Rainy Hills | Rain washes the tracks away, but a pterosaur spots the herd from the sky | Pterosaur friend |
| 🌋 Volcano | Find the safe stepping stones past the rumbling volcano | Stepping stones |
| 🏜️ Canyon | Pip calls out, and a far-away roar answers | Echo lines |
| ⛰️ Lookout Rock | Pip finds the herd's resting nest of soft leaves. They're close! | Leaf nest |
| 🦕 Dino Peak | Pip finds the herd, and everyone stomps for joy | The herd |

**Jungle Safari: Mango and the Sunrise Drum.** Every morning the Sunrise Drum wakes the jungle, but its drumsticks are lost and the jungle is quiet.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🐸 River Bank | A frog has an old map to the Hidden Temple | Frog with a map |
| 🌾 Tall Grass | Find the path through the grass | Cleared path |
| 🦋 Butterfly Glade | Butterflies fly in the shape of an arrow toward the waterfall | Butterfly arrow |
| 💧 Waterfall | Hop across on stepping stones | Log bridge |
| 🦥 Sloth Hollow | A sleepy sloth lends a long vine to climb | Sloth on a vine |
| 🌴 Treetops | A toucan points the way | Toucan |
| 🏛️ Hidden Temple | The temple door opens and the golden drumsticks are inside | Open temple door |
| 🗿 Stone Stairs | Number puzzles carved in the stairs light up the way | Glowing stone steps |
| 🏔️ Mountain Top | Mango plays the drum and the whole jungle sings | The Sunrise Drum |

**Magic Rainbow: Luna and the Lost Colors.** Gloom, a lonely gray cloud, soaked up the rainbow's colors because it felt left out.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🌼 Flower Meadow | Red comes back from the poppies | Red poppies |
| 🐰 Bunny Hill | A bunny saw Gloom float by and points the way | Bunny friend |
| 🌈 Rainbow Bridge | Orange from the sunset | Orange arc |
| 💎 Crystal Cave | Green from the crystals | Green crystals |
| 🫧 Bubble Lake | Luna and the adventurer ride a big bubble up into the clouds | Big bubble |
| ☁️ Cloud Island | Blue from the sky, and the first sight of Gloom | Blue sky patch |
| ⭐ Star Garden | Yellow from the stars | Yellow stars |
| 🌙 Moonbeam Path | The kind Moon tells Luna that Gloom is lonely, not mean | Smiling moon |
| 🏰 Sky Castle | Purple, then Gloom gives back the colors and becomes part of the rainbow | Full rainbow with a smiling Gloom |

**Construction Site: Dusty Builds the Clock Tower.** The town's old clock broke, and the festival is in a few days.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🚧 Dirt Lot | Clear the rocks off the lot | Cones and a sign |
| ⛏️ Dig Site | Dig the foundation | Foundation |
| 🌉 Bridge | Build a bridge so the trucks can bring bricks | Bridge |
| 🧱 Brick Yard | Load up a big stack of bricks | Brick stack |
| 🚇 Tunnel | Dig a tunnel through the hill | Tunnel lights |
| 🛣️ Main Street | Pave a smooth road into the town square | Steamroller |
| 🏢 Tower | Stack the tower floors | Tower |
| 🎨 Paint Shop | Paint the tower bright colors and hang flags | Paint cans and flags |
| 🏗️ Crane Top | The crane lifts the new clock to the top. Festival fireworks | Clock and fireworks |

- Stories are gentle and kind: no villains who get hurt, and no scary moments without a quick reassurance.
- Every adventure uses original characters only: no licensed characters, brands or look-alikes.

## The map

The map is just as much a part of the adventure as the cutscenes.

### Layout and camera

- Each adventure's map is a large world, bigger than the screen, with its own layout (see [The six adventures](#the-six-adventures)).
- The **camera** frames the player icon's stop and the next stop. When the map opens, the camera starts on the player icon.
- The player can drag or swipe to look back over the part they've already traveled, but never past the fog.

### Stops

- Each stop shows its icon, its name, its map chip (e.g. `Doubles`) so a grown-up can see what it practices, a `10s` chip when the timer is on, and its stars.
- **Completed stops** show stars and a **rewatch** button (▶) that replays that chapter's cutscene.
- The **current stop** (the first one not yet passed) pulses, and the player icon sits on it.
- The **next stop** is visible behind a light mist and is locked.
- **Fog** hides everything past the next stop, including the final goal. The fog hides how much further the adventurer has to go. The final stop only appears once it is the next stop.
- The first stop also has a rewatch button for the opening cutscene. Once the adventure is finished, the final stop has one for the ending.
- The stop's spoken label names the fact set and its state, e.g. "Level 4, Coral Reef. Doubles Plus One. 2 stars."

### Travel

When a level is passed for the first time, after the cutscene:

1. The camera zooms out a little to show the path ahead.
2. Animated arrows run along the path from the current stop to the next one.
3. The player icon travels along the path to the new stop, with a theme travel sound.
4. The fog rolls back and the following stop appears behind the mist. When the following stop is the final one, the goal is revealed with a small fanfare.
5. The chapter's **story prop** pops onto the map at the stop just passed, with a small idle animation (bobbing, blinking, glowing).
6. The camera zooms back in on the new stop.

This takes about 3–5 seconds. Tapping skips to the end. With reduced motion, the camera cuts and the icon and fog fade instead of moving.

### Map controls

- The **adventure button** (the guide, with a small badge) opens the adventure picker.
- The **mute button**, and the **timer button** below it, work as in v1.
- **Reset progress** (with a confirmation step) resets the **current adventure**: its levels, stars, bests and unlocked cutscenes. Other adventures, the fact weights, mute, timer and the chosen adventure are kept. The confirmation names the adventure.

## Picking an adventure

- The guide button on the map opens the **adventure picker**. It is only on the map, never during a round or cutscene.
- The picker shows one large tile per adventure: its colors, guide, title and a small progress path (e.g. 3 of 9 stops lit). The current adventure is marked with a check. Tiles are much larger than 64px and work by touch or keyboard.
- A finished adventure's tile shows a **trophy** and a **rewatch ending** button.
- Tapping a tile switches to that adventure right away. The guide says hello with a typed line and a sound, and the map changes to that adventure.
- If the adventure has never been started, its **opening cutscene** plays first.
- On first launch the picker opens once, with Undersea marked. Closing it without choosing keeps Undersea and plays its opening.

## Cutscenes

### Which cutscenes

| Cutscene | When it plays | Panels | Length |
|----------|---------------|--------|--------|
| **Opening** | When an adventure is started for the first time | 3–5 | 0.5–1.5 min |
| **After level 1–8** | After the level is passed for the first time, before the map travel | 3–5 | 0.5–1.5 min |
| **Ending** | After level 9 is passed for the first time | 3–5 | 0.5–1.5 min |

- A cutscene plays automatically only the first time. Once a cutscene has been seen it is **unlocked** and can always be rewatched, from its map stop or (for the ending) the picker. Unlocks are kept until the adventure is reset.
- After the ending, the adventure is **finished**: the trophy appears on the picker, and every level can still be replayed.

### What a panel looks like

- The background is the adventure's animated scene, with a backdrop variant (e.g. the reef dimmed when the pearl is lost).
- The guide is drawn large, in a pose (idle, happy, oops, cheer, thinking, surprised).
- **Story props** enter, move and leave with simple actions: enter, exit, bounce, glow, float, spin, fade, grow.
- A **speech bubble** holds the text. Other story characters can speak too, each with their own name tag.
- Between panels there is a short **action beat** (1–3 seconds) such as the guide swimming across, a door opening, or a rocket wobbling.

### Pacing and controls

- Panels **advance automatically**. A panel stays up for its typing time plus a reading hold of 0.75 seconds per word, with a minimum of 5 seconds, plus its action beat.
- **Tap or click anywhere** (or press Space or Enter):
  - the first tap while text is typing **finishes the reveal**;
  - a tap once the text is fully shown **goes to the next panel**.
- A **Skip** button is always visible and skips the whole cutscene.
- A small progress row (dots) shows how many panels there are.
- Each cutscene has music suited to its mood (see [Music](#music)).

## Typewriter text

All text the guide or a story character says is revealed **one letter at a time**, like a typewriter, **in reading order**. That means top to bottom, left to right, and speaker by speaker. This applies to cutscenes, level intros, miss hints, results lines, the picker hello and in-round phrases.

| Where | Speed |
|-------|-------|
| Cutscenes, level intros, results lines | About 30 letters per second |
| Miss hints | About 40 letters per second |
| In-round phrases ("Awesome!") | About 60 letters per second, so they never slow play |

- Short pauses after `.`, `!`, `?` and `,` make it read naturally.
- A soft typing tick plays every few letters, pitched for each guide. It is not a voice. Mute turns it off.
- The first tap finishes the reveal. In cutscenes the next tap advances the panel (see [Pacing and controls](#pacing-and-controls)).
- Screen readers get the whole line at once, not letter by letter.
- With reduced motion the text still types, but at double speed.

## Reading level

- Text is written at a **2nd grade reading level**: short sentences, common words, and no idioms that need explaining.
- Each speech bubble is **at most 20 words** and at most 3 sentences. A panel has at most 2 bubbles.
- The story build checks the word and sentence limits (see [Story files](#story-files)).

## Round flow

1. **Level intro:** the guide gives a one-line story intro for this chapter, then explains the level's strategy with an **animated visual** (see [Strategy visuals](#strategy-visuals)). A **Start** button is available right away. On a level's first play the demo plays through once. On replays, tapping Start skips it.
2. **Countdown:** "Ready… Set… Go!", where the adventure picks the last word (e.g. "Swim!", "Blast off!", "Build!").
3. **Card:** the problem shows on a flash card. When the timer is on, a draining timer bar below it (decorated by the adventure) runs out over 10 seconds and turns green → yellow → red. When the timer is off, there is no bar.
4. **Answer input:**
   - A big on-screen number pad (0–9, backspace, ✓ check).
   - Keyboard: digits, Backspace, and Enter to submit.
   - Answers are at most 2 digits.
5. **Correct:** a happy sound, the adventure's burst, a guide reaction and a typed encouraging phrase. The next card comes after about 0.6s.
6. **Incorrect:** a gentle "oops" sound, then a **miss hint** (see [Miss hints](#miss-hints)). The tone stays encouraging and is never scolding.
7. **Timed out** (timer on only): like incorrect, with a distinct "time's up" sound, then a miss hint.
8. The timer pauses while feedback or a hint is on screen.

## Strategy visuals

Visuals and motion carry the teaching. Text is short and supports the animation. Each level intro animates its strategy on one or two example facts from the level's set. Levels 1 and 2 both use the count-on animation: 1 hop on level 1 and 2 hops on level 2.

| Strategy | Animation |
|----------|-----------|
| Count on | A number line. A marker lands on the bigger number, then hops 1 or 2 spaces with a bounce and a counting blip on each hop |
| Doubles | Two matching rows of counters slide in side by side ("twins") |
| Doubles plus one | The twins slide in for the smaller number, then one extra counter pops in with a "+1" |
| Ten-frame | A ten-frame fills with counters in two colors, one at a time. The total counts up |
| Add ten | A full ten-frame slides in next to the other number to make +10 |
| Add nine | A full ten slides in, then one counter floats away |
| Make ten | Two ten-frames. Counters hop from the smaller number to fill the first frame to 10, then the leftover counters are added |
| Pick your trick | Quick cards for all seven tricks flip by, each with its icon |

- The visuals use the adventure's colors and burst shapes (e.g. counters are bubbles undersea, stars in space).
- Visuals are drawn in code (SVG and CSS) and work with reduced motion by showing the steps one after another without movement.

## Miss hints

After an incorrect answer or a timeout:

- The **correct answer** is shown big on the card, as in v1.
- The guide shows an **animated hint for that exact fact**, using the best strategy for it. For example:
  - `7 + 8`: doubles plus one. 7 + 7 = 14, one more is 15.
  - `9 + 6`: plus nine. 10 + 6 = 16, take one away: 15.
  - `8 + 5`: make ten. Move 2 over: 10 + 3 = 13.
  - `6 + 2`: count on. Start at 6, hop, hop: 7, 8.
- Levels 1–8 use their own level's strategy when it fits the fact. Level 9 picks the best strategy for each fact, in this order: count on (has a 1 or 2) → doubles → doubles plus one → add ten (has a 10) → add nine (has a 9) → ten-frame (sum ≤ 10) → make ten.
- The hint shows a small version of that strategy's animation, plus a typed line with the steps.
- A **Got it** button continues. The hint also **advances automatically after about 6 seconds**.
- The timer stays paused during the hint, and the hint's time does not count toward answer speed.

## Encouragement and rewards

- **Guide reactions:** the guide reacts to every answer (happy, oops, cheer).
- **Encouraging phrases** rotate so they don't repeat. There is a shared set, and each adventure adds a few of its own (e.g. "Fin-tastic!", "Stellar!", "Dino-mite!"). Phrases are typed out quickly.
- **Streak celebrations** at 3, 5 and 10 correct in a row, each bigger than the last: a special sound, an animation and a streak counter.
- **Wording:** short and clear, at a 2nd grade reading level, with big fonts and icons alongside the text.

## Stars (per level, per adventure, best result kept)

| Stars | Score |
|-------|-------|
| ★ | 18/20 (passed) |
| ★★ | 19/20 |
| ★★★ | 20/20 |

## Timer toggle

Unchanged from v1. The timer is a device-wide setting that applies to every adventure.

- A **timer button** (a stopwatch icon) sits on the map, just below the mute button. It is only on the map, never during a round, so the setting can't change mid-round.
- It switches the timer **on** (the default) or **off**. When off, the stopwatch is shown crossed out and the button is greyed like the muted sound button. Its label says the state, e.g. "Timer is on. Turn timer off".
- Pressing it plays a pop and saves the choice right away, like mute.
- **Timer on:** each card gets 10 seconds, with the draining timer bar and time-outs.
- **Timer off:** there is no timer bar and no time limit, and nothing can time out. The level tag hides the seconds. Rounds count fully: passing unlocks the next level, and stars and bests are earned the same way. Answer time is still measured.

## Results screen

- The guide says a typed **results line** from the story at the top:
  - **Passed:** a story line about what was found or done, e.g. "We found the shell lantern, adventurer! Now we can see in the dark."
  - **Not passed:** a gentle in-story setback that makes it clear they can try again, e.g. "The current pushed us back a little. Let's try again, adventurer! You were so close." It is never harsh and never sounds like failure.
- The counts that matter most, shown large: **Correct**, **Timed out**, **Incorrect**. **Timed out** is left out when the round was played with the timer off.
- Stars earned, and whether the level was passed.
- **Average answer speed**, e.g. "2.8 seconds per card", counting correct answers only.
- A **New personal best!** highlight when it applies. The best is ranked by most correct, then by faster average speed.
- A **list of missed facts**: every incorrect or timed-out problem with its correct answer.
- Buttons:
  - **Continue the story**: only after a level is passed for the first time. It plays the chapter's cutscene, then goes to the map for the travel animation.
  - **Play Again**: shown first and largest when the level was not passed.
  - **Next Level**: when the next level is unlocked and its cutscene has already been seen.
  - **Map**.

## Extra practice on missed facts

Unchanged from v1. Weights are shared by all adventures, since they describe the child's facts and not a story.

- Each fact has a weight, and cards are picked at random using those weights.
- A fact's weight goes up when it is missed or times out, and goes up a little when it's answered correctly but slowly (more than 5 seconds; the same threshold applies with the timer off).
- The weight goes back down after correct, fast answers.

## Music

- Each adventure has its own instruments, key and feel (e.g. bubbly marimba undersea, synth arpeggios in space, drums and low brass for dinosaurs, flutes and hand drums in the jungle, celesta and harp for the rainbow, clanky percussion and bass for construction).
- **Tracks per adventure:**

| Track | Where | Feel |
|-------|-------|------|
| Map loop | The map | Full, adventurous, the adventure's main theme |
| Level loops (9) | During each level's round, one per level | **Light and quiet** so the player can focus: soft pads, a gentle pulse and a sparse motif, about 40% of the map volume. Each level has its own melody and tempo, and tension builds a little through the levels |
| Cutscene cues | Cutscenes, chosen per cutscene in the story file | Moods: `mystery`, `happy`, `adventure`, `tense` (mild), `triumph` |
| Results sting | Results screen | Short, upbeat when passed and warm when not |

- The music fades and crossfades between screens and never cuts off abruptly.
- Music ducks under sound effects and under the level intro's demo blips.
- Level intros, the countdown and miss hints keep the level loop playing, quietly.
- **Source:** tracks are generated in code with the Web Audio API, from note and pattern data per adventure. Audio files are allowed: any track may name an audio file (e.g. `audio/undersea/map.mp3`, stored as `public/audio/undersea/map.mp3`) to use in its place, with no code changes. If a file is missing or fails to load, the generated track plays.
- Browsers only allow audio after a tap, so music starts on the player's first tap or key press.
- The **single mute button** turns off all sound: music, effects and typing ticks.

## Sound effects

As in v1, all effects are generated in code with the Web Audio API: key-press blips, the correct chime, the incorrect "bloop", the distinct "time's up" sound, streak fanfares and the results celebration. Correct, oops and time's-up sound the same in every adventure so they stay easy to tell apart. New in v2:

- Typing ticks, pitched per guide
- A map travel sound, plus a fog-reveal shimmer
- A prop "pop" when a story prop appears on the map
- A final-goal reveal fanfare
- Strategy demo blips (a hop, a counter drop, a ten-frame fill)

## Story files

Stories live outside the code, in one Markdown file per adventure, plus one shared file for the strategy explanations:

```
stories/
  undersea.md
  space.md
  dinosaurs.md
  jungle.md
  rainbow.md
  construction.md
  strategies.md      level intro strategy lines and miss-hint templates, shared by all adventures
```

### Format

```markdown
---
adventure: undersea
title: Ollie and the Missing Glow Pearl
guide: Ollie
goal: Find the Glow Pearl and bring light back to the reef.
---

# Opening
music: mystery

## Panel
backdrop: reef-dim
pose: surprised
props: pearl-glow
action: pearl-fades

Hello, adventurer! I'm Ollie. Something is wrong on the reef tonight.

## Panel
pose: thinking
props: glow-sand

Seahorse: I saw something shiny swim that way!

Ollie: Will you help me find it, adventurer?

# Level 1
intro: The sand here glows! Let's follow the trail.
pass: We found the glowing trail!
retry: The tide washed the trail away. Let's look again, adventurer!

# After 1
music: happy
unlocks: glow-trail

## Panel
...

# Ending
music: triumph
...
```

- **Scenes:** `# Opening`, `# Level 1` … `# Level 9`, `# After 1` … `# After 8`, and `# Ending`. Every adventure file must have all of them.
- **Scene settings:** `music:` picks a cutscene mood. `unlocks:` names the map prop that appears when the scene is unlocked.
- **Panel settings:** `backdrop`, `pose`, `props` (comma-separated), `action` and `beat` (the action beat before the next panel). Each must name an id the adventure's code defines.
- **Text:** a paragraph with no speaker is the guide speaking. `Name: text` gives another character the line.
- **Level scenes** hold one-line `intro`, `pass` and `retry` lines.

### Build

- `scripts/build-stories.mjs` reads `stories/*.md` and writes `src/story/stories.gen.js`, a plain JS module the game imports. It uses Node built-ins only.
- **The generated file is not committed.** A Vite plugin (`scripts/vite-plugin-stories.mjs`) builds it whenever `npm run dev`, `npm run build` or `npm test` starts, and the dev server rebuilds it and reloads the page when a story file changes. `npm run stories` builds it by hand.
- The build **fails with a clear message** when:
  - a scene is missing;
  - a cutscene has fewer than 3 or more than 5 panels;
  - a bubble is over 20 words or 3 sentences;
  - a panel has more than 2 bubbles;
  - a cutscene's estimated length (typing + reading hold + beats) is outside 0.5–1.5 minutes;
  - a backdrop, pose, prop, action, beat or music id is unknown.
- A story error fails `npm run build` and `npm test`. In the dev server it shows in the browser and terminal, and the last good stories keep playing.

## Saving

- One anonymous progress record is saved in the browser (`localStorage`) under `mathFacts.v1`, as in v1. There are no profiles and no accounts.
- **Record version 3** holds:
  - **Per adventure:** unlocked levels, stars, personal bests, plays, unlocked cutscenes, whether the opening has been seen, and whether the adventure is finished.
  - **Shared:** fact weights, the mute setting, the timer setting and the chosen adventure.
- **Upgrading a version 2 record:** its levels move into the adventure that was selected (or Undersea if none was). Version 2 had 6 levels, so each old level's stars, best and plays carry over to the new level or levels it became:

  | Version 2 level | New levels |
  |-----------------|------------|
  | 1 Plus 1 and Plus 2 | 1 Plus 1, 2 Plus 2 |
  | 2 Sums to 10 | 5 Sums to 10 |
  | 3 Doubles and Near Doubles | 3 Doubles, 4 Doubles Plus One |
  | 4 Plus 9 and Plus 10 | 6 Plus 10, 7 Plus 9 |
  | 5 Bridge Ten | 8 Bridge Ten |
  | 6 All Mixed | 9 All Mixed |

  Levels unlock in order up to the first new level that isn't passed, and the player icon stands there. Stars and bests on passed levels further along are kept and show once the player reaches them. The opening and the cutscenes for the passed levels before the player icon are marked as unlocked, so they can be rewatched but don't auto-play. If all nine levels are passed, the adventure is marked finished and its ending is unlocked. Weights, mute, timer and the chosen adventure carry over.
- A **version 1** record keeps its weights, mute setting and theme, as before, and its levels, stars and bests are cleared.

## Look and feel

- The scene, colors, guide, map and music come from the current adventure.
- Lots of motion: cards flip or slide in, answers pop and bounce, the map camera glides, props bob and glow, and strategy visuals animate step by step.
- Respects the system's `prefers-reduced-motion` setting: camera moves become cuts, travel becomes fades, and visuals show their steps one after another without movement.
- **Large touch targets** of at least 64px, and **big fonts**.
- Feedback never relies on red/green color alone. It always pairs color with an icon and a sound.
- Text contrast stays readable (WCAG AA for large text) in every adventure, including in speech bubbles over scenes.

## Code layout

- `src/` holds the game: `main.js` (screens and flow), `game/` (facts, levels, rounds, weights, saving, strategies, pacing), `ui/` (map, cutscenes, typewriter, strategy visuals, icons), `audio/` (sound effects, music), `story/` (story kit, phrases, generated stories), `themes/` (one module and one stylesheet per adventure, plus the registry and scene helpers) and `styles/` (shared stylesheet).
- `stories/` holds the story files, `scripts/` the story build, `tests/unit/` the unit tests and `tests/e2e/` the browser smoke tests.
- Each adventure is a code module (`src/themes/<id>.js`) plus a stylesheet (`src/themes/<id>.css`). On top of the v1 theme fields, it defines the guide's name and extra poses, the player icon, the map layout (stop positions and path), story props, backdrops, actions and beats, and its music data.
- Story text comes only from `src/story/stories.gen.js`. The code contains no story lines.
- All art is drawn in code (inline SVG and CSS). Map stop icons are emoji.
- Adding an adventure means writing its theme module, stylesheet and story file, then registering it. Tests check that every adventure provides what the game needs and that every id its story uses exists.

## Tech and hosting

- Plain HTML, CSS and JavaScript (ES modules), with no framework and no runtime dependencies. npm packages are development tools only:
  - **Vite**: dev server and production build (bundled, minified, hashed files in `dist/`), plus the story build (see [Build](#build));
  - **Vitest**: unit tests; **Playwright**: browser smoke tests, run locally only;
  - **Biome**: lint and formatting; **TypeScript**: type checks the JavaScript (`checkJs`, types from JSDoc, no `.ts` files).
- **CI:** GitHub Actions runs the lint, type check, unit tests and build on every push and pull request.
- **Hosting:** the workflow can deploy `dist/` to **GitHub Pages** on pushes to the default branch. It is off for now (the repository variable `DEPLOY_PAGES` turns it on), and the game runs locally with `npm run dev` or `npm run preview`.
- The build uses relative paths, so the game works both at `<user>.github.io/<repo>/` and on a local server.
- Optional audio files live in `public/` and are copied into the build as they are.
- Fonts are system fonts or one self-hosted web font. Optional audio files are self-hosted. There are no outside requests (no CDNs, analytics or tracking).

## Out of scope for v2

- Subtraction, multiplication and division
- Player profiles or accounts
- Voice narration
- A separate music toggle (one mute button covers everything)
- A hint button during cards
- Teacher or parent dashboard
- Adventures beyond the six, unlockable adventures, and custom or user-made adventures
