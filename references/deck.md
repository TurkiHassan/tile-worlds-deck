# The deck and its slides

Fields of each world are in `worlds.md`. Everything here is optional unless marked **needed**.

## The deck

| Field | What it is |
|---|---|
| `title` **needed** | name of the deck; also the title of the browser tab |
| `description` | one sentence, for search and sharing |
| `lang` | `ar` (default), `en`, or another code. It sets the direction and the words of the buttons |
| `theme.brand` | `#hex`, the subject's main colour. Default is Awan's green, so always give your own |
| `theme.accent` | `#hex`, for the one thing that matters on a slide. Default brass |
| `people` | list of every person named in the deck, so each keeps one colour and `groups` draws them as initials |
| `note` | small words on the last slide: where the numbers come from, what is sample data |
| `fonts` | see below |
| `words` | your own words for the page's buttons, see below |
| `voice` | `{"name": "Majed", "rate": 170}`: the computer's voice, for slides without a recording |
| `music` | `false`: voice and effects without music |
| `slides` **needed** | 6 to 12 are best; 3 to 16 work |

**Choosing the colours.** Take `brand` from the logo, or from the subject itself (water, brick, night). A deep, saturated colour works best; a very light one is darkened where words must be read on it. Choose an `accent` from the other side of the colour wheel, light and warm for a cool brand (blue, green, violet), gold or a clear teal for a warm one (red, burgundy, orange). Then stop: tints, floors, words and buttons are derived from these two.

**Fonts.** `"auto"` (default): Thmanyah Serif Display for titles when it is installed on this machine, El Messiri for the rest. `"awan"`: Thmanyah and Readex Pro, as the original page. `"readex"` or `"messiri"`: one family for all. Your own files, by path from the deck's folder: `{"title": {"700": "fonts/a.otf", "900": "fonts/b.otf"}, "text": {"400": "fonts/c.woff2", "700": "fonts/d.woff2"}}`. For Latin text these families are fine; give your own when the brand has one.

**Words.** Any of: `play` `playSound` `browse` `home` `again` `prev` `next` `pause` `mute` `unmute` `open` `flatten` `raise` `pick`. For example `"words": {"browse": "ابدأ الجولة"}`. For a language other than Arabic and English give them all.

## A slide

| Field | What it is |
|---|---|
| `id` | English letters, digits, hyphens. Recordings are named after it, so choose it once |
| `world` **needed** | one of the 19 |
| `title` **needed** | a full claim; up to 34 letters take about two lines, 44 is the limit. A number stays with a short unit after it (450 كم); to hold other words together write a no-break space |
| `text` | one or two short sentences, up to 150 letters; 90 is better. `**bold**` works |
| `say` | what the voice says; see below |
| `enter` | how we come to this slide: `in`, `out`, `flip`. Default `in`; the last slide `out` |
| `floor` | `paper` `white` `sand` `tint` `brand` `deep` `night`, or `#hex`. Every world has its own good default |
| `size` | `"big"` for a title of one or two short words |
| `place` | `low`, `center`, `high`: where the words stand on a wide window. Leave it out |
| `data` | the fields of the world |

**Transitions.** They join two slides, so choose them by what the second one is to the first.

| `enter` | What is seen | Say it as |
|---|---|---|
| `in` | the camera dives into a tile, a screen or a card, and the new world is inside it | "look closer", "and inside it…" |
| `out` | the camera pulls back, and the old world was one tile of this one | "and this is part of…", "in the end" |
| `flip` | all tiles turn over and carry the new world on their backs | "but", "the other side", "now the numbers" |

**Floors.** Light for reading, dark for a moment: protection, night, a certificate, the product on stage. Two dark slides in a row are heavy. Words on every floor choose light or dark by themselves.

## `say`

Only for a deck with a voice. No sound wanted: leave `say` out everywhere.

One to three short sentences, 4 to 8 seconds: 55 to 110 letters for a person, 35 to 65 for the computer's Arabic voice, which is slower. It is written for the ear: it says the claim in other words than the title, and does not read the slide aloud. Write numbers as they are said when a voice could misread them («ست مئة وأربعون»).

**`|` marks a moment.** At each `|` the next thing of the world appears, exactly as the voice reaches it. `find.mjs --world` tells how many moments a world has. For `steps` with four steps, three:

```json
"say": "املأ العربة، | وامسح رمز الشجرة، | ثم اسقها، | فتُسجَّل باسمك."
```

Where a world has no moments, write no `|`. With fewer than it has, the rest are spread evenly.

## Pictures

Paths start from the folder of `deck.json`; png, jpg, webp, avif, gif and svg all work, and the build sizes them. Screenshots: 1200 px wide is enough. Logos: svg or png with a clear background. Use pictures the person owns or that are free to use, and keep their source.
