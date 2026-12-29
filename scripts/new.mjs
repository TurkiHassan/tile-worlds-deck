// node new.mjs <folder> [worlds…] [--en] [--title "…"] [--brand "#hex"] [--accent "#hex"]
// Starts a deck: one slide for every world named, holding example words to be replaced. Order is the order of the slides.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, rules, pictures, pretty, Trouble} from './lib/pack.mjs';

const argv = process.argv.slice(2), val = {}, rest = [];
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (['--title', '--brand', '--accent'].includes(a)) val[a.slice(2)] = argv[++i]; else if (a.startsWith('--')) val[a.slice(2)] = true; else rest.push(...a.split(',').filter(Boolean)); }
const R = rules(), ALL = Object.keys(R.WORLDS_SPEC), rel = p => { const r = path.relative(process.cwd(), p) || '.'; return r.startsWith('../..') ? p : r; }, me = path.dirname(process.argv[1]);
try {
  const [folder, ...names] = rest;
  if (!folder || ALL.includes(folder) && !names.length && !fs.existsSync(folder)) throw new Trouble(`Say where the deck goes, then its worlds in order, for example:\n  node ${rel(process.argv[1])} my-deck emblem bars steps cards emblem --title "…"\nWorlds: ${ALL.join(', ')}`);
  const dir = path.resolve(folder), file = path.join(dir, 'deck.json'); if (fs.existsSync(file)) throw new Trouble(`${file} is already there. Choose another folder, or change that file.`);
  const worlds = names.length ? names : ['emblem', 'bars', 'steps', 'cards', 'emblem'];
  for (const w of worlds) if (!ALL.includes(w)) throw new Trouble(`There is no world "${w}".${(n => n.length ? ` Did you mean ${n.join(', ')}?` : '')(R.near(w, ALL))} Worlds: ${ALL.join(', ')}`);
  for (const k of ['brand', 'accent']) if (val[k] && !/^#[0-9a-f]{6}$/i.test(val[k])) throw new Trouble(`--${k} "${val[k]}" should be a colour like "#0B6B53"`);
  const from = path.join(ROOT, 'examples', val.en ? 'worlds-en' : 'worlds-ar'), all = JSON.parse(fs.readFileSync(path.join(from, 'deck.json'), 'utf8')), n = {};
  const slides = worlds.map((w, i) => {
    const last = i === worlds.length - 1 && i > 0, src = all.slides.find(s => last && w === 'emblem' ? s.id === 'end' : s.world === w), {id, world, controls, enter, size, ...s} = structuredClone(src);
    n[w] = (n[w] ?? 0) + 1; return {id: last && w === 'emblem' ? 'end' : n[w] > 1 ? `${w}-${n[w]}` : w, world: w, sample: true, ...(size && i === 0 ? {size} : {}), ...s, ...(last && w === 'emblem' ? {enter: 'out'} : {})};
  });
  const text = JSON.stringify(slides), people = all.people.filter(p => text.includes(p));
  const deck = {title: val.title ?? all.title.split(':')[0], description: '', lang: val.en ? 'en' : 'ar', theme: {brand: val.brand ?? all.theme.brand, accent: val.accent ?? all.theme.accent}, ...(people.length ? {people} : {}), note: '', slides};
  fs.mkdirSync(dir, {recursive: true}); for (const p of pictures(deck)) { const to = path.join(dir, p); fs.mkdirSync(path.dirname(to), {recursive: true}); if (!fs.existsSync(to)) fs.copyFileSync(path.join(from, p), to); }
  fs.writeFileSync(file, pretty(deck) + '\n');
  console.log(`made   ${file}\n       ${slides.length} slides: ${slides.map(s => s.id).join(', ')}\n
Every slide holds example words about something else and is marked "sample": true.
1. In each slide put your own title, text, say and data, then delete its "sample" line.${val.brand ? '' : '\n2. Choose theme.brand and theme.accent for this subject; they are still those of the example.'}
${val.brand ? 2 : 3}. node ${rel(path.join(me, 'build.mjs'))} ${rel(dir)}\n${val.brand ? 3 : 4}. node ${rel(path.join(me, 'check.mjs'))} ${rel(dir)}`);
} catch (e) { console.error(e instanceof Trouble ? 'STOP   ' + e.message : e); process.exit(1); }
