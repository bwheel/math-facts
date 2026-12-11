---
adventure: space
title: Bolt's Trip Home
guide: Bolt
goal: Fix up Bolt's rocket and fly Bolt home to the Far Galaxy.
hello: Beep boop, adventurer! It's Bolt. Are you ready to fly?
---

# Opening
music: mystery

## Panel
pose: happy
props: old-rocket:enter

Beep boop, adventurer! I'm Bolt, a robot astronaut. I am very far from home.

## Panel
pose: thinking
props: old-rocket
action: rocket-shakes

My home is in the Far Galaxy. But my rocket is old and very wobbly.

## Panel
pose: oops
props: old-rocket:bounce

It needs new parts for the long trip. We can find them on the way!

## Panel
pose: cheer
beat: blast-off

Will you fly with me, adventurer? Let's do some math and blast off!

# Level 1
intro: First we need fuel. Let's fill the tank!
pass: The fuel tank is full!
retry: The tank sprang a little leak. Let's fill it again, adventurer!

# After 1
music: happy
unlocks: fuel-tank

## Panel
pose: happy
props: fuel-tank:enter
action: tank-fills

Great job, adventurer! The fuel tank is full, all the way to the top.

## Panel
pose: surprised
props: fuel-tank
beat: blast-off

Three, two, one, blast off! We are flying up into space!

## Panel
pose: cheer
beat: fly-across

Look out the window, adventurer. Our first stop is the Space Station!

# Level 2
intro: My rocket fin is wobbly. The Space Station can help!
pass: Our robot friends fixed the fin!
retry: The fin is still a bit wobbly. Let's try again, adventurer!

# After 2
music: happy
unlocks: station

## Panel
pose: happy
props: station:enter
action: station-spins

Here is the Space Station! Lots of robot friends live and work here.

## Panel
pose: thinking
props: station

Robot Friend: Your fin was loose. We gave it new bolts. Now it is nice and tight!

## Panel
pose: cheer
props: station
beat: fly-across

No more wobbles! Thank you, friends. Next stop is the Moon!

# Level 3
intro: The Moon has rocks that hold power. Let's find one!
pass: We found a moon-rock battery!
retry: Moon dust got in our eyes. Let's look again, adventurer!

# After 3
music: adventure
unlocks: battery

## Panel
backdrop: moon
pose: happy
props: battery:enter
action: battery-glows

Look! This moon rock is a battery. It hums with power.

## Panel
backdrop: moon
pose: thinking
props: battery

We put a flag here, so we can find this spot again. Now the battery goes in.

## Panel
backdrop: moon
pose: cheer
beat: fly-across

My rocket feels stronger already! Next stop is Mars, the red planet.

# Level 4
intro: Mars is red and dusty. Do you see someone waving?
pass: We made a new friend on Mars!
retry: A dust storm blew by. Let's try again, adventurer!

# After 4
music: happy
unlocks: rover

## Panel
backdrop: mars
pose: surprised
props: rover:enter

A rover is rolling our way! It has a big, shiny antenna on top.

## Panel
backdrop: mars
pose: happy
props: rover, antenna:enter

Rover: Hi there! I have an extra antenna. Do you want it for your rocket?

## Panel
backdrop: mars
pose: cheer
props: antenna:glow
beat: fly-across

Yes, please! Thank you, Rover. Now my rocket can call home.

# Level 5
intro: Space rocks are zooming by! Let's fly carefully.
pass: We built a strong shield!
retry: A space rock bumped us back. Let's try again, adventurer!

# After 5
music: tense
unlocks: shield

## Panel
backdrop: asteroids
pose: surprised
beat: rocket-wobble

Whoa! So many space rocks are flying all around us!

## Panel
backdrop: asteroids
pose: thinking
props: shield:enter

I have an idea. Let's stick little rocks together to make a shield.

## Panel
backdrop: asteroids
pose: happy
props: shield
action: shield-up

Bonk, bonk! The rocks bounce right off. We are safe, adventurer!

# Level 6
intro: My engine is getting too hot. Is that a comet up ahead?
pass: The comet cooled down our engine!
retry: The engine is still a bit hot. Let's try again, adventurer!

# After 6
music: happy
unlocks: comet

## Panel
backdrop: ice
pose: oops
beat: rocket-wobble

Beep! My engine is too hot. We flew so far and so fast!

## Panel
backdrop: ice
pose: surprised
props: comet:enter
action: comet-glows

