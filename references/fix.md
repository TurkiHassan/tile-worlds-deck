# What to do for each message

Every message names the slide and the thing. Fix in `deck.json`, never in the built file. `STOP` means the script could not go on, and says why.

## The build

| Message | Do this |
|---|---|
| `is not valid JSON near line N` | look at that line and the one before it: a comma too many or too few, or `"` inside a text (use « ») |
| `does not know "x"` | the field has another name or belongs elsewhere; the message lists the ones it knows |
| `needs "x"` | add it |
| `there is no icon "x"` | take one of its suggestions, or `find.mjs <word>` |
| `no picture at "x"` | the path starts from the folder of `deck.json`; mind capital letters |
| `has N letters; M fit` | fewer words; the rest goes to `note` or `text` |
| `N letters, M fit well` (note) | allowed; shorten it if the check says it is small |
| `has N; a to b fit` | join two, drop the least, or make two slides |
| `still holds the example words` | write your own in that slide, then delete `"sample"` |
| `needs exactly one of: …` | keep one of these fields and delete the others |
| `Arabic needs another form` | give every bar a `label` with the counted noun in its right form |
| `The sound was made for other slides` / `changed after the sound was made` | `sound.mjs` again, then build |

## The check: words of the slide

| Message | Do this |
|---|---|
| `the words are taller than the window` · `run into the buttons` · `take N% of the window` | shorten `text` first, then the names of the choices (`button`, `short`), then `title` |
| `a word or a button is wider than the window` | a shorter `button` |
| `the title takes N lines` | 34 letters or fewer |
| `hard to read on what lies behind` · `stands out little` | leave `floor` and `place` out; or choose a lighter or darker `floor` |
| `N% of the world lies behind the words` | shorten `text` |

## The check: the world

| Message | Do this |
|---|---|
| `cuts "x" on a slab` · `is cut` | fewer things, or shorter names |
| `the words of the slide lie over "x"` | shorten `text` and `title` |
| `too small to read` · `small letters` · `had to be made smaller` | shorter words on the slab, or fewer things; a long line belongs in `note` |
| `the sound was made before the last changes` | `sound.mjs`, then build and check |
| `something covers part of "x"` · `is hidden` | shorter names; in `model`, move the part or give it a `label` |
| `almost nothing is seen` | `data` is empty or its values are zero |
| `needs N tiles and there are M` | see "Tiles" in `model.md` |
| `goes under the floor` · `hangs in the air` | `z` is the underside; set it to the top of what is below |
| `nothing on this slide can be touched` | give parts a `name` and a `note`, or `cards` a `back` |
| `pressing "x" changes nothing` | the choice has no `note` and nothing else that changes |

## The check: the deck

| Message | Do this |
|---|---|
| `has no sound yet` | make it, or leave it if no sound was asked for |
| `has words to be said, but nothing is heard` | the recording is silent or is another file |
| `the page reports an error` | not from your words, if the build passed. Take slides away until it stops, and report which `data` brings it |
| `a frame takes N ms` | this machine is slow; the page lowers its resolution by itself |

**When a `look` may stay:** on one odd window only (`[phone on its side]`), or for words that also stand elsewhere on the slide. Everything on the computer and the phone is worth fixing. After three rounds on the same line, stop shortening: the world is wrong for that content. Choose another.
