/**
 * second-nature · src/cli/registry.mjs
 *
 * Every command of `sn`, as data: name, group, one-line summary, usage, options and examples.
 * Help is printed from this table without loading any command, so `sn help` and `sn --version`
 * stay fast. Each row names the module that runs it; main.mjs imports that module on demand.
 *
 * Option types: boolean (a switch), string, number, list (comma-separated, may repeat).
 * A command with `open: true` also accepts options it does not list (sn new takes a template's fields).
 */

const O = (name, type, desc, extra = {}) => ({ name, type, desc, ...extra });

/** Options every command accepts. */
export const GLOBAL = [
  O('json', 'boolean', 'Machine-readable output: one JSON object with schemaVersion, command, ok, data.'),
  O('color', 'boolean', 'Colour even when not on a terminal.'),
  O('no-color', 'boolean', 'No colour, whatever the terminal says (NO_COLOR does the same).'),
  O('help', 'boolean', 'Help for this command.', { alias: 'h' }),
];
const WRITE = [
  O('yes', 'boolean', 'Really write. Without it this is a dry run that lists what would be written.', { alias: 'y' }),
  O('force', 'boolean', 'Overwrite files that already exist.'),
  O('dry-run', 'boolean', 'List what would be written and write nothing, even with --yes.'),
];

export const GROUPS = [
  ['studio', 'Concepts and the gate'],
  ['colour', 'Colour'],
  ['type', 'Type and pages'],
  ['motion', 'Motion and effort'],
  ['make', 'Make things'],
  ['review', 'Review and improve'],
  ['library', 'The library'],
  ['agents', 'Agents and hosts'],
  ['health', 'Health'],
];

