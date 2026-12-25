# Interfaces with a model inside

*Designing chat, copilots, agents and generated content so that people stay in control, trust the system exactly as far as it deserves, and finish the task faster than without it.*

[flows.md](flows.md) section 8 lists the principles in eight lines and [guidance.md](guidance.md) section 12 covers suggested next steps. This file is the full craft: which interaction model to choose, how to design input, output, correction and agent work, what to do when the model fails, and what the law now asks you to disclose. The words in these products are in [writing.md](writing.md), trust and mental models in [mental-models.md](mental-models.md), and assistive technology in [accessibility.md](accessibility.md). Model training, prompting and evaluation are out of scope.

**Goes further:** [disciplines/conversation](disciplines/conversation.md) (dialogue design) · [principles/operating](principles/operating.md) (automation and trust calibration) · [principles/meaning](principles/meaning.md) (repair and turn-taking) · [canon/interaction-cognition](canon/interaction-cognition.md) (the papers on automation and explanation).

## Contents

1. Choosing the interaction model
2. The blank-prompt problem
3. Showing what it can and cannot do
4. Input design
5. Output design
6. Trust calibration
7. Control and correction
8. Agents acting for a person
9. Errors and failure states
10. Latency design
11. Memory and personalisation
12. Safety and disclosure
13. Accessibility of chat and streaming
14. Measuring AI features
15. A component list
16. Anti-patterns
17. Sources
18. Checks

## 1. Choosing the interaction model

Start from the task, not from the model. A model is an implementation; the interface should be the lightest one that lets the person get the result and check it.

| Model | Use it when | Example | Avoid when |
| --- | --- | --- | --- |
| **Ambient suggestion** | The next step is predictable and a wrong guess is cheap | Autocomplete, suggested reply, smart default | A wrong guess is costly or the suggestion interrupts flow |
| **Inline assist** | The person is already working on an object and wants it changed | Select text, "Shorten"; fix this cell | The task has no existing object |
| **Command** | The intent is short and known | A palette: "Summarise this page" | The intent needs several turns |
| **Side-panel copilot** | The person works in a main surface and asks about or acts on it | A document with an assistant beside it | The main surface needs the full width |
| **Chat** | The task is open-ended, exploratory, or the person lacks the vocabulary of a form | Research, planning, learning | The task is structured, repeated or has known inputs |
| **Agent** | Multi-step work whose steps are known to be safe, with a result to review | Book, file, refactor, gather | The steps are irreversible and the person cannot review them |

Decide by task type:

| Task | Start with | Reason |
| --- | --- | --- |
| Rewrite, translate, fix a selection | Inline assist | The object is on screen; a diff is the review |
| Fill a form from a document | Structured input plus proposal | The fields are known; chat adds typing |
| Find an answer in many documents | Chat with citations | The question is open; sources let the person check |
| Create a first draft | Panel with templates, then inline edits | Starting is the hard part; editing is frequent |
| Routine multi-step chore | Agent with a plan and approvals | Repeated, checkable, low harm |
| Choose among 5 plans | A comparison table ([guidance.md](guidance.md) section 4) | Weighing options is faster with a table |
| Change a setting | The setting itself | A model adds a step and a chance of error |

