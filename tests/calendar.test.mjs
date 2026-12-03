// Run: node tests/calendar.test.mjs   — date arithmetic, ISO weeks, locales, parsing, times and zones
import assert from 'node:assert/strict';
import {
  isLeapYear, daysInMonth, toISODate, parseISODate, toDayNumber, fromDayNumber, dayOfWeek, addDays, addMonths, addYears,
  compareDates, daysBetween, clampDate, startOfMonth, endOfMonth, startOfWeek, monthsBetween, isoWeek, normaliseRange, inRange,
  rangeLength, rangeContains, dateStatus, monthGrid, weekInfo, formatDate, formatDateRange, weekdayNames, monthNames, dateOrder,
  asciiDigits, expandYear, parseDate, parseISOTime, toISOTime, addMinutes, roundMinutes, hourCycle, is12Hour, displayHour, toHour24,
  dayPeriods, timeOrder, formatTime, parseTime, todayISO, nowTime, zoneOffset, formatOffset, timeZones, rangePresets, typeDigit, stepValue,
} from '../skills/second-nature/assets/calendar.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`  ok  ${name}`); };
const T = globalThis.Temporal; // Node 26 ships it; the cross-checks below run only where it exists

test('leap years and month lengths', () => {
  assert.deepEqual([1900, 2000, 2024, 2026, 2100].map(isLeapYear), [false, true, true, false, false]);
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2026, 2), 28);
  assert.deepEqual([1, 4, 6, 9, 11, 12].map((m) => daysInMonth(2026, m)), [31, 30, 30, 30, 30, 31]);
});

test('ISO strings: built, parsed, rejected when not a real date', () => {
  assert.equal(toISODate(26, 3, 9), '0026-03-09');
  assert.deepEqual(parseISODate('2026-03-09'), { year: 2026, month: 3, day: 9 });
  for (const bad of ['2026-02-29', '2026-13-01', '2026-00-10', '2026-3-9', '09/03/2026', '', null]) assert.equal(parseISODate(bad), null, String(bad));
});

test('day numbers agree with Date.UTC for every day from 1600 to 2400', () => {
  for (let d = toDayNumber('1600-01-01'); d <= toDayNumber('2400-12-31'); d += 1) {
    const iso = new Date(d * 86400000).toISOString().slice(0, 10);
    if (fromDayNumber(d) !== iso) assert.fail(`${d}: ${fromDayNumber(d)} vs ${iso}`);
  }
  assert.equal(toDayNumber('1970-01-01'), 0);
  assert.equal(toDayNumber('2000-03-01'), 11017);
});

test('weekday: 1970-01-01 was a Thursday; agrees with getUTCDay over 50 years', () => {
  assert.equal(dayOfWeek('1970-01-01'), 4);
  assert.equal(dayOfWeek('2026-03-09'), 1);
  assert.equal(dayOfWeek('2026-03-08'), 7);
  for (let d = toDayNumber('2000-01-01'); d < toDayNumber('2050-01-01'); d++) {
    const js = new Date(d * 86400000).getUTCDay();
    assert.equal(dayOfWeek(fromDayNumber(d)), js === 0 ? 7 : js);
  }
});

test('DST-safe: whole days across every 2026 clock change, in any process time zone', () => {
  const changes = ['2026-03-08', '2026-03-29', '2026-10-25', '2026-11-01', '2026-04-05', '2026-09-27']; // US, EU, AU, NZ
  for (const tz of ['America/New_York', 'Europe/London', 'Australia/Sydney', 'Pacific/Chatham', 'Asia/Kolkata']) {
    process.env.TZ = tz;
    for (const day of changes) {
      assert.equal(addDays(addDays(day, -1), 1), day, `${tz} ${day}`);
      assert.equal(daysBetween(addDays(day, -1), addDays(day, 1)), 2, `${tz} ${day}`);
      assert.equal(formatDate(day, 'en-US', { dateStyle: 'short' }), `${Number(day.slice(5, 7))}/${Number(day.slice(8))}/26`, `${tz}: formatting never moves the date`);
    }
    let d = '2026-01-01';
    for (let i = 0; i < 365; i++) d = addDays(d, 1);
    assert.equal(d, '2027-01-01', tz);
  }
  delete process.env.TZ;
});

