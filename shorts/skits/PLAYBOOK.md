# 3D character comedy skits: how they work and how we make them

Based on three reference clips (private study only: never reuse their characters, lines, shots or handles).

## What the references do
| | Fur-hat shop | Fast highway | Wrong sister |
|---|---|---|---|
| Story length (without the end card) | ~78 s | ~64 s | ~18.5 s |
| Frame | 1:1 | 4:3 | 4:3 |
| Cast | 4 | 4 | 4 |
| Average shot | ~2 s | ~2 s | ~2.5 s |
| Place | one shop | one car | one car |

- **Look:** early-2000s game cutscene. Smooth painted skin, big eyes and lips, chunky hair, simple
  hands, detailed but slightly flat sets. One outfit colour per character, so each reads instantly.
- **Motion:** locked camera. Mouth, eyes, brows and small head turns, plus at most one gesture per shot.
  Car windows scroll; shop backgrounds are nearly still.
- **Shots:** two-shot to set the place, then over-the-shoulder and close-ups. Cut on the speaker, cut to
  a silent face for the reaction. Extreme close-up only on the biggest line. Inserts for key props.
- **Captions:** one spoken line at a time, bold Arial-type, pure yellow, black outline, lower fifth, max 2 lines.
- **Sound:** voices up front, very few pauses, each voice clearly different.

## Script formula
1. First line is already the conflict. No greeting, no set-up.
2. One place, 3-4 people, one misunderstanding.
3. Lines of 2-8 words. Each answer makes things worse.
4. One deadpan character who never reacts. The others panic around them.
5. Plant a detail early and pay it off last.
6. The final line is the shortest and re-reads the whole story.

## Pipeline
1. Script and shot list.
2. Voices: Kokoro, one voice per character. Its line timings drive everything after.
3. Stills: one image per camera angle, from the supplied characters.
4. Faces: LivePortrait on CPU, mouth driven by the voice, plus blinks, brows and head turns.
   Tested on a front and a ~50 degree side view: open, round, smile, blink and turns all held up.
   About 5 s per frame with two jobs of 2 threads each. Animate at 15 fps and reuse repeated poses.
5. Remotion: cuts, slow push-ins, moving windows, props, captions, sound, music, export.

## Limits
- Arms and bodies do not move from a single image. Use a second still in the new pose, or a rigged 3D model.
- No image or video generator is connected here, so new angles must be supplied, or come from a 3D model.
- Lip-sync over a full line and the final edit have not been tested yet; only single poses have.

## Character kit
Either a rigged model (.glb / .vrm, ideally with face shapes) or images, 1024 px or larger, for each character:
front, three-quarter left, three-quarter right, side; mouth closed, face unobstructed, plain background, waist up.
Useful extras: arms crossed, pointing, hands on head, holding a prop. Add a name and one line of personality.
