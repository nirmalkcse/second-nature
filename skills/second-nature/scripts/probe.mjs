/**
 * second-nature · probe.mjs
 *
 * Runs inside a page (browser.mjs puts it there) and returns facts about what is drawn: type, colour
 * by area, shapes, structure, controls, words. It judges nothing; distinct.mjs and proof.mjs do.
 * One self-contained function, because its source text is what gets sent to the browser.
 */
export function probe(win) {
  const doc = win.document, root = doc.documentElement, body = doc.body;
  const VW = win.innerWidth, VH = win.innerHeight;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  const rgba = (css) => { // any CSS colour → [r,g,b,a]
    if (memo.has(css)) return memo.get(css);
    pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = css; pen.fillRect(0, 0, 1, 1);
    const d = pen.getImageData(0, 0, 1, 1).data; const v = [d[0], d[1], d[2], d[3] / 255]; memo.set(css, v); return v;
  };
  const over = (a, b) => [0, 1, 2].map((i) => Math.round(a[i] * a[3] + b[i] * (1 - a[3]))).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a.slice(0, 3)), y = lum(b.slice(0, 3)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const px = (v) => parseFloat(v) || 0;
  const top = win.scrollY;

  // 1. every drawn element, once
  const all = [...body.querySelectorAll('*')].slice(0, 6000);
  const info = new Map();
  const get = (el) => {
    if (info.has(el)) return info.get(el);
    const cs = win.getComputedStyle(el), r = el.getBoundingClientRect();
    const v = { el, cs, x: r.left, y: r.top + top, w: r.width, h: r.height, tag: el.tagName.toLowerCase() };
    info.set(el, v); return v;
  };
  const hiddenUp = (el) => { for (let e = el; e && e !== body; e = e.parentElement) { const s = get(e).cs; if (s.display === 'none' || s.visibility === 'hidden' || e.hidden || (e.getAttribute('aria-hidden') === 'true' && s.opacity === '0')) return true; } return false; };
  const shown = (el) => { const i = get(el); return i.w > 1 && i.h > 1 && i.cs.visibility !== 'hidden' && i.cs.display !== 'none' && i.x < VW && i.x + i.w > 0 && !(i.cs.clipPath === 'inset(50%)' || (i.cs.position === 'absolute' && i.w <= 2)) && (!el.checkVisibility || el.checkVisibility()); }; // what lies in a closed <details> has a size and is not there
  const items = all.filter(shown).map(get);
  const words = (el) => (el.innerText || '').replace(/\s+/g, ' ').trim();
  const ownText = (el) => { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.data; return t.replace(/\s+/g, ' ').trim(); };

  // 2. the colours that can be behind a piece of text: one for a flat ground, several for a gradient,
  //    null when it is a picture. Read from what is stacked under the words, not from the parents,
  //    because a header often sits over a hero it does not belong to.
  const stops = (g) => (g.match(/(?:rgba?|oklch|oklab|hsla?|color|lab|lch)\([^()]*\)|#[0-9a-f]{3,8}\b|\btransparent\b/gi) || []).map(rgba);
  /** The colours of a straight gradient where the words are: a band along one edge of a box is not behind a word in the middle of it. Null when it cannot be told; then every colour counts. */
  const split = (t) => { const out = []; let deep = 0, at = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '(') deep++; else if (t[i] === ')') deep--; else if (t[i] === ',' && !deep) { out.push(t.slice(at, i).trim()); at = i + 1; } } return [...out, t.slice(at).trim()]; };
  const here = (cs, whole, words) => {
    if (!whole || !words || /fixed|local/.test(cs.backgroundAttachment)) return null; const layers = [], clear = [0, 0, 0, 0], nth = (v, i) => { const l = split(v); return l[i % l.length].split(/\s+/); }, len = (v, all) => (/^-?[\d.]+px$/.test(v) ? parseFloat(v) : /^-?[\d.]+%$/.test(v) ? (parseFloat(v) / 100) * all : NaN);
    for (const [i, g] of split(cs.backgroundImage).entries()) {
      if (g === 'none') { layers.push([clear]); continue; }
      const [sx, sy = 'auto'] = nth(cs.backgroundSize, i), w = sx === 'auto' ? whole.width : len(sx, whole.width), h = sy === 'auto' ? whole.height : len(sy, whole.height), [qx, qy = '0px'] = nth(cs.backgroundPosition, i), full = w >= whole.width - 1 && h >= whole.height - 1; if (!(w >= 0 && h >= 0)) return null;
      if (!full && nth(cs.backgroundRepeat, i).join() !== 'no-repeat') return null; const x = qx.endsWith('%') ? len(qx, whole.width - w) : len(qx), y = qy.endsWith('%') ? len(qy, whole.height - h) : len(qy); if (Number.isNaN(x + y)) return null;
      const box = { left: whole.left + x, top: whole.top + y, width: w, height: h, right: whole.left + x + w, bottom: whole.top + y + h }; if (words.right <= box.left || words.left >= box.right || words.bottom <= box.top || words.top >= box.bottom) { layers.push([clear]); continue; } // a band somewhere else in the box
      const part = words.left < box.left - 1 || words.right > box.right + 1 || words.top < box.top - 1 || words.bottom > box.bottom + 1;
      const m = /^linear-gradient\((.*)\)$/s.exec(g); if (!m) return null; const parts = split(m[1]), way = { '0deg': 'up', 'to top': 'up', '180deg': 'down', 'to bottom': 'down', '90deg': 'right', 'to right': 'right', '270deg': 'left', 'to left': 'left' }[parts[0]]; if (way) parts.shift(); else if (/^(to |in |-?[\d.]+(deg|turn|rad))/.test(parts[0])) return null;
      const dir = way || 'down', L = /up|down/.test(dir) ? box.height : box.width, list = []; if (!(L > 0)) return null;
      for (const x of parts) { const q = /^(.*?)((?:\s+-?[\d.]+(?:px|%))*)$/.exec(x), at = q[2].trim().split(/\s+/).filter(Boolean).map((v) => (v.endsWith('%') ? (parseFloat(v) / 100) * L : parseFloat(v))); if (!q[1] || /calc\(/.test(x)) return null; const c = rgba(q[1]); if (at.length) for (const a of at) list.push([a, c]); else list.push([null, c]); }
      if (list.length < 2) return null; list[0][0] ??= 0; list.at(-1)[0] ??= L; for (let i = 1; i < list.length; i++) { if (list[i][0] === null) { let j = i; while (list[j][0] === null) j++; const a = list[i - 1][0], d = (list[j][0] - a) / (j - i + 1); for (let k = i; k < j; k++) list[k][0] = a + d * (k - i + 1); } list[i][0] = Math.max(list[i][0], list[i - 1][0]); }
      const lo = { down: words.top - box.top, up: box.bottom - words.bottom, right: words.left - box.left, left: box.right - words.right }[dir], hi = lo + (/up|down/.test(dir) ? words.height : words.width);
      const colour = (v) => { if (v <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (v < list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i], k = (v - a) / (b - a), o = x[3] * (1 - k) + y[3] * k; return o < 0.004 ? [0, 0, 0, 0] : [0, 1, 2].map((n) => (x[n] * x[3] * (1 - k) + y[n] * y[3] * k) / o).concat(o); } return list.at(-1)[1]; };
      layers.push([colour(lo), colour(hi), ...list.filter(([v]) => v > lo && v < hi).map(([, c]) => c), ...(part ? [clear] : [])]);
    }
    let set = layers.pop(); while (layers.length) { const t = layers.pop(); set = t.flatMap((a) => set.map((b) => { const o = a[3] + b[3] * (1 - a[3]); return o < 0.004 ? [0, 0, 0, 0] : [0, 1, 2].map((n) => (a[n] * a[3] + b[n] * b[3] * (1 - a[3])) / o).concat(o); })).slice(0, 24); } return set;
  };
  const paint = (cs, fade, box = null, words = null) => { // what one box lays down: { picture } | { colours, solid } | null
    if (/url\(|image-set\(/.test(cs.backgroundImage)) return { picture: true };
    const c = rgba(cs.backgroundColor), flat = [c[0], c[1], c[2], c[3] * fade];
    if (cs.backgroundImage !== 'none' && cs.backgroundClip !== 'text' && cs.webkitBackgroundClip !== 'text') return { colours: (here(cs, box, words) || stops(cs.backgroundImage)).map((k) => (k[3] < 1 && flat[3] > 0 ? over(k, over(flat, [255, 255, 255, 1])) : [k[0], k[1], k[2], k[3] * fade])) };
    return flat[3] > 0.004 ? { colours: [flat] } : null;
  };
  const stack = (layers) => { // top first → every colour the eye could meet
    let set = [[255, 255, 255, 1]];
    for (const l of layers.reverse()) { const next = l.colours.flatMap((c) => set.map((b) => over(c, b))); set = [...new Map(next.map((c) => [hex(c), c])).values()].slice(0, 16); }
    return set;
  };
  const fadeOf = (el) => { let o = 1; for (let e = el; e && e !== root; e = e.parentElement) o *= Number(get(e).cs.opacity); return o; };
  const behind = (el) => {
    const range = doc.createRange(); const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.data.trim()); if (!node) return null;
    range.selectNodeContents(node);
    let r = range.getClientRects()[0]; if (!r) return null;
    if (r.top < 0 || r.bottom > VH) { win.scrollTo({ top: win.scrollY + r.top - VH / 2, behavior: 'instant' }); r = range.getClientRects()[0]; }
    const pile = doc.elementsFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
    const at = pile.findIndex((e) => e === el || el.contains(e)); const layers = [];
    let list = at >= 0 ? pile.slice(at) : null;
    if (!list) { list = []; for (let e = el; e; e = e.parentElement) list.push(e); }
    for (const e of list) {
      const cs = e === root ? win.getComputedStyle(root) : get(e).cs, tag = e.tagName.toLowerCase();
      if (['img', 'video', 'canvas', 'iframe', 'picture'].includes(tag)) { if (fadeOf(e) < 0.05) continue; return null; }
      if (e.ownerSVGElement) { if (e === el || e.contains(el) || tag === 'g' || tag === 'text' || tag === 'tspan') continue; const f = rgba(cs.fill); if (/url/.test(cs.fill)) return null; if (cs.fill !== 'none' && f[3] > 0) { const l = [f[0], f[1], f[2], f[3] * fadeOf(e)]; layers.push({ colours: [l] }); if (l[3] > 0.99) return stack(layers); } continue; }
      for (const which of ['::after', '::before']) {
        const q = win.getComputedStyle(e, which); if (q.content === 'none' || q.display === 'none' || q.position !== 'absolute') continue;
        if (px(q.width) < get(e).w * 0.9 || px(q.height) < get(e).h * 0.9 || Number(q.opacity) < 0.05) continue;
        const m = /^matrix\(([^,]+),[^,]+,[^,]+,([^,]+)/.exec(q.transform); if ((m && (Math.abs(m[1]) < 0.9 || Math.abs(m[2]) < 0.9)) || /^inset\([^)]*100%/.test(q.clipPath) || (q.scale && q.scale !== 'none' && q.scale.split(' ').some((n) => Math.abs(parseFloat(n)) < 0.9))) continue; // a layer waiting to grow, by transform or by the scale property
        const l = paint(q, Number(q.opacity), e.getBoundingClientRect(), r); if (l?.picture) return null; if (l?.colours.length) layers.push(l);
      }
      const l = paint(cs, e === root ? 1 : fadeOf(e), e === root || e === body ? null : e.getBoundingClientRect(), r); if (!l) continue; if (l.picture) return null; if (!l.colours.length) continue;
      layers.push(l); if (l.colours.every((c) => c[3] >= 0.999)) break;
    }
    return stack(layers);
  };
  const ground = (el) => { const c = rgba(win.getComputedStyle(el).backgroundColor); return c[3] > 0.5 ? c : rgba(win.getComputedStyle(root).backgroundColor)[3] > 0.5 ? rgba(win.getComputedStyle(root).backgroundColor) : [255, 255, 255, 1]; };

  // 3. type
  const sizes = {}, families = {}, weights = {}, low = [];
  let chars = 0, centred = 0, unknown = 0, smallest = 999, gradientText = 0, longLines = 0, paras = 0; const toRead = [];
  for (const i of items) {
    const t = ownText(i.el); if (!t || ['script', 'style', 'noscript', 'option', 'title', 'desc'].includes(i.tag)) continue;
    if (i.el.closest('[role="img"], svg[aria-hidden="true"], [aria-hidden="true"] svg')) continue; // lettering inside a picture
    if (i.el.closest('[aria-hidden="true"]')?.closest('[role="spinbutton"],[role="slider"]')) continue; // the neighbours of a value on a wheel fade out towards its edges; the value itself is said by the control
    if (i.cs.clipPath !== 'none' && i.el.closest('[aria-hidden="true"]')) continue; // the second copy of a word that changes colour where it crosses something: only a part of it is drawn
    const n = t.length, k = i.el.ownerSVGElement && i.el.getScreenCTM ? i.el.getScreenCTM()?.a || 1 : 1, size = Math.round(px(i.cs.fontSize) * k * 10) / 10; chars += n;
    sizes[size] = (sizes[size] || 0) + n; weights[i.cs.fontWeight] = (weights[i.cs.fontWeight] || 0) + n;
    const fam = i.cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(); families[fam] = (families[fam] || 0) + n;
    if (i.cs.textAlign === 'center' || i.cs.textAlign === '-webkit-center') centred += n;
    if (size < smallest) smallest = size;
    if (i.cs.webkitBackgroundClip === 'text' || i.cs.backgroundClip === 'text') { gradientText++; continue; }
    if (n > 90 && i.cs.display !== 'inline') { paras++; const perLine = i.w / (size * 0.5); if (perLine > 88) longLines++; }
    if (!i.el.closest('[disabled],[aria-disabled="true"],[inert]') && !i.el.closest('label')?.control?.disabled) toRead.push({ i, t, size });
  }

  // 4. colour by area, on a coarse grid painted in document order
  const H = Math.max(root.scrollHeight, body.scrollHeight), cell = 24, cols = Math.ceil(VW / cell), rowsN = Math.min(900, Math.ceil(H / cell));
  const grid = new Array(cols * rowsN).fill(hex(ground(body) || [255, 255, 255, 1]));
  let pictures = 0;
  for (const i of items) {
    const pic = ['img', 'video', 'canvas', 'picture'].includes(i.tag) || (i.tag === 'svg' && i.w * i.h > 20000) || /url\(/.test(i.cs.backgroundImage);
    if (/^(html|body)$/.test(i.tag)) continue;
    const c = rgba(i.cs.backgroundColor), grad = /gradient/.test(i.cs.backgroundImage);
    if (!pic && !grad && c[3] < 0.5) continue;
    if (i.cs.position === 'fixed' && i.w * i.h > VW * VH * 0.6) continue;
    const mark = pic ? 'picture' : grad ? 'gradient' : hex(c);
    for (let y = Math.max(0, Math.round(i.y / cell)); y < Math.min(rowsN, Math.round((i.y + i.h) / cell)); y++) for (let x = Math.max(0, Math.round(i.x / cell)); x < Math.min(cols, Math.round((i.x + i.w) / cell)); x++) grid[y * cols + x] = mark;
  }
  const area = {}; for (const g of grid) area[g] = (area[g] || 0) + 1;
  pictures = (area.picture || 0) / grid.length;
  const grounds = Object.entries(area).map(([k, n]) => [k, n / grid.length]).filter(([, s]) => s >= 0.004).sort((a, b) => b[1] - a[1]).slice(0, 14);
  const firstGrid = grid.slice(0, cols * Math.ceil(VH / cell)); const firstArea = {}; for (const g of firstGrid) firstArea[g] = (firstArea[g] || 0) + 1;
  const inks = {}; for (const i of items) if (ownText(i.el)) { const k = hex(rgba(i.cs.color)); inks[k] = (inks[k] || 0) + ownText(i.el).length; }
  const gradients = [...new Set(items.filter((i) => /gradient/.test(i.cs.backgroundImage)).map((i) => i.cs.backgroundImage))].slice(0, 20)
    .map((g) => (g.match(/(?:rgba?|oklch|oklab|hsla?|color|lab|lch)\([^()]*\)|#[0-9a-f]{3,8}/gi) || []).map((c) => rgba(c)).filter((c) => c[3] > 0.15).map(hex));

  // 5. shape
  const tally = (list) => { const o = {}; for (const v of list) o[v] = (o[v] || 0) + 1; return o; };
  const radii = tally(items.filter((i) => i.w > 12 && px(i.cs.borderTopLeftRadius) > 0 && (rgba(i.cs.backgroundColor)[3] > 0 || px(i.cs.borderTopWidth) > 0 || i.tag === 'img')).map((i) => (/%/.test(i.cs.borderTopLeftRadius) || px(i.cs.borderTopLeftRadius) >= Math.min(i.w, i.h) / 2 - 1 ? 'pill' : `${Math.round(px(i.cs.borderTopLeftRadius))}`)));
  const shadows = tally(items.filter((i) => i.cs.boxShadow !== 'none').map((i) => i.cs.boxShadow));
  const blurs = items.filter((i) => (i.cs.backdropFilter || 'none') !== 'none').length;
  const glows = items.filter((i) => /blur\((\d+)/.test(i.cs.filter) && Number(i.cs.filter.match(/blur\((\d+)/)[1]) >= 30 && i.w > 150).length;

  const bright = (c) => c[3] > 0.5 && Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > 60;
  const stripes = items.filter((i) => { if (i.w < 120 || i.h < 40) return false; const b = ['Left', 'Top', 'Right', 'Bottom'].map((s) => px(i.cs[`border${s}Width`])), k = b[0] >= 3 ? 0 : b[1] >= 3 ? 1 : -1; return k >= 0 && b.every((v, n) => n === k || v <= b[k] / 2) && bright(rgba(i.cs[k ? 'borderTopColor' : 'borderLeftColor'])) && (rgba(i.cs.backgroundColor)[3] > 0.04 || i.cs.boxShadow !== 'none' || b.some((v, n) => n !== k && v > 0)); }).length;
  // The face a reader really sees: the first of the list that changes the width of a sample against two plain ones.
  const quill = doc.createElement('canvas').getContext('2d'), sample = 'Hamburgefonstiv 0123 WMQ@&', wide = (f) => { quill.font = `72px ${f}`; return quill.measureText(sample).width; }, plainly = { monospace: wide('monospace'), serif: wide('serif') };
  const there = (n) => /^(serif|sans-serif|monospace|cursive|fantasy|math|emoji|system-ui|ui-[a-z-]+|-apple-system|BlinkMacSystemFont)$/i.test(n) || Object.entries(plainly).some(([g, w]) => Math.abs(wide(`"${n.replace(/"/g, '')}", ${g}`) - w) > 0.5);
  const drawn = {}; for (const i of items) if (ownText(i.el)) { const list = i.cs.fontFamily.split(',').map((n) => n.replace(/["']/g, '').trim()); if (!(list[0] in drawn)) drawn[list[0]] = list.find(there) || 'the browser’s own'; }

  // 6. rows of equal siblings: cards, figures, logos, columns
  const rows = [];
  for (const p of [body, ...all]) {
    const kids = [...p.children].filter((k) => info.has(k) || shown(k)).filter(shown).map(get).filter((k) => k.cs.position !== 'absolute' && k.cs.position !== 'fixed');
    if (kids.length < 3 || kids.length > 24) continue;
    const line = kids.filter((k) => Math.abs(k.y - kids[0].y) < 6); if (line.length < 3) continue;
    const w = line[0].w, equal = line.every((k) => Math.abs(k.w - w) < 4);
    const boxed = (k) => rgba(k.cs.backgroundColor)[3] > 0.04 || px(k.cs.borderTopWidth) > 0 || k.cs.boxShadow !== 'none' || (k.el.firstElementChild && k.el.children.length === 1 && (px(get(k.el.firstElementChild).cs.borderTopWidth) > 0 || get(k.el.firstElementChild).cs.boxShadow !== 'none'));
    const small = (k) => [...k.el.querySelectorAll('svg,img,i,span,div')].some((s) => { const g = get(s); return g.w >= 14 && g.w <= 72 && Math.abs(g.w - g.h) < 6 && (s.matches('svg,img,i') || /^\p{Extended_Pictographic}/u.test(ownText(s))) && g.y - k.y < 90; });
    const text = line.map((k) => words(k.el));
    const big = (k) => [...k.el.querySelectorAll('*'), k.el].some((s) => { const t = ownText(s); return t && t.length < 10 && /\d/.test(t) && !/^\d{1,2}$/.test(t) && px(get(s).cs.fontSize) >= 26; });
    rows.push({ n: line.length, w: Math.round(w), h: Math.round(Math.max(...line.map((k) => k.h))), y: Math.round(kids[0].y), equal, boxed: line.filter(boxed).length, icons: line.filter(small).length,
      headings: line.filter((k) => k.el.querySelector('h2,h3,h4,h5,strong,b')).length, figures: line.filter(big).length, prices: text.filter((t) => /[$€£₹¥]\s?\d|\d\s?[$€£₹]/.test(t)).length,
      buttons: line.filter((k) => k.el.querySelector('a,button')).length, links: line.filter((k) => k.el.querySelectorAll('a').length >= 3).length,
      pictures: line.filter((k) => (k.el.matches('img,svg') || k.el.querySelector('img,svg')) && words(k.el).length < 24).length, quotes: line.filter((k) => /[“"”★]/.test(words(k.el)) || k.el.querySelector('blockquote')).length,
      text: Math.round(text.reduce((a, t) => a + t.length, 0) / line.length), raised: line.some((k) => Math.abs(k.h - line[0].h) > 12 || /matrix\((?!1, 0, 0, 1, 0, 0)/.test(k.cs.transform)), footer: !!p.closest('footer') });
  }
  rows.sort((a, b) => a.y - b.y);

  // 7. sections, from the shallowest level that has at least three full-width blocks
  let level = [body], sections = [];
  for (let depth = 0; depth < 6; depth++) {
    const kids = level.flatMap((p) => [...p.children]).filter(shown).map(get).filter((i) => i.w > VW * 0.6 && i.h > 60 && i.cs.position !== 'fixed' && !['header', 'nav', 'script'].includes(i.tag));
    if (kids.length >= 3) { sections = kids; if (kids.length >= 4) break; }
    level = level.flatMap((p) => [...p.children]).filter((e) => shown(e) && get(e).w > VW * 0.6); if (!level.length) break;
  }
  const sect = sections.slice(0, 40).map((i) => ({ h: Math.round(i.h), pad: Math.round(px(i.cs.paddingTop)), centred: (() => { const hd = i.el.querySelector('h1,h2,h3'); return hd ? get(hd).cs.textAlign === 'center' : null; })(), split: (() => { const pic = [...i.el.querySelectorAll('img,video,svg,canvas,figure')].map(get).find((g) => g.w > VW * 0.28 && g.w < VW * 0.65 && g.h > 160); const hd = i.el.querySelector('h2,h3'); return pic && hd && Math.abs(get(hd).y - pic.y) < pic.h ? (pic.x < get(hd).x ? 'left' : 'right') : null; })() }));

  // 8. first screen
  const h1 = [...doc.querySelectorAll('h1')].find(shown), hi = h1 && get(h1);
  const above = (hi ? items.filter((i) => i.y + i.h <= hi.y + 4 && hi.y - (i.y + i.h) < 72 && !i.el.closest('nav,header') && ownText(i.el)) : []).filter((i) => ownText(i.el).length < 60 && px(i.cs.fontSize) <= 18);
  const controls = items.filter((i) => i.el.matches('a[href],button,[role="button"],input:not([type="hidden"]),select,textarea,summary') && !i.el.closest('[inert]'));
  const filled = (i) => rgba(i.cs.backgroundColor)[3] > 0.5 || /gradient/.test(i.cs.backgroundImage);
  const lookButton = (i) => i.el.matches('a,button,[role="button"]') && i.h >= 30 && i.h <= 84 && i.w <= 420 && (filled(i) || px(i.cs.borderTopWidth) > 0) && words(i.el).length > 1;
  const heroButtons = hi ? controls.filter((i) => lookButton(i) && i.y > hi.y && i.y < hi.y + hi.h + 360 && !i.el.closest('nav,header')) : [];
  const first = { h1: h1 ? words(h1) : '', size: hi ? px(hi.cs.fontSize) : 0, centred: !!hi && hi.cs.textAlign === 'center', eyebrow: above.length ? ownText(above.at(-1).el) : '', eyebrowPill: above.some((i) => { for (let e = i.el, n = 0; e && n < 3; e = e.parentElement, n++) if (px(get(e).cs.borderTopLeftRadius) >= 10 && get(e).h < 48 && (filled(get(e)) || px(get(e).cs.borderTopWidth) > 0)) return true; return false; }),
    buttons: heroButtons.length, pair: heroButtons.length === 2 && Math.abs(heroButtons[0].y - heroButtons[1].y) < 8 && filled(heroButtons[0]) !== filled(heroButtons[1]), words: items.filter((i) => i.y < VH).reduce((n, i) => n + (ownText(i.el) ? ownText(i.el).split(' ').length : 0), 0),
    choices: controls.filter((i) => i.y < VH && !i.el.closest('nav,header')).length, actions: controls.filter((i) => i.y < VH && lookButton(i)).length, coloured: h1 ? [...h1.querySelectorAll('*')].some((e) => win.getComputedStyle(e).color !== hi.cs.color || win.getComputedStyle(e).webkitBackgroundClip === 'text' || win.getComputedStyle(e).fontStyle !== hi.cs.fontStyle) : false, area: Object.entries(firstArea).map(([k, n]) => [k, n / firstGrid.length]).sort((a, b) => b[1] - a[1]).slice(0, 6) };

  // 9. controls
  const inline = (i) => i.tag === 'a' && i.cs.display === 'inline' && i.el.parentElement && ownText(i.el.parentElement).length > 10;
  const label = (e) => (e.getAttribute('aria-label') || e.getAttribute('title') || words(e) || e.value || (e.labels && [...e.labels].map(words).join(' ')) || [...e.querySelectorAll('img[alt],svg title')].map((x) => x.alt || x.textContent).join(' ') || (e.getAttribute('aria-labelledby') || '').split(' ').map((id) => doc.getElementById(id)?.textContent || '').join(' ')).trim();
  const boxOf = (i) => { let { w, h } = i; if (i.el.labels) for (const l of i.el.labels) { const g = get(l); w = Math.max(w, g.w); h = Math.max(h, g.h); } return Math.min(w, h); };
  const named = controls.filter((i) => !label(i.el));
  const targets = controls.filter((i) => !inline(i));

  // 10. repeated small habits
  const texts = items.map((i) => ownText(i.el)).filter(Boolean);
  const copy = (body.innerText || '').replace(/\s+/g, ' ');
  const heads = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(shown);
  const upper = items.filter((i) => { const t = ownText(i.el); return t.length > 2 && t.length < 40 && px(i.cs.fontSize) <= 15 && (i.cs.textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t))) && px(i.cs.letterSpacing) > 0.4; });
  const eyebrows = heads.filter((h) => upper.some((u) => { const g = get(h); return g.y - (u.y + u.h) > -4 && g.y - (u.y + u.h) < 48 && Math.abs(u.x - g.x) < Math.max(40, g.w); })).length;
  const waiting = all.filter((e) => { const s = get(e).cs; return Number(s.opacity) < 0.05 && s.display !== 'none' && get(e).w > 60 && get(e).h > 20 && get(e).y > VH * 0.8 && !hiddenUp(e.parentElement || e); }).length;
  const tinted = items.filter((i) => i.w >= 28 && i.w <= 72 && Math.abs(i.w - i.h) < 3 && px(i.cs.borderTopLeftRadius) >= 6 && rgba(i.cs.backgroundColor)[3] > 0.03 && i.el.querySelector(':scope > svg, :scope > i, :scope > img') && !i.el.matches('a,button')).length
    + items.filter((i) => i.w >= 28 && i.w <= 72 && Math.abs(i.w - i.h) < 3 && !i.el.matches('a,button') && rgba(i.cs.backgroundColor)[3] > 0.03 && /^\p{Extended_Pictographic}\uFE0F?$/u.test(ownText(i.el))).length;
  // 11. contrast last, because it scrolls. Sorted by position, so it scrolls once down the page.
  const all4 = doc.createElement('style'); all4.textContent = '*,*::before,*::after{pointer-events:auto!important}'; doc.head.append(all4);
  for (const { i, t, size } of toRead.sort((a, b) => a.i.y - b.i.y)) {
    const fade = fadeOf(i.el); if (fade < 0.05 || rgba(i.el.ownerSVGElement ? i.cs.fill : i.cs.color)[3] < 0.05) continue; // waiting to be revealed, or a label that steps aside for a spinner
    const g = behind(i.el); if (!g) { unknown++; continue; }
    const c = rgba(i.el.ownerSVGElement ? i.cs.fill : i.cs.color), need = size >= 24 || (size >= 18.66 && Number(i.cs.fontWeight) >= 700) ? 3 : 4.5;
    const seen = g.map((b) => { const k = over([c[0], c[1], c[2], c[3] * fade], b); return { r: ratio(k, b), k, b }; }).sort((a, b) => a.r - b.r);
    if (seen.at(-1).r < need) low.push({ text: t.slice(0, 40), ratio: Math.round(seen[0].r * 100) / 100, size, color: hex(seen[0].k), on: hex(seen[0].b) });
    else if (seen[0].r < need) unknown++; // passes on part of a gradient
  }
  all4.remove(); win.scrollTo({ top, behavior: 'instant' });
  const res = win.performance.getEntriesByType('resource');
  const nav = win.performance.getEntriesByType('navigation')[0];
  const imgs = [...doc.images];
  return {
    width: VW, title: doc.title, lang: root.lang || '', height: H, screens: Math.round((H / VH) * 10) / 10, nodes: doc.getElementsByTagName('*').length,
    overflow: Math.max(0, Math.round(root.scrollWidth - VW)), requests: res.length, bytes: res.reduce((n, r) => n + (r.decodedBodySize || 0), 0) + (nav?.decodedBodySize || 0),
    chars, sizes, families, weights, smallest: smallest === 999 ? 0 : smallest, centred: chars ? centred / chars : 0, gradientText, longLines, paras, lowContrast: low.length, low: low.sort((a, b) => a.ratio - b.ratio).slice(0, 8), unknownContrast: unknown,
    grounds, inks: Object.entries(inks).map(([k, n]) => [k, n / Math.max(1, chars)]).sort((a, b) => b[1] - a[1]).slice(0, 12), gradients, pictures, radii, shadows: Object.values(shadows), blurs, glows, stripes, drawn,
    rows: rows.slice(0, 60), sections: sect, first,
    controls: controls.length, unnamed: named.length, targets: targets.length, small24: targets.filter((i) => boxOf(i) < 24).length, small44: targets.filter((i) => boxOf(i) < 44).length,
    images: imgs.length, noAlt: imgs.filter((i) => !i.hasAttribute('alt')).length, broken: imgs.filter((i) => i.complete && !i.naturalWidth && i.src).length,
    headings: heads.map((h) => Number(h.tagName[1])), eyebrows, waiting, tinted, emoji: texts.filter((t) => /^\p{Extended_Pictographic}/u.test(t) && !/^[\d#*©®™]/.test(t)).length,
    details: doc.querySelectorAll('details').length + [...doc.querySelectorAll('[aria-expanded]')].filter((e) => !e.closest('nav,header')).length, arrows: controls.filter((i) => /[→➜➝↗›»]\s*$/.test(words(i.el))).length, stars: (copy.match(/★/g) || []).length,
    round: imgs.filter((i) => { const g = get(i); return g.w >= 28 && g.w <= 96 && (g.cs.borderTopLeftRadius === '50%' || px(g.cs.borderTopLeftRadius) >= g.w / 2 - 1); }).length,
    sidebar: items.some((i) => i.x < 4 && i.w > 150 && i.w < 340 && i.h > VH * 0.85 && i.el.querySelectorAll('a,button').length >= 4 && i.el.matches('nav,aside,div,section')), pills: items.filter((i) => i.h < 32 && i.w < 140 && ownText(i.el).length > 1 && px(i.cs.borderTopLeftRadius) >= 8 && rgba(i.cs.backgroundColor)[3] > 0.05 && !i.el.matches('a,button,input')).length,
    endless: (doc.getAnimations ? doc.getAnimations() : []).filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length,
    footerColumns: Math.max(0, ...rows.filter((r) => r.footer).map((r) => r.links)), copy: copy.slice(0, 20000),
  };
}
