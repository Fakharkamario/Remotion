# Garden dash

6.4 s, 1920x1080, 30 fps. Same camera language as `../desk-dash`, set outdoors: overhead picnic desk in a meadow,
a breeze lifts the papers, then the laptop's sales dashboard switches from Today to 30 days while a butterfly lands on the lid.

    export WORK=/some/scratch/dir        # venv in $WORK/v as in ../desk-dash/README.md
    mkdir -p $WORK/as2 && (cd $WORK/as2 && python3 /path/to/fetch_assets.py)   # CC0, Poly Haven
    node ui/render.mjs $WORK/ui2
    ./run.sh 1 0 41 --spp 24 --out $WORK/gfinal
    ./run.sh 2 0 71 --spp 28 --out $WORK/gfinal
    ./run.sh 3 0 77 --spp 32 --out $WORK/gfinal
    ./finish.sh out.mp4

Dashboard: `ui/sales.html` (`draw(frame)`; totals are summed from the chart data). Set, light and wind: `garden.py`. Camera: `pose()` in `render.py`.
Modelling helpers and the laptop come from `../desk-dash`.
