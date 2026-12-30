# Woodcut channel

- `characters/quincy.js`: Quincy, the host of every video. Always import from here; never redesign per film.
  Trademarks: question-mark curl, yellow scarf, teal skin, raspberry coat, no ink outline. Keep teal/pink out of the sets.
- `characters/emu.js`: deadpan emu (recurring gag, optional).
- `engine/`: the woodcut-story-animation skill's engine plus small hooks (`drawHair/drawCoat/drawTails/drawNeck`) for Quincy.
- `films/<name>.script.txt` -> `voice/make_voice.py` -> `<name>.voice.wav` + `<name>.timing.json` -> `<name>.js` -> MP4.

## Setup
    cd engine && npm install
    pip install kokoro-onnx soundfile      # voice, Python 3
    # KOKORO_DIR: kokoro.onnx + voices.bin, from github.com/thewh1teagle/kokoro-onnx releases, tag model-files-v1.0
    #   (kokoro-v1.0.onnx, voices-v1.0.bin; rename them)

## Make a film
    KOKORO_DIR=... VOICE=am_michael python voice/make_voice.py films/x.script.txt
    node engine/render.js films/x.js --sheet 10          # look first
    node engine/render.js films/x.js --out films/x.mp4

`voice/voice-options.mp3`: One = am_michael (default), Two = bm_george, Three = am_puck.

## Facts in meet-quincy
Emu War, Nov-Dec 1932: about 20,000 emus; 9,860 rounds and 986 kills are Major Meredith's own claim.
https://en.wikipedia.org/wiki/Emu_War , https://www.nationalgeographic.com/history/article/australian-emu-war-history
"The birds won" is the popular verdict; the invoice's other lines are jokes.

## Making a long film with voice, score and effects

Example: `films/phone1975` ("Could You Build a Working Smartphone in 1975?", 14 min, 153 shots).
Second film: `films/internet1990` ("Could You Become a Millionaire in 1990 Knowing Only One Thing: The Internet?", 14 min, 147 shots). Same steps, with its folder name.

1. `script.txt` -> `voice/make_film_voice.py` -> `voice.wav` + `timing.json` (the frame of every spoken word).
2. Shots live in `c0.js` ... `c12.js`; `w('word')` gives the frame a word is spoken, so pictures and effects land on it.
3. `node sound/export_cues.mjs films/phone1975`, then `python sound/make_audio.py films/phone1975` -> `mix.wav`. `score.json` says which music plays from which shot. All music and effects are synthesized, no samples. (`voice.mp3` is the committed copy of the narration; convert it to `voice.wav` first.)
4. `node engine/render.js films/phone1975/film.js --out film.mp4`. Add `--only shot1,shot2` to redo some shots.
5. `node films/phone1975/thumb.js` -> `thumbnail.png`; `youtube.md` has the description, chapters and sources.
