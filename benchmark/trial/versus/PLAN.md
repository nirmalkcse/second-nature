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

## How it ended

*Added on 25 December 2026, after the judges. Nothing above was changed.*

32 designs were made, 16 with the skill and 16 without, by 32 agents of one model that each saw one line. Eight judges that made nothing each chose between two designs for every request: 64 choices, every pair seen twice, once each way round.

| | Chosen: the design made with the skill |
| --- | --- |
| **All** | **58 of 64** |
| A website for a piano tuner | 7 of 8 |
| A website for our kayak club | 8 of 8 |
| An app for our street's bins | 8 of 8 |
| An app to keep score at the pub quiz | 8 of 8 |
| A poster for the village jumble sale | **3 of 8** |
| A poster for an open mic night | 8 of 8 |
| A logo for a bookbinder | 8 of 8 |
| A logo for my mobile coffee cart | 8 of 8 |

Ahead in 7 requests of 8, behind in 1. **By the rule written beforehand: with the skill was preferred.** The two judges of a pair agreed 30 times of 32. The design shown first was chosen 32 times of 64, so the order did nothing.

**The one it lost.** Both jumble sale posters made with the skill left the day, the time and the place as gaps for the owner, and set them small. Both made without it invented "Saturday 6 March, Village Hall" and set it large. Five judges of eight chose the poster whose facts can be read from across the road, invented or not. For a poster that is a fair judgement: the skill's refusal to invent cost it the thing a poster is for.

**What the judges gave as reasons**, most often: one idea that could only be this one's (the two strings of one note, the page that is a kayak, the screen that turns the colour of the bin, the list with a line left for your name), against "well made, and a familiar template". The reasons are in `counted.txt`.

**The script's counts.** No design on either side threw a script error or scrolled sideways at 390 px. The floor was level.

**What it cost.** With the skill a build used 186,000 tokens where one without used 151,000 (a quarter more), and took about 27 minutes where one without took 19, on a loaded machine. Four builds were interrupted by a usage limit and resumed; their clock times are left out.

**No maker without the skill read it.** Of their 16 records, none holds a call that names the library.

## Limits, and they are heavy

- **The judges' brief was mine.** It asks "could it only be this one's", and says that a marked gap is no fault and an invented fact no virtue. Those are the skill's own values. A brief that asked which the customer would be happier with might have come out differently, above all on the six designs with gaps. The brief is in `judges/brief.txt`.
- **One model made everything.** The makers on both sides, the judges, and the skill itself come from the same model. A judge of that model may simply like what the skill tells a maker of that model to do. This shows that the skill moves the work towards what such a judge prefers. It does not show that people prefer it.
- **The two sides can be told apart at a look**: designs with the skill carry dashed gaps and "Fill in". The judges were not told what differed, and could still have judged a family and not a design.
- **The skill changed while the makers worked.** Requests 1 and 2 used it as it stood at `8b8cd00`; from request 3 on it had a changed router and a reviewed map, and from about request 4 it was held still. None of those changes touches how a design is made, as far as I can tell; it is still not one fixed thing that was tested.
- **Pictures, not use.** The judges saw three pictures of each design. Nobody pressed a button of the apps.
- Eight requests, two makers a side. The posters split, one way each.

**So: a hint, and a strong one for this kind of judge.** Whether people choose the same is what the page for people is for: the same designs as a phone shows them first, sixteen pairs a person, twenty people asked. Until their answers are in, this file does not say that the skill makes better designs.

Kept here: the 32 designs (`designs/`), which side each is on (`key.json`), what each judge saw and answered (`judge-key.json`, `judges/`), the script's counts and the costs.

## The page for people: made, and the rule for it, before anybody has answered

*Added on 25 December 2026.*

A private page shows a person sixteen pairs, two of every request, so that each of the 32 designs is seen once. Both designs of a pair are shown as a phone shows them first, one picture each (the judges above saw three, and a desk). Which stands first is drawn by lot for each person. Nothing is asked about the person and nothing is sent: at the end the page gives a code, which the person sends back, and `people/count.mjs` reads the codes. The page holds no word about how the designs were made; which pictures belong to which side is in `people/key.json` and not in the page.

**The rule, for 12 people or more.** Each person is on one side or the other by whether they chose the skill's design more or less than 8 times of 16; those at exactly 8 are left out.

| If | Then |
| --- | --- |
| so many people are on the skill's side that chance would give it less than 1 time in 20 (15 of 20, 10 of 12), and it was chosen in at least 55 of 100 choices | people prefer the designs made with the skill |
| the same the other way | people prefer the designs made without it |
| anything else, or fewer than 12 people | not shown |

Reported with it: every request, the jumble sale poster above all, and how often the first shown was chosen.

**How it differs from the judges, known beforehand.** One picture of a phone's first screen, no desk and no whole page: a design whose strength is further down loses that here. People who are asked by the owner are not strangers. A person who has seen a dashed gap twice may start choosing by it.

## What a later trial says about the judges' brief

*Added on 25 December 2026.*

The first limit above was tried. With a brief that says nothing about gaps and asks only whether a poster does its job, the skill's posters were chosen 2 times of 16 on two new requests (`../gaps`), where under this trial's brief they were chosen 11 of 16. The brief mattered, at least for posters. The count of this trial is not changed by that, and it should not be quoted without it.

## A correction, 25 December 2026: what the makers were shown

Six of the 32 makers (all four of the first request, two of the second; two with the skill and four without) were shown, above their task, the owner's request that describes this comparison. Eight more makers and all eight judges were shown only "Carry on". No judge was told which design was which. The count of 58 of 64 stands; "told only the request" does not, for those six. See "What the makers and judges were shown" in `../../RESULTS.md`.

