"""Run inside the assets directory. All files CC0 from Poly Haven."""
import json,os,subprocess
from concurrent.futures import ThreadPoolExecutor as T
B="https://dl.polyhaven.org/file/ph-assets"
def g(a):
    u,o=a
    if os.path.exists(o): return
    os.makedirs(os.path.dirname(o),exist_ok=True)
    if subprocess.run(["curl","-sf","-o",o,u]).returncode: print("FAIL",u)
H=["garden_nook","rosendal_park_sunset","suburban_garden","meadow_2","autumn_park","belfast_sunset"]
M=["grass_medium_01","grass_medium_02","grass_bermuda_01","dandelion_01","celandine_01","periwinkle_plant","shrub_03","flower_empodium","flower_gazania","flower_heliophila","fern_02","wicker_basket_01","food_apple_01","Lantern_01","watering_can_metal_01","tree_small_02","jacaranda_tree","folding_wooden_stool","WoodenChair_01"]
X=["leafy_grass","weathered_brown_planks","wood_planks","brown_planks_05","sparse_grass"]
with T(8) as p:
    list(p.map(g,[(f"{B}/HDRIs/hdr/4k/{n}_4k.hdr",f"hdri/{n}.hdr") for n in H]+[(f"{B}/Textures/jpg/2k/{n}/{n}_{m}_2k.jpg",f"tex/{n}_{m}.jpg") for n in X for m in("diff","rough","nor_gl")]+[(f"{B}/Models/gltf/1k/{n}/{n}_1k.gltf",f"mod/{n}/{n}.gltf") for n in M]))
    Q=[]
    for n in M:
        j=json.load(open(f"mod/{n}/{n}.gltf"))
        for u in [b["uri"] for b in j.get("buffers",[])]+[i["uri"] for i in j.get("images",[])]:
            if ".." in u or u.startswith("/"): continue
            e=u.rsplit(".",1)[1]
            Q.append((f"{B}/Models/gltf/4k/{n}/{u}" if e=="bin" else f"{B}/Models/{e}/1k/{n}/{os.path.basename(u)}",f"mod/{n}/{u}"))
    Q+=[(f"{B}/Models/png/1k/{n}/{n}_alpha_1k.png",f"mod/{n}/alpha.png") for n in M if n[:5] in("grass","dande","celan","periw","flowe")]
    list(p.map(g,Q))
