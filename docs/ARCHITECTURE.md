<img src="gallery/bands/architecture.webp" width="100%" alt="">

# How quality is produced

For people who maintain this toolkit. The method a designer follows is `skills/second-nature/references/signature.md`; this page explains the machine under it and why it is built this way.

## The spine

Every piece of work, on any surface, passes the same ten points. Each is one command that can be used alone; `sn next` runs the middle five.

```
 START      what kind of work, what size, how far to go; hands over ONE card             sn start
 DECLARE    what is seen first, second and last, written into the file                   data-stop="1"
 MAKE       parts that are already right: formats, palettes, faces, templates, snippets  sn format, palettes, snippet …
 USE        every control, state and width, the keyboard, a server that is gone          sn try
 LOOK       step back; the first thing seen, the faults, the next repair                 sn look
 REPAIR     one move, then look again; keeps the best version, not the last              sn next, fix
 CHECK      the rules of the surface: a press, a road, an inbox, a host program          sn pdf, sign, mail, host …
 JUDGE      blind pairs by somebody who did not make it; may say "cannot tell"           sn judge
 KEEP       colours, sizes, faces and corrections stay with the project                  sn lock, learn, brand
 MEASURE    did it work, of how many people, how sure                                    sn measure
```

Two commands stand before MAKE when there are many screens: `sn chains` cuts the work into parts with contracts, or says not to, and `sn states` proves each flow before it is drawn (`skills/second-nature/references/whole-apps.md`).

Six decisions hold it together.

1. **One card, not a manual.** A card is data (`assets/packs/*.json`), prints in one short read, names at most three guides to open, and may only name commands, options and files that exist. A test reads all of them. A project can put its own in `.second-nature/packs/`.
2. **The maker declares, the machine disagrees.** The eye does not guess what ought to matter. It compares what was declared with what is met first, and that comparison needs no taste.
3. **Cheap before dear.** Text checks, then a drawn page, then a camera, then a judge. `sn run` stops at the first door that shuts, and an answer is kept until the file, the tool or its settings change.
4. **A checker has to earn its place.** It must catch faults planted by a script and stay silent on finished work (`tools/calibrate-eye.mjs`). A check that cries wolf is taken out.
5. **It uses the work before it believes it.** A picture shows one state at one width. `sn try` presses every control after a fresh load, follows what opens, measures each new state like the first, and goes through the widths between the usual ones. In one audit of web pages built by models, 90% had a control that did nothing (VISTA, arXiv 2605.26144), and using an app repaired 76% of broken requirements where reading its code repaired 55% (arXiv 2610.17895). The first time we ran it, a button of one of our own finished demos threw an error.
6. **Short beats long.** The skill is held under 7 KB and the screen floor under 8 KB by a test, because in a small blind trial the 35 KB version did no better (`benchmark/RESULTS.md`).

## Four loops

```
 1 WIDEN                2 PRUNE                      3 REMEMBER               4 IMPROVE THE SKILL
 per idea               per piece                    per project              per release

 ask 5 unlikely ideas   floor      measured          DESIGN.md  decisions     run the briefs
 drop likely, worn,     sameness   measured          trace      what happened read failures
 unfounded              judgement  blind, advised    lessons    corrections,  at most 4 small edits
 a script draws         fix ≤ 3 rounds, or drop                 3-time faults keep only if better on
                        show what is left                                     briefs not studied
 concept, widen         distinct, gate, proof        lock, learn              tools/evolve
```

Each loop feeds the next: a dropped idea is not dealt again, a fault that stops three pieces becomes a lesson, and a lesson seen in many projects is a reason to try an edit.

## Rules the parts obey

| Rule | Why |
| --- | --- |
| Chance comes from a script, never from the model | A model asked to be random returns its favourite |
| The first idea on the list is held back | In our trial two designers working apart reached the same first idea for one brief, and shared a motif on another; one had rated it 0.03. The chances a model gives are not to be trusted (two briefs, so weak evidence) |
| A measured failure cannot be overruled by a judge | Judges can be persuaded (Hwang et al. 2025, arXiv 2508.07805); an optimiser learns whatever its judge likes ("LLM-as-a-Judge Is Not an Oracle", 2026) |
| The judge did not make the work, sees only pictures, gives a reason before a score, and answers eight separate questions | Some models prefer their own work, GPT-4 strongly (Wataoka et al. 2024). Separate criteria matched people better than one score, 69.5% against 48.5%, mostly by tying less often (arXiv 2604.05839) |
| A control page is always in the judged set | A judge who passes it is not judging |
| The best version is kept, and the last one is not trusted | In one test every one of fifteen rounds of repair scored below the first draft (arXiv 2608.24138) |
| One question at most, and no waiting for the answer | In a study with 12 people building interfaces, questions added about 16 minutes and the result matched what they wanted no better (Agarwal et al. 2026). Eight of them liked the questions all the same |
| What nobody told us is asked by the draft itself | Correcting something on the screen is less work than answering in the dark. Our judgement: no study was found (`assets/fill.js`) |
| Three rounds of fixing at most | About +6%, +1.6%, +0.9% for the weakest of three models in one study, and less for the other two (arXiv 2604.05839) |
| Skill edits are few, small and never a full rewrite | Limiting edits helped in all three benchmarks of the ablation (SkillOpt, arXiv 2605.23904); full rewrites lose detail (ACE, arXiv 2510.04618) |
| An edit must be strictly better on briefs its author did not study | Of 388 proposed skill versions in one study, 55 were new bests (arXiv 2608.02636) |
| Refused edits are kept with their scores | Removing that memory lowered results in SkillOpt |
| Failures are studied, successes alone are not | All selected skills came from runs that included failures (arXiv 2608.02636) |
| The procedure for writing edits is a file, changed by the same test | Changing the procedure as well as the skill beat changing the skill alone in one paper (MetaSkill-Evolve, arXiv 2607.05297), though that comparison mixed in other differences |

## Where recursion stops

The skill can propose changes to itself and to the way it proposes changes. It cannot apply either. `tools/evolve.mjs` prints KEEP or REFUSED; a person edits the file and runs the tests. The search ends after ten rounds, or five without a gain. The `test` briefs are run once per release and never studied. When every brief has been seen too often, write new ones.

## Running a round

1. `node tools/evolve.mjs briefs --split select` and give each brief to a fresh agent with the current skill. Save pages as `<folder>/<brief id>/index.html`.
2. `node tools/evolve.mjs score <folder> --blind <judging folder>`, have each kind of design in it judged, save the answers as `verdicts.json` beside its `sheet.md`, then `score` again with `--judged <judging folder>`.
3. Follow `benchmark/briefs/METHOD.md` to write the edit in a branch; repeat 1 and 2 with it, same model, same answers.
4. `node tools/evolve.mjs decide <current>/score.json <candidate>/score.json --edits edits.json`.

A round over four briefs costs eight builds and two judgings. Differences of a few points on four briefs are noise: run each brief twice before believing a small gain.

## What this does not do

It does not measure beauty, and it does not know whether people prefer the result or buy more. The sameness marks and the pass levels are our judgement, tuned on a small set of pages. They will go stale as fashions move, because the next cliché is not on the list yet.
