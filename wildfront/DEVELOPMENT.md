# WILDFRONT: development log

Offline third-person open-world combat game for Android. Original setting, code and identity.

## Engine decision

The brief asks for Unreal Engine 5. It could not be used in the build environment:

| Need | Found (2026-12-28) |
|---|---|
| Unreal Engine 5 | Not installed. Epic's GitHub repository needs a linked Epic account; access was refused. |
| GPU | None (software Vulkan only) |
| Android SDK / NDK | Not installed; `dl.google.com` is blocked by the network policy |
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
| `world/` | Terrain field, chunks, vegetation, ruins, water, sky |
| `ui/` | Theme, touch overlay, settings |
| `tests/` | Headless checks and screenshot tool |

The motor reads only a `PlayerCommand` (11 bytes on the wire). Phase 3 sends the same commands to
the host and replays them for prediction.

## Build and test

    godot --headless --import
    godot --headless --fixed-fps 60 res://tests/run.tscn     # exits 1 on failure
    tools/build_apk.sh                                       # -> build/wildfront.apk

Install with `adb install build/wildfront.apk`, or open the file on the phone.
The APK is signed with a locally generated **development** key, never committed. A different machine
generates a different key, so uninstall the old build first. The real release key belongs to Phase 7.
`build_apk.sh` can use Ubuntu's `apksigner` when the official SDK is absent. This works only for
exports from Godot's prebuilt template; native plugins built here would need the real NDK.

Desktop keys: WASD, mouse, Shift sprint, C crouch, Space jump/vault, Alt dodge, RMB aim, Esc pause.
Add `-- --touch` to show the touch overlay.

## Phase 1: verified and not verified

Verified by automated checks or inspection: movement, dodge, vault, crouch, swimming, multi-touch
input, pause, layout editing, preset effects, save corruption recovery, APK signature and manifest,
exported data running under the release runtime.

**Not verified:** installing or launching on a phone, frame rate, temperature, battery, touch feel,
physical gamepads. No Android device was available. Performance targets are unmeasured.
