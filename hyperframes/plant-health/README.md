# Plant health (HyperFrames)

A frame-by-frame HyperFrames recreation of the 21.2 s "Plate" food-logging reference clip
(1276x718 source → 1920x1080, 30 fps, 635 frames). The motion is the same; the story is now a
plant-health check for an app called **Leafy**. The food photo is swapped for the plant photo, and
the teal-to-lime pixel "skin" scan sweeps over the plant's leaves.

```
0.00–2.17s   n0–64    iMessage: "bro you said you watered it 🥀 / the leaves are all crispy now"
                      → "chill ima scan my plant on Leafy"
2.17–3.60s   n65–108  camera: brackets, teal→lime pixel skin sweep, "Plant detected", spinner,
                      white flash, photo shrinks to a thumbnail
3.63–6.00s   n109–179 prompt card types the question; zoom to the send button, cursor clicks (green)
6.00–9.63s   n180–290 "Thinking..." with three steps
9.63–11.1s   n289–335 diagnosis card (6 symptoms + health score count-up)
11.1–13.2s   n333–395 "Log that for my plant now" types big, zooms out into the chat, sends
13.2–16.5s   n396–495 split: chat steps on the left; dark panel: Today's care → health ring →
                      Moisture bar → Recovery %
16.5–18.2s   n496–545 grid: "Your plants, in a snap."
18.2–19.5s   n546–585 Leafy app icon in the grid
19.5–21.2s   n586–635 "@getleafy"
```

All coordinates are in reference pixels inside `#stage` (1276x718, scaled 1.5047×). Every motion
track (`PH_Y`, `BRK_W`, `PC_L`, `CH_S`, `GX1`…) is a list of `[frame, value]` keys measured from the
reference. A single GSAP tween drives `render(t)` through a property setter (seek-safe).

```
assets/plant.png          plant photo (fringe-cleaned)
assets/skin-scan.png      pixelated teal→lime skin layer (built from the plant alpha)
assets/skin-glow.png      cyan/lime glow layer
assets/audio.m4a          soundtrack taken from the reference video
```

## Commands

```bash
npx hyperframes preview --background
npx hyperframes check
./render-final.sh          # final: 240fps render + 180° sampled motion blur → renders/plant-health.mp4
```

### Motion blur

The reference was rendered with real shutter motion blur (ghosted sub-frame copies along the
motion path, and counters that smear between digits). The composition has a `motionBlur`
variable: `gaussian` (default, for preview) uses a cheap velocity-scaled blur; `sampled` turns
it off. `render-final.sh` renders `sampled` at 240fps and averages the first 4 of every 8
sub-frames into each 30fps frame, which reproduces that look. A plain 30fps
`npx hyperframes render` still works but uses the gaussian stand-in.

Texts live at the top of the script (`T_BLUE`, `T_GRAY`, `T_PROMPT`, `T_LOG`, `T_TAG1/2`,
`T_HANDLE`), the diagnosis rows in `ROWS`, the log steps in `STEPS`.