**When chat is the wrong interface.** It hides what is possible, forces articulation, and scrolls away its own history. NN/g reports an articulation barrier (the term is Jakob Nielsen's, 2023): people struggle to write specific prompts, either lacking the vocabulary or because long prompts cost typing effort, and it recommends controls around the prompt field to reduce both (NN/g, "Adding UI controls to prompting"; grade B, qualitative). If the inputs are known, ask for them with fields. Use chat for the genuinely open part and a form for the rest.

## 2. The blank-prompt problem

An empty box is a recall task and the person has to invent the first move. Replace recall with recognition ([guidance.md](guidance.md) section 12).

| Offer | Form | Detail that finishes it |
| --- | --- | --- |
| **Suggestions** | 2 to 4 chips tied to the content on screen (estimate) | Phrase as the person would; hide ones the system does poorly; dismissible |
| **Templates** | A starting prompt with blanks | The blanks are fields, not text to delete |
| **Examples** | Real examples of good requests and their results | Show the result, not only the prompt |
| **Structured inputs** | Pickers for tone, length, format, audience beside the box | Sensible defaults, remembered; NN/g's prompt controls (NN/g) |
| **Context chips** | The current file, selection or page, shown and removable | The person can see what the model has been given |
| **Recent and saved prompts** | Reuse, edit, pin | Repeat work takes one tap |

- **Suggestions are promises.** Offer only what works ([flows.md](flows.md) section 8).
- **Free input stays.** Suggestions never replace it.
- **Promotions are not suggestions.** An upsell dressed as a suggestion is a deceptive pattern; label it or drop it.
- **Shape of AI** catalogues these as Inputs and Tuners (Campbell, Shape of AI, six pattern groups: Wayfinders, Inputs, Tuners, Governors, Trust builders, Identifiers).

## 3. Showing what it can and cannot do

Microsoft's Guidelines for Human-AI Interaction put "make clear what the system can do" and "make clear how well the system can do what it can do" first, in the group that applies initially; the 18 guidelines are grouped by when they apply: initially, during interaction, when wrong, and over time (Amershi et al., CHI 2019; titles and numbers as listed in Microsoft's HAX library). The HAX Toolkit packages them as a workbook and design patterns.

- **Say what it is for in one line** beside the input, in the person's terms: "Ask about your invoices, or draft a reply."
- **Say what it cannot do** where it matters, once, not as a footer repeated on every message: "I cannot see files you have not shared."
- **Make limits visible at the moment of need.** If a file is too large or a source is unsupported, say so at attach time, not after generating a wrong answer (section 4).
- **Quantify when you can.** "Accurate for English invoices; less so for handwritten ones" is useful; "may make mistakes" is wallpaper. A generic warning teaches people to ignore warnings.
- **Show the scope of data used:** which documents, which dates, which account.
- **Scope services when in doubt** (Amershi 2019, guideline 10): when the system is unsure, ask or do less rather than guess.

## 4. Input design

| Input | Detail that finishes it |
| --- | --- |
| **Prompt box** | Grows with content to a cap, then scrolls; Enter sends and Shift+Enter breaks the line on desktop, with a send button on touch where Enter inserts a line (convention); the draft survives a refresh |
| **Attachments** | Accepted types and size limits stated before choosing; per-file progress, remove and retry; a thumbnail or name chip; paste and drop work |
| **Context selection** | The model's context is visible and editable: chips for the open file, the selection, the folder; one tap to remove |
| **Mentions (@)** | A typeahead of real objects, people or tools; the result becomes a chip, not loose text |
| **Slash commands (/)** | A list on typing, searchable, with a one-line description; also available from a button for people who do not know to type it |
| **Voice** | Push to talk or tap, with a live transcript the person can correct before sending; a visible state for listening; the same result as typing |
| **Edit and resubmit** | A sent message is editable in place; resubmitting forks the thread and keeps the old branch reachable |
| **Stop** | A control that replaces Send while generating; it works immediately and keeps what was produced (section 7) |
| **Regenerate** | Beside the answer, and non-destructive: the previous version stays available (section 5) |

- **Do not lose the draft.** A long prompt is effort; keep it through errors and navigation.
- **Say how the model will read the input.** If it will use all attachments, or only the first 20 pages, tell the person at attach time.
- **Defaults remember.** Last used tone, length and format become the next defaults, visibly, with reset.
- **Keyboard parity.** Every action in the prompt area is reachable by keyboard, including stop and attach.

## 5. Output design

**Stream without layout shift.**
- Reserve the message's space where the length is known; otherwise grow downwards only, and never move content above the reading point.
- Do not auto-scroll if the person has scrolled up; offer "Jump to latest" instead.
- Render markdown progressively without flashes: do not display raw markup that later snaps into a table or heading. Buffer until a block is complete, or render a skeleton of its final shape.
- Code, tables and long documents go in a block or an **artefact pane** beside the conversation, where they can be edited, copied and versioned; the chat holds a short reference to it.

