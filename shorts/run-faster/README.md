# "What if…" cartoon story videos: how they're made

Pilot: **What If You Could Run Faster Than a Car?** (3:06, 1920x1080, 30 fps)
- Output: `out/runfast/final.mp4`
- Composition: `RunFaster` in `src/Root.tsx`

## The format (studied from a French "Et si tu…" channel, rebuilt as our own)
- **Story:** told to the viewer as "you". One impossible rule ("you can run faster than a car"). Escalate scene by scene, with a real fact every few beats. End on a twist (your little sister is faster) and a question to the audience.
- **Characters:** our own cast. The hero is "You": cream round head, orange tuft, tomato hoodie, teal jeans, lime sneakers. Side characters are simple and expressive: coach, rival Max, lunch lady, officer, neighbour, Biscuit the puppy, little sister.
- **Look:** thick dark outlines (#1c1430), saturated flat colours, manga effects (speed lines, focus lines, impact stars, sweat drops, hearts).
- **On-screen text:** chunky outlined words that pop in on key beats ("FINE.", "TWICE.", "SPLAT!").
- **Labels and counters:** arrow labels ("YOU ↓", "BISCUIT ↓"), a speedometer, a views counter, fact cards.
- **Pacing:** a new visual idea every 2-4 s. Every word with a punch gets a pop, a shake or a sound.

## Pipeline (all of it runs in this repo, no paid services)
1. **Script:** `shorts/run-faster/voice/lines.json`, one entry per beat/shot (`id`, `text`, `pause`).
   - About 150 words/min. 3 min ≈ 500 words.
   - Write it so every sentence can be shown.
2. **Voice:** `python3 shorts/run-faster/voice/make_voice.py kokoro-v1.0.onnx voices-v1.0.bin`
   - Uses Kokoro (open TTS, `pip install kokoro-onnx soundfile scipy`). The model files come from the kokoro-onnx GitHub release `model-files-v1.0`.
   - Writes `public/runfast/voice.wav` and `src/videos/runfast/timing.json` (line, sentence and word times).
   - Change the voice with `RF_VOICE=am_michael` etc. Change the pace with `RF_SPEED`.
   - To use a real recorded voice instead: replace voice.wav and re-time timing.json (any speech-to-text with word times).
3. **Animation** (`src/videos/runfast/`):
   - `core.ts`: one shot per script line, timed from timing.json. `beats(id)` gives sentence and word frames, so visuals land on words.
   - `kit/Person.tsx`: the character rig.
     - Big head, bean torso, outlined limbs.
     - 15 expressions, 13 hair styles, accessories.
     - Run/walk cycles and the cartoon "wheel legs" super-speed blur.
   - `kit/cast.ts`: the cast's looks. Copy a look and change colours to make new characters.
   - `kit/Props.tsx`: cars, bus, truck, bike, dog, burger, alarm clock, stopwatch, phone, signs, rocket, train…
   - `kit/Scenes.tsx`: parallax street, bedroom, house, school, cafeteria, running track, skies.
   - `kit/Fx.tsx`: speed lines, focus lines, dust, smoke, impacts, bubbles, BigText, Label, Gauge, Flash.
   - `shots1.tsx`, `shots2.tsx`: the 25 shots. Each one is a function of the frame number.
4. **Sound:** `python3 shorts/run-faster/audio/make_audio.py`
   - An original synthesized score: upbeat main theme, slow-mo pad, night music box.
   - 123 synthesized SFX placed on word times (see `cues.md`).
   - Music ducks under the voice.
   - Then loudness-normalize to YouTube's -14 LUFS:
     `ffmpeg -i public/runfast/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/runfast/mix.wav`
5. **Check:**
   - `node scripts/runfast-sheet.mjs out/runfast/st auto 0.4` renders 3 stills per shot.
   - `python3 scripts/runfast_contact.py out/runfast/st out/runfast/shots.json out/runfast/sheet` builds contact sheets.
6. **Render:**
   `npx remotion render src/index.ts RunFaster out/runfast/video.mp4 --props='{"mix":true}' --codec h264 --crf 18 --audio-codec aac`
   - Here the browser is the preinstalled Chromium: `REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
   - A full render takes about 4-5 min on 4 cores.

## Making the next episode
1. Copy `src/videos/runfast` to `src/videos/<topic>` and `shorts/run-faster` to `shorts/<topic>`.
2. Write a new `lines.json`: hook question → normal morning → first use of the power → 3-4 escalating situations, each with one real fact → a problem caused by the power → fame or consequences → a heroic save → a quiet night → a twist → a question to viewers.
3. Re-run the voice script. Then rewrite the shot functions (reuse the kit), the cue list in `make_audio.py`, and render.
4. Ideas that fit the kit: *What if you could breathe underwater*, *What if gravity turned off for an hour every day*, *What if you never had to sleep*, *What if your shadow had a mind of its own*.
