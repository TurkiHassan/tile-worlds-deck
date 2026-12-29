# The worlds

<!-- df75a426c877 made by scripts/catalogue.mjs from engine/rules.js and examples/worlds-*; change those, not this file -->

Read one world at a time: `node scripts/find.mjs --world bars`. `worlds.jpg` beside this file shows all of them.

| World | What it says | What a viewer can press |
|---|---|---|
| [emblem](#emblem) | opening and ending: a ring of tiles builds itself round a mark | nothing of its own (the first slide has play and browse, the last has home) |
| [shape](#shape) | one word, number, icon or map that says the idea; or one thing becoming another | the forms, or the pins |
| [rooms](#rooms) | where it happens: one to four furnished places, shown one after another | the places |
| [devices](#devices) | an app or a site at work: a screen, a second one, a scan, a result | the screens, or doing it again |
| [code](#code) | a QR code people can scan from the screen, or a code that keeps changing | flatten it and open the link; or a slider |
| [shield](#shield) | safe, private, or works without something: a sign goes out and its tiles become a wall round what it protects | replay |
| [groups](#groups) | who is with whom, what belongs where, or a comparison of two to four sides | the groups, or the state of one person |
| [counts](#counts) | how many of each: two to four numbers, large | the numbers |
| [bars](#bars) | amounts side by side, from zero; years or months as towers, long names as rows | another set of values, or replay |
| [crowd](#crowd) | out of so many (people, trees, houses, cars), how many: every figure is the same share | the groups |
| [steps](#steps) | what happens first, next and last; or a cycle | the steps |
| [list](#list) | things to remember or to do, one under another, each with a line and a value | the rows |
| [cards](#cards) | two to six choices, ideas or offers of equal weight; each can have a back | a card turns over |
| [layers](#layers) | what lies under what: levels of a thing that come apart from the top down | the layers |
| [hub](#hub) | one thing in the middle and what is joined to it | the things round it |
| [pages](#pages) | something printed: a report, a form, a letter, up to three | the pages |
| [exhibit](#exhibit) | one picture, certificate, or saying to look at; the viewer can type a name on it | the pictures, or typing |
| [photos](#photos) | real photographs laid over a wall of tiles | another photograph, all tiles turn over |
| [model](#model) | anything else: build the thing itself from ready things and simple shapes, with its parts named | the parts |

**In every world:** `tone` is a colour by meaning, one of `brand` `good` `warn` `bad` `info` `violet` `rose` `accent` `grey` `ink`, or #hex. `icon` is a name that `node scripts/find.mjs <word>` gives. A picture is a path from the folder of deck.json. `note` is one line said under the buttons when that thing is chosen, with \*\*bold\*\* for its main words. `button` is a shorter word for its button. `pick` is the name of the choice and `again` the words of the replay button; both have good defaults.

## emblem

**Says:** opening and ending: a ring of tiles builds itself round a mark.
**Press:** nothing of its own (the first slide has play and browse, the last has home).
**Moments in `say` (each `|`):** on the first slide none; on the last two, and at the second a wave (or the bead) finishes the ring.
**Good to know:** Opening: the name alone as the title with "size": "big", and one line of text. Ending: the promise or the next step as the title. In the middle hold the subject's own icon, its logo, or one to four letters. Let the ending look different from the opening: another icon, ring or colour. With bead the ring keeps a gap at the top, and the ball sits in it.

Fields of `data`:

- `ring`, one of `circle` `squircle` `hexagon` `diamond` `shield` `drop` `none`: shape of the ring; default circle
- `bead`, true or false: a brass ball falls into a gap at the top of the ring
- `gap`, number 0 to .5: an opening at the top of the ring
- `core`, one of `plain`, or object: what is in the middle
  - `text`, text up to 4 letters: one to four letters
  - `icon`, icon
  - `image`, picture: a logo with a clear background
- `color`: ink, brand, accent, deep or #hex
- `moment`, one of `open` `close`: first slide opens, any other closes
- `again`, text up to 24 letters

Example:

```json
{
  "id": "emblem",
  "world": "emblem",
  "size": "big",
  "title": "سقيا",
  "text": "متطوعون من الحي يسقون أشجاره.",
  "say": "سقيا. متطوعون من الحي يسقون أشجاره.",
  "data": {"ring": "drop", "core": {"icon": "sprout"}, "color": "brand"}
}
```

Another:

```json
{
  "id": "emblem",
  "world": "emblem",
  "size": "big",
  "title": "Bluebird",
  "text": "A small airline for short trips.",
  "say": "Bluebird. A small airline for short trips.",
  "data": {"ring": "circle", "bead": true, "core": {"icon": "bird"}, "color": "brand"}
}
```

## shape

**Says:** one word, number, icon or map that says the idea; or one thing becoming another.
**Press:** the forms, or the pins.
**Moments in `say` (each `|`):** one for every form after the first.
**Good to know:** Two to five letters or digits read best. With forms the slide comes to rest on the last one, so the last is the one the title speaks of. A map is an outline picture (svg or png with a clear background) with pins on it.

Fields of `data`:

- `text`, text up to 9 letters: a short word or number, laid in tiles
- `icon`, icon: laid in tiles
- `solid`, true or false: the icon is filled
- `map`, picture; an outline: a picture with a clear background, or dark on white
- `tone`, tone
- `forms`, list of 2 to 6 objects; instead of the three above: the tiles go from one to the next
  - `text`, text up to 9 letters
  - `icon`, icon
  - `solid`, true or false
  - `map`, picture
  - `tone`, tone
  - `name`, text up to 14 letters: its button
  - `note`, text up to 150 letters
- `pins`, list of 1 to 8 objects: places marked on it
  - `x` **needed**, number 0 to 1: from the left
  - `y` **needed**, number 0 to 1: from the top
  - `name` **needed**, text up to 14 letters
  - `icon`, icon
  - `tone`, tone
  - `note`, text up to 150 letters
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "shape",
  "world": "shape",
  "title": "هدفنا ألف شجرة",
  "text": "شجرة أمام كل باب في الحي.",
  "say": "هدفنا ألف، | شجرة أمام كل باب، | وظل لكل من يمشي.",
  "data": {
    "pick": "الهدف",
    "forms": [
      {"text": "1000", "name": "العدد", "note": "**ألف شجرة** قبل نهاية العام."},
      {"icon": "tree-palm", "name": "الشجرة", "tone": "good", "note": "نخيل وسدر وغاف، بحسب عرض الشارع."},
      {"icon": "umbrella", "name": "الظل", "tone": "accent", "note": "يمشي الناس تحته في الظهيرة."}
    ]
  }
}
```

Another:

```json
{
  "id": "shape",
  "world": "shape",
  "title": "One hour, not four",
  "text": "Door to door, for three hundred kilometres.",
  "say": "One hour in the air, instead of four on the road.",
  "data": {"text": "60 min"}
}
```

## rooms

**Says:** where it happens: one to four furnished places, shown one after another.
**Press:** the places.
**Moments in `say` (each `|`):** one for every place after the first.
**Good to know:** Choose the nearest kind and give it the name it has in your story. The people are small figures without faces.

Fields of `data`:

- `places` **needed**, list of 1 to 4 objects
  - `kind` **needed**, the kind of place, listed below
  - `name` **needed**, text up to 14 letters: its button
  - `note`, text up to 150 letters
  - `hair`, true or false; false: no hair drawn
- `hair`, true or false; false: no hair drawn on anybody
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

**Kinds of place:** meeting, training, class, office, reception, clinic, ward, lab, shop, cafe, home, library, stage, workshop, warehouse, garden, street. `references/places.jpg` shows them.

Example:

```json
{
  "id": "rooms",
  "world": "rooms",
  "title": "نزرع حيث يمشي الناس",
  "text": "لكل مكان شجرة تناسبه.",
  "say": "في الحديقة، | وعلى الشارع، | وأمام المقهى.",
  "data": {
    "pick": "المكان",
    "places": [
      {"kind": "garden", "name": "الحديقة", "note": "سدر واسع الظل."},
      {"kind": "street", "name": "الشارع", "note": "نخيل لا ترفع جذوره الرصيف."},
      {"kind": "cafe", "name": "المقهى", "note": "أحواض صغيرة بين الطاولات."}
    ]
  }
}
```

Another:

```json
{
  "id": "rooms",
  "world": "rooms",
  "title": "We thought about every wait",
  "text": "Three places where travellers lose time.",
  "say": "At check-in, | at security, | and at the gate.",
  "data": {
    "pick": "The wait",
    "places": [
      {"kind": "reception", "name": "Check-in", "note": "Done on your phone, the day before."},
      {"kind": "office", "name": "Security", "note": "You book your minute."},
      {"kind": "meeting", "name": "Gate", "note": "Doors close five minutes before."}
    ]
  }
}
```

## devices

**Says:** an app or a site at work: a screen, a second one, a scan, a result.
**Press:** the screens, or doing it again.
**Moments in `say` (each `|`):** two: the second device comes and the light passes; then the result card lands.
**Good to know:** For a real product use real screenshots. ui draws a plain screen from words: an illustration, so say that in the deck's note. The result card stays in view while screens change, so it must be true of all of them.

Fields of `data`:

- `device` **needed**, object: the main device
  - `kind`, one of `phone` `tablet` `window`: the device; default phone
  - `image`, picture: a real screenshot (phone 1206 × 2622, any size in that shape)
  - `ui`, object: a plain screen drawn from words, when there is no screenshot
    - `title`, text up to 22 letters: title of the screen
    - `sub`, text up to 34 letters: line under it
    - `hero`, object: a large coloured box
      - `value` **needed**, text up to 8 letters: a number
      - `label` **needed**, text up to 26 letters: what it counts
    - `rows`, list of 1 to 7 objects: rows of the screen
      - `icon`, icon
      - `who`, text up to 26 letters: a person, drawn as initials
      - `title`, text up to 26 letters
      - `sub`, text up to 30 letters
      - `value`, text up to 9 letters
      - `tone`, tone
    - `button`, text up to 20 letters: a dark button at the bottom
  - `url`, text up to 40 letters: the address in the bar of a window
  - `name`, text up to 16 letters: name of this screen on its button
  - `note`, text up to 150 letters
  - `top`, number 0 to 1: which part of a tall picture shows, 0 = top
  - `qr`, object: a real QR code drawn on the screen
    - `text` **needed**, text up to 84 letters: what it says
    - `x`, number 0 to 1: its middle, from the left
    - `y`, number 0 to 1: and from the top
    - `size`, number 0 to 1: width, as a share of the screen
    - `turn`, number -1 to 1: how far it leans
- `screens`, list of 1 to 4 objects: more screens of the same device. Fields as in `device` above
- `second`, object: a second device that comes to the first. Fields as in `device` above
- `scan`, true or false: a line of light passes over the screen
- `code`, text up to 84 letters: raises a real QR code from the screen, at focus
- `focus`, object: where the light passes and the next slide opens
  - `x` **needed**, number 0 to 1
  - `y` **needed**, number 0 to 1
  - `w` **needed**, number 0 to 1: its width, as a share of the screen
- `result`, object: a card that comes with the result
  - `who`, text up to 28 letters: a person, drawn as initials
  - `title`, text up to 28 letters: the main words
  - `sub`, text up to 34 letters: line under them
  - `value`, text up to 10 letters: at the far end
  - `tone`, tone
  - `icon`, icon
  - `image`, picture: a small square picture
- `repeat`, object: what happens the second time
  - `who`, text up to 28 letters: a person, drawn as initials
  - `title`, text up to 28 letters: the main words
  - `sub`, text up to 34 letters: line under them
  - `value`, text up to 10 letters: at the far end
  - `tone`, tone
  - `icon`, icon
  - `image`, picture: a small square picture
  - `label` **needed**, text up to 24 letters: words of the button
  - `say`, text up to 150 letters: what is said under the buttons when it is chosen; **bold** for the main words
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "devices",
  "world": "devices",
  "title": "الشجرة تعرف من سقاها",
  "text": "امسح لوحتها بهاتفك، فيظهر آخر موعد سُقيت فيه.",
  "say": "تمسح لوحة الشجرة، | فيعرفها التطبيق، | ويحسب السقية لك.",
  "data": {
    "scan": true,
    "device": {
      "kind": "phone",
      "ui": {
        "title": "أشجاري",
        "sub": "شارع الياسمين",
        "hero": {"value": "12", "label": "شجرة ترعاها فرقتك"},
        "rows": [
          {"icon": "droplet", "title": "سدرة المدرسة", "sub": "سُقيت اليوم", "value": "20 ل", "tone": "good"},
          {"icon": "droplet", "title": "نخلة الزاوية", "sub": "موعدها اليوم", "value": "20 ل", "tone": "warn"}
        ],
        "button": "امسح شجرة"
      }
    },
    "second": {
      "kind": "phone",
      "ui": {
        "title": "امسح اللوحة",
        "sub": "وجّه الكاميرا إلى الرمز",
        "rows": [
          {"icon": "map-pin", "title": "نخلة الزاوية", "sub": "شارع الياسمين"},
          {"icon": "clock", "title": "آخر سقية", "sub": "قبل أربعة أيام"},
          {"icon": "droplets", "title": "تحتاج", "sub": "20 لترًا"}
        ]
      }
    },
    "result": {"icon": "check", "title": "سُقيت النخلة", "sub": "نورة سعد", "value": "20 ل", "tone": "good"},
    "repeat": {
      "label": "امسحها مرة أخرى",
      "icon": "clock",
      "title": "سُقيت اليوم",
      "sub": "موعدها القادم الخميس",
      "tone": "warn",
      "say": "**سُقيت اليوم.** لا تُحسب السقية مرتين."
    }
  }
}
```

Another:

```json
{
  "id": "devices",
  "world": "devices",
  "title": "Your phone is the ticket",
  "text": "Scan once and walk on.",
  "say": "Your phone is the ticket. | One scan at the gate, | and you are on board.",
  "data": {
    "scan": true,
    "device": {
      "kind": "phone",
      "ui": {
        "title": "Boarding pass",
        "sub": "BB 204",
        "hero": {"value": "12A", "label": "Seat"},
        "rows": [
          {"icon": "plane", "title": "Leeds to Cork", "sub": "Tue 9 June", "value": "08:40"},
          {"icon": "door-open", "title": "Gate 4", "sub": "closes at 08:35"}
        ],
        "button": "Show the code"
      }
    },
    "second": {
      "kind": "tablet",
      "ui": {
        "title": "Gate 4",
        "rows": [
          {"who": "Ann Lee", "title": "Ann Lee", "value": "12A", "tone": "good"},
          {"who": "Omar Reid", "title": "Omar Reid", "value": "12B"},
          {"who": "Iris Holm", "title": "Iris Holm", "value": "14C"}
        ]
      }
    },
    "result": {"who": "Ann Lee", "title": "Ann Lee", "sub": "On board", "value": "08:21", "tone": "good"},
    "repeat": {
      "who": "Ann Lee",
      "title": "Ann Lee",
      "sub": "Already on board",
      "value": "08:21",
      "tone": "warn",
      "label": "Scan it again",
      "say": "**Already on board.** The gate counts everyone once."
    }
  }
}
```

## code

**Says:** a QR code people can scan from the screen, or a code that keeps changing.
**Press:** flatten it and open the link; or a slider.
**Moments in `say` (each `|`):** one, only with photo: the photograph becomes too old.
**Good to know:** People will point a phone at it, so the link must be real. A short link gives large squares. One button lays the code flat, so a camera can read it.

Fields of `data`:

- `link`, address: a real address; the code can be scanned
- `text`, text up to 84 letters: words in the code
- `codes`, list of 2 to 4 (text up to 84 letters); a code that changes: what each one says
- `seconds`, whole number 5 to 60: how often it changes
- `photo`, object: a photograph of the code that gets too old
  - `front` **needed**, text up to 18 letters: words on it while it is good
  - `back` **needed**, text up to 14 letters: words on its back when it is too old
  - `why`, text up to 24 letters: small words under them
  - `limit` **needed**, whole number 5 to 600: the age it stops at
  - `label` **needed**, text up to 26 letters: words by the slider, {n} is the number
  - `unit`, text up to 10 letters: written after the number
  - `good` **needed**, text up to 90 letters: said under the slider while it is good
  - `bad` **needed**, text up to 90 letters: said when it is too old
- `ring`, true or false; false: no ring round it
- `flat`, text up to 24 letters: words of the replay button
- `raise`, text up to 24 letters: words of the replay button
- `open`, text up to 24 letters: words of the replay button
- `again`, text up to 24 letters

Example:

```json
{
  "id": "code",
  "world": "code",
  "title": "امسح الرمز، واختر شارعك",
  "text": "جولة واحدة في الأسبوع تكفي.",
  "say": "امسح الرمز، واختر شارعك. جولة واحدة في الأسبوع تكفي.",
  "data": {"link": "https://example.com/saqya"}
}
```

Another:

```json
{
  "id": "code",
  "world": "code",
  "title": "A new code every 20 seconds",
  "text": "So a photograph of it is worthless.",
  "say": "A new code every twenty seconds, | so a photograph of it is worthless.",
  "data": {
    "codes": ["BB204-7F3K", "BB204-M9QX", "BB204-2WAD"],
    "seconds": 20,
    "photo": {
      "front": "Screenshot",
      "back": "Too old",
      "why": "Not accepted",
      "limit": 30,
      "label": "The picture is {n} old",
      "unit": "seconds",
      "good": "**Still valid.**",
      "bad": "**Too old.** The gate refuses it."
    }
  }
}
```

## shield

**Says:** safe, private, or works without something: a sign goes out and its tiles become a wall round what it protects.
**Press:** replay.
**Moments in `say` (each `|`):** one: the wall closes.
**Good to know:** The sign is what goes away or what is kept out; inside is what stays.

Fields of `data`:

- `icon`; the sign: wifi, any icon, or one or two letters
- `color`, tone: colour of the sign
- `off`, true or false; false: the sign does not go out first
- `inside`, object: what is protected
  - `kind`, one of `phone` `tablet` `window`: the device; default phone
  - `image`, picture: a real screenshot (phone 1206 × 2622, any size in that shape)
  - `ui`, object: a plain screen drawn from words, when there is no screenshot
    - `title`, text up to 22 letters: title of the screen
    - `sub`, text up to 34 letters: line under it
    - `hero`, object: a large coloured box
      - `value` **needed**, text up to 8 letters: a number
      - `label` **needed**, text up to 26 letters: what it counts
    - `rows`, list of 1 to 7 objects: rows of the screen
      - `icon`, icon
      - `who`, text up to 26 letters: a person, drawn as initials
      - `title`, text up to 26 letters
      - `sub`, text up to 30 letters
      - `value`, text up to 9 letters
      - `tone`, tone
    - `button`, text up to 20 letters: a dark button at the bottom
  - `url`, text up to 40 letters: the address in the bar of a window
  - `name`, text up to 16 letters: name of this screen on its button
  - `note`, text up to 150 letters
  - `top`, number 0 to 1: which part of a tall picture shows, 0 = top
  - `qr`, object: a real QR code drawn on the screen
    - `text` **needed**, text up to 84 letters: what it says
    - `x`, number 0 to 1: its middle, from the left
    - `y`, number 0 to 1: and from the top
    - `size`, number 0 to 1: width, as a share of the screen
    - `turn`, number -1 to 1: how far it leans
  - `icon`, icon: a slab with an icon, instead of a device
  - `text`, text up to 14 letters: words under the icon
- `again`, text up to 24 letters

Example:

```json
{
  "id": "shield",
  "world": "shield",
  "title": "سجل السقي يعمل بلا شبكة",
  "text": "تُحفظ السقيات في هاتفك، ثم تُرسل حين تعود الشبكة.",
  "say": "تنقطع الشبكة، | ويبقى كل شيء في هاتفك.",
  "data": {"icon": "wifi", "inside": {"icon": "droplets", "text": "سجل السقي"}, "again": "اقطع الشبكة من جديد"}
}
```

Another:

```json
{
  "id": "shield",
  "world": "shield",
  "title": "It works in flight mode",
  "text": "The pass is kept on the phone, not on our servers.",
  "say": "The signal goes, | and your pass stays on the phone.",
  "data": {
    "icon": "wifi",
    "inside": {
      "ui": {
        "title": "Boarding pass",
        "sub": "BB 204",
        "hero": {"value": "12A", "label": "Seat"},
        "rows": [{"icon": "plane", "title": "Leeds to Cork", "value": "08:40"}, {"icon": "door-open", "title": "Gate 4"}]
      }
    },
    "again": "Cut the signal again"
  }
}
```

## groups

**Says:** who is with whom, what belongs where, or a comparison of two to four sides.
**Press:** the groups, or the state of one person.
**Moments in `say` (each `|`):** two, only with card or move: the change, then its record or landing.
**Good to know:** Names found in the deck's people stand as initials; other lines stand as rows. Two sides with three or four short lines make a comparison.

Fields of `data`:

- `groups` **needed**, list of 2 to 4 objects
  - `name` **needed**, text up to 16 letters
  - `short`, text up to 12 letters: for its button
  - `tone`, tone
  - `note`, text up to 150 letters
  - `items` **needed**, list of 1 to 9 (text up to 24 letters, or objects): people named in the deck's people (up to 9, drawn as initials), or short lines (up to 6)
    - `name`, text up to 24 letters: a person
    - `text`, text up to 24 letters: or a line
    - `icon`, icon
    - `image`, picture: a face or a small picture
    - `value`, text up to 8 letters: at the far end of a line
    - `tone`, tone
    - `as`, one of `person`: a name that is not in the deck's people
- `as`, one of `people` `items`: what the items are, when it is not clear
- `move`, object: one person goes to another group
  - `who` **needed**, text up to 28 letters: a name from items
  - `to` **needed**, text up to 16 letters: the name of the other group
- `card`, object: the state of one person, before and after
  - `who` **needed**, text up to 28 letters: the person
  - `hue`, whole number 0 to 9: another colour for the initials
  - `icon`, icon: instead of the initials
  - `label`, text up to 20 letters: small words over the name
  - `before` **needed**, object: how it was
    - `sub`, text up to 24 letters: line under the name
    - `state` **needed**, text up to 12 letters: one or two words at the far end
    - `tone`, tone
  - `after` **needed**, object: how it is now
    - `sub`, text up to 24 letters: line under the name
    - `state` **needed**, text up to 12 letters: one or two words at the far end
    - `tone`, tone
  - `options`, list of 2 (text up to 14 letters); words of the two buttons: after, before
  - `log`, object: a dark strip that records it
    - `title` **needed**, text up to 24 letters: what was changed
    - `was` **needed**, text up to 16 letters: the old words
    - `now` **needed**, text up to 16 letters: the new words
    - `time`, text up to 10 letters: when
    - `wasColor`: #hex
    - `nowColor`: #hex
    - `back`, object: the same strip after changing it back
      - `was`, text up to 16 letters
      - `now`, text up to 16 letters
      - `time`, text up to 10 letters
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "groups",
  "world": "groups",
  "title": "ثلاث فرق تتقاسم الشوارع",
  "text": "لكل فرقة شوارعها ويوماها، ومن غيّر سكنه غيّر فرقته.",
  "say": "ثلاث فرق تتقاسم الشوارع، | ومن غيّر سكنه، | غيّر فرقته.",
  "data": {
    "pick": "الفرقة",
    "groups": [
      {
        "name": "فرقة الياسمين",
        "short": "الياسمين",
        "tone": "good",
        "items": ["نورة سعد", "خالد عمر", "ريم علي", "بدر فهد"],
        "note": "**السبت والثلاثاء**، بعد العصر."
      },
      {
        "name": "فرقة النخيل",
        "short": "النخيل",
        "tone": "info",
        "items": ["سلمى ناصر", "ماجد حسن", "هند راشد"],
        "note": "**الأحد والأربعاء**، بعد العصر."
      },
      {
        "name": "فرقة السدر",
        "short": "السدر",
        "tone": "violet",
        "items": ["فيصل زيد", "لمى سالم", "طارق عيسى", "أمل يوسف"],
        "note": "**الاثنين والخميس**، بعد الفجر."
      }
    ],
    "move": {"who": "ريم علي", "to": "فرقة النخيل"}
  }
}
```

Another:

```json
{
  "id": "groups",
  "world": "groups",
  "title": "What we kept and what we cut",
  "text": "Fewer things, done well.",
  "say": "We kept a real seat, a bag and coffee. We cut what few people missed.",
  "data": {
    "pick": "The list",
    "groups": [
      {
        "name": "Kept",
        "tone": "good",
        "items": ["A real seat", "A free bag", "Water and coffee"],
        "note": "Nobody pays extra for these."
      },
      {
        "name": "Cut",
        "tone": "bad",
        "items": ["Paper tickets", "Lounges", "Printed menus", "Loyalty points"],
        "note": "We asked first: few people missed them."
      }
    ]
  }
}
```

## counts

**Says:** how many of each: two to four numbers, large.
**Press:** the numbers.
**Moments in `say` (each `|`):** one for every number after the first.
**Good to know:** Each area is as large as its number, so say in text what is counted. Very unequal numbers (1 and 5000) say more in cards with number.

Fields of `data`:

- `items` **needed**, list of 1 to 4 objects
  - `value` **needed**, text up to 7 letters; the number as it is read: 15, 3.2M, 98%
  - `label` **needed**, text up to 14 letters: what it counts
  - `tone`, tone
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `size`, number: for its area, when value is not a plain number
  - `names`, list of 1 to 20 (text up to 32 letters): every person of it (24 in all); each walks to their place
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "counts",
  "world": "counts",
  "title": "ما فعله الحي في شهر واحد",
  "text": "كل مساحة مرسومة بقدر عددها.",
  "say": "في شهر واحد، ست مئة وأربعون سقية، | لمئة وعشرين شجرة، | على يد خمسة وأربعين متطوعًا.",
  "data": {
    "pick": "العدد",
    "items": [
      {"value": "640", "label": "سقية", "tone": "info", "note": "نحو **21 سقية** كل يوم."},
      {"value": "120", "label": "شجرة", "tone": "good", "note": "لم تمت منها **شجرة واحدة**."},
      {"value": "45", "label": "متطوعًا", "tone": "accent", "note": "أصغرهم في **الثانية عشرة**، ومعه والده."}
    ]
  }
}
```

Another:

```json
{
  "id": "counts",
  "world": "counts",
  "title": "The first year in three numbers",
  "text": "Every area is drawn to scale.",
  "say": "Two thousand nine hundred flights. | Nearly all of them left on time, | and a hundred and twenty left late.",
  "data": {
    "pick": "The number",
    "items": [
      {"value": "2,900", "label": "flights", "tone": "brand", "note": "About **eight** a day."},
      {"value": "2,780", "label": "left on time", "tone": "good", "note": "That is **96%**."},
      {"value": "120", "label": "left late", "tone": "accent", "note": "Fog, mostly."}
    ]
  }
}
```

## bars

**Says:** amounts side by side, from zero; years or months as towers, long names as rows.
**Press:** another set of values, or replay.
**Moments in `say` (each `|`):** none: the bars rise together.
**Good to know:** Heights start at zero and are to scale. Long names, or more than six bars, lie down as rows by themselves. Give the one that matters to peak, and say it in the title. One set of bars has only a replay to press: give series (last year and this year, plan and result) whenever you have the numbers.

Fields of `data`:

- `bars`, list of 1 to 8 objects
  - `name` **needed**, text up to 18 letters
  - `value` **needed**, number
  - `label`, text up to 12 letters: the value as it is written, with its unit
  - `icon`, icon
  - `tone`, tone
- `series`, list of 2 to 4 objects; instead of bars: several sets for the same names
  - `name` **needed**, text up to 14 letters: its button
  - `note`, text up to 150 letters
  - `values` **needed**, list of 1 to 8 (number, or objects): the first set as objects with name and value; the next sets may be plain numbers in the same order
    - `name`, text up to 18 letters
    - `value` **needed**, number
    - `label`, text up to 12 letters
    - `icon`, icon
    - `tone`, tone
- `unit`, text up to 10 letters: written after every value; in Arabic give each bar its own label instead: 3 ساعات، 11 ساعة
- `units`, true or false; false: no unit on the plates
- `peak`: the number of the bar to colour brass, from 0; or a list of them
- `goal`, object: a line to reach, with its name on a plate
  - `value` **needed**, number
  - `name` **needed**, text up to 18 letters
  - `tone`, tone
- `form`, one of `towers` `rows`: chosen by itself
- `tone`, tone
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "bars",
  "world": "bars",
  "title": "عطش الصيف أربعة أضعاف الشتاء",
  "text": "ما تحتاجه الشجرة الواحدة من الماء كل أسبوع.",
  "say": "في الشتاء يكفي الشجرة عشرون لترًا في الأسبوع. وفي الصيف تحتاج ثمانين.",
  "data": {
    "unit": "لترًا",
    "peak": 2,
    "bars": [
      {"name": "الشتاء", "value": 20, "icon": "snowflake"},
      {"name": "الربيع", "value": 45, "icon": "flower-2"},
      {"name": "الصيف", "value": 80, "icon": "sun"},
      {"name": "الخريف", "value": 40, "icon": "leaf"}
    ]
  }
}
```

Another:

```json
{
  "id": "bars",
  "world": "bars",
  "title": "Rail wins below 200 km",
  "text": "Minutes from door to door.",
  "say": "Up to two hundred kilometres, the train wins. At four hundred, the plane does.",
  "data": {
    "pick": "The distance",
    "series": [
      {
        "name": "200 km",
        "note": "The **train** is 25 minutes faster.",
        "values": [
          {"name": "Train", "value": 95, "label": "95 min", "icon": "train-front"},
          {"name": "Plane", "value": 120, "label": "120 min", "icon": "plane"},
          {"name": "Car", "value": 140, "label": "140 min", "icon": "car"}
        ]
      },
      {
        "name": "400 km",
        "note": "Now the **plane** saves more than an hour.",
        "values": [{"value": 210, "label": "210 min"}, {"value": 140, "label": "140 min"}, {"value": 270, "label": "270 min"}]
      }
    ]
  }
}
```

## crowd

**Says:** out of so many (people, trees, houses, cars), how many: every figure is the same share.
**Press:** the groups.
**Moments in `say` (each `|`):** one for every group after the first.
**Good to know:** Say in text what one figure stands for: one traveller out of a hundred.

Fields of `data`:

- `groups` **needed**, list of 1 to 4 objects: counted from the reading side; what is left stays grey
  - `value` **needed**, number 0 to 1e6: how many figures, or the number to write when figures is given
  - `figures`, whole number 0 to 100: how many figures to colour, when value is not that
  - `label`, text up to 9 letters: the number as it is written
  - `name` **needed**, text up to 20 letters
  - `tone`, tone
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
- `figure`, one of `person` `tree` `house` `car` `box` `cube`: what stands there; default person. box is a parcel with a ribbon, cube is plain: litres, tonnes, money
- `total`, whole number 2 to 100: how many figures stand there; default 100
- `unit`, text up to 6 letters: after the number, such as %
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "crowd",
  "world": "crowd",
  "title": "ثلاث من كل عشر أشجار تموت عطشًا",
  "text": "كل شجرة هنا واحدة من مئة زُرعت العام الماضي.",
  "say": "من كل عشر أشجار تعيش سبع، | وتموت ثلاث قبل أن تكمل عامها الأول.",
  "data": {
    "figure": "tree",
    "pick": "حال الشجرة",
    "groups": [
      {"value": 70, "name": "عاشت", "tone": "good", "note": "**70 شجرة** أكملت عامها الأول."},
      {"value": 30, "name": "ماتت عطشًا", "button": "ماتت", "tone": "warn", "note": "**30 شجرة**، أكثرها في شهري يوليو وأغسطس."}
    ]
  }
}
```

Another:

```json
{
  "id": "crowd",
  "world": "crowd",
  "title": "Four in ten had never flown",
  "text": "Each figure is one traveller out of a hundred.",
  "say": "Forty had never flown before. | Sixty had.",
  "data": {
    "unit": "%",
    "pick": "The traveller",
    "groups": [
      {"value": 40, "name": "first flight", "tone": "accent", "note": "They look for **clear signs**."},
      {"value": 60, "name": "flown before", "tone": "info", "note": "They look for **the shortest line**."}
    ]
  }
}
```

## steps

**Says:** what happens first, next and last; or a cycle.
**Press:** the steps.
**Moments in `say` (each `|`):** one for every step after the first.
**Good to know:** Names of one or two words; the rest goes in note. For a timeline, number holds the year or the hour. The steps climb, which says more or further; for things of equal standing use cards or groups.

Fields of `data`:

- `steps` **needed**, list of 2 to 7 objects: in order
  - `name` **needed**, text up to 20 letters: one or two words
  - `icon`, icon
  - `number`, text up to 6 letters: instead of 1, 2, 3: a year, an hour
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `tone`, tone
- `loop`, true or false: the last leads to the first; they stand in a circle
- `numbers`, true or false; false: no numbers
- `tone`, tone
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "steps",
  "world": "steps",
  "title": "أربع خطوات في ربع ساعة",
  "text": "لا تحتاج خبرة. يكفي أن تصل في موعد الجولة.",
  "say": "املأ العربة، | وامسح رمز الشجرة، | ثم اسقها، | فتُسجَّل باسمك.",
  "data": {
    "steps": [
      {"name": "املأ العربة", "icon": "droplets", "note": "من صنبور المسجد، في **خمس دقائق**."},
      {"name": "امسح الرمز", "icon": "scan-line", "note": "على كل شجرة لوحة صغيرة فيها رمزها."},
      {"name": "اسقِ", "icon": "sprout", "note": "**20 لترًا** في الحوض، لا على الجذع."},
      {"name": "سجّل", "icon": "check", "note": "تظهر السقية باسمك في الحال."}
    ]
  }
}
```

Another:

```json
{
  "id": "steps",
  "world": "steps",
  "title": "From sofa to seat",
  "text": "Five steps, one hour.",
  "say": "Book, | take the bus, | scan, | board, | and take off.",
  "data": {
    "pick": "The step",
    "steps": [
      {"name": "Book", "icon": "smartphone", "note": "Two taps."},
      {"name": "Bus", "icon": "bus", "note": "Every ten minutes."},
      {"name": "Scan", "icon": "scan-line", "note": "No paper."},
      {"name": "Board", "icon": "door-open", "note": "Fifteen minutes before."},
      {"name": "Take off", "icon": "plane-takeoff", "note": "On the minute, 96 times in 100."}
    ]
  }
}
```

## list

**Says:** things to remember or to do, one under another, each with a line and a value.
**Press:** the rows.
**Moments in `say` (each `|`):** one for every row after the first.
**Good to know:** A title of two to four words, the reason in sub, a number in value.

Fields of `data`:

- `rows` **needed**, list of 2 to 7 objects: five or fewer read best
  - `title` **needed**, text up to 26 letters
  - `sub`, text up to 34 letters
  - `value`, text up to 10 letters: at the far end
  - `icon`, icon
  - `image`, picture
  - `who`, text up to 26 letters: a person, drawn as initials
  - `tone`, tone
  - `done`, true or false: a green tick
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
- `tone`, tone
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "list",
  "world": "list",
  "title": "أربع وصايا قبل الزراعة",
  "text": "تنقذ الشجرة في سنتها الأولى.",
  "say": "احفر أوسع من الجذر، | واسقِ قبل الغروب، | وغطِّ التربة، | واربطها إلى وتد.",
  "data": {
    "pick": "الوصية",
    "rows": [
      {
        "title": "احفر أوسع من الجذر",
        "sub": "ضعف عرضه على الأقل",
        "icon": "shovel",
        "button": "الحفرة",
        "note": "الجذر يحتاج تربة رخوة ليمتد."
      },
      {
        "title": "اسقِ قبل الغروب",
        "sub": "حين يبرد الهواء",
        "icon": "sunset",
        "value": "6 م",
        "button": "الموعد",
        "note": "في الظهيرة يتبخر الماء قبل أن يصل."
      },
      {"title": "غطِّ التربة", "sub": "بنشارة أو ورق يابس", "icon": "layers", "button": "الغطاء", "note": "الغطاء يحفظ الرطوبة."},
      {
        "title": "اربطها إلى وتد",
        "sub": "في السنة الأولى فقط",
        "icon": "grip-vertical",
        "button": "الوتد",
        "note": "ثم اتركها تقوى وحدها."
      }
    ]
  }
}
```

Another:

```json
{
  "id": "list",
  "world": "list",
  "title": "Four promises",
  "text": "We print them in every cabin.",
  "say": "We leave on time. | One price, and nothing added. | A person answers the phone. | And the cabin is quiet.",
  "data": {
    "pick": "The promise",
    "rows": [
      {
        "title": "We leave on time",
        "sub": "or the next trip is free",
        "icon": "clock",
        "value": "96%",
        "button": "Time",
        "note": "Measured at the doors, not at the runway."
      },
      {
        "title": "One price",
        "sub": "nothing added at the end",
        "icon": "tag",
        "button": "Price",
        "note": "Bag, seat and card fee are in it."
      },
      {
        "title": "A person answers",
        "sub": "within two minutes",
        "icon": "phone",
        "value": "2 min",
        "button": "People",
        "note": "From six in the morning to midnight."
      },
      {
        "title": "Quiet cabins",
        "sub": "no adverts, no sales",
        "icon": "volume-x",
        "button": "Quiet",
        "note": "Only the crew speaks, and only when it matters."
      }
    ]
  }
}
```

## cards

**Says:** two to six choices, ideas or offers of equal weight; each can have a back.
**Press:** a card turns over.
**Moments in `say` (each `|`):** none: the cards land together.
**Good to know:** back makes a card a question and its answer, a problem and its solution, a name and its price.

Fields of `data`:

- `cards` **needed**, list of 2 to 6 objects
  - `title`, text up to 24 letters: two or three words
  - `text`, text up to 60 letters: a short line
  - `icon`, icon
  - `number`, text up to 6 letters: instead of the icon
  - `image`, picture: instead of the icon
  - `back`, text up to 80 letters, or object: what is on its back
    - `title`, text up to 24 letters
    - `text`, text up to 80 letters
  - `tone`, tone
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
- `tone`, tone
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "cards",
  "world": "cards",
  "title": "ثلاث أشجار تحتمل صيفنا",
  "text": "المس بطاقة لترى كم تشرب.",
  "say": "السدر ظله واسع، والنخيل يحتمل الحر، والغاف لا يكاد يشرب.",
  "data": {
    "pick": "الشجرة",
    "cards": [
      {
        "title": "السدر",
        "text": "ظل واسع وثمر",
        "icon": "trees",
        "tone": "good",
        "back": {"title": "80 لترًا", "text": "في الأسبوع صيفًا"}
      },
      {
        "title": "النخيل",
        "text": "يحتمل الحر",
        "icon": "tree-palm",
        "tone": "accent",
        "back": {"title": "60 لترًا", "text": "في الأسبوع صيفًا"}
      },
      {
        "title": "الغاف",
        "text": "لا يكاد يشرب",
        "icon": "tree-deciduous",
        "tone": "info",
        "back": {"title": "20 لترًا", "text": "في الأسبوع صيفًا"}
      }
    ]
  }
}
```

Another:

```json
{
  "id": "cards",
  "world": "cards",
  "title": "Three fares, no small print",
  "text": "Touch one to see who it is for.",
  "say": "Light, Plus and Flex. Three fares, and no small print.",
  "data": {
    "pick": "The fare",
    "cards": [
      {
        "number": "39",
        "title": "Light",
        "text": "One small bag",
        "back": {"title": "For a day trip", "text": "Change it for ten euros"}
      },
      {
        "number": "59",
        "title": "Plus",
        "text": "A case and a seat",
        "tone": "accent",
        "back": {"title": "For most people", "text": "Change it once for free"}
      },
      {
        "number": "89",
        "title": "Flex",
        "text": "Change it any time",
        "tone": "violet",
        "back": {"title": "For work", "text": "Refunded until the doors close"}
      }
    ]
  }
}
```

## layers

**Says:** what lies under what: levels of a thing that come apart from the top down.
**Press:** the layers.
**Moments in `say` (each `|`):** none: the layers come apart together.
**Good to know:** The first is what people see; the last is what everything stands on.

Fields of `data`:

- `layers` **needed**, list of 2 to 6 objects: from the top one down
  - `name` **needed**, text up to 22 letters
  - `icon`, icon
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `tone`, tone
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "layers",
  "world": "layers",
  "title": "سر الشجرة تحت الأرض",
  "text": "أربع طبقات تحفظ الماء حول الجذر.",
  "say": "نشارة تمنع التبخر، ثم تربة وسماد، ثم رمل يصرّف الزائد.",
  "data": {
    "pick": "الطبقة",
    "layers": [
      {"name": "نشارة الخشب", "icon": "layers", "tone": "accent", "button": "النشارة", "note": "تمنع التبخر، وتبرّد التربة."},
      {"name": "تربة وسماد", "icon": "sprout", "tone": "good", "button": "التربة", "note": "ثلثاها تربة، وثلثها سماد."},
      {"name": "رمل للتصريف", "icon": "droplets", "tone": "warn", "button": "الرمل", "note": "يصرّف الماء الزائد عن الجذر."},
      {"name": "أرض الشارع", "icon": "mountain", "tone": "grey", "button": "الأرض", "note": "تُفكَّك قبل الزراعة."}
    ]
  }
}
```

Another:

```json
{
  "id": "layers",
  "world": "layers",
  "title": "What a ticket pays for",
  "text": "From the top down.",
  "say": "The aircraft, the fuel, the airports, the crew, and a little profit on top.",
  "data": {
    "pick": "The cost",
    "layers": [
      {"name": "Profit", "icon": "coins", "tone": "accent", "note": "**1 euro** in twenty."},
      {"name": "Crew and care", "icon": "users", "tone": "info", "button": "Crew", "note": "**6 euros** in twenty."},
      {"name": "Airports", "icon": "building-2", "tone": "violet", "note": "**4 euros** in twenty."},
      {"name": "Fuel", "icon": "fuel", "tone": "bad", "note": "**5 euros** in twenty."},
      {"name": "The aircraft", "icon": "plane", "tone": "grey", "button": "Aircraft", "note": "**4 euros** in twenty."}
    ]
  }
}
```

## hub

**Says:** one thing in the middle and what is joined to it.
**Press:** the things round it.
**Moments in `say` (each `|`):** none; with follow, one for every link after the first.
**Good to know:** Names of one word. flow: in for what feeds the middle, out for what it feeds.

Fields of `data`:

- `center` **needed**, object: the thing in the middle
  - `name`, text up to 16 letters
  - `icon`, icon
  - `image`, picture
- `links` **needed**, list of 2 to 7 objects: what is round it
  - `name` **needed**, text up to 16 letters
  - `icon`, icon
  - `image`, picture
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `tone`, tone
- `flow`, one of `out` `in` `both`: which way the light runs
- `follow`, true or false: they come one at a time, with the voice
- `pick`, text up to 20 letters

Example:

```json
{
  "id": "hub",
  "world": "hub",
  "title": "شجرة واحدة ينتفع بها خمسة",
  "text": "المس كل واحد لترى نصيبه.",
  "say": "ظل للمارّة، وعش للطيور، وهواء أنقى للحي كله.",
  "data": {
    "pick": "من ينتفع",
    "flow": "out",
    "center": {"name": "الشجرة", "icon": "tree-deciduous"},
    "links": [
      {"name": "المارّة", "icon": "footprints", "note": "ظل في الظهيرة."},
      {"name": "الطيور", "icon": "bird", "tone": "info", "note": "عش وثمر."},
      {"name": "الهواء", "icon": "wind", "tone": "violet", "note": "غبار أقل."},
      {"name": "التربة", "icon": "sprout", "tone": "good", "note": "جذور تمسكها."},
      {"name": "الجيران", "icon": "house", "tone": "accent", "note": "جدار أبرد في الصيف."}
    ]
  }
}
```

Another:

```json
{
  "id": "hub",
  "world": "hub",
  "title": "One base, six towns",
  "text": "Every crew sleeps at home.",
  "say": "From Leeds to six towns, and every crew sleeps at home.",
  "data": {
    "pick": "The town",
    "flow": "both",
    "center": {"name": "Leeds", "icon": "plane"},
    "links": [
      {"name": "Cork", "icon": "map-pin", "note": "Three a day."},
      {"name": "Bergen", "icon": "map-pin", "tone": "info", "note": "One a day."},
      {"name": "Ghent", "icon": "map-pin", "tone": "violet", "note": "One a day."},
      {"name": "Lyon", "icon": "map-pin", "tone": "accent", "note": "One a day."},
      {"name": "Aarhus", "icon": "map-pin", "tone": "rose", "note": "One a day."},
      {"name": "Derry", "icon": "map-pin", "tone": "good", "note": "Opens in May."}
    ]
  }
}
```

## pages

**Says:** something printed: a report, a form, a letter, up to three.
**Press:** the pages.
**Moments in `say` (each `|`):** one: the pages fan out and the badges land.
**Good to know:** Pictures of the real pages are best. Without them a clean page is drawn from words, with numbers, bars, a table or paragraphs.

Fields of `data`:

- `pages` **needed**, list of 1 to 3 objects
  - `image`, picture: a picture of the real page, upright (A4)
  - `name`, text up to 14 letters: its button
  - `note`, text up to 150 letters
  - `org`, text up to 40 letters: without a picture, a clean page is drawn from these words
  - `title`, text up to 44 letters: heading of the page
  - `sub`, text up to 60 letters: line under it
  - `tone`, tone
  - `stats`, list of 1 to 4 objects: large numbers
    - `value` **needed**, text up to 8 letters
    - `label` **needed**, text up to 16 letters
  - `bars`, list of 2 to 12 objects: a small chart
    - `name`, text up to 8 letters
    - `value` **needed**, number
  - `peak`, whole number 0 to 11: the bar to colour brass, from 0
  - `rows`; a table: a list of rows, the first is the heading
  - `text`, list of 1 to 6 (text up to 400 letters): paragraphs
- `badges`, list of 1 to 3 (text up to 7 letters, or objects); small words that land on the page: PDF, Excel
  - `text` **needed**, text up to 7 letters
  - `tone`, tone
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "pages",
  "world": "pages",
  "title": "تقرير من صفحة واحدة كل شهر",
  "text": "فيه ما سُقي، وما ينتظر السقي.",
  "say": "تقرير كل شهر، | تطبعه أو ترسله.",
  "data": {
    "pick": "الصفحة",
    "pages": [
      {
        "name": "الملخص",
        "org": "مبادرة سقيا",
        "title": "تقرير الشهر الأول",
        "sub": "حي الياسمين",
        "stats": [{"value": "640", "label": "سقية"}, {"value": "120", "label": "شجرة"}, {"value": "45", "label": "متطوعًا"}],
        "bars": [{"name": "1", "value": 120}, {"name": "2", "value": 150}, {"name": "3", "value": 170}, {"name": "4", "value": 200}]
      },
      {
        "name": "الأشجار",
        "title": "قائمة الأشجار",
        "rows": [
          ["الشجرة", "الموقع", "الحال"],
          ["سدرة", "المدرسة", "جيدة"],
          ["نخلة", "المسجد", "جيدة"],
          ["غافة", "الحديقة", "تحتاج سقيًا"]
        ]
      }
    ],
    "badges": ["PDF", {"text": "Excel", "tone": "good"}]
  }
}
```

Another:

```json
{
  "id": "pages",
  "world": "pages",
  "title": "One page for the regulator",
  "text": "The same numbers our crews see.",
  "say": "One page for the regulator, | with the same numbers our crews see.",
  "data": {
    "pick": "The page",
    "pages": [
      {
        "name": "Summary",
        "org": "Bluebird",
        "title": "Safety summary",
        "sub": "First quarter",
        "stats": [{"value": "0", "label": "incidents"}, {"value": "724", "label": "flights"}, {"value": "98%", "label": "checks on time"}],
        "text": ["All aircraft passed the winter inspection.", "Two crews were retrained in March."]
      },
      {
        "name": "Inspections",
        "title": "Inspections",
        "rows": [["Aircraft", "Date", "Result"], ["BB-1", "4 Jan", "Passed"], ["BB-2", "9 Feb", "Passed"], ["BB-3", "2 Mar", "Passed"]]
      }
    ],
    "badges": ["PDF"]
  }
}
```

## exhibit

**Says:** one picture, certificate, or saying to look at; the viewer can type a name on it.
**Press:** the pictures, or typing.
**Moments in `say` (each `|`):** one: a chime, a good place for the name.
**Good to know:** With input the viewers type their own name on it: a good end for a course.

Fields of `data`:

- `image`, picture: the picture
- `quote`, text up to 160 letters: a saying, instead of a picture
- `title`, text up to 30 letters: a certificate or announcement drawn from words
- `org`, text up to 40 letters: small words at the top
- `name`, text up to 34 letters: whose it is, or who said it
- `line`, text up to 60 letters: what it is for, over the name
- `reason`, text up to 90 letters: a sentence under the name
- `date`, text up to 24 letters: at one foot
- `sign`, text up to 28 letters: at the other foot
- `icon`, icon: over the title
- `pictures`, list of 2 to 5 objects: several, one behind another
  - `image`, picture
  - `quote`, text up to 160 letters
  - `title`, text up to 30 letters
  - `org`, text up to 40 letters
  - `name`, text up to 34 letters
  - `line`, text up to 60 letters
  - `reason`, text up to 90 letters
  - `date`, text up to 24 letters
  - `sign`, text up to 28 letters
  - `icon`, icon
  - `note`, text up to 150 letters
- `input`, object: a field whose words appear on the picture; with a certificate drawn from words, label and placeholder are enough
  - `label` **needed**, text up to 30 letters: for screen readers
  - `placeholder` **needed**, text up to 30 letters: grey words in the empty field
  - `value`, text up to 30 letters: words on the picture before anybody types
  - `x`, number 0 to 1: where on the picture, from the left
  - `y`, number 0 to 1: and from the top
  - `size`, number 0 to .3: height of the letters, as a share of the picture
  - `max`, number 0 to 1: widest it may be
  - `letters`, whole number 1 to 60: how many can be typed
  - `color`: #hex
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "exhibit",
  "world": "exhibit",
  "title": "لكل متطوع شهادة باسمه",
  "text": "اكتب اسمك، وانظر إلى الشهادة.",
  "say": "ولكل متطوع، | شهادة باسمه.",
  "data": {
    "title": "شهادة شكر",
    "org": "مبادرة سقيا",
    "name": "نورة سعد",
    "line": "سقت 60 شجرة في شهر واحد",
    "date": "يناير 2027",
    "sign": "منسق المبادرة",
    "icon": "sprout",
    "input": {"label": "الاسم على الشهادة", "placeholder": "نورة سعد"}
  }
}
```

Another:

```json
{
  "id": "exhibit",
  "world": "exhibit",
  "title": "What travellers write",
  "text": "Left on a napkin in seat 12A.",
  "say": "Someone left this on a napkin, | in seat twelve A.",
  "data": {"quote": "I had breakfast at home and lunch with my mother.", "name": "Ann, Leeds"}
}
```

## photos

**Says:** real photographs laid over a wall of tiles.
**Press:** another photograph, all tiles turn over.
**Moments in `say` (each `|`):** none.
**Good to know:** Real photographs of one shape, 1200 px wide or more. The same view before and after is the strongest pair.

Fields of `data`:

- `photos` **needed**, list of 1 to 6 objects: all shown in the shape of the first
  - `image` **needed**, picture
  - `name`, text up to 22 letters: written under it
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `contain`, true or false: show all of it, with borders
  - `top`, number 0 to 1: which part shows, 0 = top
- `ratio`, number .62 to 2: width ÷ height
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

Example:

```json
{
  "id": "photos",
  "world": "photos",
  "title": "الشارع قبل السقي وبعده",
  "text": "المس الصورة الثانية.",
  "say": "هكذا كان الشارع، وهكذا نريده.",
  "data": {
    "pick": "الصورة",
    "ratio": 1.3333,
    "photos": [
      {"image": "images/street-before.svg", "name": "قبل", "note": "رسم توضيحي لشارع بلا سقي."},
      {"image": "images/street-after.svg", "name": "بعد", "note": "رسم توضيحي للشارع نفسه بعد سنوات من السقي."}
    ]
  }
}
```

Another:

```json
{
  "id": "photos",
  "world": "photos",
  "title": "The road we replace",
  "text": "Touch the second picture.",
  "say": "This is the road. And this is the view.",
  "data": {
    "pick": "The picture",
    "ratio": 1.3333,
    "photos": [
      {"image": "images/road.svg", "name": "The road", "note": "An illustration: four hours of it."},
      {"image": "images/view.svg", "name": "The view", "note": "An illustration: one hour, from seat 12A."}
    ]
  }
}
```

## model

**Says:** anything else: build the thing itself from ready things and simple shapes, with its parts named.
**Press:** the parts.
**Moments in `say` (each `|`):** none; with follow, one for every part after the first.
**Good to know:** Read references/model.md before giving numbers. With arrange: row, ready things need no numbers at all.

Fields of `data`:

- `parts` **needed**, list of 1 to 9 objects: what it is made of, each with its own name
  - `name`, text up to 16 letters: its plate and its button
  - `icon`, icon
  - `note`, text up to 150 letters
  - `button`, text up to 14 letters
  - `tone`, tone
  - `color`: colour of its tiles, when it is not the tone
  - `thing`, the name of a ready thing, listed below
  - `shapes`, list of 1 to 60 objects: what it is made of
    - `box`: [x, y, z] the middle of its underside
    - `size`; box: [width, depth, height]. icon and text: width
    - `cylinder`: [x, y, z]
    - `cone`: [x, y, z]
    - `ball`: [x, y, z]
    - `wheel`: [x, y, z] a standing round
    - `ring`: [x, y, z] an open round
    - `line`: [[x, y, z], …] a path
    - `thing`, the name of a ready thing, listed below
    - `icon`, icon: any icon, laid in tiles
    - `text`, text up to 8 letters: a word, laid in tiles
    - `at`: where a thing, icon or word stands
    - `r`, number 0 to 40: radius
    - `h`, number 0 to 60: height
    - `w`, number 0 to 20: width of a ring or a wheel
    - `top`, number 0 to 40: radius at the top of a cone
    - `round`, true or false; cone: a dome
    - `curve`, true or false; line: smooth
    - `thin`, true or false; line: gets thinner
    - `flat`, number 0 to 20; line: height of its tiles
    - `step`, number 0 to 20; line: length of its tiles
    - `stand`, true or false: ring, icon, word: upright
    - `solid`, true or false; icon: filled
    - `cols`, whole number 8 to 48: icon, word: how many tiles wide
    - `turn`, number -360 to 360: degrees, seen from above
    - `tilt`, number -180 to 180: degrees, leaning back when negative
    - `lean`, number -180 to 180: degrees, to the side
    - `color`: a colour name or #hex
    - `glow`, number 0 to 3: gives light
    - `metal`: true, or 0 to 1
    - `rough`, number 0 to 1: 0 shines, 1 is dull
    - `cut`: false = one piece; a number = size of its tiles; [a, b, c] = tiles each way
    - `repeat`, object: the same again
      - `n` **needed**, whole number 1 to 60: how many
      - `step`: [dx, dy, dz] between them
      - `around`: [x, y] turning about an upright line
      - `about`: [x, y, z] turning like a wheel facing the viewer
      - `angle`, number -360 to 360: how far round, default 360
    - `still`, true or false: a windmill that does not turn
  - `at`: [x, y, z] where it stands
  - `size`, number .1 to 6: 1 is as made
  - `turn`, number -360 to 360: degrees, seen from above
  - `spin`: degrees a second, or {speed, axis: "x"|"y"|"z", about: [x, y, z]}
  - `float`, true or false: goes up and down slowly
  - `still`, true or false: a windmill that does not turn
  - `label`: [x, y, z] the middle of its plate, counted from "at" of the part, when the place it finds is not good
- `arrange`, one of `row`: the parts are sized and set side by side by themselves; no numbers needed
- `arrows`, true or false; with row: arrows from each to the next
- `view`, one of `front` `corner` `top`: where we look from
- `labels`, true or false; false: the names show only when chosen (so it is with more than 7 parts, or 4 on a phone)
- `follow`, true or false: the parts are named one at a time, with the voice; the last name stays
- `size`, number .2 to 4: of the whole model; the camera follows anyway
- `door`: [x, y, z] of the stone the next slide opens on
- `tone`, tone
- `pick`, text up to 20 letters
- `again`, text up to 24 letters

**Ready things:** tree, palm, plant, house, building, mosque, factory, car, truck, plane, ship, rocket, person, book, laptop, phone, screen, server, package, coins, battery, bulb, sun, moon, cloud, windmill, solar, drop, gear, flask, cup, globe, mountain, flag, fire, gift. `references/things.jpg` shows them.

**Colours by name:** brand, good, warn, bad, info, violet, rose, accent, grey, ink, white, cream, paper, sand, wood, skin, metal, glass, light, green, orange, black, purple, pink, yellow, brown, sky, amber, red, blue, gold, brass, mint, leaf, night, deep, em, emL, porc, main.

Example:

```json
{
  "id": "model",
  "world": "model",
  "title": "عربة واحدة تسقي شارعًا كاملًا",
  "text": "يملؤها متطوعان من المسجد، ويمرّان بها على الأشجار بعد العصر.",
  "say": "عربة واحدة، فيها مئتا لتر، تسقي شارعًا كاملًا.",
  "data": {
    "pick": "أجزاء العربة",
    "parts": [
      {
        "name": "الخزان",
        "icon": "droplets",
        "tone": "info",
        "note": "**200 لتر**، تكفي عشر أشجار في الجولة.",
        "shapes": [{"box": [6, 2, 4.2], "size": [17, 10, 8.4]}, {"cylinder": [6, 2, 12.6], "r": 2.2, "h": 1.2, "color": "metal"}]
      },
      {
        "name": "العجلات",
        "tone": "grey",
        "label": [17.5, -9, 4],
        "note": "**أربع عجلات** عريضة لا تغوص في الرمل.",
        "shapes": [
          {"box": [6, 2, 3], "size": [20, 10.6, 1.2], "color": "metal"},
          {"wheel": [-0.5, -4.4, 0], "r": 2.7, "w": 1.6, "color": "black"},
          {"wheel": [12.5, -4.4, 0], "r": 2.7, "w": 1.6, "color": "black"},
          {"wheel": [-0.5, 8.4, 0], "r": 2.7, "w": 1.6, "color": "black"},
          {"wheel": [12.5, 8.4, 0], "r": 2.7, "w": 1.6, "color": "black"},
          {"line": [[16, 2, 3.6], [20, 2, 5], [23, 2, 9.6]], "r": 0.5, "color": "metal"},
          {"line": [[23, -2, 9.6], [23, 6, 9.6]], "r": 0.5, "color": "brand"}
        ]
      },
      {
        "name": "الخرطوم",
        "tone": "accent",
        "note": "**12 مترًا**، يصل إلى الشجرة من غير تحريك العربة.",
        "shapes": [{"line": [[-2.4, 2, 6], [-6, 1, 5], [-8.6, -2, 0.7], [-13, -5, 0.7], [-18, -3, 0.7]], "r": 0.55, "curve": true}]
      },
      {
        "name": "الأشجار",
        "tone": "good",
        "note": "لكل شجرة حوض حولها يحفظ الماء.",
        "shapes": [
          {"thing": "tree", "at": [-21, 1, 0], "size": 1.15},
          {"thing": "tree", "at": [-15, 11, 0]},
          {"thing": "palm", "at": [-27, 10, 0]}
        ]
      }
    ]
  }
}
```

Another:

```json
{
  "id": "model",
  "world": "model",
  "title": "What stands at the gate",
  "text": "Touch a part to hear why it is there.",
  "say": "The bus, the gate, and the aircraft.",
  "data": {
    "pick": "The part",
    "arrange": "row",
    "arrows": true,
    "parts": [
      {"name": "Bus", "thing": "truck", "note": "Every ten minutes."},
      {"name": "Gate", "thing": "building", "tone": "info", "note": "One gate, so nobody runs."},
      {"name": "Aircraft", "thing": "plane", "tone": "accent", "note": "Fifty seats."},
      {"name": "Sky", "thing": "cloud", "tone": "grey", "note": "An hour of it."}
    ]
  }
}
```