**Structured output** (a table, a plan, a form fill) uses a skeleton in the final shape ([feedback.md](feedback.md)), then fills, so the layout does not jump.

**Summaries first.** For output longer than a screen, lead with the answer or decision in a sentence or two, then the detail ([simplicity.md](simplicity.md), progressive disclosure in [disclosure.md](disclosure.md)). People skim; the first lines are the product.

**Citations and source cards.**
- A claim that rests on a source carries a marker that opens the source, near the claim, not a bibliography at the end.
- A source card shows the title, the origin and the exact passage used, and opens the original at that place.
- A citation does not prove correctness. It makes checking cheap, and only if the passage is actually shown (section 6).
- Say when no source was found. An answer without sources states that it is from the model's general knowledge.

**Uncertainty language.** Use words that change what the person should do: "I could not confirm this; check the contract." Do not decorate every sentence with hedges, and do not show a percentage the system cannot justify. Show confidence only where it changes the action (flows.md section 8).

**Versions.** Regeneration produces a new version, not a replacement. Keep the earlier ones reachable ("1 of 3"), let the person pick, and say which is current.

**Copy and export.** Copy for the whole answer and for each block; export to a real format (document, file) with citations preserved. A copy action confirms in place ("Copied") and is announced to assistive technology.

## 6. Trust calibration

The goal is calibrated trust: relying on the system when it is right and not when it is wrong. Over-trust and under-trust are both failures.

**What the research says.**
- Explanations do not reliably reduce over-reliance. In one study, people given explanations were more likely to accept the AI's output whether it was right or wrong (Bansal et al., CHI 2021, from memory; grade B).
- **Cognitive forcing** reduces over-reliance more than simple explanations, but people rate those designs least favourably, and the benefit was larger for people with higher need for cognition (Buçinca, Malaya and Gajos 2021, verified from the abstract; grade B: one online experiment with one kind of decision task).
- Explanations help when they lower the cost of checking. A cost-benefit study with 731 participants on a maze task found that people choose whether to engage with an explanation, and that explanations reduced over-reliance when the task was hard and the explanation easy to use (Vasconcelos et al., CSCW 2023, verified; grade B, one task).

**What to design from that.**
- **Make checking cheap,** not merely possible: the cited passage beside the claim, the diff highlighted, the number next to its source.
- **Show the work in proportion to the stakes** (flows.md section 8). A casual rewrite needs none; a figure in a contract needs the source; an action that moves money needs the plan and an approval.
- **Add friction where the stakes are high and the person is likely to rubber-stamp:** ask the person to state their own answer first, or to confirm a specific item, before showing the suggestion (a cognitive forcing function). Use it for consequential, reviewable decisions, and accept that people will like it less. Do not use it for routine work.
- **Admit limits in plain words,** in the place they matter (section 3).
- **No over-claiming.** Do not use first-person emotional language the system cannot have ("I'm so happy to help"), a human avatar, or a name that implies a person. Carbon for AI marks AI presence with an AI label that opens an explanation, and says not to use its AI styling as decoration (IBM Carbon, verified).
- **No fake typing delays or "thinking" dots that are not tied to real work.** They simulate a person and delay a real result. Show real progress (section 10).
- **A sparkle is not a trust badge.** An icon that signals "AI" is an identifier, not evidence of quality; a sparkle on everything is the generic tell ([originality.md](originality.md) section 10).

## 7. Control and correction

Generated results are proposals. The person decides.

