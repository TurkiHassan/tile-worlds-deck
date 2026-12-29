// node catalogue.mjs [--pictures]     writes references/worlds.md again from engine/rules.js and the two sample decks; with --pictures also worlds.jpg, things.jpg and places.jpg.
// Run it after adding or changing a world, a ready thing or a place.
import fs from 'node:fs';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {ROOT, rules, pretty} from './lib/pack.mjs';
import {launchDrawing, sheet} from './lib/chrome.mjs';

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), SRC = ['engine/rules.js', 'examples/worlds-ar/deck.json', 'examples/worlds-en/deck.json', 'scripts/catalogue.mjs'];
export const mark = () => createHash('sha1').update(SRC.map(read).join('')).digest('hex').slice(0, 12);

function book() {
  const R = rules(), W = R.WORLDS_SPEC, AR = JSON.parse(read(SRC[1])).slides, EN = JSON.parse(read(SRC[2])).slides, out = [];
  const names = new Map([[R.THING_NAMES.join(','), 'the name of a ready thing, listed below'], [R.PLACE_KINDS.join(','), 'the kind of place, listed below']]);
  const type = (t, inner) => t.replace('!', '').trim().split(' / ').map(x => { const [k, ...a] = x.trim().split(/ +/), r = a.join(' '); switch (k) {
    case 'text': return r ? `text up to ${r} letters` : 'text'; case 'num': return +a[1] > 1e8 ? 'number' : `number ${a[0]} to ${a[1]}`; case 'int': return `whole number ${a[0]} to ${a[1]}`; case 'bool': return 'true or false';
    case 'one': return names.get(r) ?? 'one of ' + r.split(',').map(v => '`' + v + '`').join(' '); case 'list': { const n = a[0] === a[1] ? a[0] : `${a[0]} to ${a[1]}`, str = inner.find(x => typeof x === 'string'), obj = inner.some(x => x && typeof x === 'object'); return `list of ${n}${str && obj ? ` (${type(str, [])}, or objects)` : obj ? ' objects' : str ? ` (${type(str, [])})` : ''}`; } case 'obj': return 'object'; case 'icon': return 'icon'; case 'image': return 'picture'; case 'tone': return 'tone'; case 'link': return 'address'; default: return ''; } }).filter(Boolean).join(', or ');
  // what is said once for all the worlds is not said again in each of them
  const COMMON = {tone: 'its colour', pick: 'the name of the choice, for screen readers', again: 'words of the replay button', note: 'what is said under the buttons when it is chosen; **bold** for the main words', button: 'shorter words for its button'};
  const seen = new Map(), fields = (spec, pad) => { for (const [k, f] of Object.entries(spec)) { const obj = f.slice(2).find(x => x && typeof x === 'object'), why = COMMON[k] === f[1] || ['a ready thing', 'which place'].includes(f[1]) ? '' : f[1], old = obj && seen.get(obj), ty = type(f[0], f.slice(2));
    out.push(`${pad}- \`${k}\`${/!/.test(f[0]) ? ' **needed**' : ''}${ty ? ', ' + ty : ''}${why ? (/^[a-z ]+:/.test(why) ? '; ' : ': ') + why : ''}${old ? `${why ? '.' : ':'} Fields as in \`${old}\` above` : ''}`); if (obj && !old) { seen.set(obj, k); fields(obj, pad + '  '); } } };
  const tidy = s => { const {controls, enter, ...x} = s; return pretty(x); };
  out.push('# The worlds', '', `<!-- ${mark()} made by scripts/catalogue.mjs from engine/rules.js and examples/worlds-*; change those, not this file -->`, '', 'Read one world at a time: `node scripts/find.mjs --world bars`. `worlds.jpg` beside this file shows all of them.', '', '| World | What it says | What a viewer can press |', '|---|---|---|');
  for (const [k, w] of Object.entries(W)) out.push(`| [${k}](#${k}) | ${w.use} | ${w.touch} |`);
  out.push('', '**In every world:** `tone` is a colour by meaning, one of ' + R.TONES.map(t => '`' + t + '`').join(' ') + ', or #hex. `icon` is a name that `node scripts/find.mjs <word>` gives. A picture is a path from the folder of deck.json. `note` is one line said under the buttons when that thing is chosen, with \\*\\*bold\\*\\* for its main words. `button` is a shorter word for its button. `pick` is the name of the choice and `again` the words of the replay button; both have good defaults.', '');
  for (const [k, w] of Object.entries(W)) {
    const lists = {model: ['', '**Ready things:** ' + R.THING_NAMES.join(', ') + '. `references/things.jpg` shows them.', '', '**Colours by name:** ' + R.PAINTS.join(', ') + '.'], rooms: ['', '**Kinds of place:** ' + R.PLACE_KINDS.join(', ') + '. `references/places.jpg` shows them.']}[k] ?? [];
    seen.clear(); out.push(`## ${k}`, '', `**Says:** ${w.use}.`, `**Press:** ${w.touch}.`, `**Moments in \`say\` (each \`|\`):** ${w.marks}.`, `**Good to know:** ${w.tip}`, '', 'Fields of `data`:', '');
    fields(w.data, ''); out.push(...lists); const a = AR.find(s => s.world === k), e = EN.find(s => s.world === k); out.push('', 'Example:', '', '```json', tidy(a), '```', '', 'Another:', '', '```json', tidy(e), '```', '');
  }
  return out.join('\n') + '\n';
}

async function pictures() {
  const R = rules(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'deck-catalogue-')), REF = path.join(ROOT, 'references'), few = (a, n) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => a.slice(i * n, i * n + n)), look = {lang: 'en', theme: {brand: '#0B6B53', accent: '#D9A441'}, fonts: 'messiri'};
  const decks = {
    worlds: {file: path.join(ROOT, 'examples/worlds-ar/deck.json'), names: Object.keys(R.WORLDS_SPEC), size: {w: 1200, h: 750}, cols: 4, wide: 480},
    things: {deck: {title: 'things', ...look, slides: few(R.THING_NAMES, 6).map((L, i) => ({id: 's' + i, world: 'model', title: ' ', floor: 'white', data: {arrange: 'row', view: 'corner', parts: L.map(t => ({name: t, thing: t, tone: 'brand'}))}}))}, names: few(R.THING_NAMES, 6).map(L => L.join('   ')), size: {w: 1300, h: 760}, clip: {x: 430, y: 60, width: 870, height: 600}, cols: 3, wide: 560},
    places: {deck: {title: 'places', ...look, slides: R.PLACE_KINDS.map(k => ({id: k, world: 'rooms', title: ' ', data: {places: [{kind: k, name: k}]}}))}, names: R.PLACE_KINDS, size: {w: 760, h: 900}, clip: {x: 0, y: 20, width: 760, height: 500}, cols: 4, wide: 400}
  };
  const b = await launchDrawing(), bench = await b.page({w: 300, h: 200});
  try { await Promise.all(Object.entries(decks).map(async ([k, d]) => { let f = d.file; if (d.deck) { f = path.join(tmp, k + '.json'); fs.writeFileSync(f, JSON.stringify(d.deck)); } const html = path.join(tmp, k + '.html'), r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs'), f, '-o', html, '--no-stills', '--silent'], {encoding: 'utf8'}); if (r.status) throw Error(r.stdout + r.stderr);
    const p = await b.page({...d.size, calm: true}); await p.goto(html); await p.until('window.ready||window.pageError', 60000); const bad = await p.run('window.pageError||""'); if (bad) throw Error(bad); await p.run(own => { const s = document.createElement('style'); s.textContent = 'nav{visibility:hidden}#deck,section,section *{transition:none!important}canvas{transition:none!important;opacity:1!important}' + (own ? '' : 'section{visibility:hidden!important}'); document.head.append(s); }, k === 'worlds');
    const pics = []; for (const [i, name] of d.names.entries()) { await p.run(i => new Promise(r => { DECKPAGE.go(i); let n = 0; const f = () => ++n > 10 ? r() : requestAnimationFrame(f); f(); }), i); pics.push({name, src: (await p.shot(null, {quality: 92, clip: d.clip})).toString('base64')}); }
    const o = path.join(REF, k + '.jpg'); fs.writeFileSync(o, Buffer.from(await bench.run(sheet, pics, d.cols, d.wide, 8, 34, 22, .8), 'base64')); console.log(`written ${o}  ${Math.round(fs.statSync(o).size / 1024)} KB`); await p.close(); })); }
  finally { await b.stop(); fs.rmSync(tmp, {recursive: true, force: true}); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const f = path.join(ROOT, 'references/worlds.md'); fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, book()); console.log('written ' + f + '  ' + fs.readFileSync(f, 'utf8').split('\n').length + ' lines'); if (process.argv.includes('--pictures')) await pictures(); }
