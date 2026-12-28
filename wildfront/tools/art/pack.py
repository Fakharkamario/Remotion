"""pack.py RAW_DIR BAKED_DIR ASSETS_DIR : resizes sources into the game's texture set.
*_c.jpg = colour, *_n.png = normal xy + roughness in blue."""
import sys, os, shutil, glob, numpy as np
from PIL import Image
raw, baked, out = sys.argv[1:4]
IMPORT = '''[remap]

importer="texture"
type="CompressedTexture2D"

[deps]

source_file="res://%s"

[params]

compress/mode=2
compress/high_quality=%s
compress/normal_map=2
mipmaps/generate=true
process/fix_alpha_border=false
detect_3d/compress_to=0
'''
def note(p, hq=False):
    if not os.path.exists(p + ".import"): open(p + ".import", "w").write(IMPORT % (os.path.relpath(p, os.path.dirname(out)), "true" if hq else "false"))
def put(c, n, a, dst, size):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.open(c).convert("RGB").resize((size, size), Image.LANCZOS).save(dst + "_c.jpg", quality=92); note(dst + "_c.jpg")
    N = np.array(Image.open(n).convert("RGB").resize((size, size), Image.LANCZOS)); N[..., 2] = np.array(Image.open(a).convert("RGB").resize((size, size), Image.LANCZOS))[..., 1]
    Image.fromarray(N).save(dst + "_n.png"); note(dst + "_n.png", True)
def tex(src, dst, size=1024): d = f"{raw}/t/{src}/"; put(d + "diff.jpg", d + "nor_gl.jpg", d + "arm.jpg", f"{out}/{dst}", size)
def scan(src, dst, size=1024, tag=""):
    g = lambda k: next(p for p in sorted(glob.glob(f"{raw}/m/{src}/textures/*{tag}*{k}_1k.*")) if tag or not any(x in p for x in ("accesories",)))
    try: rough = g("arm")
    except StopIteration: rough = g("rough")
    put(g("diff"), g("nor_gl"), rough, f"{out}/{dst}", size)

for s, d in (("forrest_ground_01", "grass"), ("coast_sand_rocks_02", "forest"), ("grass_path_2", "path"), ("cliff_side", "strata"), ("rock_face_03", "rock"), ("brown_mud_03", "mud"),
             ("concrete_wall_008", "concrete"), ("cracked_concrete", "cracked"), ("rusty_metal_02", "rust"), ("worn_corrugated_iron", "corrugated"), ("green_metal_rust", "greenmetal"), ("large_sandstone_blocks_01", "blocks"), ("asphalt_02", "asphalt"), ("metal_plate", "plate"), ("denim_fabric_04", "canvas"), ("denim_fabric_06", "twill"), ("fabric_leather_01", "leather"), ("wool_boucle", "wool")): tex(s, "ground/" + d, 1024 if d in ("grass", "forest", "strata", "rock", "mud") else 512)
for s, d, z in (("namaqualand_cliff_02", "rocks/cliff", 1024), ("coastal_cliff_01", "rocks/cliff_long", 1024), ("rock_moss_set_01", "rocks/mossy", 1024), ("namaqualand_boulder_02", "rocks/boulder_a", 512), ("namaqualand_boulder_05", "rocks/boulder_b", 512), ("dead_tree_trunk", "rocks/log", 512), ("dry_branches_medium_01", "rocks/branches", 512), ("root_cluster_01", "rocks/roots", 512), ("rock_face_02", "rocks/face", 512),
                ("covered_car", "props/car", 512), ("concrete_road_barrier", "props/barrier", 512), ("old_military_crate", "props/crate", 512), ("ammo_box", "props/ammo_box", 256), ("medical_box", "props/medical_box", 256), ("portable_generator", "props/generator", 512), ("Barrel_01", "props/barrel", 512),
                ("fern_02", "plants/fern", 512), ("shrub_03", "plants/shrub", 512), ("nettle_plant", "plants/nettle", 512), ("grass_medium_01", "plants/grass", 512), ("celandine_01", "plants/flowers", 512),
                ("service_pistol", "weapons/pistol", 1024), ("bolt_action_rifle_7_62", "weapons/rifle", 1024), ("stick_grenade", "weapons/grenade", 256)):
    try: scan(s, d, z)
    except StopIteration: print("no maps for", s)