- **Edit in place.** A generated draft, plan or table is an ordinary editable object, not a locked bubble.
- **Accept or reject parts.** A suggested change set offers per-change accept and reject, and "accept all" as a deliberate second path.
- **Undo for every generated change.** If the system changed a document, a setting or a file, one undo reverts it, and the change is in the history with its source marked. Prefer undo to "Are you sure?" ([simplicity.md](simplicity.md)).
- **Diff view.** Show what changed, additions and removals, in context, before applying a change to something the person owns ([components/data.md](components/data.md)).
- **Steer mid-generation.** Stop keeps what was written; a follow-up can refine ("shorter", "keep the second paragraph") without starting over. Where the model supports it, let the person edit the half-finished output and continue from it.
- **Feedback that visibly does something.** A thumbs-down that changes nothing teaches people to stop. Ask for a reason in two taps, show that the answer is being redone or the rule saved ("I'll remember to use metric units"), and let the person see and delete what was stored (section 11).
- **Global controls.** Turn the feature off, narrow its scope, choose where it appears (Amershi 2019, guideline 17, "Provide global controls"). Off must be as easy as on.
- **Revert to the original.** Carbon for AI asks that people can return AI-edited content to the original suggestion (IBM Carbon, verified).

## 8. Agents acting for a person

An agent takes actions, not only produces text. The design burden shifts from output to authority.

| Need | Design |
| --- | --- |
| **Plan before action** | A readable list of steps the person can edit and approve; the current step marked; the plan changes visibly when it changes |
| **Approvals scaled to risk and reversibility** | Read-only: no approval. Reversible and low-cost: act, then show and offer undo. Costly, external or irreversible: ask first, with the specific action, not a general consent |
| **Scopes and permissions** | The agent has named permissions (which accounts, folders, tools, spend limits), shown before it starts, changeable later; least privilege is the default |
| **Progress and logs** | A live list of what it is doing, with each tool call expandable to its input and output; a final summary of what changed |
| **Interruptibility** | Pause and stop work at any time and are honoured at the next safe point; the state of half-done work is shown |
| **Background work** | Long tasks continue when the person leaves; a notification on completion or when input is needed, never on every step ([writing.md](writing.md)) |
| **Handing back** | When stuck, ambiguous or about to exceed scope, it stops and asks one specific question; it does not guess or loop |
| **Audit trail** | A durable record of what was done, when, on whose authority and with what result, which the person can read and export |

- **Approval fatigue is a safety failure.** If the person approves fifty prompts a day, they stop reading. Reduce prompts by classifying actions honestly: auto-allow what is read-only or trivially reversible, and spend the person's attention on the few actions that matter.
- **State what will happen in outcome terms:** "Send this email to 14 people" beats "Run tool: send_email".
- **Show money and external effects explicitly:** a spend, a message sent, a deletion, a public post.
- **Never take an action the person did not authorise and could not have expected.** An agent that does more than asked is a deceptive button.
- **Each approval card names the action, the target, the cost, whether it can be undone, and offers Approve, Edit and Deny** (section 15).

## 9. Errors and failure states

| Failure | What the person sees | Next step |
| --- | --- | --- |
| **Refusal** | A plain sentence on what it will not do, without a lecture, and what it can do instead | An alternative or a link to the manual path |
| **Tool failure** | Which step failed, what was completed, what was not | Retry that step, skip, or continue manually |
| **Rate limit or quota** | The limit, when it resets, what still works | Wait, upgrade stated honestly, or use the non-AI path |
| **Timeout** | That it took too long, and that nothing was lost | Retry; keep the prompt |
| **Wrong or invented answer reported** | A simple way to flag it, a confirmation that it was received, and the answer marked as disputed | Report with one tap and a reason; the system does something visible |
| **Degraded mode** | A visible notice that the feature is limited (slower, smaller model, cached) | Continue with the limits stated |
| **Model unavailable** | The task can still be done without it | A manual path with the same data |

- **A path without the model always exists** (flows.md section 8). If the model is down, the product still works.
- **Errors follow [writing.md](writing.md) section 4:** what happened, what to do, no blame. "I could not finish step 3 of 5. Steps 1 and 2 are saved."
- **Do not apologise theatrically.** One plain acknowledgement is enough.
- **Mark disputed output** so that a person who has read it before knows it was reported.
- **Do not hide that the system guessed.** If a field was inferred, show it as inferred and editable ([guidance.md](guidance.md) section 5).

