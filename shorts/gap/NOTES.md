# The Gap — production notes

- Final: `out/gap/the_gap_short.mp4` (1440x2560, 30 fps, 3450 frames, 115.0 s, h264 crf 16 + AAC 256k, ~259 MB).
  Not committed (out/ is git-ignored).
- Narrator / engineer: the user's character sheet "The Narrator" (curly brown hair, black hoodie, grey jeans), drawn
  as a toon card (`NARRATOR` outfit in `src/videos/gap/toon.ts`).
- Code: `src/videos/gap/` (composition `GapShort`): story.ts = shots, cameras, gap/buckle physics, cars; build.ts =
  canyon + both bridges; world.ts = sky, river, comb joint, cars, cranes, barrier; cast.ts = people and effect cards.
- Voice: Kokoro-82M (am_michael, speed 1.2) via `shorts/gap/voice/make_voice.py`; word times from faster-whisper
  (`align.py`) in `voice/words.json`. Every story.ts frame is keyed to those words; a new voice means re-timing.
- Sound: `shorts/gap/audio/make_audio.py` -> mix.wav (-14 LUFS, -1 dBTP), stems/, cues.md. Music +3 dB, SFX -6 dB.
- Render (software WebGL, 4 CPUs, ~6-7 s per 2K frame, ~5 h): resumable chunks of 150-300 frames from a prebuilt
  bundle (`npx remotion bundle src/index.ts --out-dir out/gap/bundle`, then `remotion render out/gap/bundle GapShort
  --frames=a-b --scale=1.3333333333333333 --gl=swangle --concurrency=2`), concat with ffmpeg `-c copy`, mux
  `-map 0:v:0 -map 1:a:0`. The container is reclaimed ~20 min after the last background task, so keep one alive.
- QA (`scripts/short_qa.py` with `shorts/gap/shots.json`): no black/white/frozen frames, no silences,
  -14.2 LUFS / -1.1 dBFS. Flagged pops are planned expression swaps, calendar flips and effect cards.
