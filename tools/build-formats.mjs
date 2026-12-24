// Generator for skills/second-nature/assets/formats.json. Edit rows here, then run it; never edit the JSON by hand.
// Rows merged from research F (Part C) and G (section 8) and the media guides (guides win).
// Run: node tools/build-formats.mjs (npm run formats:build)
import { writeFileSync } from 'node:fs';

const D = '2026-12-03';
const OUT = new URL('../skills/second-nature/assets/formats.json', import.meta.url);
const PRINT_FILE = 'Print-ready PDF (PDF/X-4 or PDF/X-1a, as the printer asks), fonts embedded, bleed and crop marks';
const E = [];

const iso = (o) => ({ medium: 'print', unit: 'mm', bleed: 3, safe: 5, dpi: 300, colour: 'CMYK', file: PRINT_FILE, ...o });
const us = (o) => ({ medium: 'print', unit: 'in', bleed: 0.125, safe: 0.125, dpi: 300, colour: 'CMYK', file: PRINT_FILE, ...o });
const px = (o) => ({ medium: 'screen', unit: 'px', bleed: 0, safe: 0, colour: 'sRGB', ...o });
const vid = (o) => px({ medium: 'video', ...o });
const add = (base, id, name, width, height, o = {}) => E.push(base({ id, name, width, height, ...o }));

// ---------------------------------------------------------------- print-paper
const ISO = { group: 'print-paper', source: 'ISO 216 (papersizes.org; Kuhn)', status: 'documented' };
const A = [['a0', 841, 1189], ['a1', 594, 841], ['a2', 420, 594], ['a3', 297, 420], ['a4', 210, 297], ['a5', 148, 210], ['a6', 105, 148], ['a7', 74, 105], ['a8', 52, 74], ['a9', 37, 52], ['a10', 26, 37]];
const aNotes = {
  a0: 'Area 1 m². Large posters: 150 ppi at final size is commonly accepted (convention).',
  a1: 'Large posters: 150 ppi at final size is commonly accepted (convention).',
  a2: 'Posters.', a3: 'Posters, folded A4 leaflets, wall calendars.',
  a4: 'Letterheads, reports, flyers, menus, magazines. An 80 g/m² sheet weighs 5 g.',
  a5: 'The default handout and flyer; booklets.', a6: 'Postcards, handouts, counter stacks; folded greeting card size.',
  a7: 'Small leaflets, tags.', a8: 'Close to business-card size.', a9: '', a10: '',
};
const aAka = { a0: ['poster'], a1: ['poster'], a2: ['poster'], a3: ['poster', 'calendar'], a4: ['flyer', 'leaflet', 'letter', 'report', 'menu', 'magazine', 'annual report', 'document'], a5: ['flyer', 'leaflet', 'booklet'], a6: ['flyer', 'postcard'] };
for (const [id, w, h] of A) {
  add(iso, id, id.toUpperCase(), w, h, { ...ISO, dpi: w >= 594 ? 150 : 300, safe: w <= 74 ? 3 : 5, notes: aNotes[id], aka: aAka[id] });
}
const B = [['b0', 1000, 1414, 'Large posters.'], ['b1', 707, 1000, 'Large posters; folded sheet maps.'], ['b2', 500, 707, 'Posters.'], ['b3', 353, 500, ''], ['b4', 250, 353, ''], ['b5', 176, 250, 'Books and magazines: more reading area than A5.'], ['b6', 125, 176, ''], ['b7', 88, 125, 'Passport size.'], ['b8', 62, 88, '']];
for (const [id, w, h, notes] of B) add(iso, id, id.toUpperCase(), w, h, { ...ISO, source: 'ISO 216 (papersizes.org)', dpi: w >= 707 ? 150 : 300, safe: w <= 88 ? 3 : 5, notes, aka: w >= 500 ? ['poster'] : undefined });

const ANSI = { group: 'print-paper', source: 'ANSI (papersizes.org)', status: 'documented' };
add(us, 'us-letter', 'US Letter (ANSI A)', 8.5, 11, { ...ANSI, notes: 'Half the 17 × 22 in bond basic sheet. Not the same ratio as Legal or Tabloid, so designs do not scale between them.', aka: ['letter', 'flyer', 'report', 'document', 'ansi a'] });
add(us, 'us-legal', 'US Legal', 8.5, 14, { ...ANSI, aka: ['legal', 'menu'] });
add(us, 'tabloid', 'Tabloid (ANSI B; Ledger when landscape)', 11, 17, { ...ANSI, aka: ['ledger', 'ansi b', 'poster'], notes: 'Small US poster; opens to Letter when folded.' });
add(us, 'half-letter', 'Half Letter (Statement)', 5.5, 8.5, { ...ANSI, aka: ['flyer', 'statement'], notes: 'US counterpart of A5.' });
add(us, 'junior-legal', 'Junior Legal', 5, 8, { ...ANSI });
const drawing = { ...ANSI, bleed: null, safe: null, dpi: null, file: 'PDF; vector', notes: 'Drawing sheet: the plotter or printer margin applies.' };
add(us, 'ansi-c', 'ANSI C', 17, 22, drawing);
add(us, 'ansi-d', 'ANSI D', 22, 34, drawing);
add(us, 'ansi-e', 'ANSI E', 34, 44, drawing);
const arch = { ...drawing, source: 'US architectural series (papersizes.org)' };
add(us, 'arch-a', 'Arch A', 9, 12, arch);
add(us, 'arch-b', 'Arch B', 12, 18, arch);
add(us, 'arch-c', 'Arch C', 18, 24, { ...arch, notes: 'Same as the common 18 × 24 in poster.' });
add(us, 'arch-d', 'Arch D', 24, 36, { ...arch, notes: 'Same as the common 24 × 36 in poster.', aka: ['poster'] });
add(us, 'arch-e', 'Arch E', 36, 48, arch);
add(us, 'arch-e1', 'Arch E1', 30, 42, arch);
const press = { group: 'print-paper', bleed: null, safe: null, dpi: null, file: 'n/a: untrimmed press sheet', status: 'documented', source: 'ISO 217 (Kuhn)' };
add(iso, 'ra0', 'RA0 press sheet', 860, 1220, { ...press, notes: 'Untrimmed sheet for A0 work.' });
add(iso, 'sra0', 'SRA0 press sheet', 900, 1280, { ...press, notes: 'Untrimmed sheet for bleed work.' });
add(iso, 'sra3', 'SRA3 press sheet', 320, 450, { ...press, status: 'convention', source: 'Print practice', notes: 'The usual digital-press sheet for bleed A4 work.' });

// ---------------------------------------------------------------- business cards
const BC = { group: 'business-card', source: 'Wikipedia, Business card', status: 'convention', colour: ['CMYK', 'spot'], safe: 3, aka: ['business card', 'card'] };
const bcNote = (where) => `${where}. No international standard exists; stock about 350 g/m² (12 pt).`;
add(us, 'business-card-us', 'Business card, US and Canada', 3.5, 2, { ...BC, safe: 0.125, notes: bcNote('United States, Canada') });
add(iso, 'business-card-eu', 'Business card, UK and Western Europe', 85, 55, { ...BC, notes: bcNote('UK, Austria, Belgium, France, Germany, Ireland, Italy, Netherlands, Portugal, Spain, Switzerland, Turkey') });
add(iso, 'business-card-id1', 'Business card, ISO/IEC 7810 ID-1 (credit card)', 85.6, 53.98, { ...BC, status: 'documented', source: 'ISO/IEC 7810 (Wikipedia)', notes: bcNote('Credit-card size, also used in Australia') });
add(iso, 'business-card-japan', 'Business card, Japan', 91, 55, { ...BC, notes: bcNote('Japan') });
add(iso, 'business-card-china', 'Business card, China, Hong Kong, Malaysia, Singapore', 90, 54, { ...BC, notes: bcNote('China, Hong Kong, Malaysia, Singapore') });
add(iso, 'business-card-90x55', 'Business card, Australia, New Zealand, India, Nordics', 90, 55, { ...BC, notes: bcNote('Australia, Colombia, Denmark, India, New Zealand, Norway, Sweden, Taiwan, Vietnam') });
add(iso, 'business-card-90x50', 'Business card, Eastern Europe, Latin America, Korea, South Africa', 90, 50, { ...BC, notes: bcNote('Argentina, Brazil, Czech Republic, Finland, Hungary, Israel, Mexico, Poland, Russia, South Africa, South Korea, Ukraine') });
add(iso, 'business-card-iran', 'Business card, Iran', 85, 48, { ...BC, notes: bcNote('Iran') });

