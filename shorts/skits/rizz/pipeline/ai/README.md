# Zero Effort: AI animation route
1. `shots.py` writes the 26 shot prompts. Re-running it overwrites the hand edits in `mj.json` (trim offsets, replaced keyframes).
2. `kenc.py`, `kgen.py`: keyframes from the character sheets (FLUX.2 klein 4B). Final ones are in `keyframes/`.
3. `wenc.py`, `wgen.py`, `tae.py`: animate each keyframe at 768x576, 24 fps (FastWan 2.2 5B, light decoder).
4. `lip.py`, `lipq.sh`: mouth shapes from the dialogue timing (LivePortrait).
5. `fin.py`: colour matching, crops, 1440x1080 upscale, captions, sound. `jump.py` measures colour pops at cuts.

Paths expect a working folder holding models, reference sheets and `mix.wav`.
