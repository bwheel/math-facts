# Math Facts Adventures: game spec

An animated math adventure game for kids around **age 8 (grade 2)** to practice addition and subtraction facts. It runs in a web browser and as a desktop app. Every graphic is SVG, so it looks the same on every screen. It opens on a **title screen** where a player starts a new game or loads one of four **save files**. A new game starts with picking one of twelve **adventures**. Each adventure has its own short story, its own guide character, its own map and its own music. There are two kinds of adventure:

- **Story adventures** (six: undersea, outer space, dinosaurs and more). Their levels are **flash-card rounds**.
- **Racing adventures** (six: a race car, a speedboat, a snowboard and more). Their levels are **races**: an arcade-style race where the equation rides on the player's vehicle, rows of answers come down the road, and the player steers left and right into the correct answer (see [Races](#races)).

The player reaches the story's goal by completing its levels. Along the way, timed **bonus quests** branch off the map as mini stories of their own. Each adventure practices one **operation**: half of the story adventures and half of the racing adventures are **addition**, and the other half are **subtraction** (see [Operations](#operations)).

The guide talks to the player in typed-out text (there is no voice) and calls them **"adventurer"**. Before each level, the guide explains the level and shows a helpful way to think about the problems. Short cutscenes play between levels, with longer ones at the start and end of each adventure.

