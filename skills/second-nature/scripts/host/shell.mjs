/**
 * second-nature · host/shell.mjs
 *
 * The files of a first working panel or window for one host, made from templates/host. Pure: it returns the files and writes none.
 *
 *   shell(host, read, { name })    → { files: { path: string | Buffer }, next: [what to do now], open: the file to look at }
 *                                    read(path) gives a template file as text; path is relative to templates/host
 *   icon(size, { kind })           → a PNG picture of the sample's mark: tile, wide (more room round the K), round (a Mac shape), line (one ink)
 *   icns([{ size, data }])         a Mac icon file holding PNGs
 *   slug(name)                     the name as an id
 */
import { encodePNG } from '../eye/raster.mjs';
import { ico } from '../logo/draw.mjs';

export const slug = (name) => name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'panel';

/* The sample's mark, from templates/brand/mark.mjs: a K cut out of a square of 1420, with the waterline at 800. And the same redrawn on 16
   units, so that at 16 and 32 px its upright and level edges fall on whole pixels. */
const LARGE = { side: 1420, water: 800, k: [[[356, 800], [356, 210], [592, 210], [592, 594], [712, 210], [962, 210], [792, 688], [831, 800]], [[921, 800], [1064, 1210], [808, 1210], [717, 950], [682, 1048], [682, 1210], [446, 1210], [446, 800]]] };
const SMALL = { side: 16, water: 9, k: [[[4, 9], [4, 2], [7, 2], [7, 6], [9, 2], [12, 2], [9.6, 7.6], [10, 9]], [[11, 9], [13, 14], [10, 14], [8.6, 10.9], [8, 12], [8, 14], [5, 14], [5, 9]]] };
const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
const NAVY = [8, 37, 66], OXIDE = [148, 51, 32], GREEN = [185, 228, 213]; // the K is filled with the pale green, so that it can be read on a dark toolbar too
export function icon(size, { kind = 'tile', ink = NAVY, clear = 0 } = {}) {
  const FINE = 4, data = new Uint8ClampedArray(size * size * 4), m = size - clear * 2 <= 32 && kind !== 'wide' ? SMALL : LARGE, edge = kind === 'round' ? size * 0.098 : clear, art = size - edge * 2, corner = kind === 'round' ? art * 0.225 : 0, shrink = { wide: 0.72, round: 0.86 }[kind] || 1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sum = [0, 0, 0, 0];
    for (let v = 0; v < FINE; v++) for (let u = 0; u < FINE; u++) {
      const X = x + (u + 0.5) / FINE - edge, Y = y + (v + 0.5) / FINE - edge; if (X < 0 || Y < 0 || X > art || Y > art) continue;
      const a = Math.max(corner - X, X - art + corner, 0), b = Math.max(corner - Y, Y - art + corner, 0); if (a * a + b * b > corner * corner) continue;
      const mx = ((X / art - 0.5) / shrink + 0.5) * m.side, my = ((Y / art - 0.5) / shrink + 0.5) * m.side, k = m.k.some((p) => inside(p, mx, my)), c = kind === 'line' ? (k ? null : ink) : k ? GREEN : my < m.water ? NAVY : OXIDE;
      if (c) { sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; sum[3]++; }
    }
    if (sum[3]) data.set([sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3], sum[3] / FINE ** 2 * 255], (y * size + x) * 4);
  }
  return encodePNG({ width: size, height: size, data });
}
const line = (list) => list.map((p) => `M${p.map((q) => q.join(' ')).join('L')}Z`).join('');
/** The mark as SVG paths: one ink, with the K left open. */
const oneInk = ({ side, k }) => `<path fill-rule="evenodd" fill="currentColor" d="M0 0H${side}V${side}H0Z${line(k)}"/>`;

export function icns(images) {
  const TYPE = { 16: 'icp4', 32: 'icp5', 64: 'icp6', 128: 'ic07', 256: 'ic08', 512: 'ic09', 1024: 'ic10' };
  const parts = images.map(({ size, data }) => { const head = Buffer.alloc(8); head.write(TYPE[size], 0, 'latin1'); head.writeUInt32BE(data.length + 8, 4); return Buffer.concat([head, data]); }), head = Buffer.alloc(8);
  head.write('icns', 0, 'latin1'); head.writeUInt32BE(8 + parts.reduce((n, p) => n + p.length, 0), 4); return Buffer.concat([head, ...parts]);
}

