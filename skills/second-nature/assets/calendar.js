/**
 * second-nature · calendar.js
 *
 * Dates and times that every locale reads correctly: a month grid, segmented date and time
 * fields, a range picker with presets, a time wheel and a time-zone select. Styles are in
 * calendar.css; the reasoning is in references/components/selection.md §6.
 * Built on physics.js and feedback.js. Zero other dependencies.
 *
 *   calendarGrid(el, { mode, months, min, max })     the APG date grid: single, range or multiple
 *   dateField(el, { locale, value })                 day, month and year segments in locale order, with a popover calendar
 *   dateRangePicker(el, { presets })                 two fields, presets that show their dates, two months
 *   timeField(el, { hourCycle, seconds })            hour, minute, second and AM/PM segments
 *   timeWheel(el, { minuteStep })                    a scroll-snap drum: momentum, detents, keyboard
 *   timeZoneSelect(select)                           a native select of IANA zones with their offsets
 *
 * Why plain strings. A value is 'YYYY-MM-DD' for a date and 'HH:mm' (or 'HH:mm:ss') for a time,
 * never a Date. A Date is an instant: a birthday or a booked night stored as midnight UTC renders
 * as the day before anywhere west of Greenwich, and date arithmetic through local midnights breaks
 * on the days daylight saving starts or ends. So every helper here counts whole days on the
 * proleptic Gregorian calendar with integer arithmetic (Hinnant's days-from-civil), and Intl is
 * only ever asked to format, always in UTC. A meeting that needs a zone carries one beside it.
 *
 * Temporal (Temporal.PlainDate, PlainTime, ZonedDateTime) is the platform's answer to the same
 * problem. As of December 2026 it reached TC39 Stage 4 in March 2026 and shipped in Firefox 139
 * and Chrome 144, but not in stable Safari, and MDN marks it "Limited availability" (reported:
 * web search results and MDN read on 3 December 2026, see research J). These strings map one to
 * one onto Temporal.PlainDate.from() and PlainTime.from(), so moving later is a find-and-replace.
 *
 * Locale data comes from Intl: first day of week and weekend from Intl.Locale#getWeekInfo()
 * (Baseline since July 2026; older engines had a weekInfo getter, and a table generated from CLDR
 * covers the rest), field order and hour cycle from DateTimeFormat#formatToParts, digits from
 * NumberFormat, field names from DisplayNames. Visible words that Intl cannot produce ("Previous
 * month", "Last 7 days") are English defaults: pass `labels` to translate them.
 * The grid is Gregorian. Intl is always asked for calendar 'gregory', so fa-IR or th-TH read
 * Gregorian dates in their own words and digits rather than a Persian or Buddhist label on a
 * Gregorian grid. For other calendar systems use a library that models them (React Aria's
 * @internationalized/date has 13, per research J).
 *
 * Every component:
 *   - follows the WAI-ARIA APG (grid, spinbutton, dialog), with a polite live region for outcomes
 *   - mirrors arrow keys and motion in right-to-left text
 *   - keeps state changes and drops travel under prefers-reduced-motion
 *   - returns { …, destroy() }
 *
 * Browser support, as of December 2026 (MDN browser-compat-data, read 3 December 2026): the
 * popover attribute in all engines (Chrome 114, Firefox 125, Safari 17; a fallback is built in);
 * scrollend in Chrome 114, Firefox 109, Safari 26.2 (a timer stands in elsewhere);
 * scroll-driven animations, used for the wheel's curvature, in Chrome 115, Safari 26,
 * Firefox 159 (flat wheel elsewhere). Intl.supportedValuesOf and DisplayNames: not re-checked.
 *
 * The pure helpers at the top have no DOM and are tested in tests/calendar.test.mjs.
 * The components were checked in Chromium only; see the demo, demo/src/time.html.
 */

import { prefersReducedMotion, VelocityTracker, project } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const hasDOM = typeof document !== 'undefined';

/* ── Pure helpers: days (no DOM; tested in tests/calendar.test.mjs) ──────── */

const pad = (n, width = 2) => String(n).padStart(width, '0');
const div = (a, b) => Math.floor(a / b);