## 10. Latency design

Models are slow by interface standards. Design the wait, because a blank screen for several seconds reads as a fault.

- **Time to first token matters most.** Show something within about 100 ms that the request was received (the acknowledgement, not the answer), and stream as soon as there is text. The thresholds are the general ones: under 100 ms feels caused, over 1 s needs a progress signal (SKILL.md).
- **Perceived progress.** Name what is happening in real terms: "Searching 3 sources", "Reading the contract", "Writing". A label tied to real stages is honest; a loop of rotating phrases is theatre.
- **During tool calls,** show the tool row: the name, a short description, a spinner that resolves to done or failed, and the result on expansion. Collapse completed rows to a line.
- **Skeleton the final shape** for structured results; stream text for prose ([feedback.md](feedback.md)).
- **Allow work in the meantime:** the person can scroll, copy earlier text and start another thread; only Send is held.
- **For waits longer than about 10 s (convention)**, say roughly how long and offer to continue in the background.
- **Do not fake speed.** No artificial typing delay, no staged "thinking" to look more careful.
- **Cache and reuse.** An identical question returns instantly, and the interface says it is a stored answer if that is true.

## 11. Memory and personalisation

- **Say what is remembered,** in plain words, at the moment it is stored: "I'll remember that you prefer metric units."
- **One place to see everything** that is stored about the person, readable, with the source of each item.
- **Edit and delete,** per item and in bulk, and deletion actually deletes (and says so, including what is retained for legal reasons).
- **Control scope:** off, per project, or temporary conversations that do not use or create memory.
- **Do not surprise.** A remembered detail that appears in an unrelated context feels like surveillance; use memory where its relevance is evident and say where it was used ("Using your saved address").
- **Personalise by being asked or by clear benefit,** and never as a way to nudge ([psychology.md](psychology.md) section 9).
- **Sensitive categories** (health, finances, identity, location) need explicit opt-in and are never inferred and stored silently.

## 12. Safety and disclosure

- **Label generated content** where it could be mistaken for human work: text, images, audio, video, summaries, and code the person did not write. A small, persistent label that opens an explanation is enough for text; media needs a visible mark and, where the format allows, provenance data (for example Content Credentials, a standard of the C2PA coalition, from memory).
- **Disclose the interaction.** The person always knows that they are talking to a system, not a human, unless it is obvious.
- **Sensitive topics** (self-harm, medical, legal, financial, minors): do not simulate expertise or authority; give a calm, non-judgemental response and a route to a qualified human or service where appropriate; do not use engagement tactics.
- **No manipulation.** Do not design an assistant to flatter, to maintain dependence, to discourage leaving, or to promote products in the middle of help. See [engagement.md](engagement.md) for the ethical line.
- **Upsells inside the conversation** are deceptive when they look like advice (section 16).

**The EU AI Act, as information, not legal advice (checked against the European Commission's AI Act page and law-firm summaries, December 2026).** The Act entered into force on 1 August 2024 and became generally applicable on 2 August 2026. Article 50 sets transparency obligations: providers must ensure people are clearly told when they interact with an AI system unless obvious from context; providers of systems that generate synthetic audio, image, video or text must mark outputs in a machine-readable, detectable format; deployers must disclose deepfakes of real people, places or events; and deployers of emotion recognition or biometric categorisation must inform the people exposed. These duties apply from 2 August 2026. The AI Omnibus (in force 27 July 2026) gave generative systems already on the market before that date until 2 December 2026 to meet the marking duty, so that grace period has now ended (reported from the Commission's July 2026 press material; one law-firm note gives 2 February 2027, the date in an earlier draft: confirm in the adopted text). Fines for breaching these obligations can reach 15 million euros or 3% of worldwide annual turnover, whichever is higher (reported). The Commission published guidelines on the Article 50 duties on 20 July 2026 and a voluntary Code of Practice on marking and labelling AI-generated content on 10 June 2026 (reported). The Omnibus also moved the high-risk dates to 2 December 2027 and 2 August 2028 (Commission page). Check with counsel before relying on any of this.

