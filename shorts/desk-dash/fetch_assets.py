import json,os,sys,subprocess
B="https://dl.polyhaven.org/file/ph-assets"
def g(u,o):
    os.makedirs(os.path.dirname(o),exist_ok=True)
    r=subprocess.run(["curl","-sf","-o",o,u]); 
    if r.returncode: print("FAIL",u)
for n in ["laminate_floor_02","laminate_floor_03","wood_floor","oak_veneer_01","wood_table_001","rosewood_veneer1","walnut_veneer","dark_wood"]:
    for m in ["diff","rough","nor_gl"]: g(f"{B}/Textures/jpg/2k/{n}/{n}_{m}_2k.jpg",f"tex/{n}_{m}.jpg")
for n in ["potted_plant_01","potted_plant_02","potted_plant_04","anthurium_botany_01","pachira_aquatica_01","calathea_orbifolia_01","modern_arm_chair_01","wicker_basket_01"]:
    f=f"mod/{n}/{n}.gltf"; g(f"{B}/Models/gltf/1k/{n}/{n}_1k.gltf",f)
    try: j=json.load(open(f))
    except Exception as e: continue
    for u in [b["uri"] for b in j.get("buffers",[])]+[i["uri"] for i in j.get("images",[])]:
        if ".." in u or u.startswith("/"): print("skip",u); continue
        ok=f"mod/{n}/{u}"
        if u.endswith(".bin"): g(f"{B}/Models/gltf/4k/{n}/{u}",ok)
        else: g(f"{B}/Models/jpg/1k/{n}/{os.path.basename(u)}",ok)
