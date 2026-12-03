import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/calendar.js (import 'second-nature-design/calendar').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/** True in a Gregorian leap year. */
export function isLeapYear(year: number): any;

/** 28 to 31. `month` is 1–12. */
export function daysInMonth(year: number, month: number): any;

/** 'YYYY-MM-DD' from parts. Years 0–9999 only, as ISO 8601 basic strings allow. */
export function toISODate(year: number, month: number, day: number): any;

/** { year, month, day } from 'YYYY-MM-DD', or null if it is not a real date. */
export function parseISODate(iso: string): any;

/** Days since 1970-01-01 (Hinnant, "chrono-compatible low-level date algorithms"). No Date, no zone. */
export function toDayNumber(iso: string): any;

/** 'YYYY-MM-DD' from days since 1970-01-01. */
export function fromDayNumber(days: number): any;

/** ISO weekday: 1 Monday … 7 Sunday. */
export function dayOfWeek(iso: string): any;

/** Whole days later (negative for earlier). Daylight saving cannot touch it: there is no clock. */
export function addDays(iso: string, days: number): any;

/**
 * Months later, keeping the day where it exists and otherwise taking the month's last day:
 * 31 January + 1 month is 28 or 29 February, as the APG grid's Page Down and Temporal's
 * default 'constrain' both do.
 */
export function addMonths(iso: string, months: number): any;

/** Years later, with the same clamping: 29 February + 1 year is 28 February. */
export function addYears(iso: string, years: number): any;

/** −1, 0 or 1. Null sorts first. */
export function compareDates(a: any, b: any): any;

/** Whole days from a to b (b − a). */
export function daysBetween(a: any, b: any): any;

/** The date, moved inside [min, max]; either bound may be null. */
export function clampDate(iso: string, min: number, max: number): any;

/** 'YYYY-MM-01' of the month that holds `iso`. */
export function startOfMonth(iso: string): any;

/** The last day of the month that holds `iso`. */
export function endOfMonth(iso: string): any;

/** The first day of the week holding `iso`, for a week that starts on `firstDay` (1–7). */
export function startOfWeek(iso: string, firstDay?: number): any;

/** Months from a to b, ignoring days: 2026-01-31 → 2026-02-01 is 1. */
export function monthsBetween(a: any, b: any): any;

/**
 * ISO 8601 week: weeks start on Monday and week 1 is the one that holds the year's first
 * Thursday, so 1 January can belong to the previous year's week 52 or 53.
 *   isoWeek('2021-01-03') → { year: 2020, week: 53 }
 */
export function isoWeek(iso: string): any;

/**
 * A start and an end in order, whichever was picked first.
 *   normaliseRange('2026-03-20', '2026-03-09') → { start: '2026-03-09', end: '2026-03-20' }
 * A missing end makes a one-day range only if `single` is true; otherwise end stays null.
 */
export function normaliseRange(a: any, b: any, options?: { single?: boolean }): any;

/** True when `iso` is inside the range, ends included. */
export function inRange(iso: string, range: any): any;

/** Number of days a range covers, ends included. */
export function rangeLength(range: any): any;

/** True when any date in the range makes `predicate` true. */
export function rangeContains(range: any, predicate: (...args: any[]) => any): any;

/**
 * Why a date cannot be chosen, or null if it can.
 *   'before-min' | 'after-max' | 'disabled' | 'unavailable'
 * `isDisabled` is for dates that do not apply (Sundays for a courier); `isUnavailable` for dates
 * that would apply but are taken (a booked night). Both stay focusable in the grid and are
 * announced, so the person learns why rather than meeting a gap.
 */
export function dateStatus(iso: string, options?: { min?: any; max?: any; isDisabled?: any; isUnavailable?: any }): any;

/**
 * The weeks to draw for one month: six rows of seven ISO dates, starting on `firstDay`
 * (1 Monday … 7 Sunday). Six rows always, so the grid never changes height between months
 * (convention). Each row carries the ISO week of its Monday: whatever day the row starts on,
 * the Monday's week holds at least four of the row's seven days, so it is the honest label.
 *   monthGrid(2026, 3, { firstDay: 1 })[0] → { week: 9, days: ['2026-02-23', …, '2026-03-01'] }
 */
export function monthGrid(year: number, month: number, options?: { firstDay?: number; rows?: number }): any;

/**
 * { firstDay: 1–7, weekend: [1–7…] } for a locale, from Intl where the engine has it.
 * Shade weekends from `weekend`: Friday and Saturday in much of the Arab world, Friday alone
 * in Iran, Sunday alone in India (CLDR). A region override counts: 'en-US-u-rg-gbzzzz' starts
 * on Monday. Pass `fallback: true` to read the table even where Intl has the data (tests).
 */
