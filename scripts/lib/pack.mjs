// Turns a deck folder into one HTML file: reads deck.json, embeds fonts, pictures, icons, stills and sound.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const E = f => path.join(ROOT, 'engine', f), read = f => fs.readFileSync(f, 'utf8');
const b64 = f => fs.readFileSync(f).toString('base64');
export const WORLDS = fs.readdirSync(E('worlds')).filter(f => f.endsWith('.js')).sort();
export const engineCode = () => ['core.js', 'engine.js', 'kit.js', 'art.js', 'story.js', 'rules.js'].map(f => read(E(f))).concat(WORLDS.map(f => read(E('worlds/' + f)))).join('\n');
export class Trouble extends Error {}

// ---- the deck file ----
export function readDeck(where) {
  let file = path.resolve(where ?? '.');
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'deck.json');
  if (!fs.existsSync(file)) throw new Trouble(`No deck file at ${file}\nStart one with: node ${path.join(ROOT, 'scripts/new.mjs')} <folder>`);
  const text = read(file); let deck;
  try { deck = JSON.parse(text); } catch (e) {
    const at = +(/position (\d+)/.exec(e.message)?.[1] ?? NaN), upto = Number.isNaN(at) ? '' : text.slice(0, at), line = upto.split('\n').length;
    throw new Trouble(`${file} is not valid JSON${Number.isNaN(at) ? '' : ` near line ${line}`}: ${e.message}${Number.isNaN(at) ? '' : `\n  ${line}: ${text.split('\n')[line - 1].trim().slice(0, 160)}`}\nCommon causes: a trailing comma, a missing comma, or " inside a text (write \\" or use « »).`);
  }
  return {deck, file, dir: path.dirname(file)};
}
// every object in the deck, with the path that leads to it
export function* walk(o, at = '') { if (o && typeof o === 'object') { yield [o, at]; for (const [k, v] of Object.entries(o)) yield* walk(v, Array.isArray(o) ? `${at}[${k}]` : at ? `${at}.${k}` : k); } }

// ---- the rules live in the engine, so the page and these scripts judge a deck the same way ----
export function rules() { const c = vm.createContext({console, TextEncoder, icons: JSON.parse(read(E('icons.json')))}); vm.runInContext(read(E('rules.js')) + '\n;globalThis.RULES={checkDeck,tidy,near,amount,WORLDS_SPEC,DECK_SPEC,LIMITS,TONES,FLOORS,PAINTS,THING_NAMES,PLACE_KINDS};', c); return {...c.RULES, icons: Object.keys(c.icons)}; }
export function check(deck, dir) {
  const R = rules(); R.tidy(deck); const out = R.checkDeck(deck, {icons: new Set(R.icons), file: f => /^data:/.test(f) || fs.existsSync(path.resolve(dir, f))});
  return {errors: [...out.errors], warnings: [...out.warnings]};
}

