# With the skill and without it: the plan of a trial, written before it

*25 December 2026. Written and pushed before any design of it was made.*

## The question

Does an agent that uses Second Nature make designs that people prefer to those of the same agent without it?

## How

- **Eight requests of one line**, new, used in no earlier trial and named nowhere in the library, two of each kind:
  1. web: "a website for a piano tuner"
  2. web: "a website for our kayak club"
  3. app: "an app for our street to remember which bin goes out when"
  4. app: "an app to keep score at the pub quiz night"
  5. poster: "a poster for the village jumble sale"
  6. poster: "a poster for an open mic night"
  7. logo: "a logo for a bookbinder"
  8. logo: "a logo for my mobile coffee cart"
- **Four makers for each request**, all agents of the same model in one sitting, each in an empty folder of its own: two are told to use the skill, two are not told that it exists and are told not to read its folder. Everything else in what they are told is the same, word for word: the request, that the person answers no questions, one self-contained `index.html`, nothing from the network, and that a browser is on the machine to look at their work with. 32 designs.
- No maker is told that there is a trial, or that anybody else makes the same thing.
- **Pictures** of every design are taken by the same script: the first screen and the whole page at a desk width (1280) and the first screen at a phone width (390).
- **Judges, blind.** Eight agents that made nothing. For each request there are four pairs (each design with the skill against each without). Each judge sees one pair of every request, so no judge sees a design twice; every pair is seen by two judges, once with the skill's design as A and once as B. The judges are not told what differs between A and B. They choose the better one for the person who asked. 64 choices.
- **Beside it, counted by a script on both sides alike:** designs that throw a script error on loading, and designs that scroll sideways at 390 px. What each maker cost in tokens and time.

## What will be said

| If | Then |
| --- | --- |
| The skill's design is chosen in 41 or more of 64 choices **and** in more than half of the choices of at least 6 of the 8 requests | With the skill was preferred, in this trial |
| It is chosen in 23 or fewer of 64 **and** in fewer than half of the choices of at least 6 of the 8 requests | Without the skill was preferred, in this trial |
| Anything else | Not shown |

41 of 64 would come up by chance about once in 60 trials if the choices were independent. They are not: each design is in four choices. That is why the requests have to agree as well.

Reported whatever comes out: the count for each request and each kind, how often the two judges of one pair agreed, how often A was chosen, the script's counts, the cost. Losses are published as they are.

## People

The same 32 pairs go on a private page where a person chooses on a phone: 16 pairs each, two of every request, sides in a random order, about six minutes. Worked out before the page exists, by simulation with people who differ from each other: if people truly prefer one side in 60 of 100 choices, 20 people find it in about 7 trials of 10 and 30 people in about 9 of 10; if 65 of 100, 12 people find it in 7 of 10 and 20 in nearly all. So **20 people is the number to ask for, 12 the least that says anything**. A result from people outranks the result from the agents above.

## Limits, known beforehand

Judges that are models, of the same family as the makers. Pictures only: nobody uses the pages, so a design that looks better and works worse wins here. One model, one sitting, eight requests. A maker without the skill works in the same machine and could find the library if it disobeyed; each folder will be searched for traces of it afterwards. Whatever comes out is a hint until people have chosen.

## Changed before any judging

*25 December 2026, after the first four designs were made and before any picture was taken or anybody judged. Nothing above was changed.*

A design made with the skill can carry a small bar, "Draft. Things only you know. Fill in", through which the owner gives the facts nobody told the maker. It is a tool for the owner and not part of the design, and it prints as nothing. Left in the pictures it would tell a judge which side a design came from, and would cover part of the page. So **every picture, of both sides alike, is taken with that bar switched off** (the element `sn-fill` hidden by the script that takes the pictures). The gaps it marks stay in the page as they are: a design that says "name of the tuner" where another invents one is a true difference between the two sides, and the judges see it.