/** True in a Gregorian leap year. */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** 28 to 31. `month` is 1–12. */
export function daysInMonth(year, month) {
  return month === 2 ? (isLeapYear(year) ? 29 : 28) : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/** 'YYYY-MM-DD' from parts. Years 0–9999 only, as ISO 8601 basic strings allow. */
export function toISODate(year, month, day) {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** { year, month, day } from 'YYYY-MM-DD', or null if it is not a real date. */
export function parseISODate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** Days since 1970-01-01 (Hinnant, "chrono-compatible low-level date algorithms"). No Date, no zone. */
export function toDayNumber(iso) {
  const p = typeof iso === 'string' ? parseISODate(iso) : iso;
  if (!p) return NaN;
  const y = p.year - (p.month <= 2 ? 1 : 0);
  const era = div(y, 400);
  const yoe = y - era * 400;
  const doy = div(153 * ((p.month + 9) % 12) + 2, 5) + p.day - 1;
  const doe = yoe * 365 + div(yoe, 4) - div(yoe, 100) + doy;
  return era * 146097 + doe - 719468;
}

/** 'YYYY-MM-DD' from days since 1970-01-01. */
export function fromDayNumber(days) {
  const z = days + 719468;
  const era = div(z, 146097);
  const doe = z - era * 146097;
  const yoe = div(doe - div(doe, 1460) + div(doe, 36524) - div(doe, 146096), 365);
  const doy = doe - (365 * yoe + div(yoe, 4) - div(yoe, 100));
  const mp = div(5 * doy + 2, 153);
  const day = doy - div(153 * mp + 2, 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return toISODate(yoe + era * 400 + (month <= 2 ? 1 : 0), month, day);
}

/** ISO weekday: 1 Monday … 7 Sunday. */
export function dayOfWeek(iso) {
  return ((((toDayNumber(iso) + 3) % 7) + 7) % 7) + 1;
}

/** Whole days later (negative for earlier). Daylight saving cannot touch it: there is no clock. */
export function addDays(iso, days) {
  return fromDayNumber(toDayNumber(iso) + days);
}

/**
 * Months later, keeping the day where it exists and otherwise taking the month's last day:
 * 31 January + 1 month is 28 or 29 February, as the APG grid's Page Down and Temporal's
 * default 'constrain' both do.
 */
export function addMonths(iso, months) {
  const p = parseISODate(iso);
  const index = p.year * 12 + (p.month - 1) + months;
  const year = div(index, 12);
  const month = index - year * 12 + 1;
  return toISODate(year, month, Math.min(p.day, daysInMonth(year, month)));
}

/** Years later, with the same clamping: 29 February + 1 year is 28 February. */
export function addYears(iso, years) {
  return addMonths(iso, years * 12);
}

/** −1, 0 or 1. Null sorts first. */
export function compareDates(a, b) {
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  return Math.sign(toDayNumber(a) - toDayNumber(b));
}

/** Whole days from a to b (b − a). */
export function daysBetween(a, b) {
  return toDayNumber(b) - toDayNumber(a);
}

/** The date, moved inside [min, max]; either bound may be null. */
export function clampDate(iso, min, max) {
  if (min && compareDates(iso, min) < 0) return min;
  if (max && compareDates(iso, max) > 0) return max;
  return iso;
}

/** 'YYYY-MM-01' of the month that holds `iso`. */
export function startOfMonth(iso) {
  return `${iso.slice(0, 8)}01`;
}

/** The last day of the month that holds `iso`. */
export function endOfMonth(iso) {
  const p = parseISODate(iso);
  return toISODate(p.year, p.month, daysInMonth(p.year, p.month));
}

/** The first day of the week holding `iso`, for a week that starts on `firstDay` (1–7). */
export function startOfWeek(iso, firstDay = 1) {
  return addDays(iso, -((dayOfWeek(iso) - firstDay + 7) % 7));
}

/** Months from a to b, ignoring days: 2026-01-31 → 2026-02-01 is 1. */
export function monthsBetween(a, b) {
  const p = parseISODate(a);
  const q = parseISODate(b);
  return (q.year - p.year) * 12 + (q.month - p.month);
}

/**
 * ISO 8601 week: weeks start on Monday and week 1 is the one that holds the year's first
 * Thursday, so 1 January can belong to the previous year's week 52 or 53.
 *   isoWeek('2021-01-03') → { year: 2020, week: 53 }
 */
export function isoWeek(iso) {
  const days = toDayNumber(iso);
  const thursday = days - (dayOfWeek(iso) - 1) + 3;
  const year = Number(fromDayNumber(thursday).slice(0, 4));
  return { year, week: div(thursday - toDayNumber(toISODate(year, 1, 1)), 7) + 1 };
}

/**
 * A start and an end in order, whichever was picked first.
 *   normaliseRange('2026-03-20', '2026-03-09') → { start: '2026-03-09', end: '2026-03-20' }
 * A missing end makes a one-day range only if `single` is true; otherwise end stays null.
 */
export function normaliseRange(a, b, { single = false } = {}) {
  if (!a && !b) return { start: null, end: null };
  if (!a || !b) {
    const only = a ?? b;
    return { start: only, end: single ? only : null };
  }
  return compareDates(a, b) <= 0 ? { start: a, end: b } : { start: b, end: a };
}

/** True when `iso` is inside the range, ends included. */
export function inRange(iso, range) {
  if (!range?.start || !range?.end) return false;
  return compareDates(iso, range.start) >= 0 && compareDates(iso, range.end) <= 0;
}

/** Number of days a range covers, ends included. */
export function rangeLength(range) {
  return range?.start && range?.end ? daysBetween(range.start, range.end) + 1 : 0;
}

/** True when any date in the range makes `predicate` true. */
export function rangeContains(range, predicate) {
  if (!range?.start || !range?.end) return false;
  for (let d = toDayNumber(range.start), last = toDayNumber(range.end); d <= last; d++) if (predicate(fromDayNumber(d))) return true;
  return false;
}

/**
 * Why a date cannot be chosen, or null if it can.
 *   'before-min' | 'after-max' | 'disabled' | 'unavailable'
 * `isDisabled` is for dates that do not apply (Sundays for a courier); `isUnavailable` for dates
 * that would apply but are taken (a booked night). Both stay focusable in the grid and are
 * announced, so the person learns why rather than meeting a gap.
 */
export function dateStatus(iso, { min = null, max = null, isDisabled = null, isUnavailable = null } = {}) {
  if (min && compareDates(iso, min) < 0) return 'before-min';
  if (max && compareDates(iso, max) > 0) return 'after-max';
  if (isDisabled?.(iso)) return 'disabled';
  if (isUnavailable?.(iso)) return 'unavailable';
  return null;
}

/**
 * The weeks to draw for one month: six rows of seven ISO dates, starting on `firstDay`
 * (1 Monday … 7 Sunday). Six rows always, so the grid never changes height between months
 * (convention). Each row carries the ISO week of its Monday: whatever day the row starts on,
 * the Monday's week holds at least four of the row's seven days, so it is the honest label.
 *   monthGrid(2026, 3, { firstDay: 1 })[0] → { week: 9, days: ['2026-02-23', …, '2026-03-01'] }
 */
export function monthGrid(year, month, { firstDay = 1, rows = 6 } = {}) {
  const first = toISODate(year, month, 1);
  const start = toDayNumber(startOfWeek(first, firstDay));
  const count = rows ?? Math.ceil(((dayOfWeek(first) - firstDay + 7) % 7 + daysInMonth(year, month)) / 7);
  const weeks = [];
  for (let r = 0; r < count; r++) {
    const days = [];
    for (let c = 0; c < 7; c++) days.push(fromDayNumber(start + r * 7 + c));
    const monday = days.find((d) => dayOfWeek(d) === 1);
    weeks.push({ week: isoWeek(monday).week, days });
  }
  return weeks;
}

/* ── Pure helpers: locale ────────────────────────────────────────────────── */

/**
 * CLDR week data for engines without getWeekInfo(). Regions not listed start on Monday and rest
 * on Saturday and Sunday. Generated on 3 December 2026 from ICU in Node 26.13 by asking
 * new Intl.Locale('und-XX').getWeekInfo() for every region, deprecated codes dropped.
 */
const FIRST_DAY = {
  7: 'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW',
  6: 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY',
  5: 'MV',
};
const WEEKEND = { '5,6': 'BH DZ EG IL IQ JO KW LY OM QA SA SD SY YE', '4,5': 'AF', '5': 'IR', '7': 'IN UG' };

function regionOf(locale) {
  try {
    const l = new Intl.Locale(locale ?? Intl.DateTimeFormat().resolvedOptions().locale);
    return l.region ?? l.maximize().region ?? null;
  } catch {
    return null;
  }
}

/**
 * { firstDay: 1–7, weekend: [1–7…] } for a locale, from Intl where the engine has it.
 * Shade weekends from `weekend`: Friday and Saturday in much of the Arab world, Friday alone
 * in Iran, Sunday alone in India (CLDR). A region override counts: 'en-US-u-rg-gbzzzz' starts
 * on Monday. Pass `fallback: true` to read the table even where Intl has the data (tests).
 */
export function weekInfo(locale, { fallback = false } = {}) {
  if (!fallback) {
    try {
      const l = new Intl.Locale(locale ?? Intl.DateTimeFormat().resolvedOptions().locale);
      const info = typeof l.getWeekInfo === 'function' ? l.getWeekInfo() : l.weekInfo;
      if (info?.firstDay) return { firstDay: info.firstDay, weekend: [...(info.weekend ?? [6, 7])] };
    } catch {
      /* fall through to the table */
    }
  }
  let region = null;
  try {
    const l = new Intl.Locale(locale ?? 'und');
    const rg = l.toString().match(/-u-(?:[a-z0-9]{2,8}-)*?rg-([a-z]{2})zzzz/i);
    region = rg ? rg[1].toUpperCase() : regionOf(locale);
  } catch {
    region = null;
  }
  const has = (list) => region && list.split(' ').includes(region);
  const firstDay = Number(Object.keys(FIRST_DAY).find((d) => has(FIRST_DAY[d])) ?? 1);
  const weekend = Object.keys(WEEKEND).find((w) => has(WEEKEND[w]));
  return { firstDay, weekend: weekend ? weekend.split(',').map(Number) : [6, 7] };
}

/** A Date at UTC midnight for an ISO date, years below 100 included (Date.UTC would add 1900). */
function utc(iso, hours = 0, minutes = 0, seconds = 0) {
  const p = parseISODate(iso);
  const d = new Date(Date.UTC(2000, 0, 1, hours, minutes, seconds));
  d.setUTCFullYear(p.year, p.month - 1, p.day);
  return d;
}

const formatters = new Map();
function dtf(locale, options) {
  const key = `${locale}|${JSON.stringify(options)}`;
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat(locale, { timeZone: 'UTC', calendar: 'gregory', ...options }));
  return formatters.get(key);
}

/**
 * A date in words or digits for a locale. Formatting happens in UTC on purpose: the string is
 * a calendar date, and no zone may move it.
 *   formatDate('2026-03-09', 'en-GB', { dateStyle: 'full' }) → 'Monday, 9 March 2026'
 */
export function formatDate(iso, locale, options = { dateStyle: 'medium' }) {
  return dtf(locale, options).format(utc(iso));
}

/**
 * A range, with the repeated parts said once: '9 – 15 Mar 2026' (en-GB, medium).
 * Falls back to two dates joined by an en dash where formatRange is missing.
 */
export function formatDateRange(range, locale, options = { dateStyle: 'medium' }) {
  if (!range?.start) return '';
  if (!range.end) return formatDate(range.start, locale, options);
  const f = dtf(locale, options);
  return typeof f.formatRange === 'function' ? f.formatRange(utc(range.start), utc(range.end)) : `${f.format(utc(range.start))} – ${f.format(utc(range.end))}`;
}

/** Weekday names in grid order, starting on `firstDay`. width: 'narrow' | 'short' | 'long'. */
export function weekdayNames(locale, { firstDay = 1, width = 'short' } = {}) {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => formatDate(toISODate(2024, 1, ((firstDay - 1 + i) % 7) + 1), locale, { weekday: width }));
}

/** Month names, January first. width: 'long' | 'short' | 'narrow'. Standalone forms, for headings. */
export function monthNames(locale, { width = 'long' } = {}) {
  return Array.from({ length: 12 }, (_, i) => formatDate(toISODate(2024, i + 1, 1), locale, { month: width }));
}

/**
 * The order a locale writes a numeric date in, and the separator it uses.
 *   dateOrder('en-US') → { order: ['month', 'day', 'year'], separator: '/' }
 *   dateOrder('ja-JP') → { order: ['year', 'month', 'day'], separator: '/' }
 */
export function dateOrder(locale) {
  const parts = dtf(locale, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(utc('2026-03-09'));
  const order = parts.filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year').map((p) => p.type);
  const literal = parts.find((p) => p.type === 'literal');
  return { order, separator: literal ? literal.value.replace(/[‎‏؜]/g, '') : '/' };
}

/** Convert any script's decimal digits (Arabic-Indic, Persian, Devanagari, full-width…) to ASCII. */
export function asciiDigits(text) {
  return String(text ?? '').replace(/\p{Nd}/gu, (ch) => {
    const code = ch.codePointAt(0);
    let zero = code;
    while (zero > code - 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String(code - zero);
  });
}

/**
 * A two-digit year to four, in the window 80 years back and 19 ahead of `reference`
 * (the sliding window CLDR's parsers use; convention). In 2026: '45' → 2045, '46' → 1946.
 */
export function expandYear(twoDigits, reference) {
  let year = div(reference, 100) * 100 + twoDigits;
  if (year > reference + 19) year -= 100;
  else if (year <= reference - 81) year += 100;
  return year;
}

const fold = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').replace(/\./g, '').toLowerCase();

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
export function parseDate(text, locale, { referenceYear = new Date().getFullYear() } = {}) {
  const source = asciiDigits(text).trim();
  if (!source) return null;
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(source);
  if (iso) return checked(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const { order } = dateOrder(locale);
  const tokens = source.match(/\d+|\p{L}+/gu) ?? [];
  const numbers = tokens.filter((t) => /^\d+$/.test(t));
  const words = tokens.filter((t) => !/^\d+$/.test(t)).map(fold);

  // A month written as a word.
  let month = null;
  if (words.length) {
    const lists = [monthNames(locale), monthNames(locale, { width: 'short' }), monthNames('en'), monthNames('en', { width: 'short' })].map((l) => l.map(fold));
    for (const w of words) {
      if (w.length < 3) continue;
      for (const list of lists) {
        const i = list.findIndex((name) => name === w || (name.startsWith(w) && w.length >= 3));
        if (i >= 0) {
          month = i + 1;
          break;
        }
      }
      if (month) break;
    }
  }

  const year4 = (t) => (t.length <= 2 ? expandYear(Number(t), referenceYear) : Number(t));
  if (month) {
    if (numbers.length === 1) return checked(referenceYear, month, Number(numbers[0]));
    if (numbers.length !== 2) return null;
    const [a, b] = numbers;
    if (a.length >= 3 || Number(a) > 31) return checked(year4(a), month, Number(b));
    if (b.length >= 3 || Number(b) > 31) return checked(year4(b), month, Number(a));
    const dayFirst = order.indexOf('day') < order.indexOf('year');
    return dayFirst ? checked(year4(b), month, Number(a)) : checked(year4(a), month, Number(b));
  }

  let parts = numbers;
  if (parts.length === 1 && parts[0].length === 8) {
    // '09032026': widths follow the locale's order.
    const s = parts[0];
    let at = 0;
    parts = order.map((type) => {
      const w = type === 'year' ? 4 : 2;
      const piece = s.slice(at, at + w);
      at += w;
      return piece;
    });
  }
  if (parts.length === 3) {
    // A four-digit first field is year-first whatever the locale: 2026/03/09 is never ambiguous.
    const fields = parts[0].length === 4 ? ['year', 'month', 'day'] : order;
    const v = Object.fromEntries(fields.map((f, i) => [f, parts[i]]));
    return checked(year4(v.year), Number(v.month), Number(v.day));
  }
  if (parts.length === 2) {
    const fields = order.filter((f) => f !== 'year');
    const v = Object.fromEntries(fields.map((f, i) => [f, parts[i]]));
    return checked(referenceYear, Number(v.month), Number(v.day));
  }
  return null;
}

function checked(year, month, day) {
  if (!(year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month))) return null;
  return toISODate(year, month, day);
}

/* ── Pure helpers: times and zones ───────────────────────────────────────── */

/** { hour, minute, second } from 'HH:mm' or 'HH:mm:ss', or null. */
export function parseISOTime(iso) {
  const m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(iso ?? ''));
  if (!m) return null;
  const [hour, minute, second] = [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)];
  return hour < 24 && minute < 60 && second < 60 ? { hour, minute, second } : null;
}

/** 'HH:mm', or 'HH:mm:ss' when `seconds` is true. */
export function toISOTime(hour, minute, second = 0, { seconds = false } = {}) {
  return `${pad(hour)}:${pad(minute)}${seconds ? `:${pad(second)}` : ''}`;
}

/** Minutes later on a 24-hour clock face, wrapping past midnight. A plain time has no zone, so no DST. */
export function addMinutes(time, minutes) {
  const t = parseISOTime(time);
  const total = (((t.hour * 60 + t.minute + minutes) % 1440) + 1440) % 1440;
  return toISOTime(div(total, 60), total % 60, t.second, { seconds: time.length > 5 });
}

/** The nearest multiple of `step` minutes (which should divide 60: Apple HIG, Pickers). */
export function roundMinutes(time, step = 5, mode = 'nearest') {
  const t = parseISOTime(time);
  const total = t.hour * 60 + t.minute;
  const fn = mode === 'up' ? Math.ceil : mode === 'down' ? Math.floor : Math.round;
  return addMinutes('00:00', fn(total / step) * step);
}

/** 'h11' | 'h12' | 'h23' | 'h24': the locale's own clock (en-US h12, en-GB h23, ko-KR h12). */
export function hourCycle(locale) {
  return dtf(locale, { hour: 'numeric' }).resolvedOptions().hourCycle ?? (dtf(locale, { hour: 'numeric' }).resolvedOptions().hour12 ? 'h12' : 'h23');
}

/** True for the 12-hour cycles. */
export const is12Hour = (cycle) => cycle === 'h12' || cycle === 'h11';

/** The hour as a clock with this cycle shows it: 0 → 12 on h12, 0 → 24 on h24. */
export function displayHour(hour24, cycle) {
  if (cycle === 'h12') return hour24 % 12 || 12;
  if (cycle === 'h11') return hour24 % 12;
  if (cycle === 'h24') return hour24 || 24;
  return hour24;
}

/** Back to 0–23 from a displayed hour and, on 12-hour cycles, the period (0 AM, 1 PM). */
export function toHour24(shown, cycle, period = 0) {
  if (cycle === 'h12') return (shown % 12) + period * 12;
  if (cycle === 'h11') return shown + period * 12;
  if (cycle === 'h24') return shown % 24;
  return shown;
}

/** The words a locale uses for AM and PM: ['AM', 'PM'] in en-US, ['午前', '午後'] in ja-JP. */
export function dayPeriods(locale) {
  return [9, 21].map((h) => dtf(locale, { hour: 'numeric', hourCycle: 'h12' }).formatToParts(new Date(Date.UTC(2000, 0, 1, h))).find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM'));
}

/**
 * The order of a time's fields in a locale, for a clock with this cycle.
 *   timeOrder('en-US') → ['hour', 'minute', 'dayPeriod']
 *   timeOrder('ko-KR') → ['dayPeriod', 'hour', 'minute']
 */
export function timeOrder(locale, { cycle = hourCycle(locale), seconds = false } = {}) {
  const parts = dtf(locale, { hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: cycle }).formatToParts(new Date(Date.UTC(2000, 0, 1, 21, 5, 7)));
  const order = parts.filter((p) => ['hour', 'minute', 'second', 'dayPeriod'].includes(p.type)).map((p) => p.type);
  if (is12Hour(cycle) && !order.includes('dayPeriod')) order.push('dayPeriod');
  return order;
}

/** A time for a locale: formatTime('21:30', 'en-US') → '9:30 PM'. */
export function formatTime(time, locale, { cycle, seconds = time?.length > 5 } = {}) {
  const t = parseISOTime(time);
  return dtf(locale, { hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), ...(cycle ? { hourCycle: cycle } : {}) }).format(new Date(Date.UTC(2000, 0, 1, t.hour, t.minute, t.second)));
}

/**
 * Read a typed time tolerantly: '9', '930', '9:30', '0930', '9p', '9.30pm', '21h30', '12am',
 * the locale's own AM and PM words and local digits. Returns 'HH:mm' (or with seconds), or null.
 *   parseTime('9p') → '21:00'      parseTime('12am') → '00:00'      parseTime('930') → '09:30'
 */
export function parseTime(text, locale = 'en', { seconds = false } = {}) {
  let source = fold(asciiDigits(text)).trim();
  if (!source) return null;
  let period = null;
  const [am, pm] = dayPeriods(locale).map(fold);
  for (const [word, value] of [[pm, 1], [am, 0], ['pm', 1], ['am', 0], ['p', 1], ['a', 0]]) {
    if (word && source.includes(word)) {
      period = value;
      source = source.replace(word, ' ');
      break;
    }
  }
  const numbers = source.match(/\d+/g) ?? [];
  let hour;
  let minute = 0;
  let second = 0;
  if (numbers.length === 1) {
    const s = numbers[0];
    if (s.length <= 2) hour = Number(s);
    else if (s.length <= 4) [hour, minute] = [Number(s.slice(0, -2)), Number(s.slice(-2))];
    else if (s.length <= 6) [hour, minute, second] = [Number(s.slice(0, -4)), Number(s.slice(-4, -2)), Number(s.slice(-2))];
    else return null;
  } else if (numbers.length >= 2 && numbers.length <= 3) {
    [hour, minute, second = 0] = numbers.map(Number);
  } else return null;
  if (period !== null) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + period * 12;
  }
  if (hour === 24 && minute === 0 && second === 0) hour = 0;
  if (!(hour >= 0 && hour < 24 && minute >= 0 && minute < 60 && second >= 0 && second < 60)) return null;
  return toISOTime(hour, minute, second, { seconds });
}

