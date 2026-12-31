# Launch Studio - Showreel 2026 intro
10 s, 1920x1080, 30 fps. Blender 5.3 (`bpy`) + Cycles; meshes, animation and sound are all generated in code.

    pip install bpy numpy scipy scikit-image pillow      # Python 3.13
    python assets.py cache                               # letters, logo slab, clouds
    python scene.py cache frames 0 101 --scale 85 --spp 28 --thr .07 --db 1     # shot AB (clock, logo launch)
    python scene.py cache frames 102 131 ...             # shot C (chase)
    python scene.py cache frames 132 299 ...             # shot D (title)
    python audio.py audio.wav && python finish.py frames audio.wav out.mp4

Choreography lives in `shots.py`; one beat = 15 frames, the drop is frame 165.
Fonts: Bagel Fat One, Geist, Geist Mono (SIL OFL).
