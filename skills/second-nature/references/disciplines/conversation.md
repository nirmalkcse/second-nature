# Conversation design

*Designing chat, voice and model-driven dialogue so it works the way people already talk: cooperative turns, quick repair, the right confirmation, a consistent voice and a clean hand-off to a person.*

[../ai-interfaces.md](../ai-interfaces.md) decides whether a model belongs in the product and covers its input, output, trust, latency and errors; [../guidance.md](../guidance.md) section 9 weighs a conversational form against an ordinary one; [../platforms/emerging.md](../platforms/emerging.md) section 5 has the short voice pattern table. This file is the dialogue itself: how turns are built, broken and repaired. Grounding and other encyclopedia entries are in [../principles/relating.md](../principles/relating.md); interface copy is in [../writing.md](../writing.md). Not covered: speech recognition engineering, telephony IVR menus, model training.

## Contents

1. Is conversation the right interface
2. The cooperative principle as design rules
3. Turns, timing and barge-in
4. Repair and error recovery
5. Confirmation strategies
6. Prompts and reprompts for voice
7. Persona and tone
8. Chat interface patterns
9. Hand-off to a person
10. Dialogue design for model-driven assistants
11. Evaluating conversations
12. Sources
13. Checks

## 1. Is conversation the right interface

Conversation is slow for known, structured input and hides what the system can do. It earns its place when input is open-ended, when hands or eyes are busy, or when the person lacks the vocabulary a form would need.

| Situation | Use | Why |
| --- | --- | --- |
| Known fields (address, date, amount) | A form, or a form inside the chat | A form shows everything at once and is faster to check |
| Open question, unknown vocabulary | Chat | People describe the problem; the system maps it |
| Hands or eyes busy (cooking, driving, accessibility) | Voice | The only channel free |
| Simple command, known intent | Command or button | A turn costs more than a tap |
| Choosing among a few options | Quick replies or a card | Recognition beats recall |
| Emotionally loaded or high-stakes case | A route to a person from the first turn | Trust and judgement |

## 2. The cooperative principle as design rules

Grice (1975) observed that conversation runs on an assumption of cooperation, expressed as four maxims. People hold machines to the same assumption, so every violation reads as either incompetence or a hidden meaning. Grade C as a design framework; the pragmatics behind it are long established.

| Maxim | The rule | Typical violation in products | Fix |
| --- | --- | --- | --- |
| Quantity | As informative as needed, no more | A paragraph of preamble; reading all twelve options aloud | Answer first; offer more ("Want the details?") |
| Quality | Say only what you believe and have evidence for | A confident invented answer; "I'm sure" from a guess | Cite the source; state uncertainty once, plainly |
| Relation | Be relevant to the current goal | An upsell mid-task; a generic fallback unrelated to the request | Stay on the person's goal; defer offers to the end |
| Manner | Be clear, brief, orderly, unambiguous | "Do you want to cancel?" when cancelling could mean the order or the edit | Name the object; one question per turn; steps in order |

**Implicature works against you.** People infer meaning from what is said and what is left out. "I can help with bookings and refunds" implies nothing else is possible; a pause before an answer implies doubt; a list ordered by price implies a recommendation. Read every prompt for what it implies, not only what it states.

**Every turn is an act.** Each system turn should do one recognisable thing (answer, ask, offer, confirm, warn) and end so the person knows it is their turn and what is wanted. Alexa's design guidance makes the same rule concrete: one leading question per prompt, never several questions in one turn (Amazon, Alexa design principles).

