---
name: hidden-reason-3d-short
description: Makes a ~45-65 s vertical (1080x1920) "hidden reason" story short from idea to finished MP4 - a true, surprising "why does X happen / how did Y work" story told as a mini drama (a strange hook, a doubter, time jumps, a payoff, then the hidden mechanism and a callback line), starring the user's own Narrator character from the crash truck video, voiced with the same Chatterbox setup, animated as flat ink-outlined cartoon characters in a rich, detailed storybook 3D world (three.js in Remotion, built on the cartoon-3d-short skill), rendered fast at 1080p. Use whenever the user asks for "a video", "another short", "a video like the crash truck one", "like Rick's Clips", "like the jar / ski run video", video ideas for this series, or says "use the hidden reason skill". Runs in a Claude Code session on the user's Remotion repo.
---

# Hidden-reason 3D short (idea -> script -> voice -> 3D video)

Where this runs: a Claude Code session on the user's Remotion repo (github.com/Fakharkamario/Remotion). It reuses files
that live there: `.claude/skills/cartoon-3d-short/` (the 3D cartoon engine and look rules) and the proven crash truck
short (`src/videos/crashtruck/`, `shorts/crashtruck/`, branch `claude/keen-mccarthy-iih0qi`, "Paid to Get Crashed
Into", 61.7 s, approved by the user as "perfect"). Start every new short from those files; if they are not on the
current branch, fetch that branch first.

Load `cartoon-3d-short` before building the picture. Where this skill and that one differ, this one wins
(resolution, render speed, main character, environment look, pacing).

## User rules (keep every time)
- **Main character: the user's Narrator, in every video** (see below). He is the hero of the story.
- Final video: **1080x1920, 30 fps, native 1080p, no `--scale`** (not 2K). Fast render settings (step 7).
- English only. One narrator voice, steady tone, the Chatterbox voice used in the crash truck short.
- **Captions ON in every video** (the user chose this on Jan 2 2027, replacing the older "no captions" rule for
  this series): word-by-word captions like the reference videos, timed to words.json. Style is in step 5.
  Captions are the only on-screen text; no other labels.
- Story, characters, lines and shots are always our own. Never copy a reference video's script, characters or shots,
  and never say the reference channel's name in the voice-over or description.
- Facts must be true and checked. Jokes are real facts.
- Save and commit after every step; push to the session's branch.

## Main character: the Narrator (every video)
- He is already drawn in code: `src/videos/crashtruck/narrator.ts`, exported `narrator(p: Pen, o: FrontOpts & { tint })`,
  drawn on the shared 600x1000 card with the same `FrontOpts` as the rest of the cast (arms, hold, tilt, expr ...).
  In `cast.ts` he is the actor with `who.me` (`draw: who.me ? narrator(p, f2) : ...`). Copy both files with the engine.
- Look (from the user's character sheet): dark brown curly hair (crown, fringe and side locks), skin #f6dcc6, big round
  brown eyes, black hoodie with drawstrings and pouch, grey jeans, dark shoes with light soles, thick plum-ink outline.
- Never redraw or restyle him from scratch. Keep his head, hair, eyes, proportions and ink exactly.
- Point of view: in "you" stories he is "you" (as in the crash truck short). In third-person stories he is "he", the
  doubted hero (the inventor, the engineer, the resort owner). Supporting cast (boss, rival, emperor, guards, crowd)
  are the engine's generic cast in period clothes.
- Period or job stories: dress him for the story by adding an outfit option to `narrator.ts` (robe, armour, overalls,
  ski jacket, hat or helmet over the curls) while keeping his face, curls and outline. Add a side or back view the same
  way if a shot needs one (today he only has a front view). Check each new outfit in a still next to the original.

## What the reference videos look like (measured Jan 2 2027)
Two references from the user (kept private, never published): the bronze-jar earthquake warning story (65 s) and a
ski resort owner who saves last winter's snow under sawdust (about 41 s of story plus a 3 s end card). Both are
576x1024, 30 fps. Only stills and on-screen captions were studied; their sound could not be heard.
- **Characters:** flat 2D cards with thick dark outlines, round heads, dot eyes, very expressive brows and mouths
  (smug grin, frown, shock, sleepy), flat costumes with simple detail (armour, robes, ski jackets, goggles). A new
  expression on almost every line.
- **World:** rich, detailed storybook 3D, brighter and denser than the bridge short:
  - throne room with patterned red and gold fabric, carved throne, candles, banners, stained glass; castle gate and
    walls with stone blocks, market stalls, torches; a vast army in a plaza; mountains and a castle town on the horizon.
  - alpine meadow with flowers and long grass, a lake valley and snowy peaks behind, painterly pink-orange clouds,
    a wooden ski hut, chairlift, ski racks, a sawdust pile of thousands of wood chips, snow with clumps and texture.
  - thin dark ink lines on architecture and props (jar story); softer, painterly edges on big vistas (ski story).
- **Light:** warm golden daylight with strong shadows; big golden-hour sunsets with a glowing sun disc and god rays;
  deep blue moonlit nights with a big moon and warm torch or window glow. Bloom on lights, a soft haze in the distance.
- **Lens:** strong depth of field on most shots (creamy blurred foreground props framing the subject), motion blur on
  fast moves, close-up inserts of the key object (dragon head with a ball, the frog's mouth, the snow scoop, the pile).
- **Camera and pacing:** a new framing about every 1-2 s, but mostly by continuous camera moves inside the same set
  (glides, push-ins, orbits, reveals over a foreground prop) and crossfades, not hard cuts. Measured: 8 hard cuts in
  65 s (jar), 1 in 41 s (ski). Dissolves carry time jumps (day to night, summer to October). Wide "establishing"
  pull-backs at each new place. One insert of the key object every 5-8 s.
- **Reveal shot:** the mechanism is shown as a cutaway or x-ray view: inside the jar (pendulum hung from the lid, rods
  pointing at each dragon), or a cross-section through the ground with rock layers and a glowing crack; the ski pile
  cut open to show packed snow under the sawdust layer with drips at the edge.
- **Captions (in both references):** 1-3 words at a time, white heavy rounded sans (like Montserrat/Poppins
  ExtraBold) with a black outline and soft shadow, centred horizontally at about 70 % of the height, changing with
  every spoken word group. No other text on screen except in-world signs.

## Script style (from the references)
- Third person with the hero as "he"/"she" (both references), or second person "you" (crash truck). Story length
  40-65 s; lines are short and spoken.
- **Hook:** a question or a strange act over a strange picture, under 12 words:
  "Why is she digging up her own ski run, with people waiting in line?" /
  "He put a bronze ball in a dragon's mouth and told the emperor: if this ever falls out, run."
- **Doubter:** a rival, boss, court or guards mock the hero in one quoted line ("Who are you saving all that snow
  for?"), or laugh. The doubter wins at first (the rival's sale, the emperor calls it a toy and banishes him).
- **Time jumps** move the story in a few words: "All summer," "It's October." "It hasn't snowed yet." "That night,"
  "The next morning,".
- **Escalation:** 2-3 beats, each bigger (one ball drops, then several at once; the pile shrinks, the snow sinks).
- **Payoff:** the hero is proven right in one picture (the palace in ruins; her run is the only one open).
- **Reveal:** the hidden mechanism in 1-2 plain sentences with one everyday idea ("That thick layer of sawdust slows
  the flow of heat into the snow." / a pendulum that swings toward the shake).
- **Callback sting:** the last line turns back to the doubter, often as a short question or favour ("Did you save me
  a ticket?"), or a deadpan twist.
- Write 14-20 phrases, one per line (each becomes one TTS phrase), ~3.2-3.4 words/s. Never describe what the viewer
  already sees.

## Pipeline

### 1. Research ideas
- Search the web for 10-15 candidate stories in these families: strange jobs and workplace rules; history tricks and
  loopholes (emperors, samurai, knights, pirates, wars); engineering "why is it built like that"; science and
  psychology; scams and cheats; odd laws; clever business tricks (like snow farming).
- Drop anything the reference channel already covered (check its titles: railroads, the jar, the job in Japan, storm
  oil, roller coasters, gambling window, idea zone, the highway crash truck, lottery cashiers, grave bell, furniture
  burglar, pink cell, one cart vs an army, second draw, pirate cannonballs, random numbers, mine salting) and anything
  the user has made (`shorts/`, `src/videos/`).
- Score each idea 1-5 on: hook surprise, one clear physical cause and effect that can be shown (and cut away), a
  doubter, a satisfying reveal, how well the Narrator fits as the hero, build cost (reuse of sets).
- Give the user the top 3 as one line each (title + hook line) with your pick first. If the user said "just do it" or
  named a topic, pick and go on.

### 2. Facts
- Confirm the story in at least two good sources. Put the facts and sources at the top of `shorts/<name>/SCRIPT.md`.
  Simplify, never invent. If a detail is a legend, frame it honestly or drop it.

### 3. Script
- Follow the script style above. Title: 4-7 words ("Why ...", "The ... That ...", "How ...").
- Show the user the script before the voice unless they said "just do it".

### 4. Voiceover (same setup as the crash truck short)
- TTS: **Chatterbox** (Resemble AI, MIT), local on CPU, default built-in voice (no reference clip), in the `~/tts`
  virtual environment. If it is missing in a fresh container, set it up as the crash truck session did (Chatterbox TTS
  plus faster-whisper, librosa, soundfile, scipy in `~/tts`).
- Copy `shorts/crashtruck/voice/make_voice.py` and `align.py` to `shorts/<name>/voice/`.
- In `make_voice.py` replace `PHRASES` with the new lines as `(text, exaggeration, cfg)`:
  - calm narration: exaggeration 0.5-0.55, cfg 0.45
  - tension / hook lines: 0.6-0.65, cfg 0.4
  - shouts, the doubter's taunt, impacts: 0.8-1.0, cfg 0.35
  - temperature 0.75, 3 takes per phrase, seed `100*take + index`, `torch.set_num_threads(2)`.
  - Run it in parallel parts: `~/tts/bin/python make_voice.py <part> <parts>` (e.g. 4 parts in the background).
- `align.py` transcribes each take with faster-whisper `small.en`, scores it (script match, pace near 3.4 words/s,
  pitch movement, no long gaps), trims dead pauses to 0.22 s, levels, resamples to 48 kHz and joins the best takes
  with the per-phrase `GAP` list into `voice_raw.wav` and `words.json` ([{p, w, s, e}]). Set `GAP` to one value per
  phrase (0.12-0.32 s normally, ~0.6 s before a big beat). Force a take with `picks.json` {"phrase": take}. Add a breath
  of silence before the payoff word, as the crash truck script did before "BAM!".
- Copy `words.json` into `src/videos/<name>/`. Everything in the picture (and the captions) is timed to it.

### 5. Build the 3D video
- Copy `src/videos/crashtruck/` to `src/videos/<name>/` (the newest proven engine, with the Narrator), register a new
  composition in `src/Root.tsx` (1080x1920, 30 fps), and follow cartoon-3d-short steps 4-8 for story.ts (SHOTS, CAMS,
  KICKS, DOF), world, cast and post. Rebuild `rigs.ts` / `build.ts` for the new setting; reuse any set that fits.
- Cast: the Narrator as the hero (outfit option if the story needs one), generic cast for everyone else. One clear
  expression change per line, reactions 0-3 frames before their word, blinks, small idle bob so no one freezes.
- Camera (reference pacing): a new framing every 1-2 s, made mostly with continuous glides, push-ins, orbits and
  foreground-prop reveals inside one set; crossfade at time jumps; hard cuts only on big beats (hook flash, payoff,
  reveal). An establishing pull-back at each new place, an insert of the key object every 5-8 s, flip-shakes on
  impacts, and a cutaway / x-ray shot for the reveal.
- Captions (always): a Remotion overlay above the three.js canvas, 1-3 words per card grouped from
  words.json (break at punctuation), white heavy rounded sans ~88 px at 1080 wide, 8 px black outline plus a soft
  drop shadow, centred at y ≈ 70 % of the height, a quick 3-frame pop-in scale, inside the safe area (clear of the
  right-side buttons and the bottom 15 %). Frame shots so captions never cover a face or the key object, and check
  in the stills and the final contact sheet that every card appears on its spoken words.

#### Rich 3D environment pass (what makes it look like the references)
The people stay flat cartoons; the world around them should be a polished, detailed storybook 3D set with near-real
light and depth. Apply this on top of the cartoon-3d-short look values:
- **Lighting:** one strong sun with soft real shadows (shadow map 2048-4096, PCF soft, tight bias so props sit on the
  ground), sky/hemisphere fill, contact shadows under every prop and character, image-based reflections (PMREM from the
  painted sky) on metal, glass, gold and paint. Use the three moods of the references: warm day, big golden-hour sunset
  (sun disc, god rays, pink-orange clouds), deep blue moonlit night with warm torches and windows.
- **Materials and texture:** MeshStandard/MeshPhysical with painted Canvas2D albedo plus roughness and normal detail:
  stone blocks, patterned fabric, carved wood, gold trim, worn paths, wood chips, snow clumps. No large flat
  single-colour surfaces.
- **Detail density:** layered ground (instanced grass, flowers, pebbles, weeds), dense set dressing (candles, banners,
  stalls, barrels, fences, racks, poles, cables), bevelled edges, hero props modelled with enough parts to hold a close
  insert, particles where the story has them (dust, smoke, sawdust, snow, sparks, drips).
- **Depth:** big vistas behind every exterior (mountains, lake, town, castle), fog equal to the horizon colour with
  atmospheric perspective past ~60 m, painterly cloud cards, lens depth of field on most shots with blurred foreground
  props framing the subject, bloom on the sun, lamps, torches and glowing effects, motion blur on fast camera moves.
- **World ink:** thin dark lines on architecture and near props (jar-story look), lighter or none on far vistas;
  characters keep their own thick outline.
- **Colour and tone:** saturated and warm, no crushed blacks, neutral tone mapping, light grade.
- **Check:** render stills at 4-6 story frames (`node scripts/bridge-stills.mjs out/<name>/x_ <frames> 0.5`) and ask an
  Opus verifier to score environment detail, lighting, materials, depth, character readability and "does it look like
  the references" out of 10, with a fix list. Aim for 7+ on each before the full render. Watch the readability traps
  in cartoon-3d-short.

### 6. Sound
- Copy `shorts/crashtruck/audio/` (make_audio.py, dsp.py, instruments.py, sfx_gen.py). Export `shots.json` from
  story.ts, rewrite the cue list and score for the new story, then run `~/tts/bin/python make_audio.py` to get
  `mix.wav` (48 kHz stereo, exact picture length), stems and `cues.md`.
- Original synthesized score that follows the story, effects on the picture's event frames, both ducked under the
  voice; voice must stay intelligible (re-transcribe the full mix to check). Target about -14 LUFS.
- Lock the timing before the sound. Any later timing change means re-exporting shots.json and re-running the sound.

### 7. Fast 1080p render
- In the cloud container: `export REMOTION_CHROME=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell`.
- Bundle once: `npx remotion bundle src/index.ts --out-dir out/<name>/bundle`.
- Render in shot-aligned chunks (so a fix only re-renders its own chunk), in the background:
  `npx remotion render out/<name>/bundle <Comp> out/<name>/parts/<a>.mp4 --frames=<a>-<b> --concurrency=4 --crf 16 --jpeg-quality 95 --muted --timeout=240000`
  (the 240 s timeout avoids the startup timeouts that failed four chunks in the crash truck render).
  Expect about 1.5 s per frame, so ~45 minutes for 60 s. Time a 24-frame test first and tell the user the estimate.
- Review each chunk with a contact sheet as it lands; re-bundle and re-render only chunks you fix.
- Concatenate the chunks, then mux `mix.wav` with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent track).
- QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` (black, white, frozen, pop frames, loudness) and
  fix what it finds.
- Mind the disk: delete old bundle and Chrome profile folders for this project once nothing is rendering.

### 8. Deliver
- Send the final `<title-kebab>_1080p.mp4` to the user with: title, length, the hook line, and what to listen for
  (you can't hear audio, so ask them to check voice and music level).
- Offer a YouTube title (the video title) and a one-line description; never name the reference channel.
- Commit and push the source (not the video), and write `shorts/<name>/SCRIPT.md` notes like the crash truck one.