## 13. Accessibility of chat and streaming

Chat is a live, growing region that screen readers handle poorly by default ([accessibility.md](accessibility.md)).

- **Live regions.** Do not make the whole stream a live region: each token would be announced. Announce the start ("Assistant is responding") in a status region, stream silently, and announce completion ("Response ready") with the message focusable or reachable by one key. Status messages use a status role (WCAG 2.2, SC 4.1.3). Test with a real screen reader before shipping; behaviour differs by browser and reader (convention).
- **Structure.** Messages are a list of items with the author as a heading or label, so people can jump between them. Code and tables keep real markup.
- **Focus.** After sending, focus stays in the prompt box. Do not move focus to the new message unless the person asks. When an approval card appears, move focus to it, because it needs a decision.
- **Keyboard.** Send, stop, regenerate, copy, attach and navigate messages without a pointer; a visible focus ring; shortcuts are discoverable and can be remapped.
- **Reduced motion.** Streaming text needs no animation at all; do not animate each word or caret. Under reduced motion keep fades and remove travel and bounce (SKILL.md). Never auto-scroll in a way that fights the reader.
- **Target sizes.** Chips, stop and copy controls meet the minimum target size (WCAG 2.2, SC 2.5.8).
- **Voice input** has a typed equivalent and the transcript is text.
- **Generated media** has alt text or a transcript, which the system should generate and the person can edit.
- **Time.** No response timeouts that cut the person off while composing.

## 14. Measuring AI features

| Measure | How | Reading it |
| --- | --- | --- |
| **Task success** | Did the person finish the job, by observation or a task-completion event | The first number; it beats satisfaction |
| **Acceptance rate** | Share of suggestions applied as given | High and stable may mean good or rubber-stamping; compare with errors found later |
| **Edit rate** | How much of an accepted output was changed afterwards | Large edits mean the first draft was a poor fit |
| **Time saved** | Time to finish with against without, measured on matched tasks | Count the review time, not only the generation time |
| **Regret** | Accepted then undone, reverted, or reported | Rises when trust is too high |
| **Reliance calibration** | Acceptance of correct against incorrect outputs | The healthy pattern accepts more of the right and rejects more of the wrong (Buçinca et al. 2021) |
| **Abandonment and escape** | Leaving to the manual path, or repeating the same prompt | A cliff points to a failure state |
| **Feedback with a reason** | Rate and category of reports | Fix categories, not individuals |

- **Do not optimise engagement.** More messages is not success; a good tool may end the conversation faster. Count outcomes, not turns ([engagement.md](engagement.md)).
- **Evaluate with real tasks and real people** before launch ([research.md](research.md)), including cases where the model is wrong, since that is where design decides the outcome.
- **Sample and read conversations,** with consent and privacy safeguards, to learn what people really ask.

## 15. A component list

| Component | Anatomy | Detail that finishes it |
| --- | --- | --- |
| **Prompt box** | Multi-line field, send or stop, attach, context chips, mode or model if any | Draft kept; Enter and Shift+Enter handled; character or token limit shown before it is hit |
| **Suggestion chips** | 2 to 4, specific to the context | Dismissible; hidden after the first message; never the only path |
| **Message** | Author, content, time on hover or focus, actions | Actions (copy, regenerate, edit, feedback) reachable by keyboard and not covering text |
| **Citation** | A numbered or named marker next to the claim | Opens the passage in a source card, not just the page; says when a source is unavailable |
| **Source card** | Title, origin, passage, date retrieved | Highlights the supporting text; dead links marked |
| **Tool-call row** | Tool name, short description, state, duration | Expandable to input and output; collapses when done; failure stays visible |
| **Plan checklist** | Steps, current marked, status per step | Editable before start; changes shown when the plan changes |
| **Approval card** | The action, target, cost, reversibility | Approve, Edit, Deny; no preselected approve for irreversible actions; focus moves to it |
| **Diff view** | Before and after, changes highlighted | Per-change accept and reject; undo after apply |
| **Artefact pane** | The editable object beside the chat | Versions, copy and export, a title, a way to restore |
| **AI label** | Small mark with an explanation on activation | Same everywhere AI is involved; keyboard operable; not decorative (IBM Carbon) |
| **Feedback control** | Up, down, and a reason | Shows that it did something; one tap to undo the feedback |
| **Memory item** | The remembered fact and its source | Edit and delete; where it was used |
| **Progress and status** | Real stage names | Live region announcements, not per token |