**Grounding costs differ by medium.** Speech gives continuous evidence of understanding (nods, "mm-hm"); text gives little; voice without a screen gives none of the visual kind (Clark & Brennan 1991; entry in [../principles/relating.md](../principles/relating.md#common-ground-and-grounding)). The thinner the channel, the more the system must restate.

## 3. Turns, timing and barge-in

Sacks, Schegloff & Jefferson (1974) described turn-taking as locally managed: speakers take turns at points where a turn could be complete, with little gap and little overlap. Stivers et al. (2009) measured question-answer timing in ten languages, from indigenous communities to major world languages: all avoid overlap and minimise silence, the most common gap in every language fell between 0 and 200 ms, languages differed in average gap within about 250 ms of the overall mean, and disconfirming answers tended to come later than confirming ones (grade A for the pattern).

Two consequences for design. Silence is a signal, so a slow reply can read as hesitation or refusal. And a human-paced system answers in a few hundred milliseconds, far faster than most voice and model pipelines.

| Moment | Spec | Status |
| --- | --- | --- |
| End of the person's turn (endpointing) | Treat about 500 to 800 ms of silence as the end of a turn; wait longer after an open question or mid-list | Estimate; tune on real speech |
| Acknowledge | If the answer will take longer than about 1 s, acknowledge within about 300 ms: an earcon, a light, "Checking that" | Estimate |
| Long work | Over about 5 s, say what is happening and roughly how long | Estimate; see [../ai-interfaces.md](../ai-interfaces.md) section 10 |
| Barge-in | Keep listening while speaking; stop output within about 200 ms when the person speaks | Estimate |
| Backchannel | Do not treat "mm-hm", "right" or a cough as an interruption | Convention |
| Visual state | Distinct listening, thinking and speaking states; a silent device looks broken | Convention |
| Chat typing indicator | Only while a reply is actually being produced; never staged | Convention |

**Barge-in rules.** Support it in every voice prompt longer than a sentence: people who know the answer should not wait for the menu to finish. After an interruption, do not repeat the interrupted prompt in full; act on what was said. Keep a short echo-cancellation margin so the system does not hear itself.

## 4. Repair and error recovery

Conversation analysis found a strong preference for self-repair: speakers usually fix their own trouble, and partners give them room to do so before correcting (Schegloff, Jefferson & Sacks 1977). For design this means two things: make it easy for people to correct themselves, and when the system must initiate repair, make it targeted.

- **Accept self-corrections in the same turn.** "Book Tuesday, no, Wednesday" should book Wednesday. "I meant the other one" should refer to the previous candidate.
- **Targeted beats open repair.** "Tuesday the 5th or the 12th?" fixes the trouble in one turn; "Sorry, I didn't understand" makes the person guess what went wrong and repeat everything.
- **Say what was heard** when recognition is uncertain, so the person can see the error: "I heard 'Austin'. Did you mean Boston?"
- **Never blame.** No "invalid input", no "you said". The system misheard.

**The escalation ladder** (Google conversation design guidance, error handling; still online as of December 2026):

| Error | First time | Second time | After that |
| --- | --- | --- | --- |
| No match (heard, not understood) | Rapid reprompt: brief apology, condensed question; add examples only if the question was broad | Add help: options, examples or a best guess; never the same words again | End gracefully, offer another way to finish the task |
| No input (nothing heard) | Rephrase concisely as if the question was missed; do not say "I didn't hear you". If the item is optional, move on | Restate once more | End gracefully |
| System error (understood, something failed) | Say what failed in plain words and what still works | Offer the next step or another channel | Hand off ([section 9](#9-hand-off-to-a-person)) |

Keep counters per error type and in total: no more than three errors in a row before the closing prompt. In chat, the same ladder applies, with tappable options at step two and a visible route to a person at step three.

```text
Person:  Move my appointment to the fifth.
System:  The fifth of which month: June or July?          (targeted repair)
Person:  Uh, June. No wait, July.
System:  July 5th, 10 am with Dr Shah. Is that right?      (accepts self-repair; explicit
                                                            confirmation because the old slot is released)
```

## 5. Confirmation strategies

Confirm in proportion to the cost of being wrong, not to the system's anxiety. Amazon's guidance separates implicit confirmation, which restates without asking, from explicit confirmation, which asks for approval and is reserved for high-consequence failures such as money, lost data or lost progress (Amazon, Alexa design guide).

| Strategy | Example | Use when |
| --- | --- | --- |
| None, with undo | Act; show "Archived. Undo" | Reversible, frequent, high confidence |
| Implicit | "Table for four on Friday. What time?" | The next turn gives a natural chance to correct |
| Explicit, per item | "Was that 50 or 15?" | One item is error-prone (numbers that sound alike, names) |
| Explicit, whole request | "Send £250 to Sam Lee from Current account now?" | Irreversible, money, data loss, anything said in public |
| Summary before commit | All slots read back as a list or card, each editable | Multi-item transactions (bookings, orders) |

- **Confirm only what could be wrong.** Confirm the error-prone slot, not every slot; Amazon's developer guidance recommends restricting slot confirmation to details prone to error or important to the person.
- **Use recognition confidence** to choose: high confidence gets implicit confirmation, low gets explicit (convention).
- **Stop and exit need no confirmation** unless real progress would be lost (Amazon, Alexa design principles).
- **Name the object and the effect** in an explicit confirmation; "Are you sure?" names neither.

## 6. Prompts and reprompts for voice

Voice has no menu to scan, no history to reread and a memory limit the listener pays for. Write to be heard once.

**Status of the platform guidance, as of December 2026.** Google shut down Conversational Actions on 13 June 2023; its conversation design guidelines remain online without a deprecation notice and are still the most detailed public treatment of error handling. Amazon's Alexa design guide remains online (last updated 1 December 2023 on its start page), with five principles: be natural, be brief, be contextual, be multimodal, be trustworthy. Alexa+ add-ons have separate, newer design guidance (reported, from Amazon's developer documentation listing). Use both as craft references, not as platform requirements.

| Rule | Spec | Source |
| --- | --- | --- |
| Length | Speakable "in one or two breaths" | Amazon |
| Options | One to a few at a time; three is a safe maximum for a list read aloud (estimate) | Amazon; [../cognition.md](../cognition.md) |
| End with the question | The leading question is the last thing said | Amazon |
| Key fact first | "It's 14 degrees and raining", not "The weather for today in your area is" | Convention |
| Taper | Fuller prompts for new people, shorter as they gain experience | Amazon ("be contextual") |
| Vary | Several phrasings for frequent prompts, so repetition does not grate | Convention |
| Numbers and symbols | Round numbers; never read URLs, codes or symbols aloud; spell only what must be spelt | Convention |
| Global commands | Support help, repeat, stop and back everywhere; do not lecture people on them | Amazon |
| Earcons | Short, distinct sounds for listening start, listening end and error; paired with a visual where there is a screen | Convention; [../sensory.md](../sensory.md) |

**Reprompts are not repeats.** A reprompt is a shorter or more helpful version of the question (section 4), never the original prompt played again.

**First use.** Offer two or three example phrases and stop. Examples are the only signifier voice has.

## 7. Persona and tone

People apply social rules to synthetic voices and chat agents and react to their personality whether or not one was designed (Nass & Brave 2005; computers as social actors in [../principles/wanting.md](../principles/wanting.md#computers-as-social-actors), grade B). So a persona exists either way; design it on purpose. Google's guidance frames a persona as a tool for writing the conversation, not a character to perform.

```text
Persona sheet
Role:          a knowledgeable desk clerk, not a friend or a human impostor
Three traits:  clear, calm, practical
Never:         sarcastic, flirtatious, guilt-tripping, claiming feelings or a body
Register:      plain words, contractions, no slang; formal when money or health is involved
Humour:        only after success, never during an error or a complaint
Name:          a product name, or none; no human-passing name with a human photo
Disclosure:    "I'm the automated assistant" in the first turn and whenever asked
Sample lines:  greeting, error, refusal, hand-off, goodbye (write all five before launch)
```

- **One persona across channels.** The same traits in chat, voice, error messages and email; [../writing.md](../writing.md) section 9 holds the voice and tone method.
- **Tone shifts with the situation, not the persona:** brisk for routine, warmer and slower for a problem, plain and serious for money and health.
- **Never pretend to be human.** In the EU, Article 50(1) of the AI Act requires that people be told they are interacting with an AI system unless it is obvious; it has applied since 2 August 2026. In California, SB 243 (in effect 1 January 2026) adds disclosure and safety duties for companion chatbots; customer-service bots are excluded from it. Disclosure is also simply what keeps trust once people find out.
- **Do not simulate emotion to steer people.** Expressed sadness at cancellation is confirmshaming in a new voice.

## 8. Chat interface patterns

| Element | Spec | Avoid |
| --- | --- | --- |
| Start state | One-line statement of what it does, three example requests, a route to a person | A blank box and "How can I help?" |
| Message grouping | Consecutive messages from one sender grouped; timestamp per group | A timestamp on every bubble |
| Quick replies | Two to five tappable options for closed questions; free text always still allowed | Options that disappear before they can be used, or trap the person |
| Cards | Structured results (an order, a booking) as a card with its own actions | Paragraphs that hold a table's worth of data |
| Forms in the thread | Inline fields for known inputs, submitted together | Asking for an address one line per turn |
| Edit and resend | The person's last message can be edited; earlier answers correctable in place | Forcing a restart to change one answer |
| Delivery and status | Sent, failed with retry; read state only where both sides chose it | Silent failure |
| Jump to latest | A button when scrolled up and new messages arrive; never yank the scroll position | Auto-scrolling while the person reads |
| History | Persistent, searchable, exportable | Losing the thread on reload |

```html
<!-- untested. Chat transcript (sn-sr-only from assets/base.css): announced politely, one message at a time, not per streamed token -->
<section aria-label="Conversation with support assistant">
  <ol role="log" aria-live="polite" aria-relevant="additions" class="chat-log">
    <li class="msg msg--system"><p>I'm the automated assistant. I can track, change or return orders.</p></li>
  </ol>
  <form class="chat-composer">
    <label for="chat-input" class="sn-sr-only">Message</label>
    <textarea id="chat-input" rows="1" enterkeyhint="send"></textarea>
    <button type="submit">Send</button>
  </form>
</section>
```

Append a complete message to the log once streaming finishes, or announce a short status ("Assistant is replying") during it; announcing each token makes screen readers unusable ([../ai-interfaces.md](../ai-interfaces.md) section 13, WCAG 2.2 SC 4.1.3).

## 9. Hand-off to a person

A bot that cannot escalate turns every failure into a trap. Design the hand-off as part of the main flow.

| Trigger | Action |
| --- | --- |
| The person asks ("agent", "human", "person") | Hand off at once; no retention attempt |
| Two failed repairs on the same goal | Offer a person alongside one more option |
| High stakes: money lost, account locked, health, safety, legal | Offer a person in the first reply |
| Strong negative emotion or a complaint | Acknowledge plainly, offer a person |
| A request outside the bot's scope | Say so and route, rather than guessing |

- **Carry the context.** The person never repeats what they already said: pass the transcript, the identified intent, the details collected and what was already tried.
- **State the wait and the channel** ("A person will reply here, usually within 10 minutes") and keep the thread open; offer a callback or email if the wait is long.
- **Say when the person arrives,** with a name or role, so the change of speaker is visible.
- **Out of hours,** say when people are available and take the case, rather than looping.
- **Hand back only with consent,** and never route the person back into the loop that failed.

## 10. Dialogue design for model-driven assistants

Model-driven assistants generate their turns, so the dialogue rules above become instructions, evaluation criteria and guardrails rather than scripts. [../ai-interfaces.md](../ai-interfaces.md) covers the surrounding interface; these are the dialogue decisions.

| Decision | Rule | Reason |
| --- | --- | --- |
| Clarify or assume | Ask only when the interpretations lead to materially different results and the wrong one is costly; otherwise state the assumption and proceed ("Assuming UK English; say if not") | A clarifying question costs a turn; a stated assumption is a cheap, correctable implicit confirmation |
| How many questions per turn | One, at the end | Several questions get one answered (Amazon's one-question rule applies to text too) |
| Answer length | Answer first, in the fewest sentences that do the job; details on request | Quantity maxim; long answers bury the point |
| Restate before acting | Before any action with consequence, restate the request in one line and ask | Grounding where the channel is thin |
| Corrections | Treat "no, I meant" as a repair of the previous turn, not a new request; keep everything else | Self-repair preference |
| Commitments | Track what the assistant promised ("I'll remind you") and either do it or say it cannot | A broken promise breaks the quality maxim |
| Topic shifts | Allow them; offer to return ("Back to the booking?") | People interleave goals |
| Long threads | Summarise state on request and before hand-off | Context scrolls away for people as well as models |
| Agreement | Do not agree with a false premise to be pleasant; correct it once, kindly | Quality outranks politeness |

Write the system's dialogue policy as testable statements ("Asks at most one question per turn") and check transcripts against them (section 11).

## 11. Evaluating conversations

Moore & Arar (2019) build their Natural Conversation Framework on conversation analysis, the study of how real talk is sequenced. Apply the same lens: score the measures below, and read real transcripts for where the sequence broke.

| Measure | Definition | Watch for |
| --- | --- | --- |
| Task completion | Share of conversations where the goal was met, checked against the outcome (order changed, question answered) | Self-reported "resolved" buttons overstate it |
| Turns to completion | Median turns for each common goal | Rising turns after a change means new repair |
| No-match and no-input rates | Per prompt | One prompt causing most errors needs rewriting |
| Repair success | Share of repairs resolved within two turns | Repairs that end in abandonment |
| Escalation rate and reason | Hand-offs per goal, tagged by trigger | Requests for a person after long loops |
| Containment | Share of conversations not handed off | A bot that blocks escalation scores well here: never use it alone |
| Abandonment point | The turn at which people leave | Clusters show the broken step |

**Transcript review.** Each week, read a random sample plus every conversation that ended in abandonment or a complaint (convention). Tag each breakdown by type (misheard, misunderstood, wrong answer, missing capability, tone) and fix the commonest first. Sample sizes and confidence are in [../quantitative-ux.md](../quantitative-ux.md).

## 12. Sources

Grice, "Logic and conversation", in Cole & Morgan (eds), *Syntax and Semantics* 3 (1975). Sacks, Schegloff & Jefferson, *Language* 50 (1974). Schegloff, Jefferson & Sacks, *Language* 53 (1977). Stivers et al., *PNAS* 106 (2009). Clark & Brennan, "Grounding in communication" (1991). Nass & Brave, *Wired for Speech* (MIT Press 2005). Moore & Arar, *Conversational UX Design* (ACM Books 2019). Google, conversation design guidelines, error handling (checked December 2026); Conversational Actions sunset notice (2023). Amazon, Alexa design guide and design principles (checked December 2026); Alexa developer blog on confirmation in dialog management. Regulation (EU) 2024/1689 (AI Act), Article 50. California SB 243 (2025).

## 13. Checks

- [ ] Every system turn does one act and ends with at most one question.
- [ ] The first turn says what the system does, gives example requests, discloses that it is automated, and shows a route to a person.
- [ ] Self-corrections within a turn ("no, Wednesday") are handled in tests.
- [ ] No-match and no-input each have a distinct first and second reprompt; none repeats the original prompt; at most three errors in a row before a graceful exit.
- [ ] Explicit confirmation is used for money, irreversible actions and data loss, and names the object and effect; reversible actions use undo instead.
- [ ] Voice prompts fit one or two breaths, read at most three options, and end with the question.
- [ ] Barge-in works on every voice prompt longer than one sentence.
- [ ] Listening, thinking and speaking states are visually distinct; typing indicators appear only while a reply is in progress.
- [ ] The persona sheet exists with sample greeting, error, refusal, hand-off and goodbye lines.
- [ ] The chat transcript uses `role="log"` and announces complete messages, not streamed tokens.
- [ ] Asking for a person hands off at once, with the transcript and collected details passed on.
- [ ] Task completion, repair success and escalation reasons are reported; containment is never reported alone.
- [ ] A weekly transcript review tags breakdowns by type.
