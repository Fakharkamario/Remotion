# Episode 5: What If You Were Born Wearing a 1,000-Pound Weight?

**11:48 · 1920x1080 · 30 fps · 110 shots**

"You" are The Narrator (the user's own character), wearing an iron vest marked 1000 POUNDS.

- **Composition:** `BornHeavy` in `src/Root.tsx`. Render with `--props='{"mix":true}'` for the final mix.
- **Thumbnail:** `BornHeavyThumb`.
- **Script:** `SCRIPT.md`, generated from `src/videos/heavy/timing.json`. The source is `voice/build_lines.py`.

## Story shape
1. **Hook (0:00):** if you stand up, a school bus falls off a bridge.
2. **Born (0:43):** one stork, one crater, one man named Gary with a magnet.
3. **Age 1 (1:35) and 6 (2:09):** the first step finds the basement; the seesaw launches Leo until Thursday.
4. **Age 9 (3:12) and 11 (4:10):** bones, burgers, and a walk along the bottom of Maya's pool.
5. **Age 13 (4:47):** everything is upstairs. Then the treehouse comes down.
6. **Age 16 (6:01):** what the weight is good for.
7. **Age 17 (6:58):** the bus, the bridge, the river. The vest opens only when twenty people pull.
8. **Free (9:45) and ending (10:54):** learning to be light, and what everyone else is carrying.

Planted and paid off: seesaw lever to bus counterweight, same fall speed but different landing, pool walk to river walk, Gary's magnet, Leo's Thursday.

## Code (`src/videos/heavy/`)
- **`kit/`:** `You.tsx` (vest rig at every age, supporting cast), `Props.tsx`, `Sets.tsx`, `fx.tsx` (stomps, cracks, debris, camera shake).
- **Shot files:** `shotsA.tsx` to `shotsF.tsx`. The base rig is shared with `src/videos/speed/kit/Hero.tsx`.
- **Contact sheets:** `scripts/heavy-sheet.mjs`.

## Sound (`audio/make_audio.py`, everything synthesised)
- 524 cues placed on the animation's own hit frames, plus an original score that changes with each age.
- Final loudness pass:

```
ffmpeg -i public/heavy/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/heavy/mix.wav
```
