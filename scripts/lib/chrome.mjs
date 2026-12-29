// Drives any Chrome-family browser over its debugging pipe. No npm packages.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HOME = os.homedir(), MAC = process.platform === 'darwin', WIN = process.platform === 'win32';
const ls = d => { try { return fs.readdirSync(d); } catch { return []; } };
const newest = a => a.sort((x, y) => x.localeCompare(y, 'en', {numeric: true})).pop();

// every place a usable browser is commonly found, best first
export function findChrome() {
  if (process.env.CHROME) return fs.existsSync(process.env.CHROME) ? process.env.CHROME : null;
  const found = [];
  const bin = n => WIN ? n + '.exe' : n;
  const pw = process.env.PLAYWRIGHT_BROWSERS_PATH || (MAC ? `${HOME}/Library/Caches/ms-playwright` : WIN ? `${process.env.LOCALAPPDATA}\\ms-playwright` : `${HOME}/.cache/ms-playwright`);
  const shells = [];
  for (const d of ls(pw).filter(d => d.startsWith('chromium_headless_shell')))
    for (const s of ls(path.join(pw, d))) shells.push(path.join(pw, d, s, bin('chrome-headless-shell')), path.join(pw, d, s, bin('headless_shell')));
  for (const root of [`${HOME}/.t3/tools/chrome-headless-shell`, `${HOME}/.cache/puppeteer/chrome-headless-shell`])
    for (const a of ls(root)) for (const b of ['', ...ls(path.join(root, a))]) shells.push(path.join(root, a, b, bin('chrome-headless-shell')));
  const s = newest(shells.filter(f => fs.existsSync(f) && fs.statSync(f).isFile()));
  if (s) found.push(s);
  for (const d of ls(pw).filter(d => /^chromium-\d/.test(d)))
    found.push(path.join(pw, d, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'), path.join(pw, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'), path.join(pw, d, 'chrome-linux/chrome'), path.join(pw, d, 'chrome-linux64/chrome'), path.join(pw, d, 'chrome-win/chrome.exe'));
  if (MAC) for (const a of ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser', 'Google Chrome Canary'])
    found.push(`/Applications/${a}.app/Contents/MacOS/${a}`, `${HOME}/Applications/${a}.app/Contents/MacOS/${a}`);
  else if (WIN) for (const r of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA])
    found.push(`${r}\\Google\\Chrome\\Application\\chrome.exe`, `${r}\\Microsoft\\Edge\\Application\\msedge.exe`);
  else for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    const r = spawnSync('which', [n], {encoding: 'utf8'}); if (r.status === 0) found.push(r.stdout.trim());
  }
  return found.find(f => f && fs.existsSync(f)) ?? null;
}

