# Math Facts Adventures (v3 Spec)

An animated math adventure game for kids around **age 8 (grade 2)** to practice addition facts. It runs in a web browser and as a desktop app. Every graphic is SVG, so it looks the same on every screen. It opens on a **title screen** where a player starts a new game or loads one of four **save files**. A new game starts with picking one of six **adventures** (undersea, outer space, dinosaurs and more). Each adventure has its own short story, its own guide character, its own map and its own music. The player reaches the story's goal by completing its levels, which are flash-card rounds. Along the way, timed **bonus quests** branch off the map as mini stories of their own. The math is the same in every adventure.

The guide talks to the player in typed-out text (there is no voice) and calls them **"adventurer"**. Before each level, the guide explains the level and shows a helpful way to think about the problems. Short cutscenes play between levels, with longer ones at the start and end of each adventure.

## What changed from v2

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

- **v3 still covers addition only.** Subtraction, multiplication and division are planned for later versions. The level system should still be built so new operations can be added later as more level groups.
- It runs from the same code in two ways (see [Platforms](#platforms)):
  - in a **web browser** on a laptop, Chromebook or tablet, where it can also be installed and played offline;
  - as a **desktop app on Linux**.
- Touch, mouse and keyboard all work.
- **Phones are not supported.** Neither are Windows or macOS desktop apps or app stores yet. The game should still be built so these can be added later (see [Later: app stores](#later-app-stores)).

## Title screen

- The game **always starts here**. It shows the title, *Math Facts Adventures*, over a gently animated scene where the six guides take turns waving. Title music starts on the first tap or key press (see [Music](#music)).
- It has three big buttons: **New Game**, **Load** and **Settings**.
- In the desktop app, a fourth button, **Quit**, sits below them. It is smaller than the other three, but still at least 64px. It closes the app straight away with no confirmation, since progress is already saved. In the browser there is no Quit button.
- When every save slot is empty, **Load** is greyed out and says "No saved games yet".
- Tab or the arrow keys move between buttons, and Enter picks one.

## Save files

There are **four save slots**. Each used slot holds one player's game: a name, all six adventures with their own progress, and the player's fact weights. Settings belong to the device, not to a save (see [Settings and pause](#settings-and-pause)).

### Load

- The Load screen shows the four slots as large tiles. A used slot shows its **avatar**, its **name**, its **progress percentage** with a small progress bar, and the icon of the adventure played last. An empty slot says "Empty" and can't be picked.
- Tapping a used slot opens the map of the adventure played last, with the camera on the player icon.
- Each used slot has a **delete** button. Its confirmation names the save, e.g. "Delete Captain Comet? This can't be undone."
- A **Back** button returns to the title screen.

### New Game

1. **Pick a slot.** The four slots are shown, with "New" on empty ones. Picking a used slot asks for confirmation first and names the save it replaces.
2. **Pick a name.** A grid of preset names, each with an avatar (see [Names](#names)). A name already used by another save is shown as taken.
3. **Pick an adventure.** The [adventure picker](#picking-an-adventure) shows all six adventures, none started.
4. The adventure's **opening cutscene** plays, then the map opens.

- Each step has a **Back** button to the step before. Backing out of step 1 returns to the title screen.
- Nothing is saved, and nothing is replaced, until an adventure is picked in step 3.

### Names

- Names come from a list of about 12 presets. Each preset has an avatar drawn in code. Players never type a name, so a save holds no personal information.
- The presets are original and kid-friendly, and fit no single adventure: Captain Comet, Brave Bear, Rocket Fox, Sunny Owl, Bubble Cat, Thunder Pup, Pebble Penguin, Ziggy Zebra, Maple Moose, Coral Crab, Super Sprout, Speedy Snail.
- The guide still calls the player "adventurer".

### Progress percentage

- The percentage counts the **stops passed** in the save, across all six adventures. That is 9 levels plus 12 bonus stops per adventure, or **126 stops** in total.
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

- A **pause button** is on screen during a level or quest stop: in the intro, the countdown and on cards. Escape also opens it.
- The **pause menu** has **Resume**, **Settings** and **Back to map**.
- While paused, everything stops. On a bonus stop the card's timer stops and the card is hidden until play resumes.
- **Back to map** drops the round. It isn't scored and doesn't count as a play.
- Cutscenes have no pause. They keep their Skip button.

## Facts

Unchanged from v1, except that a level with fewer than 20 facts can repeat a fact in a round.

- The facts are **1–10 + 1–10**: 100 facts, largest sum 20 (10+10).
- There are no zeros.
- Each level draws from its own **fact set**, a part of these 100 facts chosen by addition strategy (see [Levels](#levels)).
- Order matters: 3+5 and 5+3 count as different facts.
- A fact appears at most once per round, unless the level's set has fewer than 20 facts (see [Levels](#levels)).
- Problems are shown horizontally, e.g. `7 + 8 = ?`.

## Levels

There are 9 levels in every adventure, in the same order and with the same fact sets. A level unlocks when the one before it in **the same adventure** is passed. Each level is one **chapter** of the adventure's story and one stop on its map's main path. The map also has [bonus quest](#bonus-quests) stops on branches off the main path.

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
- **No time limit:** story levels are not timed. There is no timer bar and nothing can time out. Answer time is still measured (see [Timer](#timer)).
- A round is **20 cards**.
- **To pass, get at least 90% right** (18 of 20 correct). Wrong answers and timeouts both count against the score.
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

## Adventures

The player picks an adventure. Each one is a self-contained story with a goal, and finishing all nine levels reaches that goal. Each adventure has:

- A **guide**: the adventure's mascot, with a name. The guide does all the talking and calls the player "adventurer".
- A **player icon** that fits the adventure. It marks where the player is on the map. The player is never drawn as a character.
- A **map** with its own layout (see [The map](#the-map)).
- An **animated background scene**, a **color palette**, a countdown "go" word, a correct-answer **burst**, a big-celebration **parade**, a **timer bar decoration**, encouraging **phrases** and a **sound flavor**, all as in v1.
- **Story props**: small drawn objects and characters (a seahorse, a shell lantern, a rocket part). They appear in cutscenes and are unlocked onto the map as the story moves forward.
- **Music**: a map loop, one loop per level, and cutscene cues (see [Music](#music)).
- **Bonus quests**: four mini stories, each with its own name, map icon, branch path and quest prop (see [Bonus quests](#bonus-quests)).
- **Story text**: cutscenes, level and quest intro lines, and pass, retry and results lines. These live in a Markdown file (see [Story files](#story-files)).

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

## The map

The map is just as much a part of the adventure as the cutscenes.

### Layout and camera

- Each adventure's map is a large world, bigger than the screen, with its own layout (see [The six adventures](#the-six-adventures)).
- The **camera** frames the player icon's stop and the next stop. When the map opens, the camera starts on the player icon.
- The player can drag or swipe to look back over the part they've already traveled, but never past the fog.

### Stops

- Each stop shows its icon, its name, its map chip (e.g. `Doubles`) so a grown-up can see what it practices, and its stars. Bonus stops also show a bonus badge and their time chip (`10s`, `6s` or `3s`). Quest 4's chip says `Random`.
- **Completed stops** show stars and a **rewatch** button (▶) that replays that chapter's cutscene.
- The **current stop** (the first one not yet passed) pulses, and the player icon sits on it.
- The **next stop** is visible behind a light mist and is locked.
- **Fog** hides everything past the next stop, including the final goal. The fog hides how much further the adventurer has to go. The final stop only appears once it is the next stop.
- The first stop also has a rewatch button for the opening cutscene. Once the adventure is finished, the final stop has one for the ending.
- The stop's spoken label names the fact set and its state, e.g. "Level 4, Coral Reef. Doubles Plus One. 2 stars." A bonus stop also names its quest and time, e.g. "Bonus quest, Seahorse Race, stop 2. 6 seconds per card. Plus 1 and Plus 2. 1 star."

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
- The picker shows one large tile per adventure: its colors, guide, title, a small progress path (e.g. 3 of 9 stops lit) and a bonus count (e.g. "Bonus: 2 of 12"). The current adventure is marked with a check. Tiles are much larger than 64px and work by touch or keyboard.
- A finished adventure's tile shows a **trophy** and a **rewatch ending** button. "Finished" means all nine levels are passed. Quests are not needed.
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
- A soft typing tick plays every few letters, pitched for each guide. It is not a voice. The sound effects switch and quick mute turn it off.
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

## Timer

There is no timer setting. The v1 timer toggle is removed.

- **Story levels** are never timed. There is no timer bar and no time limit, and nothing can time out.
- **Bonus stops** are always timed: 10, 6 or 3 seconds per card (see [Bonus quests](#bonus-quests)), with the draining timer bar and time-outs.
- Answer time is measured on every round, for the results screen and the [extra practice](#extra-practice-on-missed-facts) weights.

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

## Extra practice on missed facts

Unchanged from v1. Each save file has its own weights, shared by all of its adventures, since they describe one child's facts and not a story. Bonus stops use and update the same weights.

- Each fact has a weight, and cards are picked at random using those weights.
- A fact's weight goes up when it is missed or times out, and goes up a little when it's answered correctly but slowly (more than 5 seconds on story levels; on bonus stops, in the last third of the card's time).
- The weight goes back down after correct, fast answers.

## Music

- Each adventure has its own instruments, key and feel (e.g. bubbly marimba undersea, synth arpeggios in space, drums and low brass for dinosaurs, flutes and hand drums in the jungle, celesta and harp for the rainbow, clanky percussion and bass for construction).
- **Tracks per adventure:**

| Track | Where | Feel |
|-------|-------|------|
| Map loop | The map | Full, adventurous, the adventure's main theme |
| Quest loops (4) | During each bonus quest's stops, one per quest | Light like the level loops, but a little faster and brighter. The tempo steps up at each stop (10s → 6s → 3s) |
| Level loops (9) | During each level's round, one per level | **Light and quiet** so the player can focus: soft pads, a gentle pulse and a sparse motif, about 40% of the map volume. Each level has its own melody and tempo, and tension builds a little through the levels |
| Cutscene cues | Cutscenes, chosen per cutscene in the story file | Moods: `mystery`, `happy`, `adventure`, `tense` (mild), `triumph` |
| Results sting | Results screen | Short, upbeat when passed and warm when not |

- **Shared title loop:** the title screen, Load, New Game and settings opened from the title screen play one title theme. It is not tied to an adventure and hints at all six adventures' instruments.

- The music fades and crossfades between screens and never cuts off abruptly.
- Music ducks under sound effects and under the level intro's demo blips.
- Level intros, the countdown and miss hints keep the level loop playing, quietly.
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
- **Scene settings:** `music:` picks a cutscene mood. `unlocks:` names the map prop that appears when the scene is unlocked (a story prop after a level, or a quest prop at a quest's ending).
- **Panel settings:** `backdrop`, `pose`, `props` (comma-separated), `action` and `beat` (the action beat before the next panel). Each must name an id the adventure's code defines.
- **Text:** a paragraph with no speaker is the guide speaking. `Name: text` gives another character the line.
- **Level scenes** and **quest stop scenes** hold one-line `intro`, `pass` and `retry` lines.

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
  - a backdrop, pose, prop, action, beat or music id is unknown;
  - a quest's icon has no SVG file in the adventure's icon folder, or the file holds an emoji or other text instead of drawn shapes.
- A story error fails `npm run build` and `npm test`. In the dev server it shows in the browser and terminal, and the last good stories keep playing.

## Saving

- Everything is saved in `localStorage` under `mathFacts.v1`, as in v1. In the browser that is the browser's storage for the game's site. In the desktop app it is the app's own storage (see [Desktop app](#desktop-app-linux)). There are no accounts and nothing leaves the device.
- v3 needs **no change to the record**. It stays at version 4. The desktop app's window size, position and fullscreen state are not part of the record (see [Window](#window)).
- **Record version 4** holds:
  - **Device settings:** music on/off, sound effects on/off, and quick mute.
  - **Four save slots.** Each one is either empty or holds:
    - the preset name and avatar, and when the save was created and last played;
    - the adventure played last, and the save's fact weights;
    - **per adventure:** unlocked levels and quest stops, stars, personal bests and plays for every level and quest stop, unlocked cutscenes (story and quest), whether the opening has been seen, and whether the adventure is finished.
- The game saves automatically after every round, cutscene, setting change and adventure switch. There is no save button.
- **Upgrading a version 3 record:** it becomes **save slot 1**, named with the first preset (Captain Comet). Its adventures, weights and chosen adventure carry over. Its quest stops start locked, and each quest's first stop unlocks if its level is already passed. The quest branches appear on the map without a travel animation. Its mute setting becomes quick mute. Music and sound effects start on. The timer setting is dropped. The other three slots start empty.
- **Upgrading a version 2 record:** it is first upgraded to version 3 as below, then to version 4 as above. Its levels move into the adventure that was selected (or Undersea if none was). Version 2 had 6 levels, so each old level's stars, best and plays carry over to the new level or levels it became:

  | Version 2 level | New levels |
  |-----------------|------------|
  | 1 Plus 1 and Plus 2 | 1 Plus 1, 2 Plus 2 |
  | 2 Sums to 10 | 5 Sums to 10 |
  | 3 Doubles and Near Doubles | 3 Doubles, 4 Doubles Plus One |
  | 4 Plus 9 and Plus 10 | 6 Plus 10, 7 Plus 9 |
  | 5 Bridge Ten | 8 Bridge Ten |
  | 6 All Mixed | 9 All Mixed |

  Levels unlock in order up to the first new level that isn't passed, and the player icon stands there. Stars and bests on passed levels further along are kept and show once the player reaches them. The opening and the cutscenes for the passed levels before the player icon are marked as unlocked, so they can be rewatched but don't auto-play. If all nine levels are passed, the adventure is marked finished and its ending is unlocked. Weights, mute, timer and the chosen adventure carry over.
- A **version 1** record keeps its weights, mute setting and theme, as before, and its levels, stars and bests are cleared. It then goes through the same version 3 → 4 upgrade.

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

- **Drawn in code**, as in v2. This covers the animated scenes and backdrops, the guides and their poses, story and quest props, avatars, strategy visuals, bursts, parades, the fog and the map paths. They stay as inline SVG built by code, because they animate and take the adventure's colors.
- **Icon files.** Every icon is one SVG file in `assets/icons/`:
  - **Map stop icons:** 9 per adventure.
  - **Quest icons:** 4 per adventure.
  - **Strategy icons:** one for each of the seven tricks.
  - **UI icons:** rewatch (play), settings (gear), sound on, sound off, music, sound effects, fullscreen, pause, home, back, quit, delete, check, lock, star (filled and empty), trophy, bonus badge, and the correct, oops and time's-up marks.

### Assets folder

All non-code files live in `assets/`:

```
assets/
  icons/
    ui/            gear.svg, pause.svg, sound-on.svg, star.svg, trophy.svg, ...
    strategies/    count-on.svg, doubles.svg, make-ten.svg, ...
    undersea/      tide-pool.svg, kelp-forest.svg, ... race-flag.svg, ...
    space/  dinosaurs/  jungle/  rainbow/  construction/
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

App stores (Flathub, Microsoft Store, Mac App Store, Google Play and the Apple App Store) are planned but **not part of v3**. The v3 choices keep that door open:

- Tauri 2 can also build Windows, macOS, iOS and Android apps from the same `dist/` and `src-tauri/`.
- Only `src/platform/` knows which platform it is on.
- All art is SVG, so it scales to any screen.
- The app identifier is fixed now, as the stores require.

## Code layout

- `src/` holds the game: `main.js` (screens and flow), `game/` (facts, levels, quests, rounds, weights, saving and save slots, strategies, pacing), `ui/` (title screen, load and new game screens, settings and pause, map, cutscenes, typewriter, strategy visuals, icons and avatars), `audio/` (sound effects, music), `story/` (story kit, phrases, generated stories), `themes/` (one module and one stylesheet per adventure, plus the registry and scene helpers) and `styles/` (shared stylesheet).
- `src/platform/` is the only place that knows browser from desktop (see [Platform module](#platform-module)).
- `assets/` holds every non-code file: icons, the app icon, audio and fonts (see [Assets folder](#assets-folder)).
- `src-tauri/` holds the desktop app shell (see [Desktop build](#desktop-build)).
- `stories/` holds the story files, `scripts/` the build steps (stories, icon sprite and service worker), `tests/unit/` the unit tests and `tests/e2e/` the browser smoke tests.
- Each adventure is a code module (`src/themes/<id>.js`) plus a stylesheet (`src/themes/<id>.css`). On top of the v1 theme fields, it defines the guide's name and extra poses, the player icon, the map layout (stop positions and path, plus the four quest branches), story and quest props, backdrops, actions and beats, and its music data.
- Story text comes only from `src/story/stories.gen.js`. The code contains no story lines.
- All art is SVG: scenes, characters and visuals are drawn in code, and icons are SVG files in `assets/icons/` (see [Graphics](#graphics)). Theme modules name their stop icons by id (e.g. `icon: 'kelp-forest'`) and never hold emoji.
- Adding an adventure means writing its theme module, stylesheet, story file and icon folder, then registering it. Tests check that every adventure provides what the game needs and that every id its story uses exists.

## Tech and hosting

- Plain HTML, CSS and JavaScript (ES modules), with no framework and no runtime dependencies. npm packages are development tools only:
  - **Vite**: dev server and production build (bundled, minified, hashed files in `dist/`), plus the story build (see [Build](#build));
  - **Vitest**: unit tests; **Playwright**: browser smoke tests in Chromium, Firefox and WebKit (close to Safari and to the desktop app's WebKitGTK), run locally only;
  - **Tauri CLI** (`@tauri-apps/cli`): runs and packages the desktop app, and makes the icon PNGs from `assets/app-icon.svg`;
  - **Biome**: lint and formatting; **TypeScript**: type checks the JavaScript (`checkJs`, types from JSDoc, no `.ts` files).
- The desktop app adds a small Rust program (see [Desktop build](#desktop-build)). The game itself stays plain JavaScript.
- **CI:** GitHub Actions runs the lint, type check, unit tests and build (including the icon checks) on every push and pull request. Version tags also build the Linux desktop packages.
- **Hosting:** the workflow can deploy `dist/` to **GitHub Pages** on pushes to the default branch. It is off for now (the repository variable `DEPLOY_PAGES` turns it on), and the game runs locally with `npm run dev` or `npm run preview`.
- The build uses relative paths, so the game works at `<user>.github.io/<repo>/`, on a local server, and inside the desktop app. The service worker and manifest use relative paths too.
- Optional audio files live in `assets/audio/` and are copied into the build as they are. There is no `public/` folder.
- Fonts are system fonts or one self-hosted web font in `assets/fonts/`. Optional audio files are self-hosted. There are no outside requests (no CDNs, analytics or tracking), in the browser or the desktop app.

## Out of scope for v3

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
- Adventures beyond the six, unlockable adventures, and custom or user-made adventures