// ---------------------------------------------------------------- stationery
const ST = { group: 'stationery' };
add(iso, 'letterhead-a4', 'Letterhead, A4', 210, 297, { ...ST, colour: ['CMYK', 'spot'], status: 'documented', source: 'ISO 216; Neenah', notes: 'Bleed only if the design bleeds. 90–105 g/m² bond. Office printers cannot print to the edge. DIN 5008 address field 85 × 45 mm, 20 mm from the left (secondary sources).', aka: ['letterhead', 'stationery'] });
add(us, 'letterhead-letter', 'Letterhead, US Letter', 8.5, 11, { ...ST, colour: ['CMYK', 'spot'], status: 'documented', source: 'ANSI; Neenah', notes: 'Bleed only if the design bleeds. 24–28 lb bond. Office printers cannot print to the edge.', aka: ['letterhead', 'stationery'] });
add(iso, 'compliment-slip', 'Compliment slip (one third of A4)', 210, 99, { ...ST, colour: ['CMYK', 'spot'], status: 'convention', source: 'Computed from ISO 216', notes: 'Fits a DL envelope. 90–120 g/m² uncoated.' });
const ENV = { ...ST, bleed: null, safe: null, colour: ['CMYK', 'spot'], file: 'PDF to the envelope printer\'s template', aka: ['envelope'] };
for (const [id, w, h, notes] of [
  ['c3', 324, 458, 'Holds A3 flat.'], ['c4', 229, 324, 'Holds A4 flat.'], ['c5', 162, 229, 'Holds A4 folded once, or A5.'],
  ['c6', 114, 162, 'Holds A4 folded twice, or A6 cards.'], ['c7', 81, 114, 'Holds A7.'],
]) add(iso, `envelope-${id}`, `Envelope ${id.toUpperCase()}`, w, h, { ...ENV, status: 'documented', source: 'ISO 269 (Kuhn)', notes });
add(iso, 'envelope-c8', 'Envelope C8', 57, 81, { ...ENV, status: 'documented', source: 'ISO 269 (Wikipedia, Business card)', notes: 'Holds A8.' });
add(iso, 'envelope-dl', 'Envelope DL', 110, 220, { ...ENV, status: 'documented', source: 'ISO 269 (Kuhn)', notes: 'Holds A4 folded in thirds, DL flyers and compliment slips.', aka: ['envelope', 'dl'] });
add(iso, 'envelope-c6-c5', 'Envelope C6/C5', 114, 229, { ...ENV, status: 'documented', source: 'DIN 678 (Kuhn)', notes: 'Alternative to DL for machine inserting.' });
const USENV = { ...ENV, status: 'convention', source: 'papersizes.org, US envelopes', medium: 'print' };
for (const [id, name, w, h, notes] of [
  ['us-envelope-a1', 'US envelope A1', 3.625, 5.125, ''],
  ['us-envelope-a2', 'US envelope A2', 4.375, 5.75, 'Holds cards up to 4.25 × 5.5 in (RSVP cards).'],
  ['us-envelope-a6', 'US envelope A6', 4.75, 6.5, ''],
  ['us-envelope-a7', 'US envelope A7', 5.25, 7.25, 'Holds 5 × 7 in invitations.'],
  ['us-envelope-a8', 'US envelope A8', 5.5, 8.125, ''],
  ['us-envelope-a9', 'US envelope A9', 5.75, 8.75, 'Holds Half Letter folded; outer envelope for an A7 suite.'],
  ['us-envelope-a10', 'US envelope A10', 6, 9.5, ''],
  ['us-envelope-a-long', 'US envelope A-long', 3.875, 8.875, ''],
  ['us-envelope-6-3-4', 'US envelope #6¾', 3.625, 6.5, ''],
  ['us-envelope-9', 'US envelope #9', 3.875, 8.875, 'Reply envelope inside a #10.'],
  ['us-envelope-10', 'US envelope #10', 4.125, 9.5, 'Holds Letter tri-folded; maximum insert 3.875 × 9.25 in.'],
  ['us-envelope-11', 'US envelope #11', 4.5, 10.375, ''],
  ['us-envelope-12', 'US envelope #12', 4.75, 11, ''],
  ['us-envelope-14', 'US envelope #14', 5, 11.5, ''],
  ['us-envelope-catalog-1', 'US catalog envelope #1', 6, 9, ''],
  ['us-envelope-catalog-10-1-2', 'US catalog envelope #10½', 9, 12, 'Holds Letter flat.'],
  ['us-envelope-catalog-13-1-2', 'US catalog envelope #13½', 10, 13, ''],
]) add(us, id, name, w, h, { ...USENV, notes: `${notes} A square envelope is nonmachinable in the US and pays a surcharge (USPS QSG 201).`.trim() });

const CARD = { ...ST, aka: ['greeting card', 'card'] };
add(iso, 'greeting-card-a6', 'Greeting card, A6 folded (A5 flat)', 105, 148, { ...CARD, safe: 5, status: 'documented', source: 'ISO 216; ISO 269', notes: 'Folded size; supply the flat A5 spread. Fits C6. Score the fold.' });
add(iso, 'greeting-card-a5', 'Greeting card, A5 folded (A4 flat)', 148, 210, { ...CARD, status: 'documented', source: 'ISO 216; ISO 269', notes: 'Folded size; supply the flat A4 spread. Fits C5. Score the fold.' });
add(us, 'greeting-card-5x7', 'Greeting card, 5 × 7 in', 5, 7, { ...CARD, status: 'convention', source: 'papersizes.org, US envelopes', notes: 'Fits an A7 envelope. 300–350 g/m².' });
add(us, 'greeting-card-a2', 'Greeting card, A2 (4.25 × 5.5 in)', 4.25, 5.5, { ...CARD, status: 'convention', source: 'papersizes.org, US envelopes', notes: 'Fits an A2 envelope.' });
const INV = { ...ST, colour: ['CMYK', 'spot'], aka: ['invitation', 'wedding'] };
add(us, 'invitation-5x7', 'Invitation, 5 × 7 in (US standard)', 5, 7, { ...INV, status: 'convention', source: 'papersizes.org, US envelopes', notes: 'A7 envelope; outer A9. Letterpress on heavy cotton is common.' });
add(us, 'rsvp-card', 'RSVP card, 4.25 × 5.5 in', 4.25, 5.5, { ...INV, status: 'convention', source: 'papersizes.org, US envelopes', notes: 'A2 envelope.', aka: ['rsvp', 'invitation'] });
add(iso, 'invitation-a5', 'Invitation, A5', 148, 210, { ...INV, status: 'convention', source: 'ISO 216; ISO 269', notes: 'C5 envelope.' });
add(iso, 'invitation-a6', 'Invitation, A6', 105, 148, { ...INV, status: 'convention', source: 'ISO 216; ISO 269', notes: 'C6 envelope.' });
const PC = { ...ST, aka: ['postcard'] };
add(iso, 'postcard-a6', 'Postcard, A6', 105, 148, { ...PC, status: 'documented', source: 'ISO 216', notes: '300–350 g/m².' });
add(us, 'postcard-us-4x6', 'Postcard, US 4 × 6 in', 6, 4, { ...PC, status: 'convention', source: 'USPS QSG 201', notes: 'Inside USPS single-piece card limits.' });
add(us, 'postcard-usps-max', 'Postcard, USPS largest single-piece card', 6, 4.25, { ...PC, status: 'documented', source: 'USPS DMM 101, 6.2.2', notes: 'Card price for 5–6 in long, 3.5–4.25 in high, 0.007–0.016 in thick. Larger pays letter or flat prices.' });
add(us, 'postcard-usps-min', 'Postcard, USPS smallest card', 5, 3.5, { ...PC, status: 'documented', source: 'USPS DMM 101, 6.2.2', notes: 'Smaller pieces are not mailable as cards.' });
add(us, 'postcard-6x9', 'Postcard, 6 × 9 in (commercial)', 9, 6, { ...PC, status: 'documented', source: 'USPS QSG 201', notes: 'Commercial presorted and automation cards may run to 9 × 6 in, 0.007–0.016 in thick, and at least 0.009 in thick once over 6 × 4.25 in (read December 2026); single-piece pays letter price.' });
const CERT = { ...ST, colour: ['CMYK', 'spot'], aka: ['certificate', 'award'] };
add(iso, 'certificate-a4-landscape', 'Certificate, A4 landscape', 297, 210, { ...CERT, status: 'convention', source: 'ISO 216', notes: 'Bleed only if the design bleeds. Keep it laser-safe if names are printed later. Foil is common.' });
add(us, 'certificate-letter-landscape', 'Certificate, US Letter landscape', 11, 8.5, { ...CERT, status: 'convention', source: 'ANSI', notes: 'Bleed only if the design bleeds.' });
add(us, 'diploma-11x14', 'Diploma, 11 × 14 in', 11, 14, { ...CERT, status: 'convention', source: 'Print practice', notes: '200–300 g/m². Also 8.5 × 11 in.', aka: ['diploma', 'certificate'] });
const MENU = { ...ST, aka: ['menu', 'restaurant'] };
add(iso, 'menu-a4', 'Menu, A4', 210, 297, { ...MENU, status: 'convention', source: 'ISO 216', notes: 'Laminated or synthetic stock lasts.' });
add(iso, 'menu-a3-folded', 'Menu, A3 folded to A4 (open size)', 420, 297, { ...MENU, status: 'convention', source: 'ISO 216', notes: 'Supply as reader spreads.' });
add(us, 'menu-legal', 'Menu, US Legal', 8.5, 14, { ...MENU, status: 'convention', source: 'ANSI' });
add(us, 'menu-11x17-folded', 'Menu, 11 × 17 in folded to Letter (open size)', 17, 11, { ...MENU, status: 'convention', source: 'ANSI' });
add(us, 'ticket-stub', 'Event ticket with stub', 5.5, 2, { ...ST, status: 'convention', source: 'Print practice', notes: 'Keep type clear of the perforation; 250–350 g/m²; numbering is a separate pass.', aka: ['ticket'] });
add(iso, 'ticket-id1', 'Card ticket, ID-1', 85.6, 53.98, { ...ST, safe: 3, status: 'documented', source: 'ISO/IEC 7810', notes: 'Credit-card size; fits card holders and wallets.', aka: ['ticket', 'badge', 'pass'] });
add(iso, 'calendar-a3', 'Wall calendar, A3', 297, 420, { ...ST, status: 'convention', source: 'Print practice', notes: 'Leave room at the top for the punch and wire. Grain parallel to the binding. 150–250 g/m² silk.', aka: ['calendar'] });
add(us, 'calendar-us-wall', 'Wall calendar, 11 × 8.5 in (opens to 11 × 17 in)', 11, 8.5, { ...ST, status: 'convention', source: 'Print practice', notes: 'Wire-o bound; leave room for the punch.', aka: ['calendar'] });
add(iso, 'cv-a4', 'CV or résumé, A4', 210, 297, { ...ST, bleed: 0, safe: null, colour: 'CMYK', file: 'PDF with live text (screen readers and applicant-tracking systems read it)', status: 'convention', source: 'ISO 216; Practical Typography', notes: 'No bleed. Margins about 15–25 mm (convention). Body 10–12 pt.', aka: ['cv', 'resume'] });
add(us, 'cv-letter', 'CV or résumé, US Letter', 8.5, 11, { ...ST, bleed: 0, safe: null, colour: 'CMYK', file: 'PDF with live text (screen readers and applicant-tracking systems read it)', status: 'convention', source: 'ANSI; Practical Typography', notes: 'No bleed. Body 10–12 pt.', aka: ['cv', 'resume'] });

