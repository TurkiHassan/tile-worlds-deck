// node sound.mjs <folder or deck.json> [--lines] [--voice NAME] [--rate N] [--no-voice] [--no-music]
// Gives a deck its voice, its music and the sound of its tiles, and times every slide by the voice.
// Recordings are read from <folder>/voice/<slide id>.wav (or mp3, m4a, aiff, flac, ogg). A slide without one is read by this computer's own voice.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawn, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readDeck, check, madeFor, Trouble} from './lib/pack.mjs';
import {launchDrawing} from './lib/chrome.mjs';

const near = (p => { const r = path.relative(process.cwd(), p) || '.'; return r.startsWith('../..') ? p : r; }), HERE = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), flag = n => argv.includes('--' + n), opt = n => { const i = argv.indexOf('--' + n); return i < 0 ? undefined : argv[i + 1]; };
const where = argv.find((a, i) => !a.startsWith('-') && !['--voice', '--rate'].includes(argv[i - 1])) ?? '.', say = s => console.log(s), t0 = Date.now(), SR = 48000, Q = .29; // Q: one step of the music
const run = (cmd, args, o = {}) => spawnSync(cmd, args, {maxBuffer: 1 << 30, ...o}), have = cmd => !run(process.platform === 'win32' ? 'where' : 'which', [cmd]).status, FF = have('ffmpeg'), AF = have('afconvert');
const later = (cmd, args) => new Promise(r => spawn(cmd, args, {stdio: 'ignore'}).on('error', () => r(false)).on('close', c => r(!c)));
const EXT = ['wav', 'mp3', 'm4a', 'aiff', 'aif', 'flac', 'ogg', 'opus', 'caf'];

// ---- the words ----
const plain = s => String(s ?? '').replace(/\*\*/g, '').replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
// how long a piece of text takes to say, in letters: digits are read as words, and a full stop is a rest
const weight = s => { let n = 0; for (const c of s.replace(/[\u064b-\u0652\u0640]/g, '')) n += /\d|[٠-٩]/.test(c) ? 3 : /[.!?؟…:]/.test(c) ? 4 : /[,،;؛—–]/.test(c) ? 2.5 : /[A-Z]/.test(c) ? 1.6 : /\s/.test(c) ? .5 : /[\p{L}]/u.test(c) ? 1 : 0; return n; };

