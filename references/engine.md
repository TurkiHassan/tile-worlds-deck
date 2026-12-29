# Changing the library

Only for someone who wants a new world, thing or icon in the skill itself. A deck never needs this.

| File | Holds |
|---|---|
| `engine/core.js`, `engine.js` | maths and the WebGL2 renderer of the Awan page |
| `engine/kit.js` | colours from the theme, tile loops, motion (`pop`, `land`, `ease`), slab makers |
| `engine/art.js` | everything drawn on a slab: plates, cards, screens, pages |
| `engine/story.js` | one world to pixels, framing, the three transitions |
| `engine/page.js`, `page.html` | navigation, buttons, sound, words |
| `engine/player.js` | the opening screen of `player.html` |
| `engine/rules.js` | every field of every world: **the build, the page and `worlds.md` all read it** |
| `engine/worlds/*.js` | one file a world |
| `scripts/lib/words.txt` | the map of ideas behind `find.mjs` |

**A ready thing:** add it to `THINGS` in `worlds/model.js` in the same words as `shapes`, standing on z 0 round [0, 0], and its name to `THING_NAMES` in `rules.js`; give it a line in `words.txt`.

**A world** is `WORLD.name = {floor, make(data, K)}` in its own file. `make` returns an object with: `cues` (seconds of its moments), `cam(t, c, aspect)`, `keep()` (points to hold in view), `form(i, t, out, c)` (tile `i` at time `t`: place, size, colour), `panels(t, c, list)` (slabs), `port(t, c)` (the square the next world opens in), `controls`, `live(dt)` and `sounds(c)`. All of them depend on time alone: no `Math.random`, no clock. Read `worlds/layers.js` first; it is short and has every part. Then describe it in `WORLDS_SPEC`, and give an example in `examples/worlds-ar` and `worlds-en`.

After any change:

```bash
node scripts/catalogue.mjs --pictures   # worlds.md and the three pictures
node scripts/build.mjs --player         # player.html
node scripts/doctor.mjs                 # must say Ready
node scripts/check.mjs examples/worlds-ar && node scripts/check.mjs examples/saqya
```
