/**
 * second-nature · story.js
 *
 * Tells a story with the scroll and with cuts, and plays the same story as a film.
 * The browser keeps the scroll: this reads where the person is and never moves the page, except to do
 * what they asked (play, a link, a step, or a snap they can interrupt).
 *
 * Planning (pure)
 *   pace(beats)                     distance → progress, with holds where the picture stands still
 *   plan(scenes)                    scenes and the segues between them, on one line of screens and one of seconds
 *   readingTime(words)              how long a caption has to stand, in seconds and in screens
 *
 * Following (pure)
 *   chase(state, goal, dt, half)    a damped follower: exact for a steady hand, the same at any frame rate
 *
 * Cuts (pure)
 *   between(a, b, p)                a shape on its way from one place, size and turn to another
 *   align(shape, onto)              the move that lays one shape exactly over another
 *   segue(kind, p, options)         how to place, clip and light two scenes: SEGUES lists the kinds
 *   matchOutline(a, b, p)           the outline of one shape turning into the outline of another
 *
 * Camera
 *   cameraTrack(poses)              position, zoom and turn along the story, zoom in equal ratios
 *   parallax(camera, depth)         where a layer goes, by its true distance
 *   composer(write)                 many hands on one camera, one write a frame
 *   flip(p, count, holds)           which page of a flip-book is up
 *
 * On the page
 *   story(root, { scenes })         sticky stage, scenes, captions, scene list, links, film, print
 *   frames(film, { fps })           every frame in order, for a video
 *   wantsStills()                   whether to begin with stills
 *
 * Distances are in screens (one height of the window), time in seconds. Shapes are { x, y, r, turn } in
 * pixels from the middle of the frame, turn in degrees. Without script the page is an ordinary article.
 */

import { prefersReducedMotion } from './physics.js';
import { resample, alignStart, morph } from './shapes.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (p) => p * p * (3 - 2 * p);
const lerp = (a, b, p) => a + (b - a) * p;
const RAD = Math.PI / 180;

/* ── Planning ───────────────────────────────────────────────────────────── */

const BEATS = Object.freeze([{ to: 0.5, screens: 0.4, seconds: 2 }, { screens: 0.6, seconds: 3 }, { to: 1, screens: 0.3, seconds: 1.5 }].map(Object.freeze));

/**
 * Beats → { screens, seconds, holds, at(screens) }. A beat with `to` moves to that progress; a beat without
 * one is a hold. Every move starts and ends at rest, so the edge of a hold is never felt as a jerk.
 */
export function pace(beats = BEATS) {
  const legs = [];
  const holds = [];
  let s = 0;
  let t = 0;
  let p = 0;
  for (const b of beats) {
    const screens = b.screens ?? 0.5;
    const seconds = b.seconds ?? screens * 4;
    if (!(screens > 0) || !(seconds > 0)) throw new Error('pace: a beat needs screens and seconds above 0');
    const to = b.to ?? p;
    if (to < p) throw new Error('pace: progress cannot run backwards');
    legs.push({ s, t, screens, seconds, p, to, ease: b.ease ?? smooth });
    if (b.to === undefined) holds.push({ from: s, to: s + screens, p, t, seconds });
    s += screens;
    t += seconds;
    p = to;
  }
  return {
    legs, holds, screens: s, seconds: t,
    at(distance) {
      const d = clamp(distance, 0, s);
      let i = 0;
      while (i < legs.length - 1 && d >= legs[i + 1].s) i++;
      const l = legs[i];
      return l.p + (l.to - l.p) * l.ease(clamp((d - l.s) / l.screens, 0, 1));
    },
  };
}

/** How long words must stand. 200 words a minute is unhurried for a caption; the first glance costs half a second. */
export function readingTime(words, { perMinute = 200, glance = 0.5, screensPerSecond = 0.18 } = {}) {
  const n = typeof words === 'number' ? words : words.trim().split(/\s+/).filter(Boolean).length;
  const seconds = n ? glance + (n * 60) / perMinute : 0;
  return { words: n, seconds, screens: seconds * screensPerSecond };
}

/**
 * Lay scenes end to end. Each scene: { id, beats, segue: { kind, screens, seconds, … } }, where the segue
 * leads to the next one. Returns the whole line, with at(screens) → where we are, and both conversions.
 */
