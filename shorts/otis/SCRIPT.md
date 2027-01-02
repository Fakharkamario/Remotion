# The Man Who Cut His Own Elevator Rope (Elisha Otis, 1854)

Composition `OtisShort`, 1080x1920, 30 fps. The Narrator plays Elisha Otis (1850s outfit option in `narrator.ts`).

## Topic choice (1-5: hook / visible cause + cutaway / doubter / reveal / Narrator as hero / build cost)
| idea | H | C | D | R | N | B | sum |
|---|---|---|---|---|---|---|---|
| **Otis orders his own elevator rope cut** | 5 | 5 | 4 | 5 | 5 | 4 | **28** |
| Mayor of Fudai's "useless" floodgate stops the 2011 tsunami | 4 | 4 | 5 | 3 | 4 | 2 | 22 |
| Smeaton's lighthouse shaped like an oak, built like a jigsaw | 4 | 5 | 2 | 5 | 4 | 2 | 22 |
| Ice King ships pond ice to the Caribbean | 5 | 3 | 5 | 3 | 4 | 2 | 22 (too close to snow saving) |
| Ladakh ice cones that outlast the spring | 4 | 4 | 3 | 4 | 3 | 3 | 21 (too close to snow saving) |
| Paid fake shoppers teach America the shopping cart | 5 | 2 | 4 | 3 | 4 | 3 | 21 |

Only the first five were looked up; the cart idea was scored from general knowledge.

## Facts
- Otis sold his first "hoist machines" in Sept 1853 at $300 each; then sales stalled. (Yahoo/This day; ASME)
- New York Crystal Palace, 1854: he rode a hoist platform up in front of the crowd and had the only rope cut. It dropped a
  few inches and stopped. "All safe" is the line traditionally given to him. (ASME; Wikipedia; Elevator World, Lee Gray)
- The safety device: a wagon (leaf) spring on top of the platform, bent by the pull of the rope. Rope gone = the spring
  straightens and pushes both ends into saw-toothed ratchet bars on the guide rails. (Scientific American, Nov 25 1854; ASME)
- 1857: Otis's first passenger elevator, in the five-storey E. V. Haughwout store on Broadway. (otis.com; CNN)
- Before elevators the top floors were the cheap ones (servants, lowest rents); elevators slowly flipped that. (RentHop;
  National Academies 2018; buildingtheskyline.org)
### Uncertain, so not stated in the voice-over
- The blade: the Otis company says an axe, the 1854 picture is said to show a knife. We show an axe and never name it.
- P. T. Barnum paying him $100: Lee Gray found no evidence. Left out.
- The buyer's "And if the rope breaks?" is our dramatised doubter, standing for the public's fear, not a recorded quote.

Sources: https://www.asme.org/topics-resources/content/elisha-graves-otis ·
https://www.scientificamerican.com/blog/anecdotes-from-the-archive/hold-the-elevator-how-otis-s-early-systems-worked/ ·
https://elevatorworld.com/?p=113732 · https://en.wikipedia.org/wiki/Elisha_Otis · https://vtdigger.org/?p=447296 ·
https://www.otis.com/en/uk/our-company/history · https://buildingtheskyline.org/?p=3429 ·
https://www.nationalacademies.org/read/24906/chapter/19 · https://www.renthop.com/blog/?p=17027

## Script
0. Why is he telling a man to cut the only rope holding him up?
1. It's 1854, in New York, and Elisha Otis sells elevators.
2. Well, he tries to. Nobody wants to ride one.
3. Because ropes snap. And when the rope goes, everything goes.
4. Otis swears his is different. But every buyer asks the same thing.
5. And if the rope breaks?
6. So he stops explaining.
7. At the Crystal Palace, in front of a huge crowd, he climbs on with his barrels and crates, and goes up.
8. High above everyone, he looks at the man with the blade, and says:
9. Cut it!
10. The rope snaps! The crowd screams! And the platform drops...
11. a few inches.
12. All safe, gentlemen. All safe.
13. See, the rope wasn't just lifting him. It was holding the brake open.
14. Its pull keeps a big wagon spring bent. Cut the rope, the spring snaps flat, and jams two iron hooks into the teeth on the rails.
15. So the very thing everyone was afraid of, is what stops the fall.
16. Three years later, a five-story shop on Broadway puts in his first passenger elevator.
17. And the top floor, where servants slept because nobody else wanted the stairs?
18. That became the penthouse.
19. And if the rope breaks?
20. Then you stop.

## Production notes
- **Star:** the Narrator as Elisha Otis (`src/videos/otis/narrator.ts`, outfit option `fit: "otis"`: frock coat, red waistcoat, bow tie, top hat over the curls). Face, curls and ink are unchanged.
- **Length:** 1943 frames, 64.8 s, 1080x1920, 30 fps. All timing comes from `voice/words.json`; `src/videos/otis/story.ts` holds the 37 shots, cameras, kicks and lens.
- **Sets** (`rigs.ts`): Crystal Palace with the working hoist (bending wagon spring, hooks, toothed rails), a New York street, the sliced-open Broadway shop, the penthouse at night.
- **Voice:** Chatterbox default voice, `voice/make_voice.py` -> `align.py`; phrase 5 is pinned to take 0 in `picks.json`.
- **Sound:** `~/tts/bin/python shorts/otis/audio/make_audio.py` -> `mix.wav` (-14 LUFS, about -1 dBTP), cue list in `audio/cues.md`. After a timing change run `node scripts/otis-shots.mjs shorts/otis/audio/shots.json` first.
- **Stills:** `node scripts/otis-stills.mjs out/otis/x_ <shot|shot+N|frame>,... 0.5 3`.
- **Render:** bundle once, then `npx remotion render out/otis/bundle OtisShort <part>.mp4 --frames=a-b --concurrency=4 --crf 16 --jpeg-quality 95 --muted --timeout=240000 --gl=swangle` in shot-aligned chunks; concat, then mux `mix.wav`.