// ---- fonts ----
const HOME = os.homedir(), OWN = path.join(ROOT, 'fonts');
const DIRS = () => [process.env.DECK_FONTS, path.join(HOME, 'Library/Fonts'), '/Library/Fonts', path.join(HOME, '.fonts'), path.join(HOME, '.local/share/fonts'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft/Windows/Fonts')].filter(Boolean);
const thmanyah = w => DIRS().map(d => path.join(d, `thmanyahserifdisplay-${w}.otf`)).find(f => fs.existsSync(f));
const own = (n, w) => path.join(OWN, `${n}-${w}.woff2`);
const TEXT = {messiri: 'ElMessiri', readex: 'ReadexPro'};
export function fonts(deck, dir) {
  const f = deck.fonts ?? 'auto', notes = [], faces = [];
  const add = (fam, w, file) => { const t = {'.woff2': 'woff2', '.woff': 'woff', '.otf': 'opentype', '.ttf': 'truetype'}[path.extname(file).toLowerCase()], m = {woff2: 'font/woff2', woff: 'font/woff', opentype: 'font/otf', truetype: 'font/ttf'}[t]; if (!t) throw new Trouble(`fonts: ${file} is not a woff2, woff, otf or ttf file`); faces.push(`@font-face{font-family:${fam};font-weight:${w};font-display:block;src:url(data:${m};base64,${b64(file)}) format('${t}')}`); };
  if (typeof f === 'object') { // {title:{700:file,900:file}|file, text:{400:file,600:file,700:file}|file}
    for (const [fam, k, all] of [['DeckTitle', 'title', '400 900'], ['DeckText', 'text', '400 700']]) { const v = f[k]; if (!v) continue; const one = p => { const q = path.resolve(dir, p); if (!fs.existsSync(q)) throw new Trouble(`fonts.${k}: no file at ${q}`); return q; }; if (typeof v === 'string') add(fam, all, one(v)); else for (const [w, p] of Object.entries(v)) add(fam, w, one(p)); }
  }
  const has = fam => faces.some(x => x.includes(`family:${fam};`)), title = f === 'messiri' || f === 'readex' ? f : 'thmanyah', body = f === 'awan' || f === 'readex' ? 'readex' : 'messiri';
  if (!has('DeckTitle')) { const b = thmanyah('Bold'), k = thmanyah('Black');
    if (title === 'thmanyah' && b && k) { add('DeckTitle', 700, b); add('DeckTitle', 900, k); }
    else { if (title === 'thmanyah') notes.push('Thmanyah Serif Display is not installed on this machine, so headings use El Messiri. Free download: font.thmanyah.com'); const n = TEXT[title] ?? 'ElMessiri'; add('DeckTitle', 700, own(n, 'Bold')); add('DeckTitle', 900, own(n, 'Bold')); } }
  if (!has('DeckText')) for (const [w, n] of [[400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold']]) add('DeckText', w, own(TEXT[body], n));
  return {css: faces.join('\n'), notes};
}

// ---- pictures: sized and re-encoded by the browser, so no image library is needed ----
const PIC = /\.(png|jpe?g|webp|avif|gif|svg)$/i;
export function pictures(deck) { const S = new Map(); for (const [o] of walk(deck)) for (const k of ['image', 'map']) if (typeof o[k] === 'string' && o[k]) S.set(o[k], 1); return [...S.keys()]; }
const mime = f => ({'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml'})[path.extname(f).toLowerCase()];
export async function encode(browser, dir, names, {max = 1200, quality = .82} = {}) {
  const out = {}; if (!names.length) return out; const p = await browser.page({w: 400, h: 300});
  for (const n of names) {
    if (/^data:/.test(n)) { out[n] = n; continue; } const f = path.resolve(dir, n); if (!PIC.test(n)) throw new Trouble(`${n}: use a png, jpg, webp, avif, gif or svg picture`);
    const r = await p.run(async (src, max, q) => { const i = new Image; i.src = src; try { await i.decode(); } catch { return null; } const w0 = i.naturalWidth || 1200, h0 = i.naturalHeight || 900, k = Math.min(1, max / w0, 1.8 * max / h0), c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; let s = i; for (let w = w0, h = h0; w > c.width * 2;) { const d = document.createElement('canvas'); w = Math.round(w / 2); h = Math.round(h / 2); d.width = w; d.height = h; const y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(s, 0, 0, w, h); s = d; } x.drawImage(s, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q); }, `data:${mime(n)};base64,${b64(f)}`, max, quality);
    if (!r) throw new Trouble(`${f} could not be opened as a picture`); out[n] = r;
  }
  await p.close(); return out;
}

// ---- icons used by the deck, and those the engine draws by itself ----
export const allIcons = () => { const I = JSON.parse(read(E('icons.json'))); for (const k in I) if (I[k][0] === '@') I[k] = I[I[k].slice(1)]; return I; }; // @name: an older name of the same icon
export function icons(deck) { const I = allIcons(), used = new Set(); for (const [o] of walk(deck)) for (const v of Object.values(o)) if (typeof v === 'string' && I[v]) used.add(v); return Object.fromEntries([...used].sort().map(k => [k, I[k]])); }

// ---- what a sound was made for: the words said, and what is seen while they are said ----
const mark = x => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);
export const madeFor = deck => ({say: mark(deck.slides.map(s => s.say ?? '')), seen: mark(deck.slides.map(s => [s.id, s.world, s.enter ?? '', s.data ?? {}]))});

// ---- one file ----
const safe = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
export const specJSON = deck => JSON.stringify(deck, null, 1).replace(/</g, '\\u003c');
export function assemble({deck, css, pics = {}, ico = {}, stills = [], sound = null}) {
  const js = `${sound ? 'window.SOUND=' + JSON.stringify(sound) + ';\n' : ''}const ART_FILES=${JSON.stringify(pics)},STILLS=${JSON.stringify(stills)};\n${engineCode()}\nICONS=${JSON.stringify(ico)};\n${read(E('page.js'))}`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[m]), put = (h, k, v) => { const i = h.indexOf(k); if (i < 0) throw Error('the template lost ' + k); return h.slice(0, i) + v + h.slice(i + k.length); };
  let h = read(E('page.html')); h = h.replace('<title>Deck</title>', () => `<title>${esc(deck.title)}</title>`).replace('name="description" content=""', () => `name="description" content="${esc(deck.description)}"`);
  const rtl = (deck.dir ?? (/^(ar|fa|ur|he)/.test(deck.lang ?? 'ar') ? 'rtl' : 'ltr')) === 'rtl'; h = h.replace('<html lang="ar" dir="rtl">', `<html lang="${esc(deck.lang ?? 'ar')}" dir="${rtl ? 'rtl' : 'ltr'}">`);
  h = put(h, '/*FONTS*/', css); h = put(h, '/*DECK*/', specJSON(deck)); return put(h, '/*SCRIPT*/', safe(js));
}
// ---- player.html: the same page with every icon and no deck, for those who cannot run these scripts ----
export const engineMark = () => createHash('sha1').update(engineCode() + ['page.js', 'page.html', 'player.js', 'icons.json'].map(f => read(E(f))).join('')).digest('hex').slice(0, 12);
export function player() {
  const F = w => `url(data:font/woff2;base64,${b64(own('ElMessiri', w))}) format('woff2')`, face = (fam, w, src) => `@font-face{font-family:${fam};font-weight:${w};font-display:block;src:${src}}`;
  const css = [[700, 'Bold'], [900, 'Black']].map(([w, n]) => face('DeckTitle', w, `local("thmanyah serif display ${n}"),local("thmanyahserifdisplay-${n}"),${F('Bold')}`)).concat([[400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold']].map(([w, n]) => face('DeckText', w, F(n)))).join('\n');
  const js = `const ART_FILES=JSON.parse(document.getElementById('pics').textContent),STILLS=[];\n${engineCode()}\nICONS=JSON.parse(document.getElementById('icons').textContent);\nconst PAGE=()=>{\n${read(E('page.js'))}\n};\n${read(E('player.js'))}`;
  const put = (h, k, v) => { const i = h.indexOf(k); if (i < 0) throw Error('the template lost ' + k); return h.slice(0, i) + v + h.slice(i + k.length); }, data = (id, v) => `<script type="application/json" id="${id}">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>\n`;
  let h = put(read(E('page.html')), '/*FONTS*/', css); h = put(h, '<head>\n', `<head>\n<meta name="engine" content="${engineMark()}">\n`); h = put(h, '<script>\n/*SCRIPT*/', data('pics', {}) + data('icons', allIcons()) + '<script>\n/*SCRIPT*/'); return put(h, '/*SCRIPT*/', safe(js));
}
// a deck written so that people can read and change it: what is short stays on one line
export const pretty = (v, pad = '') => { const one = x => Array.isArray(x) ? '[' + x.map(one).join(', ') + ']' : x && typeof x === 'object' ? '{' + Object.entries(x).map(([k, y]) => JSON.stringify(k) + ': ' + one(y)).join(', ') + '}' : JSON.stringify(x), s = one(v); if (!v || typeof v !== 'object' || s.length + pad.length < 132) return s; const q = pad + '  ', L = Array.isArray(v) ? v.map(x => q + pretty(x, q)) : Object.entries(v).map(([k, x]) => q + JSON.stringify(k) + ': ' + pretty(x, q)); return (Array.isArray(v) ? '[' : '{') + '\n' + L.join(',\n') + '\n' + pad + (Array.isArray(v) ? ']' : '}'); };
export const kb = n => n > 1e6 ? (n / 1048576).toFixed(2) + ' MB' : Math.round(n / 1024) + ' KB';