export function plan(scenes) {
  if (!scenes?.length) throw new Error('plan: no scenes');
  const list = [];
  const cuts = [];
  const knots = [[0, 0]];
  let s = 0;
  let t = 0;
  scenes.forEach((scene, index) => {
    const own = pace(scene.beats);
    const holds = own.holds.map((h) => ({ from: s + h.from, to: s + h.to, at: s + (h.from + h.to) / 2, p: h.p, seconds: t + h.t + h.seconds / 2 }));
    const rest = holds[0] ?? { from: s, to: s + own.screens, at: s + own.screens / 2, p: own.at(own.screens / 2), seconds: t + own.seconds / 2 };
    for (const l of own.legs) knots.push([s + l.s + l.screens, t + l.t + l.seconds]);
    list.push({ id: scene.id ?? `scene-${index + 1}`, index, from: s, to: s + own.screens, start: t, end: t + own.seconds, holds, rest, own });
    s += own.screens;
    t += own.seconds;
    if (index === scenes.length - 1) return;
    const { kind = 'cut', screens = 0.7, seconds = 1.2 } = scene.segue ?? {};
    cuts.push({ ...scene.segue, kind, index, from: s, to: s + screens, mid: s + screens / 2, start: t, end: t + seconds });
    s += screens;
    t += seconds;
    knots.push([s, t]);
  });
  const convert = (v, a, b) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][a] < v) i++;
    const [k, l] = [knots[i - 1], knots[i]];
    return lerp(k[b], l[b], clamp((v - k[a]) / (l[a] - k[a]), 0, 1));
  };
  return {
    scenes: list, cuts, screens: s, seconds: t,
    secondsAt: (distance) => convert(distance, 0, 1),
    screensAt: (seconds) => convert(seconds, 1, 0),
    /** → { index, p, cut, q, screens, seconds }. `cut` is null outside a segue, q is how far through it is. */
    at(distance, out = {}, stills = false) {
      const d = clamp(distance, 0, s);
      const cut = cuts.find((c) => d > c.from && d < c.to) ?? null;
      let index = cut ? cut.index + (d >= cut.mid ? 1 : 0) : list.findIndex((x) => d <= x.to);
      if (index < 0) index = list.length - 1;
      const scene = list[index];
      out.index = index;
      out.p = stills ? scene.rest.p : scene.own.at(d - scene.from);
      out.cut = stills ? null : cut;
      out.q = cut && !stills ? (d - cut.from) / (cut.to - cut.from) : 0;
      out.screens = stills ? scene.rest.at : d;
      out.seconds = stills ? scene.rest.seconds : convert(d, 0, 1);
      return out;
    },
  };
}

/* ── Following ──────────────────────────────────────────────────────────── */

/**
 * Move state { x, v, goal } towards `goal` over dt seconds, as a critically damped spring. The goal is taken
 * to have moved evenly since the last call, which makes the answer exact for a steady scroll: 30, 60 and
 * 120 frames a second give the same place. `half` is the seconds to close half of a sudden gap.
 */
export function chase(state, goal, dt, half = 0.07) {
  if (dt <= 0) return state;
  const w = 1.6783469900166605 / half; // where (1 + u)·e^−u is one half
  const pull = (goal - state.goal) / dt;
  const lag = (2 * pull) / w;
  const a = state.x - state.goal + lag;
  const b = state.v - pull + w * a;
  const e = Math.exp(-w * dt);
  state.x = goal - lag + (a + b * dt) * e;
  state.v = pull + (b - w * (a + b * dt)) * e;
  state.goal = goal;
  return state;
}

/* ── Cuts ───────────────────────────────────────────────────────────────── */

/** Part of the way from shape a to shape b. Size grows by equal ratios, which is how the eye takes a zoom. */
export function between(a, b, p, out = {}) {
  out.x = lerp(a.x, b.x, p);
  out.y = lerp(a.y, b.y, p);
  out.r = a.r * (b.r / a.r) ** p;
  out.turn = lerp(a.turn ?? 0, b.turn ?? 0, p);
  return out;
}

/** The move { x, y, scale, turn } about the middle of the frame that lays `shape` exactly on `onto`. */
export function align(shape, onto, out = {}) {
  const scale = onto.r / shape.r;
  const turn = (onto.turn ?? 0) - (shape.turn ?? 0);
  const [c, s] = [Math.cos(turn * RAD) * scale, Math.sin(turn * RAD) * scale];
  out.x = onto.x - (shape.x * c - shape.y * s);
  out.y = onto.y - (shape.x * s + shape.y * c);
  out.scale = scale;
  out.turn = turn;
  return out;
}

/** Outlines are lists of [x, y] about their own middle, with a radius near 1. The start is matched, so nothing twists. */
export function matchOutline(a, b, p, { points = 72 } = {}) {
  const from = resample(a, points, true);
  return morph(from, alignStart(from, resample(b, points, true)), p);
}

const lay = (o) => Object.assign(o, { show: true, x: 0, y: 0, scale: 1, turn: 0, light: 1, clip: 'none' });
const px = (n) => `${Math.round(n * 10) / 10}px`;
const circle = (s, r, w, h) => `circle(${px(Math.max(0, r))} at ${px(w / 2 + s.x)} ${px(h / 2 + s.y)})`;
const poly = (list) => `polygon(${list.map(([x, y]) => `${px(x)} ${px(y)}`).join(',')})`;
/** From the shape's middle to the farthest corner: a circle this big covers the frame. */
const cover = (s, w, h) => Math.hypot(w / 2 + Math.abs(s.x), h / 2 + Math.abs(s.y));