test('months: end-of-month clamping, both directions', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonths('2026-05-31', 1), '2026-06-30');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
  assert.equal(addMonths('2026-01-15', -25), '2023-12-15');
  assert.equal(addYears('2024-02-29', 1), '2025-02-28');
  assert.equal(addYears('2024-02-29', 4), '2028-02-29');
  assert.equal(monthsBetween('2026-01-31', '2026-02-01'), 1);
  assert.equal(startOfMonth('2026-03-19'), '2026-03-01');
  assert.equal(endOfMonth('2024-02-03'), '2024-02-29');
});

test('months: agree with Temporal PlainDate.add (overflow constrain) where Temporal exists', () => {
  if (!T) return;
  for (let d = toDayNumber('2023-01-01'); d < toDayNumber('2025-12-31'); d += 3) {
    const iso = fromDayNumber(d);
    for (const n of [-13, -1, 1, 2, 12, 25]) assert.equal(addMonths(iso, n), T.PlainDate.from(iso).add({ months: n }).toString(), `${iso} + ${n}`);
  }
});

test('ISO weeks: known values', () => {
  const known = {
    '2021-01-03': [2020, 53], '2021-01-04': [2021, 1], '2024-12-30': [2025, 1], '2008-12-29': [2009, 1],
    '2026-01-01': [2026, 1], '2026-12-31': [2026, 53], '2027-01-01': [2026, 53], '2027-01-04': [2027, 1], '2005-01-02': [2004, 53],
  };
  for (const [iso, [year, week]] of Object.entries(known)) assert.deepEqual(isoWeek(iso), { year, week }, iso);
});

test('ISO weeks: agree with Temporal weekOfYear and yearOfWeek over ten years', () => {
  if (!T) return;
  for (let d = toDayNumber('2020-01-01'); d < toDayNumber('2030-12-31'); d++) {
    const iso = fromDayNumber(d);
    const p = T.PlainDate.from(iso);
    const w = isoWeek(iso);
    if (w.week !== p.weekOfYear || w.year !== p.yearOfWeek) assert.fail(`${iso}: ${JSON.stringify(w)} vs ${p.yearOfWeek}-W${p.weekOfYear}`);
  }
});

test('compare, clamp, weeks', () => {
  assert.equal(compareDates('2026-03-09', '2026-03-10'), -1);
  assert.equal(compareDates('2026-03-09', '2026-03-09'), 0);
  assert.equal(compareDates(null, '2026-03-09'), -1);
  assert.equal(clampDate('2026-01-01', '2026-02-01', null), '2026-02-01');
  assert.equal(clampDate('2026-05-01', null, '2026-04-30'), '2026-04-30');
  assert.equal(startOfWeek('2026-03-11', 1), '2026-03-09');
  assert.equal(startOfWeek('2026-03-11', 7), '2026-03-08');
  assert.equal(startOfWeek('2026-03-11', 6), '2026-03-07');
  assert.equal(startOfWeek('2026-03-09', 1), '2026-03-09');
});

test('ranges: normalised, inclusive, blocked', () => {
  assert.deepEqual(normaliseRange('2026-03-20', '2026-03-09'), { start: '2026-03-09', end: '2026-03-20' });
  assert.deepEqual(normaliseRange('2026-03-09', null), { start: '2026-03-09', end: null });
  assert.deepEqual(normaliseRange(null, '2026-03-09', { single: true }), { start: '2026-03-09', end: '2026-03-09' });
  assert.deepEqual(normaliseRange(null, null), { start: null, end: null });
  const r = { start: '2026-03-09', end: '2026-03-15' };
  assert.ok(inRange('2026-03-09', r) && inRange('2026-03-15', r) && !inRange('2026-03-16', r));
  assert.equal(rangeLength(r), 7);
  assert.equal(rangeLength({ start: '2026-03-28', end: '2026-03-30' }), 3, 'across a clock change, still three days');
  assert.ok(rangeContains(r, (d) => d === '2026-03-12'));
  assert.ok(!rangeContains(r, (d) => d === '2026-03-16'));
});

