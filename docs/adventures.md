# Adventures

Read this to add an adventure or rework one. For how adventures play, see
[SPEC.md](SPEC.md#adventures). For the story text, see [stories.md](stories.md).

## What an adventure is made of

| File | What it holds |
|------|---------------|
| `src/themes/<id>.js` | The operation it practices, the guide, player icon, map layout and world art, the 9 stops' names and icons, story props, backdrops, actions, beats, burst, parade, phrases, sound flavor and music data. A racing adventure also has its vehicle, rival vehicles, answer marker, road, finish line, podium and engine |
| `src/themes/<id>.css` | Colors, scene styling, guide motion and the timer bar decoration (in a racing adventure: the speedometer and place badge) |
| `stories/<id>.md` | Every line of text: cutscenes, level and quest lines, quest names and icons, and in a racing adventure the rivals ([stories.md](stories.md)) |
| `assets/icons/<id>/` | 9 stop icons and 4 quest icons ([art.md](art.md)) |

**The field list is at the top of `src/themes/index.js`.** That comment is the
one reference for what a theme module exports. Shared building blocks are in
`src/themes/scene.js` (scenes and props), `src/themes/racing-kit.js` (road
markers, finish line, podium), `src/ui/art.js` (the guide face kit) and
`src/story/story-kit.js` (poses, prop actions and shared beats).

Stop names live in the theme module (`stops`). Chapter text, map props and
quest names live in the story file. No other doc lists them, so look there.

## Adding an adventure

1. Write `src/themes/<id>.js` and `src/themes/<id>.css`.
2. Link the stylesheet in `index.html`. Don't import CSS from the theme module:
   the story build imports `src/themes/index.js` under plain Node, and a CSS
   import breaks it.
3. Write `stories/<id>.md`.
4. Draw the 13 icons in `assets/icons/<id>/`.
5. Add the adventure to `STORY_THEMES`, or (with `kind: 'racing'` and a `race`
   field) to `RACING_THEMES`, in `src/themes/index.js`.
6. Run `npm test`. The tests check that every adventure provides what the game
   needs and that every id its story uses exists. Restart `npm run dev` so the
   story build sees the new file.

Pick its operation (`op`) so the two stay balanced, and update the table in
[SPEC.md](SPEC.md#operations). Adding an adventure also changes the stop count behind the progress percentage
and the title screen's guides, so check [SPEC.md](SPEC.md) where twelve
adventures or 252 stops are mentioned.

## Content rules

- Stories are gentle and kind: no villains who get hurt, and no scary moments
  without a quick reassurance.
- Original characters only: no licensed characters, brands or look-alikes.
- The guide is the adventure's mascot. It does all the talking and calls the
  player "adventurer". The player is never drawn as a character; the player
  icon marks them on the map.
- Bonus quests are races and hurry-up games, which suits their timed rounds.
- Rivals are friends. They cheer, wave and say kind things when they pass the
  player or are passed. Nobody crashes, and nobody is mean about winning.
- Story text never names the operation or a trick, so it reads well whichever
  facts the adventure practices. The strategy lines teach the math.
- A race the player doesn't win is still part of the story: 2nd and 3rd place
  are never treated as bad.

## Music

Every track is generated in code from note and pattern data in the
adventure's `music` field (see `src/audio/music.js`). To use a recorded track
instead, add the file under `assets/audio/` (e.g.
`assets/audio/undersea/map.mp3`) and name it, without `assets/`, in
`music.files`, e.g. `files: { map: 'audio/undersea/map.mp3' }`. If the file is
missing or fails to load, the generated track plays.

Track ids: `map`, `level1`…`level9` (`race1`…`race9` in racing adventures),
the quest loops `quest1s1`…`quest4s3` (quest, stop) and the cutscene moods
`mystery`, `happy`, `adventure`, `tense` and `triumph`. The shared title theme
is `TITLE_MUSIC` in `src/audio/music.js`, with its own `files: { title }`.

## The twelve adventures

Which adventures are addition and which are subtraction is in
[SPEC.md](SPEC.md#operations).

### Story adventures (flash cards)

| Adventure | Guide | Player icon | Goal | Map layout |
|-----------|-------|-------------|------|------------|
| **Undersea**: *Ollie and the Missing Glow Pearl* (default) | Ollie the octopus | A little yellow submarine | Find the Glow Pearl and bring light back to the reef | A dive **downward**: the path zigzags from the sunny surface down into the dark trench, and the water darkens with depth |
| **Outer Space**: *Bolt's Trip Home* | Bolt the robot astronaut | A rocket | Fix up Bolt's rocket and fly Bolt home to the Far Galaxy | A **spiral outward** from Earth along a dotted orbit trail, past planets and stars |
| **Dinosaurs**: *Pip Finds the Herd* | Pip the baby dinosaur | A dino footprint | Follow the herd's tracks and find Pip's family on Dino Peak | A trail running **left to right** over hills, down into a swamp, past a volcano, then switchbacks **up** the peak |
| **Jungle Safari**: *Mango and the Sunrise Drum* | Mango the monkey | A compass | Find the lost drumsticks and play the Sunrise Drum so the jungle sings again | A **climb upward**: from the river at the bottom, up vines and past the waterfall into the treetops, then up stone stairs to the mountain |
| **Magic Rainbow**: *Luna and the Lost Colors* | Luna the unicorn | A glowing star | Collect the rainbow's six lost colors and paint the rainbow again | **Floating islands** in the clouds, joined by rainbow arcs that gain color as you go |
| **Construction Site**: *Dusty Builds the Clock Tower* | Dusty the dump truck | A hard hat | Build the town a new clock tower before the big festival | A **top-down town map**: roads with right-angle turns, a river crossing and a hill, ending at the town square |

### Racing adventures (races)

| Adventure | Guide | Vehicle (player icon) | Rivals | Answer marker | Go word | Goal | Map layout |
|-----------|-------|-----------------------|--------|---------------|---------|------|------------|
| **Speedway**: *Zip and the Sunset Cup* | Zip the jackrabbit | A little red race car | Tilly the tortoise (dune buggy), Gus the gecko (go-kart), Hoot the burrowing owl (rally car) | Cone gates with number signs | "Vroom!" | Race across the desert and win the Sunset Cup at the Sunset Speedway | A desert highway that curls in a big **S** across the map, past mesas and cactus, to the speedway stadium |
| **River Run**: *Splash and the Lantern Festival* | Splash the otter | A small speedboat | Dot the duck (paddle boat), Fern the frog (lily-pad raft), Bramble the beaver (log canoe) | Floating buoys | "Splash!" | Carry the Sun Lantern down the river to the bay before the Lantern Festival starts | A river that winds from the hills at the **top left** to the bay at the **bottom right**, splitting around islands |
| **Snowy Slopes**: *Flurry's Big Downhill* | Flurry the arctic fox | A snowboard | Hazel the hare (skis), Moe the moose (toboggan), Pocket the penguin (sled) | Slalom flags | "Shred!" | Snowboard down the mountain with a snow globe gift for Grandma Fox's birthday | Ski-trail **switchbacks down** from the summit, through pine woods and an ice cave, to the cabin in the valley |
| **Balloon Flight**: *Breeze and the Flower Seeds* | Breeze the goose | A hot-air balloon | Mitzi the mouse (teacup balloon), Acorn the squirrel (leaf glider), Ribbit the frog (bubble balloon) | Fluffy clouds | "Up, up!" | Fly magic flower seeds across the land so the Bare Hill can bloom | A bird's-eye **patchwork countryside**. A dotted wind trail swoops in big loops over fields, a lake, a town and a forest |
| **Park Ride**: *Rocco and the Park Party* | Rocco the raccoon | A BMX bike | Sprocket the squirrel (scooter), Coo the pigeon (roller skates), Biscuit the puppy (skateboard) | Park signs on little ramps | "Pedal!" | Ride around the city park inviting everyone to the summer Park Party | A bike trail that **spirals inward** around a big city park, over bridges and past a pond, to the bandstand in the middle |
| **Valley Railway**: *Clover and the Harvest Express* | Clover the badger | A little steam engine | Billy the goat (freight engine), Maple the cow (milk train), Dash the hedgehog (handcar) | Track signals | "All aboard!" | Gather the harvest from every farm and bring it to the Harvest Fair | A rail line through a farm valley: it runs beside the river, loops through a spiral tunnel and crosses a tall trestle to the fair |

In the railway race the 3 lanes are 3 parallel tracks, and a lane change is a
track switch. In the balloon race the lanes are 3 wind lanes. Every other race
uses 3 lanes of its road, river, slope or path.