/**
 * Each takes (p, o, a, b, out) and writes what the outgoing scene a and the incoming scene b do.
 * o: { w, h, from, to, … }. `scale` and `turn` are about the middle of the frame, clips are in the scene's
 * own pixels, `light` is 0 (dark) to 1. b lies over a unless out.top is 'a'.
 */
export const SEGUES = Object.freeze({
  /** A plain cut. `lead` seconds before it, its sound may begin: see story({ onCue }). */
  cut(p, o, a, b) { a.show = p < 0.5; b.show = !a.show; },

  /** The shape in a travels to where the shape in b is; halfway, at full speed, the scene behind it is another. */
  match(p, o, a, b, out) {
    const at = between(o.from, o.to, smooth(p), out.shape ??= {});
    if (o.spin) at.turn += o.spin * p;
    a.show = p < 0.5;
    b.show = !a.show;
    align(a.show ? o.from : o.to, at, a.show ? a : b);
  },

  /** Something wide goes across and takes the old scene with it. out.pass is the middle of that thing. */
  pass(p, o, a, b, out) {
    const { w, h, wide = w * 0.4, from = 'right', lean = 0 } = o;
    const way = from === 'right' ? 1 : -1;
    const x = out.pass = way * lerp(w / 2 + wide, -w / 2 - wide, p);
    const e = w / 2 + x;
    const d = lean * h * 0.5;
    const far = way > 0 ? w + Math.abs(d) + 1 : -Math.abs(d) - 1;
    b.clip = poly([[e + d, 0], [far, 0], [far, h], [e - d, h]]);
  },

  /** The camera goes in through a hole (o.from) and comes out in the scene behind it. */
  hole(p, o, a, b, out) {
    const { w, h, from, grow = 0.1 } = o;
    const k = Math.min(1, p / 0.92) ** 1.6;
    const size = (cover({ x: 0, y: 0 }, w, h) * 1.04 / from.r) ** k; // equal ratios: a steady walk, not a lunge
    const near = 1 - (size > 1 ? (1 - 1 / size) : 0);
    a.scale = size;
    a.x = from.x * near - from.x * size;
    a.y = from.y * near - from.y * size;
    a.show = p < 0.92;
    const [cx, cy, r] = [w / 2 + from.x, h / 2 + from.y, from.r].map((n) => Math.round(n * 10) / 10);
    a.clip = `path(evenodd,"M0 0H${w}V${h}H0ZM${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`;
    b.scale = 1 - grow * (1 - smooth(p));
    b.x = from.x * near * (1 - smooth(p));
    b.y = from.y * near * (1 - smooth(p));
    out.top = 'a';
  },

  /** The camera is thrown round and lands slightly past the mark. out.speed (screens per unit of p) is for the streaks. */
  whip(p, o, a, b, out) {
    const { w, over = 0.03, from = 'right' } = o;
    const go = (q) => { const k = clamp(q / 0.7, 0, 1); return k < 1 ? k * k * (3 - 2 * k) * (1 + over) : 1 + over * (1 - smooth((q - 0.7) / 0.3)); };
    const at = go(p);
    const way = from === 'right' ? 1 : -1;
    out.speed = (go(Math.min(1, p + 0.005)) - go(Math.max(0, p - 0.005))) / 0.01;
    a.x = -way * at * w;
    b.x = way * (1 - at) * w;
    a.show = at < 1;
    b.show = p > 0;
  },

  /** Closes on one thing, a breath of dark, opens on the next. Closing is quicker. */
  iris(p, o, a, b) {
    const { w, h, from = { x: 0, y: 0 }, to = { x: 0, y: 0 } } = o;
    a.show = p < 0.4;
    b.show = p > 0.46;
    if (a.show) a.clip = circle(from, cover(from, w, h) * (1 - smooth(p / 0.4)), w, h);
    else if (b.show) b.clip = circle(to, cover(to, w, h) * smooth((p - 0.46) / 0.54), w, h);
  },

  /** Slats turn over one after another: blinds, shutters, a fence going by. */
  blinds(p, o, a, b) {
    const { w, h, slats = 9, stagger = 0.4 } = o;
    const list = [[0, 0]];
    for (let i = 0; i < slats; i++) {
      const own = smooth(clamp((p - (i / (slats - 1 || 1)) * stagger) / (1 - stagger), 0, 1));
      const x = (i / slats) * w;
      const e = x + own * (w / slats) + (own === 1 ? 0.5 : 0);
      list.push([x, 0], [x, h], [e, h], [e, 0]);
    }
    b.clip = poly(list);
    b.show = p > 0;
  },

  /** Two doors slide apart, or shut if o.shut is set. */
  doors(p, o, a, b, out) {
    const { w, shut = false } = o;
    const open = smooth(shut ? 1 - p : p) * w * 0.5;
    const gap = `inset(0 ${px(w / 2 - open)})`;
    if (shut) { a.clip = gap; out.top = 'a'; a.show = p < 1; } else b.clip = gap;
    b.show = p > 0;
  },

  /** One lamp goes down, a moment of dark, another comes up. */
  light(p, o, a, b) {
    const { gap = 0.12 } = o;
    const half = (1 - gap) / 2;
    a.light = 1 - smooth(clamp(p / half, 0, 1));
    b.light = smooth(clamp((p - half - gap) / half, 0, 1));
    a.show = a.light > 0;
    b.show = p > half;
  },
});