Comet: Hello, little rocket! I am made of ice. Here, take some to cool down.

## Panel
backdrop: ice
pose: cheer
props: comet:float
beat: fly-across

Ahh, nice and cool! Thank you, Comet. Let's zoom to the Ringed Planet.

# Level 7
intro: This planet has big rings made of crystals!
pass: The crystals lit up our star map!
retry: The crystals went dim. Let's try again, adventurer!

# After 7
music: mystery
unlocks: star-map

## Panel
backdrop: rings
pose: happy
props: crystal:enter
action: crystal-shines

The rings are full of shiny crystals. They glow like little lamps.

## Panel
backdrop: rings
pose: surprised
props: crystal, star-map:enter
action: map-lights

When I hold up a crystal, it lights up my star map!

## Panel
backdrop: rings
pose: cheer
props: star-map
beat: fly-across

The map shows a sparkly star cloud next. We are getting close!

# Level 8
intro: This cloud is full of glowing star dust. So sparkly!
pass: The star dust charged up our lights!
retry: The star dust floated away. Let's try again, adventurer!

# After 8
music: adventure
unlocks: star-cloud

## Panel
backdrop: star-cloud
pose: surprised
props: star-cloud:enter
action: cloud-sparkles

Wow! We are flying right through a cloud of star dust.

## Panel
backdrop: star-cloud
pose: happy
props: star-cloud

The star dust sticks to my rocket. Now all my lights are shining bright!

## Panel
backdrop: star-cloud
pose: cheer
props: star-cloud:float
beat: blast-off

My family will see us coming! Next stop, the Far Galaxy!

# Level 9
intro: We are almost home! Let's fly the last part.
pass: We made it to the Far Galaxy!
retry: We flew a little off course. Let's try again, adventurer!

# Ending
music: triumph
unlocks: bolt-family

## Panel
backdrop: home
pose: surprised
beat: rocket-wobble

Look, adventurer! I can see my home planet. We are landing!

## Panel
backdrop: home
pose: happy
props: bolt-family:enter

My robot family is here! They are waving and beeping hello.

## Panel
backdrop: home
pose: happy
props: bolt-family
action: family-waves

Robot Mom: Welcome home, Bolt! Thank you for bringing our little robot back, adventurer.

## Panel
backdrop: home
pose: cheer
props: bolt-family
beat: spin

Now it's time for a space party! You are a super star, adventurer!

# Quest 1
name: Docking Drill
icon: crate

# Quest 1 Opening
music: adventure

## Panel
pose: surprised
props: station:enter
action: station-spins

Beep beep! The space station is calling us on the radio, adventurer.

## Panel
pose: thinking
props: station, supply-pods:enter

Robot Friend: Our supply pods are floating away! Can you help us dock them?

## Panel
pose: cheer
props: supply-pods:bounce, station
beat: fly-across

Each quick answer docks one pod, adventurer. Let's beat the clock!

# Quest 1 Stop 1
intro: The first pods are drifting close. Dock them!
pass: Click! The first pods are docked!
retry: A pod floated past us. Let's try again, adventurer!

# Quest 1 Stop 2
intro: More pods are coming! Faster, adventurer!
pass: Half of the pods are home!
retry: The pods spun away. Let's try again!

# Quest 1 Stop 3
intro: The last pods are zooming by! Dock them fast!
pass: Every pod is docked and safe!
retry: So close! One pod got away. Let's try again, adventurer!

# Quest 1 Ending
music: happy
unlocks: supply-pods

## Panel
pose: cheer
props: supply-pods:glow, station

All the pods are docked! The station is full of supplies now.

## Panel
pose: happy
props: station:spin, supply-pods

Robot Friend: Thank you, Bolt! Thank you, adventurer! You are great at docking.

## Panel
pose: happy
props: supply-pods
beat: rocket-wobble

That was a fun drill. My robot circuits are buzzing with joy!

# Quest 2
name: Rover Rally
icon: race-flag

# Quest 2 Opening
music: adventure

## Panel
backdrop: mars
pose: happy
props: rover:enter

Rover: Hey, Bolt! Do you want to race me across the red dunes?

## Panel
backdrop: mars
pose: surprised
props: rover, rally-flag:enter

A rally race on Mars? Look, the finish flag is way over there!

## Panel
backdrop: mars
pose: cheer
props: rover:bounce
beat: fly-across

