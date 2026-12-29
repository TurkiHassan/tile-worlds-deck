// node build.mjs <folder or deck.json> [-o file.html] [--lite] [--no-stills] [--silent] [--force]
// One deck folder in, one HTML file out; nothing outside the file is needed to show it.
// node build.mjs --player          writes player.html again, after a change in engine/
import fs from 'node:fs';
import path from 'node:path';
import {readDeck, check, fonts, pictures, encode, icons, assemble, player, madeFor, kb, ROOT, Trouble} from './lib/pack.mjs';
import {findChrome, launch, launchDrawing, NO_CHROME} from './lib/chrome.mjs';

const argv = process.argv.slice(2), flag = n => argv.includes('--' + n), at = argv.findIndex(a => a === '-o' || a === '--out');
const where = argv.find((a, i) => !a.startsWith('-') && i !== at + 1 || a && i === 0 && !a.startsWith('-'));
const say = s => console.log(s), t0 = Date.now(), near = (p => { const r = path.relative(process.cwd(), p) || '.'; return r.startsWith('../..') ? p : r; });
async function main() {
  if (flag('player')) { const f = path.resolve(at >= 0 ? argv[at + 1] : path.join(ROOT, 'player.html')); fs.writeFileSync(f, player()); return say(`built  ${f}  ${kb(fs.statSync(f).size)}`); }
  const {deck, dir, file} = readDeck(where), out = path.resolve(at >= 0 ? argv[at + 1] : path.join(dir, path.basename(file) === 'deck.json' ? 'deck.html' : path.basename(file).replace(/\.json$/, '') + '.html'));
  const v = check(deck, dir); v.warnings.forEach(w => say('note   ' + w));
  if (v.errors.length) { v.errors.forEach(w => say('FIX    ' + w)); if (!flag('force')) { say(`\nNot built: ${v.errors.length} thing${v.errors.length > 1 ? 's' : ''} to fix in ${file}`); process.exit(1); } }
  const lite = flag('lite'), F = fonts(deck, dir); F.notes.forEach(n => say('note   ' + n));
  const names = pictures(deck); let pics = {}, stills = [], br = null; const has = findChrome();
  if (!has && names.length) throw new Trouble(NO_CHROME + '\n(It is needed to size the pictures and to photograph the slides.)');
  if (names.length) { br = await launch(); pics = await encode(br, dir, names, lite ? {max: 760, quality: .7} : {}); await br.stop(); }
  // sound: made by sound.mjs; the page plays without it too
  let sound = null; const S = path.join(dir, 'sound'), T = path.join(S, 'timeline.json');
  if (!lite && !flag('silent') && fs.existsSync(T)) { const f = n => ['mp3', 'm4a', 'ogg'].map(x => path.join(S, n + '.' + x)).find(p => fs.existsSync(p)), vo = f('page-voice'), mu = f('page-music'); if (vo) { sound = {voice: fs.readFileSync(vo).toString('base64')}; if (mu) sound.music = fs.readFileSync(mu).toString('base64'); const tl = JSON.parse(fs.readFileSync(T, 'utf8')); if (tl.shots.map(s => s.k).join() !== deck.slides.map(s => s.id).join()) throw new Trouble('The sound was made for other slides. Make it again: node sound.mjs ' + dir); const now = madeFor(deck), old = tl.for ?? {}, what = [old.say !== now.say && 'the words to be said', old.seen !== now.seen && 'what the slides show'].filter(Boolean); if (what.length) say(`note   ${what.join(' and ')} changed after the sound was made. Make it again: node ${near(path.join(path.dirname(process.argv[1]), 'sound.mjs'))} ${where ?? '.'}`); deck.timeline = {shots: tl.shots.map(({k, s, v, e, c}) => ({k, s, v, e, c})), end: tl.end}; } }
  const parts = {deck, css: F.css, pics, ico: icons(deck), sound};
  fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, assemble(parts));
  // photographs of the settled slides, for browsers without WebGL2
  if (!lite && !flag('no-stills')) { if (!has) say('note   no browser here, so the file has no photographs for devices without WebGL2'); else { const b = await launchDrawing(), p = await b.page({w: 1280, h: 800, calm: true}); try { await p.goto(out); await p.until('window.ready||window.pageError', 60000); const bad = await p.run('window.pageError||""'); if (bad) throw new Trouble('The page does not start: ' + bad); await p.run(() => { const s = document.createElement('style'); s.textContent = 'section,nav{opacity:0!important}'; document.head.append(s); });
    for (let i = 0; i < deck.slides.length; i++) { await p.run(i => new Promise(r => { DECKPAGE.go(i); let n = 0; const f = () => ++n > 24 ? r() : requestAnimationFrame(f); f(); }), i); stills.push('data:image/webp;base64,' + (await p.shot(null, {type: 'webp', quality: 62})).toString('base64')); } } finally { await b.stop(); }
    fs.writeFileSync(out, assemble({...parts, stills})); } }
  const sz = o => kb(Object.values(o ?? {}).reduce((s, x) => s + x.length * .75, 0));
  say(`built  ${out}\n       ${deck.slides.length} slides, ${kb(fs.statSync(out).size)}: fonts ${kb(F.css.length * .75)}, pictures ${sz(pics)}, photographs ${sz(stills)}, sound ${sound ? sz(sound) : 'none'}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
main().catch(e => { console.error(e instanceof Trouble ? 'STOP   ' + e.message : e); process.exit(1); });