// ---------------------------------------------------------------- posters and flyers
const P = { group: 'poster', dpi: 150, aka: ['poster'] };
const PS = 'papersizes.org, poster sizes';
add(iso, 'poster-2a0', 'Poster, 2A0', 1189, 1682, { ...P, safe: 10, status: 'convention', source: PS, notes: 'Twice A0. 100–150 ppi at final size is common for viewing from metres away (convention, ask the printer).' });
add(us, 'poster-18x24', 'Poster, US 18 × 24 in', 18, 24, { ...P, safe: 0.5, status: 'convention', source: PS, notes: 'One of the two most popular US poster sizes. Ratio 3:4, not the same as 24 × 36.' });
add(us, 'poster-24x36', 'Poster, US 24 × 36 in', 24, 36, { ...P, safe: 0.5, status: 'convention', source: PS, notes: 'Arch D. Ratio 2:3: a series at 18 × 24 needs a second layout.' });
for (const [id, name, w, h, notes] of [
  ['poster-one-sheet', 'Film poster, US one sheet', 27, 40, '27 × 41 in before the 1980s.'],
  ['poster-half-sheet', 'Film poster, US half sheet', 22, 28, ''],
  ['poster-insert', 'Film poster, US insert', 14, 36, ''],
  ['poster-window-card', 'Film poster, US window card', 14, 22, ''],
  ['poster-lobby-card', 'Film poster, US lobby card', 11, 14, ''],
  ['poster-three-sheet', 'Film poster, US three sheet', 41, 81, ''],
  ['poster-six-sheet', 'Film poster, US six sheet', 81, 81, ''],
  ['poster-30x40', 'Film poster, US 30 × 40 in', 30, 40, ''],
  ['poster-40x60', 'Film poster, US 40 × 60 in', 40, 60, ''],
]) add(us, id, name, w, h, { ...P, safe: 0.5, status: 'convention', source: PS, notes: `${notes} Film sizes are trade conventions.`.trim(), aka: ['poster', 'film', 'movie'] });
add(iso, 'poster-uk-double-crown', 'Poster, UK double crown', 508, 762, { ...P, safe: 10, status: 'convention', source: PS, notes: '20 × 30 in.' });
add(iso, 'poster-uk-quad', 'Film poster, UK quad (landscape)', 1016, 762, { ...P, safe: 10, status: 'convention', source: PS, notes: '40 × 30 in, the British cinema poster.', aka: ['poster', 'film', 'movie', 'quad'] });
for (const [id, name, w, h] of [
  ['poster-fr-petite', 'Poster, France petite', 400, 600], ['poster-fr-moyenne', 'Poster, France moyenne', 600, 800],
  ['poster-fr-pantalon', 'Poster, France pantalon', 600, 1600], ['poster-fr-demi-grande', 'Poster, France demi-grande', 800, 1200],
  ['poster-fr-grande', 'Poster, France grande', 1200, 1600], ['poster-fr-double-grande', 'Poster, France double grande', 1600, 2400],
  ['poster-it-un-foglio', 'Poster, Italy un foglio', 700, 1000], ['poster-it-due-fogli', 'Poster, Italy due fogli', 1000, 1400],
  ['poster-it-locandina', 'Poster, Italy locandina', 330, 700],
]) add(iso, id, name, w, h, { ...P, safe: 10, status: 'convention', source: PS, notes: 'Trade size; confirm with the printer or site.' });
add(us, 'poster-au-daybill', 'Film poster, Australian daybill', 26, 30, { ...P, safe: 0.5, status: 'convention', source: PS, notes: 'Trade size.' });
add(us, 'poster-conference-48x36', 'Academic conference poster, 48 × 36 in', 48, 36, { ...P, bleed: 0, safe: 1, status: 'varies', source: 'Conference practice', notes: 'A0 portrait is the usual alternative. The conference sets the size and orientation: check its call.', aka: ['poster', 'conference', 'academic', 'research'] });
add(iso, 'flyer-dl', 'Flyer, DL (one third of A4)', 99, 210, { group: 'poster', safe: 5, status: 'convention', source: 'Computed from ISO 216; ISO 269', notes: 'Racks and envelope inserts; fits a DL envelope. 130–170 g/m².', aka: ['flyer', 'leaflet', 'rack card', 'dl'] });
const OOH = { group: 'poster', bleed: null, safe: null, dpi: null, file: 'As the media owner\'s spec sheet asks', aka: ['billboard', 'out of home', 'ooh', 'outdoor', 'poster'] };
const BB = 'papersizes.org, billboard sizes';
add(iso, 'ooh-uk-6-sheet', 'UK 6-sheet (bus shelter, street furniture)', 1200, 1800, { ...OOH, safe: { top: 45, right: 30, bottom: 45, left: 30 }, status: 'convention', source: BB, notes: 'Visible area about 1140 × 1710 mm; safe assumes it is centred. Get the frame spec from the site owner.', aka: [...OOH.aka, 'bus shelter', 'adshel'] });
add(iso, 'ooh-uk-4-sheet', 'UK 4-sheet', 1020, 1520, { ...OOH, status: 'convention', source: BB, notes: '40 × 60 in.' });
add(iso, 'ooh-uk-12-sheet', 'UK 12-sheet', 3050, 1520, { ...OOH, status: 'convention', source: BB });
add(iso, 'ooh-uk-16-sheet', 'UK 16-sheet', 2030, 3050, { ...OOH, status: 'convention', source: BB });
add(iso, 'ooh-uk-32-sheet', 'UK 32-sheet', 4060, 3050, { ...OOH, status: 'convention', source: BB });
add(iso, 'ooh-uk-48-sheet', 'UK 48-sheet billboard', 6100, 3050, { ...OOH, status: 'convention', source: BB, notes: '240 × 120 in.' });
add(iso, 'ooh-uk-64-sheet', 'UK 64-sheet billboard', 8130, 3050, { ...OOH, status: 'convention', source: BB });
add(iso, 'ooh-uk-96-sheet', 'UK 96-sheet billboard', 12190, 3050, { ...OOH, status: 'convention', source: BB, notes: '480 × 120 in.' });
add(iso, 'ooh-fr-abribus', 'France Abribus 2 m², portrait', 1191, 1756, { ...OOH, safe: 3, status: 'convention', source: BB, notes: 'Portrait, about 120 × 176 cm (Adintime, reported). papersizes.org lists it as 1756 × 1191 mm with a visible area of 1750 × 1185 mm. Confirm with the operator.', aka: [...OOH.aka, 'bus shelter', 'abribus'] });
add(us, 'ooh-us-bulletin', 'US bulletin billboard, 14 × 48 ft', 576, 168, { ...OOH, status: 'documented', source: 'Lamar', notes: 'Extensions up to 5 ft top, 2 ft side, 1 ft bottom. Static bulletins are built at 1/2 in = 1 ft at 300 ppi (Lamar spec sheet, search summary). Seven to nine words at most (Lamar).', aka: [...OOH.aka, 'bulletin'] });
add(us, 'ooh-us-30-sheet', 'US 30-sheet poster, 10 ft 6 in × 22 ft 9 in', 273, 126, { ...OOH, status: 'documented', source: 'Lamar', notes: 'papersizes.org lists 272 × 125 in: use the media owner\'s template.' });
add(us, 'ooh-us-8-sheet', 'US 8-sheet (junior) poster, 6 × 12 ft', 144, 72, { ...OOH, status: 'reported', source: 'AdQuick', notes: 'papersizes.org lists 132 × 60 in: use the media owner\'s template.', aka: [...OOH.aka, 'junior'] });

// ---------------------------------------------------------------- signage
const SG = { group: 'signage', medium: 'physical', dpi: 150, aka: ['roll-up', 'rollup', 'pull-up', 'banner', 'retractable'] };
const RU = 'Supplier templates (Sinalite, Vistaprint, Helloprint)';
add(us, 'rollup-us', 'Roll-up banner, US 33 × 81 in', 33, 81, { ...SG, safe: { top: 0.25, right: 0.125, bottom: 6, left: 0.125 }, status: 'convention', source: RU, notes: 'The cassette hides the bottom: 3 in (Sinalite) to 6 in (Helloprint). Key message above about 1.2 m from the floor. Use the stand maker\'s template.' });
add(us, 'rollup-us-wide', 'Roll-up banner, wide 47 × 81 in', 47, 81, { ...SG, safe: { top: 0.25, right: 0.125, bottom: 6, left: 0.125 }, status: 'convention', source: 'Vistaprint', notes: 'Bottom 3–6 in hidden by the cassette (varies by stand).' });
add(us, 'rollup-us-narrow', 'Roll-up banner, narrow 24 × 81 in', 24, 81, { ...SG, safe: { top: 0.25, right: 0.125, bottom: 6, left: 0.125 }, status: 'convention', source: 'Vistaprint', notes: 'Bottom 3–6 in hidden by the cassette (varies by stand).' });
add(iso, 'rollup-metric', 'Roll-up banner, 850 × 2000 mm', 850, 2000, { ...SG, safe: { top: 5, right: 5, bottom: 150, left: 5 }, status: 'convention', source: 'Supplier templates (Canva and others)', notes: 'Bottom 75–150 mm hidden by the cassette (varies by stand). Bleed 3–5 mm by supplier.' });
add(us, 'trade-show-backwall-10x10', 'Trade-show back wall graphic, 10 × 10 ft booth', 96, 96, { ...SG, safe: null, bleed: null, status: 'reported', source: 'Supplier pages (search summary)', notes: 'Most shows cap inline back walls at 8 ft high. Use the frame maker\'s template and the show\'s exhibitor kit. Key message in the top third: tables and people hide the rest.', aka: ['trade show', 'booth', 'exhibition', 'backwall'] });

