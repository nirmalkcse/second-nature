/**
 * second-nature · tools/contrast-sweep.js
 *
 * A text-contrast sweep to run inside a page. It walks every visible text node, composites its
 * computed colour over the backgrounds behind it, and lists what falls below 4.5:1 (3:1 for large
 * text). It sees what a static audit cannot: translucent labels, color-mix(), light-dark().
 *
 *   const { sweep } = await import('/contrast-sweep.js');   // served beside the page, or pasted
 *   sweep();   // { checked, failing, groups: [{ text, ratio, need, where, count }] }
 *
 * Run it once per appearance. It skips disabled controls and hidden content. It cannot see a
 * background that is drawn by an image, a gradient, a pseudo-element or an SVG behind the text:
 * those come back flagged (image: true) or as a ratio near 1, and need a look by eye. It is a
 * floor, like the audit: passing it does not make a page accessible.
 */
const cv = document.createElement('canvas');
cv.width = cv.height = 1;
const cx = cv.getContext('2d', { willReadFrequently: true });
const rgba = (css) => {
  cx.clearRect(0, 0, 1, 1);
  cx.fillStyle = '#000';
  cx.fillStyle = css;
  cx.fillRect(0, 0, 1, 1);
  const d = cx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
};
const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
function backgroundOf(el) {
  const stack = [];
  let image = false;
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const s = getComputedStyle(n);
    const c = rgba(s.backgroundColor);
    if (c[3] > 0) stack.push(c);
    if (s.backgroundImage !== 'none') image = true;
  }
  const canvasColour = getComputedStyle(document.documentElement).colorScheme.includes('dark') && matchMedia('(prefers-color-scheme: dark)').matches ? [0, 0, 0, 1] : [255, 255, 255, 1];
  let base = canvasColour;
  for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
  return { base, image };
}
export function sweep() {
  const out = [];
  let checked = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode;
    if (!t.nodeValue.trim()) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest('script,style,template,[hidden],[aria-hidden="true"],:disabled,[aria-disabled="true"]')) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    let opacity = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
    if (opacity === 0) continue;
    const { base, image } = backgroundOf(el);
    const fg0 = rgba(s.color);
    fg0[3] *= opacity;
    const fg = over(fg0, base);
    const size = parseFloat(s.fontSize);
    const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    const c = ratio(fg, base);
    checked++;
    if (c < need - 0.005) {
      out.push({
        text: t.nodeValue.trim().slice(0, 32),
        ratio: +c.toFixed(2),
        need,
        size,
        image,
        opacity: +opacity.toFixed(2),
        where: `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`.slice(0, 60),
        parent: (el.parentElement?.className?.toString() || el.parentElement?.tagName || '').slice(0, 40),
      });
    }
  }
  // Group identical failures
  const groups = new Map();
  for (const f of out) {
    const key = `${f.where}|${f.ratio}`;
    const g = groups.get(key) || { ...f, count: 0 };
    g.count++;
    groups.set(key, g);
  }
  return { page: location.pathname, dark: matchMedia('(prefers-color-scheme: dark)').matches, bodyBg: getComputedStyle(document.body).backgroundColor, checked, failing: out.length, groups: [...groups.values()] };
}
