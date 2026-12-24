#!/usr/bin/env node
/**
 * second-nature · host.mjs
 *
 * For things that live inside somebody else's program: a browser extension, a Figma plug-in, a VS Code view, an Office pane, a Google
 * sidebar, a Teams, Slack, Shopify or Adobe panel; and for program windows and tray items. The host owns the colour, the type, the focus
 * and the frame, so this measures how well a panel fits in, never how different it looks.
 *
 *   node host.mjs list                              every host, with its sizes
 *   node host.mjs <name>                            one host: sizes, what it gives, icons, what its store refuses
 *   node host.mjs start <name> <folder> [--name "Your panel"] [--force]
 *                                                   writes a first working shell: manifest, panel, colours mapped to the host's, icons
 *   node host.mjs check <folder|panel.html> [--host <name>] [--states a,b | --no-states] [--all] [--json]
 *                                                   opens it at the host's smallest, usual and largest size, in its light, dark and
 *                                                   high-contrast themes, and says what is wrong, worst first
 *   node host.mjs sheet <folder|panel.html> [--host <name>] [--state <one> | --states] [--out sheet.png] [--force]
 *                                                   one picture: every width and theme side by side, or every state in light and dark
 *
 * Facts come from assets/hosts.json, each with its source and the day it was read. States are found through data-states on html
 * ("first empty error"); each is opened with ?state=empty, and data-state on html is set if it is there.
 * The host itself never runs here: its colours, classes and script objects are put in place in an ordinary browser, and the network is
 * shut. Try the panel in the real program before you ship it.
 * Exit 0 when nothing must be fixed, 1 when something must, 2 for a question that cannot be answered, 3 when there is no browser.
 *
 * Exports: load(), find(name, hosts), guess(files), card(host, art), views(host, { files, own }), seenIn(views), check(target, options),
 * sheet(target, options), run(argv).
 */
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname, basename, relative, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { encodePNG, resize, sheet as onSheet } from './eye/raster.mjs';
import { stage } from './host/stage.mjs';
import { shell } from './host/shell.mjs';
import * as C from './host/checks.mjs';

const ROOT = new URL('../', import.meta.url), fail = (message, code = 'EUSAGE') => Object.assign(new Error(message), { code });
export const load = () => JSON.parse(readFileSync(new URL('assets/hosts.json', ROOT), 'utf8'));
const plain = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The host a word means: its id, its name or what people call it. Throws with the nearest ones when it is not clear. */
export function find(name, hosts) {
  const want = plain(name || ''), exact = hosts.filter((h) => plain(h.id) === want || plain(h.name) === want || h.aka.some((a) => plain(a) === want)); if (exact.length === 1) return exact[0];
  const words = want.split(' ').filter(Boolean), some = exact.length ? exact : words.length ? hosts.filter((h) => { const all = plain([h.id, h.name, ...h.aka].join(' ')).split(' '); return words.every((w) => all.some((x) => x.startsWith(w))); }) : [];
  if (some.length === 1) return some[0];
  throw fail(some.length ? `"${name}" could be ${some.map((h) => h.id).join(', ')}. Say which.` : `No host is called "${name}". Run "host list" to see them.`);
}

/** Which host a folder was made for, from its manifest. null when it does not say. */
export function guess(files) {
  const get = (n) => { try { return JSON.parse(files[n]); } catch { return null; } }, m = get('manifest.json'), p = get('package.json');
  if (files['manifest.xml'] && /OfficeApp/.test(files['manifest.xml'])) return 'office-task-pane';
  if (files['appsscript.json']) return 'google-sidebar';
  if (files['shopify.app.toml']) return 'shopify-admin';
  if (p?.engines?.vscode) return 'vscode-view';
  if (m) { if (m.editorType || (m.api && m.ui)) return 'figma-plugin'; if (m.side_panel) return 'chrome-side-panel'; if (m.browser_specific_settings) return 'firefox-popup'; if (m.manifest_version) return 'chrome-popup'; if (m.entrypoints) return 'adobe-uxp'; if (m.manifestVersion && m.developer) return files['open.js'] ? 'teams-dialog' : 'teams-side-panel'; if (m.display_information) return 'slack-modal'; }
  if (files['window.html'] || p?.devDependencies?.electron || p?.dependencies?.electron) return /^\/\* macOS/.test(files['host.css'] || '') ? 'macos-window' : /^\/\* GNOME/.test(files['host.css'] || '') ? 'gnome-window' : 'windows-window';
  return null;
}