test('date status: why a date cannot be chosen', () => {
  const rules = { min: '2026-03-02', max: '2026-03-30', isDisabled: (d) => dayOfWeek(d) === 7, isUnavailable: (d) => d === '2026-03-12' };
  assert.equal(dateStatus('2026-03-01', rules), 'before-min');
  assert.equal(dateStatus('2026-03-31', rules), 'after-max');
  assert.equal(dateStatus('2026-03-08', rules), 'disabled');
  assert.equal(dateStatus('2026-03-12', rules), 'unavailable');
  assert.equal(dateStatus('2026-03-11', rules), null);
});

test('month grid: six rows, starting on the locale first day, week numbers from the Monday', () => {
  const mon = monthGrid(2026, 3, { firstDay: 1 });
  assert.equal(mon.length, 6);
  assert.ok(mon.every((w) => w.days.length === 7));
  assert.equal(mon[0].days[0], '2026-02-23');
  assert.equal(mon[0].week, 9);
  assert.ok(mon.flatMap((w) => w.days).includes('2026-03-31'));
  const sun = monthGrid(2026, 3, { firstDay: 7 });
  assert.equal(sun[0].days[0], '2026-03-01');
  assert.equal(sun[0].week, 10, 'a Sunday row (1 to 7 March) is labelled by its Monday, 2 March');
  const sat = monthGrid(2026, 3, { firstDay: 6 });
  assert.equal(sat[0].days[0], '2026-02-28');
  assert.equal(monthGrid(2026, 2, { firstDay: 7, rows: null }).length, 4, 'February 2026 fits four Sunday rows exactly');
  for (let m = 1; m <= 12; m++) {
    for (const fd of [1, 5, 6, 7]) {
      const g = monthGrid(2026, m, { firstDay: fd });
      assert.equal(dayOfWeek(g[0].days[0]), fd);
      assert.ok(g[0].days.includes(toISODate(2026, m, 1)));
    }
  }
});

test('week info: first day and weekend per locale', () => {
  const cases = {
    'en-US': [7, [6, 7]], 'en-GB': [1, [6, 7]], 'de-DE': [1, [6, 7]], 'ja-JP': [7, [6, 7]], 'ar-EG': [6, [5, 6]],
    he: [7, [5, 6]], 'fa-IR': [6, [5]], 'en-IN': [7, [7]], 'dv-MV': [5, [6, 7]], 'en-US-u-rg-gbzzzz': [1, [6, 7]],
  };
  for (const [locale, [firstDay, weekend]] of Object.entries(cases)) {
    assert.deepEqual(weekInfo(locale), { firstDay, weekend }, `${locale} from Intl`);
    assert.deepEqual(weekInfo(locale, { fallback: true }), { firstDay, weekend }, `${locale} from the table`);
  }
});

test('week info: the fallback table matches Intl for every region Intl knows', () => {
  const regions = new Intl.DisplayNames(['en'], { type: 'region' });
  const deprecated = new Set(['AN', 'BU', 'CS', 'DD', 'DY', 'FX', 'HV', 'NH', 'RH', 'SU', 'TP', 'UK', 'VD', 'YD', 'YU', 'ZR', 'EU', 'EZ', 'UN', 'QO', 'ZZ']);
  let checked = 0;
  for (const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    for (const b of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const code = a + b;
      let name;
      try { name = regions.of(code); } catch { continue; }
      if (!name || name === code || deprecated.has(code)) continue;
      assert.deepEqual(weekInfo(`und-${code}`, { fallback: true }), weekInfo(`und-${code}`), code);
      checked++;
    }
  }
  assert.ok(checked > 240, `${checked} regions`);
});

