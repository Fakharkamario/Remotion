# Desk dash

6.3 s, 1920x1080, 30 fps. Two path-traced (Blender Cycles) desk shots cut on camera whips:
overhead daylight desk -> laptop order dashboard -> neon night desk with sticky notes peeling off a monitor dashboard.

    export WORK=/some/scratch/dir
    python3 -m venv $WORK/v && $WORK/v/bin/pip install bpy numpy pillow   # needs Python 3.13
    mkdir -p $WORK/as && (cd $WORK/as && python3 /path/to/fetch_assets.py)  # CC0, Poly Haven
    node ui/render.mjs $WORK/ui                                            # dashboard frames (needs Playwright + Inter)
    ./run.sh 1 0 41 --spp 36 --out $WORK/final
    ./run.sh 2 0 59 --spp 36 --out $WORK/final
    ./run.sh 3 0 87 --spp 28 --out $WORK/final                             # ~2 h in total on 4 CPU cores
    ./finish.sh out.mp4

- Dashboard contents: `ui/light.html`, `ui/dark.html` (`draw(frame)`). To change only these, re-render shots 2 / 3.
- Camera moves: `pose()` in `render.py`. Props, lights and note flight: `scenes.py`. Sound: `mix.py`.
- `run.sh` skips frames that already exist, so it resumes. Add `--scale 25 --spp 12` for a quick preview.