const html = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), inJson = (s) => JSON.stringify(s).slice(1, -1);
/** The sample's name replaced, in the way each kind of file needs. */
function named(file, text, name) {
  const as = /\.(html|xml|svg)$/.test(file) ? html(name) : /\.(json|toml)$/.test(file) ? inJson(name) : /\.([cm]?js|gs)$/.test(file) ? inJson(name).replace(/'/g, "\\'") : null, id = slug(name);
  return (as === null || name === 'Kestle' ? text : text.replace(/Kestle\.(Group|Open|Pane)/g, (_, p) => `${id}.${p}`).replace(/Kestle(?! is an invented)/g, () => as)).replace(/\{\{slug\}\}/g, id);
}

const SHARES = { 'teams-dialog': 'teams-side-panel', 'firefox-popup': 'chrome-popup' };
const TEAMS = ['<!-- Bundle @microsoft/teams-js and load it here, before host.js: it says when the theme changes. -->\n<script src="host.js"></script>', 'teams.js'];
const EXTRA = { 'office-task-pane': ['<script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script>\n<script src="host.js"></script>', 'office.js'], 'teams-side-panel': TEAMS, 'teams-dialog': TEAMS };
const NEXT = {
  'chrome-popup': ['Open chrome://extensions, turn on Developer mode, choose Load unpacked and this folder.'],
  'chrome-side-panel': ['Open chrome://extensions, turn on Developer mode, choose Load unpacked and this folder. Then click the toolbar button.'],
  'firefox-popup': ['Open about:debugging, This Firefox, Load Temporary Add-on, and choose manifest.json.'],
  'figma-plugin': ['In the Figma desktop app: Plugins, Development, Import plugin from manifest. Figma gives you the id.', 'ui.html is one file on purpose: Figma loads nothing beside it.'],
  'vscode-view': ['Open this folder in VS Code and press F5.', 'Put your own publisher in package.json before you package it.'],
  'adobe-uxp': ['Add this folder in the UXP Developer Tool and load it. Not yet tried inside an Adobe program: look at the drawing and the list first.'],
  'office-task-pane': ['Serve this folder over https, put that address and a new Id in manifest.xml, then sideload it.'],
  'google-sidebar': ['Paste the three files into Extensions, Apps Script, or push them with clasp. Reload the sheet and use the menu.'],
  'teams-side-panel': ['Put panel.html on your own https address, change example.org and the id in manifest.json, zip it with icons/ and upload it.'],
  'teams-dialog': ['Put panel.html on your own https address, change example.org and the id, and call open.js from your tab.'],
  'shopify-admin': ['Put your client id in shopify.app.toml and in panel.html, then run the Shopify command line tools here.', 'For anything beyond a first look use Shopify\'s own web components: reviewers expect them.'],
  'slack-modal': ['Create the app from manifest.json. Paste modal.json or message.json into Slack\'s Block Kit Builder to see it.'],
  window: ['npm install --save-dev electron, then npx electron . in this folder. main.cjs has not been run by the tests here.'],
};

export function shell(host, read, { name = 'Kestle' } = {}) {
  const files = {}, put = (file, text) => { files[file] = typeof text === 'string' ? named(file, text, name) : text; };
  if (host.template === 'blocks') { for (const f of ['manifest.json', 'modal.json', 'message.json']) put(f, read(`blocks/${f}`)); return { files, next: NEXT[host.id], open: 'modal.json' }; }
  if (host.template === 'window') {
    put('window.html', read('window/window.html').replace('maps/windows.css', 'host.css').replace(' windows, macos or gnome, in maps/.', '')); put('host.css', read(`window/maps/${host.id.split('-')[0]}.css`)); for (const f of ['window.css', 'window.js', 'main.cjs', 'package.json']) put(f, read(`window/${f}`));
    if (host.id === 'windows-window') put('icons/app.ico', ico([16, 24, 32, 48, 256].map((size) => ({ size, data: icon(size) })))); else if (host.id === 'macos-window') put('icons/app.icns', icns([16, 32, 128, 256, 512].map((size) => ({ size, data: icon(size, { kind: 'round' }) }))));
    else {
      put('icons/app.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-101 -101 1622 1622"><path fill="#b9e4d5" d="M0 0H1420V1420H0Z"/><path fill-rule="evenodd" fill="#082542" d="M0 0H1420V800H0Z${line([LARGE.k[0]])}"/><path fill-rule="evenodd" fill="#943320" d="M0 800H1420V1420H0Z${line([LARGE.k[1]])}"/></svg>\n`);
      put('icons/app-symbolic.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" color="#2e3436">${oneInk(SMALL)}</svg>\n`); put('icons/48.png', icon(48)); put('icons/128.png', icon(128, { clear: 8 }));
    }
    return { files, next: NEXT.window, open: 'window.html' };
  }
  const id = host.id, map = `panel/maps/${SHARES[id] || id}.css`, css = read('panel/panel.css'), vars = read(map), js = read('panel/panel.js');
  let page = read('panel/panel.html').replace('maps/chrome-side-panel.css', 'host.css').replace(' One file for each host, in maps/.', '');
  if (EXTRA[id]) { page = page.replace('<script src="panel.js">', `${EXTRA[id][0]}\n<script src="panel.js">`); put('host.js', read(`panel/bridge/${EXTRA[id][1]}`)); }
  if (id === 'shopify-admin') page = page.replace('<title>', '<meta name="shopify-api-key" content="your-client-id">\n<script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script>\n<title>');
  const whole = () => page.replace('<link rel="stylesheet" href="panel.css">\n<link rel="stylesheet" href="host.css">', () => `<style>\n${css}\n/* ── host.css ── */\n${vars}</style>`).replace('<script src="panel.js"></script>', () => `<script>\n${js.replace(/<\/script/gi, '<\\/script')}</script>`);
  const beside = (dir, file) => { put(`${dir}${file}`, page); put(`${dir}panel.css`, css); put(`${dir}host.css`, vars); put(`${dir}panel.js`, js); };
  const own = (...list) => { for (const f of list) put(f, read(`panel/shell/${id}/${f}`)); };
  let open = 'panel.html';
  if (/^(chrome|firefox)/.test(id)) { own('manifest.json', ...(id === 'chrome-side-panel' ? ['background.js'] : [])); beside('', 'panel.html'); for (const s of id === 'firefox-popup' ? [16, 32, 48, 96] : [16, 32, 48, 128]) put(`icons/${s}.png`, icon(s, { clear: s === 128 ? 16 : 0 })); }
  else if (id === 'figma-plugin') { own('manifest.json', 'code.js'); put(open = 'ui.html', whole()); }
  else if (id === 'google-sidebar') { own('appsscript.json', 'Code.gs'); put(open = 'Sidebar.html', whole()); }
  else if (id === 'vscode-view') { own('package.json', 'extension.js'); beside('media/', 'panel.html'); open = 'media/panel.html'; put('icon.png', icon(256)); put('media/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="-2 -2 20 20">${oneInk(SMALL)}</svg>\n`); }
  else if (id === 'adobe-uxp') { own('manifest.json'); beside('', open = 'index.html'); for (const [theme, ink] of [['light', [60, 60, 60]], ['dark', [225, 225, 225]]]) for (const k of [1, 2]) put(`icons/${theme}@${k}x.png`, icon(24 * k, { kind: 'line', ink, clear: 4 * k })); }
  else if (id === 'office-task-pane') { own('manifest.xml'); beside('', 'panel.html'); for (const s of [16, 32, 80]) put(`icons/${s}.png`, icon(s)); }
  else if (/^teams/.test(id)) { own('manifest.json', ...(id === 'teams-dialog' ? ['open.js'] : [])); beside('', 'panel.html'); put('icons/color.png', icon(192, { kind: 'wide' })); put('icons/outline.png', icon(32, { kind: 'line', ink: [255, 255, 255], clear: 4 })); }
  else if (id === 'shopify-admin') { own('shopify.app.toml'); beside('', 'panel.html'); }
  return { files, next: NEXT[id], open };
}