// ---- recordings ----
function pcm(file, tmp) { // any sound file as mono numbers, 48000 a second
  if (FF) { const r = run('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), 'pipe:1']); if (!r.status && r.stdout.length) return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2).slice(); }
  let f = file; if (AF) { const o = path.join(tmp, 'decoded.wav'); if (!run('afconvert', ['-f', 'WAVE', '-d', `LEI16@${SR}`, '-c', '1', file, o]).status) f = o; }
  const b = fs.readFileSync(f); if (b.toString('latin1', 0, 4) !== 'RIFF') throw new Trouble(`${file} cannot be opened here. Install ffmpeg, or save it as a plain WAV file.`);
  let fmt, data; for (let p = 12; p + 8 <= b.length;) { const id = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') fmt = {k: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22)}; if (id === 'data') { data = b.subarray(p + 8, p + 8 + n); break; } p += 8 + n + n % 2; }
  if (!fmt || !data || ![16, 24, 32].includes(fmt.bits)) throw new Trouble(`${file} is not a plain WAV file. Install ffmpeg to use it.`);
  const by = fmt.bits / 8, at = i => fmt.bits === 16 ? data.readInt16LE(i) / 32768 : fmt.bits === 24 ? data.readIntLE(i, 3) / 8388608 : fmt.k === 3 ? data.readFloatLE(i) : data.readInt32LE(i) / 2147483648, n = Math.floor(data.length / by / fmt.ch), m = Math.floor(n * SR / fmt.sr), o = new Float32Array(m);
  const one = i => { let s = 0; for (let c = 0; c < fmt.ch; c++) s += at((Math.min(n - 1, i) * fmt.ch + c) * by); return s / fmt.ch; }; for (let i = 0; i < m; i++) { const x = i * fmt.sr / SR, k = Math.floor(x); o[i] = one(k) * (1 - x + k) + one(k + 1) * (x - k); } return o;
}
// cut the quiet at both ends, and find the rests between the phrases
function phrases(x) {
  const H = SR / 100, n = Math.floor(x.length / H), L = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < H; j++) s += x[i * H + j] ** 2; L[i] = 10 * Math.log10(s / H + 1e-12); }
  const top = [...L].sort((a, b) => a - b)[Math.floor(n * .95)] ?? -99, on = top - 34; let a = 0, b = n - 1; while (a < n && L[a] < on) a++; while (b > a && L[b] < on) b--; if (top < -62 || b - a < 15) return null;
  const from = Math.max(0, a - 4), to = Math.min(n, b + 12), rests = []; for (let i = a, r = -1; i <= b; i++) { if (L[i] < top - 28) { if (r < 0) r = i; } else { if (r >= 0 && i - r >= 7) rests.push([(r - from) / 100, (i - from) / 100]); r = -1; } }
  const y = x.slice(from * H, to * H), f = SR * .012 | 0; for (let i = 0; i < f; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; } return {x: y, len: y.length / SR, rests};
}
// the moment each | in the text is reached: by the share of letters before it, then moved to the nearest rest
function marks(text, p) { const parts = String(text).replace(/\*\*/g, '').split('|'), all = parts.reduce((s, x) => s + weight(x), 0) || 1; let k = 0; const out = []; for (const q of parts.slice(0, -1)) { k += weight(q); const g = k / all * p.len; let best = g, e = Math.max(.42, p.len * .11); for (const [a, b] of p.rests) { const d = Math.abs((a + b) / 2 - g) - Math.min(.35, (b - a) * .7); if (d < e) { e = d; best = b; } } out.push(best); } return out; }

// ---- this computer's own voice ----
const LANG = {ar: ['Majed', 'Maged', 'Laila', 'Mariam', 'Tarik'], en: ['Samantha', 'Daniel', 'Karen', 'Alex']};
let voices = null; const macVoice = (lang, want) => { voices ??= (run('say', ['-v', '?'], {encoding: 'utf8'}).stdout ?? '').split('\n').map(l => /^(.+?)\s+([a-z]{2,3}[_-]\w+)\s+#/.exec(l)).filter(Boolean).map(m => ({name: m[1].trim(), lang: m[2].slice(0, 2)})); if (want) { const v = voices.find(v => v.name.toLowerCase().startsWith(want.toLowerCase())); if (!v) throw new Trouble(`This computer has no voice named "${want}". It has for ${lang}: ${voices.filter(v => v.lang === lang).map(v => v.name).join(', ') || 'none'}`); return v.name; } const L = voices.filter(v => v.lang === lang), good = L.find(v => /premium/i.test(v.name)) ?? L.find(v => /enhanced/i.test(v.name)); return (good ?? (LANG[lang] ?? []).map(n => L.find(v => v.name.startsWith(n))).find(Boolean) ?? L[0])?.name; };
async function speak(text, lang, out, want, rate) {
  if (process.platform === 'darwin') { const v = macVoice(lang, want); if (!v) return null; const f = out + '.aiff'; return await later('say', ['-v', v, ...(rate ? ['-r', String(rate)] : []), '-o', f, text]) && fs.existsSync(f) ? {file: f, voice: v} : null; }
  const E = ['espeak-ng', 'espeak'].find(have); if (E) { const f = out + '.wav'; return await later(E, ['-v', want ?? lang, ...(rate ? ['-s', String(rate)] : []), '-w', f, text]) ? {file: f, voice: E} : null; } return null;
}

// ---- numpy and scipy, from wherever they can be had ----
function python(script, dir) {
  const tries = [['uv', ['run', '--no-project', '--with', 'numpy', '--with', 'scipy', 'python']], ...['python3', 'python'].map(p => [p, []])];
  for (const [c, a] of tries) { if (!have(c)) continue; if (c !== 'uv' && run(c, ['-c', 'import numpy,scipy']).status) continue; const r = run(c, [...a, script, dir], {encoding: 'utf8'}); if (r.status) throw new Trouble('The sound could not be made:\n' + (r.stderr || r.stdout).trim().split('\n').slice(-6).join('\n')); return r.stdout.trim(); }
  throw new Trouble('The music and the effects need Python with numpy and scipy. Either install uv (https://docs.astral.sh/uv), or run: python3 -m pip install numpy scipy');
}

async function main() {
  const {deck, dir, file} = readDeck(where), v = check(deck, dir); if (v.errors.length) { v.errors.forEach(w => say('FIX    ' + w)); throw new Trouble('Fix the deck first: node build.mjs ' + dir); }
  const lang = (deck.lang ?? 'ar').slice(0, 2), S = deck.slides, mute = flag('no-voice'), vo = deck.voice ?? {}, auto = path.join(dir, 'sound/auto'), used = new Set, VD = path.join(dir, 'voice'), OUT = path.join(dir, 'sound'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'deck-sound-'));
  const recorded = id => EXT.map(e => path.join(VD, `${id}.${e}`)).find(f => fs.existsSync(f));
  if (flag('lines')) { S.forEach((s, i) => say(`${s.id}${recorded(s.id) ? '  (recorded)' : ''}\n    ${plain(s.say) || '— nothing to say: add "say" to slide ' + (i + 1)}`)); say(`\nSave each as ${path.join(VD, '<name>.wav')}, for example ${path.join(VD, S[0].id + '.wav')}, then run: node ${near(fileURLToPath(import.meta.url))} ${where}`); return; }
  const told = S.filter(s => plain(s.say)); if (!mute && !told.length) throw new Trouble('No slide has "say", the words of the voice. Write them, or run with --no-voice for music and effects alone.');
  if (!mute) for (const [i, s] of S.entries()) if (!plain(s.say)) say(`note   slide ${i + 1} "${s.id}" has no "say", so it stays silent`);
  if (!FF && !AF) throw new Trouble('ffmpeg is needed to save the sound: https://ffmpeg.org');
  try {
    // the lines nobody recorded are read by this computer, four at a time
    const file4 = new Map(), todo = []; if (!mute) for (const s of S) { const text = plain(s.say); if (!text) continue; const f = recorded(s.id); if (f) { file4.set(s.id, {f, by: 'recorded'}); continue; }
      fs.mkdirSync(auto, {recursive: true}); const want = opt('voice') ?? vo.name, rate = opt('rate') ?? vo.rate, base = path.join(auto, `${s.id}-${createHash('sha1').update([text, want, rate, lang].join('\n')).digest('hex').slice(0, 10)}`), old = ['.aiff', '.wav'].map(e => base + e).find(q => fs.existsSync(q)); if (old) { file4.set(s.id, {f: old, by: 'computer'}); used.add(path.basename(old)); } else todo.push(async () => { const r = await speak(text, lang, base, want, rate); if (!r) throw new Trouble(`No recording for "${s.id}", and this computer has no voice for "${lang}". List the lines with --lines, record them, and save them in ${VD}`); file4.set(s.id, {f: r.file, by: 'computer'}); used.add(path.basename(r.file)); }); }
    const reading = Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); })); reading.catch(() => {});
    // the page tells the moments of every world, and what is heard in it
    const html = path.join(tmp, 'deck.html'), B = run(process.execPath, [path.join(HERE, 'build.mjs'), file, '-o', html, '--lite', '--no-stills', '--silent'], {encoding: 'utf8'}); if (B.status) throw new Trouble((B.stderr || B.stdout).trim());
    const b = await launchDrawing(), p = await b.page({w: 1280, h: 800}); let W, events, rtl;
    try {
      await p.goto(html); await p.until('window.ready||window.pageError', 60000); const bad = await p.run('window.pageError||""'); if (bad) throw new Trouble('The page does not start: ' + bad);
      W = await p.run('DECKPAGE.list.map(w=>({k:w.id,world:w.world,c:w.cues,hold:w.hold,enter:w.enter}))'); await reading; rtl = await p.run('document.documentElement.dir==="rtl"');
      // ---- the voice of each slide ----
      const L = S.map((s, i) => { const text = plain(s.say); if (mute || !text) return null; const {f, by} = file4.get(s.id);
        const q = phrases(pcm(f, tmp)); if (!q) throw new Trouble(`${f} is silent`); const want = weight(text) / 13.5; if (by === 'recorded' && (q.len > want * 2.6 + 1 || q.len < want * .4 - .4)) say(`note   slide ${i + 1} "${s.id}": the recording lasts ${q.len.toFixed(1)} s, but its words take about ${want.toFixed(1)} s. Is it the right file?`); return {...q, by, marks: marks(s.say, q)}; });
      // ---- the clock ----
      const grid = t => Math.ceil(t / Q - .35) * Q, shots = []; let at = 0;
      S.forEach((s, i) => { const w = W[i], l = L[i], v0 = i === 0 ? 1.95 : w.enter === 'flip' ? .75 : w.enter === 'out' ? i === S.length - 1 ? 1.35 : 1.15 : .95, D = w.c, m = D.length; let c, len;
        if (l) { const end = v0 + l.len, M = l.marks.map(x => v0 + x); if (M.length > m - 1 && M.length) say(`note   slide ${i + 1} "${s.id}": ${M.length} | in its words, and this world has ${m > 1 ? `room for ${m - 1}` : 'none'}`);
          c = [v0 + (i === 0 ? .04 : .02)]; for (let k = 1; k < m; k++) { if (M[k - 1] !== undefined && M.length) { c.push(M[k - 1]); continue; } const a = c[k - 1], left = Math.max(end - .5 - a, .85 * (m - k)), want = D.slice(k).map((x, j) => x - D[k - 1 + j]).reduce((q, x) => q + x, 0); c.push(a + (D[k] - D[k - 1]) * Math.min(1.15, left / want)); }
          for (let k = 1; k < m; k++) c[k] = Math.max(c[k], c[k - 1] + .7); len = Math.max(end - .07, c[m - 1] + (i === S.length - 1 ? .8 : 1.15)); }
        else { c = D.map((x, k) => k ? x : Math.max(x, i === 0 ? 1.5 : .75)); const n = `${s.title} ${s.text ?? ''}`.split(/\s+/).length; len = Math.max(w.hold + .6, n / 2.6 + 1.6); }
        c = c.map(x => +x.toFixed(2)); const o = {k: s.id, s: +at.toFixed(3), c, enter: w.enter}; if (l) { o.v = +(at + v0).toFixed(3); o.e = +(at + v0 + l.len).toFixed(3); } if (w.world === 'shield' && m > 1) o.quiet = at + c[1]; shots.push(o); at = grid(at + len); o.end = at; });
      const Z = shots.at(-1), last = Math.max(Z.s + Z.c.at(-1), (Z.e ?? 0) - 1), end = +(Math.max(Z.e ?? 0, Z.s + Z.c.at(-1)) + 3.6).toFixed(2);
      events = (await p.run(C => DECKPAGE.list.map((w, i) => w.sounds?.(C[i]) ?? []), shots.map(o => o.c))).flatMap((E, i) => E.map(([n, t, ...a]) => [+(shots[i].s + t).toFixed(4), n, ...a]));
      const lines = L.flatMap((l, i) => { if (!l) return []; const f = `line-${i}.f32`; fs.writeFileSync(path.join(tmp, f), Buffer.from(l.x.buffer, l.x.byteOffset, l.x.byteLength)); return [{file: f, at: shots[i].v}]; });
      fs.writeFileSync(path.join(tmp, 'score.json'), JSON.stringify({shots, end, q: Q, last, events, lines, side: rtl ? -.2 : .2, music: !flag('no-music') && deck.music !== false}));
      const R = JSON.parse(python(path.join(HERE, 'lib/sound.py'), tmp).split('\n').filter(l => l.startsWith('{')).pop());
      fs.mkdirSync(OUT, {recursive: true}); for (const n of ['page-voice', 'page-music']) for (const e of ['mp3', 'm4a', 'ogg']) fs.rmSync(path.join(OUT, `${n}.${e}`), {force: true});
      const sizes = []; for (const [n, br] of [['page-voice', 80], ['page-music', 72]]) { const f = path.join(tmp, n + '.wav'); if (!fs.existsSync(f)) continue; const o = path.join(OUT, n + (FF ? '.mp3' : '.m4a')), r = FF ? run('ffmpeg', ['-y', '-v', 'error', '-i', f, '-c:a', 'libmp3lame', '-b:a', br + 'k', o], {encoding: 'utf8'}) : run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(br * 1000), f, o], {encoding: 'utf8'}); if (r.status) throw new Trouble('The sound could not be saved: ' + r.stderr); sizes.push(Math.round(fs.statSync(o).size / 1024) + ' KB'); }
      fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({shots: shots.map(({k, s, v, e, c}) => ({k, s, v, e, c})), end, for: madeFor(deck)}, null, 1));
      if (fs.existsSync(auto)) for (const n of fs.readdirSync(auto)) if (/-[0-9a-f]{10}\.(aiff|wav)$/.test(n) && !used.has(n)) fs.rmSync(path.join(auto, n)); // lines this tool read before the words changed
      say(`slide${' '.repeat(15)}starts   voice             moments`); shots.forEach((o, i) => { const l = L[i]; say(`${String(i + 1).padStart(2)} ${o.k.slice(0, 16).padEnd(17)}${o.s.toFixed(1).padStart(6)}   ${(l ? `${l.len.toFixed(1)} s ${l.by}` : 'silent').padEnd(17)} ${o.c.map(x => x.toFixed(1)).join('  ')}`); if (l && l.len > 11) say(`note   slide ${i + 1} "${o.k}" speaks for ${l.len.toFixed(0)} s. Four to eight keep the pace: say less, or make two slides of it.`); });
      const own = L.filter(l => l?.by === 'computer').length; if (own) say(`note   ${own} of ${told.length} lines are read by the computer's voice. A person, or a better voice, makes the deck: see references/sound.md`);
      say(`made   ${OUT}\n       ${end.toFixed(0)} s, ${R.lufs} LUFS, peak ${R.peak} dB${R.under ? `, music ${R.under} LU under the voice` : ''}, ${R.bpm} beats a minute, ${sizes.join(' + ')}  (${((Date.now() - t0) / 1000).toFixed(0)} s)\nNow build the deck again: node ${near(path.join(HERE, 'build.mjs'))} ${where}`);
    } finally { await b.stop(); }
  } finally { fs.rmSync(tmp, {recursive: true, force: true}); }
}
main().catch(e => { console.error(e instanceof Trouble ? 'STOP   ' + e.message : e); process.exit(1); });
