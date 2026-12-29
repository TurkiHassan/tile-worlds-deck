// node find.mjs <words…>          what the library has for an idea, in Arabic or English: icons, ready things, places, and the world that says it
// node find.mjs --icons <part>    every icon whose name holds this part
// node find.mjs --world <name>    everything about one world: when to use it, its fields, an example
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, rules} from './lib/pack.mjs';

const R = rules(), ICONS = new Set(R.icons), argv = process.argv.slice(2), say = s => console.log(s);

// one spelling for the many ways a word is written
const plain = w => w.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, '');
const ends = /^[a-z]/i, forms = w0 => { const w = plain(w0), S = new Set([w]); if (ends.test(w)) { for (const e of ['ies', 'es', 's', 'ing', 'ed', 'ly']) if (w.endsWith(e) && w.length - e.length > 2) S.add(w.slice(0, -e.length) + (e === 'ies' ? 'y' : '')); }
  else { for (const p of ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ب', 'ل']) if (w.startsWith(p) && w.length - p.length > 2) S.add(w.slice(p.length)); for (const x of [...S]) for (const e of ['يات', 'ات', 'ين', 'ون', 'ان', 'تها', 'تنا', 'تكم', 'تهم', 'تك', 'ته', 'ها', 'نا', 'كم', 'هم', 'ك', 'ه', 'ة', 'ي', 'ا']) if (x.endsWith(e) && x.length - e.length > 2) S.add(x.slice(0, -e.length)); }
  return S; };
const score = (q, k) => { const a = forms(q), b = forms(k); if (plain(q) === plain(k)) return 4; for (const x of a) if (b.has(x)) return 3; const x = [...a].sort((m, n) => m.length - n.length)[0], y = plain(k); return x.length > 3 && y.startsWith(x) || y.length > 3 && plain(q).startsWith(y) ? 1 : 0; };

const LINES = fs.readFileSync(path.join(ROOT, 'scripts/lib/words.txt'), 'utf8').split('\n').filter(l => l.includes('|') && l[0] !== '#');
const IDEAS = LINES.filter(l => l[0] !== '>').map(l => { const p = l.split('|').map(x => x.trim()), f = i => (p[i] ?? '').split(/\s+/).filter(Boolean); return {words: f(0), icons: f(1), things: f(2), places: f(3)}; });
const SAYS = LINES.filter(l => l[0] === '>').map(l => { const p = l.slice(1).split('|').map(x => x.trim()); return {words: p[0].split(/\s+/), world: p[1], how: p[2]}; });
// every name the map gives must be in the library; doctor.mjs asks this
export const lost = () => [...IDEAS.flatMap(x => [...x.icons.filter(i => !ICONS.has(i)).map(i => 'icon ' + i), ...x.things.filter(t => !R.THING_NAMES.includes(t)).map(t => 'thing ' + t), ...x.places.filter(t => !R.PLACE_KINDS.includes(t)).map(t => 'place ' + t)]), ...SAYS.filter(s => !R.WORLDS_SPEC[s.world]).map(s => 'world ' + s.world)];

function ideas(q) {
  const best = L => L.map(x => [Math.max(0, ...x.words.map(k => score(q, k))), x]).filter(([s]) => s).sort((a, b) => b[0] - a[0]), hit = best(IDEAS), top = hit.filter(([s]) => s >= Math.max(1, (hit[0]?.[0] ?? 0) - 1)).slice(0, 3).map(x => x[1]);
  const names = /^[a-z]/i.test(q) ? R.icons.filter(n => n === q.toLowerCase() || n.split('-').some(p => forms(q).has(p))).sort((a, b) => a.length - b.length).slice(0, 8) : [];
  const all = k => [...new Set(top.flatMap(x => x[k]))], w = best(SAYS).filter(([s]) => s >= 3).slice(0, 2).map(x => x[1]);
  return {icons: [...new Set([...all('icons'), ...names])].slice(0, 14), things: [...new Set([...R.THING_NAMES.filter(t => forms(q).has(t)), ...all('things')])], places: [...new Set([...R.PLACE_KINDS.filter(t => forms(q).has(t)), ...all('places')])], worlds: w};
}

function world(name) {
  const f = path.join(ROOT, 'references/worlds.md'), t = fs.readFileSync(f, 'utf8'), i = t.indexOf(`\n## ${name}\n`);
  if (i < 0) { say(`There is no world "${name}". The worlds: ${Object.keys(R.WORLDS_SPEC).join(', ')}`); process.exit(1); }
  const j = t.indexOf('\n## ', i + 4); say(t.slice(i + 1, j < 0 ? undefined : j).trim()); return /^\*\*In every world:\*\*.*$/m.exec(t)?.[0];
}

if (process.argv[1] && path.basename(process.argv[1]) === 'find.mjs') {
  if (!argv.length) say('node find.mjs <words…>, for example: node find.mjs ماء سرعة شراكة\nnode find.mjs --icons <part of a name>\nnode find.mjs --world <name>\n\nWorlds: ' + Object.keys(R.WORLDS_SPEC).join(', ') + '\nReady things: ' + R.THING_NAMES.join(', ') + '\nPlaces: ' + R.PLACE_KINDS.join(', '));
  else if (argv[0] === '--world') { let all; argv.slice(1).flatMap(a => a.split(',')).filter(Boolean).forEach((n, i) => { if (i) say(''); all = world(n); }); if (all) say('\n' + all); }
  else if (argv[0] === '--icons') { const n = R.icons.filter(x => argv.slice(1).some(q => x.includes(q.toLowerCase()))); say(n.length ? n.join(' ') : 'None. Try another word, or: node find.mjs <word>'); }
  else for (const q of argv.flatMap(a => a.split(/\s+/)).filter(Boolean)) {
    const x = ideas(q), row = (k, v) => v.length && say(`   ${k.padEnd(7)} ${v.join('  ')}`); say(q);
    if (!x.icons.length && !x.things.length && !x.places.length && !x.worlds.length) { say('   nothing under this word. Try what it is made of, what it is used for, or a simpler word (Arabic or English), or --icons <part of a name>'); continue; }
    row('icons', x.icons); row('things', x.things); row('places', x.places); for (const w of x.worlds) say(`   world   ${w.world}: ${w.how}`);
  }
}