This spec describes the game as it is now (version 5): what the player sees and the rules the game follows. How it got here is in [HISTORY.md](HISTORY.md). Story writing, adventures, art, development and the desktop app each have their own guide (see the [README](../README.md#docs)).

## Scope

- **Addition and subtraction.** Multiplication and division are planned for later versions. The level system should still be built so new operations can be added later as more level groups.
- It runs from the same code in two ways (see [Platforms](#platforms)):
  - in a **web browser** on a laptop, Chromebook or tablet, where it can also be installed and played offline;
  - as a **desktop app on Linux**.
- Touch, mouse and keyboard all work.
- **Phones are not supported.** Neither are Windows or macOS desktop apps or app stores yet. The game should still be built so these can be added later (see [Out of scope](#out-of-scope)).
- No accounts, and nothing leaves the device: there are no outside requests, analytics or tracking.

## Title screen

- The game **always starts here**. It shows the title, *Math Facts Adventures*, over a gently animated scene where the twelve guides take turns waving.
- **Welcome step:** at launch the scene shows a single big **Play** button with a soft ripple around it and no menu. It has focus, so Enter or Space presses it, and a tap anywhere on the screen counts too. Pressing it starts the title music (see [Music](#music)) and opens the menu, with focus on New Game. The welcome step shows once per launch: coming back to the title screen later goes straight to the menu.
- The menu has three big buttons: **New Game**, **Load** and **Settings**.
- In the desktop app, a fourth button, **Quit**, sits below them. It is smaller than the other three, but still at least 64px. It closes the app straight away with no confirmation, since progress is already saved. In the browser there is no Quit button.
- When every save slot is empty, **Load** is greyed out and says "No saved games yet".
- Tab or the arrow keys move between buttons, and Enter picks one.

## Save files

There are **four save slots**. Each used slot holds one player's game: a name, all twelve adventures with their own progress, and the player's fact weights. Settings belong to the device, not to a save (see [Settings and pause](#settings-and-pause)).

### Load

- The Load screen shows the four slots as large tiles. A used slot shows its **avatar**, its **name**, its **progress percentage** with a small progress bar, and the icon of the adventure played last. An empty slot says "Empty" and can't be picked.
- Tapping a used slot opens the map of the adventure played last, with the camera on the player icon. If that adventure hasn't been started (see [Saving](#saving)), its opening cutscene plays first.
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

## Demo mode

A hidden mode for showing the game and testing it without playing through the levels. It is hidden, not locked: nothing in the game mentions it, but it holds no secrets.

- **Turning it on:** tap the title on the title screen **seven times** quickly and confirm, or open the game's address with **`?demo`** at the end.
- **Turning it off:** **Exit demo mode** in the demo panel, `?demo=off` in the address, or closing the browser tab. Reloading the page keeps it on.
- **Real saves are never read or changed.** Demo mode has its own record, with its own settings, kept only for the browser tab (see [Saving](#saving)).
- It starts with one save (Captain Comet) in which **every stop is passed** and every cutscene unlocked, in all twelve adventures. The other three slots are empty. The save plays like any other.
- A small **Demo** badge sits in the bottom left corner of every screen while it is on (above the steering button in a race). It opens the **demo panel**, which pauses a round like the pause menu does. Besides Exit, the panel offers:
  - **on the map, jump to a level:** sets the current adventure to not started, to any level from 1 to 9 (the levels before it passed with the best result, no quest stop played), or to complete. First-pass stories, unlocks and map travel then play as they normally do;
  - **in a round or race, finish now** with a chosen result: 3, 2 or 1 stars or not passed, or gold, silver, bronze or no trophy. It is scored as if it had been played, with its missed facts on the results screen, but it doesn't change the fact weights.

## Operations

Every adventure practices **one operation**, from its first level to its last bonus stop. It is fixed: there is no switch, and no adventure mixes the two. All twelve adventures are open from the start, so a player can begin with either operation.

| | Addition | Subtraction |
|---|----------|-------------|
| **Story adventures** | Undersea, Magic Rainbow, Construction Site | Outer Space, Dinosaurs, Jungle Safari |
| **Racing adventures** | Speedway, Park Ride, Valley Railway | River Run, Snowy Slopes, Balloon Flight |

Adventures of either operation have the same number of levels, bonus quests and stops, and the same rounds, races, pass rule, times and rewards. Only the facts, fact sets, strategies, and wrong answers in races differ.

## Facts

- **Addition** facts are **1–10 + 1–10**: 100 facts, largest sum 20 (10+10).
- **Subtraction** facts are the same 100 facts turned around: the sum, take away one of its two numbers. `7 + 8 = 15` gives `15 − 8 = 7`. The **starting number** is 2–20, the **number taken away** is 1–10 and the **answer** is 1–10. That makes 100 facts.
- There are no zeros, in the problem or the answer, and no answers below zero.
- Each level draws from its own **fact set**, a part of its operation's 100 facts chosen by strategy (see [Levels](#levels)).
- Order matters: 3+5 and 5+3 count as different facts, and so do 8−3 and 8−5.
- A fact appears at most once per round, unless the level's set has fewer than 20 facts (see [Levels](#levels)).
- Problems are shown horizontally, e.g. `7 + 8 = ?` or `15 − 8 = ?`, with a true minus sign and not a hyphen. In a race the equation is shown on the vehicle as `7 + 8` or `15 − 8`.

## Levels

There are 9 levels in every adventure, story and racing alike, in the same order. Adventures with the same [operation](#operations) have the same fact sets. A level unlocks when the one before it in **the same adventure** is passed (in a racing adventure, when it has earned a trophy). Each level is one **chapter** of the adventure's story and one stop on its map's main path. The map also has [bonus quest](#bonus-quests) stops on branches off the main path.

### Addition levels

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

### Subtraction levels

| Level | Fact set | Which facts | Examples | Facts | Map chip | Strategy the guide teaches |
|-------|----------|-------------|----------|-------|----------|---------------------------|
| 1 | Minus 1 and 2 | The number taken away is 1 or 2 | 7−1, 9−2, 12−2 | 20 | `−1 −2` | **Count back**: start at the first number and hop back 1 or 2 |
| 2 | Close Numbers | The answer is 1 or 2 | 9−8, 11−9, 6−4 | 20 | `Close` | **Count up**: start at the smaller number and hop up to the bigger one. The hops are the answer |
| 3 | Halves | The number taken away and the answer are the same | 6−3, 12−6, 18−9 | 10 | `Halves` | **Think doubles**: 6 and 6 make 12, so 12 take away 6 is 6 |
| 4 | Near Doubles | The number taken away and the answer differ by 1 | 13−6, 13−7, 9−4 | 18 | `Near Doubles` | **Think doubles plus one**: 6 + 6 and one more make 13, so 13 take away 6 is 7 |
| 5 | From 10 or Less | The starting number is 10 or less | 8−3, 10−6, 5−4 | 45 | `≤ 10` | **Ten-frame take away**: fill the frame, take some away, and count what is left |
| 6 | Tens | The number taken away or the answer is 10 | 14−10, 14−4, 20−10 | 19 | `Tens` | **Tens and ones**: take the ten and the ones are left, or take the ones and the ten is left |
| 7 | Minus 9 | The number taken away is 9 | 15−9, 12−9, 18−9 | 10 | `−9` | **Take ten, give one back**: −9 is −10, then put one back |
| 8 | Back Through Ten | The starting number is 11–20 | 13−5, 15−8, 12−4 | 55 | `> 10` | **Stop at ten**: take away enough to reach 10, then take away the rest |
| 9 | All Mixed | Every subtraction fact | any | 100 | `All` | **Pick your trick**: a quick recap of all eight tricks |

### Level rules

- Fact sets overlap where strategies overlap (e.g. 1+1 is in addition levels 1, 3 and 5, and 18−9 is in subtraction levels 3, 7, 8 and 9). Each round draws only from its own level's set. Level 9 is the review level.
- **Small sets:** six addition sets and three subtraction sets (Halves, Tens and Minus 9) have fewer than 20 facts. Doubles, Halves and Minus 9 have only 10. Their rounds are still 20 cards, so facts repeat: every fact in the set comes up once, and the extra-practice weights pick which facts get a second showing to fill the round (in a set of 10, every fact comes up twice). A fact never comes up twice in a row. Sets with 20 or more facts never repeat a fact in a round.
- **No time limit:** story levels are not timed. There is no timer bar and nothing can time out. Answer time is still measured, for the [results screen](#results-screen) and the [extra practice](#extra-practice-on-missed-facts) weights. In a racing adventure's levels, rows come down the road at a slow, steady pace instead (see [Row speed](#row-speed)).
- A round is **20 cards**. A race is **20 answer rows**, drawn the same way.
- **To pass, get at least 90% right** (18 of 20 correct). Wrong answers and timeouts both count against the score. In a race this is the same as finishing in 3rd place or better (see [Trophies](#trophies)).
- **Stars** (story adventures): 1 star for 18/20, 2 stars for 19/20, 3 stars for 20/20. The best result is kept for each stop, per adventure. Racing adventures give [trophies](#trophies) instead.
- Players can replay any unlocked level in an adventure.

## Bonus quests

Each adventure has four **bonus quests**: side trips that branch off the main path. A quest is a mini story with **three stops**, and every stop is a timed round. The stops get harder along the branch: **10 seconds** per card at the first stop, **6 seconds** at the second and **3 seconds** at the third. Bonus stops are the only timed rounds in the game.

The quests branch off after the same levels in every adventure. Their fact sets follow the adventure's [operation](#operations).

**Addition**

| Quest | Branches off after | Fact set | Facts | Map chip | Strategies |
|-------|--------------------|----------|-------|----------|------------|
| 1 | Level 2 (Plus 2) | Plus 1 and Plus 2 together | 36 | `+1 +2` | Count on |
| 2 | Level 4 (Doubles Plus One) | Doubles and Doubles Plus One together | 28 | `Doubles & +1` | Doubles, doubles plus one |
| 3 | Level 7 (Plus 9) | Plus 10 and Plus 9 together | 36 | `+10 +9` | Add ten, add nine |
| 4 | Level 9 (All Mixed) | **Random**: each play draws one of the nine addition level sets | 10–100 | `Random` | That set's strategy |

**Subtraction**

| Quest | Branches off after | Fact set | Facts | Map chip | Strategies |
|-------|--------------------|----------|-------|----------|------------|
| 1 | Level 2 (Close Numbers) | Minus 1 and 2 and Close Numbers together | 36 | `−1 −2 & Close` | Count back, count up |
| 2 | Level 4 (Near Doubles) | Halves and Near Doubles together | 28 | `Halves & Near` | Think doubles, think doubles plus one |
| 3 | Level 7 (Minus 9) | Tens and Minus 9 together | 28 | `Tens & −9` | Tens and ones, take ten give one back |
| 4 | Level 9 (All Mixed) | **Random**: each play draws one of the nine subtraction level sets | 10–100 | `Random` | That set's strategy |

- **Unlocking:** a quest's first stop unlocks when the level it branches from is passed. Each quest stop unlocks the next one (10s → 6s → 3s). Quests never block the main path, and the story never waits for a quest.
- **Rounds** work like story levels: 20 cards, pass with 18 of 20, 1–3 stars, personal bests and replays. Wrong answers and time-outs both count against the score. The small-set repeat rule applies.
- **Quest 4's fact set** is drawn when the stop's intro opens, and it is never the same set twice in a row. The intro names it, e.g. "This time it's Doubles!", and shows its map chip. Bests are kept per stop, whatever set was drawn.
- **Intro demos:** quests 1–3 show a quick demo of both their strategies (e.g. a 1-hop and a 2-hop count on, or a count back and a count up). Quest 4 shows the drawn set's strategy. Start is available right away, as on story levels.
- **Miss hints:** quests 1–3 use whichever of their strategies fits the fact. Quest 4 follows the rule of the level whose set was drawn.
- **Story:** each quest has an **opening cutscene** and an **ending cutscene** (see [Cutscenes](#cutscenes)), plus intro, pass and retry lines for each stop. Finishing a quest puts its **quest prop** on the map where the branch leaves the main path.
- Quest stops count toward the save's [progress percentage](#progress-percentage).
- **In racing adventures** the quests are races too. The stop times become the time a row takes to come down the road: **10, 6 and 3 seconds** per row (see [Row speed](#row-speed)). Each stop earns a trophy, and the next stop unlocks with any trophy. The intro demos are the same as above. There are no miss hints during a race (see [Race flow](#race-flow)).

## Adventures

The player picks an adventure. Each one practices one [operation](#operations) and is a self-contained story with a goal, and finishing all nine levels reaches that goal. There are six **story adventures**, whose levels are flash cards, and six **racing adventures**, whose levels are [races](#races). Each adventure has:

- A **guide**: the adventure's mascot, with a name. The guide does all the talking and calls the player "adventurer".
- A **player icon** that fits the adventure. It marks where the player is on the map. The player is never drawn as a character.
- A **map** with its own layout (see [The map](#the-map)).
- An **animated background scene**, a **color palette**, a countdown "go" word, a correct-answer **burst**, a big-celebration **parade**, a **timer bar decoration**, encouraging **phrases** and a **sound flavor**.
- **Story props**: small drawn objects and characters (a seahorse, a shell lantern, a rocket part). They appear in cutscenes and are unlocked onto the map as the story moves forward.
- **Music**: a map loop, one loop per level, and cutscene cues (see [Music](#music)).
- **Bonus quests**: four mini stories, each with its own name, map icon, branch path and quest prop (see [Bonus quests](#bonus-quests)).
- **Story text**: cutscenes, level and quest intro lines, and pass, retry and results lines. These live in a Markdown file (see [stories.md](stories.md)).

A racing adventure also has (see [Races](#races)):

- A **vehicle**: the player's vehicle in a race, which carries the equation. The map's player icon is a small version of it.
- Three **rivals**: friendly racers with names, each with a vehicle of their own. They race alongside the player and appear in the story.
- An **answer marker**: what each answer is drawn on as it comes down the road (cone gates, buoys, slalom flags and so on).
- A **road scene**: the scrolling track, river, slope, sky lane, path or rails, with 3 lanes and scenery along the sides.
- A **finish line** and a **podium** scene for the results screen.

In place of the timer bar decoration, a racing adventure decorates the **speedometer** and the **place badge**.

Each adventure's guide, goal, map layout, vehicle and rivals, and the content rules every story follows (gentle, kind, original characters only, friendly rivals), are in [adventures.md](adventures.md). Stop names are in each theme module, and chapters, map props and quests are in each story file.

## The map

The map is just as much a part of the adventure as the cutscenes.

### Layout and camera

- Each adventure's map is a large world, bigger than the screen, with its own layout (see [adventures.md](adventures.md#the-twelve-adventures)).
- The **camera** frames the player icon's stop and the next stop. When the map opens, the camera starts on the player icon.
- The player can drag or swipe to look back over the part they've already traveled, but never past the fog.

### Stops

- Each stop shows its icon, its name, its map chip (e.g. `Doubles`) so a grown-up can see what it practices, and its stars (in a racing adventure, its best trophy). Bonus stops also show a bonus badge and their time chip (`10s`, `6s` or `3s`). Quest 4's chip says `Random`.
- **Completed stops** show stars (or their best trophy) and a **rewatch** button (a play icon) that replays that chapter's cutscene.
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

## Picking an adventure

- The **adventure picker** opens in two places: step 3 of [New Game](#new-game), and the guide button on the map. The map button switches adventures inside the loaded save. The picker is never available during a round or cutscene.
- The picker shows one large tile per adventure: its colors, guide, title, a small progress path (e.g. 3 of 9 stops lit) and a bonus count (e.g. "Bonus: 2 of 12"). A racing tile also shows the vehicle, and a gold trophy count (e.g. "Gold: 5 of 21"). Every tile has a large **operation badge**, a plus or a minus drawn as an icon, and its spoken label says "Addition" or "Subtraction". The current adventure is marked with a check. Tiles are much larger than 64px and work by touch or keyboard.
- The twelve tiles are in **two groups**, each with a heading: **Story adventures** (the six flash-card adventures) and then **Racing adventures**. Each heading has a small icon: a flash card or a checkered flag. Tab and the arrow keys move through both groups in order.
- A finished adventure's tile shows a **finished badge** and a **rewatch ending** button. The badge is a trophy for a story adventure and a checkered flag for a racing adventure, so it isn't mixed up with race trophies. "Finished" means all nine levels are passed. Quests are not needed.
- Tapping a tile switches to that adventure right away. The guide says hello with a typed line and a sound, and the map changes to that adventure.
- If the adventure has never been started in this save, its **opening cutscene** plays first.
- In New Game, no adventure is marked and the picker can't be closed without choosing. Back returns to the name step.

## Cutscenes

### Which cutscenes

| Cutscene | When it plays |
|----------|---------------|
| **Opening** | When an adventure is started for the first time |
| **After level 1–8** | After the level is passed for the first time, before the map travel |
| **Ending** | After level 9 is passed for the first time |
| **Quest opening** | The first time a quest's first stop is picked, before its intro |
| **Quest ending** | After a quest's last (3s) stop is passed for the first time, before the map travel |

Story cutscenes (opening, after a level, ending) have 3–5 panels and last 0.5–1.5 minutes. Quest cutscenes are shorter: 3–4 panels and 0.5–1 minute. The story build enforces this (see [stories.md](stories.md#cutscene-limits)).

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
- Speech bubbles are short: at most 20 words and 3 sentences, and at most 2 bubbles to a panel. The story build checks this (see [stories.md](stories.md#writing-rules)).

## Round flow

This is the flash-card round, played in the six story adventures. Racing adventures play [races](#races) instead.

1. **Level intro:** the guide gives a one-line story intro for this chapter, then explains the level's strategy with an **animated visual** (see [Strategy visuals](#strategy-visuals)). A **Start** button is available right away. On a level's first play the demo plays through once. On replays, tapping Start skips it.
2. **Countdown:** "Ready… Set… Go!", where the adventure picks the last word (e.g. "Swim!", "Blast off!", "Build!").
3. **Card:** the problem shows on a flash card. On a **bonus stop**, a draining timer bar below it (decorated by the adventure) runs out over the stop's time (10, 6 or 3 seconds) and turns green → yellow → red. Story levels have no bar.
4. **Answer input:**
   - A big on-screen number pad (0–9, backspace, check).
   - Keyboard: digits, Backspace, and Enter to submit.
   - Answers are at most 2 digits.
5. **Correct:** a happy sound, the adventure's burst, a guide reaction and a typed encouraging phrase. The next card comes after about 0.6s.
6. **Incorrect:** a gentle "oops" sound, then a **miss hint** (see [Miss hints](#miss-hints)). The tone stays encouraging and is never scolding.
7. **Timed out** (bonus stops only): like incorrect, with a distinct "time's up" sound, then a miss hint.
8. The timer pauses while feedback, a hint or the [pause menu](#pause) is on screen.
9. The **pause button** and **quick mute button** stay in a corner throughout, away from the number pad.

## Strategy visuals

Visuals and motion carry the teaching. Text is short and supports the animation. Each level intro animates its strategy on one or two example facts from the level's set. Addition levels 1 and 2 both use the count-on animation: 1 hop on level 1 and 2 hops on level 2.

**Addition**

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

**Subtraction**

| Strategy | Animation |
|----------|-----------|
| Count back | A number line. A marker lands on the starting number, then hops back 1 or 2 spaces with a bounce and a counting blip on each hop. The intro shows one fact of each |
| Count up | A number line with both numbers marked. A marker hops from the smaller to the bigger, and the hops are counted as the answer |
| Think doubles | The starting number as two matching rows of counters ("twins"). One row slides away and its twin is left |
| Think doubles plus one | Twin rows and one extra counter make the starting number. The number taken away slides off, and what is left is the answer |
| Ten-frame take away | A ten-frame holds the starting number. Counters leave one at a time, and the ones left are counted |
| Tens and ones | A full ten-frame next to some ones. Either the ten slides away and the ones are left, or the ones slide away and the ten is left. The intro shows one fact of each |
| Take ten, give one back | A full ten slides away, then one counter floats back |
| Stop at ten | Two ten-frames, one full and one holding the ones. The ones leave first ("Stop at 10!"), then the rest leave the full frame |
| Pick your trick | Quick cards for all eight subtraction tricks flip by, each with its icon |

- The visuals use the adventure's colors and burst shapes (e.g. counters are bubbles undersea, stars in space).
- Visuals are drawn in code (SVG and CSS) and work with reduced motion by showing the steps one after another without movement.

## Miss hints

After an incorrect answer or a timeout:

- The **correct answer** is shown big on the card.
- The guide shows an **animated hint for that exact fact**, using the best strategy for it. For example:
  - `7 + 8`: doubles plus one. 7 + 7 = 14, one more is 15.
  - `9 + 6`: plus nine. 10 + 6 = 16, take one away: 15.
  - `8 + 5`: make ten. Move 2 over: 10 + 3 = 13.
  - `6 + 2`: count on. Start at 6, hop, hop: 7, 8.
  - `9 − 2`: count back. Start at 9, hop, hop: 8, 7.
  - `11 − 9`: count up. Start at 9, hop, hop: 10, 11. That's 2 hops.
  - `12 − 6`: think doubles. 6 + 6 = 12, so 6 is left.
  - `13 − 6`: think doubles plus one. 6 + 6 = 12, one more is 13, so 7 is left.
  - `14 − 4`: tens and ones. Take away the 4 ones: 10.
  - `15 − 9`: take ten, give one back. 15 − 10 = 5, put one back: 6.
  - `13 − 5`: stop at ten. Take 3 to get to 10, then 2 more: 8.
- Levels 1–8 use their own level's strategy when it fits the fact. Level 9, and any fact its level's strategy doesn't fit, uses the best strategy for the fact: the first that fits, in this order:
  - **Addition:** count on (has a 1 or 2) → doubles → doubles plus one → add ten (has a 10) → add nine (has a 9) → ten-frame (sum ≤ 10) → make ten.
  - **Subtraction:** count back (takes away 1 or 2) → count up (the answer is 1 or 2) → think doubles (halves) → think doubles plus one (near doubles) → tens and ones (takes away 10, or the answer is 10) → take ten, give one back (takes away 9) → ten-frame take away (starts at 10 or less) → stop at ten.
- Stop at ten fits a fact that starts above 10 when neither the number taken away nor the answer is 10.
- The hint shows a small version of that strategy's animation, plus a typed line with the steps.
- A **Got it** button continues. The hint also **advances automatically after about 6 seconds**.
- The timer stays paused during the hint, and the hint's time does not count toward answer speed.
- **In a race** there is no miss hint during play. Only the correct answer flashes on the vehicle (see [Race flow](#race-flow)). The same hints are on the [race results](#race-results) screen, one for each missed fact.

## Encouragement and rewards

- **Guide reactions:** the guide reacts to every answer (happy, oops, cheer).
- **Encouraging phrases** rotate so they don't repeat. There is a shared set, and each adventure adds a few of its own (e.g. "Fin-tastic!", "Stellar!", "Dino-mite!", "Full speed!", "Snow-tastic!"). Phrases are typed out quickly. In a race they appear in a small bubble above the vehicle, away from the answer row.
- **Streak celebrations** at 3, 5 and 10 correct in a row, each bigger than the last: a special sound, an animation and a streak counter.
- **Wording:** short and clear, at a 2nd grade reading level, with big fonts and icons alongside the text.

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

Each save file has its own weights, shared by all of its adventures, since they describe one child's facts and not a story. Every addition fact and every subtraction fact has a weight of its own: missing 15 − 8 doesn't change 7 + 8. Bonus stops use and update the same weights.

- Each fact has a weight, and cards are picked at random using those weights.
- A fact's weight goes up when it is missed or times out, and goes up a little when it's answered correctly but slowly (more than 5 seconds on story levels; on bonus stops, in the last third of the card's time).
- The weight goes back down after correct, fast answers.
- **Races** use and update the same weights. Rows are picked by weight like cards. Since races don't measure answer time, a miss raises a fact's weight and a correct answer lowers it, with no "slow" rule.

## Races

Every level and quest stop in a racing adventure is a **race**. It is a vertical, arcade-style race seen from above and behind. The player's vehicle sits near the bottom of the screen with the equation on it. Rows of three answers come down the road toward it, and the player steers into the lane with the correct answer. Nothing is fired or shot: the player only steers.

### The race screen

- **The road** fills the screen and scrolls down to show forward motion. It has **3 lanes** of equal width, with scenery along both sides (cactus, riverbanks, pine trees and so on).
- **The vehicle** sits in one lane near the bottom. The **equation** for the current row is written large on it, e.g. `7 + 8` or `15 − 8`, in the same big font as a flash card. It must be easy to read at a glance on a tablet. The longest equations, `10 + 10` and `20 − 10`, still fit inside one lane.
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
- **The two wrong answers** are random whole numbers from the range of the operation's answers: **2 to 20** in addition and **1 to 10** in subtraction. They are never the correct answer, and never the same as each other.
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
- Rivals are drawn in code in the adventure's style, each with their own vehicle and colors (see [adventures.md](adventures.md#racing-adventures-races)).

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

- When a row appears, screen readers hear the equation and the three answers from left to right, e.g. "7 plus 8. Left 15, middle 12, right 9." or "15 minus 8. Left 4, middle 7, right 10." A lane change is spoken as the lane and its answer, e.g. "Middle, 12".
- The vehicle's lane is shown by its position and by a highlight under the lane, never by color alone.
- **Reduced motion:** the rows still move down, since that is how the race is played, but the road stripes and scenery stop scrolling. Lane changes slide without the tilt. Rivals fade from place to place instead of driving past. Boost trails become a still glow.

### Race results

After a race, the results screen changes in these ways:

- It opens on the adventure's **podium** scene. The four racers stand in place order, with the player's vehicle on the step it earned (or beside the podium in 4th). The trophy earned rises in with a fanfare: gold, silver or bronze.
- **Results lines** from the story file depend on the place: one each for 1st, 2nd and 3rd, and a gentle retry line for 4th (see [stories.md](stories.md#racing-story-files)). 2nd and 3rd are always happy lines, e.g. "Silver! Dot was quick today, but we're on our way, adventurer!" The 4th-place line never sounds like failure, e.g. "The rivals zoomed ahead this time. One more race, adventurer? You can catch them!"
- The large counts are **Correct** and **Missed**. There is no Timed out count and no average answer speed.
- In place of stars it shows the **place** and **trophy**, and whether the stop was passed.
- **New personal best!** shows when the trophy is better than the stop's best.
- **Missed facts** are listed with their correct answers, as on flash cards. Each one has a **Show me** button that plays that fact's [miss hint](#miss-hints) right there. It is the only place a race shows strategy hints.
- **Play Again** is shown first and largest in 4th place, when there is no trophy. The other buttons work as above.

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
- Browsers only allow audio after a tap, so music starts when the player presses **Play** on the [title screen's welcome step](#title-screen). The desktop app follows the same rule, so both platforms behave the same.
- The **Music** and **Sound effects** switches in [settings](#settings-screen) turn each kind of sound on or off. The [quick mute button](#quick-mute) silences everything at once.

## Sound effects

All effects are generated in code with the Web Audio API: key-press blips, the correct chime, the incorrect "bloop", the distinct "time's up" sound, streak fanfares and the results celebration. Correct, oops and time's-up sound the same in every adventure so they stay easy to tell apart. Also:

- Typing ticks, pitched per guide
- A map travel sound, plus a fog-reveal shimmer
- A prop "pop" when a story prop appears on the map
- A final-goal reveal fanfare
- Strategy demo blips (a hop, a counter drop, a ten-frame fill)
- A bonus chime when a quest branch appears on the map
- Soft pause and resume sounds, and a page-turn sound between title, load and settings screens

In races:

- A quiet **engine sound** per vehicle (motor hum, boat putter, board swish, balloon burner puff, bike clicks, train chuff) that rises a little on a boost and drops on a miss. It sits under the music
- A soft **lane-change whoosh**, and a tiny bump on the edge lane
- A **boost** whoosh on a correct answer, played with the shared correct chime
- A gentle **bump** on a miss, played with the shared oops sound, then a **pass-by** whoosh as a rival goes past
- A **finish-line** horn, and **trophy fanfares** for gold, silver and bronze
- The race countdown uses the existing countdown blips, with the adventure's go word

## Saving

- Everything is saved in `localStorage` under `mathFacts.v1`. In the browser that is the browser's storage for the game's site. In the desktop app it is the app's own storage (see [Desktop app](#desktop-app-linux)). There are no accounts and nothing leaves the device.
- The record is **version 6**. The desktop app's window size, position and fullscreen state are not part of the record (see [Window](#window)).
- **Record version 6** holds:
  - **Device settings:** music on/off, sound effects on/off, and quick mute.
  - **Four save slots.** Each one is either empty or holds:
    - the preset name and avatar, and when the save was created and last played;
    - the adventure played last, and the save's fact weights;
    - **per adventure, for all twelve:** unlocked levels and quest stops, personal bests and plays for every level and quest stop, unlocked cutscenes (story and quest), whether the opening has been seen, and whether the adventure is finished. Story adventures keep **stars** for each stop. Racing adventures keep the **best trophy** (gold, silver, bronze or none) and its miss count for each stop.
- [Demo mode](#demo-mode) keeps a separate record of the same shape in `sessionStorage`, under the same key.
- The game saves automatically after every round, race, cutscene, setting change and adventure switch. There is no save button.
- **Upgrading a version 5 record:** in every save slot, the six **subtraction** adventures (Outer Space, Dinosaurs, Jungle Safari, River Run, Snowy Slopes and Balloon Flight) are **reset to not started**, since their old progress was earned on addition facts. Their unlocked levels and quest stops, stars, trophies, bests, plays, unlocked cutscenes and finished state are cleared. The six addition adventures, the fact weights, the name and avatar, the adventure played last and the device settings are kept. The save's progress percentage drops if it had passed stops in the reset adventures. The reset happens once, during the upgrade.
- **Upgrading a version 4 record:** every save slot keeps all it has, and gets the six racing adventures, none started. It is then upgraded from version 5 to version 6 as above.
- **Upgrading a version 3 record:** it is upgraded to version 4 as described here, then to versions 5 and 6 as above. It becomes **save slot 1**, named with the first preset (Captain Comet). Its adventures, weights and chosen adventure carry over. Its quest stops start locked, and each quest's first stop unlocks if its level is already passed. The quest branches appear on the map without a travel animation. Its mute setting becomes quick mute. Music and sound effects start on. The timer setting is dropped. The other three slots start empty.
- **Upgrading a version 2 record:** it is first upgraded to version 3 as below, then to versions 4, 5 and 6 as above, so levels that land in a subtraction adventure are cleared by the last step. Its levels move into the adventure that was selected (or Undersea if none was). Version 2 had 6 levels, so each old level's stars, best and plays carry over to the new level or levels it became:

  | Version 2 level | New levels |
  |-----------------|------------|
  | 1 Plus 1 and Plus 2 | 1 Plus 1, 2 Plus 2 |
  | 2 Sums to 10 | 5 Sums to 10 |
  | 3 Doubles and Near Doubles | 3 Doubles, 4 Doubles Plus One |
  | 4 Plus 9 and Plus 10 | 6 Plus 10, 7 Plus 9 |
  | 5 Bridge Ten | 8 Bridge Ten |
  | 6 All Mixed | 9 All Mixed |

  Levels unlock in order up to the first new level that isn't passed, and the player icon stands there. Stars and bests on passed levels further along are kept and show once the player reaches them. The opening and the cutscenes for the passed levels before the player icon are marked as unlocked, so they can be rewatched but don't auto-play. If all nine levels are passed, the adventure is marked finished and its ending is unlocked. Weights, mute, timer and the chosen adventure carry over.
- A **version 1** record keeps its weights, mute setting and theme, as before, and its levels, stars and bests are cleared. It then goes through the same version 3 → 4 → 5 → 6 upgrades.

## Look and feel

- The scene, colors, guide, map and music come from the current adventure.
- **Every graphic is SVG**, drawn for the game: no emoji, symbol characters or raster images, so it looks the same on every system (see [art.md](art.md)).
- Lots of motion: cards flip or slide in, answers pop and bounce, the map camera glides, props bob and glow, and strategy visuals animate step by step.
- Respects the system's `prefers-reduced-motion` setting: camera moves become cuts, travel becomes fades, and visuals show their steps one after another without movement.
- **Large touch targets** of at least 64px, and **big fonts**.
- Feedback never relies on red/green color alone. It always pairs color with an icon and a sound.
- Text contrast stays readable (WCAG AA for large text) in every adventure, including in speech bubbles over scenes.

## Platforms

One `dist/` build runs on both platforms. The game's screens, rules and saves are the same on each. Only the few things listed here differ. How the desktop app is built and released is in [desktop.md](desktop.md).

### Browser

- **Supported:** current versions of Chrome, Edge, Firefox and Safari, on laptops, Chromebooks and tablets (iPad and Android tablets), in landscape and portrait. Phones are not supported.
- Saves are in the browser's `localStorage` (see [Saving](#saving)).

#### Install and offline

The browser version can be installed like an app and played without internet (a **progressive web app**).

- A **web app manifest** gives the name (*Math Facts Adventures*, short name *Math Facts*), the app icon, a theme color, and `display: standalone`, so an installed game opens in its own window without browser bars.
- Installing uses the browser's own install button or "Add to Home Screen". The game never shows its own install prompt, since the players are kids.
- A **service worker** stores the whole build on the first visit: the page, scripts, styles, the icon sprite, fonts and any audio files. After one visit online, the game loads and plays fully offline.
- **Updates:** a newer build downloads in the background and is used from the next launch. The page never reloads during play, and updates never touch saves.
- Offline play needs `https` (or `localhost`). On plain `http` the game still runs, just not offline.

### Desktop app (Linux)

- A **Tauri 2** app that wraps the same build in a native window, using the system's web engine (WebKitGTK). There is no browser bar, and it needs no internet.
- **Packages:** `.deb` (Debian and Ubuntu), `.rpm` (Fedora) and `.AppImage` (any distribution), for 64-bit x86. They are not signed and don't update themselves: the player installs a newer package over the old one, and saves are kept.

#### Window

- The window title is *Math Facts Adventures*, with the app icon.
- The first time, it opens at **1280 × 800**, or 90% of the screen if that is smaller, centered on the main screen. It can be resized, but never smaller than **960 × 640**.
- It **remembers** its size, position, maximized state and fullscreen state between launches. If the saved position is no longer on any screen (e.g. a monitor was unplugged), it opens centered on the main screen.
- **Fullscreen:**
  - The **Fullscreen** switch in [settings](#settings-screen) turns it on and off, with a fullscreen icon and a word for its state.
  - **F11** turns it on and off from any screen.
  - **Escape** opens the pause menu, as in the browser, and does not leave fullscreen.
- **Quitting:** the title screen's [Quit button](#title-screen), closing the window, or **Ctrl+Q**, which works on any screen. Quitting during a level or quest stop drops the round, as **Back to map** does. Everything else is already saved.

#### Desktop saving

- Saves use the app's own `localStorage`, kept under the user's data folder. Uninstalling the app does not delete them. The record and its upgrades are the same as in the browser.
- Browser saves and desktop saves are separate. Moving saves between them is out of scope.

## Out of scope

- Phones
- Desktop apps for Windows or macOS
- App stores of any kind (see [desktop.md](desktop.md#later-app-stores))
- Code signing and auto-updates for the desktop app
- Moving saves between the browser and the desktop app
- An in-game install prompt for the browser version
- Multiplication and division
- Mixing addition and subtraction in one adventure, level or round, and switching an adventure's operation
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