/** Today as 'YYYY-MM-DD' in a time zone (default: the device's). */
export function todayISO(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t) => Number(asciiDigits(parts.find((p) => p.type === t).value));
  return toISODate(get('year'), get('month'), get('day'));
}

/** The time now as 'HH:mm' in a time zone. */
export function nowTime(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (t) => Number(asciiDigits(parts.find((p) => p.type === t).value));
  return toISOTime(get('hour') % 24, get('minute'));
}

/** A zone's offset from UTC in minutes at an instant: zoneOffset('Asia/Kolkata') → 330. */
export function zoneOffset(timeZone, at = new Date()) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  const m = /([+\-−])(\d{1,2})(?::?(\d{2}))?/.exec(name);
  if (!m) return 0;
  return (m[1] === '+' ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** 'UTC+05:30', 'UTC−03:00' (a true minus sign), 'UTC'. */
export function formatOffset(minutes) {
  if (!minutes) return 'UTC';
  const a = Math.abs(minutes);
  return `UTC${minutes > 0 ? '+' : '−'}${pad(div(a, 60))}:${pad(a % 60)}`;
}

/** Every IANA zone the engine knows, or the device's zone and UTC where it cannot list them. */
export function timeZones() {
  if (typeof Intl.supportedValuesOf === 'function') {
    try {
      return Intl.supportedValuesOf('timeZone');
    } catch {
      /* fall through */
    }
  }
  return [...new Set([Intl.DateTimeFormat().resolvedOptions().timeZone, 'UTC'])];
}

/**
 * Range presets computed from `today`, each with the dates it produces, so the list can show
 * them (a preset that hides its dates is a common mistake: selection.md §6). "Last 7 days"
 * ends today and includes it, seven days in all (convention: say so in the interface).
 */
export function rangePresets(today, { firstDay = 1, labels = {} } = {}) {
  const l = { today: 'Today', yesterday: 'Yesterday', last7: 'Last 7 days', last30: 'Last 30 days', thisWeek: 'This week', thisMonth: 'This month', lastMonth: 'Last month', ...labels };
  const lastMonth = addMonths(today, -1);
  return [
    { id: 'today', label: l.today, start: today, end: today },
    { id: 'last7', label: l.last7, start: addDays(today, -6), end: today },
    { id: 'last30', label: l.last30, start: addDays(today, -29), end: today },
    { id: 'thisWeek', label: l.thisWeek, start: startOfWeek(today, firstDay), end: addDays(startOfWeek(today, firstDay), 6) },
    { id: 'thisMonth', label: l.thisMonth, start: startOfMonth(today), end: endOfMonth(today) },
    { id: 'lastMonth', label: l.lastMonth, start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) },
  ];
}

/* ── Pure helpers: segments ──────────────────────────────────────────────── */

/**
 * One digit typed into a numeric segment. Returns the new text, its value, and whether focus
 * should move on: when the segment is full, or when no further digit could keep it in range
 * (typing 4 into a month cannot become 40, so it is April and the cursor moves on).
 *   typeDigit('', '4', { max: 12, digits: 2 })  → { text: '4', value: 4, advance: true }
 *   typeDigit('1', '2', { max: 12, digits: 2 }) → { text: '12', value: 12, advance: true }
 *   typeDigit('1', '3', { max: 12, digits: 2 }) → { text: '3', value: 3, advance: true }
 */
export function typeDigit(buffer, digit, { max, digits = String(max).length } = {}) {
  let text = buffer.length >= digits ? digit : buffer + digit;
  if (Number(text) > max) text = digit;
  const value = Number(text);
  return { text, value, advance: text.length >= digits || value * 10 > max };
}

/** Step a segment by `delta`, wrapping inside [min, max]. An empty segment starts at `start`. */
export function stepValue(value, delta, { min, max, start = min, wrap = true } = {}) {
  if (value == null) return start;
  const span = max - min + 1;
  const next = value + delta;
  if (!wrap) return Math.min(max, Math.max(min, next));
  return ((((next - min) % span) + span) % span) + min;
}

/* ── Shared plumbing ─────────────────────────────────────────────────────── */

let uidCount = 0;
const uid = (prefix) => `${prefix}-${++uidCount}`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const isRTL = (el) => getComputedStyle(el).direction === 'rtl';
const defaultLocale = () => new Intl.DateTimeFormat().resolvedOptions().locale;

/** A small element builder: h('button', { type: 'button', class: 'x', text: 'Go' }, child…). */
function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

function svg(path) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 16 16');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'sn-cal-icon');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', path);
  s.append(p);
  return s;
}
const ICON = {
  back: 'M10 3.5L5.5 8l4.5 4.5',
  forward: 'M6 3.5L10.5 8 6 12.5',
  calendar: 'M2.75 4.25h10.5v9H2.75zM2.75 7h10.5M5.5 2.5v3M10.5 2.5v3',
  clear: 'M5 5l6 6M11 5l-6 6',
};

function listen(target, handlers, options) {
  for (const [type, fn] of Object.entries(handlers)) target.addEventListener(type, fn, options);
  return () => {
    for (const [type, fn] of Object.entries(handlers)) target.removeEventListener(type, fn, options);
  };
}

/** Remember an element's children, classes and attributes; the returned function puts them back. */
function keep(el, attributes) {
  const children = [...el.childNodes];
  const className = el.className;
  const saved = attributes.map((n) => [n, el.getAttribute(n)]);
  return () => {
    el.replaceChildren(...children);
    el.className = className;
    for (const [n, v] of saved) v === null ? el.removeAttribute(n) : el.setAttribute(n, v);
  };
}

/** A polite live region owned by one component: outcomes only, never a running commentary. */
function liveRegion(host) {
  const region = h('div', { class: 'sn-cal-sr', role: 'status', 'aria-live': 'polite' });
  host.append(region);
  return (message) => {
    region.textContent = '';
    requestAnimationFrame(() => {
      region.textContent = message;
    });
  };
}

