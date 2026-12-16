# Math Facts Adventures (v4 Spec)

An animated math adventure game for kids around **age 8 (grade 2)** to practice addition facts. It runs in a web browser and as a desktop app. Every graphic is SVG, so it looks the same on every screen. It opens on a **title screen** where a player starts a new game or loads one of four **save files**. A new game starts with picking one of twelve **adventures**. Each adventure has its own short story, its own guide character, its own map and its own music. There are two kinds of adventure:

- **Story adventures** (six: undersea, outer space, dinosaurs and more). Their levels are **flash-card rounds**.
- **Racing adventures** (six: a race car, a speedboat, a snowboard and more). Their levels are **races**: an arcade-style race where the equation rides on the player's vehicle, rows of answers come down the road, and the player steers left and right into the correct answer (see [Races](#races)).

The player reaches the story's goal by completing its levels. Along the way, timed **bonus quests** branch off the map as mini stories of their own. The math is the same in every adventure.

The guide talks to the player in typed-out text (there is no voice) and calls them **"adventurer"**. Before each level, the guide explains the level and shows a helpful way to think about the problems. Short cutscenes play between levels, with longer ones at the start and end of each adventure.

## What changed from v3

v4 adds a second way to play. Everything from v3 stays the same for the six story adventures.

| Area | v3 | v4 |
|------|----|----|
| Adventures | Six, all flash cards | **Twelve**: the six story adventures, plus **six racing adventures** (see [The six racing adventures](#the-six-racing-adventures)) |
| Game types | Flash cards only | Flash cards in story adventures, **races** in racing adventures (see [Races](#races)) |
| Answering | Type the answer on a number pad | In a race: **steer** into one of **3 lanes**, each holding an answer |
| Scoring | Stars (1–3) | Story adventures keep stars. Racing adventures give a **race place and trophy**: 1st (gold), 2nd (silver) or 3rd (bronze). Without a trophy, the next stop stays locked (see [Trophies](#trophies)) |
| Picker | Six tiles | Twelve tiles in two groups: **Story adventures** and **Racing adventures** |
| Progress | 126 stops | **252 stops** (12 adventures × 21 stops) |
| Saving | Record version 4 | **Record version 5** adds the racing adventures to every save (see [Saving](#saving)) |

## What changed from v2 to v3

v3 changes how the game is drawn and where it runs. The game itself plays the same as in v2.

| Area | v2 | v3 |
|------|----|----|
| Graphics | Scenes drawn in SVG and CSS, but map stop, quest and button icons were emoji and symbol characters | **Every graphic is SVG.** Icons are SVG files drawn for the game. There are no emoji, symbol characters or raster images in the game (see [Graphics](#graphics)) |
| Files | Optional audio files in `public/` | **All non-code files** (icons, the app icon, audio and fonts) live in `assets/` |
| Platforms | A web page | A web page that can be **installed and played offline**, and a **Linux desktop app** built with **Tauri 2** (see [Platforms](#platforms)) |
| Desktop | None | A **Quit** button, a **Fullscreen** switch, and a window that remembers its size and position |
| Story files | Quest icons were emoji (`icon: 🏁`) | Quest icons name an SVG icon (`icon: race-flag`) |
| Testing | Smoke tests in Chromium | Smoke tests in Chromium, Firefox and WebKit |

## What changed from v1 to v2

| Area | v1 | v2 |
|------|----|----|
| Audience | K–2, ages 5–8 | About age 8, grade 2 reading level |
| Levels | 6 levels, some mixing two strategies | **9 levels**, one strategy each: +1 and +2, doubles and doubles plus one, and +10 and +9 become separate levels |
| Themes | Skins that only change the look | **Adventures**: a story, guide, map layout, music and progress of their own |
| Progress | Shared across themes | **Tracked per adventure**, inside each save file. Fact weights are shared by a save's adventures. |
| Start | Straight to the map | A **title screen** with New Game, Load and Settings |
| Saves | One anonymous record | **Four save files**, each with a preset name and a progress percentage |
| Timer | 10s per card, with an on/off toggle | Story levels are **untimed**. Only the **bonus quest** stops are timed (10s, 6s, 3s per card). The toggle is gone |
| Bonus | None | **Four bonus quests** per adventure. Each one is three timed stops with mini cutscenes of its own |
| Settings | Mute and timer buttons on the map | A **settings screen** (music on/off, sound effects on/off) that opens from the title screen, the map and a pause menu, plus a quick mute button |
| Map | Same layout in every theme, all stops visible | Different layout per adventure, fog of war, a moving player icon, camera travel, story props that appear as you play |
| Level start | Countdown only | Guide intro with an animated strategy explanation, then the countdown |
| A miss | Correct answer shown for 1.5s | Animated strategy hint for that fact |
| Story | None | Opening, between-level and ending cutscenes, which can be rewatched |
| Text | Appears all at once | Typewriter reveal, in reading order |
| Music | None | Map, level and cutscene music for each adventure |
| Build | No build step | Vite bundles the game into `dist/`; the Markdown stories compile into a JS module as part of the build |

## Scope

- **v4 still covers addition only.** Subtraction, multiplication and division are planned for later versions. The level system should still be built so new operations can be added later as more level groups.
- It runs from the same code in two ways (see [Platforms](#platforms)):
  - in a **web browser** on a laptop, Chromebook or tablet, where it can also be installed and played offline;
  - as a **desktop app on Linux**.
- Touch, mouse and keyboard all work.
- **Phones are not supported.** Neither are Windows or macOS desktop apps or app stores yet. The game should still be built so these can be added later (see [Later: app stores](#later-app-stores)).

## Title screen

- The game **always starts here**. It shows the title, *Math Facts Adventures*, over a gently animated scene where the twelve guides take turns waving. Title music starts on the first tap or key press (see [Music](#music)).
- It has three big buttons: **New Game**, **Load** and **Settings**.
- In the desktop app, a fourth button, **Quit**, sits below them. It is smaller than the other three, but still at least 64px. It closes the app straight away with no confirmation, since progress is already saved. In the browser there is no Quit button.
- When every save slot is empty, **Load** is greyed out and says "No saved games yet".
- Tab or the arrow keys move between buttons, and Enter picks one.

## Save files

There are **four save slots**. Each used slot holds one player's game: a name, all twelve adventures with their own progress, and the player's fact weights. Settings belong to the device, not to a save (see [Settings and pause](#settings-and-pause)).

### Load

- The Load screen shows the four slots as large tiles. A used slot shows its **avatar**, its **name**, its **progress percentage** with a small progress bar, and the icon of the adventure played last. An empty slot says "Empty" and can't be picked.
- Tapping a used slot opens the map of the adventure played last, with the camera on the player icon.
- Each used slot has a **delete** button. Its confirmation names the save, e.g. "Delete Captain Comet? This can't be undone."
- A **Back** button returns to the title screen.

### New Game

1. **Pick a slot.** The four slots are shown, with "New" on empty ones. Picking a used slot asks for confirmation first and names the save it replaces.
2. **Pick a name.** A grid of preset names, each with an avatar (see [Names](#names)). A name already used by another save is shown as taken.
3. **Pick an adventure.** The [adventure picker](#picking-an-adventure) shows all twelve adventures, none started.
4. The adventure's **opening cutscene** plays, then the map opens.

- Each step has a **Back** button to the step before. Backing out of step 1 returns to the title screen.
- Nothing is saved, and nothing is replaced, until an adventure is picked in step 3.

### Names

- Names come from a list of about 12 presets. Each preset has an avatar drawn in code. Players never type a name, so a save holds no personal information.
- The presets are original and kid-friendly, and fit no single adventure: Captain Comet, Brave Bear, Rocket Fox, Sunny Owl, Bubble Cat, Thunder Pup, Pebble Penguin, Ziggy Zebra, Maple Moose, Coral Crab, Super Sprout, Speedy Snail.
- The guide still calls the player "adventurer".

### Progress percentage

- The percentage counts the **stops passed** in the save, across all twelve adventures. That is 9 levels plus 12 bonus stops per adventure, or **252 stops** in total. A race stop counts as passed once it has earned a trophy.
- It is rounded to the nearest whole number. It shows 1% once any stop is passed, and 100% only when every stop is passed.

## Settings and pause

### Settings screen

- **Settings** opens from the title screen, from the gear button on the map, and from the pause menu.
- It holds two big on/off switches, each with an icon and a word for its state:
  - **Music**: map, level, quest, cutscene and title music.
  - **Sound effects**: every other sound, including typing ticks and strategy demo blips.
- In the desktop app there is a third switch, **Fullscreen** (see [Desktop app](#desktop-app-linux)). The browser has no Fullscreen switch.
- A change plays a pop (when effects are on) and is saved right away.
- When settings are opened during a game (from the map or the pause menu), they also show **Reset this adventure**, with a confirmation step that names the adventure and the save. It resets the current adventure in the current save: its levels, quest stops, stars, bests and unlocked cutscenes. Other adventures, the save's fact weights, and the device settings are kept.
- Settings belong to the device and are shared by all four saves.
- **Back** returns to the screen that opened settings.

### Quick mute

- A **quick mute button** sits on the map and on the round screen. It silences all sound at once without changing the settings switches. Pressing it again brings back whatever the switches allow.
- Its label says its state, e.g. "Sound is on. Mute all sound". It is saved right away.

### Pause

- A **pause button** is on screen during a level or quest stop: in the intro, the countdown, on cards and during a race. Escape also opens it.
- The **pause menu** has **Resume**, **Settings** and **Back to map**.
- While paused, everything stops. On a bonus stop the card's timer stops and the card is hidden until play resumes. In a race the road, the answer row and the rivals freeze, and the row's answers and the vehicle's equation are hidden until play resumes. A short "Ready… Go!" plays before the road moves again.
- **Back to map** drops the round. It isn't scored and doesn't count as a play.
- Cutscenes have no pause. They keep their Skip button.

## Facts

Unchanged from v1, except that a level with fewer than 20 facts can repeat a fact in a round.

- The facts are **1–10 + 1–10**: 100 facts, largest sum 20 (10+10).
- There are no zeros.
- Each level draws from its own **fact set**, a part of these 100 facts chosen by addition strategy (see [Levels](#levels)).
- Order matters: 3+5 and 5+3 count as different facts.
- A fact appears at most once per round, unless the level's set has fewer than 20 facts (see [Levels](#levels)).
- Problems are shown horizontally, e.g. `7 + 8 = ?`. In a race the equation is shown on the vehicle as `7 + 8`.

## Levels

There are 9 levels in every adventure, story and racing alike, in the same order and with the same fact sets. A level unlocks when the one before it in **the same adventure** is passed (in a racing adventure, when it has earned a trophy). Each level is one **chapter** of the adventure's story and one stop on its map's main path. The map also has [bonus quest](#bonus-quests) stops on branches off the main path.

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
- **No time limit:** story levels are not timed. There is no timer bar and nothing can time out. Answer time is still measured (see [Timer](#timer)). In a racing adventure's levels, rows come down the road at a slow, steady pace instead (see [Row speed](#row-speed)).
- A round is **20 cards**. A race is **20 answer rows**, drawn the same way.
- **To pass, get at least 90% right** (18 of 20 correct). Wrong answers and timeouts both count against the score. In a race this is the same as finishing in 3rd place or better (see [Trophies](#trophies)).
- Players can replay any unlocked level in an adventure.

## Bonus quests

Each adventure has four **bonus quests**: side trips that branch off the main path. A quest is a mini story with **three stops**, and every stop is a timed round. The stops get harder along the branch: **10 seconds** per card at the first stop, **6 seconds** at the second and **3 seconds** at the third. Bonus stops are the only timed rounds in the game.

| Quest | Branches off after | Fact set | Facts | Strategies |
|-------|--------------------|----------|-------|------------|
| 1 | Level 2 (Plus 2) | Plus 1 and Plus 2 together | 36 | Count on |
| 2 | Level 4 (Doubles Plus One) | Doubles and Doubles Plus One together | 28 | Doubles, doubles plus one |
| 3 | Level 7 (Plus 9) | Plus 10 and Plus 9 together | 36 | Add ten, add nine |
| 4 | Level 9 (All Mixed) | **Random**: each play draws one of the nine level fact sets | 10–100 | That set's strategy |

- **Unlocking:** a quest's first stop unlocks when the level it branches from is passed. Each quest stop unlocks the next one (10s → 6s → 3s). Quests never block the main path, and the story never waits for a quest.
- **Rounds** work like story levels: 20 cards, pass with 18 of 20, 1–3 stars, personal bests and replays. Wrong answers and time-outs both count against the score. The small-set repeat rule applies.
- **Quest 4's fact set** is drawn when the stop's intro opens, and it is never the same set twice in a row. The intro names it, e.g. "This time it's Doubles!", and shows its map chip. Bests are kept per stop, whatever set was drawn.
- **Intro demos:** quests 1–3 show a quick demo of both their strategies (e.g. a 1-hop and a 2-hop count on). Quest 4 shows the drawn set's strategy. Start is available right away, as on story levels.
- **Miss hints:** quests 1–3 use whichever of their strategies fits the fact. Quest 4 follows the rule of the level whose set was drawn.
- **Story:** each quest has an **opening cutscene** and an **ending cutscene** (see [Cutscenes](#cutscenes)), plus intro, pass and retry lines for each stop. Finishing a quest puts its **quest prop** on the map where the branch leaves the main path.
- Quest stops count toward the save's [progress percentage](#progress-percentage).
- **In racing adventures** the quests are races too. The stop times become the time a row takes to come down the road: **10, 6 and 3 seconds** per row (see [Row speed](#row-speed)). Each stop earns a trophy, and the next stop unlocks with any trophy. The intro demos are the same as above. There are no miss hints during a race (see [Race flow](#race-flow)).

## Adventures

The player picks an adventure. Each one is a self-contained story with a goal, and finishing all nine levels reaches that goal. There are six **story adventures**, whose levels are flash cards, and six **racing adventures**, whose levels are [races](#races). Each adventure has:

- A **guide**: the adventure's mascot, with a name. The guide does all the talking and calls the player "adventurer".
- A **player icon** that fits the adventure. It marks where the player is on the map. The player is never drawn as a character.
- A **map** with its own layout (see [The map](#the-map)).
- An **animated background scene**, a **color palette**, a countdown "go" word, a correct-answer **burst**, a big-celebration **parade**, a **timer bar decoration**, encouraging **phrases** and a **sound flavor**, all as in v1.
- **Story props**: small drawn objects and characters (a seahorse, a shell lantern, a rocket part). They appear in cutscenes and are unlocked onto the map as the story moves forward.
- **Music**: a map loop, one loop per level, and cutscene cues (see [Music](#music)).
- **Bonus quests**: four mini stories, each with its own name, map icon, branch path and quest prop (see [Bonus quests](#bonus-quests)).
- **Story text**: cutscenes, level and quest intro lines, and pass, retry and results lines. These live in a Markdown file (see [Story files](#story-files)).

A racing adventure also has (see [Races](#races)):

- A **vehicle**: the player's vehicle in a race, which carries the equation. The map's player icon is a small version of it.
- Three **rivals**: friendly racers with names, each with a vehicle of their own. They race alongside the player and appear in the story.
- An **answer marker**: what each answer is drawn on as it comes down the road (cone gates, buoys, slalom flags and so on).
- A **road scene**: the scrolling track, river, slope, sky lane, path or rails, with 3 lanes and scenery along the sides.
- A **finish line** and a **podium** scene for the results screen.

In place of the timer bar decoration, a racing adventure decorates the **speedometer** and the **place badge**.

### The six story adventures

| Adventure | Guide | Player icon | Goal | Map layout |
|-----------|-------|-------------|------|------------|
| **Undersea**: *Ollie and the Missing Glow Pearl* (default) | Ollie the octopus | A little yellow submarine | Find the Glow Pearl and bring light back to the reef | A dive **downward**: the path zigzags from the sunny surface down into the dark trench, and the water darkens with depth |
| **Outer Space**: *Bolt's Trip Home* | Bolt the robot astronaut | A rocket | Fix up Bolt's rocket and fly Bolt home to the Far Galaxy | A **spiral outward** from Earth along a dotted orbit trail, past planets and stars |
| **Dinosaurs**: *Pip Finds the Herd* | Pip the baby dinosaur | A dino footprint | Follow the herd's tracks and find Pip's family on Dino Peak | A trail running **left to right** over hills, down into a swamp, past a volcano, then switchbacks **up** the peak |
| **Jungle Safari**: *Mango and the Sunrise Drum* | Mango the monkey | A compass | Find the lost drumsticks and play the Sunrise Drum so the jungle sings again | A **climb upward**: from the river at the bottom, up vines and past the waterfall into the treetops, then up stone stairs to the mountain |
| **Magic Rainbow**: *Luna and the Lost Colors* | Luna the unicorn | A glowing star | Collect the rainbow's six lost colors and paint the rainbow again | **Floating islands** in the clouds, joined by rainbow arcs that gain color as you go |
| **Construction Site**: *Dusty Builds the Clock Tower* | Dusty the dump truck | A hard hat | Build the town a new clock tower before the big festival | A **top-down town map**: roads with right-angle turns, a river crossing and a hill, ending at the town square |

### Story outlines

The emoji in these tables only say what each stop's or quest's icon shows. In the game every icon is an SVG drawn for it (see [Graphics](#graphics)).

Each chapter matches one stop. "Map prop" is what appears on the map at that stop after the chapter is passed. Each adventure's bonus quests are listed under its chapters. A quest's prop appears where its branch leaves the main path once the quest is finished. The quests are races and hurry-up games, which suits their timed rounds. Full scripts live in the story files.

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🏁 Seahorse Race | Kelp Forest | The seahorse friend challenges Ollie to a race through the kelp | Finish-line kelp flags |
| 🦀 Shell Sort | Coral Reef | Help the crabs gather their shells before the tide turns | Shell pile |
| 🎵 Echo Song | Whale Pass | Catch the whale's echo notes before they fade | Floating note bubbles |
| ✨ Glow Relay | Deep Trench | The anglerfish and friends carry the pearl's light to every corner of the reef | Glowing reef lights |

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 📦 Docking Drill | Space Station | Help the robot friends dock the supply pods in time | Docked supply pods |
| 🏁 Rover Rally | Mars | Race the rover friend across the red dunes | Rally flag |
| 💎 Crystal Catch | Ringed Planet | Catch the spinning ring crystals before they drift away | Crystal stack |
| 🌠 Star Shower | Far Galaxy | Light up shooting stars for the robot family's party | Shooting stars |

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 💨 Dragonfly Dash | Fern Forest | Chase the quick dragonflies through the ferns | Dragonflies |
| 🪷 Lily Pad Hop | Swamp | Snap shows Pip how to hop the lily pads before they sink | Lily pads |
| 📣 Echo Game | Canyon | Call back to the canyon's echoes, faster and faster | Echo rocks |
| 💃 Stomp Dance | Dino Peak | Keep the beat for the herd's welcome-home dance | Dance circle |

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🫙 Firefly Round-Up | Tall Grass | Gather the fireflies before the sun goes down | Firefly jar |
| 🛶 Raft Run | Waterfall | Ride a raft down the rapids below the falls | Raft |
| 🔆 Tile Trail | Hidden Temple | Step on the glowing tiles before they flip back | Glowing tiles |
| 🥁 Drum Circle | Mountain Top | Each jungle animal plays a beat, and Mango keeps up | Drum circle |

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🥕 Bunny Hop Race | Bunny Hill | Race the bunny friend down the hill | Carrot finish line |
| 🔔 Crystal Chimes | Crystal Cave | Ring the crystal chimes before their song fades | Crystal chimes |
| 🧺 Wish Catch | Star Garden | Catch the falling wish stars in a basket | Basket of stars |
| 🎨 Cloud Painting | Sky Castle | Luna and Gloom paint the clouds every color | Painted clouds |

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

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| ☔ Rain Race | Dig Site | Cover the dig site before the rain comes | Tarp over the dig |
| 🧱 Brick Tower Challenge | Brick Yard | Stack the tallest brick tower before the whistle | Tall brick stack |
| 🛗 Elevator Express | Tower | Bring supplies to every floor in a hurry | Elevator |
| 💡 Festival Lights | Crane Top | Hang the festival lights before dark | String lights |

- Stories are gentle and kind: no villains who get hurt, and no scary moments without a quick reassurance.
- Every adventure uses original characters only: no licensed characters, brands or look-alikes.

### The six racing adventures

| Adventure | Guide | Vehicle (player icon) | Rivals | Answer marker | Go word | Goal | Map layout |
|-----------|-------|-----------------------|--------|---------------|---------|------|------------|
| **Speedway**: *Zip and the Sunset Cup* | Zip the jackrabbit | A little red race car | Tilly the tortoise (dune buggy), Gus the gecko (go-kart), Hoot the burrowing owl (rally car) | Cone gates with number signs | "Vroom!" | Race across the desert and win the Sunset Cup at the Sunset Speedway | A desert highway that curls in a big **S** across the map, past mesas and cactus, to the speedway stadium |
| **River Run**: *Splash and the Lantern Festival* | Splash the otter | A small speedboat | Dot the duck (paddle boat), Fern the frog (lily-pad raft), Bramble the beaver (log canoe) | Floating buoys | "Splash!" | Carry the Sun Lantern down the river to the bay before the Lantern Festival starts | A river that winds from the hills at the **top left** to the bay at the **bottom right**, splitting around islands |
| **Snowy Slopes**: *Flurry's Big Downhill* | Flurry the arctic fox | A snowboard | Hazel the hare (skis), Moe the moose (toboggan), Pocket the penguin (sled) | Slalom flags | "Shred!" | Snowboard down the mountain with a snow globe gift for Grandma Fox's birthday | Ski-trail **switchbacks down** from the summit, through pine woods and an ice cave, to the cabin in the valley |
| **Balloon Flight**: *Breeze and the Flower Seeds* | Breeze the goose | A hot-air balloon | Mitzi the mouse (teacup balloon), Acorn the squirrel (leaf glider), Ribbit the frog (bubble balloon) | Fluffy clouds | "Up, up!" | Fly magic flower seeds across the land so the Bare Hill can bloom | A bird's-eye **patchwork countryside**. A dotted wind trail swoops in big loops over fields, a lake, a town and a forest |
| **Park Ride**: *Rocco and the Park Party* | Rocco the raccoon | A BMX bike | Sprocket the squirrel (scooter), Coo the pigeon (roller skates), Biscuit the puppy (skateboard) | Park signs on little ramps | "Pedal!" | Ride around the city park inviting everyone to the summer Park Party | A bike trail that **spirals inward** around a big city park, over bridges and past a pond, to the bandstand in the middle |
| **Valley Railway**: *Clover and the Harvest Express* | Clover the badger | A little steam engine | Billy the goat (freight engine), Maple the cow (milk train), Dash the hedgehog (handcar) | Track signals | "All aboard!" | Gather the harvest from every farm and bring it to the Harvest Fair | A rail line through a farm valley: it runs beside the river, loops through a spiral tunnel and crosses a tall trestle to the fair |

- Rivals are friends. They cheer, wave and say kind things when they pass the player or are passed. Nobody crashes, and nobody is mean about winning.
- In the railway race the 3 lanes are 3 parallel tracks, and a lane change is a track switch. In the balloon race the lanes are 3 wind lanes. Every other race uses 3 lanes of its road, river, slope or path.

### Racing story outlines

As in [Story outlines](#story-outlines), the emoji only say what each icon shows.

**Speedway: Zip and the Sunset Cup.** Zip has dreamed of racing in the Sunset Cup. To get there, Zip must race across the whole desert.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🏁 Garage Town | Zip finds Grandpa's old race car under a dusty cover and fixes it up | Shiny race car in the garage |
| 🌵 Cactus Curve | Zip learns to steer around the twisty cactus curves | Cactus with a racing flag |
| 🏜️ Dune Drift | Tilly the tortoise rolls up in a dune buggy and joins the race | Tilly's dune buggy |
| 🪨 Red Rock Canyon | Gus the gecko shows a safe path through the canyon | Canyon arch |
| ⛽ Oasis Pit Stop | A meerkat pit crew tunes up the car | Meerkat pit crew |
| 🌪️ Dust Devil Flats | A swirl of wind blows the race map away. Hoot the owl catches it | Hoot holding the map |
| 🌙 Night Run | The racers drive under the stars with their headlights on | Headlights and stars |
| 🌉 Mesa Bridge | A long bridge across the canyon leads to the speedway | Mesa bridge |
| 🏆 Sunset Speedway | Zip races in the Sunset Cup. Win or not, all the friends cheer at the finish | The Sunset Cup and friends |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🔧 Pit Stop Dash | Cactus Curve | Help the crew change the tires before the whistle | Tire stack |
| 🦎 Gecko Grand Prix | Red Rock Canyon | Race Gus through the canyon's twisty paths | Gecko flags |
| 🌠 Starlight Sprint | Night Run | Race to the lookout in time for the shooting stars | Shooting-star banner |
| 🎉 Victory Lap | Sunset Speedway | Drive a lap for the cheering crowd | Confetti grandstand |

**River Run: Splash and the Lantern Festival.** The river village holds a Lantern Festival at the bay, but the Sun Lantern that starts it is far up the river.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🏠 Otter Dock | Splash gets the Sun Lantern and a speedy little boat | Lantern on the dock |
| 🪵 Log Rapids | Bubbly rapids, with logs to steer around | Splashing rapids |
| 🦆 Duck Pond | Dot the duck joins the trip in a paddle boat | Dot's paddle boat |
| 🌸 Lily Lagoon | Fern the frog shows the way through the lily pads | Fern on a lily pad |
| 🦫 Beaver Dam | Bramble the beaver opens a gate in the dam | Dam with an open gate |
| 🌫️ Misty Marsh | Fireflies light the way through the mist | Fireflies |
| 💦 Big Falls | A gentle water slide runs beside the falls | Rainbow spray over the falls |
| ⚙️ Old Mill | The mill's water wheel turns and waves them on | Turning water wheel |
| 🏮 Lantern Bay | Splash lights the Sun Lantern and the whole bay glows | Glowing lanterns on the water |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🐟 Fish Race | Log Rapids | Race the leaping silver fish through the rapids | Leaping fish |
| 🐸 Frog Relay | Lily Lagoon | Carry a message from frog to frog across the lagoon | Frog flag poles |
| 🌊 Falls Whoosh | Big Falls | Zoom down the water slide again and again | Splash ring |
| 🛶 Lantern Parade | Lantern Bay | Light every lantern boat in the festival parade | Lantern boats |

**Snowy Slopes: Flurry's Big Downhill.** It is Grandma Fox's birthday. Flurry has a snow globe gift and a long way down the mountain to her cabin.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🏔️ Summit | Flurry packs the snow globe and waxes the board | Snow globe |
| ❄️ Powder Bowl | The first soft, fluffy run | Snow angel |
| 🌲 Pine Woods | Hazel the hare skis up and joins in | Hazel on skis |
| 🧊 Ice Cave | Icicles ring like bells as they ride through | Sparkling icicles |
| 🚡 Chairlift | A friendly marmot gives them a lift over the gap | Chairlift |
| 🌨️ Snowfall Ridge | Big snowflakes hide the trail. Moe the moose's red scarf shows the way | Moe in a red scarf |
| 🛷 Sled Hill | Pocket the penguin zooms by on a sled | Pocket's sled |
| 🧣 Frozen Pond | Careful gliding over the frozen pond | Skating ducks |
| 🏡 Cozy Cabin | Grandma Fox opens the gift, and everyone has cake | Cabin with balloons |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| ⛷️ Slalom Sprint | Powder Bowl | Weave through the flags before the bell | Slalom flags |
| 💎 Icicle Run | Ice Cave | Race through the cave before the icicle song ends | Ice arch |
| 🐧 Penguin Slide | Sled Hill | Race Pocket and the penguins down the sled run | Penguin podium |
| 🧁 Cupcake Delivery | Cozy Cabin | Bring birthday cupcakes to every cabin in the valley | Cupcake tower |

**Balloon Flight: Breeze and the Flower Seeds.** The Bare Hill has no flowers at all. Breeze has a bag of magic seeds and a balloon to fly them there.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🌾 Farm Field | Breeze fills the balloon and loads the seed bag | Basket with a seed bag |
| 🌀 Windmill | The windmill's breeze gives the balloon a push | Windmill |
| 🌻 Sunflower Patch | The sunflowers all point the way | Sunflowers |
| 🏞️ Mirror Lake | A flock of geese shows Breeze the best wind | Flock of geese |
| 🏘️ Rooftop Town | Children wave their kites from the rooftops | Kites |
| 🌳 Tall Forest | Mitzi the mouse invites them to rest in a treehouse | Treehouse |
| 🌧️ Little Rain Cloud | A small rain cloud wants to help, and floats along | Little rain cloud |
| 🌙 Moonlit Sky | The moon lights the way at night | Smiling moon |
| ⛰️ Bare Hill | Breeze plants the seeds, the rain cloud waters them, and the hill blooms | Hill covered in flowers |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🪁 Kite Chase | Windmill | Catch up with a runaway kite | Kite tails |
| 🪶 Goose Glide | Mirror Lake | Keep up with the flock as it glides over the lake | Floating feathers |
| 💧 Raindrop Race | Little Rain Cloud | Race the raindrops to the thirsty fields | Puddle with ripples |
| 🌼 Bloom Parade | Bare Hill | Fly over every new flower patch as it blooms | Flower garlands |

**Park Ride: Rocco and the Park Party.** Today is the summer Park Party, and Rocco has a basket of invitations to hand out.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🚲 Bike Shop | Rocco pumps up the tires and grabs the invitations | Bike pump |
| ⛲ Fountain Plaza | The first invitation goes to the fountain friends | Fountain |
| 🐿️ Acorn Grove | Sprocket the squirrel scoots up and joins the ride | Sprocket's scooter |
| 🛝 Playground | Kids on the slide say they'll come | Slide |
| 🌉 Stone Bridge | Coo the pigeon skates across the bridge with them | Coo on roller skates |
| 🌷 Flower Garden | A hedgehog gardener gives flowers for the party | Hedgehog with flowers |
| 🍦 Ice Cream Cart | The ice cream cart will bring treats | Ice cream cart |
| 🛹 Skate Ramps | Biscuit the puppy rolls in on a skateboard | Skate ramps |
| 🎪 Bandstand | Everyone comes, the band plays, and the party starts | Bandstand with balloons |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🔔 Bell Relay | Fountain Plaza | Ring the bike bell at every corner of the plaza | Bells |
| 🍂 Leaf Chase | Playground | Ride through the leaf piles before the wind blows them away | Leaf pile |
| 🍨 Scoop Sprint | Ice Cream Cart | Deliver ice cream before it melts | Giant cone |
| 🎈 Balloon Lap | Bandstand | Ride a lap of the park with party balloons | Balloon arch |

**Valley Railway: Clover and the Harvest Express.** The Harvest Fair is tomorrow, and the farms along the valley line need a train to carry their harvest.

| Stop | Chapter | Map prop |
|------|---------|----------|
| 🚂 Engine Shed | Clover fires up the little steam engine | Engine shed with puffs of steam |
| 🍎 Apple Orchard | Crates of red apples are loaded on | Apple crates |
| 🐐 Goat Hills | Billy the goat's freight train races alongside | Billy's freight train |
| 🌽 Corn Fields | Tall corn is loaded, and Maple the cow's milk train joins | Corn wagon |
| 🌀 Spiral Tunnel | The track loops inside the mountain, lit by lamps | Tunnel with a lit lamp |
| 🍯 Honey Farm | The bees share jars of honey | Beehive |
| 🌉 Tall Trestle | A high bridge over the valley | Trestle bridge |
| 🎃 Pumpkin Patch | Dash the hedgehog helps load the biggest pumpkin | Giant pumpkin |
| 🎡 Harvest Fair | The train pulls into the fair, and the Ferris wheel lights up | Ferris wheel |

| Quest | Branches at | Mini story | Quest prop |
|-------|-------------|------------|------------|
| 🧺 Apple Pick-Up | Apple Orchard | Pick up apple baskets at every stop down the line | Apple basket |
| 🌽 Corn Maze Run | Corn Fields | Race the rails around the corn maze | Maze sign |
| 🐝 Bee Line | Honey Farm | Follow the bees from hive to hive | Honey jars |
| 🎠 Fair Express | Harvest Fair | Give everyone a ride around the fair | Carousel |

- The racing stories follow the same rules: gentle, kind, original characters only.
- A race the player doesn't win is still part of the story. The results lines and cutscenes never treat 2nd or 3rd place as bad (see [Results screen](#results-screen)).

## The map

The map is just as much a part of the adventure as the cutscenes.

### Layout and camera

- Each adventure's map is a large world, bigger than the screen, with its own layout (see [The six story adventures](#the-six-story-adventures) and [The six racing adventures](#the-six-racing-adventures)).
- The **camera** frames the player icon's stop and the next stop. When the map opens, the camera starts on the player icon.
- The player can drag or swipe to look back over the part they've already traveled, but never past the fog.

### Stops

- Each stop shows its icon, its name, its map chip (e.g. `Doubles`) so a grown-up can see what it practices, and its stars (in a racing adventure, its best trophy). Bonus stops also show a bonus badge and their time chip (`10s`, `6s` or `3s`). Quest 4's chip says `Random`.
- **Completed stops** show stars (or their best trophy) and a **rewatch** button (▶) that replays that chapter's cutscene.
- The **current stop** (the first one not yet passed) pulses, and the player icon sits on it.
- The **next stop** is visible behind a light mist and is locked.
- **Fog** hides everything past the next stop, including the final goal. The fog hides how much further the adventurer has to go. The final stop only appears once it is the next stop.
- The first stop also has a rewatch button for the opening cutscene. Once the adventure is finished, the final stop has one for the ending.
- The stop's spoken label names the fact set and its state, e.g. "Level 4, Coral Reef. Doubles Plus One. 2 stars." A bonus stop also names its quest and time, e.g. "Bonus quest, Seahorse Race, stop 2. 6 seconds per card. Plus 1 and Plus 2. 1 star." A race stop names its trophy and row time instead, e.g. "Level 4, Lily Lagoon. Doubles Plus One. Silver trophy." or "Bonus quest, Fish Race, stop 3. 3 seconds per row. Plus 1 and Plus 2. Gold trophy."

### Bonus branches

- Each [bonus quest](#bonus-quests) is a **side path** that leaves the main path at its stop, drawn in the adventure's style (a side cave undersea, a moon's orbit in space, a trail up a side hill for the dinosaurs).
- A branch is hidden until its stop on the main path is passed. Then its first stop appears during the travel (see [Travel](#travel)).
- Fog works on a branch the same way it does on the main path. The next stop is behind a light mist, and later stops are hidden.
- The first stop of a quest has a rewatch button for the quest's opening once it has been seen. The last stop has one for the quest's ending once the quest is finished.
- **The player icon** goes to whichever stop is being played. Picking a stop away from the icon moves the icon there along the paths first (about 1–2 seconds, and tapping skips it). When the map opens, the camera starts on the player icon.

### Travel

When a level is passed for the first time, after the cutscene:

1. The camera zooms out a little to show the path ahead.
2. Animated arrows run along the path from the current stop to the next one.
3. The player icon travels along the path to the new stop, with a theme travel sound.
4. The fog rolls back and the following stop appears behind the mist. When the following stop is the final one, the goal is revealed with a small fanfare.
5. The chapter's **story prop** pops onto the map at the stop just passed, with a small idle animation (bobbing, blinking, glowing).
6. If the level opens a bonus quest, the branch draws itself out from the stop just passed, and the quest's first stop sparkles in with a bonus chime.
7. The camera zooms back in on the new stop.

Passing a bonus stop for the first time does the same along its branch. The arrows and icon go to the next quest stop. After a quest's last stop and its ending cutscene, the quest prop pops in where the branch starts, and the icon travels back to the current stop on the main path.

This takes about 3–5 seconds. Tapping skips to the end. With reduced motion, the camera cuts and the icon and fog fade instead of moving.

### Map controls

- The **adventure button** (the guide, with a small badge) opens the adventure picker.
- The **quick mute button** (see [Quick mute](#quick-mute)).
- The **settings button** (a gear) opens the [settings screen](#settings-screen). **Reset this adventure** is there now.
- The **home button** goes back to the title screen. Progress is already saved, so nothing is lost.
- There is no timer button any more.

## Picking an adventure

- The **adventure picker** opens in two places: step 3 of [New Game](#new-game), and the guide button on the map. The map button switches adventures inside the loaded save. The picker is never available during a round or cutscene.
- The picker shows one large tile per adventure: its colors, guide, title, a small progress path (e.g. 3 of 9 stops lit) and a bonus count (e.g. "Bonus: 2 of 12"). A racing tile also shows the vehicle, and a gold trophy count (e.g. "Gold: 5 of 21"). The current adventure is marked with a check. Tiles are much larger than 64px and work by touch or keyboard.
- The twelve tiles are in **two groups**, each with a heading: **Story adventures** (the six flash-card adventures) and then **Racing adventures**. Each heading has a small icon: a flash card or a checkered flag. Tab and the arrow keys move through both groups in order.
- A finished adventure's tile shows a **finished badge** and a **rewatch ending** button. The badge is a trophy for a story adventure and a checkered flag for a racing adventure, so it isn't mixed up with race trophies. "Finished" means all nine levels are passed. Quests are not needed.
- Tapping a tile switches to that adventure right away. The guide says hello with a typed line and a sound, and the map changes to that adventure.
- If the adventure has never been started in this save, its **opening cutscene** plays first.
- In New Game, no adventure is marked and the picker can't be closed without choosing. Back returns to the name step.

## Cutscenes

### Which cutscenes

| Cutscene | When it plays | Panels | Length |
|----------|---------------|--------|--------|
| **Opening** | When an adventure is started for the first time | 3–5 | 0.5–1.5 min |
| **After level 1–8** | After the level is passed for the first time, before the map travel | 3–5 | 0.5–1.5 min |
| **Ending** | After level 9 is passed for the first time | 3–5 | 0.5–1.5 min |
| **Quest opening** | The first time a quest's first stop is picked, before its intro | 3–4 | 0.5–1 min |
| **Quest ending** | After a quest's last (3s) stop is passed for the first time, before the map travel | 3–4 | 0.5–1 min |

- A cutscene plays automatically only the first time. Once a cutscene has been seen it is **unlocked** and can always be rewatched, from its map stop or (for the ending) the picker. Unlocks are kept until the adventure is reset.
- Quest cutscenes use the adventure's guide, scenes and props like the main story. They tell a small story of their own and don't move the main story forward.
- After the ending, the adventure is **finished**: the finished badge appears on the picker, and every level can still be replayed.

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
- A soft typing tick plays every few letters, pitched for each guide. It is not a voice. The sound effects switch and quick mute turn it off.
- The first tap finishes the reveal. In cutscenes the next tap advances the panel (see [Pacing and controls](#pacing-and-controls)).
- Screen readers get the whole line at once, not letter by letter.
- With reduced motion the text still types, but at double speed.

## Reading level

- Text is written at a **2nd grade reading level**: short sentences, common words, and no idioms that need explaining.
- Each speech bubble is **at most 20 words** and at most 3 sentences. A panel has at most 2 bubbles.
- The story build checks the word and sentence limits (see [Story files](#story-files)).

## Round flow

This is the flash-card round, played in the six story adventures. Racing adventures play [races](#races) instead.

1. **Level intro:** the guide gives a one-line story intro for this chapter, then explains the level's strategy with an **animated visual** (see [Strategy visuals](#strategy-visuals)). A **Start** button is available right away. On a level's first play the demo plays through once. On replays, tapping Start skips it.
2. **Countdown:** "Ready… Set… Go!", where the adventure picks the last word (e.g. "Swim!", "Blast off!", "Build!").
3. **Card:** the problem shows on a flash card. On a **bonus stop**, a draining timer bar below it (decorated by the adventure) runs out over the stop's time (10, 6 or 3 seconds) and turns green → yellow → red. Story levels have no bar.
4. **Answer input:**
   - A big on-screen number pad (0–9, backspace, ✓ check).
   - Keyboard: digits, Backspace, and Enter to submit.
   - Answers are at most 2 digits.
5. **Correct:** a happy sound, the adventure's burst, a guide reaction and a typed encouraging phrase. The next card comes after about 0.6s.
6. **Incorrect:** a gentle "oops" sound, then a **miss hint** (see [Miss hints](#miss-hints)). The tone stays encouraging and is never scolding.
7. **Timed out** (bonus stops only): like incorrect, with a distinct "time's up" sound, then a miss hint.
8. The timer pauses while feedback, a hint or the [pause menu](#pause) is on screen.
9. The **pause button** and **quick mute button** stay in a corner throughout, away from the number pad.

## Races

Every level and quest stop in a racing adventure is a **race**. It is a vertical, arcade-style race seen from above and behind. The player's vehicle sits near the bottom of the screen with the equation on it. Rows of three answers come down the road toward it, and the player steers into the lane with the correct answer. Nothing is fired or shot: the player only steers.

### The race screen

- **The road** fills the screen and scrolls down to show forward motion. It has **3 lanes** of equal width, with scenery along both sides (cactus, riverbanks, pine trees and so on).
- **The vehicle** sits in one lane near the bottom. The **equation** for the current row is written large on it, e.g. `7 + 8`, in the same big font as a flash card. It must be easy to read at a glance on a tablet.
- **The answer row:** three answer markers come down the road together, one in each lane, each showing one number. One of them is the correct answer.
- **Rivals** race in the lanes beside and ahead of the player (see [Place and rivals](#place-and-rivals)). They never block an answer marker and never overlap the vehicle's equation.
- **The place badge** (e.g. "1st") and a **speedometer** sit in a top corner. The rows-left count (e.g. "Row 7 of 20") sits next to them.
- The **pause button** and **quick mute button** stay in the other top corner, away from the steering area.

### Race flow

1. **Level intro:** the same as on flash cards. The guide gives the chapter's story line and shows the strategy demo, with **Start** available right away.
2. **Starting line:** the vehicle and the three rivals line up, and the countdown plays: "Ready… Set… Go!", where the last word is the adventure's go word (e.g. "Vroom!", "Shred!", "All aboard!"). The player starts in **1st place**.
3. **A row comes down:** the equation for the row appears on the vehicle, and the row of three answers appears at the top of the road. It moves down at the stop's [row speed](#row-speed).
4. **Steer:** the player moves the vehicle left or right between lanes as many times as they like while the row comes down.
5. **The row reaches the vehicle:** whichever lane the vehicle is in when the row reaches it is the player's answer. It can't be changed after that. The car always meets one of the three answers, so a row can never be skipped or time out.
6. **Correct:** the vehicle drives through the marker with the adventure's burst, a short speed boost (speed lines and a whoosh), the shared correct chime, and a typed encouraging phrase.
7. **Miss:** the vehicle bumps gently through the marker and slows down. The shared "oops" sound plays, and one rival passes the player (see [Place and rivals](#place-and-rivals)). The **correct answer flashes on the vehicle** for about 1 second as the full fact, e.g. `7 + 8 = 15`. The race does **not** stop for a strategy hint. Hints come on the [results screen](#results-screen).
8. **Gap:** after each row there is a short gap of about 1 second (the correct burst or the answer flash plays here). Then the next row's equation appears on the vehicle and its row starts at the top. Only **one answer row** is on the road at a time.
9. After row 20, the vehicle crosses the **finish line**, the rivals cross in place order, and the results screen opens with the podium.

### Steering

All of these work while a row is coming down, and any mix of them can be used:

- **Tap** the left or right half of the road to move one lane that way.
- **On-screen arrow buttons:** a big left button and a big right button at the bottom corners, each at least 64px (larger on tablets), drawn as SVG icons.
- **Swipe** left or right anywhere on the road to move one lane.
- **Drag** the vehicle to a lane. It snaps to the nearest lane when let go.
- **Keyboard:** Left/Right arrows or A/D move one lane.

### Turbo

Like a hard drop in a falling-block game, **turbo** lets a player who knows the answer bring the row down fast instead of waiting out the row time.

- **How:** **hold** the **turbo button** (a double up arrow, above the right steering button, at least 64px), **swipe up** on the road and keep the finger down, or hold **Up arrow, W or Space** on the keyboard (or Enter on the focused turbo button).
- Turbo lasts **only while it is held**. The row speeds up smoothly to **5 times** its speed (a 12-second row that is just starting takes under 2.5 seconds if held all the way); let go and it eases back to its own speed. The road and scenery scroll at the same speed, the speed lines stretch, the speedometer needle shakes at the top, the engine revs higher and a rush of air plays.
- Steering still works while the row rushes down, so the player can still change their mind.
- Turbo never carries into the next row. Every new row starts at its own speed even if turbo is still held, so each equation can be read before anything moves fast; a new press turns it on again.
- Pausing, or the window losing focus, lets go of turbo.
- After a correct turbo row the gap is shorter (about 0.5 seconds). A miss ends turbo at once, and the answer flash keeps its full time.
- Turbo never changes the score: place and trophy come from misses only.

Lane changes:

- A lane change takes about 0.15 seconds, with a small tilt and a soft whoosh. Steering past the edge lane does nothing, with a tiny bump wiggle.
- Steering is ignored during the gap and the answer flash, so a late tap can't move the vehicle into the next row early.

### Answer rows

- A race is **20 rows**, with facts drawn exactly as a flash-card round draws its 20 cards, including the small-set repeat rule and the extra-practice weights (see [Levels](#levels)).
- **The correct answer** goes in a random lane. It is never in the same lane 3 rows in a row, so a player can't win by staying still.
- **The two wrong answers** are random whole numbers from **2 to 20**. They are never the correct answer, and never the same as each other.
- The numbers are drawn large on the markers, and each marker sits in the middle of its lane.

### Row speed

The **row time** is how long a row takes to come down from the top of the road to the vehicle.

| Stop | Row time |
|------|----------|
| Levels 1–9 | **12 seconds**, slow and steady (the race version of an untimed level) |
| Bonus stop 1 | 10 seconds |
| Bonus stop 2 | 6 seconds |
| Bonus stop 3 | 3 seconds |

- The row time stays the same for the whole race, except when the player uses [turbo](#turbo). Misses slow the player's vehicle and change its place, but they don't change how fast rows come.
- The road and scenery scroll faster on faster stops, so speed can be felt as well as seen.
- The row time doesn't change for the screen size. A row covers the same road in the same time on every screen.

### Place and rivals

The player's **place** depends only on how many rows they have missed:

| Misses | Place |
|--------|-------|
| 0 | 1st |
| 1 | 2nd |
| 2 | 3rd |
| 3 or more | 4th |

- The race starts with the player in 1st, just ahead of the three rivals.
- Each miss **slows the vehicle**: the speedometer needle drops a notch, the speed lines shrink, and the next rival in line drives past with a wave and a friendly line (e.g. "Zoom! Catch you later!"). The place badge changes with a small flip.
- Places are never won back within a race. Correct answers keep the vehicle's speed where it is and play the speed boost.
- Once the player is in 4th, more misses don't drop the place any further. The rivals just pull a little further ahead.
- The race always runs to the finish line, even in 4th place. Nothing ends early.
- Rivals are drawn in code in the adventure's style, each with their own vehicle and colors (see [The six racing adventures](#the-six-racing-adventures)).

### Trophies

| Place | Trophy | Misses | Same as |
|-------|--------|--------|---------|
| 1st | **Gold** trophy | 0 | 20/20 |
| 2nd | **Silver** trophy | 1 | 19/20 |
| 3rd | **Bronze** trophy | 2 | 18/20 |
| 4th | No trophy | 3 or more | not passed |

- **Any trophy passes the stop.** The next level (or quest stop) unlocks, and the story moves on. **Without a trophy the next stop stays locked**, and the player races again.
- The **best trophy** is kept for each level and quest stop, per adventure. A worse result never replaces a better one.
- Racing adventures show trophies everywhere a story adventure shows stars: map stops, the results screen and spoken labels. They have no stars.
- Personal bests are ranked by place (fewest misses). Because place comes from misses alone, a race's best is its best trophy.

### Streaks in a race

The streak celebrations at 3, 5 and 10 correct in a row still play, without stopping the race. Each one is a bigger **boost**: a glowing trail, then flames or sparkles in the adventure's style, then a short rainbow trail, each with its streak sound.

### Race accessibility

- When a row appears, screen readers hear the equation and the three answers from left to right, e.g. "7 plus 8. Left 15, middle 12, right 9." A lane change is spoken as the lane and its answer, e.g. "Middle, 12".
- The vehicle's lane is shown by its position and by a highlight under the lane, never by color alone.
- **Reduced motion:** the rows still move down, since that is how the race is played, but the road stripes and scenery stop scrolling. Lane changes slide without the tilt. Rivals fade from place to place instead of driving past. Boost trails become a still glow.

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
- **In a race** there is no miss hint during play. Only the correct answer flashes on the vehicle (see [Race flow](#race-flow)). The same hints are on the race's [results screen](#results-screen), one for each missed fact.

## Encouragement and rewards

- **Guide reactions:** the guide reacts to every answer (happy, oops, cheer).
- **Encouraging phrases** rotate so they don't repeat. There is a shared set, and each adventure adds a few of its own (e.g. "Fin-tastic!", "Stellar!", "Dino-mite!", "Full speed!", "Snow-tastic!"). Phrases are typed out quickly. In a race they appear in a small bubble above the vehicle, away from the answer row.
- **Streak celebrations** at 3, 5 and 10 correct in a row, each bigger than the last: a special sound, an animation and a streak counter.
- **Wording:** short and clear, at a 2nd grade reading level, with big fonts and icons alongside the text.

## Stars (per level, per adventure, best result kept)

Stars are for story adventures. Racing adventures give [trophies](#trophies) instead.

| Stars | Score |
|-------|-------|
| ★ | 18/20 (passed) |
| ★★ | 19/20 |
| ★★★ | 20/20 |

## Timer

There is no timer setting. The v1 timer toggle is removed.

- **Story levels** are never timed. There is no timer bar and no time limit, and nothing can time out.
- **Bonus stops** are always timed: 10, 6 or 3 seconds per card (see [Bonus quests](#bonus-quests)), with the draining timer bar and time-outs.
- Answer time is measured on every round, for the results screen and the [extra practice](#extra-practice-on-missed-facts) weights.
- **Races** have no timer bar. The [row speed](#row-speed) sets the pace: a row always reaches the vehicle, so nothing times out. Answer time is not measured in races.

## Results screen

- The guide says a typed **results line** from the story at the top:
  - **Passed:** a story line about what was found or done, e.g. "We found the shell lantern, adventurer! Now we can see in the dark."
  - **Not passed:** a gentle in-story setback that makes it clear they can try again, e.g. "The current pushed us back a little. Let's try again, adventurer! You were so close." It is never harsh and never sounds like failure.
- The counts that matter most, shown large: **Correct**, **Timed out**, **Incorrect**. **Timed out** is shown only for bonus stops.
- Stars earned, and whether the level was passed.
- **Average answer speed**, e.g. "2.8 seconds per card", counting correct answers only.
- A **New personal best!** highlight when it applies. The best is ranked by most correct, then by faster average speed.
- A **list of missed facts**: every incorrect or timed-out problem with its correct answer.
- Buttons:
  - **Continue the story**: only after a level is passed for the first time. It plays the chapter's cutscene, then goes to the map for the travel animation. After a quest stop is passed for the first time it goes to the map for the travel, or to the quest's ending cutscene after the last stop.
  - **Play Again**: shown first and largest when the level was not passed.
  - **Next Level**: when the next level is unlocked and its cutscene has already been seen. On a bonus stop it is **Next Stop**, for the next stop in the same quest.
  - **Map**.

### Race results

After a race, the results screen changes in these ways:

- It opens on the adventure's **podium** scene. The four racers stand in place order, with the player's vehicle on the step it earned (or beside the podium in 4th). The trophy earned rises in with a fanfare: gold, silver or bronze.
- **Results lines** from the story file depend on the place: one each for 1st, 2nd and 3rd, and a gentle retry line for 4th (see [Format](#format)). 2nd and 3rd are always happy lines, e.g. "Silver! Dot was quick today, but we're on our way, adventurer!" The 4th-place line never sounds like failure, e.g. "The rivals zoomed ahead this time. One more race, adventurer? You can catch them!"
- The large counts are **Correct** and **Missed**. There is no Timed out count and no average answer speed.
- In place of stars it shows the **place** and **trophy**, and whether the stop was passed.
- **New personal best!** shows when the trophy is better than the stop's best.
- **Missed facts** are listed with their correct answers, as on flash cards. Each one has a **Show me** button that plays that fact's [miss hint](#miss-hints) right there. It is the only place a race shows strategy hints.
- **Play Again** is shown first and largest in 4th place, when there is no trophy. The other buttons work as above.

## Extra practice on missed facts

Unchanged from v1. Each save file has its own weights, shared by all of its adventures, since they describe one child's facts and not a story. Bonus stops use and update the same weights.

- Each fact has a weight, and cards are picked at random using those weights.
- A fact's weight goes up when it is missed or times out, and goes up a little when it's answered correctly but slowly (more than 5 seconds on story levels; on bonus stops, in the last third of the card's time).
- The weight goes back down after correct, fast answers.
- **Races** use and update the same weights. Rows are picked by weight like cards. Since races don't measure answer time, a miss raises a fact's weight and a correct answer lowers it, with no "slow" rule.

## Music

- Each adventure has its own instruments, key and feel (e.g. bubbly marimba undersea, synth arpeggios in space, drums and low brass for dinosaurs, flutes and hand drums in the jungle, celesta and harp for the rainbow, clanky percussion and bass for construction). The racing adventures have their own: surf guitar and handclaps on the speedway, steel drums on the river, sleigh bells and bright synths on the slopes, accordion and whistles for the balloon, funky bass and brass in the park, and banjo and harmonica on the railway.
- **Tracks per adventure:**

| Track | Where | Feel |
|-------|-------|------|
| Map loop | The map | Full, adventurous, the adventure's main theme |
| Quest loops (4) | During each bonus quest's stops, one per quest | Light like the level loops, but a little faster and brighter. The tempo steps up at each stop (10s → 6s → 3s) |
| Level loops (9) | During each level's round, one per level | **Light and quiet** so the player can focus: soft pads, a gentle pulse and a sparse motif, about 40% of the map volume. Each level has its own melody and tempo, and tension builds a little through the levels |
| Race loops (9), racing adventures only | During each level's race, in place of the level loops | **Driving but still light**: a steady beat with a bouncy bass and a short motif, about 50% of the map volume, so the engine and answer sounds stay clear. Each level has its own melody, and tempo builds a little through the levels |
| Cutscene cues | Cutscenes, chosen per cutscene in the story file | Moods: `mystery`, `happy`, `adventure`, `tense` (mild), `triumph` |
| Results sting | Results screen | Short, upbeat when passed and warm when not. Races have four stings: gold, silver, bronze and a warm 4th-place one |

- **Shared title loop:** the title screen, Load, New Game and settings opened from the title screen play one title theme. It is not tied to an adventure and hints at all twelve adventures' instruments.

- The music fades and crossfades between screens and never cuts off abruptly.
- Music ducks under sound effects and under the level intro's demo blips.
- Level intros, the countdown and miss hints keep the level loop playing, quietly. In a race, the race loop starts quietly in the intro and rises to its full level on "Go!".
- **Source:** tracks are generated in code with the Web Audio API, from note and pattern data per adventure. Audio files are allowed: any track may name an audio file (e.g. `audio/undersea/map.mp3`, stored as `assets/audio/undersea/map.mp3`) to use in its place, with no code changes. If a file is missing or fails to load, the generated track plays.
- Browsers only allow audio after a tap, so music starts on the player's first tap or key press on the title screen. The desktop app follows the same rule, so both platforms behave the same.
- The **Music** and **Sound effects** switches in [settings](#settings-screen) turn each kind of sound on or off. The [quick mute button](#quick-mute) silences everything at once.

## Sound effects

As in v1, all effects are generated in code with the Web Audio API: key-press blips, the correct chime, the incorrect "bloop", the distinct "time's up" sound, streak fanfares and the results celebration. Correct, oops and time's-up sound the same in every adventure so they stay easy to tell apart. New in v2:

- Typing ticks, pitched per guide
- A map travel sound, plus a fog-reveal shimmer
- A prop "pop" when a story prop appears on the map
- A final-goal reveal fanfare
- Strategy demo blips (a hop, a counter drop, a ten-frame fill)
- A bonus chime when a quest branch appears on the map
- Soft pause and resume sounds, and a page-turn sound between title, load and settings screens

New in v4, for races:

- A quiet **engine sound** per vehicle (motor hum, boat putter, board swish, balloon burner puff, bike clicks, train chuff) that rises a little on a boost and drops on a miss. It sits under the music
- A soft **lane-change whoosh**, and a tiny bump on the edge lane
- A **boost** whoosh on a correct answer, played with the shared correct chime
- A gentle **bump** on a miss, played with the shared oops sound, then a **pass-by** whoosh as a rival goes past
- A **finish-line** horn, and **trophy fanfares** for gold, silver and bronze
- The race countdown uses the existing countdown blips, with the adventure's go word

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
  speedway.md        racing adventures
  river.md
  slopes.md
  balloon.md
  park.md
  railway.md
  strategies.md      level intro strategy lines and miss-hint templates, shared by all adventures
```

### Format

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

- **Scenes:** `# Opening`, `# Level 1` … `# Level 9`, `# After 1` … `# After 8`, and `# Ending`. For each quest 1–4: `# Quest N` (its `name` and map `icon`, which names an icon file in the adventure's icon folder, e.g. `icon: race-flag` is `assets/icons/undersea/race-flag.svg`), `# Quest N Opening`, `# Quest N Stop 1` … `# Quest N Stop 3`, and `# Quest N Ending`. Every adventure file must have all of them.
- Quest 4's stop intros can use `{set}`, which is filled in with the name of the fact set that was drawn, e.g. "This time it's {set}!".
- **Front matter:** `adventure` (the theme id), `title`, `guide` (must match the theme's guide name), `goal` and `hello` (the line the guide says when the adventure is picked) are all required.
- **Scene settings:** `music:` picks a cutscene mood. `unlocks:` names the map prop that appears when the scene is unlocked (a story prop after a level, or a quest prop at a quest's ending).
- **Panel settings:** `backdrop`, `pose`, `props` (comma-separated; `prop:anim` makes a prop do one of the simple actions, e.g. `glow-sand:enter`), `action` and `beat` (the action beat before the next panel). Each must name an id the adventure's code defines.
- **Text:** a paragraph with no speaker is the guide speaking. `Name: text` gives another character the line.
- **Level scenes** and **quest stop scenes** hold one-line `intro`, `pass` and `retry` lines.

#### Racing story files

A racing adventure's file has every scene above, with these changes:

- The front matter adds `kind: racing`.
- **Level scenes** and **quest stop scenes** hold `intro`, then one results line for each place, `gold`, `silver` and `bronze`, and `retry` for 4th place. They have no `pass` line.
- A **`# Rivals`** scene names the three rivals and gives each one at least three short **pass-by lines**, said when they pass the player, and at least one **cheer line** for the podium:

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

### Build

- `scripts/build-stories.mjs` reads `stories/*.md` and writes `src/story/stories.gen.js`, a plain JS module the game imports. It uses Node built-ins only.
- **The generated file is not committed.** A Vite plugin (`scripts/vite-plugin-stories.mjs`) builds it whenever `npm run dev`, `npm run build` or `npm test` starts, and the dev server rebuilds it and reloads the page when a story file changes. `npm run stories` builds it by hand.
- The build **fails with a clear message** when:
  - a scene is missing;
  - a story cutscene has fewer than 3 or more than 5 panels, or a quest cutscene fewer than 3 or more than 4;
  - a bubble is over 20 words or 3 sentences;
  - a panel has more than 2 bubbles;
  - a cutscene's estimated length (typing + reading hold + beats) is outside 0.5–1.5 minutes (0.5–1 minute for quest cutscenes);
  - a quest is missing its name or icon;
  - a racing file is missing a `gold`, `silver`, `bronze` or `retry` line, or its `# Rivals` scene doesn't name exactly three rivals, each with at least three pass-by lines and a cheer line;
  - a rival's `vehicle` is not one the adventure's code defines;
  - a backdrop, pose, prop, action, beat or music id is unknown;
  - a quest's icon has no SVG file in the adventure's icon folder, or the file holds an emoji or other text instead of drawn shapes.
- A story error fails `npm run build` and `npm test`. In the dev server it shows in the browser and terminal, and the last good stories keep playing.

## Saving

- Everything is saved in `localStorage` under `mathFacts.v1`, as in v1. In the browser that is the browser's storage for the game's site. In the desktop app it is the app's own storage (see [Desktop app](#desktop-app-linux)). There are no accounts and nothing leaves the device.
- v4 moves the record to **version 5**. The desktop app's window size, position and fullscreen state are still not part of the record (see [Window](#window)).
- **Record version 5** holds:
  - **Device settings:** music on/off, sound effects on/off, and quick mute.
  - **Four save slots.** Each one is either empty or holds:
    - the preset name and avatar, and when the save was created and last played;
    - the adventure played last, and the save's fact weights;
    - **per adventure, for all twelve:** unlocked levels and quest stops, personal bests and plays for every level and quest stop, unlocked cutscenes (story and quest), whether the opening has been seen, and whether the adventure is finished. Story adventures keep **stars** for each stop. Racing adventures keep the **best trophy** (gold, silver, bronze or none) and its miss count for each stop.
- The game saves automatically after every round, race, cutscene, setting change and adventure switch. There is no save button.
- **Upgrading a version 4 record:** every save slot keeps all it has, and gets the six racing adventures, none started. Nothing else changes, so the progress percentage of an old save drops (e.g. 50% of 126 stops becomes 25% of 252).
- **Upgrading a version 3 record:** it is upgraded to version 4 as described here, then to version 5 as above. It becomes **save slot 1**, named with the first preset (Captain Comet). Its adventures, weights and chosen adventure carry over. Its quest stops start locked, and each quest's first stop unlocks if its level is already passed. The quest branches appear on the map without a travel animation. Its mute setting becomes quick mute. Music and sound effects start on. The timer setting is dropped. The other three slots start empty.
- **Upgrading a version 2 record:** it is first upgraded to version 3 as below, then to versions 4 and 5 as above. Its levels move into the adventure that was selected (or Undersea if none was). Version 2 had 6 levels, so each old level's stars, best and plays carry over to the new level or levels it became:

  | Version 2 level | New levels |
  |-----------------|------------|
  | 1 Plus 1 and Plus 2 | 1 Plus 1, 2 Plus 2 |
  | 2 Sums to 10 | 5 Sums to 10 |
  | 3 Doubles and Near Doubles | 3 Doubles, 4 Doubles Plus One |
  | 4 Plus 9 and Plus 10 | 6 Plus 10, 7 Plus 9 |
  | 5 Bridge Ten | 8 Bridge Ten |
  | 6 All Mixed | 9 All Mixed |

  Levels unlock in order up to the first new level that isn't passed, and the player icon stands there. Stars and bests on passed levels further along are kept and show once the player reaches them. The opening and the cutscenes for the passed levels before the player icon are marked as unlocked, so they can be rewatched but don't auto-play. If all nine levels are passed, the adventure is marked finished and its ending is unlocked. Weights, mute, timer and the chosen adventure carry over.
- A **version 1** record keeps its weights, mute setting and theme, as before, and its levels, stars and bests are cleared. It then goes through the same version 3 → 4 → 5 upgrades.

## Look and feel

- The scene, colors, guide, map and music come from the current adventure.
- Lots of motion: cards flip or slide in, answers pop and bounce, the map camera glides, props bob and glow, and strategy visuals animate step by step.
- Respects the system's `prefers-reduced-motion` setting: camera moves become cuts, travel becomes fades, and visuals show their steps one after another without movement.
- **Large touch targets** of at least 64px, and **big fonts**.
- Feedback never relies on red/green color alone. It always pairs color with an icon and a sound.
- Text contrast stays readable (WCAG AA for large text) in every adventure, including in speech bubbles over scenes.

## Graphics

Every graphic in the game is **SVG**. Emoji, symbol characters used as pictures (★, ▶, ✓, ⚙, 🔊), raster images (PNG, JPEG, GIF, WebP) and icon fonts are not used anywhere in the game. Emoji and symbols are drawn differently by every system (Windows, macOS, ChromeOS, Android, iPadOS and Linux), and some older systems can't show newer ones. SVG looks the same everywhere and stays sharp at any size.

There are two kinds of SVG:

- **Drawn in code**, as in v2. This covers the animated scenes and backdrops, the guides and their poses, story and quest props, avatars, strategy visuals, bursts, parades, the fog and the map paths. In racing adventures it also covers the road scenes, the player's vehicle, the rivals and their vehicles, the answer markers, the finish line, the podium, the speedometer and the boost trails. They stay as inline SVG built by code, because they animate and take the adventure's colors.
- **Icon files.** Every icon is one SVG file in `assets/icons/`:
  - **Map stop icons:** 9 per adventure.
  - **Quest icons:** 4 per adventure.
  - **Strategy icons:** one for each of the seven tricks.
  - **UI icons:** rewatch (play), settings (gear), sound on, sound off, music, sound effects, fullscreen, pause, home, back, quit, delete, check, lock, star (filled and empty), trophy, bonus badge, and the correct, oops and time's-up marks. New in v4: race trophies (gold, silver and bronze, as one `trophy-race` icon tinted by `--icon-fill`), a no-trophy mark, a checkered flag (the racing group heading and the finished badge), a flash card (the story group heading), left and right steering arrows, and the turbo button's double up arrow.

### Assets folder

All non-code files live in `assets/`:

```
assets/
  icons/
    ui/            gear.svg, pause.svg, sound-on.svg, star.svg, trophy.svg, ...
    strategies/    count-on.svg, doubles.svg, make-ten.svg, ...
    undersea/      tide-pool.svg, kelp-forest.svg, ... race-flag.svg, ...
    space/  dinosaurs/  jungle/  rainbow/  construction/
    speedway/  river/  slopes/  balloon/  park/  railway/
  app-icon.svg     the one source for the desktop app and browser install icons
  audio/           optional music files (see Music)
  fonts/           the self-hosted web font, if one is used
```

- Code, the story files (`stories/`) and tests are not assets. They stay where they are.
- Files in `assets/audio/` and `assets/fonts/` are copied into the build as they are. Icon files are not copied one by one. They are built into the sprite instead (see below).

### Icon files

- **Drawn for this game.** All icons are original, in one flat, rounded style that matches the guides, with thick outlines so they read well on busy scenes. Each shows the same thing as the emoji in this spec's tables.
- **Format rules:**
  - a square `viewBox="0 0 64 64"`, and no `width` or `height`;
  - shapes only: no `<text>`, no emoji, no embedded images, no scripts, no links to other files, and no fonts;
  - outlines and the main color use `currentColor`, so an icon takes the color of the text next to it. Where an adventure tints an icon, it uses the CSS variables `--icon-fill` and `--icon-accent`, with a built-in fallback color.
- They must read clearly at 24px and look good at 64px and larger.
- **Names:** lowercase with dashes, e.g. `kelp-forest.svg`. An icon's id is its folder plus its name: `undersea/kelp-forest`, `ui/gear`.

### Icon sprite

- At build time, a Vite plugin (`scripts/vite-plugin-icons.mjs`) combines every icon into one SVG sprite, with one `<symbol id="icon-undersea-kelp-forest">` per file, and inlines it into the page. The game draws an icon with `<svg><use href="#icon-…"/></svg>`. This means one copy of each icon however many times it appears, nothing extra to load, and it works offline.
- Like the stories, the sprite is **generated and not committed**. The dev server rebuilds it and reloads the page when an icon changes.
- **The build fails with a clear message** when an icon breaks a format rule, or when a theme module or story file names an icon that has no file. Unit tests also check that every stop and quest has an icon, and that no icon file goes unused.
- No emoji are allowed in `src/`, `stories/` or `assets/`. A unit test scans these folders for emoji and symbol characters used as pictures, and fails if it finds one.

### Icons and accessibility

- An icon next to a word (a stop name, a switch's state) is hidden from screen readers (`aria-hidden="true"`).
- An icon button with no visible word (gear, pause, mute, rewatch) keeps its spoken label (`aria-label`), as in v2.
- Feedback still pairs color with an icon and a sound, never color alone.

### App icon

- `assets/app-icon.svg` is the one source for the app's icon: the desktop app's window and launcher icon, and the browser's install icon and tab icon. It shows the six guides' colors around a big "+".
- The browser tab uses the SVG directly. The desktop package and the browser install need PNG sizes, so those are made from the SVG at build time with `tauri icon` and are not committed. They are the only raster files, and they are never shown inside the game.

## Platforms

One `dist/` build runs on both platforms. The game's screens, rules and saves are the same on each. Only the few things listed here differ.

### Browser

- **Supported:** current versions of Chrome, Edge, Firefox and Safari, on laptops, Chromebooks and tablets (iPad and Android tablets), in landscape and portrait. Phones are not supported.
- Saves are in the browser's `localStorage` (see [Saving](#saving)).

#### Install and offline

The browser version can be installed like an app and played without internet. Browsers call this a **progressive web app**.

- A **web app manifest** gives the name (*Math Facts Adventures*, short name *Math Facts*), the app icon, a theme color, and `display: standalone`, so an installed game opens in its own window without browser bars.
- Installing uses the browser's own install button or "Add to Home Screen". The game never shows its own install prompt, since the players are kids.
- A **service worker** stores the whole build on the first visit: the page, scripts, styles, the icon sprite, fonts and any audio files. After one visit online, the game loads and plays fully offline.
- **Updates:** when a newer build is published, the service worker downloads it in the background. The next launch uses it. It never reloads the page during play, and updates never touch saves.
- The service worker is made by the build from the list of built files (`scripts/build-service-worker.mjs`), with no runtime library. It is off in `npm run dev` and in the desktop app.
- Service workers only run over `https` or on `localhost`. So offline play works with `npm run preview`, or once the game is hosted over `https` (e.g. GitHub Pages). On plain `http` the game still runs, just not offline.

### Desktop app (Linux)

- The desktop app is built with **Tauri 2**. It wraps the same `dist/` build in a native window, using the system's web engine (WebKitGTK on Linux). There is no browser bar, and it needs no internet.
- **Packages:** `.deb` (Debian and Ubuntu), `.rpm` (Fedora) and `.AppImage` (any distribution), for 64-bit x86.
- **Not signed, and no auto-updates.** To update, the player installs a newer package over the old one. Saves are kept.

#### Window

- The window title is *Math Facts Adventures*, with the app icon.
- The first time, it opens at **1280 × 800**, or 90% of the screen if that is smaller, centered on the main screen. It can be resized, but never smaller than **960 × 640**.
- It **remembers** its size, position, maximized state and fullscreen state between launches, using Tauri's window-state plugin. If the saved position is no longer on any screen (e.g. a monitor was unplugged), it opens centered on the main screen.
- **Fullscreen:**
  - The **Fullscreen** switch in [settings](#settings-screen) turns it on and off, with a fullscreen icon and a word for its state.
  - **F11** turns it on and off from any screen.
  - **Escape** keeps its v2 job of opening the pause menu, and does not leave fullscreen.
- **Quitting:** the title screen's [Quit button](#title-screen), closing the window, or **Ctrl+Q**, which works on any screen. Quitting during a level or quest stop drops the round, as **Back to map** does. Everything else is already saved.

#### Desktop saving

- Saves use the app's own `localStorage`, which WebKitGTK keeps under the user's data folder (`~/.local/share/<app identifier>/`). Uninstalling the app does not delete them.
- The **app identifier** is `com.mathfactsadventures.app`. It must **never change**, because the saves are filed under it. A new identifier would open with empty saves.
- Browser saves and desktop saves are separate. Moving saves between them is out of scope.
- The record and its upgrades are the same as in the browser.

#### Safety and privacy

- The app makes no network requests. A strict Content Security Policy allows only the app's own files.
- Tauri permissions are limited to what the game uses: closing the window, fullscreen, and window state. There is no file, shell or network access.

#### Platform module

- `src/platform/` is the **only** code that knows which platform it is running on. It tells desktop from browser by Tauri's global API (`window.__TAURI__`, with `withGlobalTauri` turned on), and provides `isDesktop`, `quit()`, `isFullscreen()` and `setFullscreen(on)`.
- The rest of the game asks this module and never checks for Tauri itself. It uses Tauri's global API, so the game still has **no npm runtime dependencies**.
- In the browser, `isDesktop` is false. The Quit button and the Fullscreen switch are not shown.

#### Desktop build

- `src-tauri/` holds the Tauri config (`tauri.conf.json`), the Rust entry point and the Cargo files. The Rust code is only the Tauri setup plus the window-state plugin, with no game logic. The generated icon PNGs (`src-tauri/icons/`) and Rust's `target/` folder are not committed.
- The app's version comes from `package.json`, so there is one version number.
- `npm run desktop` opens the app on the Vite dev server, with live reload.
- `npm run desktop:build` builds `dist/`, makes the icons, and packages the app into `src-tauri/target/release/bundle/`.
- Building needs the stable Rust toolchain and the WebKitGTK development packages. The README lists them for Fedora and Ubuntu.
- **CI:** pushing a version tag (e.g. `v3.0.0`), or running the workflow by hand, builds the three Linux packages on Ubuntu and attaches them to a GitHub Release. Ordinary pushes and pull requests don't build the desktop app.
- **Before a release, the desktop app is checked by hand:** it installs, music starts on the first tap, a level can be played, Quit works, and after a relaunch the saves, window size and fullscreen state are kept.

### Later: app stores

App stores (Flathub, Microsoft Store, Mac App Store, Google Play and the Apple App Store) are planned but **not part of v4**. The choices made in v3 keep that door open:

- Tauri 2 can also build Windows, macOS, iOS and Android apps from the same `dist/` and `src-tauri/`.
- Only `src/platform/` knows which platform it is on.
- All art is SVG, so it scales to any screen.
- The app identifier is fixed now, as the stores require.

## Code layout

- `src/` holds the game: `main.js` (screens and flow), `game/` (facts, levels, quests, rounds, weights, saving and save slots, strategies, pacing), `ui/` (title screen, load and new game screens, settings and pause, map, cutscenes, typewriter, strategy visuals, icons and avatars), `audio/` (sound effects, music), `story/` (story kit, phrases, generated stories), `themes/` (one module and one stylesheet per adventure, plus the registry and scene helpers) and `styles/` (shared stylesheet). Races add `game/race.js` (answer rows, wrong answers, lane rules, place and trophy) and `ui/race.js` (the road, vehicle, rivals, steering and race results).
- `src/platform/` is the only place that knows browser from desktop (see [Platform module](#platform-module)).
- `assets/` holds every non-code file: icons, the app icon, audio and fonts (see [Assets folder](#assets-folder)).
- `src-tauri/` holds the desktop app shell (see [Desktop build](#desktop-build)).
- `stories/` holds the story files, `scripts/` the build steps (stories, icon sprite and service worker), `tests/unit/` the unit tests and `tests/e2e/` the browser smoke tests.
- Each adventure is a code module (`src/themes/<id>.js`) plus a stylesheet (`src/themes/<id>.css`). On top of the v1 theme fields, it defines the guide's name and extra poses, the player icon, the map layout (stop positions and path, plus the four quest branches), story and quest props, backdrops, actions and beats, and its music data. A racing adventure's module also sets `kind: 'racing'` and defines its vehicle, its three rival vehicles, its answer marker, its road scene, its finish line and podium, its engine sound and its race loops.
- Story text comes only from `src/story/stories.gen.js`. The code contains no story lines.
- All art is SVG: scenes, characters and visuals are drawn in code, and icons are SVG files in `assets/icons/` (see [Graphics](#graphics)). Theme modules name their stop icons by id (e.g. `icon: 'kelp-forest'`) and never hold emoji.
- Adding an adventure means writing its theme module, stylesheet, story file and icon folder, then registering it. Tests check that every adventure provides what the game needs and that every id its story uses exists.
- **Race tests:** unit tests check the wrong answers (2–20, never the correct answer, never the same as each other), the no-three-in-a-row lane rule, the place and trophy for each miss count, unlocking on any trophy, and the version 4 → 5 save upgrade. A browser smoke test plays a race with the keyboard, steering into each answer and using turbo, and checks the trophy on the results screen and the map.

## Tech and hosting

- Plain HTML, CSS and JavaScript (ES modules), with no framework and no runtime dependencies. npm packages are development tools only:
  - **Vite**: dev server and production build (bundled, minified, hashed files in `dist/`), plus the story build (see [Build](#build));
  - **Vitest**: unit tests; **Playwright**: browser smoke tests in Chromium, Firefox and WebKit (close to Safari and to the desktop app's WebKitGTK), run locally only;
  - **Tauri CLI** (`@tauri-apps/cli`): runs and packages the desktop app, and makes the icon PNGs from `assets/app-icon.svg`;
  - **Biome**: lint and formatting; **TypeScript**: type checks the JavaScript (`checkJs`, types from JSDoc, no `.ts` files).
- The desktop app adds a small Rust program (see [Desktop build](#desktop-build)). The game itself stays plain JavaScript.
- **CI:** GitHub Actions runs the lint, type check, unit tests and build (including the icon checks) on every push and pull request, then deploys pushes to `master` (see Hosting). Version tags also build the Linux desktop packages.
- **Hosting:** **GitHub Pages** at `https://bwheel.github.io/math-facts/`. Every push to `master` builds `dist/` and deploys it once the checks pass; pull requests run the checks only. Locally the game runs with `npm run dev` or `npm run preview`.
- The build uses relative paths, so the game works at `<user>.github.io/<repo>/`, on a local server, and inside the desktop app. The service worker and manifest use relative paths too.
- Optional audio files live in `assets/audio/` and are copied into the build as they are. There is no `public/` folder.
- Fonts are system fonts or one self-hosted web font in `assets/fonts/`. Optional audio files are self-hosted. There are no outside requests (no CDNs, analytics or tracking), in the browser or the desktop app.

## Out of scope for v4

- Phones
- Desktop apps for Windows or macOS
- App stores of any kind (see [Later: app stores](#later-app-stores))
- Code signing and auto-updates for the desktop app
- Moving saves between the browser and the desktop app
- An in-game install prompt for the browser version
- Subtraction, multiplication and division
- Accounts, cloud saves, or moving saves between devices
- More than four save files, typed save names, and renaming a save
- A timer on story levels, or a timer setting
- Voice narration
- Volume sliders (music and effects are on/off only)
- A hint button during cards
- Teacher or parent dashboard
- Adventures beyond the twelve, unlockable adventures, and custom or user-made adventures
- Shooting or firing in races, free steering, and more than 3 lanes
- Lives or fuel in races, and winning back places within a race
- Strategy hints during a race (they are on the results screen)
- Racing against other players, and leaderboards
- A race version of the story adventures, or flash cards in the racing adventures
