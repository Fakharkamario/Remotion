# The Pink Wheat: rebuild notes
Made with the wake-up-shorts skill (`scripts/` below = the skill's scripts folder). Output: `out/pink-wheat/pink_wheat_short.mp4` (git-ignored).
1. `make_voice.py <kokoro model dir> raw.wav`, then EQ and light compression -> `voice.wav` (kokoro-onnx v1.0; blend of am_michael and am_onyx).
2. `render.py story.js --plan`, `align.py story.plan.json voice.wav timing.json`, then `pad_timing.py` (needed: without it the "four" of 459 is cut off).
3. `render.py story.js --timing timing.json --plan`, `sound.py story.plan.json mix.wav --voice voice.wav --timing timing.json`.
4. `render.py story.js -o out.mp4 --audio mix.wav --timing timing.json --crf 24`.
To use a real recording, replace `voice.wav` and repeat from step 2.
