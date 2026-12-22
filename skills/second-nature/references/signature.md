# The signature method

*How to make something that could only be for this subject: ask, widen, choose, build, test, and show only what gets through.*

The rest of the library keeps work from being bad. This file is for making it good enough to be remembered. Use it whenever the work has a face: a site, a redesign, a poster, a pack, a brand, a new product. Skip it for a fix, a form or one more screen in a system that already has decisions ([DESIGN.md](#7-lock-the-decisions) holds them).

**Goes with:** [contrasts](contrasts.md) (rules as avoid and prefer) · [recasts](recasts.md) (other forms for each component) · [originality](originality.md) (why work converges) · [color/combining](color/combining.md) · [rubrics](rubrics.md).

## Contents

1. The path at a glance
2. Ask
3. Find what is true, and name what is typical
4. Widen, then draw
5. Sketch and choose
6. Build
7. Lock the decisions
8. The gate: what is thrown away
9. Prove it, and learn from it
10. When there is nobody to ask
11. How sure we are
12. Checks

## 1. The path at a glance

| Step | You do | Tool (from the skill folder) | You have |
| --- | --- | --- | --- |
| Ask | Up to four questions, once | `scripts/concept.mjs questions page` | Answers, or stated assumptions |
| Look | List true things; list the typical version | `scripts/concept.mjs typical page` | What to use, what to avoid |
| Widen | Three concepts that share nothing; five unlikely ideas for the one memorable thing | `scripts/concept.mjs deal`, `scripts/widen.mjs` | Three directions |
| Sketch | One first view each, real words | `scripts/concept.mjs board` | A choice, made by looking |
| Build | The chosen one, with one or two recast components | `scripts/concept.mjs recast hero` | A complete piece |
| Gate | Measure, score, judge blind; fix or drop | `scripts/gate.mjs` | Only what is good enough |
| Lock | Write the decisions down | `scripts/lock.mjs write` | `DESIGN.md` |
| Prove | Compare with what was there | `scripts/proof.mjs before after` | Numbers a client can check |
| Learn | Note what they chose and corrected | `scripts/learn.mjs note` | A better start next time |

**Size it to the job.** One poster or one page: all of it, in one sitting. One new screen in an existing product: steps 6 and 8, against `DESIGN.md`. A tweak: none of it.

## 2. Ask

- Read the brief, the files and the live site first. Drop every question they already answer.
- Ask at most four, together, once. Then work. `questions page --redesign` swaps in what hurts and what must stay.
- The answer that matters most is one true detail nobody else could give: a tool, a habit, a place, an object, a word they use. If the answer is general ("quality, passion"), ask for the last thing a customer said.
- Agree the reach: **finer** (familiar, better made: replace 3 typical choices), **ours** (6), or **memorable** (9). It sets how strict the gate is.
- Ask what must never appear. It removes more bad work than any description of what they like.

## 3. Find what is true, and name what is typical

1. Write ten true things about the subject: materials, tools, sounds, marks, units, places, times of day, what people do with their hands, what goes wrong. Things you could photograph.
2. Run `typical` for the medium. Read the twelve choices nearly everyone makes, and mark the ones the brief is pulling you toward.
3. Choose which to replace, as many as the reach asks for. For each, write what replaces it and which true thing asks for it. A replacement with no reason is a second cliché.

**There are two layers of default.** The first is the obvious one: a gradient, three cards, a centred headline. The second is the fashionable escape: cream with a serif and terracotta, black with one neon colour, a grid full of tiny capitals, "brutalist". `widen.mjs worn` lists both. The brief outranks the list: a pizza oven company may well want terracotta, and then it should be their terracotta.

**What stays typical.** Where the menu is, how a form works, what a link looks like, how checkout runs. Being different there costs people time and earns nothing.

## 4. Widen, then draw

A model asked for an idea gives the most likely one; asked for three, it gives that one three ways. Two tools get past this, and both let a script choose.

**Structure is dealt.** `deal page --subject "…" --reach memorable --feel calm,night` gives three hands with nothing in common: structure, type voice, colour strategy, picture, rhythm and one physical mechanism. For each, name the thing from the subject that fills it. If nothing fits an axis, swap that axis or deal again with `--round 2`. Never force it.

**The memorable thing is drawn.** `widen.mjs ask concept --subject "…"` prints the wording: five answers, each with the chance that another designer would reach it, all under 0.10, each tied to a true thing. Save them; `widen.mjs draw ideas.json --n 1` throws out the likely, the worn and the unfounded, holds back the idea that came first, and picks. Use it wherever the first answer would be the usual one: the headline, the main picture, the empty state, the poster's one idea.

**Then judge the draw with taste.** The draw gives variety, and variety is not quality. If the drawn idea needs explaining, take a spare. Going back to the first idea because it is the best is allowed: say so, and expect that others had it too.

## 5. Sketch and choose

- Build each concept's first view only: one HTML file, real words, its own type and colour, at 1440 × 900 and 390 × 844. An hour of polish here is wasted.
- They must differ when shrunk to a thumbnail and turned grey. If two look alike, one is not a concept.
- Run each through `gate.mjs` before showing it. A sketch that fails the floor is fixed or dropped, never shown with an apology.
- Show them side by side: `concept.mjs board a.html b.html c.html`. Say one sentence for each: the true thing it is built on. Recommend one.
- Ask one question: which is closest, and what would they take from the others? Record it with `learn.mjs note chosen` and `learn.mjs note dropped`.

## 6. Build

1. **One idea carries it.** Name the memorable thing and give it the space, the size and the time. Everything around it gets quieter.
2. **The message lands before the idea does.** Say what it is and what happened in the first thing read; the clever part rewards the second look. Avoid a picture that must be solved before the news arrives; prefer the news set large with the picture as its proof. The first screen of a page asks for one choice, with the rest one step down.
3. **Recast one or two components**, using `recast <component>`: a price list set like the menu it is, a process drawn as the route it takes. The control still works the way people expect.
4. **Use [contrasts.md](contrasts.md) while writing code.** It is the shortest form of the rules.
5. **Colour covers as much as the piece can carry.** A tool used all day stays mostly neutral. A poster, a pack or a landing page may be a colour ([color/combining.md](color/combining.md)).
6. **Spend motion once.** One orchestrated moment that explains the idea, and quick answers to touch. Content is visible without it.
7. **Finish the small parts**: the empty state, the error, the footer, the focus ring, the 404, the favicon. That is where people can tell.
8. **Upgrading something that works?** Change tokens, spacing, hierarchy and states in passes. Keep routes, logic, data bindings, names and accessibility attributes as they are, and send small diffs ([improve.md](improve.md)).

## 7. Lock the decisions

`lock.mjs write index.html --concept "the roast log" --density calm --never "photos of beans; gradients"` reads the drawn page and writes colours, faces, sizes and corners into `DESIGN.md`. Every later page starts by reading it. `lock.mjs check other.html` names anything that was never decided. A new value is allowed; it just has to be on purpose.

## 8. The gate: what is thrown away

Nothing is shown until it has passed three doors. Each is stricter than the maker would be alone.

| Door | Asks | Decided by |
| --- | --- | --- |
| Floor | Can everyone read and use it, on a phone, without waiting? | Measurement |
| Sameness | Is it still like everything else, for the agreed reach? | Measurement |
| Judgement | Eight questions, one per pillar plus "cover the name" | Someone who did not make it |

1. `gate.mjs a.html b.html --reach memorable`. Fix what it names, first door first.
2. Add `--blind judging`. It makes a folder of numbered screenshots and a sheet, with one deliberately typical page mixed in.
3. Give that folder, and nothing else, to a judge: the `design-judge` agent, any fresh agent, or a person. Never judge your own work, and never tell the judge which one is yours.
4. `gate.mjs --verdicts verdicts.json --key judging-key.json`. A judge who approves the typical page, gives straight fives, or quotes the headline of another design, is set aside.
5. **At most three rounds.** Most of the gain comes in the first. A design that fails three times has a weak idea: go back to step 4 of this method, or show it and name its faults.

**A measured fault stands whatever the judge says.** The judge advises on what cannot be measured, and nothing else. For print and packs, use the medium's page in [rubrics.md](rubrics.md) as the floor and the same eight questions for the judge.

**Tell the person what was dropped, in one line**: how many were made, how many got through, and why the others did not.

## 9. Prove it, and learn from it

- **Proof.** `proof.mjs old.html new.html --out proof.html` compares what a browser can measure and writes a page with both versions. It says what changed. It does not say people prefer it: for that, watch five people use it or run an experiment ([quantitative-ux.md](quantitative-ux.md)).
- **What they say is the best evidence.** When someone corrects you, `learn.mjs note corrected "less text in the header" --on navigation`. When they love something, `note praised`.
- **Lessons.** `learn.mjs lessons --write` keeps up to twelve: every correction, and any fault that stopped three different pieces. Read `.second-nature/lessons.md` at the start of the next job.
- **The record stays in the project** and is never sent. Do not write names, prices or anything private in a note.

## 10. When there is nobody to ask

Work in express mode. Answer the questions yourself from the brief and the files, write each assumption in one line, choose the reach the brief implies ("ours" if it says nothing), make the three sketches, let the gate and a blind judge choose, and build the winner. Deliver it with the assumptions and the runner-up, so one reply can change course.

## 11. How sure we are

| Claim | Evidence |
| --- | --- |
| Asking for several answers with their chances gives more varied results | B: 1.6 to 2.1 times by a text-similarity measure, in writing tasks (Zhang et al. 2025). A small panel of people also saw more variety. Visual design was not tested there |
| Sampling options gives more varied designs | B: more distinct themes, but in a trial over 54 days people corrected them as often as before ("Enabling Creative Exploration for Vibe Design Agents", 2026) |
| Separate questions judge better than one score | B: 69.5% agreement with people's choices against 48.5%, on 200 web tasks. Most of the gain was fewer ties; wrong picks hardly changed ("Vision-Guided Iterative Refinement", 2026) |
| The first round of fixing helps most | B: about +6%, then +1.6 and +0.9, for the weakest of three models, scored by a model. The other two gained less (same paper) |
| Some models prefer their own work, and model judges can be talked round | B: strong in GPT-4, near zero or reversed in several of the eight models tested (Wataoka et al. 2024). Persuasive wording raised scores for wrong maths answers (Hwang et al. 2025) |
| "The message lands before the idea does" | C: from our own trial of three briefs, where designs made with this method scored higher on finish and fit, and lower on being understood at once. Not tested again since |
| Our sameness score and pass marks | C: our judgement, tuned on a small set of pages. Change them if they stop good work |

## 12. Checks

- [ ] One true thing about the subject can be pointed at on the screen
- [ ] The number of typical choices replaced matches the reach, each with a reason
- [ ] Three concepts existed as pictures before one was built, and they differ as grey thumbnails
- [ ] One memorable thing; everything else is quieter
- [ ] Navigation, forms and checkout work the way people expect
- [ ] It passed the floor and the sameness door, and someone who did not make it judged it blind
- [ ] The person was told how many were dropped and why
- [ ] `DESIGN.md` holds the decisions; the proof makes no claim about people that was not tested