export const NO_CHROME = `No Chrome-family browser found. Install one, for example:
  npx --yes playwright install --only-shell chromium
or set CHROME=/path/to/chrome and run the command again.`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({software = false} = {}) {
  const exe = findChrome(); if (!exe) throw new Error(NO_CHROME);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tile-deck-'));
  const gpu = software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : MAC ? ['--use-angle=metal', '--enable-gpu'] : ['--enable-gpu'];
  const args = [...(/headless.shell/.test(exe) ? [] : ['--headless=new']), '--remote-debugging-pipe', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--force-color-profile=srgb', ...gpu, ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), 'about:blank'];
  const p = spawn(exe, args, {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});
  let id = 0, buf = Buffer.alloc(0), dead = null; const wait = new Map(), on = new Set();
  const fail = e => { dead = e; for (const {bad} of wait.values()) bad(e); wait.clear(); };
  p.on('exit', c => fail(new Error('the browser closed (code ' + c + ')'))); p.on('error', fail);
  p.stdio[3].on('error', () => {});
  p.stdio[4].on('data', d => {
    buf = Buffer.concat([buf, d]);
    for (let i; (i = buf.indexOf(0)) >= 0;) {
      const m = JSON.parse(buf.subarray(0, i).toString()); buf = buf.subarray(i + 1);
      if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w?.bad(new Error(w.method + ': ' + m.error.message)) : w?.ok(m.result); }
      else for (const f of on) f(m);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { if (dead) return bad(dead); wait.set(++id, {ok, bad, method}); p.stdio[3].write(JSON.stringify({id, method, params, ...(sessionId ? {sessionId} : {})}) + '\0'); });
  const stop = async () => { try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch {} p.kill('SIGKILL'); for (let i = 0; i < 5; i++) { try { fs.rmSync(dir, {recursive: true, force: true}); break; } catch { await sleep(200); } } };

  async function page({w = 1280, h = 720, dpr = 1, touch = false, calm = false, noWebGL = false} = {}) {
    const {targetId} = await send('Target.createTarget', {url: 'about:blank'}), {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
    const s = (m, a) => send(m, a, sessionId), errors = [];
    const listen = m => { if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n').slice(0, 3).join(' ') ?? m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(m.params.type)) errors.push(m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text.slice(0, 300) + ' ' + (m.params.entry.url ?? '').slice(0, 120)); };
    on.add(listen); await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable'].map(m => s(m)));
    const size = (W, H, D = dpr) => s('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: D, mobile: touch});
    await size(w, h); if (touch) await s('Emulation.setTouchEmulationEnabled', {enabled: true});
    if (calm) await s('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
    if (noWebGL) await s('Page.addScriptToEvaluateOnNewDocument', {source: 'const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return String(k).startsWith("webgl")?null:g.call(this,k,...a)}'});
    const run = async (f, ...a) => { const expression = typeof f === 'function' ? `(${f})(...${JSON.stringify(a)})` : f, r = await s('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true, userGesture: true}); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    const until = async (e, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(60)) { try { const v = await run(e); if (v) return v; } catch (x) { if (dead) throw x; } } throw new Error('waited ' + ms / 1000 + ' s for: ' + String(e).slice(0, 140)); };
    const mouse = (type, x, y, o = {}) => s('Input.dispatchMouseEvent', {type, x, y, button: 'none', ...o});
    const KEY = {ArrowLeft: 37, ArrowRight: 39, ArrowUp: 38, ArrowDown: 40, Home: 36, End: 35, PageUp: 33, PageDown: 34, ' ': 32, Escape: 27, Enter: 13, Tab: 9};
    const P = {
      s, run, until, errors, size, sleep,
      goto: async u => { const done = new Promise(r => { const f = m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { on.delete(f); r(); } }; on.add(f); }); const r = await s('Page.navigate', {url: /^[a-z]+:/i.test(u) && !/^[a-z]:\\/i.test(u) ? u : 'file://' + encodeURI(path.resolve(u)).replace(/#/g, '%23')}); if (r.errorText) throw new Error(r.errorText); await done; },
      shot: async (file, {type = 'jpeg', quality = 86, clip} = {}) => { const {data} = await s('Page.captureScreenshot', {format: type, ...(type === 'png' ? {} : {quality}), ...(clip ? {clip: {scale: 1, ...clip}} : {})}), b = Buffer.from(data, 'base64'); if (file) { fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, b); } return b; },
      click: async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, {button: 'left', buttons: 1, clickCount: 1}); await mouse('mouseReleased', x, y, {button: 'left', clickCount: 1}); },
      press: async sel => { const r = await run(q => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width]; }, sel); if (!r || !r[2]) throw new Error('nothing to press at ' + sel); await P.click(r[0], r[1]); },
      key: async k => { const o = {key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: KEY[k] ?? k.toUpperCase().charCodeAt(0)}; await s('Input.dispatchKeyEvent', {type: k.length === 1 ? 'keyDown' : 'rawKeyDown', ...o, ...(k.length === 1 ? {text: k} : {})}); await s('Input.dispatchKeyEvent', {type: 'keyUp', ...o}); },
      wheel: (x, y, dy, dx = 0) => mouse('mouseWheel', x, y, {deltaX: dx, deltaY: dy}),
      drag: async (x0, y0, x1, y1, n = 6) => { await mouse('mouseMoved', x0, y0); await mouse('mousePressed', x0, y0, {button: 'left', buttons: 1, clickCount: 1}); for (let i = 1; i <= n; i++) { await mouse('mouseMoved', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, {button: 'left', buttons: 1}); await sleep(12); } await mouse('mouseReleased', x1, y1, {button: 'left', clickCount: 1}); },
      close: async () => { on.delete(listen); await send('Target.closeTarget', {targetId}).catch(() => {}); }
    };
    return P;
  }
  return {exe, page, stop, send, software};
}

// a browser that can really draw WebGL2: the graphics card first, software drawing second
export async function launchDrawing() {
  for (const software of [false, true]) {
    const b = await launch({software}); const p = await b.page({w: 200, h: 100});
    const ok = await p.run(() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return ''; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl2'; }).catch(() => '');
    await p.close(); if (ok) { b.renderer = ok; b.slow = /swiftshader|llvmpipe|software/i.test(ok); return b; }
    await b.stop();
  }
  throw new Error('This browser cannot draw WebGL2, neither on the graphics card nor in software. Try another browser with CHROME=/path/to/chrome.');
}
// many photographs on one sheet, each with its name; runs inside a page
export const sheet = async (pics, cols, W, gap = 8, bar = 26, font = 15, quality = .86) => { const I = await Promise.all(pics.map(async p => { const i = new Image; i.src = 'data:image/jpeg;base64,' + p.src; await i.decode(); return i; })), h = Math.round(W * I[0].naturalHeight / I[0].naturalWidth), c = document.createElement('canvas'); cols = Math.min(cols, I.length); c.width = cols * (W + gap) + gap; c.height = Math.ceil(I.length / cols) * (h + bar + gap) + gap; const x = c.getContext('2d'); x.fillStyle = '#6b7280'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; I.forEach((i, k) => { const X = gap + k % cols * (W + gap), Y = gap + (k / cols | 0) * (h + bar + gap); x.fillStyle = '#fff'; x.font = `600 ${font}px system-ui`; x.textAlign = 'left'; x.direction = 'ltr'; x.fillText(pics[k].name, X + 2, Y + bar * .7, W - 4); x.drawImage(i, X, Y + bar, W, h); }); return c.toDataURL('image/jpeg', quality).split(',')[1]; };
export {sleep};