test('formatting stays on the calendar date', () => {
  assert.equal(formatDate('2026-03-09', 'en-GB', { dateStyle: 'full' }), 'Monday, 9 March 2026');
  assert.equal(formatDate('2026-03-09', 'de-DE', { dateStyle: 'long' }), '9. März 2026');
  assert.equal(formatDate('0050-03-09', 'en-US', { year: 'numeric' }), '50', 'years below 100 are not pushed into the 1900s');
  assert.match(formatDateRange({ start: '2026-03-09', end: '2026-03-15' }, 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), /^9\s?–\s?15 March 2026$/u, 'month and year said once (spacing varies by ICU version)');
  assert.equal(formatDateRange({ start: '2026-03-09', end: null }, 'en-GB', { dateStyle: 'short' }), '09/03/2026');
  assert.deepEqual(weekdayNames('en-US', { firstDay: 7, width: 'short' }), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  assert.equal(weekdayNames('en-GB', { firstDay: 1, width: 'long' })[0], 'Monday');
  assert.equal(monthNames('en')[11], 'December');
});

test('date order and separators by locale', () => {
  assert.deepEqual(dateOrder('en-US').order, ['month', 'day', 'year']);
  assert.deepEqual(dateOrder('en-GB').order, ['day', 'month', 'year']);
  assert.deepEqual(dateOrder('de-DE'), { order: ['day', 'month', 'year'], separator: '.' });
  assert.deepEqual(dateOrder('ja-JP').order, ['year', 'month', 'day']);
  assert.deepEqual(dateOrder('ko-KR').order, ['year', 'month', 'day']);
});

test('digits from any script, two-digit years in a sliding window', () => {
  assert.equal(asciiDigits('٢٠٢٦/٠٣/٠٩'), '2026/03/09');
  assert.equal(asciiDigits('۱۴۰۵'), '1405');
  assert.equal(asciiDigits('２０２６'), '2026');
  assert.equal(expandYear(26, 2026), 2026);
  assert.equal(expandYear(45, 2026), 2045);
  assert.equal(expandYear(46, 2026), 1946);
  assert.equal(expandYear(99, 2026), 1999);
});

test('parsing typed dates: en-GB, en-US, de-DE, ja-JP', () => {
  const ref = { referenceYear: 2026 };
  const cases = [
    ['en-GB', '9/3/2026'], ['en-GB', '09/03/26'], ['en-GB', '9-3-2026'], ['en-GB', '9 3 2026'], ['en-GB', '9 March 2026'], ['en-GB', '9 mar 26'], ['en-GB', '09032026'],
    ['en-US', '3/9/2026'], ['en-US', '03-09-26'], ['en-US', 'March 9, 2026'], ['en-US', 'Mar 9 2026'], ['en-US', '03092026'],
    ['de-DE', '9.3.2026'], ['de-DE', '09.03.26'], ['de-DE', '9. März 2026'], ['de-DE', '9 marz 2026'],
    ['ja-JP', '2026/3/9'], ['ja-JP', '2026年3月9日'], ['ja-JP', '26/03/09'],
    ['ar-EG', '٩/٣/٢٠٢٦'],
  ];
  for (const [locale, text] of cases) assert.equal(parseDate(text, locale, ref), '2026-03-09', `${locale} "${text}"`);
  for (const locale of ['en-GB', 'en-US', 'de-DE', 'ja-JP']) assert.equal(parseDate('2026-03-09', locale), '2026-03-09', `${locale} ISO`);
  assert.equal(parseDate('9/3', 'en-GB', ref), '2026-03-09', 'no year: this year');
  assert.equal(parseDate('3/9', 'en-US', ref), '2026-03-09');
  assert.equal(parseDate('9 March', 'en-GB', ref), '2026-03-09');
});

test('parsing rejects what is not a real date', () => {
  for (const [locale, text] of [['en-GB', '31/2/2026'], ['en-US', '2/30/2026'], ['en-GB', '13/13/2026'], ['de-DE', '0.3.2026'], ['en-GB', 'soon'], ['en-GB', ''], ['en-GB', '1/2/3/4']]) {
    assert.equal(parseDate(text, locale, { referenceYear: 2026 }), null, `${locale} "${text}"`);
  }
  assert.equal(parseDate('29/2/2024', 'en-GB'), '2024-02-29');
  assert.equal(parseDate('29/2/2026', 'en-GB'), null);
});

test('times: ISO, wrapping, rounding to a step', () => {
  assert.deepEqual(parseISOTime('09:30'), { hour: 9, minute: 30, second: 0 });
  assert.equal(parseISOTime('24:00'), null);
  assert.equal(toISOTime(9, 5), '09:05');
  assert.equal(toISOTime(9, 5, 7, { seconds: true }), '09:05:07');
  assert.equal(addMinutes('23:50', 20), '00:10');
  assert.equal(addMinutes('00:10', -20), '23:50');
  assert.equal(addMinutes('10:00:30', 90), '11:30:30');
  assert.equal(roundMinutes('09:07', 15), '09:00');
  assert.equal(roundMinutes('09:08', 15), '09:15');
  assert.equal(roundMinutes('23:53', 15), '00:00');
  assert.equal(roundMinutes('09:01', 30, 'up'), '09:30');
});

test('clocks: hour cycle, periods and field order by locale', () => {
  assert.equal(hourCycle('en-US'), 'h12');
  assert.equal(hourCycle('en-GB'), 'h23');
  assert.equal(hourCycle('de-DE'), 'h23');
  assert.ok(is12Hour('h12') && is12Hour('h11') && !is12Hour('h23'));
  for (const cycle of ['h11', 'h12', 'h23', 'h24']) {
    for (let h = 0; h < 24; h++) assert.equal(toHour24(displayHour(h, cycle), cycle, h >= 12 ? 1 : 0), h, `${cycle} ${h}`);
  }
  assert.equal(displayHour(0, 'h12'), 12);
  assert.equal(displayHour(13, 'h12'), 1);
  assert.deepEqual(dayPeriods('en-US'), ['AM', 'PM']);
  assert.deepEqual(dayPeriods('ja-JP'), ['午前', '午後']);
  assert.deepEqual(timeOrder('en-US'), ['hour', 'minute', 'dayPeriod']);
  assert.deepEqual(timeOrder('ko-KR'), ['dayPeriod', 'hour', 'minute']);
  assert.deepEqual(timeOrder('en-GB'), ['hour', 'minute']);
  assert.deepEqual(timeOrder('en-GB', { seconds: true }), ['hour', 'minute', 'second']);
  assert.equal(formatTime('21:30', 'en-US').replace(/\s/g, ' '), '9:30 PM');
  assert.equal(formatTime('21:30', 'en-GB'), '21:30');
});

test('parsing typed times tolerantly', () => {
  const cases = { 9: '09:00', 930: '09:30', '0930': '09:30', '9:30': '09:30', '21:30': '21:30', '9p': '21:00', '9pm': '21:00', '9.30pm': '21:30', '9:30 P.M.': '21:30', '12am': '00:00', '12pm': '12:00', '2130': '21:30', '21h30': '21:30', '24:00': '00:00' };
  for (const [text, want] of Object.entries(cases)) assert.equal(parseTime(String(text), 'en-US'), want, `"${text}"`);
  assert.equal(parseTime('午後9時', 'ja-JP'), '21:00');
  assert.equal(parseTime('٩:٣٠ م', 'ar-EG'), '21:30');
  assert.equal(parseTime('9:30:15', 'en-GB', { seconds: true }), '09:30:15');
  for (const bad of ['25:00', '9:60', '13pm', 'later', '']) assert.equal(parseTime(bad, 'en-US'), null, `"${bad}"`);
});

test('zones: today, now and offsets at a fixed instant', () => {
  const at = new Date('2026-12-03T23:30:00Z');
  assert.equal(todayISO('Asia/Tokyo', at), '2026-12-04');
  assert.equal(todayISO('America/Los_Angeles', at), '2026-12-03');
  assert.equal(nowTime('Asia/Kolkata', at), '05:00');
  assert.equal(zoneOffset('Asia/Kolkata', at), 330);
  assert.equal(zoneOffset('America/New_York', new Date('2026-01-15T12:00:00Z')), -300);
  assert.equal(zoneOffset('America/New_York', new Date('2026-07-15T12:00:00Z')), -240);
  assert.equal(zoneOffset('UTC', at), 0);
  assert.equal(formatOffset(330), 'UTC+05:30');
  assert.equal(formatOffset(-180), 'UTC−03:00');
  assert.equal(formatOffset(0), 'UTC');
  const zones = timeZones();
  assert.ok(zones.length > 300 && zones.includes('Europe/London'), `${zones.length} zones`);
});

test('range presets show the dates they produce', () => {
  const p = Object.fromEntries(rangePresets('2026-03-11', { firstDay: 1 }).map((x) => [x.id, [x.start, x.end]]));
  assert.deepEqual(p.today, ['2026-03-11', '2026-03-11']);
  assert.deepEqual(p.last7, ['2026-03-05', '2026-03-11']);
  assert.deepEqual(p.last30, ['2026-02-10', '2026-03-11']);
  assert.deepEqual(p.thisWeek, ['2026-03-09', '2026-03-15']);
  assert.deepEqual(p.thisMonth, ['2026-03-01', '2026-03-31']);
  assert.deepEqual(p.lastMonth, ['2026-02-01', '2026-02-28']);
  assert.equal(rangePresets('2026-03-31')[5].end, '2026-02-28', 'last month from the 31st clamps');
  assert.equal(rangePresets('2026-03-11', { labels: { last7: 'Letzte 7 Tage' } })[1].label, 'Letzte 7 Tage');
});

test('segments: typing advances when no further digit fits', () => {
  assert.deepEqual(typeDigit('', '4', { max: 12, digits: 2 }), { text: '4', value: 4, advance: true });
  assert.deepEqual(typeDigit('', '1', { max: 12, digits: 2 }), { text: '1', value: 1, advance: false });
  assert.deepEqual(typeDigit('1', '2', { max: 12, digits: 2 }), { text: '12', value: 12, advance: true });
  assert.deepEqual(typeDigit('1', '3', { max: 12, digits: 2 }), { text: '3', value: 3, advance: true });
  assert.deepEqual(typeDigit('', '3', { max: 31, digits: 2 }), { text: '3', value: 3, advance: false });
  assert.deepEqual(typeDigit('', '0', { max: 31, digits: 2 }), { text: '0', value: 0, advance: false });
  assert.deepEqual(typeDigit('0', '9', { max: 31, digits: 2 }), { text: '09', value: 9, advance: true });
  assert.deepEqual(typeDigit('202', '6', { max: 9999, digits: 4 }), { text: '2026', value: 2026, advance: true });
  assert.deepEqual(typeDigit('2026', '1', { max: 9999, digits: 4 }), { text: '1', value: 1, advance: false }, 'a full segment starts again');
  assert.equal(typeDigit('', '6', { max: 59, digits: 2 }).advance, true);
});

test('segments: stepping wraps inside the range', () => {
  assert.equal(stepValue(12, 1, { min: 1, max: 12 }), 1);
  assert.equal(stepValue(1, -1, { min: 1, max: 12 }), 12);
  assert.equal(stepValue(55, 15, { min: 0, max: 59 }), 10);
  assert.equal(stepValue(null, 1, { min: 1, max: 31, start: 9 }), 9);
  assert.equal(stepValue(30, 5, { min: 1, max: 31, wrap: false }), 31);
});

console.log(`\n${passed} passed`);
