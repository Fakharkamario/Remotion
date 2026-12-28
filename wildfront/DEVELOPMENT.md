# WILDFRONT: development log

Offline third-person open-world combat game for Android. Original setting, code and identity.

## Engine decision

The brief asks for Unreal Engine 5. It could not be used in the build environment:

| Need | Found (2026-12-28) |
|---|---|
| Unreal Engine 5 | Not installed. Epic's GitHub repository needs a linked Epic account; access was refused. |
| GPU | None (software Vulkan only) |
| Android SDK / NDK | Not installed |
| Android device / emulator | None; no `/dev/kvm` |
| JDK 21, CMake, Clang | Available |

The game is therefore built on **Godot 4.8** (official binary, checksum verified), the engine the
user's Terrain3D, godot_voxel and Material Maker repositories target. This is a deviation from the
brief. Moving to Unreal later means rewriting gameplay code and scenes; textures and models carry over.

## Architecture

| Path | Role |
|---|---|
| `core/` | Flow (`main`), settings, crash-safe saves, graphics presets and dynamic resolution |
| `input/` | Touch, keyboard/mouse and gamepad merged into one `PlayerCommand` per tick |
| `player/` | `Player.simulate(command, delta)` motor, camera, character rig |
| `world/` | Terrain, vegetation, sites, water, sky, weather, build stages |
| `tools/art/` | Offline scripts that turn CC0 scans into the shipped assets |
| `ui/` | Theme, touch overlay, settings |
| `tests/` | Headless checks and screenshot tool |

The motor reads only a `PlayerCommand` (13 bytes on the wire). Phase 3 sends the same commands to
the host and replays them for prediction.

## Build and test

    godot --headless --import
    godot --headless --fixed-fps 60 res://tests/run.tscn     # exits 1 on failure; "-- basics|movement|camera|touch" runs a part
    godot --headless res://tests/gait.tscn -- x 3.6          # foot slide, knees, hip travel at a speed
    godot --headless --fixed-fps 60 res://tests/hunt.tscn -- moves | weapons | bot HUNT [seconds]
    tools/build_apk.sh                                       # -> build/wildfront.apk

Install with `adb install build/wildfront.apk`, or open the file on the phone.
The APK is signed with a locally generated **development** key, never committed. A different machine
generates a different key, so uninstall the old build first. The real release key belongs to Phase 7.
`build_apk.sh` can use Ubuntu's `apksigner` when the official SDK is absent. This works only for
exports from Godot's prebuilt template; native plugins built here would need the real NDK.

Desktop keys: WASD, mouse, Shift sprint, C crouch, Space jump/vault, Alt dodge, RMB aim, Esc pause.
Add `-- --touch` to show the touch overlay.

## World and look

`tools/art/make_world.py` bakes the valley: heights, ground cover, and every plant's place. The game
only reads the result. Trees are MultiMesh batches per cell with three models by distance.
`World.set_stage()` builds the picture up from plain colours to the final grade; the game always
runs at the last stage. Mist is computed per material from distance, height and moving noise, so it
needs no depth read, which is slow on phone GPUs.

Found and fixed late: the fir and pine scans were 12 m and 6 m off centre, so their colliders stood
away from the visible trunks. `centre_tree.py` corrects this and the checks now read the models.

## Combat

`combat/combat.gd` is the only judge of hits. Weapons are driven by commands and seeds, so a host can
own them. Machines (`machines/machine.gd`) are rigid parts on a jointed skeleton with planted feet;
arrows are traced against the parts. The bot in `tests/hunt.gd` plays whole hunts through encoded
commands. It is a crude player: it shows hunts can be finished, not that they are well balanced.

## Loading, and what goes into the APK

First feedback from a real phone (0.2.0, 2026-12-28): unreadable text and long loading. Causes found:
- Text relied on the phone's own fonts. Inter now ships in `assets/fonts`.
- `height.bin` and `instances.bin` were never exported. `build_apk.sh` now fails if a needed file is missing.
- Shaders were compiled on the phone. The export now bakes them, which needs a real renderer (`xvfb-run`, not `--headless`).
- Maps were built instance by instance. `tools/bake_maps.tscn` stores the arrangement; run it after changing a map, Sites or Kit.

`Main.travel` loads files on threads, builds in steps and lets the driver prepare while looking at empty sky.
The menu prepares the other map meanwhile, and the map just left is kept (phones above 3.5 GB).

    godot --resolution 96x44 res://tests/load.tscn -- summit,wait,valley,summit   # times and pipeline counts
    COLLECT=1 godot --headless --fixed-fps 60 res://tests/hunt.tscn -- weapons    # save new code-made materials for baking

Always unpack the APK and run its contents before sending it; the project running proves nothing about the package.

## Friends mode

`net/lan.gd` finds and carries (ENet, UDP 47811; discovery on 47812 by broadcast and by asking the
local /24). `net/session.gd` is the match. Guests send the 13-byte commands with the tick they were
looking at; the host simulates them, judges hits against where that guest saw the rival (up to 24
ticks back) and reports 30 times a second. Hits, torn armour and sounds go as reliable events.

    tests/lan.sh [LOG_DIR] [duel|pale|whitefall]             # three programs, one on a bad link
    godot --headless --fixed-fps 60 res://tests/hunt.tscn -- duel

### The arena

`net/arena.gd` holds what makes a fight a game: rules, zone, crystals, drops, crown, rounds, sides.
Places come from a seed every device shares; only the host decides what happens there. The zone is a
list of circles computed from that seed, so it needs no traffic beyond the match clock.
`net/rival.gd` plays computer hunters through the same commands as people.

    godot --headless --fixed-fps 60 res://tests/hunt.tscn -- arena free|teams|last|crown summit|valley [seconds]

## Looking at movement and cost

    godot res://tests/moves.tscn -- OUT_DIR run,jump,combo side     # ten frames of each move on a plain floor
    godot res://tests/cost.tscn -- 0,1                              # draw calls and triangles per preset and spot

## Phase 1: verified and not verified

Verified by automated checks or inspection: movement, dodge, vault, crouch, swimming, multi-touch
input, pause, layout editing, preset effects, save corruption recovery, APK signature and manifest,
exported data running under the release runtime.

**Not verified:** installing or launching on a phone, frame rate, temperature, battery, touch feel,
physical gamepads. No Android device was available. Performance targets are unmeasured.
