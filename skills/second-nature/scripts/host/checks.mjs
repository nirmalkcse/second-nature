/**
 * second-nature · host/checks.mjs
 *
 * What a host will not forgive, from facts to faults. Pure, except inspect(), which is sent to the page as source.
 *
 *   inspect(options)                    runs in the panel → { page, texts, controls, areas, wide, fixed, body, font }
 *   layout(host, view)                  one opened view → faults of size, room, reach and overlap
 *   colour(host, view)                  one opened view → words and icons too faint; in forced or high contrast, controls with no edge
 *   themes(host, light, dark)           two views of one size → what stayed the same when the host turned dark
 *   plea(light, contrast)              two views → nothing answered the wish for more contrast
 *   focus(stops)                        pictures before and after each Tab → controls whose focus cannot be seen
 *   code(host, files)                   the panel's own files → code, fonts and styles from elsewhere; what a content policy blocks
 *   pack(host, files, sizeOf)           manifest and icons
 *   blocks(host, files)                 a Slack view or message against its limits
 *   gather(faults)                      the same fault in several places becomes one, worst first
 *   HARM                                the order: what makes a panel useless comes first
 *
 * A fault is { id, stop, where, said, fix, view? }. A stop would be seen by anybody, or refused by a store. The rest are notes.
 */
import { onGround, ratio } from '../eye/checks.mjs';
import { linear } from '../eye/raster.mjs';

/** Worst first, with what to do about each. */
export const HARM = Object.freeze({
  blank: 'Open its console: a script stopped before anything was drawn.',
  script: 'If it asked the host for something, that is not here. If not, mend it.',
  manifest: 'Correct the manifest: the host will not load it, or will load the wrong thing.',
  remote: 'Put the file in the package and point to it there.',
  blocked: 'Move it to a file of its own. The host\'s content policy will not run it.',
  sideways: 'Let it wrap, stack or shrink: width: 100%, min-width: 0, overflow-wrap: anywhere. A table becomes label and value.',
  cut: 'Give it room to wrap, or end it with an ellipsis and put the whole text in title.',
  hidden: 'Let the middle of the panel scroll: overflow-y: auto on one part, min-height: 0 on it in a flex column.',
  covered: 'Make the fixed bar part of the column, so the content ends above it.',
  contrast: 'Use a host pair that belongs together (ink on ground, button ink on button). Mark status with an icon, not with coloured words.',
  'ignores-host': 'Take ground and ink from the host\'s variables. sn host prints their names.',
  focus: 'Add :focus-visible { outline: 2px solid <the host\'s focus colour>; outline-offset: 1px }.',
  'keep-free': 'Move it out of that corner: the host draws there.',
  small: 'Make it at least 24 px each way, or leave 24 px between centres.',
  names: 'Give it words, or aria-label.',
  icons: 'Export the missing sizes. Redraw at 16; do not shrink the large one.',
  limits: 'Shorten it. The host refuses the whole message, not only the extra letters.',
  width: 'Set a width on body.',
  height: 'Shorten the first view, or put the main action in a bar that stays.',
  'own-colours': 'Use the host\'s variable, with your value only as the fallback.',
  'own-font': 'Use the host\'s font and size.',
  tiny: 'Use the host\'s small size.',
  more: 'Under @media (prefers-contrast: more), use the full ink for small print and draw the edges.',
  edges: 'Give it a border, even a transparent one: forced colours paint it.',
  inner: 'A part that scrolls sideways in a narrow panel is rarely found. Stack it.',
});
const RANK = Object.keys(HARM);
const add = (list, id, stop, where, said, more = {}) => { list.push({ id, stop, where, said, fix: HARM[id], ...more }); return list; };
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
const quote = (t) => `"${t.length > 38 ? `${t.slice(0, 36).trim()}…` : t}"`;