// ---------------------------------------------------------------- editorial
const ED = { group: 'editorial' };
const FOLD = 'Smartpress folds';
add(iso, 'brochure-a4-trifold', 'Brochure, A4 tri-fold to DL (open size)', 297, 210, { ...ED, status: 'convention', source: 'Tradeprint; Smartpress', notes: 'The tuck-in panel is narrower so it closes flat; keep type off the folds.', aka: ['brochure', 'leaflet', 'trifold'] });
add(us, 'brochure-letter-trifold', 'Brochure, Letter tri-fold (open size)', 11, 8.5, { ...ED, status: 'convention', source: FOLD, notes: 'Panels 3.6875 / 3.6875 / 3.625 in: the tuck-in is 1/16 in shorter. 100 lb text or 80 lb cover. Keep 0.125 in off the folds.', aka: ['brochure', 'leaflet', 'trifold'] });
add(us, 'brochure-letter-z-fold', 'Brochure, Letter Z-fold (open size)', 11, 8.5, { ...ED, status: 'convention', source: FOLD, notes: 'Three equal panels of 3.667 in; panels do not nest.', aka: ['brochure', 'leaflet', 'z-fold'] });
add(us, 'brochure-letter-gate-fold', 'Brochure, Letter gate fold (open size)', 11, 8.5, { ...ED, status: 'convention', source: FOLD, notes: 'Panels 2.75 / 5.5 / 2.75 in; closed gate panels 1/16 in shorter. 80 lb cover.', aka: ['brochure', 'gate fold'] });
add(us, 'brochure-roll-fold', 'Brochure, roll fold (open size)', 14, 8.5, { ...ED, status: 'convention', source: FOLD, notes: 'Width ÷ 4; inner panels progressively smaller (outer +0.0625 in, next −0.09375 in, smallest a further −0.0625 in).', aka: ['brochure', 'roll fold'] });
add(us, 'brochure-double-parallel', 'Brochure, double parallel fold (open size)', 14, 8.5, { ...ED, status: 'convention', source: FOLD, notes: 'Width ÷ 4; outer +0.03125 in, inner = outer − 0.0625 in. 100 lb coated text.', aka: ['brochure', 'double parallel'] });
add(iso, 'brochure-a4-bifold', 'Brochure, A4 folded to A5 (open size)', 297, 210, { ...ED, status: 'convention', source: 'Tradeprint', notes: 'Supply reader spreads 4|1 and 2|3.', aka: ['brochure', 'bifold', 'leaflet'] });
add(iso, 'brochure-a3-bifold', 'Brochure, A3 folded to A4 (open size)', 420, 297, { ...ED, status: 'convention', source: 'Tradeprint', notes: 'Score heavy stock before folding.', aka: ['brochure', 'bifold'] });
add(us, 'brochure-tabloid-bifold', 'Brochure, Tabloid folded to Letter (open size)', 17, 11, { ...ED, status: 'convention', source: 'ANSI', aka: ['brochure', 'bifold'] });
const KDP = { ...ED, bleed: { top: 0.125, right: 0.125, bottom: 0.125, left: 0 }, safe: 0.375, colour: 'CMYK', status: 'documented', source: 'Amazon KDP', file: 'Interior PDF, fonts embedded; cover a single PDF (back, spine, front), no crop marks', aka: ['book', 'paperback', 'kdp', 'trim'] };
const kdpNote = 'Interior bleed on three edges only, never the spine (left value is the gutter side of a right-hand page). Gutter by page count: 0.375 in (24–150 pp) to 0.875 in (701–828 pp); outer margins 0.375 in with bleed, 0.25 in without. Spine width per page: white 0.002252 in, cream 0.0025 in.';
for (const [w, h, hc] of [[5, 8], [5.06, 7.81], [5.25, 8], [5.5, 8.5, 1], [6, 9, 1], [6.14, 9.21, 1], [6.69, 9.61], [7, 10, 1], [7.44, 9.69], [7.5, 9.25], [8, 10], [8.25, 6], [8.25, 8.25], [8.5, 8.5], [8.5, 11], [8.27, 11.69]]) {
  const id = `book-kdp-${String(w).replace('.', '-')}x${String(h).replace('.', '-')}`;
  add(us, id, `Book trim, ${w} × ${h} in (KDP${hc ? ', paperback and hardcover' : ' paperback'})`, w, h, { ...KDP, notes: kdpNote });
}
add(us, 'book-kdp-8-25x11', 'Book trim, 8.25 × 11 in (KDP hardcover)', 8.25, 11, { ...KDP, notes: kdpNote });
for (const [id, name, w, h] of [['book-uk-a-format', 'Book, UK A-format paperback', 110, 178], ['book-uk-b-format', 'Book, UK B-format paperback', 129, 198], ['book-demy', 'Book, Demy', 138, 216], ['book-royal', 'Book, Royal', 156, 234]]) {
  add(iso, id, name, w, h, { ...ED, bleed: 3, safe: null, colour: 'CMYK', status: 'convention', source: 'Publishing practice', notes: 'Trade convention; the printer sets margins and gutter.', aka: ['book', 'paperback'] });
}
add(iso, 'magazine-a4', 'Magazine, A4', 210, 297, { ...ED, status: 'documented', source: 'ISO 216', notes: 'Allow for creep on saddle-stitched issues. Coated stock: FOGRA39 or FOGRA51 conditions.', aka: ['magazine'] });
add(us, 'magazine-us', 'Magazine, US common trim', 8.375, 10.875, { ...ED, status: 'varies', source: 'Publishing practice', notes: 'Trim varies by title (8 × 10.875 in is also common): get the publication\'s spec.', aka: ['magazine'] });
const NP = { ...ED, bleed: null, safe: null, dpi: 200, status: 'convention', source: 'Wikipedia, Newspaper format', file: 'PDF to the newspaper\'s spec', aka: ['newspaper'] };
add(iso, 'newspaper-broadsheet', 'Newspaper, broadsheet', 597, 749, { ...NP, notes: 'Printed area is smaller and many broadsheets are web cut narrower. Newsprint: CRPC1 or CRPC2.' });
add(iso, 'newspaper-nordic', 'Newspaper, Nordic', 400, 570, { ...NP });
add(iso, 'newspaper-berliner', 'Newspaper, Berliner', 315, 470, { ...NP, notes: 'The Guardian\'s printed area was 287 × 443 mm.' });
add(iso, 'newspaper-tabloid', 'Newspaper, tabloid', 280, 430, { ...NP, notes: 'About 11 × 17 in.' });

// ---------------------------------------------------------------- merch
const M = { group: 'merch', medium: 'physical', bleed: 0, safe: null, dpi: 150, colour: 'sRGB', status: 'documented', source: 'Printful', file: 'PNG with transparent background, sRGB; max 200 MB and 20,000 × 20,000 px', aka: ['t-shirt', 'tshirt', 'tee', 'apparel', 'merch', 'dtg'] };
add(us, 'tshirt-dtg', 'T-shirt print area, direct to garment', 12, 16, { ...M, notes: '150 ppi at print size, never under 150 or over 600. Semi-transparent pixels become halftones; dark garments get a white underbase.' });
add(us, 'tshirt-dtg-large', 'T-shirt print area, large DTG', 15, 18, { ...M, notes: 'On select DTG products only.' });

// ---------------------------------------------------------------- slides
const SL = { group: 'slides', file: 'PPTX, KEY or PDF; export PNG at the pixel size', aka: ['slide', 'deck', 'presentation', 'powerpoint'] };
const SLS = 'Microsoft Support';
const fivePct = (w, h) => ({ top: +(h * 0.05).toFixed(3), right: +(w * 0.05).toFixed(3), bottom: +(h * 0.05).toFixed(3), left: +(w * 0.05).toFixed(3) });
add(px, 'slide-16-9', 'Slide, 16:9 (1920 × 1080 px)', 1920, 1080, { ...SL, safe: fivePct(1920, 1080), status: 'documented', source: SLS, notes: 'Export size for PowerPoint Widescreen (13.333 × 7.5 in at 144 px per inch). Safe is a 5% edge margin (convention): projectors overscan and video calls crop.' });
add(px, 'slide-16-9-powerpoint', 'Slide, PowerPoint Widescreen 16:9 (13.333 × 7.5 in)', 13.333, 7.5, { ...SL, unit: 'in', ppi: 144, safe: fivePct(13.333, 7.5), status: 'documented', source: SLS, notes: 'PowerPoint\'s default. 1 pt equals 2 px at 1920 × 1080. Safe 5% (convention).' });
add(px, 'slide-16-9-onscreen', 'Slide, On-screen Show 16:9 (10 × 5.625 in)', 10, 5.625, { ...SL, unit: 'in', ppi: 192, safe: fivePct(10, 5.625), status: 'documented', source: SLS, notes: 'Google Slides uses this size (reported). The same point size is larger here than on 13.333 in: scale type by slide height when moving decks.', aka: [...SL.aka, 'google slides'] });
add(px, 'slide-4-3', 'Slide, 4:3 (1440 × 1080 px)', 1440, 1080, { ...SL, safe: fivePct(1440, 1080), status: 'documented', source: SLS, notes: 'On-screen Show 4:3 is 10 × 7.5 in. Use 4:3 only when the room\'s projector is known to be 4:3.' });
add(px, 'slide-4-3-1024', 'Slide, 4:3 (1024 × 768 px)', 1024, 768, { ...SL, safe: fivePct(1024, 768), status: 'documented', source: SLS, notes: 'Lower-resolution 4:3 export.' });
add(px, 'slide-4-3-in', 'Slide, On-screen Show 4:3 (10 × 7.5 in)', 10, 7.5, { ...SL, unit: 'in', ppi: 144, safe: fivePct(10, 7.5), status: 'documented', source: SLS });
add(px, 'slide-16-10', 'Slide, 16:10 (1920 × 1200 px)', 1920, 1200, { ...SL, safe: fivePct(1920, 1200), status: 'documented', source: SLS, notes: 'On-screen Show 16:10 is 10 × 6.25 in.' });
add(px, 'slide-16-10-in', 'Slide, On-screen Show 16:10 (10 × 6.25 in)', 10, 6.25, { ...SL, unit: 'in', ppi: 192, safe: fivePct(10, 6.25), status: 'documented', source: SLS });
add(px, 'slide-a4', 'Slide, A4 paper (10.833 × 7.5 in)', 10.833, 7.5, { ...SL, unit: 'in', safe: fivePct(10.833, 7.5), status: 'documented', source: SLS, notes: 'For decks that will be printed on A4.' });
add(px, 'slide-keynote-wide', 'Slide, Keynote Wide (1920 × 1080)', 1920, 1080, { ...SL, safe: fivePct(1920, 1080), status: 'reported', source: 'Keynote default (not confirmed from Apple)', notes: 'Keynote sets size in points: 1 pt equals 1 px here.', aka: [...SL.aka, 'keynote'] });