for s, d, tag in (("jacaranda_tree", "broadleaf", "trunk"), ("fir_tree_01", "fir", "bark"), ("island_tree_02", "thicket", "island_tree_02"), ("tree_small_02", "olive", "tree_small_02"), ("pine_tree_01", "pine", "trunk_a"), ("island_tree_01", "island", "island_tree_01")): scan(s, f"trees/{d}_bark", 512, tag)
for f in glob.glob(baked + "/*"): # existing bakes are left alone
    p = f"{out}/trees/{os.path.basename(f)}"
    if not os.path.exists(p): shutil.copy(f, p)
for p in glob.glob(f"{out}/trees/*_cards.png") + glob.glob(f"{out}/trees/*_far.png"): note(p, True)
note(f"{out}/plants/grass_far.png", True); note(f"{out}/world/cover.png", True); note(f"{out}/world/normal.png", True)
# Clouds: cover and brightness are separated from the photo's blue sky and sun,
# so the game can light the same clouds at any hour.
def hdr(p):
    f = open(p, "rb"); l = b""
    while not l.startswith(b"-Y"): l = f.readline()
    h, w = int(l.split()[1]), int(l.split()[3]); d = np.frombuffer(f.read(), np.uint8); o = np.empty((h, w, 4), np.uint8); i = 0
    for y in range(h):
        i += 4
        for c in range(4):
            x = 0
            while x < w:
                n = int(d[i])
                if n > 128: o[y, x:x + n - 128, c] = d[i + 1]; x += n - 128; i += 2
                else: o[y, x:x + n, c] = d[i + 1:i + 1 + n]; x += n; i += 1 + n
    return o[..., :3] * np.exp2(o[..., 3:].astype(np.float32) - 136)
# Storm panorama, upper half, sRGB-like square-root code with 4x headroom.
h = hdr(f"{raw}/h2/overcast_soil_puresky.hdr"); half = h.shape[0] // 2; h = h / np.median(h[:half].max(-1)) * 0.62
u = (np.sqrt(np.clip(h[:half + 24] / 4.0, 0, 1)) * 255).astype(np.uint8); Image.fromarray(u).resize((2048, 512), Image.LANCZOS).save(f"{out}/sky/storm.png")
open(f"{out}/sky/storm.png.import", "w").write((IMPORT % ("assets/sky/storm.png", "false")).replace("mode=2", "mode=0").replace("mipmaps/generate=true", "mipmaps/generate=false"))
ring = h[int(half * 0.86):int(half * 0.98)].mean(0); k = max(1, ring.shape[0] // 24); ring = np.apply_along_axis(lambda x: np.convolve(np.r_[x, x, x], np.ones(k * 3) / k / 3, "same")[len(x):2 * len(x)], 0, ring)
band = h[int(half * 0.45):half].mean(2).mean(0); best = int(np.argmax(np.convolve(np.r_[band, band, band], np.ones(k * 3), "same")[len(band):2 * len(band)]))
import json; json.dump({"horizon": ring.mean(0).tolist(), "bright": ring[best].tolist(), "bright_u": best / len(band)}, open(f"{out}/sky/storm.json", "w")); print("storm", ring.mean(0), ring[best], best / len(band))
h = hdr(f"{raw}/h/kloofendal_48d_partly_cloudy_puresky.hdr"); m = h.max(-1) + 1e-6; sat = 1 - h.min(-1) / m
half = h.shape[0] // 2; cov = np.clip((0.62 - sat) / 0.42, 0, 1); lum = np.clip(m / np.percentile(m[:half], 93), 0, 1.0) ** 0.8
im = np.stack([cov, lum, cov * 0], -1)[:half]; print("cloud cover %.2f" % cov[:half].mean())
Image.fromarray((im * 255).astype(np.uint8)).resize((2048, 512), Image.LANCZOS).save(f"{out}/sky/clouds.png"); note(f"{out}/sky/clouds.png", True)
