# What if you were raised by dragons?

About 10 minutes, 1920x1080, 25 fps, 373 shots, 321 spoken lines. Original cast, story, score and effects.

- `script.md`: the words. `make_voice.py` makes `vo.wav` and `vo.json` (line and word times).
- `story.js` joins `s1.js` to `s5.js` (the shots). `rig2.js` is the cast, `world.js` the sets, `sprites.js` the animals and props, `overlays.js` and `kit.js` helpers.
- `mix.py`: original score and effects, mixed under the voice. Uses the instrument functions in `../born-heavy/audio`.
- `thumb.js`: the thumbnail. `shotlist.md`: every shot with its time.
- `chk.sh`, `chk2.sh`: contact sheets of one or more sections.

Rebuild (`$D` is the inkorama-animation skill folder):

    python3 make_voice.py
    python3 $D/scripts/render.py . video --budget 540   # repeat until no pieces are left
    python3 mix.py $D                                   # writes out/final.mp4

`mix.py` reads `out/info.json`, the shot list with sounds that the renderer page reports as `info`.
`story.js` gives the last camera key of each shot its end time, because the engine otherwise skips the move.
Changing a helper outside the shots does not mark finished pieces as old: delete `out/pieces` after that.

Facts used: bowerbirds collect blue objects; crocodile young call from the egg and are carried in the mother's mouth;
bombardier beetles spray near-boiling liquid; Quetzalcoatlus was as tall as a giraffe (an estimate) with a wingspan like a small plane.