/** Where the two scenes stand at p, 0 to 1. Pass the same `out` each frame and nothing is allocated for it. */
export function segue(kind, p, options, out = { a: {}, b: {} }) {
  const run = SEGUES[kind];
  if (!run) throw new Error(`segue: no such kind: ${kind}. There are ${Object.keys(SEGUES).join(', ')}`);
  lay(out.a);
  lay(out.b);
  out.top = 'b';
  run(clamp(p, 0, 1), options, out.a, out.b, out);
  return out;
}

/* ── Camera ─────────────────────────────────────────────────────────────── */

/** Poses { at, x, y, zoom, turn, ease } → at(p). Two equal poses in a row are a hold. */
export function cameraTrack(poses) {
  const list = poses.map((k) => ({ x: 0, y: 0, zoom: 1, turn: 0, ease: smooth, ...k }));
  if (!list.length || list.some((k, i) => i && k.at <= list[i - 1].at)) throw new Error('cameraTrack: poses need rising `at`');
  return {
    at(p, out = {}) {
      let i = 0;
      while (i < list.length - 1 && p >= list[i + 1].at) i++;
      const a = list[i];
      const b = list[Math.min(i + 1, list.length - 1)];
      const q = b === a ? 0 : b.ease(clamp((p - a.at) / (b.at - a.at), 0, 1));
      out.zoom = a.zoom * (b.zoom / a.zoom) ** q;
      // While zooming, the point being approached must not swing past: travel is measured in the picture, not on the screen.
      const r = a.zoom === b.zoom ? q : (1 - (a.zoom / b.zoom) ** q) / (1 - a.zoom / b.zoom);
      out.x = lerp(a.x, b.x, r);
      out.y = lerp(a.y, b.y, r);
      out.turn = lerp(a.turn, b.turn, q);
      return out;
    },
  };
}

/** A layer `depth` times as far away as the subject (depth 1) moves 1 ÷ depth as much, and grows as much less. */
export function parallax(camera, depth = 1, out = {}) {
  const near = 1 / depth;
  out.scale = 1 / (1 + near * (1 / camera.zoom - 1)); // a dolly: what is far hardly grows
  out.x = -camera.x * near * out.scale;
  out.y = -camera.y * near * out.scale;
  out.turn = -camera.turn;
  return out;
}

/** The scroll, the pointer and a breath of drift each keep their own offset; one function adds them and writes once. */
export function composer(write) {
  const hands = new Map();
  const sum = { x: 0, y: 0, zoom: 1, turn: 0 };
  return {
    set(name, { x = 0, y = 0, zoom = 1, turn = 0 }) {
      const h = hands.get(name) ?? hands.set(name, {}).get(name);
      h.x = x; h.y = y; h.zoom = zoom; h.turn = turn;
    },
    remove: (name) => hands.delete(name),
    write() {
      sum.x = sum.y = sum.turn = 0;
      sum.zoom = 1;
      for (const h of hands.values()) { sum.x += h.x; sum.y += h.y; sum.turn += h.turn; sum.zoom *= h.zoom; }
      write(sum);
      return sum;
    },
  };
}

/** Which of `count` pages is up at p. `holds` lists pages that stay longer: { 3: 4 } keeps page 3 for four turns. */
export function flip(p, count, holds = {}) {
  let total = 0;
  for (let i = 0; i < count; i++) total += holds[i] ?? 1;
  let left = clamp(p, 0, 1) * total;
  for (let i = 0; i < count; i++) if ((left -= holds[i] ?? 1) < 0) return i;
  return count - 1;
}

/* ── On the page ────────────────────────────────────────────────────────── */

const CSS = `
[data-story=live]{position:relative;overflow:clip;view-timeline:--story block}
[data-story=live]>[data-stage]{position:sticky;top:0;height:100vh;height:100lvh;overflow:clip;contain:strict}
[data-story=live]>[data-scene]{position:absolute;inset-inline:0;pointer-events:none}
[data-story=live] [data-frame]{position:sticky;top:0;height:100vh;height:100svh}
[data-story=live] [data-picture]{position:absolute;inset:0;overflow:clip;transform-origin:50% 50%}
[data-story=live] [data-picture][data-off]{visibility:hidden;content-visibility:hidden}
[data-story=live] [data-words]{opacity:0}
[data-story=live] [data-words][data-on]{opacity:1;pointer-events:auto}
[data-story=live][data-begun] [data-words]{transition:opacity .16s linear}
[data-story=live][data-begun] [data-words][data-on]{transition:opacity .32s linear .1s}
[data-story=live] [data-still]{display:none}
@keyframes sn-story{from{scale:0 1}}
@supports (animation-timeline:--story){[data-story=live] [data-progress]{animation:sn-story linear both;animation-timeline:--story;animation-range:contain 0% contain 100%}}
@media print{[data-story=live]{height:auto!important}[data-story=live]>[data-stage]{display:none}[data-story=live]>[data-scene]{position:static;height:auto!important;break-inside:avoid}[data-story=live] [data-frame]{position:static;height:auto}[data-story=live] [data-words]{opacity:1}[data-story=live] [data-still]{display:block}[data-story=live] [data-picture]{position:relative;height:60vh;visibility:visible;content-visibility:visible;transform:none!important;clip-path:none!important}}
`;

