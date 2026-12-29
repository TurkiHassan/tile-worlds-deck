# Sound

`sound.mjs` makes three things from the words in `say`: the voice, laid in time; music composed for this deck, whose sections change with the slides; and the sound of the tiles, at the moment each one lands. It also gives every slide its length and every `|` its moment. The first button of the page then plays the whole deck by itself.

## Steps

1. Finish the deck first. The sound is made for these words and these slides; after a change the build says that it is old.
2. `node SKILL/scripts/sound.mjs my-deck --lines` prints each slide's id and its line.
3. Put one recording for each slide in `my-deck/voice/`, named by the id: `voice/thirst.wav` (or mp3, m4a, aiff, flac, ogg). Silence at the ends is cut, and loudness is evened out.
4. `node SKILL/scripts/sound.mjs my-deck`, then `build.mjs`, then `check.mjs`.

It needs `ffmpeg` (on a Mac it can do without), and Python with numpy and scipy, or `uv`, which brings them. `doctor.mjs` says what is missing. `--no-voice` makes music and effects alone, `--no-music` voice and effects.

## The voice

From worst to best: the computer's own voice (a draft), a speech service, a person. When there is no recording the computer's voice is used, and the script says so; **tell the person, and do not present it as finished.**

With a speech service: make each slide's line as its own file; one voice and one setting for all; send the line without `|` and `**`. For Arabic, add the vowel marks where a word could be read two ways, listen to every file, and correct wrong endings by rewording. If another skill for Arabic voice-over is installed, use it for this step and bring its files here. Check that the licence of the voice allows the use the deck is meant for: some free voices forbid commercial use.

## Pace

4 to 8 seconds for a slide; the script warns above 11. A deck of ten slides lasts 60 to 80 seconds with a person's voice, about 100 with the computer's. If it drags, cut words; do not speed the voice up. The table it prints shows, for each slide, when it starts, how long the voice is, and the time of each moment. A moment that comes too early or late: move the `|`, or leave a short rest there in the recording, since moments go to the nearest rest.
