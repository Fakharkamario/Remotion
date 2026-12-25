# What if you were born a baby king, but understood everything?

About 12 minutes, 1920x1080, 25 fps, 442 shots, 365 spoken lines. Original cast, story, score and effects.

- `script.md`: the words. `make_voice.py` makes `vo.wav` and `vo.json` (line and word times).
- `story.js` joins `s1.js` to `s6.js` (the shots). `sc.js`, `kit.js`, `overlays.js`: helpers. `cast2.js`, `rig2.js`, `sprites.js`: people, animals and things. `world.js`, `world2.js`: sets.
- `mix.py`: original score and effects, mixed under the voice. Uses the instrument functions in `../born-heavy/audio`.
- `thumb.js`: the thumbnail. `shotlist.md`: every shot with its time.
- `chk.sh`, `chk2.sh`: contact sheets of one or more sections.

Rebuild (`$D` is the inkorama-animation skill folder):

    python3 make_voice.py
    python3 $D/scripts/render.py . video --budget 540   # repeat until no pieces are left
    python3 mix.py $D                                   # writes out/final.mp4

`mix.py` reads `out/info.json`, the shot list with sounds that the renderer page reports as `info`.
Changing a helper outside the shots does not mark finished pieces as old: delete `out/pieces` after that.

True parts: Alfonso XIII of Spain was king from birth in 1886; newborns know their mother's voice and see clearly only up close;
the palmar grasp reflex; geese used by police in rural China; six-month-olds look at the picture of a word they hear.
