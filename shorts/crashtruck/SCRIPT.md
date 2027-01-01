# Paid to Get Crashed Into (crash-cushion truck)

Composition `CrashTruckShort`, 1080x1920, 30 fps, 1850 frames (61.7 s). Script by the user; "you" = the user's Narrator
character (curly brown hair, black hoodie), drawn in code in `src/videos/crashtruck/narrator.ts`.

- Voice: Chatterbox TTS (local). `voice/make_voice.py` makes 3 takes per phrase, `voice/align.py` transcribes, scores and
  joins them into `voice_raw.wav` + `words.json` (copied to `src/videos/crashtruck/words.json`; every shot is keyed to it).
- Picture: `story.ts` timeline/crash physics/cameras, `rigs.ts` motorway, truck, cars, `cast.ts` staging, `world.ts` scene.
- Sound: `audio/make_audio.py` (score + SFX, all synthesized) reads `audio/shots.json`, exported from `story.ts`.
  Re-export it and re-run the sound after any timing change.
- Render in shot-aligned chunks at 1080p (no scale), concat, then mux `audio/mix.wav`.
  In the cloud container set `REMOTION_CHROME=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell`.

## Script
- You're literally paid to let cars crash into you.
- And the hardest part of your job, is fighting the urge to move.
- See, you park this massive truck in the middle of a highway, turn on a giant flashing arrow, and just sit there.
- For hours, cars switch lanes and drive right past you.
- But then, you notice a pair of headlights in your mirror, and they're getting closer.
- You honk! You flash your lights! But the car isn't slowing down.
- The driver's fast asleep.
- Every instinct tells you to get out of the way, but you have to stay exactly where you are.
- So you grip the steering wheel, press your head against the seat, and... BAM!
- The car slams into your truck. But there's a giant metal cushion attached to the back, that crumples like an accordion, absorbing the impact instead of bringing the car to a sudden stop.
- The driver climbs out, looks at your truck, and angrily asks:
- Who the hell parks in the middle of a highway?!
- You simply point ahead.
- There are six workers repairing the road in the dark.
- Their jackhammers are so loud, they wouldn't even hear a car coming.
- And suddenly, the driver goes quiet.
- Because if you'd moved your truck even a few seconds earlier, he would've crashed straight into all six of them.