const px = (s) => (s ? `${s[0]} x ${s[1]}` : 'not stated');
/** One host in under 600 tokens. */
export function card(host, art = []) {
  const out = [`${host.name}  (${host.id})`], row = (label, text) => text && out.push(`  ${label.padEnd(10)}${text}`), { smallest: s, usual: u, largest: l } = host.size;
  row('size', `${s ? `${px(s)} smallest, ` : ''}${px(u)} usual${l ? `, ${px(l)} largest` : ''}`); row('width', `${{ host: 'The host decides.', person: 'The person decides.', panel: 'Your panel decides.' }[host.width.who]} ${host.width.says}`); row('first', host.first);
  row('gives', host.gives.says); const vars = Object.entries(host.gives.vars || {}).filter(([k]) => /^(ground|ink|soft|line|accent|focus|font|size|left|width|raise|edge)$/.test(k)); if (vars.length) row('names', vars.map(([k, v]) => `${k} ${v}`).join(', '));
  if (host.type?.face || host.type?.size) row('type', [host.type.face, host.type.size && `${host.type.size} px`, host.type.small && `smallest ${host.type.small}`].filter(Boolean).join(', '));
  if (host.bar) row('bar', `${host.bar.height} px${host.bar.tall ? `, ${host.bar.tall} with a search field` : ''}`); if (host.keepFree?.length) row('keep free', host.keepFree.map((k) => `${k.at} ${k.w} x ${k.h} for ${k.for}`).join('; '));
  row('owns', host.owns.join('; ')); const need = host.icons.filter((i) => i.need), same = need.length && need.every((i) => i.for === need[0].for); row('icons', (same ? `${need.map((i) => i.size).join(', ')} px, ${need[0].for}` : need.map((i) => `${i.size} ${i.for || ''}`.trim()).join('; ')) || host.icons.map((i) => `${i.size} ${i.for || ''}`.trim()).join('; '));
  if (host.limits) row('limits', `title and buttons ${host.limits.title} characters, ${host.limits.blocks} blocks in a modal, ${host.limits.messageBlocks} in a message, ${host.limits.section} characters in a section`);
  row('refuses', host.refuses.join('; ')); row('fails', host.fails || ''); const c = host.code; row('code', `${c.inline ? 'inline script runs' : 'no inline script'}; from elsewhere: ${c.remote.length ? `only ${c.remote.join(', ')}` : 'nothing'}`);
  const store = art.filter((a) => a.hosts?.includes(host.id)); if (store.length) row('store art', store.slice(0, 6).map((a) => `${a.name.replace(/^.*?: /, '')} ${a.width} x ${a.height}${a.noText ? ' without words' : ''}`).join('; ') + (store.length > 6 ? `; ${store.length - 6} more in assets/hosts.json` : ''));
  row('unsure', host.unsure); row('source', `${host.source[0]} (read ${host.checked}, ${host.confidence})`); return out.join('\n');
}