/** The localised name of a date or time field ('Day', 'Tag', '日'), with an English fallback. */
function fieldName(locale, field, fallback) {
  try {
    const name = new Intl.DisplayNames(locale, { type: 'dateTimeField' }).of(field);
    return name ? name[0].toLocaleUpperCase(locale) + name.slice(1) : fallback;
  } catch {
    return fallback;
  }
}

/** Fields and the literals between them, in the order a locale writes them. */
function fieldLayout(parts, types) {
  const out = [];
  let gap = '';
  for (const p of parts) {
    if (types.includes(p.type)) {
      if (out.length) out.push({ literal: gap.replace(/[‎‏؜]/g, '') || ' ' });
      out.push({ type: p.type });
      gap = '';
    } else gap += p.value;
  }
  return out;
}

const motionBehaviour = () => (prefersReducedMotion() ? 'auto' : 'smooth');

/* ── Popover: the native popover attribute, with a fallback ──────────────── */

const popoverSupported = hasDOM && typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

/**
 * Anchor `panel` to `anchor`, opened by `button`. Native popover="auto" gives light dismiss,
 * Escape and focus return for free; where it is missing, the same is done by hand. The panel
 * sits below the anchor, flips above when there is no room, and stays inside the viewport.
 * calendar.css turns it into a sheet along the bottom edge on narrow screens.
 */
function attachPopover(button, panel, anchor, { label, onOpen = () => {}, onClose = () => {} } = {}) {
  panel.id ||= uid('sn-pop');
  panel.classList.add('sn-cal-popover');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', label);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', panel.id);
  button.setAttribute('aria-expanded', 'false');
  let open = false;
  let width = 320;

  const place = () => {
    const r = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    width = panel.offsetWidth || width;
    const height = panel.offsetHeight;
    let x = isRTL(anchor) ? r.right - width : r.left;
    x = clamp(x, 8, Math.max(8, vw - width - 8));
    let y = r.bottom + 8;
    if (height && y + height > vh - 8 && r.top - 8 - height >= 8) y = r.top - 8 - height;
    panel.style.setProperty('--_x', `${Math.round(x)}px`);
    panel.style.setProperty('--_y', `${Math.round(y)}px`);
  };
  const passive = { passive: true, capture: true };
  const opened = () => {
    open = true;
    button.setAttribute('aria-expanded', 'true');
    place();
    window.addEventListener('resize', place, passive);
    window.addEventListener('scroll', place, passive);
    onOpen();
  };
  const closed = () => {
    open = false;
    button.setAttribute('aria-expanded', 'false');
    // Focus left inside a hidden panel is lost focus: give it back to the button (APG dialog).
    const active = document.activeElement;
    if (!active || active === document.body || panel.contains(active)) button.focus({ preventScroll: true });
    window.removeEventListener('resize', place, passive);
    window.removeEventListener('scroll', place, passive);
    onClose();
  };

  let off;
  if (popoverSupported) {
    panel.popover = 'auto';
    button.popoverTargetElement = panel;
    off = listen(panel, {
      beforetoggle: (e) => e.newState === 'open' && place(), // from the anchor alone: no frame in the wrong place
      toggle: (e) => (e.newState === 'open' ? opened() : closed()),
    });
  } else {
    panel.hidden = true;
    const offButton = listen(button, { click: () => (open ? hide() : show()) });
    const offDoc = listen(document, { pointerdown: (e) => open && !panel.contains(e.target) && !button.contains(e.target) && hide() }, true);
    const offKey = listen(panel, {
      keydown: (e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        hide();
        button.focus();
      },
    });
    off = () => {
      offButton();
      offDoc();
      offKey();
    };
  }

  function show() {
    if (open) return;
    if (popoverSupported) panel.showPopover();
    else {
      panel.hidden = false;
      panel.dataset.open = '';
      opened();
    }
  }
  function hide() {
    if (!open) return;
    if (popoverSupported) panel.hidePopover();
    else {
      panel.hidden = true;
      delete panel.dataset.open;
      closed();
    }
  }
  return {
    show,
    hide,
    get open() {
      return open;
    },
    destroy() {
      hide();
      off();
      if (popoverSupported) button.popoverTargetElement = null;
    },
  };
}

