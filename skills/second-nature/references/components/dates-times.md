# Dates and times

*How to let people enter, choose and read dates, ranges, times, zones and repeats without errors, in any locale, with a picker that feels finished.*

The entries for the date picker, range picker and time picker in [selection.md §6](selection.md) give anatomy, sizes and states; this file goes deeper: which entry method to use, the segmented field, the calendar grid's keyboard and announcements, ranges, booking, time zones, recurrence and locale rules. Formatting dates for display belongs to [internationalization.md §5 and §10](../internationalization.md); schedule and agenda views to [data.md](data.md); labels, hints and error wiring to [forms.md](forms.md). The reference implementation is `assets/calendar.js` (`calendarGrid`, `dateField`, `dateRangePicker`, `timeField`, `timeWheel`; values are ISO strings), written alongside this file; its header lists the options.

## Contents

1. Choosing the entry method
2. The segmented field, and the auto-advance conflict
3. The calendar grid: keyboard and announcements
4. Ranges, presets and multi-month layouts
5. Limits, blocked dates and booking flows
6. Time pickers
7. Storing values: types, time zones and daylight saving
8. Recurrence
9. Relative and natural-language dates
10. Locale rules
11. Motion and feel
12. Common mistakes
13. Checks

## 1. Choosing the entry method

Decide by how the person knows the date, not by what looks modern.

| The date is | Use | Why |
| --- | --- | --- |
| Known by heart or on a document: birth date, passport issue, card expiry | Three labelled text fields, day, month, year (GOV.UK) or a segmented field | GOV.UK reserves its date input for "a date they'll already know, or can look up without using a calendar"; scrolling a calendar back 40 years is the slowest path |
| Near today, where the weekday or the distance matters: delivery, appointment, deadline | A typed field plus a calendar popup | NN/g (Li 2017) puts the calendar's strength at dates within about a year; people plan by week |
| A span: stay, trip, report period | Two typed fields over one calendar, with presets for reports | See section 4 |
| An appointment from offered slots | A day strip and a slot grid, not a free time field | The person picks from what exists; nothing to validate |
| A time of day | A typed field that parses loose input; wheels on touch as an alternative | See section 6 |
| Approximate ("around March", "Q2") | Month, quarter or year picker | A day grid forces false precision |
| Expert or bulk entry: spreadsheets, logs | One typed field with tolerant parsing that echoes the result | Speed; NN/g: accept any separator, ignore leading zeros |

- **Typing is always possible.** Every picker pairs with typed entry (NN/g 2017); Apple's wheels also accept keyboard input (Apple HIG, Pickers). A picker that forbids typing fails keyboard, voice-control and fast users at once.
- **On phones, the native control is a strong default.** `<input type="date">` and `type="time"` are in all engines and open the platform's own picker; the value is always `yyyy-mm-dd` whatever the display (MDN, as of December 2026). Build a custom one only for ranges, availability, prices in cells or brand-critical surfaces.
- **One date, one question.** "Date of birth" and "Date you moved in" are different fields with different validation; never one generic "Date".

## 2. The segmented field, and the auto-advance conflict

A segmented field is one control whose day, month and year (or hour and minute) parts are separately focusable segments, laid out in the locale's order. It removes the parsing problem: "2/3/2022" is 3 February in New York and 2 March in London, and segments avoid parsing entirely because the order comes from the locale (React Aria, "Date and time pickers for all").

**The conflict.** GOV.UK says never automatically tab people between the fields of its date input, because it "can be confusing and may clash with normal keyboard controls" (GOV.UK Design System, Date input). React Aria's segments move focus to the next segment as digits are typed (React Aria blog), and so do browsers' native date fields: in Chromium 158, typing `12032026` into an empty `<input type="date">` with no Tab filled all three segments and focus never left the control (tested for this file, 3 December 2026).

**The resolution.** The two rules govern different structures, and both hold.