/** Runs in the page. Self-contained: its source is what is sent. */
export function inspect({ kind = 'panel' } = {}) {
  const root = document.documentElement, body = document.body, W = root.clientWidth, H = root.clientHeight;
  const memo = new Map(), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); pen.canvas.width = pen.canvas.height = 1;
  const bytes = (css) => { if (!memo.has(css)) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = css; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; memo.set(css, [d[0], d[1], d[2], Math.round(d[3] / 2.55) / 100]); } return memo.get(css); };
  const styles = new Map(), cs = (e) => { if (!styles.has(e)) styles.set(e, getComputedStyle(e)); return styles.get(e); };
  const seen = new Map();
  const shown = (e) => { if (!e || e === root) return true; if (seen.has(e)) return seen.get(e); const c = cs(e), r = e.getBoundingClientRect(); const ok = c.display !== 'none' && c.visibility === 'visible' && +c.opacity > 0.05 && !(c.position === 'absolute' && r.width <= 2 && r.height <= 2) && !/inset\(50%\)|^rect\(0/.test(`${c.clipPath} ${c.clip}`) && shown(e.parentElement); seen.set(e, ok); return ok; };
  const veil = (e) => { let o = 1; for (; e && e !== root; e = e.parentElement) o *= +cs(e).opacity; return o; };
  const label = (e) => { const c = (typeof e.className === 'string' ? e.className : '').trim().split(/\s+/).filter(Boolean)[0]; return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : c ? `.${c}` : ''}`; };
  const words = (e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
  const box = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height });

  /** What keeps a line from being seen whole: a box that clips it, or the frame itself. Stops at the first box that scrolls: what is there can be reached. */
  const cutBy = (e, q) => {
    let x = true, y = true;
    for (let p = e; p && p !== root; p = p.parentElement) {
      const c = cs(p); if (c.display === 'inline' || c.display === 'contents') continue;
      const r = p.getBoundingClientRect(), l = r.left + p.clientLeft, t = r.top + p.clientTop, clipX = /hidden|clip/.test(c.overflowX), clipY = /hidden|clip/.test(c.overflowY), whole = p === body;
      if (!whole || (clipX && cs(root).overflowX !== 'visible')) {
        if (x && clipX && (q.right > l + p.clientWidth + 2 || q.left < l - 2)) return { by: label(p), side: 'side', soft: c.textOverflow === 'ellipsis' || c.webkitLineClamp !== 'none', titled: !!e.closest('[title],[aria-label]') };
        if (y && clipY && (q.bottom > t + p.clientHeight + q.height * 0.25 || q.top < t - q.height * 0.25)) return { by: label(p), side: 'below', soft: c.webkitLineClamp !== 'none', titled: !!e.closest('[title],[aria-label]') };
      }
      if (/auto|scroll/.test(c.overflowX) && !whole) x = false; if (/auto|scroll/.test(c.overflowY) && !whole) y = false;
      if (c.position === 'fixed') break;
    }
    const frameX = /hidden|clip/.test(cs(root).overflowX) || (cs(root).overflowX === 'visible' && /hidden|clip/.test(cs(body).overflowX)), frameY = /hidden|clip/.test(cs(root).overflowY) || (cs(root).overflowY === 'visible' && /hidden|clip/.test(cs(body).overflowY));
    if (x && frameX && (q.right > W + 2 || q.left < -2)) return { by: 'the panel', side: 'side', soft: false };
    if (y && frameY && q.top > H - q.height * 0.5) return { by: 'the panel', side: 'under', soft: false };
    return null;
  };

  /** Mostly scrolled out of sight inside some part of the panel: it can be reached, and there is nothing to measure now. */
  const away = (e, q) => { let t = q.top, b = q.bottom, l = q.left, r = q.right; for (let p = e; p && p !== body && p !== root; p = p.parentElement) { const c = cs(p); if (c.overflowX === 'visible' && c.overflowY === 'visible') continue; const v = p.getBoundingClientRect(); t = Math.max(t, v.top); b = Math.min(b, v.bottom); l = Math.max(l, v.left); r = Math.min(r, v.right); if (c.position === 'fixed') break; } return b - t < (q.bottom - q.top) * 0.85 || r - l < (q.right - q.left) * 0.4 || beneath(e, q); };
  /** Something else is painted over it: its words are not what is seen there. */
  const beneath = (e, q) => { const hit = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); if (!hit || hit.contains(e) || e.contains(hit)) return false; for (let p = hit; p && !p.contains(e); p = p.parentElement) if (bytes(cs(p).backgroundColor)[3] > 0.5) return true; return false; };
  const forced = matchMedia('(forced-colors: active)').matches;

  const texts = [], walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()) && texts.length < 1500;) {
    const e = n.parentElement; if (!e || !n.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|OPTION|OPTGROUP|TEXTAREA)$/i.test(e.tagName) || !shown(e)) continue;
    const c = cs(e), range = document.createRange(); range.selectNodeContents(n); const lines = [];
    for (const q of range.getClientRects()) { if (q.width < 1 || q.height < 1) continue; const was = lines.at(-1); if (was && Math.abs(was.top - q.top) < q.height * 0.4) { was.left = Math.min(was.left, q.left); was.right = Math.max(was.right, q.right); } else lines.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom, height: q.height }); }
    const raw = bytes(e.ownerSVGElement ? c.fill : forced ? c.color : c.webkitTextFillColor || c.color), ink = [raw[0], raw[1], raw[2], raw[3] * veil(e)], all = n.data.replace(/\s+/g, ' ').trim();
    const holder = e.closest('button,a,[role=button]'), hr = holder && cs(holder).display !== 'inline' ? holder.getBoundingClientRect() : null;
    for (const q of lines) {
      const cut = cutBy(e, q) || (hr && (q.right > hr.right + 2 || q.left < hr.left - 2 || q.bottom > hr.bottom + 3) ? { by: label(holder), side: 'side', soft: false, spills: true } : null);
      texts.push({ x: q.left, y: q.top, w: q.right - q.left, h: q.height, size: parseFloat(c.fontSize), weight: +c.fontWeight || 400, ink, text: all.slice(0, 90), at: label(e), cut, away: away(e, q), family: c.fontFamily, off: !!e.closest('[disabled],[aria-disabled=true]') });
    }
  }
  /* Words the page draws inside its fields. */
  const pencil = document.createElement('canvas').getContext('2d');
  for (const e of document.querySelectorAll('input,textarea,select')) {
    if (!shown(e) || /^(checkbox|radio|range|color|file|hidden|image)$/.test(e.type)) continue;
    const c = cs(e), r = e.getBoundingClientRect(), empty = !e.value && e.tagName !== 'SELECT', said = e.tagName === 'SELECT' ? e.selectedOptions[0]?.textContent.trim() || '' : e.value || e.placeholder || ''; if (!said || r.width < 4) continue;
    const p = empty ? getComputedStyle(e, '::placeholder') : c, raw = bytes(p.color), size = parseFloat(c.fontSize); pencil.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
    const left = parseFloat(c.paddingLeft) + e.clientLeft, room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - (e.tagName === 'SELECT' ? 18 : 0), need = pencil.measureText(said).width, top = e.tagName === 'TEXTAREA' ? r.top + parseFloat(c.paddingTop) : r.top + r.height / 2 - size * 0.6;
    texts.push({ x: r.left + left, y: top, w: Math.max(4, Math.min(room, need)), h: size * 1.2, size, weight: +c.fontWeight || 400, ink: [raw[0], raw[1], raw[2], raw[3] * veil(e) * (empty ? +p.opacity || 1 : 1)], text: said.slice(0, 90), at: label(e), cut: empty && e.tagName === 'INPUT' && need > room + 3 ? { by: 'its field', side: 'side', soft: false, field: true } : null, away: away(e.parentElement, r), family: c.fontFamily, off: e.disabled });
  }

  const PRESS = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option],[onclick]';
  const controls = [];
  for (const e of document.querySelectorAll(PRESS)) {
    if (!shown(e) || controls.length > 300) continue; let r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const c = cs(e), tick = /^(checkbox|radio)$/.test(e.type), by = e.labels?.[0]; if (tick && by && shown(by)) { const l = by.getBoundingClientRect(); r = { x: Math.min(r.x, l.x), y: Math.min(r.y, l.y), width: Math.max(r.right, l.right) - Math.min(r.x, l.x), height: Math.max(r.bottom, l.bottom) - Math.min(r.y, l.y) }; }
    const inline = e.tagName === 'A' && c.display.startsWith('inline') && words(e.parentElement).length > words(e).length + 2;
    const ids = (e.getAttribute('aria-labelledby') || '').split(/\s+/).map((i) => i && document.getElementById(i)?.textContent).join(''), pic = e.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]');
    const name = [e.getAttribute('aria-label'), ids, words(e), by && words(by), e.title, e.alt, /^(submit|reset|button)$/.test(e.type) && e.value, pic && (pic.alt || pic.textContent || pic.getAttribute('aria-label')), e.placeholder].find((v) => v && String(v).trim());
    const svg = e.querySelector('svg,img'), art = svg && shown(svg) && !words(e) ? box(svg.getBoundingClientRect()) : null;
    const reach = e.tabIndex >= 0 || e.disabled || !!e.closest('[role=tablist],[role=listbox],[role=menu],[role=radiogroup],[role=toolbar],[role=tree],[role=grid]');
    controls.push({ ...box(r), at: label(e), role: e.getAttribute('role') || '', away: away(e.parentElement, { top: r.y, left: r.x, bottom: r.y + r.height, right: r.x + r.width }), name: name ? String(name).replace(/\s+/g, ' ').trim().slice(0, 60) : '', inline, art, off: !!e.disabled || !!e.closest('[aria-hidden=true],[inert]'), reach, field: /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName), main: /\b(primary|cta|main-action|action|submit)\b/i.test(`${typeof e.className === 'string' ? e.className : ''} ${e.type === 'submit' && e.form ? 'submit' : ''}`) });
  }

  /* Surfaces with a colour of their own, to compare between themes. */
  const areas = [];
  for (const e of [root, body, ...body.querySelectorAll('*')]) {
    if (areas.length > 400 || e.closest('svg,img,canvas,video') || !shown(e)) continue; const c = cs(e), bg = bytes(c.backgroundColor), r = e === root ? { x: 0, y: 0, width: W, height: H } : e.getBoundingClientRect(); const big = Math.max(0, Math.min(r.x + r.width, W) - Math.max(0, r.x)) * Math.max(0, Math.min(r.y + r.height, H) - Math.max(0, r.y));
    if (bg[3] > 0.5 && big >= 300 && !/^\s*url|gradient/.test(c.backgroundImage)) areas.push({ at: label(e), bg: bg.slice(0, 3), share: big / (W * H), press: !!e.closest(PRESS) });
  }

  /* What is wider than the frame. */
  const wide = []; const over = Math.max(root.scrollWidth, body.scrollWidth) - W;
  if (over > 1 && !/hidden|clip/.test(cs(root).overflowX)) for (const e of body.querySelectorAll('*')) { const r = e.getBoundingClientRect(), up = e.parentElement; if (r.right > W + 1 && r.width > 0 && shown(e) && !e.parentElement.closest('svg') && (up === body || up.getBoundingClientRect().right <= W + 1)) { // the first to break out, not what it carries along
      let held = false; for (let p = e.parentElement; p && p !== body; p = p.parentElement) if (cs(p).overflowX !== 'visible') { held = true; break; } if (!held) wide.push({ at: label(e), w: Math.round(r.width), right: Math.round(r.right), deep: (() => { let d = 0; for (let p = e; p; p = p.parentElement) d++; return d; })() }); } }
  const inner = []; let scrolls = 0;
  for (const e of body.querySelectorAll('*')) { const c = cs(e); if (!shown(e)) continue; if (/auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 40 && !/^(TEXTAREA|SELECT|INPUT|PRE|CODE)$/.test(e.tagName)) inner.push({ at: label(e), over: e.scrollWidth - e.clientWidth }); if (/auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 1) scrolls = Math.max(scrolls, e.scrollHeight - e.clientHeight); }

  /* Bars that stay put, and whether the last of the content can come out from under them. */
  const covered = []; const bars = [...body.querySelectorAll('*')].filter((e) => /fixed|sticky/.test(cs(e).position) && shown(e) && e.getBoundingClientRect().width > W * 0.5);
  if (bars.length) {
    const at = scrollY; scrollTo({ top: 1e6, behavior: 'instant' });
    const flow = [...body.querySelectorAll('p,li,button,a,h1,h2,h3,label,input,select,td,span')].filter((e) => shown(e) && !bars.some((b) => b.contains(e)) && (words(e) || e.matches('input,select')) && e.getBoundingClientRect().height > 4);
    for (const e of flow.slice(-14)) { const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + Math.min(r.width / 2, 30), r.y + r.height / 2), bar = hit && bars.find((b) => b.contains(hit)); if (bar && r.top < H && r.bottom > 0) { covered.push({ at: label(e), text: words(e).slice(0, 60), by: label(bar) }); break; } }
    scrollTo({ top: at, behavior: 'instant' });
  }
  const b = body.getBoundingClientRect(), main = cs(body), ground = areas.find((a) => a.share > 0.5);
  return { page: { w: W, h: H, over: wide.length || over > 1 ? over : 0, tall: Math.max(root.scrollHeight, body.scrollHeight), scrolls, locked: /hidden|clip/.test(main.overflowY) || /hidden|clip/.test(cs(root).overflowY) }, body: { w: b.width, h: b.height, words: words(body).length }, texts, controls, areas, wide: wide.sort((p, q) => q.right - p.right || q.deep - p.deep).slice(0, 4), inner, covered, ground: ground?.bg || null, font: { family: main.fontFamily, size: parseFloat(main.fontSize) }, pictures: document.querySelectorAll('img,svg,canvas,video').length, kind };
}

const lum = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const pixel = (image, x, y) => { const o = (Math.min(image.height - 1, Math.max(0, Math.round(y))) * image.width + Math.min(image.width - 1, Math.max(0, Math.round(x)))) * 4; return [image.data[o], image.data[o + 1], image.data[o + 2]]; };
const apart = (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));

/** Size, room, reach and overlap. view: { name, width, height, facts }. */
export function layout(host, { facts: f, width, height, size }) {
  const out = [];
  if (!f.body.words && !f.controls.length && !f.pictures) return add(out, 'blank', true, 'the panel', 'Nothing is drawn.');
  if (f.page.over > 1) { const w = f.wide[0]; add(out, 'sideways', true, w?.at || 'the page', `The panel scrolls sideways: ${w ? `${w.at} is ${w.w} px wide and ends` : 'something ends'} ${f.page.over} px past the edge.`); }
  const under = f.texts.filter((t) => t.cut?.side === 'under');
  if (under.length) add(out, 'hidden', true, under[0].at, `${quote(under[0].text)}${under.length > 1 ? ` and ${under.length - 1} more` : ''} ${under.length > 1 ? 'lie' : 'lies'} below the bottom edge, and nothing scrolls to ${under.length > 1 ? 'them' : 'it'}.`);
  const cut = f.texts.filter((t) => t.cut && t.cut.side !== 'under' && !t.cut.soft), told = new Set();
  for (const t of cut) { if (told.has(t.text)) continue; told.add(t.text); if (told.size > 3) break; add(out, 'cut', !t.cut.field, t.at, t.cut.field ? `The hint ${quote(t.text)} is longer than its field.` : t.cut.spills ? `${quote(t.text)} runs out of ${t.cut.by}.` : `${quote(t.text)} is cut off by ${t.cut.by}.`); }
  const lost = f.texts.filter((t) => t.cut?.soft && !t.cut.titled); if (lost.length) add(out, 'cut', false, lost[0].at, `${quote(lost[0].text)} ends in an ellipsis, and the whole of it can be read nowhere.`);
  for (const c of f.covered) add(out, 'covered', true, c.at, `${quote(c.text)} stays under ${c.by}, even when scrolled to the end.`);
  for (const i of f.inner.slice(0, 2)) add(out, 'inner', false, i.at, `${i.at} scrolls sideways by ${i.over} px inside the panel.`);

  const live = f.controls.filter((c) => !c.off && !c.inline), small = [];
  for (const c of live) {
    if (c.w >= 23.5 && c.h >= 23.5) continue; const mx = c.x + c.w / 2, my = c.y + c.h / 2; // WCAG 2.5.8: a small control passes when a 24 px circle on it touches no other
    const near = live.find((o) => o !== c && !(o.x <= c.x + 0.5 && o.y <= c.y + 0.5 && o.x + o.w >= c.x + c.w - 0.5 && o.y + o.h >= c.y + c.h - 0.5) && Math.hypot(Math.max(o.x - mx, 0, mx - o.x - o.w), Math.max(o.y - my, 0, my - o.y - o.h)) < 12);
    if (near || Math.min(c.w, c.h) < 16) small.push(c);
  }
  if (small.length) { const c = small.sort((p, q) => p.w * p.h - q.w * q.h)[0]; add(out, 'small', true, c.at, `${small.length > 1 ? `${small.length} controls are` : 'One control is'} too small to hit: ${c.name ? quote(c.name) : c.at} is ${Math.round(c.w)} x ${Math.round(c.h)} px.`); }
  const mute = f.controls.filter((c) => !c.off && !c.name); if (mute.length) add(out, 'names', true, mute[0].at, `${mute.length > 1 ? `${mute.length} controls have` : 'One control has'} no name for a screen reader to say: ${mute[0].at}.`);
  const stuck = f.controls.filter((c) => !c.off && !c.reach); if (stuck.length) add(out, 'focus', true, stuck[0].at, `${stuck[0].name ? quote(stuck[0].name) : stuck[0].at} can be clicked and not reached with Tab.`, { fix: 'Make it a button.' });

  for (const k of host.keepFree || []) {
    const x0 = /right/.test(k.at) ? width - k.w : 0, hit = (b) => b.x + b.w > x0 + 1 && b.x < x0 + k.w - 1 && b.y < k.h - 1 && b.y + b.h > 1;
    const what = f.controls.find((c) => !c.off && hit(c)) || f.texts.find((t) => !t.cut && hit(t)); if (what) add(out, 'keep-free', true, what.at, `${quote(what.name || what.text || what.at)} lies in the ${k.at} ${k.w} x ${k.h} px, where the host draws ${k.for}.`);
  }
  const popup = /popup/.test(host.id) && host.size.largest, need = popup && f.body.h > host.size.largest[1] - 3 ? Math.max(f.page.tall, f.page.h + f.page.scrolls) : f.page.tall; // a list that scrolls inside a popup of a chosen height is no fault
  if (popup && need > host.size.largest[1] + 1) add(out, 'height', false, 'the panel', `It needs ${Math.round(need)} px and the popup stops at ${host.size.largest[1]}: the last ${Math.round(need - host.size.largest[1])} px start out of sight.`);
  const main = f.controls.filter((c) => c.main && !c.off); if (main.length && /^(usual|its own)$/.test(size || 'usual') && height >= 300 && !out.some((x) => x.id === 'hidden') && main.every((c) => c.away || c.y + c.h * 0.5 > height)) add(out, 'height', false, main[0].at, `The main action, ${quote(main[0].name || main[0].at)}, starts ${Math.round(main[0].y - height + main[0].h)} px below the first view.`);
  const least = host.type?.small ? Math.min(11, host.type.small) : 11, tiny = f.texts.filter((t) => t.size < least - 0.05 && /[\p{L}\p{N}]/u.test(t.text)); if (tiny.length) add(out, 'tiny', false, tiny[0].at, `${quote(tiny[0].text)} is ${round(tiny[0].size)} px. Nothing under ${least} here.`);
  return out;
}

/** In forced colours letters cannot be made to vanish, so what is under them is the commonest colour in their box. */
function under(image, t, scale) {
  const count = new Map(); let best = null, most = 0; for (let y = Math.max(0, Math.round(t.y * scale)); y < Math.min(image.height, (t.y + t.h) * scale); y++) for (let x = Math.max(0, Math.round(t.x * scale)); x < Math.min(image.width, (t.x + t.w) * scale); x++) { const p = pixel(image, x, y), k = p.join(), n = (count.get(k) || 0) + 1; count.set(k, n); if (n > most) { most = n; best = p; } }
  return best;
}
/** Words and icons on what they sit on; and, in high contrast, controls that have lost their edge. view also needs image and bare (scale 1). */
export function colour(host, { facts: f, image, bare, scale = 1, high = false, forced = false }) {
  const out = [], faint = [];
  for (const t of f.texts) {
    if (t.off || t.away || t.cut?.side === 'under' || t.y > f.page.h || t.y + t.h < 0 || !/[\p{L}\p{N}]/u.test(t.text)) continue;
    const low = forced ? under(image, t, scale) : null, c = forced ? low && { worst: ratio(lum(low), lum(t.ink.map(Math.round))) } : onGround(t, bare, scale); if (!c) continue; const need = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700) ? 3 : 4.5;
    if (c.worst < need - 0.05) faint.push({ ...t, got: c.worst, need });
  }
  if (faint.length) { faint.sort((p, q) => p.got / p.need - q.got / q.need); const w = faint[0], same = new Set(faint.map((t) => t.text)).size; add(out, 'contrast', true, w.at, `${same > 1 ? `${same} texts are` : 'One text is'} too faint: ${quote(w.text)} at ${round(w.got)} to 1 where ${w.need} is needed.`, { same: `${w.text}|${round(w.got)}` }); }
  for (const c of f.controls) {
    if (c.off || c.away || !c.art || c.art.y > f.page.h - 4 || c.art.w > 48) continue; const a = c.art, ground = lum(pixel(image, (c.x + a.x) / 2 * scale, (a.y + a.h / 2) * scale)); let best = 1;
    for (let y = a.y; y < a.y + a.h; y += 1 / scale) for (let x = a.x; x < a.x + a.w; x += 1 / scale) best = Math.max(best, ratio(lum(pixel(image, x * scale, y * scale)), ground));
    if (best < 2.95) { add(out, 'contrast', true, c.at, `The icon of ${c.name ? quote(c.name) : `a ${c.at}`} can hardly be seen: ${round(best)} to 1 where 3 is needed.`, { same: `icon|${round(best)}` }); break; }
  }
  if (high) for (const c of f.controls) {
    if (c.off || c.away || c.inline || c.y + c.h > f.page.h || c.h < 18 || c.w < 18 || /^a\b/.test(c.at) || /^(tab|menuitem|option|link)$/.test(c.role)) continue; const mid = c.y + c.h / 2, outside = lum(pixel(image, (c.x - 4) * scale, mid * scale)); let edge = 1;
    for (let d = -1; d <= 4; d++) edge = Math.max(edge, ratio(lum(pixel(image, (c.x + d) * scale, mid * scale)), outside), ratio(lum(pixel(image, (c.x + c.w / 2) * scale, (c.y + d) * scale)), lum(pixel(image, (c.x + c.w / 2) * scale, (c.y - 4) * scale))));
    if (edge < 1.5 && !c.art) { add(out, 'edges', false, c.at, `${c.name ? quote(c.name) : c.at} has no edge there: it looks like plain text.`); break; }
  }
  return out;
}

const near = (p, q, by = 7) => apart(p, q) <= by;
/** What stayed the same when the host changed. `given` are the colours the host put there for each theme, as [r, g, b]. */
export function themes(host, light, dark, { given = [[], []] } = {}) {
  const out = [], a = light.image, b = dark.image, w = Math.min(a.width, b.width), h = Math.min(a.height, b.height); let same = 0, n = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { n++; if (near(pixel(a, x, y), pixel(b, x, y), 10)) same++; }
  const share = same / n;
  if (share > 0.45) return add(out, 'ignores-host', true, 'the panel', `${Math.round(share * 100)}% of the panel stays as it was when the host turns dark.`, { share });
  const by = new Map(dark.facts.areas.map((x) => [x.at, x])), host1 = (c, list) => list.some((g) => near(c, g, 4)), kept = [];
  for (const x of light.facts.areas) { const y = by.get(x.at); if (y && near(x.bg, y.bg, 4) && !host1(x.bg, given[0]) && !host1(y.bg, given[1]) && !kept.some((k) => k.at === x.at)) kept.push(x); }
  kept.sort((p, q) => q.share - p.share); const large = kept.filter((k) => k.share >= 0.08 && !k.press), rest = kept.filter((k) => !large.includes(k)), hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  if (large.length) add(out, 'ignores-host', true, large[0].at, `${large[0].at} stays ${hex(large[0].bg)} in every theme, over ${Math.round(large[0].share * 100)}% of the panel.`);
  if (rest.length && Object.keys(host.gives.vars || {}).length) add(out, 'own-colours', false, rest[0].at, `${rest.length > 1 ? `${rest.length} parts keep` : `${rest[0].at} keeps`} a colour of ${rest.length > 1 ? 'their' : 'its'} own in every theme${rest.length > 1 ? `, first ${rest[0].at}` : ''} (${hex(rest[0].bg)}).`);
  return out;
}

/** Nothing answers when the person asks for more contrast. For systems that ask and do not repaint. */
export function plea(light, contrast) {
  const a = light.image, b = contrast.image; if (a.width !== b.width || a.height !== b.height) return []; for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - b.data[i]) > 8 || Math.abs(a.data[i + 1] - b.data[i + 1]) > 8 || Math.abs(a.data[i + 2] - b.data[i + 2]) > 8) return [];
  return add([], 'more', false, 'the window', 'Nothing changes when the person asks the system for more contrast.');
}

/** A panel whose ground is far from the host's own. For hosts that name their ground. */
export function ground(host, view, given) {
  const out = [], mine = view.facts.ground, theirs = given ? [given] : []; if (!mine || !theirs.length) return out;
  const far = apart(mine, theirs[0]); if (far > 40) add(out, 'ignores-host', true, 'body', `The ground is rgb(${mine.join(', ')}) where the host's is rgb(${theirs[0].join(', ')}).`);
  return out;
}