const TEXT = /\.(html?|css|[cm]?js|gs|ts|json|xml|toml|svg)$/i, SKIP = /^(node_modules|\.git|\.vscode|coverage)$/;
/** Every file under a folder: text as text, the rest as paths. For one file, that file and the styles and scripts it names beside it. */
function gatherFiles(target) {
  const at = resolve(target); if (!existsSync(at)) throw fail(`There is nothing at ${target}.`); const texts = {}, paths = {};
  if (statSync(at).isFile()) {
    if (!/\.(html?|json)$/i.test(at)) throw fail(`${target} is not a page. Give a folder, or the panel's .html file.`); const dir = dirname(at), page = readFileSync(at, 'utf8'); texts[basename(at)] = page;
    for (const m of page.matchAll(/(?:src|href)\s*=\s*["']?(?!(?:https?:)?\/\/|data:|#)([^"'\s>?#]+\.(?:css|m?js))/gi)) { const f = resolve(dir, m[1]); if (existsSync(f)) texts[relative(dir, f).replace(/\\/g, '/')] = readFileSync(f, 'utf8'); }
    return { dir, page: basename(at), texts, paths, folder: false };
  }
  let n = 0; const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name), r = relative(at, f).replace(/\\/g, '/'); if (e.isDirectory()) { if (!SKIP.test(e.name)) walk(f); } else if (++n > 2000) throw fail(`${target} holds over 2000 files. Give the folder that ships, not the whole project.`); else if (TEXT.test(e.name) && statSync(f).size < 3e6) texts[r] = readFileSync(f, 'utf8'); else paths[r] = f; } }; walk(at);
  return { dir: at, page: null, texts, paths, folder: true };
}
/** The panel's own page: what the manifest names, or the usual names, or the only one there is. */
function pageOf({ page, texts }) {
  if (page) return page; const m = (() => { try { return JSON.parse(texts['manifest.json']); } catch { return {}; } })();
  const named = [m.side_panel?.default_path, m.action?.default_popup, m.ui, m.main].filter((s) => typeof s === 'string' && /\.html?/.test(s)).map((s) => s.replace(/^\.?\//, '').replace(/[?#].*/, '')), usual = ['panel.html', 'ui.html', 'Sidebar.html', 'media/panel.html', 'window.html', 'popup.html', 'sidepanel.html', 'taskpane.html', 'index.html', 'src/index.html'];
  const all = Object.keys(texts).filter((n) => /\.html?$/i.test(n)), got = [...named, ...usual].find((n) => all.includes(n)) || (all.length === 1 ? all[0] : null);
  if (!got) throw fail(all.length ? `Which page is the panel? This folder has ${all.slice(0, 5).join(', ')}. Give the file.` : 'There is no .html page in this folder.'); return got;
}
const sizeOf = (paths) => (name) => { const f = paths[name]; if (!f || !/\.png$/i.test(name)) return null; const b = readFileSync(f); return b.length > 24 && b.readUInt32BE(0) === 0x89504e47 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };

/** The sizes to open a panel at. own: [width, height] of its body, for a popup, which is as large as what is in it. */
export function views(host, { files = {}, own = null } = {}) {
  const { smallest, usual, largest } = host.size, list = [];
  if (host.id === 'figma-plugin' && Object.keys(files).some((n) => /\.[jt]s$/.test(n))) {
    const code = Object.entries(files).filter(([n]) => /\.[jt]s$/.test(n)).map(([, t]) => t).join('\n'), call = /showUI\(\s*__html__\s*,\s*\{([^}]*)\}/.exec(code)?.[1] || '', n = (k) => +(new RegExp(`\\b${k}\\s*:\\s*(\\d+)`).exec(call)?.[1] || 0);
    return [{ name: 'its own', w: n('width') || 300, h: n('height') || 200 }];
  }
  if (/popup/.test(host.id)) { const w = own && own[0] < largest[0] - 0.5 ? Math.max(smallest[0], Math.round(own[0])) : usual[0], h = Math.min(largest[1], Math.max(smallest[1], Math.round(own?.[1] || usual[1]))); list.push({ name: 'its own', w, h }); if (h > 400) list.push({ name: 'at 150% zoom', w, h: 400 }); return list; }
  for (const [name, s] of [['smallest', smallest], ['usual', usual], ['largest', largest]]) if (s && !list.some((v) => v.w === s[0] && v.h === s[1])) list.push({ name, w: s[0], h: s[1] }); return list;
}
const usualOf = (list) => list.find((v) => v.name === 'usual') || list[0];
const OWN = '(()=>{const b=document.body,r=b.getBoundingClientRect(),c=getComputedStyle(b);return[r.width+parseFloat(c.marginLeft)+parseFloat(c.marginRight),Math.max(r.height,b.scrollHeight)+parseFloat(c.marginTop)+parseFloat(c.marginBottom)]})()';

const rgb = (s) => { const m = /^#([0-9a-f]{6})/i.exec(s || ''); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
const colours = (theme = {}) => Object.values({ ...theme.vars, ...theme.office }).map(rgb).filter(Boolean);
/** How large a popup makes itself: its width in the widest window a browser gives, then its height at that width. */
async function ownSize(s, host, state = null) {
  const p = await s.open(host, 'light', { width: 800, height: 600, state }); try { const [w] = await p.run(OWN); if (w < 799) await p.size(Math.max(25, w), 600); return [w, (await p.run(OWN))[1]]; } finally { await p.close(); }
}
/* Only the letters go. The colour stays, so lines and marks drawn in the same ink can still be seen. */
const HIDE = "(()=>{const c=new CSSStyleSheet();c.replaceSync('*{-webkit-text-fill-color:transparent!important;text-shadow:none!important}::placeholder{color:transparent!important}svg text{fill:transparent!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,c];window.__snHide=c})()", SHOW = '(()=>{document.adoptedStyleSheets=document.adoptedStyleSheets.filter((c)=>c!==window.__snHide)})()';
async function look(page, view, theme, state, kind) {
  const facts = await page.run(`(${C.inspect})(${JSON.stringify({ kind })})`), image = await page.shoot(); await page.run(HIDE); const bare = await page.shoot(); await page.run(SHOW);
  return { facts, image, bare, width: view.w, height: view.h, theme, state, size: view.name };
}
/** Goes through the panel with the Tab key: a picture of each stop, and one of the panel at rest scrolled to the same place. */
async function tabs(page, most = 14) {
  const where = "(()=>{const e=document.activeElement;if(!e||e===document.body||e===document.documentElement)return null;const r=e.getBoundingClientRect();let s=scrollX+','+scrollY;for(const p of window.__snScroll)s+=','+p.scrollTop+','+p.scrollLeft;const l=e.tagName.toLowerCase()+(e.id?'#'+e.id:e.classList[0]?'.'+e.classList[0]:'');return{x:r.x,y:r.y,w:r.width,h:r.height,s,at:l,name:(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.title||'').replace(/\\s+/g,' ').trim().slice(0,50),n:window.__snSeen.has(e)?1:(window.__snSeen.add(e),0)}})()";
  let held = await page.run("(()=>{window.__snSeen=new WeakSet();document.activeElement?.blur();window.__snScroll=[...document.querySelectorAll('*')].filter((e)=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1);let s=scrollX+','+scrollY;for(const p of window.__snScroll)s+=','+p.scrollTop+','+p.scrollLeft;return s})()");
  const stops = []; let rest = await page.shoot();
  for (let i = 0; i < most; i++) { await page.key('Tab'); const s = await page.run(where); if (!s || s.n) break; const after = await page.shoot(); if (s.s !== held) { await page.run('document.activeElement.blur()'); rest = await page.shoot(); held = s.s; } if (s.w > 0 && s.h > 0) stops.push({ ...s, before: rest, after }); }
  return stops;
}
const statesIn = (html, option) => (option === false ? [] : option || /<html\b[^>]*\bdata-states\s*=\s*["']([^"']*)["']/i.exec(html)?.[1].trim().split(/[\s,]+/).filter(Boolean) || []);

/** Opens a panel the ways its host would and lists what is wrong. → { host, page, views, states, ms, found: [{ id, stop, where, said, fix, views }] } */
export async function check(target, { host: name, states, timeoutMs } = {}) {
  const began = Date.now(), { hosts } = load(), kit = gatherFiles(target), id = name || guess(kit.texts); if (!id) throw fail(`Which host is ${basename(resolve(target))} for? Add --host, for example --host chrome-side-panel. "host list" has them all.`);
  const host = find(id, hosts), all = { ...kit.texts, ...Object.fromEntries(Object.keys(kit.paths).map((n) => [n, null])) }, done = (page, found, extra = {}) => ({ host: host.id, page, views: 0, states: 0, ...extra, ms: Date.now() - began, found: C.gather(found) });
  if (host.kind === 'tray') throw fail(`${host.name} is an icon and a menu, not a panel: there is nothing to open. "host ${host.id}" has its sizes.`);
  if (host.kind === 'blocks') return done(kit.page || 'blocks', C.blocks(host, kit.texts));
  const page = pageOf(kit), html = kit.texts[page], found = [], put = (list, view) => { for (const f of list) found.push(view ? { ...f, view } : f); };
  const extra = statesIn(html, states), marked = extra.length ? /<html\b[^>]*\bdata-state\s*=\s*["']([a-z-]+)["']/i.exec(html)?.[1] : null, at = {}, seen = []; let count = 0;
  const s = await stage(join(kit.dir, page), { timeoutMs });
  try {
    let own = null;
    if (/popup/.test(host.id)) { own = await ownSize(s, host); if (own[0] >= 799) put([{ id: 'width', stop: false, where: 'body', said: 'body has no width of its own: the browser will guess one from the words.', fix: C.HARM.width }]); }
    const list = views(host, { files: kit.texts, own }), usual = usualOf(list);
    for (const theme of Object.keys(host.themes)) {
      const p = await s.open(host, theme, { width: usual.w, height: usual.h }), high = theme === 'contrast', view = { theme, w: usual.w, h: usual.h };
      try {
        const broke = p.errors.filter((e) => !/ResizeObserver/.test(e)); if (broke.length && theme === 'light') put([{ id: 'script', stop: false, where: 'script', said: `A script stopped: ${broke[0].slice(0, 90)}`, fix: C.HARM.script }]);
        for (const v of [usual, ...list.filter((x) => x !== usual)]) {
          await p.size(v.w, v.h); const got = await look(p, v, theme, null, host.kind); count++; const tag = { theme, w: v.w, h: v.h }; if (v === usual) at[theme] = got;
          put(C.layout(host, got), tag); put(C.colour(host, { ...got, high: high && !host.themes[theme].more, forced: !!host.themes[theme].forced }), tag);
        }
        if (theme !== 'middle') { await p.size(usual.w, usual.h); put(C.focus(await tabs(p)), view); }
        seen.push(...p.remote);
        if (theme === 'light' || theme === 'dark') for (const state of extra.filter((x) => x !== marked)) {
          const base = theme === 'light' ? list[0] : usual; let v = base, q = p;
          if (marked) { await p.run(`document.activeElement?.blur();document.documentElement.setAttribute('data-state',${JSON.stringify(state)})`); await p.size(v.w, v.h); } else q = await s.open(host, theme, { width: v.w, height: v.h, state });
          if (/popup/.test(host.id)) { await q.size(v.w, 600); v = { ...base, h: Math.min(600, Math.round((await q.run(OWN))[1])) }; await q.size(v.w, v.h); } // a popup grows with what is in it
          const got = await look(q, v, theme, state, host.kind), tag = { theme, w: v.w, h: v.h, state }; count++; put(C.layout(host, got), tag); put(C.colour(host, got), tag); if (q !== p) await q.close();
        }
      } finally { await p.close(); }
    }
    if (at.light && !found.some((f) => f.id === 'blank')) {
      put(C.type(host, at.light, host.themes.light?.vars)); if (at.dark) put(C.themes(host, at.light, at.dark, { given: [colours(host.themes.light), colours(host.themes.dark)] })); else if (host.ground) put(C.ground(host, at.light, rgb(host.ground)));
      if (at.contrast && host.themes.contrast.more && !host.themes.contrast.forced) put(C.plea(at.light, at.contrast));
    }
  } finally { await s.close(); }
  put(C.code(host, kit.texts, seen)); if (kit.folder) put(C.pack(host, all, sizeOf(kit.paths)));
  return done(page, found, { views: count, states: extra.length });
}

/** A picture in a plain frame: a strip where the host's own bar would be, and a line round the rest. */
function framed(image, { strip = 22, dark = false } = {}) {
  const [bar, line] = dark ? [[84, 84, 84], [120, 120, 120]] : [[222, 222, 222], [176, 176, 176]], w = image.width + 2, h = image.height + strip + 1, data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const edge = x === 0 || x === w - 1 || y === 0 || y === h - 1 || y === strip - 1, s = ((y - strip) * image.width + x - 1) * 4, c = edge ? line : y < strip ? bar : [image.data[s], image.data[s + 1], image.data[s + 2]]; data.set([c[0], c[1], c[2], 255], (y * w + x) * 4); }
  return { width: w, height: h, data };
}
/** Plain window buttons where the system draws its own, so that anything under them shows. */
function buttons(image, host, dark) {
  const free = host.keepFree?.[0]; if (!free) return image; const many = free.w > 60 ? 3 : 1, y = (host.bar?.tall || host.bar?.height || free.h) / 2, r = many === 1 ? 12 : 6, grey = dark ? 150 : 140;
  for (let i = 0; i < many; i++) { const cx = /right/.test(free.at) ? image.width - free.w + free.w / many * (i + 0.5) : 20 + 20 * i; for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(cx - r); u <= cx + r; u++) if (Math.hypot(u + 0.5 - cx, v + 0.5 - y) <= r && u >= 0 && v >= 0 && u < image.width && v < image.height) image.data.set([grey, grey, grey, 255], (v * image.width + u) * 4); }
  return image;
}
/** Every width and theme on one picture, or every state. → { host, page, image, shown } */
export async function sheet(target, { host: name, state = null, states = false } = {}) {
  const { hosts } = load(), kit = gatherFiles(target), id = name || guess(kit.texts); if (!id) throw fail('Which host is it for? Add --host, for example --host chrome-side-panel.'); const host = find(id, hosts);
  if (host.kind === 'tray' || host.kind === 'blocks') throw fail(`${host.name} is drawn by the host itself: there is no page to picture.${host.kind === 'blocks' ? ' Paste the JSON into Slack\'s Block Kit Builder.' : ''}`);
  const page = pageOf(kit), every = statesIn(kit.texts[page]); if (states && !every.length) throw fail('The panel names no states. Put them on html: data-states="first empty error".'); if (state && every.length && !every.includes(state)) throw fail(`The panel has no state "${state}". It has ${every.join(', ')}.`);
  const win = host.kind === 'window', cap = win ? 1000 : 620, s = await stage(join(kit.dir, page)), rows = [];
  try {
    const popup = /popup/.test(host.id), own = popup ? await ownSize(s, host, state) : null;
    const list = views(host, { files: kit.texts, own }), usual = usualOf(list), room = (v) => Math.min(v.h, cap), shot = async (p, theme, title) => { const i = await p.shoot(), dark = theme !== 'light' && (host.themes[theme].scheme === 'dark' || !win); return { image: win ? framed(resize(buttons(i, host, dark), Math.round(i.width / 2), Math.round(i.height / 2)), { strip: 1, dark }) : framed(i, { dark }), title }; };
    if (states) {
      const by = ['light', ...(host.themes.dark ? ['dark'] : [])], v = win ? list[0] : usual, cells = []; for (const st of every) for (const theme of by) { const p = await s.open(host, theme, { width: v.w, height: popup ? 600 : Math.min(room(v), 520), state: st }); if (popup) await p.size(v.w, Math.min(600, (await p.run(OWN))[1])); cells.push(await shot(p, theme, `${st} ${theme}`)); await p.close(); }
      const across = Math.max(2, Math.floor(1800 / ((win ? v.w / 2 : v.w) + 30) / 2) * 2); while (cells.length) rows.push(cells.splice(0, across));
    } else for (const theme of Object.keys(host.themes)) { const p = await s.open(host, theme, { width: usual.w, height: room(usual), state }), row = []; for (const v of list) { await p.size(v.w, room(v)); row.push(await shot(p, theme, `${theme} ${v.w}`)); } await p.close(); rows.push(row); }
  } finally { await s.close(); }
  return { host: host.id, page, image: onSheet(rows), shown: rows.reduce((n, r) => n + r.length, 0) };
}

const HELP = `Things that live inside another program: extensions, plug-ins, panes, program windows.

  host list                         every host, with its sizes
  host <name>                       one host: sizes, what it gives, icons, what its store refuses
  host start <name> <folder>        a first working shell (--name "Your panel", --force)
  host check <folder|panel.html>    opens it at every size and theme and lists faults (--host <name>, --states a,b, --no-states, --all)
  host sheet <folder|panel.html>    one picture of all of them (--host <name>, --state <one>, --states, --out file.png, --force)

  --json works with all of them. Exit 0 fine, 1 something to fix, 2 a question that cannot be answered, 3 no browser.`;

/** Where a fault was seen, in few words. */
export function seenIn(list) {
  if (!list.length) return ''; const pick = (k) => [...new Set(list.map((v) => v[k]).filter((v) => v !== undefined && v !== null))], themes = pick('theme'), widths = pick('w').sort((a, b) => a - b), states = pick('state');
  return `${themes.length >= 3 ? 'every theme' : themes.join(', ')} at ${widths.join(', ')}${states.length && list.every((v) => v.state) ? `, ${states.length > 1 ? 'states' : 'state'} ${states.slice(0, 3).join(', ')}${states.length > 3 ? ` and ${states.length - 3} more` : ''}` : ''}`;
}
function options(argv) {
  const flags = {}, words = [], VALUE = new Set(['host', 'name', 'states', 'state', 'out']), KNOWN = new Set([...VALUE, 'force', 'json', 'all', 'no-states', 'help']);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-h') { flags.help = true; continue; } if (!argv[i].startsWith('--')) { words.push(argv[i]); continue; } const [k, given] = argv[i].slice(2).split(/=(.*)/s); if (!KNOWN.has(k)) throw fail(`There is no option --${k}. Run "host" to see them.`);
    if (!VALUE.has(k)) flags[k] = true; else if (given !== undefined) flags[k] = given; else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) flags[k] = argv[++i]; else if (k === 'states') flags[k] = true; else throw fail(`--${k} needs a value.`);
  }
  return { flags, words };
}

