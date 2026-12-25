# Episode 3: What If You Were Raised by Tigers?

**10:42 · 1920x1080 · 30 fps · 68 shots**

- **Composition:** `RaisedByTigers` in `src/Root.tsx`. Render with `--props='{"mix":true}'` for the final mix.
- **Thumbnail:** `RaisedByTigersThumb`.
- **Script:** `SCRIPT.md`. The source is `voice/build_lines.py`, which writes `voice/lines.json`.
- **Test pages for the rigs:** `TigerLab`.

## Story shape
1. **Hook (0:00–0:30):** you and a tigress stalk a deer, and you sneeze.
2. **Origin:** a monsoon flood carries a baby in a basket to a tigress, Amba, who adopts you.
3. **Growing up:** siblings Thunder and Pebble, the rough tongue, the chuff, night blindness, swimming.
4. **Hunting school:** stalking, orange vs. deer eyes, failing, throwing rocks, sweat, teamwork, eating.
5. **Danger:** a rival male, Notch. You stand up on two legs and scare him off. Amba returns.
6. **Goodbyes:** your siblings leave, and you become the big sibling.
7. **Found:** a camera trap, researchers, choosing, going home.
8. **Life with humans:** learning words ("Mango"), the vacuum, P.E. Neighbourhood cats bow.
9. **Ending:** you're a ranger. Old, grey Amba steps out of the trees and chuffs at you.

## What's new in this episode
### Tiger rig (`src/videos/tiger/kit/Tiger.tsx`)
- Full-body tiger built with two-bone IK legs. Modes: walk, run, crouch, sit and lie.
- 3/4 head with 8 expressions, an open jaw and tongue, plus a front-on `TigerFace` for close-ups.
- Forked stripes are clipped to the body. Variants: a `cub` version, the `notch` torn ear, and `gray` ageing.

### Sets and props
- **Jungle kit:**
  - layered parallax forest with five times of day (day, dusk, night, dawn, storm);
  - den, river, mangroves, village, rain and foreground frames.
- **Wildlife and props:** deer, crocodile, basket, camera trap, jeep, laptop, masks, vacuum, rope, mango tree and more.

### Kid rig additions (shared `lang/kit/Person.tsx`, additive)
- `wild` hair.
- Leaf tunic (`leaf`).
- `tigerpaint` and `smudge` face accessories.

### Sound
- Everything is synthesised by `audio/make_audio.py`, with no samples.
- **Music:** an original score with an Indian-jungle colour: tanpura-style drone, bansuri-like flute, tabla-like drums, plucked strings and a music box.
- **Sound effects:** chuffs, roars, growls, rain and thunder, river, a sneeze, crying, splashes, a vacuum, plus about 230 cues placed on narration word times.
- **Ambience:** jungle, night, river and village beds sit on their own stem.

## Pipeline
```bash
T=<dir with kokoro-v1.0.onnx + voices-v1.0.bin>
python3 shorts/raised-by-tigers/voice/build_lines.py
python3 shorts/raised-by-tigers/voice/make_voice.py $T/kokoro-v1.0.onnx $T/voices-v1.0.bin   # public/tiger/voice.wav + timing.json
python3 shorts/raised-by-tigers/audio/make_audio.py
ffmpeg -i public/tiger/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/tiger/mix.wav  # mix.wav is not committed (123 MB)
node scripts/tiger-sheet.mjs out/tiger/sheet auto 0.4 [shotIds]          # stills per shot (needs out/tiger/shots.json)
python3 scripts/runfast_contact.py out/tiger/sheet out/tiger/shots.json out/tiger/cs 7
npx remotion render src/index.ts RaisedByTigers out/tiger/video.mp4 --props='{"mix":true}'
npx remotion still src/index.ts RaisedByTigersThumb out/tiger/thumbnail.png
```
In this container, set `REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## Facts used (checked when the script was written)
- A tigress can be about 2.5–3 m long from nose to tail tip.
- **Tiger mothers adopting other animals:** a tigress at Sriracha Tiger Zoo, Thailand, nursed piglets dressed in tiger-striped vests.
- **Newborn cubs:** born blind and weigh about 1 kg, less than a typical human newborn (~3.3 kg).
- **Tongue:** a tiger's tongue is covered in backward-pointing papillae, used to scrape meat from bones.
- **The chuff (prusten):** big cats that roar can't purr continuously, and tigers chuff as a friendly greeting.
- **Sleep:** tigers sleep or rest about 16–20 hours a day.
- **Night vision:** a tiger's night vision is about six times better than a human's.
- **Water:** tigers are strong swimmers and like water.
- **Deer colour vision:** deer are dichromats and can't separate orange from green.
- **Speed:** a tiger's top speed is ~50–65 km/h.
- **Hunting success:** roughly 1 hunt in 10–20 succeeds.
- **Throwing:** humans are the only animals that throw hard and accurately.
- **Endurance:** humans are endurance runners who cool by sweating ("persistence hunting").
- **Meals:** a tiger can eat up to ~35 kg in one meal.
- **Stomach acid:** human stomach acid is very acidic (pH ~1.5), close to scavengers such as vultures.
- **Scent marks:** tiger marking fluid contains 2-acetyl-1-pyrroline, the compound behind basmati rice's aroma.
- **Roar:** a tiger's roar carries up to ~3 km.
- **Back-of-head masks:** in the Sundarbans, people wore masks on the backs of their heads (1980s) to deter attacks from behind.
- **Leaving home:**
  - Cubs become independent at about 18–24 months.
  - Adult tigers are solitary and territorial.
- **Camera traps** identify individual tigers by their unique stripe patterns.
- **Language:** there is a sensitive period for language in early childhood.
- **Wild tiger numbers:** ~5,500 wild tigers (2023 estimates), with about 3,700 (~70–75%) in India.