export function weekInfo(locale: string, options?: { fallback?: boolean }): any;

/**
 * A date in words or digits for a locale. Formatting happens in UTC on purpose: the string is
 * a calendar date, and no zone may move it.
 *   formatDate('2026-03-09', 'en-GB', { dateStyle: 'full' }) → 'Monday, 9 March 2026'
 */
export function formatDate(iso: string, locale: string, options?: Record<string, any>): any;

/**
 * A range, with the repeated parts said once: '9 – 15 Mar 2026' (en-GB, medium).
 * Falls back to two dates joined by an en dash where formatRange is missing.
 */
export function formatDateRange(range: any, locale: string, options?: Record<string, any>): any;

/** Weekday names in grid order, starting on `firstDay`. width: 'narrow' | 'short' | 'long'. */
export function weekdayNames(locale: string, options?: { firstDay?: number; width?: string }): any;

/** Month names, January first. width: 'long' | 'short' | 'narrow'. Standalone forms, for headings. */
export function monthNames(locale: string, options?: { width?: string }): any;

/**
 * The order a locale writes a numeric date in, and the separator it uses.
 *   dateOrder('en-US') → { order: ['month', 'day', 'year'], separator: '/' }
 *   dateOrder('ja-JP') → { order: ['year', 'month', 'day'], separator: '/' }
 */
export function dateOrder(locale: string): any;

/** Convert any script's decimal digits (Arabic-Indic, Persian, Devanagari, full-width…) to ASCII. */
export function asciiDigits(text: string): any;

/**
 * A two-digit year to four, in the window 80 years back and 19 ahead of `reference`
 * (the sliding window CLDR's parsers use; convention). In 2026: '45' → 2045, '46' → 1946.
 */
export function expandYear(twoDigits: number, reference: number): any;

/**
 * Read a typed date the way the locale writes it, tolerantly: any separator, with or without
 * leading zeros, two- or four-digit years, month names in the locale or in English, local
 * digits, and ISO 'YYYY-MM-DD' everywhere (NN/g, Li 2017: accept any separator, ignore leading
 * zeros). Returns 'YYYY-MM-DD', or null when the text is not a real date.
 *   parseDate('9/3/26', 'en-GB')        → '2026-03-09'
 *   parseDate('3/9/2026', 'en-US')      → '2026-03-09'
 *   parseDate('9. März 2026', 'de-DE')  → '2026-03-09'
 *   parseDate('2026年3月9日', 'ja-JP')   → '2026-03-09'
 * A missing year means `referenceYear` (default: this year).
 */
export function parseDate(text: string, locale: string, options?: { referenceYear?: Date }): any;

/** { hour, minute, second } from 'HH:mm' or 'HH:mm:ss', or null. */
export function parseISOTime(iso: string): any;

/** 'HH:mm', or 'HH:mm:ss' when `seconds` is true. */
export function toISOTime(hour: number, minute: number, second?: number, options?: { seconds?: boolean }): any;

/** Minutes later on a 24-hour clock face, wrapping past midnight. A plain time has no zone, so no DST. */
export function addMinutes(time: string, minutes: number): any;

/** The nearest multiple of `step` minutes (which should divide 60: Apple HIG, Pickers). */
export function roundMinutes(time: string, step?: number, mode?: string): any;

/** 'h11' | 'h12' | 'h23' | 'h24': the locale's own clock (en-US h12, en-GB h23, ko-KR h12). */
export function hourCycle(locale: string): any;

/** True for the 12-hour cycles. */
export function is12Hour(cycle: string): any;

/** The hour as a clock with this cycle shows it: 0 → 12 on h12, 0 → 24 on h24. */
export function displayHour(hour24: number, cycle: string): any;

/** Back to 0–23 from a displayed hour and, on 12-hour cycles, the period (0 AM, 1 PM). */
export function toHour24(shown: number, cycle: string, period?: number): any;

/** The words a locale uses for AM and PM: ['AM', 'PM'] in en-US, ['午前', '午後'] in ja-JP. */
export function dayPeriods(locale: string): any;

/**
 * The order of a time's fields in a locale, for a clock with this cycle.
 *   timeOrder('en-US') → ['hour', 'minute', 'dayPeriod']
 *   timeOrder('ko-KR') → ['dayPeriod', 'hour', 'minute']
 */
export function timeOrder(locale: string, options?: { cycle?: any; seconds?: boolean }): any;

/** A time for a locale: formatTime('21:30', 'en-US') → '9:30 PM'. */
export function formatTime(time: string, locale: string, options?: { cycle?: string; seconds?: any }): any;