export const COMMANDS = [
  {
    name: 'concept', aliases: ['concepts'], group: 'studio', module: 'studio', summary: 'Questions, the typical version, three concepts that share nothing, recast components',
    usage: 'sn concept questions|typical <medium> | deal <medium> --subject "…" | recast [component] | board <a.html> <b.html>…',
    args: 'questions | typical | deal | recast | board',
    options: [
      O('subject', 'string', 'deal: what it is for, with one true detail.'),
      O('reach', 'string', 'deal: finer, ours (default) or memorable. How far from the typical version.'),
      O('feel', 'list', 'deal: feelings to favour, such as calm,night. List them with sn palettes themes.'),
      O('brand', 'string', 'deal: a brand colour the palettes should sit near.'),
      O('keep', 'list', 'deal: axes already decided, such as structure,colour.'),
      O('round', 'number', 'deal: another hand for the same subject (default 1).'),
      O('count', 'number', 'deal: how many concepts, 1 to 4 (default 3).'),
      O('save', 'boolean', 'deal: note the hand in .second-nature/ so later deals differ.'),
      O('redesign', 'boolean', 'questions: for work that already exists.'),
      O('out', 'string', 'board: the file to write (default concepts.html).'),
      O('title', 'string', 'board: the question above the sketches.'),
      O('names', 'list', 'board: a name under each sketch.'),
    ],
    examples: ['sn concept questions poster', 'sn concept deal page --subject "a repair café in an old bus depot" --reach memorable', 'sn concept recast pricing', 'sn concept board a.html b.html c.html'],
    requires: 'scripts/concept.mjs',
  },
  {
    name: 'widen', group: 'studio', module: 'studio', summary: 'Get past the first idea: ask for unlikely ones, drop the worn, draw',
    usage: 'sn widen ask <what> --subject "…" [--k 5] | draw <ideas.json> [--n 1] [--cap 0.1] [--seed 1] [--save] | worn',
    args: 'ask | draw | worn',
    options: [
      O('subject', 'string', 'ask: what it is for, with one true detail.'),
      O('k', 'number', 'ask: how many answers (default 5; more lowers quality).'),
      O('n', 'number', 'draw: how many to keep (default 1).'),
      O('cap', 'number', 'Highest chance an idea may have (default 0.1).'),
      O('seed', 'number', 'draw: same seed, same draw (default 1).'),
      O('first', 'boolean', 'draw: let the idea that came first take part.'),
      O('save', 'boolean', 'draw: note it in .second-nature/.'),
    ],
    examples: ['sn widen ask headline --subject "a piano workshop above a canal"', 'sn widen draw ideas.json --n 2', 'sn widen worn'],
    exits: { 1: 'draw: nothing was left' },
    requires: 'scripts/widen.mjs',
  },
  {
    name: 'gate', group: 'studio', module: 'studio', summary: 'Decide what may be shown: measured floor, sameness, blind judgement',
    usage: 'sn gate <page…> [--reach ours] [--kind page|tool|poster] [--blind judging]\n  sn gate --verdicts verdicts.json --key judging-key.json',
    args: '<page…>',
    options: [
      O('reach', 'string', 'finer, ours (default) or memorable: how strict to be about sameness.'),
      O('kind', 'string', 'page (default), tool (convention is worth more) or poster (no controls to check).'),
      O('blind', 'string', 'Folder to fill with numbered screenshots and a sheet for a judge.'),
      O('verdicts', 'string', 'The judge\'s answers, as JSON.'),
      O('key', 'string', 'The key file that says which number is which page.'),
    ],
    examples: ['sn gate a.html b.html c.html --reach memorable', 'sn gate http://localhost:3000/ --kind tool', 'sn gate a.html b.html --blind judging'],
    exits: { 1: 'nothing got through', 3: 'no browser found' },
    requires: 'scripts/gate.mjs',
  },
  {
    name: 'distinct', group: 'studio', module: 'studio', summary: 'How typical a drawn page is, 0 to 100, and which choices make it so',
    usage: 'sn distinct <page> [--max 35]', args: '<page>',
    options: [O('max', 'number', 'Exit 1 above this score.')],
    examples: ['sn distinct index.html', 'sn distinct https://example.com --max 35'],
    exits: { 1: 'the score is above --max', 3: 'no browser found' },
    requires: 'scripts/distinct.mjs',
  },
  {
    name: 'proof', group: 'studio', module: 'studio', summary: 'What a redesign changed, measured, with both versions on one page',
    usage: 'sn proof <before> <after> [--out proof.html] [--title "…"]', args: '<before> <after>',
    options: [O('out', 'string', 'Write a page with screenshots and the table.'), O('title', 'string', 'Its headline.')],
    examples: ['sn proof https://example.com http://localhost:3000/ --out proof.html'],
    exits: { 3: 'no browser found' },
    requires: 'scripts/proof.mjs',
  },
  {
    name: 'lock', group: 'studio', module: 'studio', summary: 'Write a chosen design\'s decisions into DESIGN.md, and find drift from them',
    usage: 'sn lock write <page> [--concept "…"] [--density calm|working|dense] [--never "a; b"] | check <page…>', args: 'write | check',
    options: [
      O('concept', 'string', 'write: the idea, in a sentence.'), O('density', 'string', 'write: calm, working or dense.'),
      O('never', 'string', 'write: what must not appear, separated by semicolons.'), O('out', 'string', 'write: the file (default DESIGN.md).'), O('from', 'string', 'check: the file (default DESIGN.md).'),
    ],
    examples: ['sn lock write index.html --concept "the roast log" --density calm', 'sn lock check pricing.html'],
    exits: { 1: 'check: something was never decided', 3: 'no browser found' },
    requires: 'scripts/lock.mjs',
  },
  {
    name: 'learn', group: 'studio', module: 'studio', summary: 'Note what people chose and corrected; turn repeats into lessons',
    usage: 'sn learn note chosen|corrected|praised|dropped "…" [--on component] | lessons [--write] | trace [--last 20]', args: 'note | lessons | trace',
    options: [O('on', 'string', 'note: the component it was about.'), O('write', 'boolean', 'lessons: save to .second-nature/lessons.md.'), O('last', 'number', 'trace: how many events (default 20).'), O('dir', 'string', 'The project folder (default here).')],
    examples: ['sn learn note corrected "less text in the header" --on navigation', 'sn learn lessons --write'],
    requires: 'scripts/learn.mjs',
  },
  {
    name: 'palettes', group: 'colour', module: 'studio', summary: '240 checked palettes: find, use by case, repair any palette or link, series, gradients',
    usage: 'sn palettes find <words> | show <id> [--css] | for <use case> | adapt <colours or link> [--css] | range <id> | gradient <from> <to> | chart | themes',
    args: 'find | show | for | adapt | range | gradient | chart | themes',
    options: [
      O('theme', 'string', 'find: one of the 24 feelings.'), O('mode', 'string', 'find, adapt: light or dark.'), O('near', 'string', 'find: closest to this colour.'), O('count', 'number', 'find, chart: how many.'),
      O('css', 'boolean', 'show, adapt: custom properties for light and dark.'), O('via', 'string', 'gradient: a colour to pass through.'), O('steps', 'number', 'gradient: how many stops.'),
      O('character', 'string', 'chart: clear, vivid, muted, earthy, cool or warm.'), O('on', 'string', 'chart: the ground.'), O('first', 'string', 'chart: a colour to start from.'),
    ],
    examples: ['sn palettes find harbour fog', 'sn palettes for poster', 'sn palettes adapt https://colorhunt.co/palette/cb7087edbeca9fb0d8f2eae0 --css'],
    requires: 'scripts/palettes.mjs',
  },
  {
    name: 'type', aliases: ['typefaces', 'fonts'], group: 'type', module: 'studio', summary: 'Open faces by voice, and pairings chosen for a subject, with their CSS',
    usage: 'sn type find <words> | pair <subject> | show <id> [--css] | check <file…> | voices',
    args: 'find | pair | show | check | voices',
    options: [O('voice', 'string', 'find: one voice.'), O('fresh', 'boolean', 'find: leave out faces seen everywhere.'), O('count', 'number', 'pair: how many (default 3).'), O('not', 'list', 'pair: families to avoid.'), O('css', 'boolean', 'show: ready to paste.')],
    examples: ['sn type pair "a repair café"', 'sn type voices', 'sn type check src/styles.css'],
    exits: { 1: 'check found something' },
    requires: 'scripts/type.mjs',
  },
  {
    name: 'typecheck', group: 'type', module: 'studio', summary: 'Typesetting faults in files: quotes, dashes, stretched or fake type',
    usage: 'sn typecheck <file or folder…> [--quotes]', args: '<paths…>',
    options: [O('quotes', 'boolean', 'Also report straight quotes in Markdown.')],
    examples: ['sn typecheck index.html', 'sn typecheck docs --quotes'],
    exits: { 1: 'something was found' },
    requires: 'scripts/typecheck.mjs',
  },
  {
    name: 'page', group: 'type', module: 'studio', summary: 'Margins, text block, lines and line length for any format; a scale for sizes',
    usage: 'sn page <format or size> [--recipe …] [--size 10] [--leading 13] [--css] | scale <base> | recipes', args: '<format> | scale <base> | recipes',
    options: [
      O('recipe', 'string', 'Which margins; see sn page recipes.'), O('size', 'number', 'Type size: pt on paper, px on screens.'), O('leading', 'number', 'Line height in the same unit.'), O('face-width', 'number', 'Average letter width in em (default 0.45).'),
      O('margins', 'string', 'Your own: spine,top,fore-edge,foot.'), O('single', 'boolean', 'One page, no spread.'), O('css', 'boolean', 'Print the CSS.'), O('steps', 'number', 'scale: how many.'), O('double', 'boolean', 'scale: add the second strand.'),
    ],
    examples: ['sn page a5', 'sn page 1440x900px --css', 'sn page scale 18 --double'],
    requires: 'scripts/page.mjs',
  },
  {
    name: 'palette', group: 'colour', module: 'colour', summary: 'A checked light and dark palette from one colour',
    usage: 'sn palette <colour> [--scheme <name>] [--css] [--neutral-chroma 0.012] [--no-status] [--prefix sn]',
    args: '<colour>',
    options: [
      O('scheme', 'string', 'Hues of a scheme instead: monochrome, analogous, complementary, split-complementary, triadic, tetradic.'),
      O('css', 'boolean', 'Print the palette as CSS custom properties (light-dark()), ready to paste.'),
      O('neutral-chroma', 'number', 'Tint of the neutral scale, 0 to 0.03 (default 0.012).'),
      O('no-status', 'boolean', 'Leave out the success, warning and danger scales.'),
      O('prefix', 'string', 'Custom property prefix for --css (default sn).'),
    ],
    examples: ['sn palette "#D11F41"', 'sn palette "oklch(0.55 0.2 257)" --css > palette.css', 'sn palette "#D11F41" --scheme triadic'],
    exits: { 1: 'a palette check failed with no design note attached' },
  },
  {
    name: 'contrast', group: 'colour', module: 'colour', summary: 'WCAG 2 ratio and APCA Lc for one text and background pair',
    usage: 'sn contrast <text> <background> [--min 4.5]',
    args: '<text> <background>',
    options: [O('min', 'number', 'Ratio the pair must reach for exit 0 (default 4.5; 3 for large text and interface parts).')],
    examples: ['sn contrast "#6b7280" white', 'sn contrast "#D11F41" "#ffffff" --json'],
    exits: { 1: 'the pair is below --min' },
  },
  {
    name: 'tokens', group: 'colour', module: 'colour', summary: 'Design tokens from one colour, in the format each platform or tool reads',
    usage: 'sn tokens <colour> --format <format> [--mode light|dark] [--srgb] [--hex] [--dtcg] [--prefix p] [--package name] [--no-status] [--out path --yes]\n  sn tokens --scale space|radius|type|motion',
    args: '<colour>',
    options: [
      O('format', 'string', 'dtcg, resolver, css, tailwind, swift, android, json, scss, less, js, ts, react-native, flutter, compose, style-dictionary or tokens-studio (scripts/tokens.mjs decides).'),
      O('scale', 'string', 'Instead: the space, radius, type or motion scale as DTCG tokens.'),
      O('mode', 'string', 'dtcg: one mode per file, light or dark.'),
      O('srgb', 'boolean', 'dtcg: sRGB colour objects (what Figma imports).'),
      O('hex', 'boolean', 'dtcg: colours as hex strings.'),
      O('dtcg', 'boolean', 'tokens-studio: $-prefixed DTCG keys.'),
      O('prefix', 'string', 'Name prefix where the format has one.'),
      O('package', 'string', 'compose: the Kotlin package name.'),
      O('no-status', 'boolean', 'Leave out the status colours.'),
      O('out', 'string', 'Write to this file (a folder for style-dictionary) instead of printing (needs --yes).'),
      ...WRITE,
    ],
    examples: ['sn tokens "#D11F41" --format css', 'sn tokens "#D11F41" --format dtcg --srgb > tokens.json', 'sn tokens "#D11F41" --format style-dictionary --out tokens --yes', 'sn tokens --scale motion'],
  },
  {
    name: 'preset', aliases: ['presets'], group: 'colour', module: 'colour', summary: 'Named starting points: calm, precise, editorial, playful, luxury, utility',
    usage: 'sn preset [name] [--css]',
    args: '[name]',
    options: [O('css', 'boolean', 'Print the preset as a theme stylesheet (palette and overrides).')],
    examples: ['sn preset', 'sn preset calm', 'sn preset luxury --css > theme.css'],
  },
  {
    name: 'spring', group: 'motion', module: 'motion', summary: 'One spring, plotted, with code for every platform',
    usage: 'sn spring [--duration 0.4 --bounce 0.2 | --preset snappy | --stiffness 170 --damping 26 [--mass 1] | --tokens] [--no-plot]',
    options: [
      O('duration', 'number', 'Perceived duration in seconds, 0.05 to 5 (default 0.5).'),
      O('bounce', 'number', 'Bounce from -1 to 1; 0 is no overshoot, 0.15 to 0.3 after a gesture (default 0).'),
      O('preset', 'string', 'micro, swift, smooth, snappy, bouncy, release or interactive.'),
      O('stiffness', 'number', 'Physical stiffness (with --damping and --mass).'),
      O('damping', 'number', 'Physical damping (default 10).'),
      O('mass', 'number', 'Physical mass (default 1).'),
      O('tokens', 'boolean', 'CSS custom properties for every named spring.'),
      O('no-plot', 'boolean', 'Leave out the curve.'),
    ],
    examples: ['sn spring --duration 0.35 --bounce 0', 'sn spring --preset release', 'sn spring --stiffness 170 --damping 26'],
  },
  {
    name: 'effort', group: 'motion', module: 'motion', summary: 'What a flow asks of a person: Keystroke-Level Model, Fitts, Hick, steering',
    usage: 'sn effort "<sequence>" | --compare "<a>" "<b>" | --fitts <distance> <width> [--touch] | --hick <n> | --steer <length> <width>',
    args: '<sequence>',
    options: [
      O('compare', 'boolean', 'Compare two sequences given as the next two arguments.'),
      O('fitts', 'boolean', 'Time to hit a target: distance and width in px follow.'),
      O('touch', 'boolean', 'With --fitts: touch constants.'),
      O('hick', 'boolean', 'Time to choose among n familiar options: n follows.'),
      O('steer', 'boolean', 'Time to steer through a tunnel: length and width in px follow.'),
    ],
    examples: ['sn effort "M P B  M H K*12  M P B"', 'sn effort --compare "M P B M P B" "M K"', 'sn effort --fitts 600 44'],
  },
  {
    name: 'direction', aliases: ['directions'], group: 'make', module: 'direction', summary: 'Aesthetic directions: list, show one, or deal three that differ',
    usage: 'sn direction list | show <id> [--css] | deal [--seed n] [--avoid a,b] [--count 3]',
    args: 'list | show <id> | deal',
    options: [
      O('css', 'boolean', 'show: the direction as a :root block of token overrides.'),
      O('seed', 'number', 'deal: the seed (default today as YYYYMMDD). Same seed, same deal.'),
      O('avoid', 'list', 'deal: direction ids to leave out.'),
      O('count', 'number', 'deal: how many (default 3).'),
    ],
    examples: ['sn direction list', 'sn direction deal --count 3', 'sn direction show swiss-grid --css'],
  },
  {
    name: 'mark', group: 'make', module: 'direction', summary: 'Logo and icon tools: construction grid, SVG checks, the icon kit',
    usage: 'sn mark grid [--icon] | check <file.svg…> | kit',
    args: 'grid | check <files…> | kit',
    options: [O('icon', 'boolean', 'grid: the 24-unit interface icon grid instead of the 1024 canvas.')],
    examples: ['sn mark grid > grid.svg', 'sn mark check logo.svg', 'sn mark kit'],
    exits: { 1: 'an SVG failed a check' },
  },
  {
    name: 'format', aliases: ['formats'], group: 'make', module: 'make', summary: 'Look up a format: paper, cards, posters, slides, social, video',
    usage: 'sn format <id or words> [--convert mm|in|px|pt [--dpi 300]] | --list [group]',
    args: '<query>',
    options: [
      O('list', 'boolean', 'Every format, or one group.'),
      O('convert', 'string', 'Size, bleed and safe area in mm, in, px or pt.'),
      O('dpi', 'number', 'Resolution for px conversions.'),
    ],
    examples: ['sn format a4', 'sn format instagram story', 'sn format a4 --convert px --dpi 300', 'sn format --list social'],
  },
  {
    name: 'canvas', group: 'make', module: 'make', summary: 'An exact-size canvas for a format, as SVG or a CSS @page rule',
    usage: 'sn canvas <format> [--svg | --css] [--bleed] [--guides] [--out file --yes]',
    args: '<format>',
    options: [
      O('svg', 'boolean', 'An SVG canvas (the default).'),
      O('css', 'boolean', 'An @page rule and custom properties, for printing HTML.'),
      O('bleed', 'boolean', 'Grow the canvas by the bleed.'),
      O('guides', 'boolean', 'SVG: labelled trim, bleed and safe lines on a layer that does not print.'),
      O('out', 'string', 'Write to this file instead of printing (needs --yes).'),
      ...WRITE,
    ],
    examples: ['sn canvas a4 --svg --guides > a4.svg', 'sn canvas business-card-eu --css --bleed', 'sn canvas a5 --svg --out a5.svg --yes'],
  },
  {
    name: 'new', group: 'make', module: 'make', summary: 'Start from a template and fill its editable block from flags', open: true,
    usage: 'sn new <template> [--<field> <value>…] [--out file --yes] | --list | <template> --fields',
    args: '<template>',
    options: [
      O('list', 'boolean', 'Every template in this copy.'),
      O('fields', 'boolean', 'The fields a template takes, with their current values.'),
      O('set', 'list', 'field=value pairs, for a field whose name clashes with an option.'),
      O('out', 'string', 'Write to this file instead of printing (needs --yes).'),
      ...WRITE,
    ],
    examples: ['sn new --list', 'sn new business-card --fields', 'sn new business-card --name "Ada Lovelace" --role "Analyst" --format us --out card.html --yes'],
  },
  {
    name: 'init', group: 'make', module: 'make', summary: 'Put tokens, base, kit and a theme into a project folder',
    usage: 'sn init [--preset <name>] [--accent <colour>] [--direction <id>] [--dir second-nature] [--with micro,keywords,calendar,scroll] [--yes] [--force]',
    options: [
      O('preset', 'string', 'calm, precise, editorial, playful, luxury or utility.'),
      O('accent', 'string', 'Accent colour; overrides the preset or direction seed.'),
      O('direction', 'string', 'A direction id (sn direction list).'),
      O('dir', 'string', 'Folder to write into (default ./second-nature).'),
      O('with', 'list', 'Extra stylesheets: micro, keywords, calendar, scroll.'),
      ...WRITE,
    ],
    examples: ['sn init --preset calm', 'sn init --accent "#D11F41" --dir src/styles/sn --yes', 'sn init --direction swiss-grid --with keywords,micro --yes'],
  },
  {
    name: 'render', group: 'make', module: 'make', summary: 'HTML to PDF or PNG with the Chrome, Edge or Chromium on this machine',
    usage: 'sn render <file.html> --pdf|--png [--out file] [--width 1200 --height 800 --scale 2] [--param key=value…] [--yes] [--force]',
    args: '<file.html>',
    options: [
      O('pdf', 'boolean', 'A PDF; the page size comes from the file\'s @page rule.'),
      O('png', 'boolean', 'A PNG screenshot.'),
      O('out', 'string', 'Output path (default: beside the input).'),
      O('width', 'number', 'PNG viewport width in CSS px (default 1200).'),
      O('height', 'number', 'PNG viewport height in CSS px (default 800).'),
      O('scale', 'number', 'PNG device scale factor, up to 4 (default 1).'),
      O('param', 'list', 'Query parameters for the page, key=value: a template reads format and output.'),
      ...WRITE,
    ],
    examples: ['sn render card.html --pdf --yes', 'sn render card.html --pdf --param format=us --param output=marks --yes', 'sn render page.html --png --scale 2 --yes'],
    exits: { 3: 'no local Chromium-family browser was found' },
  },
  {
    name: 'audit', group: 'review', module: 'review', summary: 'Scan code for the tells of an unfinished or generic interface',
    usage: 'sn audit <paths…> [--strict] [--all]',
    args: '<paths…>',
    options: [
      O('strict', 'boolean', 'Exit 1 if anything breaks trust or feels cheap.'),
      O('all', 'boolean', 'List every occurrence (default: five per rule).'),
    ],
    examples: ['sn audit src', 'sn audit src/styles app/page.tsx --strict', 'sn audit . --json > audit.json'],
    exits: { 1: '--strict and something breaks trust or feels cheap' },
  },
  {
    name: 'improve', group: 'review', module: 'review', summary: 'Find what makes existing UI feel unfinished, and fix what is safe to fix',
    usage: 'sn improve <paths…> [--diff | --write --yes [--no-backup]] [--only ids] [--skip ids] [--all] [--no-audit]\n  sn improve --rules',
    args: '<paths…>',
    options: [
      O('diff', 'boolean', 'The safe fixes as a unified diff (git apply or patch -p1).'),
      O('write', 'boolean', 'Apply the safe fixes in place, keeping <file>.bak (needs --yes).'),
      O('yes', 'boolean', 'Confirm --write.', { alias: 'y' }),
      O('no-backup', 'boolean', 'With --write: do not keep .bak copies.'),
      O('only', 'list', 'Only these rule ids.'),
      O('skip', 'list', 'Leave out these rule ids.'),
      O('all', 'boolean', 'List every occurrence.'),
      O('no-audit', 'boolean', 'Do not merge in the tells only scripts/audit.mjs detects.'),
      O('rules', 'boolean', 'Every rule: id, severity, whether it auto-fixes, and the file that explains it.'),
    ],
    examples: ['sn improve src', 'sn improve src --diff > fixes.patch', 'sn improve src --write --yes', 'sn improve --rules'],
    exits: { 1: 'something was found' },
    requires: 'scripts/improve.mjs',
  },
  {
    name: 'review', group: 'review', module: 'review', summary: 'The acceptance rubric for a piece of work, by medium',
    usage: 'sn review [file] [--medium poster|deck|social|identity|interface|editorial|packaging|sign|motion|data] [--shared]',
    args: '[file]',
    options: [
      O('medium', 'string', 'The kind of work; guessed from the file name when left out.'),
      O('shared', 'boolean', 'Also print the criteria every piece shares.'),
    ],
    examples: ['sn review poster.pdf', 'sn review --medium deck', 'sn review src/app/page.tsx --shared'],
  },
  {
    name: 'figma-audit', group: 'review', module: 'review', summary: 'Audit a Figma file from JSON you exported: contrast, targets, sprawl, tokens',
    usage: 'sn figma-audit <file.json> [--variables vars.json] [--strict] [--all] [--page <name>] [--mobile <regex>] [--max-font-sizes 10] [--max-colours 24] [--max-radii 7]\n  sn figma-audit <light.tokens.json> <dark.tokens.json>',
    args: '<file.json…>',
    options: [
      O('variables', 'string', 'A variables export, to say which variable each loose colour should use.'),
      O('strict', 'boolean', 'Exit 1 if anything breaks trust or feels cheap.'),
      O('all', 'boolean', 'List every occurrence.'),
      O('page', 'string', 'Only this page.'),
      O('mobile', 'string', 'A regular expression for frame names to treat as mobile (target sizes).'),
      O('max-font-sizes', 'number', 'Distinct font sizes before it reports sprawl (default 10).'),
      O('max-colours', 'number', 'Distinct colours before it reports sprawl (default 24).'),
      O('max-radii', 'number', 'Distinct radii before it reports sprawl (default 7).'),
    ],
    examples: ['sn figma-audit file.json', 'sn figma-audit file.json --variables variables.json --strict', 'sn figma-audit light.tokens.json dark.tokens.json'],
    exits: { 1: '--strict and something breaks trust or feels cheap' },
    requires: 'scripts/figma-audit.mjs',
  },
  {
    name: 'library', group: 'library', module: 'library', summary: 'Search the reference library and print the best files',
    usage: 'sn library [words…] [--limit 8] [--read <path>]',
    args: '[words…]',
    options: [
      O('limit', 'number', 'How many files (default 8).'),
      O('read', 'string', 'Print one library file, e.g. color.md or references/premium.md.'),
    ],
    examples: ['sn library dark mode contrast', 'sn library calendar date picker --limit 3', 'sn library --read premium.md'],
  },
  {
    name: 'principle', aliases: ['principles'], group: 'library', module: 'library', summary: 'One entry from the principles encyclopedia, graded A to D',
    usage: 'sn principle <name> | --list [--grade A]',
    args: '<name>',
    options: [
      O('list', 'boolean', 'Every principle, A to Z, with its evidence grade.'),
      O('grade', 'string', '--list: only this grade (A, B, C or D).'),
    ],
    examples: ['sn principle fitts', 'sn principle "peak-end"', 'sn principle --list --grade A'],
  },
  {
    name: 'mcp', group: 'agents', module: 'host', summary: 'Start the MCP server on stdio (for an agent host, not a terminal)',
    usage: 'sn mcp [--config]',
    options: [O('config', 'boolean', 'Print the JSON a host needs to start this server, and exit.')],
    examples: ['sn mcp', 'sn mcp --config', 'claude mcp add second-nature -- sn mcp'],
  },
  {
    name: 'install', group: 'agents', module: 'host', summary: 'Copy the skills and reviewers to another host (dry run unless --yes)', open: true,
    usage: 'sn install <codex|gemini|cursor|copilot|opencode|all|claude> [--user] [--yes] [options of tools/install.mjs]',
    args: '<host>',
    options: [
      O('user', 'boolean', 'Install for the current user instead of this project.'),
      O('yes', 'boolean', 'Really copy.', { alias: 'y' }),
    ],
    examples: ['sn install codex', 'sn install cursor --yes', 'sn install all --user --yes', 'sn install claude'],
  },
  {
    name: 'doctor', group: 'health', module: 'doctor', summary: 'Check Node, this copy, optional parts, a browser for render, and the project',
    usage: 'sn doctor [--dir .]',
    options: [O('dir', 'string', 'Project folder to check (default: the current folder).')],
    examples: ['sn doctor', 'sn doctor --json'],
    exits: { 3: 'Node is too old or this copy is incomplete' },
  },
  {
    name: 'shell', aliases: ['workspace'], group: 'health', module: null, summary: 'The interactive workspace (what sn opens in a terminal)',
    usage: 'sn shell [--theme light|dark] [--no-history] [--plain]',
    options: [
      O('theme', 'string', 'light or dark; default from COLORFGBG when the terminal sets it, else dark.'),
      O('no-history', 'boolean', 'Neither read nor write the command history file.'),
      O('plain', 'boolean', 'Print the plain help instead (for screen readers and logs).'),
    ],
    examples: ['sn', 'sn shell --theme light', 'sn --plain'],
  },
  {
    name: 'help', group: 'health', module: null, summary: 'Help for sn or one command',
    usage: 'sn help [command]',
    args: '[command]',
    options: [],
    examples: ['sn help', 'sn help palette'],
  },
];

/** A command by name or alias. */
export function findCommand(name) {
  return COMMANDS.find((c) => c.name === name || (c.aliases || []).includes(name)) || null;
}

/** Exit codes, the same for every command. */
export const EXIT = {
  0: 'Success.',
  1: 'Finished, with findings: a failed check, a contrast below the floor, an audit in strict mode.',
  2: 'Usage error: an unknown command or option, or a value that cannot be used.',
  3: 'Environment: Node too old, a part of the package missing, no browser for render.',
  4: 'Internal error: a bug in sn. Run again with SN_DEBUG=1 and report it.',
};