// ---------------------------------------------------------------- social
const SO = { group: 'social' };
const META = 'Meta Ads Guide';
const story = (w, h) => ({ top: +(h * 0.14).toFixed(1), right: +(w * 0.06).toFixed(1), bottom: +(h * 0.35).toFixed(1), left: +(w * 0.06).toFixed(1) });
const IG = ['instagram', 'ig'];
add(px, 'instagram-feed-portrait', 'Instagram feed post, portrait 4:5', 1080, 1350, { ...SO, status: 'reported', source: 'Instagram Help (search extract)', file: 'JPG or PNG', notes: 'Widths 320–1080 kept; ratios 1.91:1 to 4:5, others cropped. The profile grid shows a 3:4 crop (reported since 2025): keep the subject central.', aka: [...IG, 'post', 'feed', 'portrait'] });
add(px, 'instagram-feed-square', 'Instagram feed post, square', 1080, 1080, { ...SO, status: 'reported', source: 'Instagram Help (search extract)', file: 'JPG or PNG', aka: [...IG, 'post', 'feed', 'square'] });
add(px, 'instagram-feed-landscape', 'Instagram feed post, landscape 1.91:1', 1080, 566, { ...SO, status: 'reported', source: 'Instagram Help (search extract)', file: 'JPG or PNG', notes: 'The widest ratio Instagram keeps.', aka: [...IG, 'post', 'feed', 'landscape'] });
add(px, 'instagram-feed-3x4', 'Instagram feed post, 3:4', 1080, 1440, { ...SO, status: 'reported', source: 'Third-party guides', file: 'JPG', notes: 'Matches the 3:4 profile grid reported since 2025 (not confirmed by Instagram).', aka: [...IG, 'post', 'feed', 'grid'] });
add(px, 'instagram-feed-ad', 'Instagram feed image ad, 4:5', 1440, 1800, { ...SO, status: 'documented', source: META, file: 'JPG or PNG; 30 MB; min width 500 px', notes: 'Ratios 1.91:1 to 4:5 (±1%). Carousel cards follow the first card.', aka: [...IG, 'ad', 'feed', 'carousel'] });
add(px, 'instagram-feed-ad-square', 'Instagram feed image ad, square', 1440, 1440, { ...SO, status: 'documented', source: META, file: 'JPG or PNG; 30 MB', notes: 'Size derived from the recommended 1440 px width.', aka: [...IG, 'ad', 'feed'] });
add(px, 'instagram-feed-ad-landscape', 'Instagram feed image ad, 1.91:1', 1440, 754, { ...SO, status: 'documented', source: META, file: 'JPG or PNG; 30 MB', notes: 'The widest ratio allowed; size derived from the 1440 px width.', aka: [...IG, 'ad', 'feed'] });
add(vid, 'instagram-story-ad', 'Instagram Stories video ad, 9:16', 1440, 2560, { ...SO, safe: story(1440, 2560), status: 'documented', source: META, file: 'MP4, MOV or GIF; 4 GB; 1 s to 60 min; split into cards from 16 s', notes: 'Keep 14% top, 35% bottom and 6% each side free of text and logos. Ratio tolerance ±1%. Captions recommended.', aka: [...IG, 'story', 'stories', 'ad', 'vertical'] });
add(px, 'instagram-story-image', 'Instagram Stories image, 9:16', 1440, 2560, { ...SO, safe: story(1440, 2560), status: 'reported', source: 'Meta Ads Guide (video page; image size not confirmed)', file: 'JPG or PNG', notes: 'Keep 14% top, 35% bottom and 6% each side free of text and logos.', aka: [...IG, 'story', 'stories', 'vertical'] });
add(vid, 'instagram-reels-ad', 'Instagram Reels video ad, 9:16', 1440, 2560, { ...SO, safe: story(1440, 2560), status: 'documented', source: META, file: 'MP4 or MOV; 4 GB; up to 15 min; min width 500 px (250 px under 30 s)', notes: 'Keep 14% top, 35% bottom and 6% each side free of text and logos.', aka: [...IG, 'reel', 'reels', 'ad', 'vertical'] });
const FB = ['facebook', 'fb', 'meta'];
add(px, 'facebook-feed-ad', 'Facebook feed image ad, 4:5', 1440, 1800, { ...SO, status: 'documented', source: META, file: 'JPG or PNG; 30 MB; min 600 × 750', notes: 'Ratio tolerance ±3%. The footer may be hidden.', aka: [...FB, 'ad', 'feed'] });
add(vid, 'facebook-feed-video-ad', 'Facebook feed video ad, 4:5', 1440, 1800, { ...SO, status: 'documented', source: META, file: 'MP4, MOV or GIF; 4 GB; 1 s to 241 min; H.264, AAC 128 kbps or more', notes: 'Fixed frame rate. Captions recommended.', aka: [...FB, 'ad', 'video'] });
add(px, 'facebook-cover', 'Facebook Page cover', 851, 315, { ...SO, status: 'documented', source: 'Facebook Help 125379114252045', file: 'sRGB JPG under 100 KB loads fastest; min 400 × 150', notes: 'Cropped differently on computers and phones: keep everything that matters in the centre.', aka: [...FB, 'cover', 'banner', 'header'] });
const LI = ['linkedin'];
const LIP = 'LinkedIn Help a563309';
add(px, 'linkedin-company-logo', 'LinkedIn company logo', 400, 400, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG; 3 MB; min 268 × 268', aka: [...LI, 'logo', 'profile'] });
add(px, 'linkedin-company-cover', 'LinkedIn company page cover', 1512, 256, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG; 3 MB', notes: 'Keep detail off the edges, especially lower right.', aka: [...LI, 'cover', 'banner'] });
add(px, 'linkedin-career-main', 'LinkedIn career page main image', 1128, 376, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG; 3 MB', aka: [...LI, 'career'] });
add(px, 'linkedin-career-module', 'LinkedIn career page custom module', 502, 282, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG; 3 MB', aka: [...LI, 'career'] });
add(px, 'linkedin-career-photo', 'LinkedIn career page company photo', 900, 600, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG; 3 MB; min 264 × 176', aka: [...LI, 'career'] });
add(px, 'linkedin-link-image', 'LinkedIn link post image', 1200, 627, { ...SO, status: 'documented', source: LIP, file: 'PNG or JPEG', notes: 'Under 200 px wide shows as a small thumbnail.', aka: [...LI, 'link', 'preview', 'og'] });
add(px, 'linkedin-profile-background', 'LinkedIn profile background', 1584, 396, { ...SO, status: 'reported', source: 'LinkedIn Help a568217 (search extract)', file: 'JPG or PNG; under 8 MB', notes: 'The profile photo overlaps the lower left.', aka: [...LI, 'banner', 'cover', 'header'] });
const X = ['x', 'twitter'];
add(px, 'x-header', 'X header', 1500, 500, { ...SO, status: 'reported', source: 'X Help (search extract)', file: 'JPEG, GIF or PNG; under 2 MB', notes: 'May be cropped; the profile photo overlaps the lower left.', aka: [...X, 'banner', 'cover'] });
add(px, 'x-profile', 'X profile photo', 400, 400, { ...SO, status: 'reported', source: 'X Help (search extract)', file: 'JPEG, GIF or PNG; under 2 MB', notes: 'Shown as a circle.', aka: [...X, 'avatar'] });
add(px, 'x-gif', 'X animated GIF, largest recommended', 1280, 1080, { ...SO, status: 'documented', source: 'X API media best practices', file: 'GIF; 15 MB web, 5 MB mobile; 350 frames or fewer', notes: 'A muted looping MP4 is usually far smaller (convention).', aka: [...X, 'gif'] });
const XV = { ...SO, status: 'documented', source: 'X API media best practices', file: 'MP4, H.264 and AAC; 8 GB, 20 min (Premium 16 GB, 125 min)', fps: [30, 60], notes: 'Ratios 1:3 to 3:1; 30 or 60 fps, at most 60.', aka: [...X, 'video'] };
add(vid, 'x-video-landscape', 'X video, landscape', 1280, 720, XV);
add(vid, 'x-video-portrait', 'X video, portrait', 720, 1280, XV);
add(vid, 'x-video-square', 'X video, square', 720, 720, XV);
add(vid, 'tiktok-in-feed-ad', 'TikTok in-feed video ad, 9:16', 1080, 1920, { ...SO, status: 'reported', source: 'TikTok Ads Help (search extract)', file: 'MP4, MOV, MPEG or AVI; 500 MB; auction in-feed up to 10 min, reservation in-feed 5–60 s (9–15 s suggested)', notes: 'Min 540 × 960; 1:1 and 16:9 accepted. Safe zone: use TikTok\'s downloadable templates (the right rail and caption block cover the frame).', aka: ['tiktok', 'ad', 'vertical', 'video'] });
const YT = ['youtube', 'yt'];
add(px, 'youtube-thumbnail', 'YouTube video thumbnail', 3840, 2160, { ...SO, status: 'documented', source: 'YouTube Help 72431', file: 'JPG or PNG; 50 MB; min width 640 px', notes: 'A vertical video needs a 9:16 thumbnail: a 16:9 one is replaced by an auto-generated 4:5 thumbnail on home, explore and subscription pages. The duration badge covers the lower right (convention). Test at the size it is seen in search.', aka: [...YT, 'thumbnail', 'thumb'] });
add(px, 'youtube-shorts-thumbnail', 'YouTube Shorts thumbnail', 2160, 3840, { ...SO, status: 'documented', source: 'YouTube Help 72431', file: 'JPG or PNG; 50 MB; min height 640 px', aka: [...YT, 'shorts', 'thumbnail'] });
add(px, 'youtube-banner', 'YouTube channel banner', 2560, 1440, { ...SO, safe: { top: 551, right: 662.5, bottom: 551, left: 662.5 }, status: 'documented', source: 'YouTube Help 10456525', file: '6 MB; min 2048 × 1152', notes: 'Only the centre 1235 × 338 is safe on every device.', aka: [...YT, 'banner', 'channel art', 'cover'] });
add(px, 'youtube-profile', 'YouTube profile picture (render size)', 98, 98, { ...SO, status: 'documented', source: 'YouTube Help 10456525', file: 'JPG, static GIF, BMP or PNG; 15 MB', notes: 'Renders at 98 × 98 px in a circle; upload larger. Test the mark at 32 px (estimate).', aka: [...YT, 'avatar', 'profile'] });
add(px, 'youtube-watermark', 'YouTube video watermark', 150, 150, { ...SO, status: 'documented', source: 'YouTube Help 10456525', file: 'Under 1 MB', notes: 'Minimum size.', aka: [...YT, 'watermark'] });
add(vid, 'youtube-shorts', 'YouTube Shorts', 1080, 1920, { ...SO, status: 'documented', source: 'YouTube Help 10059070', file: 'Up to 3 min; max 1080p', notes: 'Title and buttons cover the bottom (convention).', aka: [...YT, 'shorts', 'vertical', 'video'] });
const PIN = ['pinterest', 'pin'];
const PINS = 'Pinterest Help, product specs';
add(px, 'pinterest-pin', 'Pinterest standard Pin', 1000, 1500, { ...SO, status: 'documented', source: PINS, file: 'PNG or JPEG; 20 MB desktop, 32 MB app', notes: 'Taller than 2:3 may be cut.', aka: PIN });
add(vid, 'pinterest-video-pin', 'Pinterest video Pin, 9:16', 1080, 1920, { ...SO, status: 'documented', source: PINS, file: 'MP4, MOV or M4V; 2 GB; 4 s to 15 min', notes: 'Ratios 1:2 to 1.91:1; 1:1, 2:3, 4:5 and 9:16 recommended.', aka: [...PIN, 'video'] });
add(vid, 'pinterest-max-width-video', 'Pinterest max-width video', 1920, 1080, { ...SO, status: 'documented', source: PINS, file: '2 GB; 4 s to 15 min', notes: '1:1 or wider.', aka: [...PIN, 'video'] });
add(px, 'pinterest-carousel-square', 'Pinterest carousel card, square', 1000, 1000, { ...SO, status: 'documented', source: PINS, file: 'PNG or JPEG; 20 MB each; 2–5 cards', notes: 'Cards may also be 1000 × 1500.', aka: [...PIN, 'carousel'] });
add(px, 'pinterest-collections-hero', 'Pinterest collections hero', 1000, 1500, { ...SO, status: 'documented', source: PINS, file: 'PNG or JPEG; 10 MB', notes: '1:1 also accepted.', aka: [...PIN, 'collections'] });
add(px, 'pinterest-full-bleed', 'Pinterest full-bleed media, 9:16', 1080, 1920, { ...SO, safe: { top: 270, right: 195, bottom: 440, left: 65 }, status: 'documented', source: PINS, file: 'Images BMP, JPEG, PNG, TIFF or WEBP; video up to 5 min, 2 GB app, 100 MB web', aka: [...PIN, 'idea', 'vertical', 'story'] });
add(vid, 'threads-video', 'Threads video post', 1080, 1920, { ...SO, status: 'documented', source: 'Threads API', file: 'MOV or MP4; H.264 or HEVC; 1 GB; up to 5 min; 23–60 fps; max 1920 px wide', notes: '9:16 recommended to avoid cropping. Images: at least 320 px wide, up to 4096 × 4096, 8 MB, converted to sRGB. Carousels 2–20 items.', aka: ['threads', 'video', 'vertical'] });
add(px, 'snapchat-full-screen-ad', 'Snapchat full-screen ad', 1080, 1920, { ...SO, safe: { top: 150, right: 0, bottom: 150, left: 0 }, status: 'reported', source: 'Third-party guides (Snap page 404)', file: 'Video MP4 or MOV, 1 GB, 3–180 s; image JPG or PNG, 5 MB (reported)', aka: ['snapchat', 'snap', 'ad', 'vertical', 'story'] });
add(px, 'snapchat-full-screen-ad-app-install', 'Snapchat full-screen ad with App Install', 1080, 1920, { ...SO, safe: { top: 150, right: 0, bottom: 330, left: 0 }, status: 'reported', source: 'Third-party guides (Snap page 404)', file: 'As the full-screen ad', aka: ['snapchat', 'snap', 'ad', 'vertical'] });
add(vid, 'whatsapp-status', 'WhatsApp Status, full-screen vertical', 1080, 1920, { ...SO, status: 'convention', source: 'WhatsApp Help (search extract)', file: 'Video up to 90 s; 3GP or MPEG-4', notes: 'Size is practice; WhatsApp states the duration. Status disappears after 24 h.', aka: ['whatsapp', 'status', 'story', 'vertical'] });

// ---------------------------------------------------------------- video
const VI = { group: 'video' };
const YTU = { ...VI, status: 'documented', source: 'YouTube Help 1722171', fps: [24, 25, 30, 48, 50, 60] };
const ytFile = (std, hfr) => `MP4 (moov at the front), H.264 High, AAC-LC 48 kHz; SDR ${std} Mbps at 24–30 fps, ${hfr} Mbps at 48–60 fps`;
add(vid, 'youtube-upload-720p', 'YouTube upload, 720p', 1280, 720, { ...YTU, file: ytFile('5', '7.5'), notes: 'Width computed for 16:9. Upload at the frame rate recorded; deinterlace first.', aka: [...YT, 'upload', '720p', 'hd'] });
add(vid, 'youtube-upload-1080p', 'YouTube upload, 1080p', 1920, 1080, { ...YTU, file: ytFile('8', '12'), notes: 'Upload at the frame rate recorded; deinterlace first (1080i60 becomes 1080p30).', aka: [...YT, 'upload', '1080p', 'full hd'] });
add(vid, 'youtube-upload-1440p', 'YouTube upload, 1440p', 2560, 1440, { ...YTU, file: ytFile('16', '24'), notes: 'Width computed for 16:9.', aka: [...YT, 'upload', '1440p', '2k'] });
add(vid, 'youtube-upload-4k', 'YouTube upload, 2160p (4K)', 3840, 2160, { ...YTU, file: ytFile('35–45', '53–68'), aka: [...YT, 'upload', '2160p', '4k', 'uhd'] });
add(vid, 'youtube-upload-8k', 'YouTube upload, 8K', 7680, 4320, { ...YTU, file: ytFile('80–160', '120–240'), notes: 'Width and height computed for 16:9 (matches ITU-R BT.2020).', aka: [...YT, 'upload', '8k'] });
add(vid, 'video-1080p', 'Video, HD 1080p (ITU-R BT.709)', 1920, 1080, { ...VI, status: 'documented', source: 'ITU-R BT.709', fps: [23.976, 24, 25, 29.97, 30, 50, 59.94, 60], file: 'Delivery: H.264 High, 4:2:0, progressive, AAC 48 kHz (common denominator, convention)', notes: '2,073,600 pixels, square pixels. 30 fps for screen recordings, 60 for fast interface motion (convention).', aka: ['hd', 'full hd', '1080p', 'video'] });
add(vid, 'video-uhd-4k', 'Video, UHD 4K (ITU-R BT.2020)', 3840, 2160, { ...VI, status: 'documented', source: 'ITU-R BT.2020', fps: [23.976, 24, 25, 29.97, 30, 50, 59.94, 60, 100, 119.88, 120], file: 'Delivery as the platform asks', notes: 'Not the same as DCI cinema 4K.', aka: ['uhd', '4k', '2160p', 'video'] });
add(vid, 'video-8k', 'Video, UHD 8K (ITU-R BT.2020)', 7680, 4320, { ...VI, status: 'documented', source: 'ITU-R BT.2020', fps: [23.976, 24, 25, 29.97, 30, 50, 59.94, 60, 100, 119.88, 120], file: 'Delivery as the platform asks', aka: ['8k', '4320p', 'video'] });
add(vid, 'video-720p', 'Video, HD 720p', 1280, 720, { ...VI, status: 'convention', source: 'SMPTE ST 296 (not re-read)', fps: [24, 25, 30, 50, 60], file: 'H.264, AAC', notes: 'Legacy HD; most platforms now prefer 1080p.', aka: ['720p', 'hd', 'video'] });
add(vid, 'video-vertical-1080', 'Video, vertical 9:16 full HD', 1080, 1920, { ...VI, status: 'convention', source: 'Platform specs (Meta, YouTube, TikTok, Pinterest)', fps: [24, 25, 30, 60], file: 'MP4, H.264, AAC 48 kHz', notes: 'The shared shape of Reels, Stories, Shorts, TikTok and Snapchat. Meta asks for 1440 × 2560 for ads. Burn in or upload captions above the bottom chrome.', aka: ['vertical', 'reel', 'shorts', 'story', 'video', '9:16'] });
add(vid, 'stream-overlay', 'Live-stream overlay canvas', 1920, 1080, { ...VI, status: 'convention', source: 'Streaming practice', file: 'PNG with alpha', notes: 'Keep webcam frame, alerts and chat clear of the player controls at the bottom.', aka: ['twitch', 'stream', 'overlay', 'obs', 'live'] });

// ---------------------------------------------------------------- ads
const AD = { group: 'ads', aka: ['ad', 'banner', 'display'] };
const IAB = (init, sub) => ({ ...AD, status: 'documented', source: 'IAB Tech Lab fixed-size spec (2017)', file: `${init} kB initial load / ${sub === null ? 'no subload' : `${sub} kB after load`} (gzipped); 10 file requests at most at initial load`, aka: [...AD.aka, 'iab'] });
for (const [id, name, w, h, a, b, notes] of [
  ['iab-medium-rectangle', 'Medium rectangle (MPU)', 300, 250, 150, 300, 'Design this first, then the extremes (convention).'],
  ['iab-leaderboard', 'Leaderboard', 728, 90, 150, 300, ''],
  ['iab-skyscraper', 'Wide skyscraper', 160, 600, 150, 300, ''],
  ['iab-billboard', 'Billboard', 970, 250, 250, 500, 'Add a border if the ad is white.'],
  ['iab-super-leaderboard', 'Super leaderboard / pushdown', 970, 90, 200, 400, ''],
  ['iab-portrait', 'Portrait', 300, 1050, 250, 500, ''],
  ['iab-smartphone-banner', 'Smartphone banner', 320, 50, 50, 100, 'About 10 px minimum text at 1x (convention).'],
  ['iab-smartphone-banner-300', 'Smartphone banner (300 wide)', 300, 50, 50, 100, ''],
  ['iab-micro-bar', 'Micro bar', 120, 60, 50, 100, ''],
  ['iab-interstitial-640', 'Mobile interstitial, 640 × 1136', 640, 1136, 300, 600, 'A real, reachable close control.'],
  ['iab-interstitial-750', 'Mobile interstitial, 750 × 1334', 750, 1334, 300, 600, ''],
  ['iab-interstitial-1080', 'Mobile interstitial, 1080 × 1920', 1080, 1920, 300, 600, ''],
  ['iab-feature-phone-small', 'Feature-phone banner, small', 120, 20, 5, null, ''],
  ['iab-feature-phone-medium', 'Feature-phone banner, medium', 168, 28, 5, null, ''],
  ['iab-feature-phone-large', 'Feature-phone banner, large', 216, 36, 5, null, ''],
]) add(px, id, `IAB ${name}`, w, h, { ...IAB(a, b), notes: `${notes} Sizes counted at 2x density; audio muted until the person starts it.`.trim() });
const GA = { ...AD, status: 'documented', source: 'Google Ads Help 1722096', file: 'Image 150 KB; HTML5 ZIP 600 KB, 40 files; animation stops by 30 s, GIF under 5 fps', aka: [...AD.aka, 'google ads', 'adwords'] };
for (const [id, name, w, h] of [
  ['google-ads-half-page', 'Half page', 300, 600], ['google-ads-large-rectangle', 'Large rectangle', 336, 280], ['google-ads-square', 'Square', 250, 250],
  ['google-ads-small-square', 'Small square', 200, 200], ['google-ads-vertical-rectangle', 'Vertical rectangle', 240, 400], ['google-ads-triple-widescreen', 'Triple widescreen', 250, 360],
  ['google-ads-netboard', 'Netboard', 580, 400], ['google-ads-skyscraper', 'Skyscraper', 120, 600], ['google-ads-banner', 'Banner', 468, 60],
  ['google-ads-top-banner', 'Top banner', 930, 180], ['google-ads-panorama', 'Panorama', 980, 120], ['google-ads-large-mobile-banner', 'Large mobile banner', 320, 100],
]) add(px, id, `Google Ads ${name}`, w, h, GA);
for (const [w, h] of [[750, 100], [750, 200], [750, 300]]) add(px, `google-ads-regional-${w}x${h}`, `Google Ads regional banner ${w} × ${h}`, w, h, { ...GA, file: 'Image only, 150 KB', notes: 'Regional size: check where it serves.' });
const RDA = { ...AD, status: 'documented', source: 'Google Ads Help 9823397', file: 'Up to 5120 KB', notes: 'Google assembles the ad from parts: each image must work with no words on it; avoid overlaid text.', aka: [...AD.aka, 'google ads', 'responsive'] };
add(px, 'google-ads-responsive-landscape', 'Google responsive display image, landscape', 1200, 628, { ...RDA, notes: `Min 600 × 314. ${RDA.notes}` });
add(px, 'google-ads-responsive-square', 'Google responsive display image, square', 1200, 1200, { ...RDA, notes: `Min 300 × 300. ${RDA.notes}` });
add(px, 'google-ads-responsive-vertical', 'Google responsive display image, vertical', 900, 1600, { ...RDA, notes: `Min 600 × 1067. ${RDA.notes}` });

// ---------------------------------------------------------------- email
add(px, 'email', 'Email, single-column container', 600, null, { group: 'email', fluid: 'height', status: 'convention', source: 'Litmus (search extract)', file: 'HTML with tables and inline CSS; images at 2x (1200 px wide); keep the HTML under about 102 KB or Gmail clips it', notes: '600–640 px wide, fluid to 100% below that. Every word that matters is live text: images are often off by default.', aka: ['email', 'newsletter', 'mail'] });

// ---------------------------------------------------------------- app stores
const AS = { group: 'app-store', status: 'documented', source: 'App Store Connect Help', file: 'JPEG or PNG, no alpha; 1–10 per size', aka: ['app store', 'ios', 'apple', 'screenshot'] };
for (const [id, name, w, h, alts, aka = []] of [
  ['app-store-iphone-6-9', 'App Store screenshot, iPhone 6.9 in', 1320, 2868, '1290 × 2796, 1260 × 2736', ['iphone']],
  ['app-store-iphone-6-5', 'App Store screenshot, iPhone 6.5 in', 1284, 2778, '1242 × 2688', ['iphone']],
  ['app-store-iphone-6-1', 'App Store screenshot, iPhone 6.1 in', 1206, 2622, '1179 × 2556', ['iphone']],
  ['app-store-iphone-5-8', 'App Store screenshot, iPhone 5.8 in', 1170, 2532, '1125 × 2436, 1080 × 2340', ['iphone']],
  ['app-store-iphone-5-5', 'App Store screenshot, iPhone 5.5 in', 1242, 2208, '', ['iphone']],
  ['app-store-iphone-4-7', 'App Store screenshot, iPhone 4.7 in', 750, 1334, '', ['iphone']],
  ['app-store-ipad-13', 'App Store screenshot, iPad 13 in', 2064, 2752, '2048 × 2732', ['ipad']],
  ['app-store-mac', 'App Store screenshot, Mac', 2880, 1800, '2560 × 1600, 1440 × 900, 1280 × 800', ['mac', 'macos']],
  ['app-store-apple-tv', 'App Store screenshot, Apple TV', 3840, 2160, '1920 × 1080', ['tv', 'tvos']],
  ['app-store-vision-pro', 'App Store screenshot, Apple Vision Pro', 3840, 2160, '', ['vision', 'visionos']],
  ['app-store-watch-ultra', 'App Store screenshot, Apple Watch Ultra 3 class', 422, 514, '', ['watch']],
  ['app-store-watch-series-10', 'App Store screenshot, Apple Watch Series 10–12', 416, 496, '', ['watch']],
  ['app-store-watch-series-7', 'App Store screenshot, Apple Watch Series 7–9', 396, 484, '', ['watch']],
]) add(px, id, name, w, h, { ...AS, notes: `${alts ? `Also accepted: ${alts}. ` : ''}Supplying the largest required set lets App Store Connect scale down. The first screenshots show in search results.`, aka: [...AS.aka, ...aka] });
add(px, 'app-store-icon', 'App Store icon master (iOS, iPadOS, macOS)', 1024, 1024, { ...AS, status: 'reported', source: 'Apple HIG via identity.md (HIG did not render this session)', file: 'Square, full-bleed, opaque PNG or Icon Composer layers', notes: 'The system applies the corner shape: do not mask or round it yourself.', aka: ['app icon', 'icon', 'ios', 'apple'] });
const GP = { group: 'app-store', status: 'documented', source: 'Play Console Help 9866151', aka: ['google play', 'play store', 'android'] };
add(px, 'google-play-icon', 'Google Play app icon', 512, 512, { ...GP, file: '32-bit PNG with alpha; up to 1024 KB', notes: 'No ranking or price badges.', aka: [...GP.aka, 'icon', 'app icon'] });
add(px, 'google-play-feature-graphic', 'Google Play feature graphic', 1024, 500, { ...GP, file: 'JPEG or 24-bit PNG, no alpha', notes: 'Keep key elements away from the edges, which may be cut. No ranking words, device frames or store badges.', aka: [...GP.aka, 'feature graphic', 'banner'] });
add(px, 'google-play-phone-screenshot', 'Google Play phone screenshot', 1080, 1920, { ...GP, file: 'PNG or JPEG; 8 MB; 2–8', notes: 'Each side 320–3840 px; long side at most 2.3× the short. At least four at 1080 px or more for recommendation eligibility (three for games). Alt text up to 140 characters.', aka: [...GP.aka, 'screenshot'] });
add(px, 'google-play-wear-screenshot', 'Google Play Wear OS screenshot (minimum)', 384, 384, { ...GP, file: 'PNG or JPEG, no alpha', notes: 'Square, no masking.', aka: [...GP.aka, 'wear', 'watch', 'screenshot'] });
add(px, 'google-play-tv-banner', 'Google Play Android TV banner', 1280, 720, { ...GP, file: 'JPEG or 24-bit PNG, no alpha', aka: [...GP.aka, 'tv', 'banner'] });
add(px, 'google-play-xr-screenshot', 'Google Play Android XR screenshot', 3840, 2400, { ...GP, file: 'PNG or JPEG; 8 MB; 4–8', notes: 'Min 1920 × 1200.', aka: [...GP.aka, 'xr', 'screenshot'] });
add(px, 'google-play-automotive-portrait', 'Google Play Automotive screenshot, portrait', 800, 1280, { ...GP, file: 'PNG or JPEG', aka: [...GP.aka, 'automotive', 'car', 'screenshot'] });
add(px, 'google-play-automotive-landscape', 'Google Play Automotive screenshot, landscape', 1024, 768, { ...GP, file: 'PNG or JPEG', aka: [...GP.aka, 'automotive', 'car', 'screenshot'] });

// ---------------------------------------------------------------- web
const WEB = { group: 'web' };
const WD = 'web.dev, Add a web app manifest';
add(px, 'favicon', 'Favicon, 32 × 32', 32, 32, { ...WEB, status: 'convention', source: 'identity.md', file: 'favicon.ico or PNG, plus an SVG icon that can follow the colour scheme', notes: 'Draw a separate small version if the mark does not survive at 16 px.', aka: ['favicon', 'icon', 'tab'] });
add(px, 'apple-touch-icon', 'Apple touch icon', 180, 180, { ...WEB, status: 'reported', source: 'identity.md', file: 'Opaque PNG', notes: 'Transparency becomes black: give it its own background and padding.', aka: ['apple touch icon', 'icon', 'ios', 'home screen'] });
add(px, 'manifest-icon-192', 'Web app manifest icon, 192', 192, 192, { ...WEB, status: 'documented', source: WD, file: 'PNG (an SVG icon needs a raster fallback)', notes: 'Chromium needs 192 and 512 to offer install.', aka: ['manifest', 'pwa', 'icon'] });
add(px, 'manifest-icon-512', 'Web app manifest icon, 512', 512, 512, { ...WEB, status: 'documented', source: WD, file: 'PNG', notes: 'Chromium needs 192 and 512 to offer install.', aka: ['manifest', 'pwa', 'icon', 'splash'] });
add(px, 'manifest-icon-maskable', 'Web app maskable icon, 512', 512, 512, { ...WEB, safe: 51.2, status: 'documented', source: `${WD}; identity.md`, file: 'PNG with "purpose": "maskable", a separate file from the ordinary icon', notes: 'The device crops it to its own shape. Keep the subject inside the centred circle of 40% radius (80% of the width; reported); the safe value is that circle\'s bounding square.', aka: ['manifest', 'pwa', 'icon', 'maskable', 'adaptive'] });
add(px, 'pwa-screenshot-wide', 'Web app install screenshot, wide (example)', 1280, 720, { ...WEB, status: 'documented', source: WD, file: 'PNG, JPEG or WebP; 1–8 shown on desktop', notes: 'Any size with sides 320–3840 px and the long side at most 2.3× the short; one ratio per form factor; "form_factor": "wide".', aka: ['manifest', 'pwa', 'screenshot'] });
add(px, 'pwa-screenshot-narrow', 'Web app install screenshot, narrow (example)', 1080, 1920, { ...WEB, status: 'documented', source: WD, file: 'PNG, JPEG or WebP; 1–5 shown on Android', notes: 'Any size with sides 320–3840 px and the long side at most 2.3× the short.', aka: ['manifest', 'pwa', 'screenshot'] });
add(px, 'og-image', 'Link-preview image (Open Graph)', 1200, 630, { ...WEB, status: 'documented', source: 'Meta for Developers, Sharing for webmasters', file: 'Up to 8 MB (Meta); under about 300 KB so chat apps fetch it (convention); set og:image:width and og:image:height', notes: 'Min 200 × 200; 600 × 315 for the large preview. Cached by URL. Keep text in the centre 80%: some apps crop to 1:1 or 2:1 (convention).', aka: ['og', 'open graph', 'link preview', 'social image', 'share', 'facebook', 'twitter card', 'unfurl'] });

// ---------------------------------------------------------------- podcast
const POD = { group: 'podcast', aka: ['podcast', 'cover art', 'show art'] };
add(px, 'podcast-cover-apple', 'Podcast show cover, Apple Podcasts', 3000, 3000, { ...POD, status: 'documented', source: 'Apple Podcasts 896', colour: 'sRGB', file: 'PNG or JPG, no transparency; RSS accepts 1400–3000 px square, largest preferred', notes: 'Must read at about 55 px in list views (convention): two or three words, heavy weight, clear corners.', aka: [...POD.aka, 'apple'] });
add(px, 'podcast-episode-art-apple', 'Podcast episode art, Apple Podcasts', 3000, 3000, { ...POD, status: 'documented', source: 'Apple Podcasts 5516 (search extract) and 896', file: 'PNG or JPG, no transparency', aka: [...POD.aka, 'episode', 'apple'] });
add(px, 'podcast-cover-spotify', 'Podcast cover, Spotify', 3000, 3000, { ...POD, status: 'reported', source: 'Spotify (search extract)', file: 'PNG, JPG or JPEG; up to 30 MB', notes: 'An older Spotify guide gives 1400–3000 px square.', aka: [...POD.aka, 'spotify'] });

// ---------------------------------------------------------------- other
add(px, 'digital-badge', 'Digital badge image (Open Badges 3.0)', 600, 600, { group: 'other', status: 'convention', source: '1EdTech Open Badges 3.0 (size not specified)', file: 'PNG or SVG, carried with a signed verifiable credential', notes: 'Size is practice; design it to read at 64 px.', aka: ['badge', 'credential', 'certificate'] });

// ---------------------------------------------------------------- finish
const NAMED = [[16, 9], [9, 16], [4, 5], [5, 4], [3, 4], [4, 3], [2, 3], [3, 2], [1.91, 1], [1, 1.91], [16, 10], [10, 16], [9, 19.5], [1, 1.414], [1.414, 1], [21, 9]];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function aspect(w, h) {
  const s = 1000;
  const W = Math.round(w * s), H = Math.round(h * s), g = gcd(W, H);
  if (W / g <= 24 && H / g <= 24) return `${W / g}:${H / g}`;
  const r = w / h;
  for (const [a, b] of NAMED) if (Math.abs(a / b - r) / r < 0.003) return `${a}:${b}`;
  return r >= 1 ? `${+r.toFixed(2)}:1` : `1:${+(1 / r).toFixed(3)}`;
}
const ORDER = ['id', 'name', 'group', 'medium', 'width', 'height', 'unit', 'aspect', 'fluid', 'bleed', 'safe', 'dpi', 'ppi', 'fps', 'colour', 'file', 'notes', 'source', 'checked', 'status', 'aka'];
const entries = E.map((e) => {
  const o = { ...e, checked: D, aspect: e.height == null ? 'fluid' : aspect(e.width, e.height) };
  if (o.medium !== 'print') delete o.dpi;
  if (!o.notes) o.notes = '';
  if (!o.aka || !o.aka.length) delete o.aka;
  const out = {};
  for (const k of ORDER) if (o[k] !== undefined) out[k] = o[k];
  for (const k of Object.keys(o)) if (!(k in out)) throw new Error(`unknown key ${k} on ${o.id}`);
  return out;
});
const ids = new Set();
for (const e of entries) { if (ids.has(e.id)) throw new Error(`duplicate ${e.id}`); ids.add(e.id); }

const db = {
  version: 1,
  about: 'Design formats for print, screen, video and physical media: size, bleed, safe area, resolution, colour, file limits, source and status. Sizes are width × height as normally specified (portrait unless the name says otherwise) in the entry\'s unit (mm, in or px). bleed and safe are in the same unit; a number means every edge, an object gives top, right, bottom, left; null means not specified. Print bleed and safe values are printer conventions (3 mm bleed and 3–5 mm safe in ISO markets, 0.125 in in the US: Tradeprint, University of Bristol, KDP, US printers) unless the source says otherwise: the chosen printer\'s spec sheet wins. dpi is effective resolution at final size. Screen colour is sRGB unless the notes say otherwise (convention). status: documented = from the standard or the owner\'s own documentation; reported = from a search extract or third-party account; convention = common practice with no canonical source; varies = set per job, check before use. Platform specs change without notice: open the source before a production run. Checked 2026-12-03. aka lists extra search words; fluid names a dimension that is not fixed (height null). Use with scripts/format.mjs.',
  beside: [['large-format.json', 'entries'], ['hosts.json', 'art']],
  frameRates: [
    { fps: 23.976, standards: ['ITU-R BT.709', 'ITU-R BT.2020'], use: 'Film-rate material for 60 Hz regions (convention)', status: 'documented' },
    { fps: 24, standards: ['ITU-R BT.709', 'ITU-R BT.2020', 'YouTube Help 1722171'], use: 'Filmic content (convention)', status: 'documented' },
    { fps: 25, standards: ['ITU-R BT.709', 'ITU-R BT.2020', 'YouTube Help 1722171'], use: 'Filmic content in 50 Hz regions (convention)', status: 'documented' },
    { fps: 29.97, standards: ['ITU-R BT.709', 'ITU-R BT.2020'], use: 'Broadcast in 60 Hz regions (convention)', status: 'documented' },
    { fps: 30, standards: ['ITU-R BT.709', 'ITU-R BT.2020', 'YouTube Help 1722171', 'X API'], use: 'Screen recordings, product demos and social video (convention)', status: 'documented' },
    { fps: 48, standards: ['YouTube Help 1722171'], use: 'High frame rate at twice 24 (convention)', status: 'documented' },
    { fps: 50, standards: ['ITU-R BT.709', 'ITU-R BT.2020', 'YouTube Help 1722171'], use: 'Smooth motion in 50 Hz regions (convention)', status: 'documented' },
    { fps: 59.94, standards: ['ITU-R BT.709', 'ITU-R BT.2020'], use: 'Broadcast high frame rate in 60 Hz regions (convention)', status: 'documented' },
    { fps: 60, standards: ['ITU-R BT.709', 'ITU-R BT.2020', 'YouTube Help 1722171', 'X API'], use: 'Fast interface motion, scrolling and games; X accepts at most 60 (convention)', status: 'documented' },
    { fps: 100, standards: ['ITU-R BT.2020'], use: 'UHD high frame rate', status: 'documented' },
    { fps: 119.88, standards: ['ITU-R BT.2020'], use: 'UHD high frame rate', status: 'documented' },
    { fps: 120, standards: ['ITU-R BT.2020'], use: 'UHD high frame rate', status: 'documented' },
  ],
  frameRateRules: 'Keep the source frame rate and never mix rates in one edit; Meta asks for a fixed frame rate; YouTube asks for the recorded rate and deinterlaced video; X recommends 30 or 60 and at most 60; Threads accepts 23–60 (platform pages read 2026-12-03).',
  entries,
};
// Compact layout: one entry per line keeps diffs and reading easy.
const lines = JSON.stringify({ ...db, entries: [] }, null, 2).replace('"entries": []', '"entries": [\n' + entries.map((e) => '    ' + JSON.stringify(e)).join(',\n') + '\n  ]');
writeFileSync(OUT, lines + '\n');
const by = (k) => entries.reduce((m, e) => ((m[e[k]] = (m[e[k]] || 0) + 1), m), {});
console.log(entries.length, by('group'), by('status'));