/**
 * Read a typed time tolerantly: '9', '930', '9:30', '0930', '9p', '9.30pm', '21h30', '12am',
 * the locale's own AM and PM words and local digits. Returns 'HH:mm' (or with seconds), or null.
 *   parseTime('9p') → '21:00'      parseTime('12am') → '00:00'      parseTime('930') → '09:30'
 */
export function parseTime(text: string, locale?: string, options?: { seconds?: boolean }): any;

/** Today as 'YYYY-MM-DD' in a time zone (default: the device's). */
export function todayISO(timeZone: string, now?: Date): any;

/** The time now as 'HH:mm' in a time zone. */
export function nowTime(timeZone: string, now?: Date): any;

/** A zone's offset from UTC in minutes at an instant: zoneOffset('Asia/Kolkata') → 330. */
export function zoneOffset(timeZone: string, at?: Date): any;

/** 'UTC+05:30', 'UTC−03:00' (a true minus sign), 'UTC'. */
export function formatOffset(minutes: number): any;

/** Every IANA zone the engine knows, or the device's zone and UTC where it cannot list them. */
export function timeZones(): any;

/**
 * Range presets computed from `today`, each with the dates it produces, so the list can show
 * them (a preset that hides its dates is a common mistake: selection.md §6). "Last 7 days"
 * ends today and includes it, seven days in all (convention: say so in the interface).
 */
export function rangePresets(today: any, options?: { firstDay?: number; labels?: Record<string, any> }): any;

/**
 * One digit typed into a numeric segment. Returns the new text, its value, and whether focus
 * should move on: when the segment is full, or when no further digit could keep it in range
 * (typing 4 into a month cannot become 40, so it is April and the cursor moves on).
 *   typeDigit('', '4', { max: 12, digits: 2 })  → { text: '4', value: 4, advance: true }
 *   typeDigit('1', '2', { max: 12, digits: 2 }) → { text: '12', value: 12, advance: true }
 *   typeDigit('1', '3', { max: 12, digits: 2 }) → { text: '3', value: 3, advance: true }
 */
export function typeDigit(buffer: any, digit: number, options?: { max?: number; digits?: any }): any;

/** Step a segment by `delta`, wrapping inside [min, max]. An empty segment starts at `start`. */
export function stepValue(value: number, delta: number, options?: { min?: number; max?: number; start?: any; wrap?: boolean }): any;

/**
 * The month grid, after the WAI-ARIA APG date picker: a table with role "grid", one cell in the
 * tab order, the full date as each cell's name, aria-selected on the chosen dates and
 * aria-current="date" on today.
 *
 *   const cal = calendarGrid(el, { mode: 'range', months: 2, min: '2026-01-01', onChange: (range) => … });
 *
 * mode       'single' (value: ISO) · 'range' (value: { start, end }) · 'multiple' (value: ISO[])
 * months     how many months side by side; they stay put while a range is being chosen (NN/g)
 * min, max   ISO bounds; dates outside are announced and cannot be chosen, and focus stops at them
 * isDisabled(iso)     dates that do not apply; isUnavailable(iso): taken, announced as unavailable
 * allowUnavailableInRange   false: a range may not cross an unavailable date
 * weekNumbers         an ISO week column, as row headers rather than extra tab stops
 * labels     { previous, next, unavailable, rangeStart, chooseEnd, rangeBlocked, month, year, week }
 *
 * Keyboard (APG): arrows move by day and week (mirrored in right-to-left text), Home and End go
 * to the ends of the week, Page Up and Page Down change month, with Shift the year, Enter or
 * Space chooses. The month and year selects jump. A month change slides 16 px and fades, scaled
 * by --sn-motion, so under reduced motion it only fades.
 */
export function calendarGrid(el: HTMLElement, options?: { locale?: any; mode?: string; value?: any; months?: number; min?: any; max?: any; isDisabled?: any; isUnavailable?: any; allowUnavailableInRange?: boolean; today?: any; view?: any; firstDay?: any; weekNumbers?: boolean; weekdayWidth?: string; outsideDays?: any; jump?: boolean; years?: any; labels?: Record<string, any>; feedback?: any; onChange?: (...args: any[]) => any; onFocusDate?: (...args: any[]) => any }): any;