## 16. Anti-patterns

| Anti-pattern | Why it fails | Instead |
| --- | --- | --- |
| A sparkle as a trust badge | An icon is not evidence; it is the generic AI tell | A labelled AI marker with an explanation; sources |
| Chat for everything | Hides capability, forces typing | The lightest model that fits (section 1) |
| Hiding or delaying the stop button | The person cannot interrupt | Stop replaces Send immediately |
| Auto-applying changes | Takes authority without consent | Propose, show a diff, apply on accept, undo |
| Unlabelled generated media | People take it as real; against the EU's disclosure rules | Visible label and provenance |
| Upsells inside the conversation | Advice and advertising are confused | Keep promotion outside, labelled |
| Fake typing delays and human avatars | Simulates a person to appear careful | Real progress; no person names |
| A disclaimer on every message | Teaches people to ignore it | Limits stated where they matter |
| Citations that do not support the claim | Gives the look of verification | Show the passage; test the match |
| A thumbs-down that does nothing | Feedback is a promise | Do something visible |
| Approval prompts on every step | Trains blind approval | Classify risk and ask only for what matters |
| Memory with no way to see it | Surveillance | A visible, editable memory page |

## 17. Sources

Checked this session: Amershi et al. 2019, "Guidelines for Human-AI Interaction", CHI 2019 (the four phase groups, and by a later fact-check the 18 titles and numbers in Microsoft's HAX library); Buçinca, Malaya and Gajos 2021 (the paper: 199 people, one task); Vasconcelos et al., CSCW 2023 (the paper: five studies, 731 people); NN/g on the articulation barrier and prompt controls (search summary, article not read in full); IBM Carbon for AI; Campbell, Shape of AI (six pattern groups); European Commission AI Act page and one law-firm summary of Article 50. Not re-read this session, from memory (unverified): Google People + AI Guidebook (page did not load, nothing printed from it); Apple HIG "Generative AI" (page did not load, nothing printed from it); Bansal et al. 2021; Content Credentials and C2PA; the Article 99 fine ceiling; NN/g "accordion editing". The WCAG 2.2 criterion numbers were later checked against the W3C text.

## 18. Checks

- [ ] The interaction model was chosen from the task, and chat is not used where the inputs are known
- [ ] The empty prompt offers suggestions, templates or structured inputs, and free input still works
- [ ] The interface states what the system can and cannot do, at the point where each limit matters
- [ ] Stop is visible while generating, works at once and keeps the partial output
- [ ] Streaming causes no layout shift and does not auto-scroll a person who has scrolled up
- [ ] Claims that rest on sources carry citations that open the supporting passage
- [ ] Every generated change can be previewed as a diff and reversed with one undo
- [ ] Any agent shows a plan, scopes its permissions, and asks approval only for costly or irreversible actions, naming the action
- [ ] Every failure state says what happened, what is safe and a next step, and a path without the model exists
- [ ] The person can see, edit and delete everything the system remembers
- [ ] Generated content and AI interaction are labelled; no human avatar or fake typing delay is used
- [ ] A screen reader announces start and completion, not each token; focus and keyboard work throughout
- [ ] Success is measured by task success, edit rate, regret and calibration, not message count
- [ ] No upsell, sparkle badge or promotion appears inside the conversation as if it were help
