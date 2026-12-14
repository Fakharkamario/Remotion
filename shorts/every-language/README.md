# Episode 2: What If You Understood Every Language in the World?

**6:56 · 1920x1080 · 30 fps · 49 shots**

- **Composition:** `EveryLanguage` in `src/Root.tsx`. Render with `--props='{"mix":true}'` for the final mix.
- **Thumbnail:** `EveryLanguageThumb`.
- **Script:** `SCRIPT.md`. The source is `voice/lines.json`.

## What's new compared with the run-faster pilot

### "2.5D" look (`src/videos/lang/kit/paint.tsx`)
- **Gradient registry.** `lit()`, `ball()`, `vert()`, `glow()` register gradients so that any shape gets:
  - key light from the top-left;
  - cool shadows and warm highlights.
- **Outlines** are a deep shade of each fill's own hue, instead of flat black.
- **Depth of field:** far layers are blurred with `blurId()`, and close foreground objects are blurred too.
- **Light and atmosphere:**
  - window light shafts, dust motes and bokeh;
  - a vignette and colour grade on every shot (`Grade`).

### Shaded character rig (`kit/Person.tsx`)
- Cylinder-shaded limbs, glossy anime-style eyes, hair sheen and optional rim light.
- 16 expressions and 16 hair styles.
- New clothes: pajamas, coats, dresses and so on.

### Translation bubble (`kit/Fx.tsx` → `TBubble`)
This is the episode's signature effect:
1. Foreign text appears first.
2. A golden shimmer sweeps across it.
3. The English line slides in underneath, with a matching "shimmer" sound.

`Understand` (in `shared.tsx`) is the hero's "power" effect: glyphs from many scripts spiral into the head.

### Voices
- Kokoro TTS reads each foreign line in its own language: Italian, Hindi, French and Spanish, each checked with Whisper.
- The cat is a slowed-down British voice.

## Pipeline
```bash
T=<dir with kokoro-v1.0.onnx + voices-v1.0.bin>
python3 shorts/every-language/voice/make_voice.py $T/kokoro-v1.0.onnx $T/voices-v1.0.bin   # voice.wav + timing.json
python3 scripts/lang_fontsample.py           # collects every non-Latin character so the Noto subsets load before render
python3 shorts/every-language/audio/make_audio.py
ffmpeg -i public/lang/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/lang/mix.wav # mix.wav is not committed (77 MB); rebuild it with these two lines
node scripts/lang-sheet.mjs out/lang/sheet auto 0.5 [shotIds]   # 3 stills per shot (needs out/lang/shots.json)
python3 scripts/runfast_contact.py out/lang/sheet out/lang/shots.json out/lang/cs 7
npx remotion render src/index.ts EveryLanguage out/lang/video.mp4 --props='{"mix":true}'
npx remotion still src/index.ts EveryLanguageThumb out/lang/thumbnail.png
```
In this container, set `REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## Facts used (checked when the script was written)
- About 7,000 living languages.
- Papua New Guinea has 800+ languages, the most of any country.
- Mandarin has the most native speakers; English has the most speakers overall (~1.5 billion).
- Kuuk Thaayorre (Pormpuraaw, Cape York, Australia) uses cardinal directions instead of left and right.
- Silbo Gomero is the whistled language of La Gomera, on UNESCO's Intangible Cultural Heritage list since 2009.
- Around 40% of languages are endangered, and many have fewer than 1,000 speakers.
- Linear A, from Minoan Crete, is still undeciphered. The "shopping list" reading is the joke.
- Babies can tell apart the sounds of all languages. This narrows towards native-language sounds in the first year.