/* ── calendarGrid ────────────────────────────────────────────────────────── */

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
export function calendarGrid(el, {
  locale = defaultLocale(), mode = 'single', value = null, months = 1, min = null, max = null,
  isDisabled = null, isUnavailable = null, allowUnavailableInRange = false, today = todayISO(),
  view = null, firstDay = null, weekNumbers = false, weekdayWidth = 'narrow', outsideDays = months === 1,
  jump = true, years = null, labels = {}, feedback = defaultFeedback, onChange = () => {}, onFocusDate = () => {},
} = {}) {
  const L = {
    previous: 'Previous month', next: 'Next month', unavailable: 'unavailable', rangeStart: 'Start date', chooseEnd: 'Choose an end date.',
    rangeBlocked: 'That range includes a date that cannot be chosen. Choose another end date.', selected: 'Selected',
    month: fieldName(locale, 'month', 'Month'), year: fieldName(locale, 'year', 'Year'), week: fieldName(locale, 'weekOfYear', 'Week'), weekShort: 'Wk',
    ...labels,
  };
  const info = weekInfo(locale);
  const fd = firstDay ?? info.firstDay;
  const constraints = { min, max, isDisabled, isUnavailable };
  const number = new Intl.NumberFormat(locale, { useGrouping: false });
  const fullDate = (iso) => formatDate(iso, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const restore = keep(el, ['data-mode']);

  // State
  let single = mode === 'single' ? value : null;
  let range = mode === 'range' ? normaliseRange(value?.start, value?.end) : { start: null, end: null };
  const multiple = new Set(mode === 'multiple' ? value ?? [] : []);
  let anchor = null; // range mode: the start, while the end is being chosen
  let preview = null;
  const firstSelected = () => single ?? range.start ?? [...multiple].sort()[0] ?? null;
  let focusDate = clampDate(firstSelected() ?? today, min, max);
  // The first visible month, kept so that no visible month lies wholly outside [min, max]
  // (with a max of today, two months show last month and this one, not this one and the next).
  const fitView = (iso) => {
    let m = startOfMonth(iso);
    if (max && compareDates(m, startOfMonth(addMonths(max, -(months - 1)))) > 0) m = startOfMonth(addMonths(max, -(months - 1)));
    if (min && compareDates(m, startOfMonth(min)) < 0) m = startOfMonth(min);
    return m;
  };
  let viewMonth = fitView(view ?? focusDate);
  let cells = [];

  // Skeleton
  el.classList.add('sn-cal');
  el.dataset.mode = mode;
  const prev = h('button', { type: 'button', class: 'sn-cal-nav', 'data-dir': 'previous', 'aria-label': L.previous }, svg(ICON.back));
  const next = h('button', { type: 'button', class: 'sn-cal-nav', 'data-dir': 'next', 'aria-label': L.next }, svg(ICON.forward));
  const box = h('div', { class: 'sn-cal-months' });
  // For touch screen readers that swipe through the grid: a way forward after the last date (React Aria blog).
  const skip = h('button', { type: 'button', class: 'sn-cal-skip', text: L.next });
  el.replaceChildren(prev, next, box, skip);
  const say = liveRegion(el);

  const lastVisible = () => endOfMonth(addMonths(viewMonth, months - 1));
  const visible = (iso) => compareDates(iso, viewMonth) >= 0 && compareDates(iso, lastVisible()) <= 0;
  const titles = () => Array.from({ length: months }, (_, i) => formatDate(addMonths(viewMonth, i), locale, { month: 'long', year: 'numeric' })).join(', ');

  function yearSpan() {
    const t = Number(today.slice(0, 4));
    const v = Number(viewMonth.slice(0, 4));
    const lo = years?.[0] ?? (min ? Number(min.slice(0, 4)) : Math.min(v, t - 100));
    const hi = years?.[1] ?? (max ? Number(max.slice(0, 4)) : Math.max(v, t + 20));
    return [Math.min(lo, v), Math.max(hi, v)];
  }

  function caption(monthStart, index, labelId) {
    const title = formatDate(monthStart, locale, { month: 'long', year: 'numeric' });
    if (index > 0 || !jump) return h('div', { class: 'sn-cal-caption' }, h('div', { class: 'sn-cal-title', id: labelId, text: title }));
    const p = parseISODate(monthStart);
    const monthSelect = h('select', { class: 'sn-cal-select', 'aria-label': L.month, 'data-part': 'month' });
    monthNames(locale).forEach((name, i) => monthSelect.append(h('option', { value: i + 1, text: name, selected: i + 1 === p.month })));
    const yearSelect = h('select', { class: 'sn-cal-select', 'aria-label': L.year, 'data-part': 'year' });
    const [lo, hi] = yearSpan();
    for (let y = lo; y <= hi; y++) yearSelect.append(h('option', { value: y, text: number.format(y), selected: y === p.year }));
    // The grid is named by the hidden title; the selects are named by their own labels.
    const pick = (select) => h('span', { class: 'sn-cal-pick' }, select);
    return h('div', { class: 'sn-cal-caption' }, h('span', { class: 'sn-cal-sr', id: labelId, text: title }), pick(monthSelect), pick(yearSelect));
  }

  function monthTable(monthStart, labelId) {
    const p = parseISODate(monthStart);
    const table = h('table', { role: 'grid', class: 'sn-cal-grid', 'aria-labelledby': labelId });
    const headRow = h('tr');
    if (weekNumbers) headRow.append(h('th', { scope: 'col', class: 'sn-cal-wk', abbr: L.week, text: L.weekShort }));
    const short = weekdayNames(locale, { firstDay: fd, width: weekdayWidth });
    const long = weekdayNames(locale, { firstDay: fd, width: 'long' });
    short.forEach((name, i) => headRow.append(h('th', { scope: 'col', abbr: long[i], 'data-weekend': info.weekend.includes(((fd - 1 + i) % 7) + 1), text: name })));
    const body = h('tbody');
    for (const { week, days } of monthGrid(p.year, p.month, { firstDay: fd })) {
      const row = h('tr');
      if (weekNumbers) row.append(h('th', { scope: 'row', class: 'sn-cal-wk', 'aria-label': `${L.week} ${number.format(week)}`, text: number.format(week) }));
      for (const iso of days) {
        const outside = iso.slice(0, 7) !== monthStart.slice(0, 7);
        if (outside && !outsideDays) {
          row.append(h('td', { 'data-empty': true }));
          continue;
        }
        const cell = h('td', { 'data-date': iso, 'data-outside': outside, 'data-weekend': info.weekend.includes(dayOfWeek(iso)), tabindex: '-1' },
          h('span', { class: 'sn-cal-day', text: number.format(Number(iso.slice(8))) }));
        cell._label = fullDate(iso);
        cells.push(cell);
        row.append(cell);
      }
      body.append(row);
    }
    table.append(h('thead', {}, headRow), body);
    return table;
  }

  function render(turn = null) {
    cells = [];
    if (turn) box.dataset.turn = turn;
    else delete box.dataset.turn;
    const blocks = [];
    for (let i = 0; i < months; i++) {
      const m = addMonths(viewMonth, i);
      const labelId = uid('sn-cal-title');
      blocks.push(h('div', { class: 'sn-cal-month' }, caption(m, i, labelId), monthTable(m, labelId)));
    }
    box.replaceChildren(...blocks);
    prev.setAttribute('aria-disabled', String(!!min && compareDates(addDays(viewMonth, -1), min) < 0));
    next.setAttribute('aria-disabled', String(!!max && compareDates(addDays(lastVisible(), 1), max) > 0));
    paint();
  }

  /** States only: cheap enough for every hover. */
  function paint() {
    const band = anchor ? (preview && compareDates(preview, anchor) >= 0 ? { start: anchor, end: preview } : { start: anchor, end: anchor }) : range;
    for (const cell of cells) {
      const iso = cell.dataset.date;
      const status = dateStatus(iso, constraints);
      const outside = cell.hasAttribute('data-outside');
      let selected = false;
      let place = null;
      if (mode === 'single') selected = iso === single;
      else if (mode === 'multiple') selected = multiple.has(iso);
      else if (band.start && band.end && inRange(iso, band)) {
        selected = !anchor;
        place = band.start === band.end ? 'single' : iso === band.start ? 'start' : iso === band.end ? 'end' : 'middle';
      } else if (anchor && iso === anchor) place = 'single';
      cell.toggleAttribute('aria-selected', false);
      if (selected) cell.setAttribute('aria-selected', 'true');
      cell.toggleAttribute('data-preview', !!anchor && !!place);
      if (place) cell.dataset.range = place;
      else delete cell.dataset.range;
      if (status) cell.setAttribute('aria-disabled', 'true');
      else cell.removeAttribute('aria-disabled');
      cell.toggleAttribute('data-unavailable', status === 'unavailable');
      if (iso === today) cell.setAttribute('aria-current', 'date');
      cell.tabIndex = iso === focusDate && !outside ? 0 : -1;
      cell.setAttribute('aria-label', status === 'unavailable' ? `${cell._label}, ${L.unavailable}` : cell._label);
    }
  }

  const cellFor = (iso) => cells.find((c) => c.dataset.date === iso && !c.hasAttribute('data-outside'));

  function setView(monthStart, { announce: speak = false } = {}) {
    const target = fitView(monthStart);
    if (target === viewMonth) return;
    const turn = compareDates(target, viewMonth) > 0 ? 'next' : 'previous';
    viewMonth = target;
    render(turn);
    if (speak) say(titles());
  }

  function moveFocus(iso, { focus = true } = {}) {
    const target = clampDate(iso, min, max);
    if (!visible(target)) setView(compareDates(target, viewMonth) < 0 ? target : addMonths(target, -(months - 1)), { announce: true });
    focusDate = target;
    if (anchor) preview = target;
    paint();
    if (focus) cellFor(target)?.focus();
    onFocusDate(target);
  }

  function choose(iso) {
    const status = dateStatus(iso, constraints);
    const name = cellFor(iso)?._label ?? fullDate(iso);
    if (status) {
      say(status === 'unavailable' ? `${name}, ${L.unavailable}` : name);
      return;
    }
    if (mode === 'single') {
      single = iso;
      say(`${L.selected}: ${name}`);
      paint();
      feedback.play('selection');
      onChange(single);
      return;
    }
    if (mode === 'multiple') {
      if (multiple.has(iso)) multiple.delete(iso);
      else multiple.add(iso);
      paint();
      feedback.play('selection');
      onChange([...multiple].sort());
      return;
    }
    // Range. A press before the start becomes the new start (selection.md §6, convention).
    if (!anchor || compareDates(iso, anchor) < 0) {
      anchor = iso;
      preview = iso;
      range = { start: iso, end: null };
      say(`${L.rangeStart}: ${name}. ${L.chooseEnd}`);
      paint();
      feedback.play('selection');
      onChange({ ...range });
      return;
    }
    const picked = normaliseRange(anchor, iso);
    if (!allowUnavailableInRange && rangeContains(picked, (d) => dateStatus(d, constraints))) {
      say(L.rangeBlocked);
      feedback.play('warning');
      return;
    }
    range = picked;
    anchor = preview = null;
    paint();
    feedback.play('selection');
    say(`${L.selected}: ${formatDateRange(range, locale, { dateStyle: 'long' })}`);
    onChange({ ...range });
  }

  const keys = (e) => {
    const cell = e.target.closest?.('td[data-date]');
    if (!cell) return;
    const along = isRTL(el) ? -1 : 1;
    const moves = {
      ArrowRight: () => addDays(focusDate, along),
      ArrowLeft: () => addDays(focusDate, -along),
      ArrowDown: () => addDays(focusDate, 7),
      ArrowUp: () => addDays(focusDate, -7),
      Home: () => startOfWeek(focusDate, fd),
      End: () => addDays(startOfWeek(focusDate, fd), 6),
      PageUp: () => (e.shiftKey ? addYears(focusDate, -1) : addMonths(focusDate, -1)),
      PageDown: () => (e.shiftKey ? addYears(focusDate, 1) : addMonths(focusDate, 1)),
    };
    if (moves[e.key]) {
      e.preventDefault();
      moveFocus(moves[e.key]());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(focusDate);
    } else if (e.key === 'Escape' && anchor) {
      // Abandon a half-chosen range without closing whatever holds the grid.
      e.stopPropagation();
      anchor = preview = null;
      range = { start: null, end: null };
      paint();
    }
  };
  const click = (e) => {
    const cell = e.target.closest?.('td[data-date]');
    if (!cell) return;
    moveFocus(cell.dataset.date, { focus: true });
    choose(cell.dataset.date);
  };
  const over = (e) => {
    if (!anchor) return;
    const cell = e.target.closest?.('td[data-date]');
    if (!cell || cell.dataset.date === preview) return;
    preview = cell.dataset.date;
    paint();
  };
  const leave = () => {
    if (!anchor) return;
    preview = focusDate;
    paint();
  };
  const jumpTo = (e) => {
    const part = e.target.dataset?.part;
    if (!part) return;
    const p = parseISODate(viewMonth);
    const m = part === 'month' ? Number(e.target.value) : p.month;
    const y = part === 'year' ? Number(e.target.value) : p.year;
    const target = toISODate(y, m, 1);
    focusDate = clampDate(toISODate(y, m, Math.min(Number(focusDate.slice(8)), daysInMonth(y, m))), min, max);
    setView(target);
    box.querySelector(`select[data-part="${part}"]`)?.focus(); // the select was rebuilt; keep the person in it
  };
  const turnPage = (delta) => {
    if ((delta < 0 ? prev : next).getAttribute('aria-disabled') === 'true') return;
    focusDate = clampDate(addMonths(focusDate, delta), min, max);
    setView(addMonths(viewMonth, delta), { announce: true });
    paint();
  };

  const offs = [
    listen(box, { keydown: keys, click, pointerover: over, pointerleave: leave, change: jumpTo }),
    listen(prev, { click: () => turnPage(-1) }),
    listen(next, { click: () => turnPage(1) }),
    listen(skip, { click: () => turnPage(1) }),
  ];
  render();

  return {
    get value() {
      if (mode === 'single') return single;
      if (mode === 'multiple') return [...multiple].sort();
      return { ...range };
    },
    set value(v) {
      anchor = preview = null;
      if (mode === 'single') single = v ?? null;
      else if (mode === 'multiple') {
        multiple.clear();
        for (const d of v ?? []) multiple.add(d);
      } else range = normaliseRange(v?.start, v?.end);
      const first = firstSelected();
      if (first) focusDate = clampDate(first, min, max);
      paint();
    },
    get view() {
      return viewMonth;
    },
    /** Show the month holding `iso` (the first of several months). */
    setView(iso) {
      focusDate = clampDate(iso, min, max);
      setView(iso);
      paint();
    },
    get focusedDate() {
      return focusDate;
    },
    focus() {
      if (!visible(focusDate)) setView(focusDate);
      cellFor(focusDate)?.focus();
    },
    destroy() {
      offs.forEach((off) => off());
      restore();
    },
  };
}

/* ── Segments: the engine under dateField and timeField ──────────────────── */

/**
 * Focusable spinbutton segments, one per field, in a role="group". Each segment is
 * contenteditable with inputmode="numeric" so a phone shows its number pad; every edit is
 * intercepted in beforeinput, so the segment only ever shows what the field allows.
 * Typing fills a segment and moves on (inside one control, as React Aria and the native date
 * input do; never between separate inputs: GOV.UK). Arrows step, Page Up and Down take big
 * steps, Home and End go to the ends, Backspace deletes a digit and then steps back.
 * Separators (/ . - : space) move on. A paste is handed to the owner to parse whole.
 */
function segments(group, layout, specs, { locale, emptyText = 'Empty', onInput, onPaste }) {
  const values = {};
  const buffers = {};
  const nodes = [];
  const order = [];
  for (const item of layout) {
    if (item.literal != null) {
      group.append(h('span', { class: 'sn-seg-literal', 'aria-hidden': 'true', text: item.literal }));
      continue;
    }
    const spec = specs[item.type];
    values[item.type] = null;
    buffers[item.type] = '';
    const node = h('span', {
      class: 'sn-seg', role: 'spinbutton', tabindex: '0', contenteditable: 'true', inputmode: spec.numeric === false ? 'text' : 'numeric',
      spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', enterkeyhint: 'next', 'aria-label': spec.label, 'data-type': item.type,
      'aria-valuemin': spec.min, 'aria-valuemax': typeof spec.max === 'function' ? spec.max(values) : spec.max,
    });
    node.style.setProperty('--_width', `${spec.width ?? spec.digits}ch`);
    nodes.push(node);
    order.push(item.type);
    group.append(node);
  }

  const maxOf = (type) => (typeof specs[type].max === 'function' ? specs[type].max(values) : specs[type].max);
  const show = (type) => {
    const node = nodes[order.indexOf(type)];
    const v = values[type];
    const spec = specs[type];
    const typing = buffers[type];
    node.textContent = v == null ? spec.placeholder : typing && spec.typed ? spec.typed(typing) : spec.format(v);
    node.toggleAttribute('data-placeholder', v == null);
    node.setAttribute('aria-valuemax', maxOf(type));
    if (v == null) {
      node.removeAttribute('aria-valuenow');
      node.setAttribute('aria-valuetext', emptyText);
    } else {
      node.setAttribute('aria-valuenow', v);
      node.setAttribute('aria-valuetext', spec.text ? spec.text(v) : spec.format(v));
    }
  };
  const showAll = () => order.forEach(show);
  const changed = () => {
    showAll();
    onInput({ ...values });
  };
  const focusAt = (i) => nodes[clamp(i, 0, nodes.length - 1)]?.focus();
  const finish = (type) => {
    if (!buffers[type]) return;
    const spec = specs[type];
    if (spec.complete) values[type] = spec.complete(buffers[type], values[type]);
    if (values[type] != null && values[type] < spec.min) values[type] = spec.min;
    buffers[type] = '';
  };

  const typeChar = (i, ch) => {
    const type = order[i];
    const spec = specs[type];
    if (spec.letters) {
      const v = spec.letters(ch);
      if (v != null) {
        values[type] = v;
        changed();
        focusAt(i + 1);
        return Math.min(i + 1, nodes.length - 1);
      }
      return i;
    }
    if (/\d/.test(ch)) {
      const r = typeDigit(buffers[type], ch, { max: maxOf(type), digits: spec.digits });
      buffers[type] = r.text;
      values[type] = r.value;
      changed();
      if (r.advance && i < nodes.length - 1) {
        finish(type);
        changed();
        focusAt(i + 1);
        return i + 1;
      }
    } else if (/[\s/.\-:,]/.test(ch) && values[type] != null) {
      finish(type);
      changed();
      focusAt(i + 1);
      return Math.min(i + 1, nodes.length - 1);
    }
    return i;
  };
  const step = (i, delta, size = 'one') => {
    const type = order[i];
    const spec = specs[type];
    finish(type);
    const lo = spec.min;
    const hi = maxOf(type);
    let v = values[type];
    if (size === 'home') v = lo;
    else if (size === 'end') v = hi;
    else if (v == null) v = typeof spec.start === 'function' ? spec.start() : spec.start ?? lo;
    else {
      const unit = spec.step ?? 1;
      const by = size === 'page' ? spec.page ?? unit * 10 : unit;
      // A single step lands on multiples of the step, as a stepped minute field should.
      const n = size === 'one' && by > 1 && v % by !== 0 ? (delta > 0 ? Math.ceil(v / by) : Math.floor(v / by)) * by : v + delta * by;
      v = stepValue(n, 0, { min: lo, max: hi });
    }
    values[type] = clamp(v, lo, hi);
    changed();
  };

  const offs = nodes.map((node, i) =>
    listen(node, {
      beforeinput: (e) => {
        e.preventDefault();
        const type = order[i];
        if (e.inputType.startsWith('delete')) {
          if (buffers[type].length > 1) {
            buffers[type] = buffers[type].slice(0, -1);
            values[type] = Number(buffers[type]);
          } else if (values[type] != null) {
            buffers[type] = '';
            values[type] = null;
          } else {
            focusAt(i - 1);
            return;
          }
          changed();
          return;
        }
        let at = i; // several characters at once (an IME, autofill) flow on into the next segments
        for (const ch of asciiDigits(e.data ?? '')) at = typeChar(at, ch);
      },
      // Some virtual keyboards edit through composition, which beforeinput cannot cancel: take the last character and redraw (untested on Android).
      input: () => {
        const ch = asciiDigits(node.textContent).slice(-1);
        show(order[i]);
        if (ch) typeChar(i, ch);
      },
      keydown: (e) => {
        const along = isRTL(group) ? -1 : 1;
        const act = {
          ArrowUp: () => step(i, 1),
          ArrowDown: () => step(i, -1),
          PageUp: () => step(i, 1, 'page'),
          PageDown: () => step(i, -1, 'page'),
          Home: () => step(i, -1, 'home'),
          End: () => step(i, 1, 'end'),
          ArrowRight: () => focusAt(i + along),
          ArrowLeft: () => focusAt(i - along),
        }[e.key];
        if (act) {
          e.preventDefault();
          act();
        } else if (e.key === 'Enter') e.preventDefault();
      },
      blur: () => {
        if (buffers[order[i]]) {
          finish(order[i]);
          changed();
        }
      },
    }),
  );
  const offPaste = listen(group, {
    paste: (e) => {
      const text = e.clipboardData?.getData('text') ?? '';
      if (!text) return;
      e.preventDefault();
      onPaste(text);
    },
  });

  return {
    nodes,
    values,
    set(next) {
      for (const type of order) {
        values[type] = next?.[type] ?? null;
        buffers[type] = '';
      }
      showAll();
    },
    focus(which = 'first') {
      const i = which === 'empty' ? Math.max(0, order.findIndex((t) => values[t] == null)) : 0;
      focusAt(i);
    },
    destroy() {
      offs.forEach((off) => off());
      offPaste();
    },
    refresh: showAll,
  };
}

/** The clear and calendar buttons share one look. */
const fieldButton = (kind, label) => h('button', { type: 'button', class: 'sn-dtfield-button', 'data-kind': kind, 'aria-label': label }, svg(ICON[kind]));

/* ── dateField ───────────────────────────────────────────────────────────── */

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
export function dateField(el, {
  locale = defaultLocale(), value = null, min = null, max = null, isDisabled = null, isUnavailable = null, today = todayISO(),
  name = null, label = null, labelledBy = null, describedBy = null, placeholders = {}, picker = true, clearable = true,
  calendar = {}, labels = {}, feedback = defaultFeedback, onChange = () => {},
} = {}) {
  const L = { choose: 'Choose date', clear: 'Clear date', empty: 'Empty', dialog: 'Choose date', ...labels };
  const restore = keep(el, ['role', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid', 'data-invalid']);
  const ph = { day: 'dd', month: 'mm', year: 'yyyy', ...placeholders };
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const four = new Intl.NumberFormat(locale, { minimumIntegerDigits: 4, useGrouping: false });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const names = monthNames(locale);
  const t = parseISODate(today);
  const specs = {
    day: { label: fieldName(locale, 'day', 'Day'), min: 1, digits: 2, placeholder: ph.day, start: () => t.day, page: 7, format: (v) => two.format(v),
      max: (v) => (v.month ? daysInMonth(v.year ?? 2000, v.month) : 31) },
    month: { label: fieldName(locale, 'month', 'Month'), min: 1, max: 12, digits: 2, placeholder: ph.month, start: () => t.month, page: 3, format: (v) => two.format(v), text: (v) => names[v - 1] },
    year: { label: fieldName(locale, 'year', 'Year'), min: 1, max: 9999, digits: 4, width: 4.5, placeholder: ph.year, start: () => t.year, page: 10,
      format: (v) => four.format(v), typed: (s) => plain.format(Number(s)), text: (v) => plain.format(v),
      complete: (s, v) => (s.length <= 2 ? expandYear(Number(s), t.year) : v) },
  };

  el.classList.add('sn-dtfield', 'sn-datefield');
  const group = h('div', { class: 'sn-dtfield-segments', role: 'group', 'aria-label': labelledBy ? null : label ?? fieldName(locale, 'day', 'Date'), 'aria-labelledby': labelledBy, 'aria-describedby': describedBy });
  el.replaceChildren(group);
  const layout = fieldLayout(new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC', calendar: 'gregory' }).formatToParts(Date.UTC(2026, 2, 9)), ['day', 'month', 'year']);
  const say = liveRegion(el);

  let current = null;
  let lastState = null;
  let ready = false; // the starting value is not a change
  const hidden = name ? h('input', { type: 'hidden', name }) : null;
  if (hidden) el.append(hidden);

  const evaluate = (v) => {
    const complete = v.day != null && v.month != null && v.year != null;
    const iso = complete ? checked(v.year, v.month, v.day) : null;
    const reason = !complete ? (v.day == null && v.month == null && v.year == null ? null : 'incomplete') : !iso ? 'invalid' : dateStatus(iso, { min, max, isDisabled, isUnavailable });
    const valid = !reason;
    const show = complete && !valid;
    group.toggleAttribute('aria-invalid', false);
    if (show) group.setAttribute('aria-invalid', 'true');
    el.toggleAttribute('data-invalid', show);
    el.toggleAttribute('data-filled', v.day != null || v.month != null || v.year != null);
    const next = valid ? iso : null;
    const key = `${next}|${reason}`;
    current = next;
    if (hidden) hidden.value = next ?? '';
    if (button) button.setAttribute('aria-label', next ? `${L.choose}, ${formatDate(next, locale, { dateStyle: 'full' })}` : L.choose);
    if (key !== lastState) {
      lastState = key;
      if (ready) onChange(next, { complete, valid, reason });
    }
  };
  const seg = segments(group, layout, specs, {
    locale, emptyText: L.empty, onInput: evaluate,
    onPaste: (text) => {
      const iso = parseDate(text, locale, { referenceYear: t.year });
      if (!iso) return;
      setValue(iso);
      say(formatDate(iso, locale, { dateStyle: 'full' }));
    },
  });
  function setValue(iso) {
    const p = parseISODate(iso);
    seg.set(p ? { day: p.day, month: p.month, year: p.year } : null);
    evaluate(seg.values);
  }

  let clearButton = null;
  if (clearable) {
    clearButton = fieldButton('clear', L.clear);
    clearButton.addEventListener('click', () => {
      setValue(null);
      seg.focus();
      say(L.empty);
    });
    el.append(clearButton);
  }

  let button = null;
  let pop = null;
  let cal = null;
  if (picker) {
    button = fieldButton('calendar', L.choose);
    const panel = h('div', { class: 'sn-cal-panel' });
    el.append(button, panel);
    pop = attachPopover(button, panel, el, {
      label: L.dialog,
      onOpen: () => {
        cal ??= calendarGrid(panel, {
          locale, min, max, isDisabled, isUnavailable, today, feedback, ...calendar, mode: 'single', value: current,
          onChange: (iso) => {
            setValue(iso);
            pop.hide();
            button.focus();
          },
        });
        cal.value = current;
        cal.setView(current ?? clampDate(today, min, max));
        cal.focus();
      },
    });
  }
  setValue(value);
  ready = true;

  return {
    get value() {
      return current;
    },
    set value(iso) {
      setValue(iso);
    },
    /** Mark the field invalid for a reason the form knows (an end before a start). */
    set invalid(on) {
      group.toggleAttribute('aria-invalid', false);
      if (on) group.setAttribute('aria-invalid', 'true');
      el.toggleAttribute('data-invalid', !!on);
    },
    clear() {
      setValue(null);
    },
    focus() {
      seg.focus('empty');
    },
    open() {
      pop?.show();
    },
    close() {
      pop?.hide();
    },
    destroy() {
      pop?.destroy();
      cal?.destroy();
      seg.destroy();
      restore();
      el.classList.remove('sn-dtfield', 'sn-datefield');
    },
  };
}

/* ── dateRangePicker ─────────────────────────────────────────────────────── */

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
export function dateRangePicker(el, {
  locale = defaultLocale(), value = null, min = null, max = null, isDisabled = null, isUnavailable = null, today = todayISO(),
  labelledBy = null, label = null, names = {}, presets = null, months = 2, labels = {}, feedback = defaultFeedback, onChange = () => {},
} = {}) {
  const L = { start: 'Start date', end: 'End date', chooseEnd: 'Choose an end date.', choose: 'Choose dates', dialog: 'Choose dates', presets: 'Quick ranges', custom: 'Custom range', order: 'The end date is before the start date.', ...labels };
  const restore = keep(el, ['role', 'aria-label', 'aria-labelledby']);
  const info = weekInfo(locale);
  // Presets are cut to [min, max] ("This week" becomes week to date when max is today); one wholly outside them is dropped.
  const list = (presets === false ? [] : presets ?? rangePresets(today, { firstDay: info.firstDay, labels }))
    .filter((p) => !(min && compareDates(p.end, min) < 0) && !(max && compareDates(p.start, max) > 0))
    .map((p) => ({ ...p, start: clampDate(p.start, min, max), end: clampDate(p.end, min, max) }));
  el.classList.add('sn-daterange');
  el.setAttribute('role', 'group');
  if (labelledBy) el.setAttribute('aria-labelledby', labelledBy);
  else el.setAttribute('aria-label', label ?? L.choose);

  const startEl = h('div');
  const endEl = h('div');
  const button = fieldButton('calendar', L.choose);
  const presetBox = h('div', { class: 'sn-presets', role: 'group', 'aria-label': L.presets });
  const calBox = h('div', { class: 'sn-daterange-calendar' });
  const summary = h('p', { class: 'sn-daterange-summary', 'aria-live': 'polite' });
  const panel = h('div', { class: 'sn-cal-panel sn-daterange-panel' }, ...(list.length ? [presetBox] : []), h('div', { class: 'sn-daterange-main' }, calBox, summary));
  const startLabel = uid('sn-range-start');
  const endLabel = uid('sn-range-end');
  const labelled = (id, text, field) => h('div', { class: 'sn-daterange-field' }, h('span', { class: 'sn-daterange-label', id, text }), field);
  el.replaceChildren(h('div', { class: 'sn-daterange-fields' }, labelled(startLabel, L.start, startEl), h('span', { class: 'sn-daterange-dash', 'aria-hidden': 'true', text: '–' }), labelled(endLabel, L.end, endEl), button), panel);

  let range = normaliseRange(value?.start, value?.end);
  let quiet = false;
  const narrow = typeof matchMedia === 'function' ? matchMedia('(max-width: 639px)') : null;
  const common = { locale, min, max, isDisabled, isUnavailable, today, feedback, picker: false, clearable: false };
  const start = dateField(startEl, { ...common, labelledBy: startLabel, name: names.start, value: range.start, onChange: () => fromFields() });
  const end = dateField(endEl, { ...common, labelledBy: endLabel, name: names.end, value: range.end, onChange: () => fromFields() });

  const presetButtons = list.map((p) => {
    const b = h('button', { type: 'button', class: 'sn-preset', 'aria-pressed': 'false', 'data-id': p.id },
      h('span', { class: 'sn-preset-label', text: p.label }), h('span', { class: 'sn-preset-dates', text: formatDateRange(p, locale, { day: 'numeric', month: 'short' }) }));
    b.addEventListener('click', () => {
      set(p);
      cal?.setView(p.start);
      pop.hide();
      button.focus();
    });
    presetBox.append(b);
    return b;
  });

  function reflect() {
    for (const b of presetButtons) {
      const p = list.find((x) => x.id === b.dataset.id);
      b.setAttribute('aria-pressed', String(p.start === range.start && p.end === range.end));
    }
    summary.textContent = range.start && range.end ? formatDateRange(range, locale, { dateStyle: 'medium' }) : range.start ? L.chooseEnd : '';
    button.setAttribute('aria-label', range.start && range.end ? `${L.choose}, ${formatDateRange(range, locale, { dateStyle: 'long' })}` : L.choose);
  }
  function set(next, { fromCalendar = false } = {}) {
    range = { start: next.start ?? null, end: next.end ?? null };
    quiet = true;
    start.value = range.start;
    end.value = range.end;
    quiet = false;
    start.invalid = false;
    end.invalid = false;
    if (cal && !fromCalendar) cal.value = range;
    reflect();
    onChange({ ...range }, { valid: !!(range.start && range.end) });
  }
  function fromFields() {
    if (quiet) return;
    const s = start.value;
    const e = end.value;
    const backwards = s && e && compareDates(s, e) > 0;
    end.invalid = backwards;
    range = { start: s, end: backwards ? null : e };
    if (cal) cal.value = range;
    reflect();
    onChange({ ...range }, { valid: !!(s && e && !backwards), reason: backwards ? 'order' : null, message: backwards ? L.order : null });
  }

  let cal = null;
  let calMonths = 0;
  const pop = attachPopover(button, panel, el, {
    label: L.dialog,
    onOpen: () => {
      const want = narrow?.matches ? 1 : months;
      if (!cal || want !== calMonths) {
        cal?.destroy();
        calMonths = want;
        cal = calendarGrid(calBox, {
          locale, min, max, isDisabled, isUnavailable, today, feedback, mode: 'range', months: want, value: range, labels,
          onChange: (r) => {
            set(r, { fromCalendar: true });
            if (r.start && r.end) {
              pop.hide();
              button.focus();
            }
          },
        });
      }
      cal.value = range;
      cal.setView(range.start ?? clampDate(today, min, max));
      cal.focus();
    },
  });
  reflect();

  return {
    get value() {
      return { ...range };
    },
    set value(r) {
      set(normaliseRange(r?.start, r?.end));
    },
    open: () => pop.show(),
    close: () => pop.hide(),
    destroy() {
      pop.destroy();
      cal?.destroy();
      start.destroy();
      end.destroy();
      restore();
      el.classList.remove('sn-daterange');
    },
  };
}

/* ── timeField ───────────────────────────────────────────────────────────── */

function clockSetup(locale, cycleOption, seconds) {
  const cycle = cycleOption === 12 ? 'h12' : cycleOption === 24 ? 'h23' : cycleOption ?? hourCycle(locale);
  return { cycle, twelve: is12Hour(cycle), order: timeOrder(locale, { cycle, seconds }), periods: dayPeriods(locale) };
}

/**
 * Hours, minutes, optional seconds and, on a 12-hour clock, an AM/PM segment, in the locale's
 * order ('오후 9:30' in Korean puts the period first). The clock follows the locale unless
 * `hourCycle` is 12 or 24. `minuteStep` sets the arrow step (it should divide 60: Apple HIG).
 * Typing 'a' or 'p', or the first letter of the locale's own words, sets the period. Paste
 * reads '9:30pm', '2130', '9p' and the like through parseTime().
 *
 *   timeField(el, { locale, labelledBy, minuteStep: 15, onChange: (time) => … })   // 'HH:mm' or null
 */
export function timeField(el, {
  locale = defaultLocale(), value = null, hourCycle: cycleOption = null, seconds = false, minuteStep = 1, name = null,
  label = null, labelledBy = null, describedBy = null, placeholders = {}, clearable = true, labels = {}, onChange = () => {},
} = {}) {
  const L = { clear: 'Clear time', empty: 'Empty', ...labels };
  const restore = keep(el, []);
  const { cycle, twelve, order, periods } = clockSetup(locale, cycleOption, seconds);
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const ph = { hour: '––', minute: '––', second: '––', dayPeriod: '––', ...placeholders };
  const hourMin = cycle === 'h12' ? 1 : cycle === 'h24' ? 1 : 0;
  const hourMax = cycle === 'h12' ? 12 : cycle === 'h11' ? 11 : cycle === 'h24' ? 24 : 23;
  const folded = periods.map(fold);
  const now = parseISOTime(nowTime()) ?? { hour: 9, minute: 0 };
  const specs = {
    hour: { label: fieldName(locale, 'hour', 'Hour'), min: hourMin, max: hourMax, digits: 2, placeholder: ph.hour, page: 3, start: () => displayHour(now.hour, cycle),
      format: (v) => (twelve ? plain.format(v) : two.format(v)) },
    minute: { label: fieldName(locale, 'minute', 'Minute'), min: 0, max: 59, digits: 2, step: minuteStep, page: 15, placeholder: ph.minute, start: 0, format: (v) => two.format(v) },
    second: { label: fieldName(locale, 'second', 'Second'), min: 0, max: 59, digits: 2, page: 15, placeholder: ph.second, start: 0, format: (v) => two.format(v) },
    dayPeriod: { label: fieldName(locale, 'dayPeriod', 'AM/PM'), min: 0, max: 1, digits: 1, numeric: false, placeholder: ph.dayPeriod, start: () => (now.hour >= 12 ? 1 : 0),
      width: Math.max(2, ...periods.map((p) => p.length)) + 0.5, format: (v) => periods[v],
      letters: (ch) => {
        const c = fold(ch);
        if (folded[0].startsWith(c) && !folded[1].startsWith(c)) return 0;
        if (folded[1].startsWith(c) && !folded[0].startsWith(c)) return 1;
        return c === 'a' ? 0 : c === 'p' ? 1 : null;
      } },
  };

  el.classList.add('sn-dtfield', 'sn-timefield');
  const group = h('div', { class: 'sn-dtfield-segments', role: 'group', 'aria-label': labelledBy ? null : label ?? fieldName(locale, 'hour', 'Time'), 'aria-labelledby': labelledBy, 'aria-describedby': describedBy });
  el.replaceChildren(group);
  const parts = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: cycle, timeZone: 'UTC' }).formatToParts(Date.UTC(2000, 0, 1, 21, 5, 7));
  let layout = fieldLayout(parts, order);
  if (twelve && !layout.some((x) => x.type === 'dayPeriod')) layout = [...layout, { literal: ' ' }, { type: 'dayPeriod' }];
  const hidden = name ? h('input', { type: 'hidden', name }) : null;
  if (hidden) el.append(hidden);
  let current = null;
  let last;
  let ready = false; // the starting value is not a change

  const evaluate = (v) => {
    const needed = ['hour', 'minute', ...(seconds ? ['second'] : []), ...(twelve ? ['dayPeriod'] : [])];
    const complete = needed.every((k) => v[k] != null);
    const iso = complete ? toISOTime(toHour24(v.hour, cycle, v.dayPeriod ?? 0), v.minute, v.second ?? 0, { seconds }) : null;
    el.toggleAttribute('data-filled', needed.some((k) => v[k] != null));
    current = iso;
    if (hidden) hidden.value = iso ?? '';
    if (iso !== last) {
      last = iso;
      if (ready) onChange(iso, { complete });
    }
  };
  const seg = segments(group, layout, specs, {
    locale, emptyText: L.empty, onInput: evaluate,
    onPaste: (text) => {
      const iso = parseTime(text, locale, { seconds });
      if (iso) setValue(iso);
    },
  });
  function setValue(iso) {
    const t = parseISOTime(iso);
    seg.set(t ? { hour: displayHour(t.hour, cycle), minute: t.minute, second: t.second, dayPeriod: t.hour >= 12 ? 1 : 0 } : null);
    evaluate(seg.values);
  }
  if (clearable) {
    const clear = fieldButton('clear', L.clear);
    clear.addEventListener('click', () => {
      setValue(null);
      seg.focus();
    });
    el.append(clear);
  }
  setValue(value);
  ready = true;

  return {
    get value() {
      return current;
    },
    set value(iso) {
      setValue(iso);
    },
    clear: () => setValue(null),
    focus: () => seg.focus('empty'),
    destroy() {
      seg.destroy();
      restore();
      el.classList.remove('sn-dtfield', 'sn-timefield');
    },
  };
}

/* ── timeWheel ───────────────────────────────────────────────────────────── */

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
export function timeWheel(el, {
  locale = defaultLocale(), value = '09:00', hourCycle: cycleOption = null, minuteStep = 1, label = null,
  labels = {}, feedback = defaultFeedback, onChange = () => {},
} = {}) {
  const restore = keep(el, ['role', 'aria-label']);
  const { cycle, twelve, order, periods } = clockSetup(locale, cycleOption, false);
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const names = { hour: fieldName(locale, 'hour', 'Hour'), minute: fieldName(locale, 'minute', 'Minute'), dayPeriod: fieldName(locale, 'dayPeriod', 'AM/PM'), ...labels };
  el.classList.add('sn-wheel');
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', label ?? fieldName(locale, 'hour', 'Time'));

  const hourItems = twelve
    ? Array.from({ length: 12 }, (_, i) => ({ value: i, shown: displayHour(i, cycle), text: plain.format(displayHour(i, cycle)) }))
    : Array.from({ length: 24 }, (_, i) => ({ value: i, shown: i, text: two.format(i) }));
  const minuteItems = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({ value: i * minuteStep, shown: i * minuteStep, text: two.format(i * minuteStep) }));
  const periodItems = periods.map((p, i) => ({ value: i, shown: i, text: p }));
  const itemsFor = { hour: hourItems, minute: minuteItems, dayPeriod: periodItems };

  const reduced = prefersReducedMotion();
  const columns = [];
  const offs = [];
  let lastTime = null;

  const time = () => {
    const get = (type) => columns.find((c) => c.type === type);
    const hour = get('hour').items[get('hour').index].value + (twelve ? get('dayPeriod').index * 12 : 0);
    return toISOTime(hour, get('minute').items[get('minute').index].value);
  };
  let ready = false; // the first placement is not a change
  const emit = () => {
    const t = time();
    if (t === lastTime) return;
    lastTime = t;
    if (ready) onChange(t);
  };

  for (const type of order.filter((t) => t !== 'second')) {
    const items = itemsFor[type];
    const col = h('div', {
      class: 'sn-wheel-col', role: 'spinbutton', tabindex: '0', 'aria-label': names[type], 'data-type': type,
      'aria-valuemin': items[0].shown, 'aria-valuemax': items[items.length - 1].shown,
    });
    const nodes = items.map((it) => h('div', { class: 'sn-wheel-item', 'aria-hidden': 'true', text: it.text }));
    col.append(...nodes);
    el.append(col);
    const c = { type, col, items, nodes, index: 0, shown: -1, frame: 0, timer: 0, typed: '', typedAt: 0 };
    columns.push(c);

    const itemSize = () => nodes[0].offsetHeight || 36; // layout size: the tilt transform must not shrink it
    const mark = (i) => {
      if (i === c.shown) return;
      if (c.shown >= 0) {
        nodes[c.shown]?.removeAttribute('data-selected');
        feedback.play('selection'); // one tick per detent passed
      }
      c.shown = i;
      nodes[i].setAttribute('data-selected', '');
    };
    const commit = (i) => {
      c.index = clamp(i, 0, items.length - 1);
      col.setAttribute('aria-valuenow', items[c.index].shown);
      col.setAttribute('aria-valuetext', items[c.index].text);
      emit();
    };
    // A scroll this code started has already committed its value; only one the hand started
    // (wheel, touch, trackpad, drag) is read back from the position where it stops.
    c.pending = null;
    const settle = () => {
      clearTimeout(c.timer);
      delete col.dataset.dragging;
      const index = clamp(Math.round(col.scrollTop / itemSize()), 0, items.length - 1);
      if (c.pending !== null) {
        if (index === c.pending) c.pending = null;
        return;
      }
      commit(index);
    };
    c.goTo = (i, { animate = true } = {}) => {
      const target = clamp(i, 0, items.length - 1);
      const still = Math.abs(col.scrollTop - target * itemSize()) < 1; // no scroll, so no scrollend will come
      c.pending = still ? null : target;
      if (still) delete col.dataset.dragging;
      const smooth = animate && !reduced;
      col.scrollTo({ top: target * itemSize(), behavior: smooth ? 'smooth' : 'auto' });
      if (!smooth) mark(target); // a smooth scroll marks each detent as it passes it
      commit(target);
    };

    // Passive: reading the position never delays the scroll.
    const onScroll = () => {
      if (!c.frame) {
        c.frame = requestAnimationFrame(() => {
          c.frame = 0;
          mark(clamp(Math.round(col.scrollTop / itemSize()), 0, items.length - 1));
        });
      }
      if (!('onscrollend' in col)) {
        clearTimeout(c.timer);
        c.timer = setTimeout(() => !drag && settle(), 140);
      }
    };

    const keys = (e) => {
      const move = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
      if (move !== undefined) {
        e.preventDefault();
        c.goTo(c.index + move);
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        c.goTo(e.key === 'Home' ? 0 : items.length - 1);
      } else if (type === 'dayPeriod' && /^[a-z]$/i.test(e.key)) {
        const k = fold(e.key);
        const i = periods.map(fold).findIndex((p) => p.startsWith(k));
        if (i >= 0 || k === 'a' || k === 'p') c.goTo(i >= 0 ? i : k === 'a' ? 0 : 1);
      } else if (/^\d$/.test(e.key)) {
        const at = e.timeStamp;
        c.typed = at - c.typedAt < 900 ? c.typed + e.key : e.key;
        c.typedAt = at;
        const n = Number(c.typed);
        let best = 0;
        items.forEach((it, i) => {
          if (Math.abs(it.shown - n) < Math.abs(items[best].shown - n)) best = i;
        });
        c.goTo(best);
      }
    };

    // A mouse cannot flick a scroller: drag it by hand, project the release, land on an item.
    const tracker = new VelocityTracker();
    let drag = null;
    const down = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { y: e.clientY, top: col.scrollTop, moved: false };
      tracker.reset();
      tracker.add(col.scrollTop, e.timeStamp);
      col.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) < 4) return;
      drag.moved = true;
      col.dataset.dragging = ''; // calendar.css lifts the snap while the hand holds it
      col.scrollTop = drag.top - dy;
      tracker.add(col.scrollTop, e.timeStamp);
    };
    const up = (e) => {
      if (!drag) return;
      const { moved } = drag;
      drag = null;
      if (!moved) {
        const node = e.target.closest?.('.sn-wheel-item');
        if (node) c.goTo(nodes.indexOf(node));
        return;
      }
      const landing = col.scrollTop + (reduced ? 0 : project(tracker.velocity(e.timeStamp)));
      c.goTo(Math.round(landing / itemSize()));
    };
    const hand = () => {
      c.pending = null;
    };
    offs.push(listen(col, { scroll: onScroll, wheel: hand, touchstart: hand }, { passive: true }));
    offs.push(listen(col, { scrollend: () => !drag && settle(), keydown: keys, pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }));
  }

  const setValue = (iso, { animate = false } = {}) => {
    const t = parseISOTime(iso) ?? { hour: 9, minute: 0 };
    for (const c of columns) {
      if (c.type === 'hour') c.goTo(twelve ? t.hour % 12 : t.hour, { animate });
      if (c.type === 'minute') c.goTo(Math.min(c.items.length - 1, Math.round(t.minute / minuteStep)), { animate });
      if (c.type === 'dayPeriod') c.goTo(t.hour >= 12 ? 1 : 0, { animate });
    }
  };
  setValue(value); // reads layout once, so the item height is known; the first mark does not tick
  ready = true;

  return {
    get value() {
      return lastTime ?? value;
    },
    /** Turn to a time without reporting it back: onChange is for the person's changes. */
    set value(iso) {
      ready = false;
      setValue(iso, { animate: true });
      ready = true;
    },
    destroy() {
      offs.forEach((off) => off());
      columns.forEach((c) => cancelAnimationFrame(c.frame));
      restore();
      el.classList.remove('sn-wheel');
    },
  };
}

