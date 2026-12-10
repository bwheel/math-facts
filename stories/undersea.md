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
pose: happy
props: pearl:glow

Hello, adventurer! I'm Ollie the octopus. Every night, the Glow Pearl lights up our reef.

## Panel
backdrop: reef-dim
pose: surprised
props: pearl
action: pearl-fades
beat: wobble

Oh no! The Glow Pearl is gone. Now the reef is getting dark and cold.

## Panel
backdrop: reef-dim
pose: thinking
props: glow-sand:enter
action: sand-glows

Wait, look down there! The sand is glowing. Maybe the pearl went that way.

## Panel
backdrop: reef-dim
pose: cheer
props: glow-sand
beat: swim-down

Will you help me find the pearl, adventurer? Each math trick helps us swim deeper!

# Level 1
intro: The sand here glows! Let's follow the trail.
pass: We found the glowing trail! It goes into the kelp.
retry: The tide washed the trail away. Let's look again, adventurer!

# After 1
music: happy
unlocks: glow-sand

## Panel
backdrop: reef-dim
pose: happy
props: glow-sand:glow

You did it, adventurer! The glowing sand makes a long, bright trail.

## Panel
backdrop: reef-dim
pose: thinking
props: glow-sand

The trail goes into the Kelp Forest. Something shiny must have passed this way.

## Panel
backdrop: reef-dim
pose: cheer
beat: swim-across

Let's swim after it! Stay close to me. The kelp is very tall and twisty.

# Level 2
intro: The kelp is all tangled up. Let's swim through carefully!
pass: We made it through the kelp!
retry: We got a little tangled. Let's try that again, adventurer!

# After 2
music: happy
unlocks: seahorse

## Panel
backdrop: reef-dim
pose: surprised
props: seahorse:enter

Oh! A little seahorse is stuck in the kelp. Let's help it get free.

## Panel
backdrop: reef-dim
pose: happy
props: seahorse:bounce

Seahorse: Thank you! I saw something shiny swim by. It went toward Turtle Rock.

## Panel
backdrop: reef-dim
pose: cheer
props: seahorse
beat: swim-across

Thank you, little friend! Come on, adventurer. Let's go to Turtle Rock.

# Level 3
intro: A big old sea turtle lives on this rock. Let's say hello!
pass: The sea turtle wants to talk to us!
retry: The turtle is taking a nap. Let's try again, adventurer!

# After 3
music: happy
unlocks: turtle

## Panel
backdrop: reef-dim
pose: happy
props: turtle:enter

Hello, Grandpa Turtle! Have you seen a glowing pearl swim by?

## Panel
backdrop: reef-dim
pose: thinking
props: turtle

Turtle: I have, little ones. I saw the glow sink down, deeper and deeper.

## Panel
backdrop: reef-dim
pose: cheer
props: turtle:bounce
beat: swim-down

Deeper it is! Thank you, Grandpa Turtle. Next stop, the Coral Reef!

# Level 4
intro: The coral is so pretty! The crabs live here.
pass: We found the shell lantern, adventurer! Now we can see in the dark.
retry: The crabs hid in their shells. Let's try again, adventurer!

# After 4
music: adventure
unlocks: crab-lantern

## Panel
backdrop: deep
pose: thinking
props: crab-lantern:enter

The water ahead is very dark. How will we see down there?

## Panel
backdrop: deep
pose: happy
props: crab-lantern:glow

Crab: Take our shell lantern! It glows in the dark, so you can see.

## Panel
backdrop: deep
pose: cheer
props: crab-lantern
beat: swim-down

What a kind gift! Now we can swim into the deep, dark water.

# Level 5
intro: Warm bubbles pop up from the sea floor here. Tickly!
pass: We found a warm, bubbly current!
retry: The bubbles pushed us up a little. Let's try again, adventurer!

# After 5
music: adventure
unlocks: bubbles

## Panel
backdrop: deep
pose: surprised
props: bubbles:enter
action: bubbles-rise

Look at all the bubbles! The water here is warm, like a bath.

## Panel
backdrop: deep
pose: happy
props: bubbles

The warm water makes a current. It can carry us down super fast!

## Panel
backdrop: deep
pose: cheer
props: bubbles:float
beat: swim-down

Hold on tight, adventurer! Wheee! Down, down, down we go!

# Level 6
intro: An old ship sank here long ago. Let's look inside!
pass: We found an old treasure chest!
retry: The ship creaked and we swam back. Let's try again, adventurer!

# After 6
music: mystery
unlocks: chest

## Panel
backdrop: deep
pose: surprised
props: chest:enter
action: chest-opens

Look, adventurer! An old treasure chest. Let's open it up.

## Panel
backdrop: deep
pose: thinking
props: chest

There is a map inside! It shows the way down to the Deep Trench.

## Panel
backdrop: deep
pose: happy
props: chest
beat: swim-across

The map says to swim through Whale Pass next. Let's go!

# Level 7
intro: This is Whale Pass. Listen! Can you hear singing?
pass: A gentle whale is singing to us!
retry: The song got too quiet to hear. Let's try again, adventurer!

# After 7
music: happy
unlocks: whale

## Panel
backdrop: deep
pose: surprised
props: whale:enter

Wow, a whale! It is so big. But it looks very gentle.

## Panel
backdrop: deep
pose: happy
props: whale
action: whale-sings

Whale: Follow my song, little friends. It will lead you to the trench.

## Panel
backdrop: deep
pose: cheer
props: whale:float
beat: swim-down

What a pretty song! Thank you, whale. Let's follow it down.

# Level 8
intro: It is so dark here. Let's look for a light!
pass: The jellyfish are lighting the way!
retry: The water got too dark to see. Let's try again, adventurer!

# After 8
music: tense
unlocks: jellyfish

## Panel
backdrop: trench
pose: thinking
props: jellyfish:enter

It is very dark here. But look! Tiny lights are floating our way.

## Panel
backdrop: trench
pose: happy
props: jellyfish
action: jellies-glow

They are friendly jellyfish! They glow to show us the way down.

## Panel
backdrop: trench
pose: cheer
props: jellyfish:float
beat: swim-down

Don't worry, adventurer. We are safe with our new friends. Down we go!

# Level 9
intro: This is the Deep Trench. I think the pearl is close!
pass: We found the Glow Pearl!
retry: Something swam away in the dark. Let's try again, adventurer!

# Ending
music: triumph
unlocks: pearl-angler

## Panel
backdrop: trench
pose: surprised
props: anglerfish:enter, pearl:glow
action: angler-shy

Look, it's the pearl! A little anglerfish is holding it. It looks scared.

## Panel
backdrop: trench
pose: thinking
props: anglerfish, pearl

Anglerfish: I'm sorry. I took the pearl because I'm afraid of the dark.

## Panel
backdrop: deep
pose: happy
props: anglerfish:bounce, pearl:glow

That's okay, little friend. Come live on our reef! We can share the light.

## Panel
backdrop: reef-glow
pose: cheer
props: pearl-angler:grow
beat: hop

The reef glows again! Thank you, adventurer. You are the best math explorer in the sea!