/**
 * A segmented date input: day, month and year in the locale's order, so "03/04" can never be
 * read the wrong way (React Aria), with a calendar in a popover for dates near today.
 *
 *   dateField(el, { locale: 'en-GB', labelledBy: 'dob-label', name: 'dob', onChange: (iso, state) => … })
 *
 * `onChange(iso | null, { complete, valid, reason })`: reason is 'incomplete', 'invalid' (31 February,
 * GOV.UK: "must be a real date"), 'before-min', 'after-max', 'disabled' or 'unavailable'. The field
 * marks itself aria-invalid; the words of the error belong to the form (forms.md).
 * Paste a whole date in any form parseDate() reads. `picker: false` leaves the calendar out
 * (a birth date is typed: NN/g). `name` adds a hidden input carrying the ISO value.
 */
export function dateField(el: HTMLElement, options?: { locale?: any; value?: any; min?: any; max?: any; isDisabled?: any; isUnavailable?: any; today?: any; name?: any; label?: any; labelledBy?: any; describedBy?: any; placeholders?: Record<string, any>; picker?: boolean; clearable?: boolean; calendar?: Record<string, any>; labels?: Record<string, any>; feedback?: any; onChange?: (...args: any[]) => any }): any;

/**
 * A start field, an end field and one popover holding presets beside a two-month calendar
 * (one month below 640 px). Each preset shows the dates it produces. The calendar closes once
 * the end is chosen (Carbon) and the months do not move between the two presses (NN/g).
 *
 *   dateRangePicker(el, { locale, labelledBy, value: { start, end }, onChange: (range, state) => … })
 *
 * `presets`: false for none, or an array of { id, label, start, end }; the default comes from
 * rangePresets(today). `labels` translates every visible word.
 */
export function dateRangePicker(el: HTMLElement, options?: { locale?: any; value?: any; min?: any; max?: any; isDisabled?: any; isUnavailable?: any; today?: any; labelledBy?: any; label?: any; names?: Record<string, any>; presets?: any; months?: number; labels?: Record<string, any>; feedback?: any; onChange?: (...args: any[]) => any }): Controller;

/**
 * Hours, minutes, optional seconds and, on a 12-hour clock, an AM/PM segment, in the locale's
 * order ('오후 9:30' in Korean puts the period first). The clock follows the locale unless
 * `hourCycle` is 12 or 24. `minuteStep` sets the arrow step (it should divide 60: Apple HIG).
 * Typing 'a' or 'p', or the first letter of the locale's own words, sets the period. Paste
 * reads '9:30pm', '2130', '9p' and the like through parseTime().
 *
 *   timeField(el, { locale, labelledBy, minuteStep: 15, onChange: (time) => … })   // 'HH:mm' or null
 */
export function timeField(el: HTMLElement, options?: { locale?: any; value?: any; hourCycle?: any; seconds?: boolean; minuteStep?: number; name?: any; label?: any; labelledBy?: any; describedBy?: any; placeholders?: Record<string, any>; clearable?: boolean; labels?: Record<string, any>; onChange?: (...args: any[]) => any }): Controller;

/**
 * The drum picker: one native scroll-snap column per field, so touch and trackpad keep the
 * platform's own momentum and every item is a detent. A mouse can drag it too; the release is
 * projected with physics.js and lands on an item. Each detent ticks through feedback.js.
 *
 *   timeWheel(el, { locale, value: '09:30', minuteStep: 5, label: 'Alarm', onChange: (time) => … })
 *
 * Semantics: each column is a role="spinbutton" with its value as text, the drum items hidden
 * from assistive technology. A listbox per column (the other option J names) would make a screen
 * reader list sixty minutes; a spinbutton says one value and steps. Keys: Up and Down step,
 * Page Up and Down move five, Home and End go to the ends, digits jump ('4', '45'), A or P sets
 * the period. Pair it with timeField: a wheel alone is never the only input (selection.md §6).
 * The curvature is a CSS scroll-driven animation (calendar.css); under reduced motion the drum
 * is flat and moves without smooth scrolling. Columns stop at their ends; they do not loop.
 */
export function timeWheel(el: HTMLElement, options?: { locale?: any; value?: string; hourCycle?: any; minuteStep?: number; label?: any; labels?: Record<string, any>; feedback?: any; onChange?: (...args: any[]) => any }): Controller;

/**
 * Fill a native <select> with every IANA zone the engine knows, grouped by area, each with its
 * offset now ('Kolkata (UTC+05:30)'). Native, so type-ahead, the phone's own picker and
 * assistive technology all work. Values are IANA names, never offsets: an offset changes with
 * daylight saving and a name does not. Area and city names are the English IANA identifiers.
 * Where Intl cannot list zones it offers the device's zone and UTC.
 *
 *   timeZoneSelect(select, { value: 'Europe/London', onChange: (zone) => … })
 */
export function timeZoneSelect(select: HTMLSelectElement, options?: { value?: any; locale?: any; at?: Date; onChange?: (...args: any[]) => any }): Controller;
