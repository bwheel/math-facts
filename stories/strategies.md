<!-- Level intro strategy lines and miss-hint templates, shared by all adventures.
     Each "# id" is a strategy from src/game/strategies.js: addition's
     first, then subtraction's. Keys:
       name    the trick's name
       intro   what the guide says in the level intro
               (count on has intro1 and intro2, for addition levels 1 and 2)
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

# countBack
name: Count back
intro: Start at the first number. Then hop back 1 or 2!
card: Hop back 1 or 2.
hint1: Start at {a}. Hop back one: {steps}.
hint2: Start at {a}. Hop back, hop back: {steps}.

# countUp
name: Count up
intro: Start at the smaller number. Hop up to the bigger one. The hops are the answer!
card: Hop from the small one to the big one.
hint: Start at {b}. Hop up: {steps}. Count the hops: {answer}!

# thinkDoubles
name: Think doubles
intro: Think of twins! 6 and 6 make 12. So 12 take away 6 is 6.
card: Twins! Take one, and its twin is left.
hint: {b} + {b} = {a}. Take away {b}, and {answer} is left!

# thinkDoublesPlusOne
name: Think doubles plus one
intro: 6 + 6 and one more make 13. So 13 take away 6 is 7!
card: Think of twins and one more.
hint: {small} + {small} = {double}. One more is {a}. So {answer} is left!

# frameTakeAway
name: Ten-frame take away
intro: Fill the ten-frame. Take some away. Then count what is left!
card: Fill the frame. Take some away.
hint: Put {a} in the frame. Take {b} away. That leaves {answer}!

# tensAndOnes
name: Tens and ones
intro: Take the ten, and the ones are left. Or take the ones, and the ten is left!
card: Take the ten, or take the ones.
hintTen: {a} is 10 and {ones}. Take away the 10. That leaves {answer}!
hintOnes: {a} is 10 and {ones}. Take away the {ones}. That leaves {answer}!

# takeTen
name: Take ten, give one back
intro: For minus 9, take away 10. Then put one back!
card: Take away 10, then put one back.
hint: {a} − 10 = {less}. Put one back: {answer}!

# stopAtTen
name: Stop at ten
intro: Take away enough to get to 10. Then take away the rest!
card: Go down to 10, then take the rest.
hint: Take {ones} to get to 10. Then take {rest} more: {answer}!

# pickTrickSub
name: Pick your trick
intro: Now all eight tricks are mixed up! Look at the numbers and pick the best one.