Quick answers make my rocket boots go zoom. Let's race, adventurer!

# Quest 2 Stop 1
intro: Ready, set, rally! Zoom over the first dune!
pass: We flew over the first dune!
retry: Our boots got stuck in the sand. Let's race again!

# Quest 2 Stop 2
intro: Red dust everywhere! Keep going fast!
pass: We are right next to the rover!
retry: The rover zoomed ahead. Let's race again, adventurer!

# Quest 2 Stop 3
intro: The finish flag is close! Full speed!
pass: We crossed the finish line!
retry: The rover just beat us. Let's race again, adventurer!

# Quest 2 Ending
music: happy
unlocks: rally-flag

## Panel
backdrop: mars
pose: cheer
props: rally-flag:glow

We won the rally! What a bumpy, dusty, fun race that was.

## Panel
backdrop: mars
pose: happy
props: rover:bounce, rally-flag

Rover: Great race! Let's leave the flag here, so we always remember it.

## Panel
backdrop: mars
pose: happy
props: rally-flag
beat: hop

You are the speediest math racer on all of Mars, adventurer!

# Quest 3
name: Crystal Catch
icon: crystal

# Quest 3 Opening
music: mystery

## Panel
backdrop: rings
pose: surprised
props: crystal:enter
action: crystal-shines

Whoa! The ring crystals are spinning out into space, adventurer!

## Panel
backdrop: rings
pose: thinking
props: crystal:spin, crystal-stack:enter

If we catch them fast, we can stack them up. Then they won't drift away.

## Panel
backdrop: rings
pose: cheer
props: crystal-stack:bounce
beat: fly-across

Each quick answer catches a crystal. Let's catch them all, adventurer!

# Quest 3 Stop 1
intro: Here come the first crystals. Catch them!
pass: We caught the first sparkly crystals!
retry: The crystals spun away. Let's try again, adventurer!

# Quest 3 Stop 2
intro: They are spinning faster now! Quick!
pass: Our crystal stack is getting tall!
retry: Some crystals slipped by. Let's try again!

# Quest 3 Stop 3
intro: The last crystals are zooming! Catch them fast!
pass: We caught every crystal!
retry: A crystal drifted off. Let's try again, adventurer!

# Quest 3 Ending
music: happy
unlocks: crystal-stack

## Panel
backdrop: rings
pose: cheer
props: crystal-stack:glow

Look at our crystal stack! It sparkles in every color.

## Panel
backdrop: rings
pose: happy
props: crystal-stack, crystal:glow

Now the crystals can't drift away. The planet's rings will stay so pretty.

## Panel
backdrop: rings
pose: happy
props: crystal-stack
beat: rocket-wobble

Thank you for your super quick thinking, adventurer. Beep boop, hooray!

# Quest 4
name: Star Shower
icon: shooting-star

# Quest 4 Opening
music: happy

## Panel
backdrop: home
pose: happy
props: bolt-family:enter

My robot family is having a big party tonight. You are invited, adventurer!

## Panel
backdrop: home
pose: thinking
props: bolt-family, shooting-stars:enter

Robot Mom: Can you light up shooting stars for the party? It would be so pretty!

## Panel
backdrop: home
pose: cheer
props: shooting-stars:glow
beat: blast-off

Each quick answer lights a star. Let's make a star shower, adventurer!

# Quest 4 Stop 1
intro: This time it's {set}! Light the first stars!
pass: The first shooting stars zoom by!
retry: The stars fizzled out. Let's try again, adventurer!

# Quest 4 Stop 2
intro: Now it's {set}! More stars, quick!
pass: The sky is full of sparkles!
retry: Some stars didn't light. Let's try again!

# Quest 4 Stop 3
intro: This time it's {set}! The biggest star shower yet!
pass: What a star shower!
retry: The party sky is still dark. Let's try again, adventurer!

# Quest 4 Ending
music: triumph
unlocks: shooting-stars

## Panel
backdrop: home
pose: cheer
props: shooting-stars:glow

Look up! Shooting stars are zooming all over the sky.

## Panel
backdrop: home
pose: happy
props: bolt-family:bounce, shooting-stars

Robot Mom: This is the best party ever! Thank you, adventurer!

## Panel
backdrop: home
pose: cheer
props: shooting-stars:float
beat: blast-off

You lit up the whole galaxy, adventurer. Beep beep, hooray for you!
