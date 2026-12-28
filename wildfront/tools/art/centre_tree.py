"""centre_tree.py TREE.glb... : moves each tree so its trunk stands on the origin.

Several scans keep the position they had in their source scene. Safe to repeat.
"""
import json, struct, sys, numpy as np

for path in sys.argv[1:]:
    raw = bytearray(open(path, "rb").read())
    n = struct.unpack("<I", raw[12:16])[0]
    doc = json.loads(raw[20:20 + n]); start = 28 + n

    def points(accessor):
        a = doc["accessors"][accessor]; v = doc["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5126, "expected plain float positions"
        return np.ndarray((a["count"], 3), "<f4", raw, start + v.get("byteOffset", 0) + a.get("byteOffset", 0), (v.get("byteStride", 12), 4))

    lod0 = next(x for x in doc["nodes"] if x["name"] == "LOD0")
    wood = points(doc["meshes"][lod0["mesh"]]["primitives"][0]["attributes"]["POSITION"])
    base = wood[wood[:, 1] < wood[:, 1].min() + 0.06 * np.ptp(wood[:, 1])]
    shift = (base.min(0) + base.max(0)) / 2; shift[1] = 0
    radius = np.median(np.hypot(*(base - shift)[:, [0, 2]].T))
    for index in {p["attributes"]["POSITION"] for m in doc["meshes"] for p in m["primitives"]}:
        p = points(index); p -= shift.astype(np.float32)
        doc["accessors"][index]["min"] = p.min(0).tolist(); doc["accessors"][index]["max"] = p.max(0).tolist()
    text = json.dumps(doc, separators=(",", ":")).encode(); text += b" " * (-len(text) % 4)
    body = bytes(raw[20 + n:])
    out = struct.pack("<III", 0x46546C67, 2, 20 + len(text) + len(body)) + struct.pack("<II", len(text), 0x4E4F534A) + text + body
    open(path, "wb").write(out)
    print(path, "moved %.2f %.2f" % (shift[0], shift[2]), "trunk radius %.2f" % radius)