/** The command. Prints, and gives back the exit code. */
export async function run(argv, print = console.log) {
  const { flags, words } = options(argv), [verb, ...rest] = words, out = (value, text) => print(flags.json ? JSON.stringify(value) : text);
  if (!verb || flags.help) { print(HELP); return flags.help ? 0 : 2; }
  const { hosts, art } = load();
  if (verb === 'list') {
    out(hosts.map((h) => ({ id: h.id, name: h.name, kind: h.kind, size: h.size, width: h.width.who, shell: h.template !== null })), `${hosts.map((h) => `  ${h.id.padEnd(18)}${px(h.size.usual).padEnd(12)}${{ host: 'host', person: 'person', panel: 'panel' }[h.width.who].padEnd(8)}${h.name}`).join('\n')}\n\nUsual size, and who sets the width. host <name> has the facts; host start <name> <folder> writes a shell.`); return 0;
  }
  if (verb === 'start') {
    if (rest.length < 2) throw fail('Say which host and which folder: host start chrome-side-panel my-panel'); const folder = rest.at(-1), to = resolve(folder), host = find(rest.slice(0, -1).join(' '), hosts), name = flags.name?.trim() || 'Kestle';
    if (!host.template) throw fail(`${host.name} has no shell: it is an icon and a menu, made in your program's own code. "host ${host.id}" has the sizes; references/platforms/hosts.md says what belongs in the menu.`); if (name.length > 45) throw fail('Keep the name to 45 characters: stores cut the rest.');
    if (existsSync(to) && !statSync(to).isDirectory()) throw fail(`${folder} is a file. Give a folder.`);
    const { files, next } = shell(host, (f) => readFileSync(new URL(`templates/host/${f}`, ROOT), 'utf8'), { name }), there = Object.keys(files).filter((f) => existsSync(join(to, f))), many = there.length > 1;
    if (there.length && !flags.force) throw fail(`${there.length} of these files ${many ? 'are' : 'is'} already in ${folder}: ${there.slice(0, 3).join(', ')}${there.length > 3 ? '…' : ''}. Choose another folder, or add --force to replace ${many ? 'them' : 'it'}.`);
    for (const [f, data] of Object.entries(files)) { mkdirSync(dirname(join(to, f)), { recursive: true }); writeFileSync(join(to, f), data); }
    out({ host: host.id, folder: to, files: Object.keys(files), next }, `Wrote ${Object.keys(files).length} files to ${folder} for ${host.name}: ${Object.keys(files).join(', ')}\n\n${next.map((n) => `  ${n}`).join('\n')}\n  The words, figures and icons are a sample. Replace them, then: host check ${/\s/.test(folder) ? `"${folder}"` : folder}`); return 0;
  }
  if (verb === 'check') {
    if (!rest.length) throw fail('Say what to check: host check my-panel'); if (rest.length > 1) throw fail('One panel at a time.');
    const r = await check(rest[0], { host: flags.host, states: flags['no-states'] ? false : typeof flags.states === 'string' ? flags.states.split(/[\s,]+/).filter(Boolean) : undefined }), stops = r.found.filter((f) => f.stop).length, notes = r.found.length - stops;
    if (flags.json) { print(JSON.stringify(r)); return stops ? 1 : 0; }
    const shown = r.found.slice(0, flags.all ? Infinity : 10), lines = [`${r.page} in ${find(r.host, hosts).name}${r.views ? `, ${r.views} views` : ''}${r.states ? ` with ${r.states} states` : ''}, ${(r.ms / 1000).toFixed(1)} s`];
    shown.forEach((f, i) => { const seen = seenIn(f.views); lines.push(`${f.stop ? 'fix ' : 'note'}  ${/\.\w+:\d+$/.test(f.where) ? `${f.where}  ` : ''}${f.said}${seen ? ` [${seen}]` : ''}`); if (shown[i + 1]?.fix !== f.fix) lines.push(`      ${f.fix}`); });
    if (r.found.length > shown.length) lines.push(`      and ${r.found.length - shown.length} more: add --all`); lines.push(r.found.length ? `${stops} to fix, ${notes} to look at.${stops ? '' : ' Now look at it: host sheet.'}` : `Nothing found.${r.views ? ' Now look at it: host sheet.' : ''}`); print(lines.join('\n')); return stops ? 1 : 0;
  }
  if (verb === 'sheet') {
    if (rest.length !== 1) throw fail('Say what to picture, one panel at a time: host sheet my-panel'); const file = resolve(flags.out || 'host-sheet.png'); if (extname(file).toLowerCase() !== '.png') throw fail('--out must end in .png.'); if (existsSync(file) && !flags.force) throw fail(`${relative(process.cwd(), file) || file} is already there. Choose another name with --out, or add --force.`);
    const r = await sheet(rest[0], { host: flags.host, state: flags.state, states: !!flags.states }); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, encodePNG(r.image)); out({ host: r.host, page: r.page, file, shown: r.shown }, `Wrote ${file}: ${r.shown} views of ${r.page}, ${r.image.width} x ${r.image.height} px. Open it and look.`); return 0;
  }
  const host = find(words.join(' '), hosts); out({ ...host, art: art.filter((a) => a.hosts?.includes(host.id)) }, card(host, art)); return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { console.error(e.code ? e.message : e.stack); process.exitCode = ['ENOBROWSER', 'EMEASURE', 'ENOTARGET'].includes(e.code) ? 3 : 2; });
}
