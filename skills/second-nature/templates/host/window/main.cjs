// Opens window.html with Electron: npm install --save-dev electron, then npx electron .
// The window buttons stay the system's. Not run by the tests here: try it on each system you ship to.
const { app, BrowserWindow, nativeTheme, screen, shell, systemPreferences } = require('electron');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const mac = process.platform === 'darwin', kept = () => join(app.getPath('userData'), 'window.json');
const BAR = process.platform === 'win32' ? 48 : 46;
const ground = () => (nativeTheme.shouldUseDarkColors ? '#202020' : '#f3f3f3');
const overlay = () => ({ color: '#00000000', symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#1b1b1b', height: BAR });

/** Where the window was, but only if that screen is still there. */
function lastPlace() {
  try {
    const b = JSON.parse(readFileSync(kept(), 'utf8')), on = screen.getDisplayMatching(b).workArea;
    if (b.x < on.x + on.width - 80 && b.x + b.width > on.x + 80 && b.y >= on.y - 8 && b.y < on.y + on.height - 80) return b;
  } catch { /* the first time */ }
  return { width: 1080, height: 720 };
}

/** The person's accent colour, with black or white on it, whichever reads better. */
function accent() {
  const hex = systemPreferences.getAccentColor?.().slice(0, 6); if (!/^[0-9a-f]{6}$/i.test(hex || '')) return '';
  const [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return `:root{--os-accent:#${hex};--os-on-accent:${0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff'}}`;
}

function open() {
  const win = new BrowserWindow({
    ...lastPlace(), minWidth: 360, minHeight: 294, show: false, backgroundColor: ground(), title: 'Kestle', icon: mac ? undefined : join(__dirname, 'icons', process.platform === 'win32' ? 'app.ico' : '128.png'),
    titleBarStyle: 'hidden', ...(mac ? { trafficLightPosition: { x: 19, y: 19 } } : { titleBarOverlay: overlay() }),
  });
  win.once('ready-to-show', () => win.show()); // no white flash: it appears when it has something to show
  win.webContents.on('did-finish-load', () => { const css = accent(); if (css) win.webContents.insertCSS(css); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; }); // links open in the browser
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', () => { try { writeFileSync(kept(), JSON.stringify(win.getNormalBounds())); } catch { /* not worth stopping for */ } });
  const repaint = () => { if (!mac) win.setTitleBarOverlay(overlay()); win.setBackgroundColor(ground()); };
  nativeTheme.on('updated', repaint); win.on('closed', () => nativeTheme.off('updated', repaint));
  win.loadFile(join(__dirname, 'window.html'));
}

app.whenReady().then(() => { open(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open(); }); });
app.on('window-all-closed', () => { if (!mac) app.quit(); });
