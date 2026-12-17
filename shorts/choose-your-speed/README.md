# Episode 4: What If You Could Choose Your Speed Every Morning?

**9:53 · 1920x1080 · 30 fps · 76 shots**

The main character and narrator is **The Narrator**, built from the user's character sheet (`narrator-sheet.png`): curly brown top, ring eyes, black hoodie, grey jeans, dark shoes with grey soles.

- **Composition:** `ChooseYourSpeed` in `src/Root.tsx`. Render with `--props='{"mix":true}'` for the final mix.
- **Thumbnail:** `ChooseYourSpeedThumb`.
- **Script:** `SCRIPT.md`, generated from `src/videos/speed/timing.json`. The source is `voice/build_lines.py`, which writes `voice/lines.json`.
- **Test pages for the rigs, sets and props:** `SpeedLab`.

## Story shape (a week, one speed per day)
1. **Hook (0:00–0:35):** a glass of milk hangs frozen in mid-air. At 100X, the Narrator has 45 seconds before it lands.
2. **The dial (0:35):** a dial appears next to the alarm clock with a sticky note: "Choose your speed. Resets at midnight." Three rules.
3. **Monday, 2X (1:04):** a perfect morning, then everyone sounds like a slowed-down tape. A test is aced, and friends get annoyed.
4. **Tuesday, 0.5X (2:37):** the world fast-forwards, the bus is gone, and lunch is over before it starts.
5. **Wednesday, 10X (3:31):** wind, a dodged fly, homework in seconds. It's lonely when everyone is a statue.
6. **Thursday, 0.01X (4:55):** a day passes in minutes, with plants growing and the sun racing. Missed messages.
7. **Friday, 100X (5:59):** frozen raindrops and a still world. Then a kid steps in front of a truck, and the Narrator saves them.
8. **Saturday, 2X (8:07):** a birthday party at double speed teaches that fast isn't always better.
9. **Sunday, 1X (8:47):** a normal day that feels like a gift.
10. **Ranking and ending (9:12):** the official ranking, then the dial is still there next Monday. Outro question.

## Code (`src/videos/speed/`)
- **`kit/Hero.tsx`:**
  - The Narrator rig, with 20 expressions and 14 poses, plus walk, run and blink helpers.
  - Side cast: Mom, Maya, Leo, the teacher, Grandma, Dad and the kids.
- **`kit/Props.tsx`:** the dial, clocks, milk, fly, bus, car, truck, whale, rain, phone, growing plant, cake, balloons and more.
- **`kit/Sets.tsx`:**
  - Rooms: bedroom, kitchen, bathroom and gym.
  - Outdoors: street with parallax skyline and night lights, and a park.
  - A sky cycle for time-lapse.
- **`shared.tsx`:**
  - Speed colour grades, with desaturated or cool looks for frozen worlds.
  - The day card and badge.
  - The studio host shots, with lip-sync from `mouth.json`.
- **Shot files:** `shotsA.tsx` to `shotsF.tsx`.

## Sound (`audio/make_audio.py`, everything synthesised)
- **Music:** an original synth-pop score in Am, F, C, G at 112 BPM. Each day gets its own mood: tape-slow, frantic, lonely pads, tense pulses, a music box. There is silence at the "Freeze" moment.
- **Sound effects:** 248 placed cues, including slowed alarms, tape warps, whale song for slowed voices, a glass crash and a truck horn.
- **Mix:** ducked under the voice, then normalised to -14 LUFS.
