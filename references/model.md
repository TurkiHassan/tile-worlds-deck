# Building an object: the `model` world

`model` shows the thing itself, with its parts named. There are three ways, from easy to free. Take the first that says your title.

## 1. Ready things in a row: no numbers

```json
{"world": "model", "data": {"arrange": "row", "arrows": true, "parts": [
  {"name": "المصنع", "thing": "factory", "note": "…"},
  {"name": "الشاحنة", "thing": "truck", "note": "…"},
  {"name": "البيت", "thing": "house", "note": "…"}]}}
```

They are sized and spaced by themselves: up to three side by side, four or more in two rows, two columns on a phone. Three are clearest. Good for a journey, a chain, a comparison of kinds. `arrows` joins them in order with three brass tiles that light up one after another; they have no heads, so the names must make the order clear.

Ready things, with width × depth × height (`things.jpg` shows them):

| | | | |
|---|---|---|---|
| `tree` 6×6×10 | `palm` 11×11×11 | `plant` 5×5×6 | `house` 10×8×10 |
| `building` 9×8×16 | `mosque` 17×9×17 | `factory` 18×8×18 | `car` 9×5×5 |
| `truck` 13×5×7 | `plane` 15×17×5 | `ship` 16×5×8 | `rocket` 8×8×15 |
| `person` 3×2×7 | `book` 10×7×2 | `laptop` 11×9×8 | `phone` 5×3×10 |
| `screen` 12×3×9 | `server` 6×5×11 | `package` 6×6×5 | `coins` 9×8×5 |
| `battery` 5×5×11 | `bulb` 7×7×8 | `sun` 13×7×13 | `moon` 7×7×7 |
| `cloud` 10×6×6 | `windmill` 12×3×20 | `solar` 10×5×5 | `drop` 6×6×9 |
| `gear` 11×11×2 | `flask` 7×7×8 | `cup` 7×5×4 | `globe` 10×9×9 |
| `mountain` 14×14×11 | `flag` 7×1×12 | `fire` 5×5×6 | `gift` 7×7×9 |

`plane` flies at height 3 and `cloud` at 6; the others stand on the floor. Not on the list? `{"icon": "…"}` as a shape lays any of the 1,994 icons in tiles, standing up.

## 2. Ready things set out as a scene

Give each part `at: [x, y, z]`, and if needed `size` and `turn`. Now the numbers below apply.

## 3. Shapes

```
          z up
          |   y  away from the viewer
          |  /
          | /
          +------- x  to the right        [0, 0, 0] is the middle of the floor
```

- One floor tile is 3.4. A person is 7 high. **Make the whole model 30 to 50 wide**; the camera frames it at any size, but tiles look right at this one.
- **`z` is the underside of a shape, never its middle.** A box of height 5 on the floor has z 0; what stands on it has z 5. This holds for balls and wheels too. Only `line` is different: its points run through the *middle* of the pipe, so a pipe lying on the floor has z = `r`.
- The viewer stands at negative y, so the front of a thing is its smallest y: a door on a box 8 deep is at y −4.1.
- `at` of a part moves all its shapes together.

| Shape | Needs | Also |
|---|---|---|
| `box: [x,y,z]` | `size: [width, depth, height]` | `cut` |
| `cylinder: [x,y,z]` | `r`, `h` | |
| `cone: [x,y,z]` | `r` (below), `top` (above), `h` | `round`: a dome |
| `ball: [x,y,z]` | `r` | |
| `wheel: [x,y,z]` | `r`, `w` | stands upright, facing the viewer |
| `ring: [x,y,z]` | `r` (to the middle of its band), `w`, `h` | `stand` |
| `line: [[x,y,z], …]` | `r` | `curve`, `thin`, `flat`: pipes, cables, roads, arms |
| `thing`, `icon`, `text` | `at`, `size` | `stand: false` lays an icon or a word flat |

Any shape also takes `turn` (from above), `tilt` (negative leans back), `lean` (to the side), `color`, `glow`, `metal`, and `repeat`:

```json
{"box": [-6, 0, 0], "size": [2, 2, 8], "repeat": {"n": 5, "step": [3, 0, 0]}}
{"box": [5, 0, 0], "size": [2, 1, 4], "repeat": {"n": 8, "around": [0, 0]}}
{"box": [0, -2, 13], "size": [1, 0.4, 6], "repeat": {"n": 3, "about": [0, 0, 13]}}
```

**A cylinder lying down** (a tank, a pipe, a motor) is a `wheel` with a large `w`, its length. It points away from the viewer; `turn: 90` lays it along x:

```json
{"wheel": [0, 0, 1], "r": 3, "w": 16, "turn": 90}
```

`step` makes a row, `around` a circle on the floor, `about` a wheel facing the viewer.

**Colours:** a part takes `tone`; a shape takes `color`: `main` (the part's own), a tone, or `white cream paper sand wood skin metal glass light green orange black purple pink yellow brown sky red blue gold ink`, or `#hex`. Tiles are lighter than the plate with the name on it; when a tone comes out wrong on an object, give the shape a `#hex`. Two or three colours for a part; the same material keeps the same colour in the whole model.

**Tiles.** A model has 1,519. A box is cut into tiles of about 3.1; a ball of radius 3 takes 74, a cylinder of radius 6 up to 90 a layer. If `check` says there are too many: a larger `cut`, `"cut": false` for small details, smaller balls. If a large box looks like one block: `"cut": 2`.

## How to build one well

1. Write the parts first, as names someone would learn: 3 to 6. Everything the viewer sees belongs to one of them.
2. Start with the largest box or cylinder. Set the others on it: *x of the part, y of the part, top of the one below*.
3. Shapes that touch must overlap by about 0.2, or a crack shows.
4. Add only the details by which people know the thing: the wheels, the handle, the door, the dome. Three are enough.
5. Build, then look at `check/computer/NN-id.jpg`. Correct one thing at a time.

`view`: `corner` for things with depth, `front` for a face, `top` for a plan; the default lies between. A name plate that covers something: give the part `label: [x, y, z]`, the *middle* of the plate counted from the part's own `at`; 4 or more above the floor. `spin` (degrees a second) for what turns, `float` for what flies. `follow: true` names the parts one by one with the voice; write a `|` for each after the first.

A finished one to read: the cart in `examples/saqya/deck.json`, slide `cart`.