const LEAVES = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/**
 * Markup, in reading order:
 *   <main id="tale">
 *     <div data-stage><canvas></canvas></div>              one picture for all scenes, if you draw it yourself
 *     <section data-scene id="dusk"><div data-frame>
 *       <div data-picture>…<img data-depth="4">…</div>     or a picture for each scene
 *       <p data-words="0 .6">…</p>                         shown from 0 to .6 of the scene
 *       <img data-still>                                   for print and for no script
 *     </div></section>
 *   </main>
 */
export function story(root, {
  scenes, half = 0.07, snap = false, list = null, link = true, jump = 1.6, title = 'Scenes',
  onFrame = () => {}, onScene = () => {}, onCue = null, onState = () => {},
} = {}) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const sections = [...root.querySelectorAll(':scope > [data-scene]')];
  const specs = (scenes ?? sections.map((s) => ({ id: s.id }))).map((s, i) => ({ id: sections[i]?.id, ...s }));
  if (specs.length !== sections.length) throw new Error(`story: ${specs.length} scenes planned, ${sections.length} on the page`);
  const line = plan(specs);
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)');
  const off = new AbortController();
  const on = (target, type, fn, more) => target.addEventListener(type, fn, { signal: off.signal, passive: true, ...more });
  const before = { state: root.getAttribute('data-story'), style: root.getAttribute('style'), sections: sections.map((s) => s.getAttribute('style')) };

  const style = doc.createElement('style');
  style.textContent = CSS;
  doc.head.append(style);
  root.dataset.story = 'live';
  root.style.height = `calc(${line.screens + 1} * 100svh)`;

  const acts = sections.map((el, i) => {
    const s = line.scenes[i];
    const from = line.cuts[i - 1]?.from ?? 0;
    const to = line.cuts[i]?.to ?? line.screens;
    el.style.top = `calc(${from} * 100svh)`;
    el.style.height = `calc(${to - from + 1} * 100svh)`;
    el.style.scrollMarginTop = `calc(${from - s.rest.at} * 100svh)`; // a link lands on the hold, even before any script runs
    return {
      el, picture: el.querySelector('[data-picture]'), shown: null, put: '',
      camera: specs[i].camera ? cameraTrack(specs[i].camera) : null,
      layers: [...el.querySelectorAll('[data-depth]')].map((n) => ({ n, depth: +n.dataset.depth || 1 })),
      pages: [...el.querySelectorAll('[data-flip]')].map((n) => ({ kids: [...n.children], up: -1 })),
      words: [...el.querySelectorAll('[data-words]')].map((n) => { const [a = 0, b = 1] = (n.dataset.words || '0 1').trim().split(/\s+/).map(Number); return { n, a, b, on: null }; }),
    };
  });

  /* Sizes are read here and nowhere else. */
  let [w, h, unit, top] = [0, 0, 1, 0];
  const shapes = new Map();
  function measure() {
    const box = root.getBoundingClientRect();
    unit = box.height / (line.screens + 1) || 1;
    top = box.top + win.scrollY;
    w = root.clientWidth;
    h = root.querySelector(':scope > [data-stage]')?.clientHeight || unit;
    shapes.clear();
    line.cuts.forEach((c) => shapes.set(c, { ...c, w, h, from: place(specs[c.index].segue?.from, c.index, 1), to: place(specs[c.index].segue?.to, c.index + 1, 0) }));
  }
  /** A shape may be given as numbers, as a function of the frame, or as a selector inside the scene. */
  function place(shape, index, p) {
    if (typeof shape === 'function') return shape(w, h);
    if (typeof shape !== 'string' || !/^[.#[a-z]/i.test(shape) || shape === 'left' || shape === 'right') return shape;
    const el = acts[index].el.querySelector(shape);
    const pic = acts[index].picture;
    if (!el || !pic) return undefined;
    move(acts[index], p); // where its camera will be when the cut comes
    const keep = pic.style.cssText;
    pic.style.cssText = '';
    const [r, f] = [el.getBoundingClientRect(), pic.getBoundingClientRect()];
    pic.style.cssText = keep;
    return { x: r.left + r.width / 2 - f.left - f.width / 2, y: r.top + r.height / 2 - f.top - f.height / 2, r: Math.max(r.width, r.height) / 2, turn: 0 };
  }

  const spot = { x: 0, v: 0, goal: 0 };
  const now = { index: -1, p: 0, cut: null, q: 0, screens: 0, seconds: 0, velocity: 0, direction: 1, playing: false, still: false };
  const pose = { a: {}, b: {} };
  const eye = {};
  const shift = {};
  let index = -1;
  const heard = new Set();
  let [frame, then, dead, seen] = [0, 0, false, true];
  let [clock, rate, playing, ours] = [0, 0, false, -1];

  /** The scene's own camera at p, each layer by its distance. */
  function move(act, p) {
    if (!act.camera) return;
    act.camera.at(p, eye);
    for (const l of act.layers) { parallax(eye, l.depth, shift); l.n.style.transform = `rotate(${shift.turn.toFixed(3)}deg) translate(${shift.x.toFixed(2)}px,${shift.y.toFixed(2)}px) scale(${shift.scale.toFixed(4)})`; }
  }
  const write = (act, s) => {
    const shown = !!s?.show && (s.light ?? 1) > 0;
    if (act.shown !== shown) { act.shown = shown; act.picture?.toggleAttribute('data-off', !shown); }
    if (!shown || !act.picture) return;
    const put = `translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) rotate(${s.turn.toFixed(3)}deg) scale(${s.scale.toFixed(4)})|${s.clip}|${s.light.toFixed(3)}|${s.z}`;
    if (put === act.put) return;
    act.put = put;
    const [move, clip, light, z] = put.split('|');
    const css = act.picture.style;
    css.transform = move.startsWith('translate(0.00px,0.00px) rotate(0.000deg) scale(1.0000)') ? 'none' : move;
    css.clipPath = clip;
    css.opacity = light;
    act.el.style.zIndex = z;
  };

  function draw() {
    now.still = calm.matches;
    line.at(spot.x, now, now.still);
    now.velocity = now.still ? 0 : spot.v;
    if (Math.abs(spot.v) > 0.02) now.direction = Math.sign(spot.v);
    now.playing = playing;
    now.pose = null;
    if (now.cut && acts[now.cut.index].picture) {
      const c = shapes.get(now.cut);
      segue(c.kind, now.q, c, pose);
      now.pose = pose;
      pose.a.z = pose.top === 'a' ? 2 : 1;
      pose.b.z = pose.top === 'a' ? 1 : 2;
    }
    acts.forEach((act, i) => {
      const inCut = now.pose && (i === now.cut.index || i === now.cut.index + 1);
      if (inCut) write(act, i === now.cut.index ? pose.a : pose.b);
      else write(act, i === now.index ? REST : null);
      if (act.shown) {
        const p = i === now.index ? now.p : i < now.index ? 1 : 0;
        move(act, p);
        for (const f of act.pages) { const up = flip(p, f.kids.length); if (up !== f.up) { f.up = up; f.kids.forEach((k, j) => { k.style.visibility = j === up ? 'visible' : 'hidden'; }); } }
      }
      for (const t of act.words) {
        const say = i === now.index && (now.still || (now.p >= t.a - 1e-6 && now.p <= t.b + 1e-6)) && !(now.cut && Math.abs(now.q - 0.5) < 0.12);
        if (say !== t.on) { t.on = say; t.n.toggleAttribute('data-on', say); }
      }
    });
    if (now.index !== index) {
      const old = index;
      index = now.index;
      mark(index);
      onScene(line.scenes[index], old < 0 ? null : line.scenes[old], now);
    }
    onFrame(now);
  }

  /** Sound goes ahead of its picture: a cue is called `lead` seconds before the cut, judged by the present speed. */
  function cues(perSecond) {
    if (!onCue) return;
    for (const c of line.cuts) {
      const away = c.mid - spot.x;
      if (Math.abs(away) > 0.6) heard.delete(c);
      else if (!heard.has(c) && perSecond > 0 && away >= -0.05 && away / perSecond < (c.lead ?? 0.4)) { heard.add(c); onCue({ cut: c, to: line.scenes[c.index + 1], in: Math.max(0, away / perSecond) }); }
    }
  }

  function tick(ms) {
    frame = 0;
    if (dead || doc.hidden || !seen) return;
    const dt = Math.min((ms - then) / 1000, 0.1);
    then = ms;
    let busy = false;
    if (playing || rate > 0) {
      rate += ((playing ? 1 : 0) - rate) * (1 - 2 ** (-dt / 0.09));
      if (!playing && rate < 0.02) rate = 0;
      const was = spot.x;
      clock = Math.min(line.seconds, clock + dt * rate);
      spot.x = spot.goal = line.screensAt(clock);
      spot.v = dt > 0 ? (spot.x - was) / dt : 0;
      hold();
      if (clock >= line.seconds) { rate = 0; if (playing) film.pause(); }
      busy = playing || rate > 0;
    } else if (calm.matches) {
      spot.x = spot.goal;
      spot.v = 0;
    } else {
      chase(spot, spot.goal, dt, half);
      if (Math.abs(spot.x - spot.goal) * unit < 0.3 && Math.abs(spot.v) * unit < 4) { spot.x = spot.goal; spot.v = 0; } else busy = true;
    }
    if (busy || spot.v) cues(spot.v);
    draw();
    if (busy) wake();
  }
  function wake() {
    if (frame || dead || doc.hidden || !seen) return;
    if (!then || performance.now() - then > 120) then = performance.now() - 16;
    frame = win.requestAnimationFrame(tick);
  }

  /** Keep the page where the film is, so that stopping it leaves the person in the right place. */
  function hold() {
    const y = Math.round(top + spot.x * unit);
    if (y !== ours) win.scrollTo({ top: (ours = y), behavior: 'instant' });
  }
  function follow(goal) {
    // A link across the story is a cut, not a ride through everything between.
    if (Math.abs(goal - spot.x) > jump) { spot.x = goal; spot.v = 0; }
    spot.goal = goal;
    wake();
  }
  const here = () => clamp((win.scrollY - top) / unit, 0, line.screens);

  /* ── The person ── */
  let [touching, quiet, glide] = [false, 0, null];
  const yieldNow = () => { glide = null; clearTimeout(quiet); if (playing) film.pause(); };
  on(win, 'scroll', () => {
    if (ours >= 0 && Math.abs(win.scrollY - ours) <= 2) return;
    if (playing) film.pause();
    ours = -1;
    follow(here());
    if (snap && !glide) { clearTimeout(quiet); quiet = setTimeout(settle, 170); }
  });
  for (const type of ['wheel', 'touchstart']) on(win, type, () => { touching = type === 'touchstart'; yieldNow(); });
  for (const type of ['touchend', 'touchcancel']) on(win, type, () => { touching = false; if (snap) quiet = setTimeout(settle, 260); });
  on(win, 'keydown', (e) => { if (LEAVES.has(e.key) && !(e.target.closest?.('button,input,select,textarea,a[role]') )) yieldNow(); });
  on(win, 'pointerdown', () => { glide = null; });

  /** Close to a hold and at rest: ease the page onto it. The smallest touch cancels it. */
  function settle() {
    if (touching || playing || calm.matches || dead) return;
    const reach = snap.reach ?? 0.3;
    const at = here();
    let best = null;
    for (const s of line.scenes) for (const k of s.holds) { const d = at < k.from ? k.from - at : at > k.to ? k.to - at : 0; if (d === 0) return; if (!best || Math.abs(d) < Math.abs(best)) best = d; }
    if (best === null || Math.abs(best) > reach) return;
    const [from, start, long] = [win.scrollY, performance.now(), 320 + Math.abs(best) * 500];
    const mine = glide = (ms) => {
      if (glide !== mine || dead) return;
      const p = clamp((ms - start) / long, 0, 1);
      win.scrollTo({ top: from + best * 1.02 * unit * (1 - (1 - p) ** 3), behavior: 'instant' });
      if (p < 1) win.requestAnimationFrame(mine); else glide = null;
    };
    win.requestAnimationFrame(mine);
  }

  /* ── Links, list, focus ── */
  let nav = null;
  let links = [];
  if (list) {
    links = [...list.querySelectorAll('a[href^="#"]')];
    if (!links.length) {
      nav = doc.createElement('ol');
      specs.forEach((s) => { const li = doc.createElement('li'); const a = doc.createElement('a'); a.href = `#${s.id}`; a.textContent = s.name ?? sections.find((x) => x.id === s.id)?.querySelector('h1,h2,h3')?.textContent ?? s.id; li.append(a); nav.append(li); links.push(a); });
      list.append(nav);
    }
    if (!list.hasAttribute('aria-label') && !list.hasAttribute('aria-labelledby')) list.setAttribute('aria-label', title);
    on(list, 'keydown', (e) => {
      const go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key] ?? (e.key === 'Home' ? -99 : e.key === 'End' ? 99 : 0);
      if (!go || !e.target.closest('a')) return;
      e.preventDefault();
      const to = clamp(links.indexOf(e.target.closest('a')) + go, 0, links.length - 1);
      links[to].focus();
      film.go(to);
    }, { passive: false });
  }
  function mark(i) {
    links.forEach((a) => { if (a.hash === `#${line.scenes[i].id}`) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    if (link && linked && win.location.hash !== `#${line.scenes[i].id}`) try { win.history.replaceState(win.history.state, '', `#${line.scenes[i].id}`); } catch { /* a sandboxed frame */ }
  }
  let linked = false; // the address follows only after the person has moved
  on(win, 'scroll', () => { linked = true; }, { once: true });
  on(root, 'focusin', (e) => {
    const i = sections.findIndex((s) => s.contains(e.target));
    if (i >= 0 && i !== now.index && e.target.matches(':focus-visible')) film.go(i);
  });

  /* ── The film ── */
  const film = {
    plan: line, state: now, get duration() { return line.seconds; }, get seconds() { return line.secondsAt(spot.x); }, get playing() { return playing; },
    play() {
      if (playing) return film;
      glide = null;
      clock = line.secondsAt(here());
      if (clock > line.seconds - 0.05) clock = 0;
      if (calm.matches) spot.x = spot.goal = line.screensAt(clock);
      ours = Math.round(win.scrollY);
      playing = true;
      onState(film);
      wake();
      return film;
    },
    pause() { if (playing) { playing = false; onState(film); } return film; },
    toggle: () => (playing ? film.pause() : film.play()),
    /** Go to a moment and draw it now. The same second is always the same picture. */
    seek(seconds, { scroll = true } = {}) {
      clock = clamp(seconds, 0, line.seconds);
      spot.x = spot.goal = line.screensAt(clock);
      spot.v = 0;
      if (scroll) hold();
      draw();
      return film;
    },
    /** To a scene's hold, by index or id. The picture cuts there. */
    go(to) {
      const s = typeof to === 'number' ? line.scenes[clamp(to, 0, line.scenes.length - 1)] : line.scenes.find((x) => x.id === to);
      if (!s) throw new Error(`story: no such scene: ${to}`);
      film.pause();
      rate = 0;
      return film.seek(s.rest.seconds);
    },
    /** Next hold or the one before. */
    step(by = 1) {
      const all = line.scenes.flatMap((s) => (s.holds.length ? s.holds : [s.rest]));
      const at = here();
      const next = by > 0 ? all.find((k) => k.from > at + 0.02) : [...all].reverse().find((k) => k.to < at - 0.02);
      film.pause();
      rate = 0;
      return next ? film.seek(next.seconds) : film;
    },
    refresh() { measure(); draw(); return film; },
    destroy() {
      dead = true;
      off.abort();
      clearTimeout(quiet);
      glide = null;
      if (frame) win.cancelAnimationFrame(frame);
      sizes.disconnect();
      watch.disconnect();
      style.remove();
      nav?.remove();
      links.forEach((a) => a.removeAttribute('aria-current'));
      const restore = (el, name, value) => (value === null ? el.removeAttribute(name) : el.setAttribute(name, value));
      restore(root, 'data-story', before.state);
      root.removeAttribute('data-begun');
      restore(root, 'style', before.style);
      acts.forEach((act, i) => {
        restore(act.el, 'style', before.sections[i]);
        act.picture?.removeAttribute('style');
        act.picture?.removeAttribute('data-off');
        act.words.forEach((t) => t.n.removeAttribute('data-on'));
        act.layers.forEach((l) => l.n.style.removeProperty('transform'));
        act.pages.forEach((f) => f.kids.forEach((k) => k.style.removeProperty('visibility')));
      });
    },
  };

  /* An address bar sliding away changes neither svh nor the width, so nothing here runs. Turning the phone does. */
  let first = true;
  const sizes = new ResizeObserver(() => {
    const keep = first ? null : spot.goal;
    const was = `${w}|${unit}`;
    measure();
    if (keep !== null && was !== `${w}|${unit}`) { spot.goal = keep; hold(); }
    first = false;
    then = 0;
    wake();
  });
  const watch = new IntersectionObserver((l) => { seen = l[l.length - 1].isIntersecting; if (!seen) film.pause(); wake(); });
  on(doc, 'visibilitychange', () => { if (doc.hidden) film.pause(); else { then = 0; wake(); } });
  on(calm, 'change', wake);
  measure();
  const at = win.location.hash && line.scenes.find((s) => `#${s.id}` === decodeURIComponent(win.location.hash));
  if (at) win.scrollTo({ top: top + at.rest.at * unit, behavior: 'instant' });
  spot.x = spot.goal = here();
  draw();
  sizes.observe(root);
  if (root.querySelector(':scope > [data-stage]')) sizes.observe(root.querySelector(':scope > [data-stage]'));
  watch.observe(root);
  // The first picture has its words from the start: captions fade only once a frame has been shown.
  win.requestAnimationFrame(() => win.requestAnimationFrame(() => { if (!dead) root.toggleAttribute('data-begun', true); }));
  return film;
}
const REST = Object.freeze({ show: true, x: 0, y: 0, scale: 1, turn: 0, light: 1, clip: 'none', z: 'auto' });

/**
 * Every frame of the film in order: for await (const f of frames(film, { fps: 30 })) save(f.index).
 * It waits for `ready` (fonts, textures) before the first and yields after each has been drawn, so a
 * screenshot taken inside the loop is that frame.
 */
export async function* frames(film, { fps = 30, from = 0, to = film.duration, ready } = {}) {
  await ready;
  const count = Math.round((to - from) * fps);
  for (let i = 0; i < count; i++) {
    film.seek(from + i / fps, { scroll: true });
    yield { index: i, count, seconds: from + i / fps };
  }
}

/** Whether to begin with stills. Ask before loading anything heavy for the moving version. */
export const wantsStills = () => prefersReducedMotion();
