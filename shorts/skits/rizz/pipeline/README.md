# How the Felax test shot was made
Scripts run from one scratch folder holding: art/<name>.png (character sheets), up/esr.onnx (Real-ESRGAN x4),
lp/*.onnx (LivePortrait), k/ (Kokoro). Order:
1. rv.py: all 25 lines -> rizz.wav + rizz.json (copy: ../voice_lines.json)
2. et.py b, body.py 0-3 (then stack the four strips into cut/body8.png): enlarge the face panel and the 3/4 body
3. comp.py -> cut/felax34.png (face panel joined to the mirrored body); flatten on #00a040 as cut/fg.png
4. plan.py -> plan.json (mouth, blink, turn, smirk per 15 fps frame)
5. LPI=cut/fg.png LPB=630,312,624 python run.py 0 2 & ... run.py 1 2 -> poses/
6. char.py -> public/rizz/felax34/*.webp; ../set/plates.mjs -> cafe background; snd.py -> test_mix.wav
7. Remotion composition RizzTest, then mux the mix at -14 LUFS
