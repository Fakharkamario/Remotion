# Tear Here (39 s, 1080x1920, 30 fps)
Original comedy short in a chunky low-poly 3D style. Late-night diner: Rosa the cook cannot open a ketchup packet, the
man who designed it is sitting in a booth, he opens one flawlessly, then she hands him scissors sealed in plastic.
- Picture: `src/videos/tearhere/` - people.ts (puppet rig), cast.ts (characters), diner.ts (sets, props), scene.ts
  (cuts, acting, cameras), TearHere.tsx (composition + order-ticket subtitles), lines.json (dialogue timing + lip sync).
- Voices: `voice/make_voice.py <kokoro dir>` (Kokoro-82M; model files from the kokoro-onnx GitHub release). Writes lines.json.
- Sound: `audio/make_audio.py` -> mix.wav (all music and effects synthesized). Event times are hard-coded to scene.ts.
- Render: `REMOTION_CHROME=<chrome> shorts/tearhere/render.sh`.
- Gotchas: pass `shadows` to ThreeCanvas (setting gl.shadowMap.enabled by hand is undone on re-render: stale shadows); keep big
  off-camera set pieces from crossing the lens plane (software WebGL drew a black wedge for one frame).
