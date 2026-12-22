/** How a style is written in tools/typefaces.src.mjs: "Family weight options", shared by the measuring and building tools. */
export function readStyle(text) {
  const m = text.match(/^(.+) (\d{2,4})((?: (?:italic|[A-Za-z]{4}=-?[\d.]+))*)$/);
  if (!m) throw new Error(`Cannot read the style "${text}". Write: Family weight [italic] [axis=value]`);
  const options = m[3].trim().split(' ').filter(Boolean);
  return { family: m[1], weight: Number(m[2]), ...(options.includes('italic') ? { italic: true } : {}), axes: Object.fromEntries(options.filter((o) => o.includes('=')).map((o) => o.split('=')).map(([k, v]) => [k, Number(v)])) };
}
/** The three styles of a set. A headline set in capitals is measured in capitals. */
export const stylesOf = (p) => ({ display: { ...readStyle(p.display), ...(p.caps ? { caps: true } : {}) }, text: readStyle(p.text), data: readStyle(p.data) });
/** The key a style's measured width is stored under. */
export const styleKey = (s) => [s.weight, s.italic ? 'italic' : '', ...Object.entries(s.axes || {}).map(([k, n]) => `${k}=${n}`), s.caps ? 'caps' : ''].filter(Boolean).join(' ');
