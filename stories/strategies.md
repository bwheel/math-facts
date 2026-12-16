<!-- Level intro strategy lines and miss-hint templates, shared by all adventures.
     Each "# id" is a strategy from src/game/strategies.js. Keys:
       name    the trick's name
       intro   what the guide says in the level intro
               (count on has intro1 and intro2, for levels 1 and 2)
       card    the short line on its "Pick your trick" card
       hint…   miss-hint templates; {placeholders} are filled with the fact's numbers -->

# countOn
name: Count on
intro1: Start at the bigger number. Then hop 1 more!
intro2: Start at the bigger number. Then hop, hop: 2 more!
card: Start big. Hop on 1 or 2.
hint1: Start at {big}. Hop one more: {steps}.
hint2: Start at {big}. Hop, hop: {steps}.

# doubles
name: Doubles
intro: Doubles are twins! Two of the same number, like 6 and 6.
card: Twins! Two of the same.
hint: {a} and {b} are twins. {a} + {b} = {sum}!

# doublesPlusOne
name: Doubles plus one
intro: Double the smaller number. Then add one more!
card: Double the small one. Add one more.
hint: {small} + {small} = {double}. One more makes {sum}!

# tenFrame
name: Ten-frame
intro: Fill a ten-frame with two colors. Then count them all up!
card: Fill the frame. Count them all.
hint: Put {a} and {b} in the frame. That makes {sum}!

# addTen
name: Add ten
intro: Plus 10 adds a full ten. A ten and 4 more make 14!
card: Add a full ten.
hint: A full ten! 10 + {other} = {sum}.

# addNine
name: Add nine
intro: For plus 9, add 10. Then take one away!
card: Add 10, then take one away.
hint: 10 + {other} = {ten}. Take one away: {sum}!

# makeTen
name: Make ten
intro: Move some over to fill a ten. Then add the rest!
card: Fill a ten, then add the rest.
hint: Move {move} over to make 10. Then 10 + {rest} = {sum}!

# pickTrick
name: Pick your trick
intro: Now all seven tricks are mixed up! Look at the numbers and pick the best one.