| Structure | Auto-advance? | Why |
| --- | --- | --- |
| Three separate `<input>` elements, each its own tab stop | Never | Tab, Shift+Tab and Backspace already mean "next field", "previous field", "delete"; a field that moves focus on its own makes Shift+Tab land in the wrong place, and someone correcting a digit is thrown forward (GOV.UK) |
| One segmented control, one tab stop, segments reached by arrows | Yes, when a segment is unambiguously full (two digits for a day, or a first digit that cannot start a valid two-digit value, such as 4 for a day) | It behaves as one field being typed into, which is what native pickers do; Tab still leaves the whole control |

- Build the segmented field from `Intl.DateTimeFormat#formatToParts`, which gives the segment order and literals for the locale (`month literal day literal year` for `en-US`).
- Each segment is `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` and an `aria-label` ("day", "month") (convention; the ARIA spinbutton pattern). Up and Down step, Page Up and Page Down step further (React Aria), Backspace clears the segment and then moves back, Left and Right move between segments.
- Accept a pasted full date and parse it into the segments, echoing the result (convention); masks that reject paste are the commonest failure of hand-built fields.
- The three-field pattern stays right for government-grade forms with weak assistive technology support, because each field is a plain input every tool understands (GOV.UK). Accept month names in its month field ("jan", "january"): GOV.UK's Apply for teacher training service saw hundreds of people type them, and some people with dyscalculia struggle to convert month names to numbers.
- Use `inputmode="numeric"` on numeric fields (GOV.UK's examples), never `type="number"`, which adds spinners and drops leading zeros.

## 3. The calendar grid: keyboard and announcements

The grid follows the W3C ARIA Authoring Practices Guide date picker dialog. [selection.md §6](selection.md) gives the summary; the full model:

| Key | Effect |
| --- | --- |
| Left, Right | Previous, next day, crossing month boundaries |
| Up, Down | Same weekday, previous or next week |
| Home, End | First, last day of the week (locale week, not Sunday to Saturday) |
| Page Up, Page Down | Previous, next month; same day number, or the month's last day if it does not exist |
| Shift + Page Up, Page Down | Same month, previous or next year, same clamping |
| Enter, Space | Choose the date, close, return focus, update the field |
| Escape | Close without change; focus returns to the button |
| Tab | Cycles the dialog's month controls, grid, Cancel and OK |

- **Semantics.** A `table` with `role="grid"`, `aria-labelledby` the month heading; one cell `tabindex="0"`, the rest `-1` (roving tabindex); `aria-selected="true"` only on the chosen date; weekday headers as `th` with `abbr` holding the full name (APG).
- **Every cell's accessible name is the full date**: weekday, day, month, year, and states such as "today", "selected", "unavailable", "first available date" (React Aria). The person hears "Thursday 3 December 2026, today", never "3".
- **The month heading is `aria-live="polite"`,** so paging months is heard; keyboard help sits in a polite region announced after a short delay on entering the grid (APG).
- **The open button's name includes the value**: "Change date, 3 December 2026" (APG).
- **Touch screen readers swipe in order.** Skip the column headers when every cell already names its weekday, and put a visually hidden "Next month" button after the last date so nobody swipes back to the top to page (React Aria).
- **Disabled dates stay in the arrow-key path** and are announced as unavailable; skipping them makes the grid's geometry unpredictable (React Aria labels them; convention).
- **Always six rows** (Mantine's `consistentWeeks` does this), so the popup's height never jumps between months.
- `calendarGrid` in `assets/calendar.js` implements this model with week start from the locale.

## 4. Ranges, presets and multi-month layouts

- **Two fields, one calendar.** Start and end are labelled fields that can be typed independently; the calendar between them shows the band (Carbon; [selection.md §6](selection.md)).
- **Click order.** First press sets the start, second the end; a second press before the start becomes the new start (convention). After the first press, a `role="status"` region says "Start date 3 December. Choose an end date" (convention).
- **Hover and focus preview the band** from the start to the date under the pointer or keyboard focus, so the person sees the span before committing (convention).
- **The visible months never move after the first press** (NN/g 2017): the end date is usually in sight, and a jump makes the person hunt for it.
- **Layouts.** Two months side by side from about 640 px of width; on phones one continuous vertical scroll of months with sticky month headings (NN/g 2017; convention for the breakpoint).
- **Summaries and announcements use `formatRange`**, which removes repeated parts: `en-GB` gives "3 – 9 Dec 2026" (run in Node 26.13, December 2026). React Aria uses it for the spoken range.
- **Presets for reports** ("Last 7 days", "This month", "Quarter to date", "Last 12 months") sit beside the calendar and show the dates they produce; MUI X calls them shortcuts. State whether the end is inclusive and in which zone (convention).
- **A one-day range** takes one double press or one press plus Enter, never the same date twice through two dialogs (NN/g 2017).
- `dateRangePicker` in `assets/calendar.js` is the reference.

## 5. Limits, blocked dates and booking flows

- **Min and max** disable dates outside the range and also stop paging beyond them; the previous-month button is disabled at the minimum's month (convention).
- **Say why a date is blocked.** A legend ("Fully booked", "Closed on Sundays") or the cell's name; grey alone is a colour-only signal ([color.md](../color.md)).
- **Ranges across blocked dates.** Either forbid a range that contains an unavailable date, or allow it with the blocked nights excluded; React Aria supports both. Pick per product and say which in the hint.
- **Errors name the rule**, in GOV.UK's forms: "must be a real date", "must include a month", "must be in the past", "must be the same as or after [date]", "Year must include 4 numbers". "Invalid date" says nothing.

Booking flows. No travel or hotel company publishes design guidance found for this file; the conventions below are observed in shipping products (convention):

| Need | Pattern |
| --- | --- |
| Check-in and check-out | Two fields over one calendar; the end field gains focus after the start is chosen |
| Minimum stay | End dates closer than the minimum are disabled after the start is chosen, with the rule in the status line ("Minimum 2 nights") |
| Price matters | Price in each cell in tabular figures, lowest prices marked by text or icon as well as colour |
| Flexible dates | A toggle ("± 3 days") or a month view of lowest prices; never hidden behind the main calendar |
| Starting over | "Clear dates" beside the calendar, always visible |
| Nights, not days | Summary reads "3 nights, 3 to 6 Dec"; a stay's end is a check-out date, not an occupied night |

## 6. Time pickers

| Method | Use when | Avoid when |
| --- | --- | --- |
| Typed field, loose parsing | Default everywhere: "9", "930", "9p", "21:30" all parse (convention) | Never avoid; it is the floor |
| Segmented hour and minute | A form with a fixed minute step and a precise answer | Steps are irregular |
| Slot list or grid | Choosing from offered times (bookings) | Any time is allowed |
| Wheels | Touch, short ranges, the platform idiom on iOS (Apple HIG) | Long lists: NN/g finds scrolling pickers slow for many options |
| Dial | Material's `TimePicker`, always with its typed `TimeInput` alternative (Android Compose docs) | As the only input |

- **12 or 24 hours follows the locale's hour cycle,** read from `resolvedOptions().hourCycle` (`h12` for `en-US`, `h23` for `en-GB`, run in Node 26.13), and only overridden by the person's own setting ([internationalization.md §10](../internationalization.md)). Compose's `is24Hour` defaults to false, so pass the device setting.
- **Minute steps divide 60** (5, 10, 15, 30; Apple HIG). Show the step in the hint, and still accept a typed off-step value if the domain allows it.
- **Default to a sensible time,** such as the next half hour, never 00:00 ([selection.md §6](selection.md)). Midnight is ambiguous in words: write "00:00" or "12:00 am (midnight)", and treat "end of day" as the next day's 00:00 in storage (convention).
- **Durations are not times.** "1 h 30 min" is a duration input (hours and minutes, or typed and parsed), stored as ISO 8601 `PT1H30M`.
- **Countdown timers** on Apple run up to 23 h 59 min in the countdown mode of the wheels picker (Apple HIG).
- `timeField` and `timeWheel` in `assets/calendar.js` are the reference; the wheel uses momentum and detents like `spinnable` in `assets/fidget.js`, plus a typed path.

## 7. Storing values: types, time zones and daylight saving

The commonest date bug is a type error: one kind of time stored as another.

| Meaning | Type | Temporal (all engines but Safari, December 2026) | ISO string |
| --- | --- | --- | --- |
| Birthday, all-day event, booked night | Plain date | `Temporal.PlainDate` | `2026-12-03` |
| Alarm, opening hours | Plain time | `Temporal.PlainTime` | `09:00` |
| Meeting, flight | Zoned date-time | `Temporal.ZonedDateTime` | `2026-12-03T09:00[Europe/London]` (RFC 9557) |
| Log entry, payment | Instant | `Temporal.Instant` | `2026-12-03T09:00:00Z` |

- **Never store a plain date as a midnight timestamp.** `new Date("2026-12-03")` parses as UTC midnight, so the same value prints as 2 December in Los Angeles (run in Node 26.13). Material's Compose date picker returns UTC milliseconds and Mantine advises appending `T00:00:00` for the same reason. `assets/calendar.js` passes ISO date strings for this reason.
- **Temporal support, as of December 2026:** Chrome and Edge 144, Firefox 139; not in Safari (web-features: Limited availability). Use a polyfill or `@internationalized/date` (React Aria's library) until it is Baseline; Node 26 has it.
- **Daylight-saving gaps and overlaps.** A local time can be skipped (02:30 on a spring-forward night) or repeated (01:30 on a fall-back night). RFC 5545 §3.3.5 resolves a skipped time with the offset before the gap (so it lands an hour later) and a repeated time to its first occurrence. Temporal's default `disambiguation: "compatible"` gives the same answers: `2026-03-08T02:30` in New York becomes 03:30, and `2026-11-01T01:30` takes the earlier offset (run in Node 26.13). `"reject"` throws instead; use it when a form should ask the person.
- **Recurring local times move in UTC.** Adding one day to 09:00 New York on 7 March 2026 gives 09:00 on 8 March; adding 24 hours gives 10:00 (run in Node 26.13). Meetings recur by calendar days, not by hours.
- **Show the zone whenever a time could be read in two.** Offer "your time" and "event time" side by side; the zone picker is a combobox of IANA names searchable by city, country, abbreviation and current offset, showing the current local time in each (convention).
- **Month arithmetic clamps.** 31 January plus one month is 28 February 2026 in Temporal's default `constrain` overflow (run in Node 26.13); say so in any "monthly" feature.

## 8. Recurrence

RFC 5545 §3.3.10 defines the RRULE that every calendar exchanges. What a recurrence editor must respect:

- `FREQ` is required; `UNTIL` and `COUNT` never appear together; `UNTIL` is inclusive; `DTSTART` counts as the first occurrence; `WKST` defaults to Monday (RFC 5545).
- `BYDAY` with a number (`1MO` first Monday, `-1FR` last Friday) applies within MONTHLY or YEARLY rules; `BYSETPOS` picks from each period's set, so `FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1` is the last weekday of the month.
- Invalid dates (30 February) and non-existent local times are ignored and not counted (RFC 5545). So "monthly on the 31st" skips five months a year, and most people expect the month's last day instead.

The editor (convention; no library in the indexes read ships one):

1. **Presets generated from the start date** first: "Every weekday", "Weekly on Thursday", "Monthly on the first Thursday", "Annually on 3 December".
2. **A custom panel**: frequency, interval, weekday toggles, "on day 31" versus "on the last Thursday", and an end (never, after N times, on a date).
3. **The rule as one sentence** ("Every 2 weeks on Tuesday and Thursday, 10 times") and **the next five occurrences listed**, so a skipped February is visible before saving.
4. **Editing one occurrence asks the scope**: this event, this and following, or all (the common calendar convention), stored with `EXDATE` and overriding instances.

## 9. Relative and natural-language dates

- **Relative labels for recent past**: `Intl.RelativeTimeFormat` with `numeric: "auto"` gives "yesterday" rather than "1 day ago" (run in Node 26.13). Switch to the absolute date beyond about a week, and always put the absolute date and time in a `<time datetime>` element and its tooltip or accessible name (convention).
- **Relative labels must update** or be computed at render; "2 minutes ago" on a tab left open overnight is false.
- **Natural-language entry** ("tomorrow 9am", "next fri", "in 2 weeks") is a shortcut, never the only path. Echo the parsed absolute date and weekday before committing ("Friday 11 December, 09:00"), offer both readings when ambiguous, and document what "next Friday" means on a Thursday, because no standard defines it (convention).

## 10. Locale rules

- **First day of week and weekend** from `new Intl.Locale(tag).getWeekInfo()`: `en-US` `{firstDay: 7, weekend: [6, 7]}`, `de-DE` `{firstDay: 1}`, `ar-SA` `{firstDay: 7, weekend: [5, 6]}`, `fa-IR` `{firstDay: 6, weekend: [5]}` (run in Node 26.13; days 1 = Monday to 7 = Sunday). Baseline newly available since July 2026; feature-detect and fall back to a CLDR table ([internationalization.md §10](../internationalization.md)).
- **Weekday headers** from `Intl.DateTimeFormat` with `weekday: "narrow"` or `"short"`, full names in `abbr`; never a hard-coded array.
- **Digits and calendars.** Formatting in `fa-IR` gives Persian digits and the Solar Hijri calendar (`۱۲ آذر ۱۴۰۵` for 3 December 2026); `en-US-u-ca-japanese` gives "December 3, 8 Reiwa" (run in Node 26.13). Node 26 lists 18 calendar identifiers from `Intl.supportedValuesOf("calendar")`; React Aria supports 13 in its pickers. A hand-built grid must take its digits and month names from `Intl`, and store the Gregorian ISO value whatever is displayed (React Aria returns values in the app's calendar).
- **Lunisolar calendars add months.** In the Hebrew calendar 10 March 2024 has `monthCode` `M05L` (Adar I) and `month` 6: use `monthCode` for identity and `month` for order (MDN Temporal; run in Node 26.13).
- **ISO week numbers**: weeks start Monday and week 1 contains the year's first Thursday, so a year has 52 or 53 weeks (ISO 8601 via its published summaries). 1 January 2027 is in week 53 of 2026 (`weekOfYear` 53, `yearOfWeek` 2026, run in Node 26.13). Show week numbers as an optional first column labelled "Wk", with the number in each row's accessible name rather than as a focus stop (convention).
- **Fiscal periods** ("FY27 Q2") need a quarter or period picker with calendar dates on demand (Mantine ships `QuarterPicker`); 4-4-5 retail calendars are not Gregorian months (convention).
- **Right-to-left**: the grid mirrors, so Left moves to the next day in Arabic and Hebrew layouts; arrow keys follow the visual direction (convention).

## 11. Motion and feel

What separates a premium picker from an adequate one is mostly restraint and response time.

- **Answer on press.** The day cell fills on pointer-down with the accent (`--sn-accent`), within 100 ms; the popup never waits on data to open.
- **Month change slides 12 to 16 px and fades** in the direction of travel over `--sn-dur-fast` with `--sn-ease-out`, multiplied by `--sn-motion` so it becomes a plain fade under reduced motion (estimate). Holding Page Down pages instantly: motion that queues behind a held key is latency ([motion.md §2](../motion.md)).
- **The range band grows from the start cell** toward the hovered date as one shape (`--sn-accent-soft`), not cell by cell.
- **The popup enters from the field** (scale from 0.96 and fade, origin at the field) and leaves faster than it came ([motion.md §5](../motion.md)).
- **Wheels feel physical**: momentum from release velocity, a detent per value, curvature drawn with `transform` only, and `feedback.play('selection')` from `assets/feedback.js` per detent on devices that support it; under reduced motion keep the snap and drop the curvature ([gestures.md §5](../gestures.md)).
- **Figures are tabular** (`font-variant-numeric: tabular-nums`) so dates and times do not shift width as they change.
- **Nothing bounces.** A date choice is a decision, not a toy; springs with `bounce: 0` (`--sn-spring-snappy`).

## 12. Common mistakes

| # | Mistake | Instead |
| --- | --- | --- |
| 1 | A read-only field that forces the calendar | Typing always works (NN/g 2017) |
| 2 | A calendar for a birth date | Three fields or a segmented field (GOV.UK) |
| 3 | Auto-tab between separate fields | Auto-advance only inside one segmented control (section 2) |
| 4 | Sunday or Monday hard-coded as week start; Saturday and Sunday as weekend | `getWeekInfo()` |
| 5 | A plain date stored as UTC midnight | A plain ISO date string or `PlainDate` |
| 6 | Two-letter weekday headers with no full name | `abbr` with the full name (APG) |
| 7 | Popup height jumping between five- and six-week months | Always six rows |
| 8 | Range picker that moves its months after the first press | Fixed months (NN/g 2017) |
| 9 | A dial or wheel as the only input | Typed entry beside it |
| 10 | Hint examples that are invalid for the question ("e.g. 27 3 2007" for a future date) | An example that would pass (GOV.UK) |
| 11 | "Invalid date" | Name the rule (section 5) |
| 12 | Monthly on the 31st with no preview | Next five occurrences shown |
| 13 | A time with no zone in a product used across zones | Zone label, "your time" and "event time" |
| 14 | Latin digits forced into `fa` or `ar` grids | Digits from `Intl` |
| 15 | A day cell whose accessible name is just "3" | Full date and state in the name |
| 16 | Masked input that rejects paste | Parse the paste, echo the result |
| 17 | Presets that hide the dates they produce | Show the dates beside each preset |

**Sources.** GOV.UK Design System, Date input (read 3 December 2026); W3C WAI-ARIA APG, Date Picker Dialog example; React Aria, "Date and time pickers for all" (React Aria blog); Nielsen Norman Group, Li, "Date-Input Form Fields" (2017); Apple Human Interface Guidelines, Pickers; Android Developers, Compose date pickers and time pickers; Mantine dates and MUI X Date Pickers documentation; IETF RFC 5545 (2009), §3.3.5 and §3.3.10; MDN, `Intl.Locale.prototype.getWeekInfo()` and Temporal; web-features explorer, Temporal (December 2026); Wikipedia, ISO week date (summary of ISO 8601); behaviour run in Node 26.13 and Chromium 158 on 3 December 2026.

## 13. Checks

- [ ] Each date question uses the method in section 1's table for how the person knows the date
- [ ] Every date and time can be typed, and a pasted full date fills the control
- [ ] Separate date fields never move focus by themselves; a segmented control is one tab stop
- [ ] The grid supports arrows, Home and End, Page Up and Down, Shift with Page keys, Enter and Escape, with focus returning to the opener
- [ ] Each day cell's accessible name holds weekday, full date and state; the month heading is a polite live region
- [ ] Week start, weekend, digits, month names and hour cycle come from `Intl`, not constants
- [ ] The popup is six rows tall in every month
- [ ] A range cannot end before it starts; months stay put after the first press; the summary uses `formatRange`
- [ ] Blocked dates are focusable, announced as unavailable, and explained in text
- [ ] Plain dates are stored as ISO date strings; meetings as zoned date-times; logs as instants
- [ ] Any time that can be read in two zones shows its zone
- [ ] A recurrence editor shows the rule as a sentence and the next five occurrences
- [ ] Under reduced motion, month changes fade without travel and wheels snap without curvature