/** The face and size of the panel against the host's. */
export function type(host, view, vars = {}) {
  const out = [], first = (s) => String(s || '').split(',')[0].replace(/["']/g, '').trim().toLowerCase(), f = view.facts.font, name = host.gives.vars?.font, face = name ? vars[name] : host.type?.face, plain = /^(times|times new roman|serif|)$/;
  if (!host.type?.size) return out; const mine = first(f.family);
  if (plain.test(mine)) return add(out, 'own-font', false, 'body', 'No font is set, so the browser\'s serif is used.');
  if (name && mine !== first(face)) add(out, 'own-font', false, 'body', `The panel is set in ${mine}; the host gives ${first(face)} in ${name}.`);
  else if (host.id === 'shopify-admin' && /serif$/.test(mine) && !/sans/.test(mine)) add(out, 'own-font', true, 'body', 'The main text is a serif, which Shopify refuses.');
  if (Math.abs(f.size - host.type.size) > 2.5) add(out, 'own-font', false, 'body', `Body text is ${round(f.size)} px; the host's is ${host.type.size}.`);
  return out;
}

/** stops: [{ at, name, x, y, w, h, before, after }]; before and after are pictures of the panel without and with focus there. */
export function focus(stops) {
  const unseen = [], out = [];
  for (const s of stops) {
    const { before: a, after: b } = s, A = a.data, B = b.data, enough = (s.w + s.h) * 0.5; let changed = 0; // a quarter of its outline, one pixel wide. Anywhere on the panel: a whole row may light up for one button
    for (let i = 0; i < A.length && changed < enough; i += 4) if (Math.abs(A[i] - B[i]) > 24 || Math.abs(A[i + 1] - B[i + 1]) > 24 || Math.abs(A[i + 2] - B[i + 2]) > 24) if (ratio(lum([A[i], A[i + 1], A[i + 2]]), lum([B[i], B[i + 1], B[i + 2]])) > 1.25) changed++;
    if (changed < enough) unseen.push(s);
  }
  if (unseen.length) add(out, 'focus', true, unseen[0].at, `${unseen.length > 1 ? `${unseen.length} controls show` : `${quote(unseen[0].name || unseen[0].at)} shows`} no focus${unseen.length > 1 ? `, first ${quote(unseen[0].name || unseen[0].at)}` : ''}.`);
  return out;
}

const hostOf = (url) => { try { return new URL(url.startsWith('//') ? `https:${url}` : url).hostname; } catch { return url; } };
const lineOf = (text, at) => text.slice(0, at).split('\n').length;
const bare = (text, kind) => (kind === 'html' ? text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')) : text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[\s;{}(,])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length)));

/** files: { name: text }. What comes from another address, and what the host's content policy will not run. seen: addresses the panel asked for while open. */
export function code(host, files, seen = []) {
  const out = [], c = host.code, told = new Set(), ok = (url) => c.remote.some((d) => hostOf(url) === d || hostOf(url).endsWith(`.${d}`));
  const far = (url, what, at) => { if (ok(url) || told.has(url)) return; told.add(url); if (what === 'font' && c.fonts) return; if (what === 'picture') return add(out, 'remote', false, at, `A picture comes from ${hostOf(url)}: it will be missing offline.`); add(out, 'remote', true, at, `A ${what} is loaded from ${hostOf(url)}. ${c.inline && !/figma/.test(host.id) ? 'The panel fails when that address does' : 'This host does not allow it'}.`); };
  for (const [name, raw] of Object.entries(files)) {
    const html = /\.html?$/i.test(name), css = /\.css$/i.test(name), js = /\.[cm]?js$|\.gs$/i.test(name); if (!html && !css && !js) continue;
    const text = bare(raw, html ? 'html' : 'js'), at = (i) => `${name}:${lineOf(text, i)}`; let m;
    if (html) {
      for (const re = /<script\b[^>]*\bsrc\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/gi; (m = re.exec(text));) far(m[1], 'script', at(m.index));
      for (const re = /<link\b[^>]*>/gi; (m = re.exec(text));) { const href = /href\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/i.exec(m[0]); if (href && /stylesheet|font|preload/i.test(m[0])) far(href[1], /font/i.test(m[0]) ? 'font' : 'style sheet', at(m.index)); }
      for (const re = /<img\b[^>]*\bsrc\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/gi; (m = re.exec(text));) far(m[1], 'picture', at(m.index));
      if (!c.inline) {
        for (const re = /<script\b(?![^>]*\bsrc\s*=)([^>]*)>([\s\S]*?)<\/script>/gi; (m = re.exec(text));) if (m[2].trim() && !/type\s*=\s*["']?(application\/(ld\+)?json|text\/template|text\/plain)/i.test(m[1])) { add(out, 'blocked', true, at(m.index), 'A script is written inside the page. It will not run here.'); break; }
        if ((m = /<[a-z][^>]*\son[a-z]+\s*=\s*["'][^"']+["']/i.exec(text))) add(out, 'blocked', true, at(m.index), `An event is written as an attribute (${/\s(on[a-z]+)/i.exec(m[0])[1]}). It will not run here.`);
      }
    }
    if (html || css) { for (const re = /@import\s+(?:url\()?\s*["']?((?:https?:)?\/\/[^"')\s;]+)/gi; (m = re.exec(text));) far(m[1], /font/i.test(m[1]) ? 'font' : 'style sheet', at(m.index)); for (const re = /@font-face\s*\{[^}]*url\(\s*["']?((?:https?:)?\/\/[^"')\s]+)/gi; (m = re.exec(text));) far(m[1], 'font', at(m.index)); }
    if (js || html) {
      for (const re = /\bimport\s*(?:\(|[^;'"()]*\bfrom)?\s*["'](https?:\/\/[^"']+)/g; (m = re.exec(text));) far(m[1], 'script', at(m.index));
      if (!c.inline && js && (m = /(^|[^.\w])(eval\s*\(|new\s+Function\s*\()/.exec(text))) add(out, 'blocked', true, at(m.index), `${m[2].replace(/\s*\($/, '')} builds code from text. It will not run here.`);
    }
  }
  for (const r of seen) if (!told.has(r.url) && !ok(r.url)) far(r.url, { Script: 'script', Stylesheet: 'style sheet', Font: 'font', Image: 'picture' }[r.type] || 'file', 'while open');
  return out;
}

const json = (text) => { try { return JSON.parse(text); } catch (e) { return { bad: e.message }; } };
/** Manifest and icons. files: { name: text or null }, sizeOf(name) → [w, h] of a picture, or null when there is none. */
export function pack(host, files, sizeOf = () => null) {
  const out = [], has = (n) => n && Object.hasOwn(files, String(n).replace(/^\.?\//, '')), clean = (n) => String(n).replace(/^\.?\//, '');
  const wrong = (said, at = 'manifest.json') => add(out, 'manifest', true, at, said);
  const icon = (size, name, at, need = true) => { if (!name) { if (need) add(out, 'icons', true, at, `No ${size} px icon is named.`); return; } if (!has(name)) return add(out, 'icons', true, at, `${name} is named and is not there.`); const s = sizeOf(clean(name)); if (s && (s[0] !== size || s[1] !== size)) add(out, 'icons', true, name, `${name} is ${s[0]} x ${s[1]} px and is named as ${size}.`); };
  const read = (n) => { if (!has(n)) { wrong(`There is no ${n}.`, n); return null; } const j = json(files[n]); if (j.bad) { wrong(`${n} is not valid JSON: ${j.bad}`, n); return null; } return j; };
  if (/^(chrome|firefox)/.test(host.id)) {
    const m = read('manifest.json'); if (!m) return out;
    if (m.manifest_version !== 3) wrong(`manifest_version is ${m.manifest_version}; new extensions need 3.`);
    const page = host.id === 'chrome-side-panel' ? m.side_panel?.default_path : m.action?.default_popup; if (!page) wrong(host.id === 'chrome-side-panel' ? 'side_panel.default_path is missing.' : 'action.default_popup is missing.'); else if (!has(page)) wrong(`${page} is named and is not there.`);
    if (host.id === 'chrome-side-panel' && !(m.permissions || []).includes('sidePanel')) wrong('The permission "sidePanel" is missing.');
    if (!m.description) wrong('description is empty: the store refuses that.');
    for (const i of host.icons) { if (i.need || m.icons?.[i.size]) icon(i.size, m.icons?.[i.size], 'manifest.json', i.need); }
  } else if (host.id === 'vscode-view') {
    const m = read('package.json'); if (!m) return out; const views = Object.values(m.contributes?.views || {}).flat(); if (!views.length) wrong('contributes.views is empty.', 'package.json');
    if (!m.icon) add(out, 'icons', true, 'package.json', 'No marketplace icon is named.'); else if (/\.svg$/i.test(m.icon)) add(out, 'icons', true, m.icon, 'The marketplace refuses an SVG icon.'); else if (!has(m.icon)) add(out, 'icons', true, 'package.json', `${m.icon} is named and is not there.`); else { const s = sizeOf(clean(m.icon)); if (s && Math.min(...s) < 128) add(out, 'icons', true, m.icon, `${m.icon} is ${s[0]} x ${s[1]} px; 128 is the least.`); }
    for (const v of Object.values(m.contributes?.viewsContainers || {}).flat()) if (!v.icon || (!v.icon.startsWith('$(') && !has(v.icon))) add(out, 'icons', true, 'package.json', `The activity bar icon ${v.icon ? `${v.icon} is not there` : 'is not named'}.`);
  } else if (host.id === 'figma-plugin') {
    const m = read('manifest.json'); if (!m) return out; for (const k of ['main', 'ui']) if (!m[k]) wrong(`"${k}" is missing.`); else if (!has(m[k])) wrong(`${m[k]} is named and is not there.`);
    const js = has(m.main) ? bare(files[clean(m.main)], 'js') : ''; if (js && !/themeColors\s*:\s*true/.test(js)) wrong('showUI is called without themeColors: true, so no theme reaches the panel.', m.main); if (js && !/showUI\([^)]*width/.test(js.replace(/\s+/g, ' '))) wrong('showUI sets no width and height: the window opens at 300 x 200.', m.main);
    if (has(m.ui) && /<link\b[^>]*stylesheet[^>]*href\s*=\s*["']?(?!https?:|data:)|<script\b[^>]*src\s*=\s*["']?(?!https?:|data:)/i.test(bare(files[clean(m.ui)], 'html'))) wrong('The window is one string: a style sheet or script beside it is never loaded. Write them into the page.', m.ui);
  } else if (host.id === 'adobe-uxp') {
    const m = read('manifest.json'); if (!m) return out; const p = (m.entrypoints || []).find((e) => e.type === 'panel'); if (!p) wrong('There is no entrypoint of type "panel".'); if (!has(m.main || 'index.html')) wrong(`${m.main || 'index.html'} is not there.`);
    if (p && !p.icons?.length) add(out, 'icons', true, 'manifest.json', 'The panel names no 24 px icon.'); for (const i of p?.icons || []) if (![1, 2].every((k) => has(clean(i.path).replace(/(\.\w+)$/, `@${k}x$1`)))) add(out, 'icons', true, 'manifest.json', `${i.path} needs files at @1x and @2x.`);
  } else if (/^teams/.test(host.id)) {
    const m = read('manifest.json'); if (!m) return out; icon(192, m.icons?.color, 'manifest.json'); icon(32, m.icons?.outline, 'manifest.json');
    if (!/\{(app\.)?theme\}/.test(JSON.stringify(m))) wrong('No address in the manifest carries {app.theme}: the first paint will be in the wrong theme.');
  } else if (host.id === 'office-task-pane') {
    if (!has('manifest.xml')) { wrong('There is no manifest.xml.', 'manifest.xml'); return out; } const x = files['manifest.xml'];
    for (const s of [16, 32, 80]) if (!new RegExp(`Icon\\.${s}x${s}`).test(x) && !new RegExp(`bt:Image[^>]*size="${s}"`).test(x)) add(out, 'icons', true, 'manifest.xml', `No ${s} px icon is named.`);
    for (const m of x.matchAll(/DefaultValue="https?:\/\/[^"/]+\/([^"?]+\.png)"/g)) if (!has(m[1])) add(out, 'icons', true, 'manifest.xml', `${m[1]} is named and is not there.`);
    const title = /<DisplayName\s+DefaultValue="([^"]*)"/.exec(x)?.[1] || ''; if (/add-?in|for (word|excel|office|outlook|powerpoint)/i.test(title)) wrong(`The name "${title}" says "add-in" or "for Office". Leave that out.`, 'manifest.xml');
  } else if (host.kind === 'window') {
    const ico = Object.keys(files).find((n) => (host.os === 'windows' ? /\.ico$/i : host.os === 'macos' ? /\.icns$|1024.*\.png$/i : /\.svg$|128.*\.png$/i).test(n)); if (!ico) add(out, 'icons', false, 'the folder', `No program icon is here (${host.icons[0].at}).`);
  }
  return out;
}

/** A Slack modal or message. files: { name: text }. */
export function blocks(host, files) {
  const out = [], L = host.limits; let found = 0;
  for (const [name, text] of Object.entries(files)) {
    if (!/\.json$/i.test(name)) continue; const v = json(text); if (v.bad) { add(out, 'manifest', true, name, `${name} is not valid JSON: ${v.bad}`); continue; } if (!Array.isArray(v.blocks)) continue; found++;
    const modal = v.type === 'modal' || v.title, most = modal ? L.blocks : L.messageBlocks, over = (what, said, limit) => { const n = [...String(said || '')].length; if (n > limit) add(out, 'limits', true, name, `${what} is ${n} characters; the limit is ${limit}: ${quote(String(said))}.`); };
    if (v.blocks.length > most) add(out, 'limits', true, name, `${v.blocks.length} blocks; a ${modal ? 'modal' : 'message'} takes ${most}.`);
    if (modal) { over('The title', v.title?.text, L.title); over('The submit label', v.submit?.text, L.submit); over('The close label', v.close?.text, L.close); over('callback_id', v.callback_id, L.callback); over('private_metadata', v.private_metadata, L.metadata); if (v.blocks.some((b) => b.type === 'input') && !v.submit) add(out, 'limits', true, name, 'It has inputs and no submit label: Slack refuses it.', { fix: 'Add submit.' }); if (!v.title) add(out, 'limits', true, name, 'A modal needs a title.', { fix: 'Add a title of 24 characters or fewer.' }); } else if (!v.text) add(out, 'names', true, name, 'The message has no text beside its blocks: notifications and screen readers get nothing.', { fix: 'Add text: one plain sentence.' });
    for (const [i, b] of v.blocks.entries()) { if (b.type === 'section') { over(`Section ${i + 1}`, b.text?.text, L.section); if (!b.text && !b.fields) add(out, 'limits', true, name, `Section ${i + 1} has no text.`, { fix: 'Give it text or fields.' }); } if (b.type === 'image' && !b.alt_text) add(out, 'names', true, name, `Picture ${i + 1} has no alt_text: Slack refuses it.`, { fix: 'Add alt_text.' }); if (b.type === 'actions' && (b.elements || []).filter((e) => e.style === 'primary').length > 1) add(out, 'height', false, name, `Block ${i + 1} has two primary buttons. One.`, { fix: 'Leave one primary button.' }); }
  }
  if (!found) add(out, 'manifest', true, 'the folder', 'There is no JSON file with blocks in it.', { fix: 'Put the view or message in a .json file with "blocks".' });
  return out;
}

/** The same fault seen in several views, once, worst first. Each keeps the views it was seen in. */
export function gather(faults) {
  const all = new Map();
  for (const f of faults) {
    const key = `${f.id}|${f.stop}|${f.same ? `${f.where}|${f.same}` : f.id === 'icons' || f.id === 'manifest' || f.id === 'limits' || f.id === 'remote' || f.id === 'blocked' ? f.said : f.where}`, was = all.get(key);
    if (was) { if (f.view) was.views.push(f.view); } else all.set(key, { id: f.id, stop: f.stop, where: f.where, said: f.said, fix: f.fix, views: f.view ? [f.view] : [] });
  }
  return [...all.values()].sort((a, b) => Number(b.stop) - Number(a.stop) || RANK.indexOf(a.id) - RANK.indexOf(b.id) || b.views.length - a.views.length);
}