/* ── timeZoneSelect ──────────────────────────────────────────────────────── */

/**
 * Fill a native <select> with every IANA zone the engine knows, grouped by area, each with its
 * offset now ('Kolkata (UTC+05:30)'). Native, so type-ahead, the phone's own picker and
 * assistive technology all work. Values are IANA names, never offsets: an offset changes with
 * daylight saving and a name does not. Area and city names are the English IANA identifiers.
 * Where Intl cannot list zones it offers the device's zone and UTC.
 *
 *   timeZoneSelect(select, { value: 'Europe/London', onChange: (zone) => … })
 */
export function timeZoneSelect(select, { value = Intl.DateTimeFormat().resolvedOptions().timeZone, locale = defaultLocale(), at = new Date(), onChange = () => {} } = {}) {
  const before = [...select.childNodes];
  const collator = new Intl.Collator(locale);
  const zones = timeZones();
  if (value && !zones.includes(value)) zones.push(value);
  const groups = new Map();
  const loose = [];
  for (const zone of zones) {
    const parts = zone.split('/');
    const option = h('option', { value: zone, text: `${parts[parts.length - 1].replace(/_/g, ' ')} (${formatOffset(zoneOffset(zone, at))})`, selected: zone === value });
    if (parts.length === 1) loose.push(option);
    else {
      if (!groups.has(parts[0])) groups.set(parts[0], []);
      groups.get(parts[0]).push(option);
    }
  }
  const byText = (a, b) => collator.compare(a.textContent, b.textContent);
  const fragment = document.createDocumentFragment();
  loose.sort(byText).forEach((o) => fragment.append(o));
  for (const area of [...groups.keys()].sort(collator.compare)) fragment.append(h('optgroup', { label: area }, ...groups.get(area).sort(byText)));
  select.replaceChildren(fragment);
  select.value = value;
  const off = listen(select, { change: () => onChange(select.value) });
  return {
    get value() {
      return select.value;
    },
    destroy() {
      off();
      select.replaceChildren(...before);
    },
  };
}
