// node doctor.mjs     what this computer can do for a deck, what is missing and what that costs, and whether the library itself is whole
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT, WORLDS, check, engineMark, rules} from './lib/pack.mjs';
import {findChrome, launchDrawing, NO_CHROME} from './lib/chrome.mjs';
import {lost} from './find.mjs';

const have = c => !spawnSync(process.platform === 'win32' ? 'where' : 'which', [c]).status, runs = (c, a) => have(c) && !spawnSync(c, a).status;
let bad = 0; const line = (mark, what, more) => console.log(`${mark.padEnd(6)} ${what}${more ? ': ' + more : ''}`), ok = (w, m) => line('ok', w, m), note = (w, m) => line('note', w, m), fix = (w, m) => { bad++; line('FIX', w, m); };

const v = process.versions.node; +v.split('.')[0] >= 20 ? ok('Node ' + v) : fix('Node ' + v, 'version 20 or later is needed: https://nodejs.org');
const exe = findChrome(); if (!exe) fix('browser', NO_CHROME);
else try { const b = await launchDrawing(); (b.slow ? note : ok)('browser', `${path.basename(exe)}, draws with ${b.renderer.slice(0, 80)}${b.slow ? '. Right, but slow: checks take several minutes' : ''}`); await b.stop(); } catch (e) { fix('browser', e.message); }
const dirs = [process.env.DECK_FONTS, path.join(os.homedir(), 'Library/Fonts'), '/Library/Fonts', path.join(os.homedir(), '.fonts'), path.join(os.homedir(), '.local/share/fonts')].filter(Boolean);
dirs.some(d => fs.existsSync(path.join(d, 'thmanyahserifdisplay-Black.otf'))) ? ok('heading font', 'Thmanyah Serif Display') : note('heading font', 'Thmanyah Serif Display is not installed, so headings use El Messiri. Free: font.thmanyah.com');
have('ffmpeg') ? ok('sound files', 'ffmpeg') : have('afconvert') ? ok('sound files', 'afconvert (no ffmpeg, so the deck gets m4a instead of mp3)') : note('sound', 'ffmpeg is missing, so sound.mjs cannot run; decks without sound are not affected. https://ffmpeg.org');
have('uv') ? ok('music and effects', 'uv') : ['python3', 'python'].some(p => runs(p, ['-c', 'import numpy,scipy'])) ? ok('music and effects', 'Python with numpy and scipy') : note('music and effects', 'sound.mjs needs uv (https://docs.astral.sh/uv), or: python3 -m pip install numpy scipy');
if (process.platform === 'darwin') { const t = spawnSync('say', ['-v', '?'], {encoding: 'utf8'}).stdout ?? ''; const l = [['ar', 'Arabic'], ['en', 'English']].filter(([k]) => new RegExp(`\\s${k}[_-]`).test(t)).map(x => x[1]); l.length ? ok('computer voice', l.join(' and ')) : note('computer voice', 'none for Arabic or English; record the lines, or add a voice in System Settings'); }
else have('espeak-ng') || have('espeak') ? ok('computer voice', 'espeak') : note('computer voice', 'none; record the lines, or install espeak-ng');

// the library itself
const R = rules(), miss = Object.keys(R.WORLDS_SPEC).filter(w => !WORLDS.includes(w + '.js')), names = lost();
miss.length ? fix('worlds', 'no file for ' + miss.join(', ')) : ok('worlds', WORLDS.length + ', ' + R.icons.length + ' icons'); if (names.length) fix('words.txt names what the library lacks', names.join(', '));
for (const e of fs.readdirSync(path.join(ROOT, 'examples'))) { const f = path.join(ROOT, 'examples', e, 'deck.json'); if (!fs.existsSync(f)) continue; const r = check(JSON.parse(fs.readFileSync(f, 'utf8')), path.dirname(f)); if (r.errors.length) fix('example ' + e, r.errors.join('\n       ')); }
const P = path.join(ROOT, 'player.html'); if (!fs.existsSync(P) || !fs.readFileSync(P, 'utf8').slice(0, 400).includes(engineMark())) fix('player.html', 'is older than engine/. Write it again: node build.mjs --player'); else ok('player.html');
console.log(bad ? `\n${bad} to fix.` : '\nReady.'); process.exit(bad ? 1 : 0);
