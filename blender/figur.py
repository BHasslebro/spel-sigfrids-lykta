"""Gör en riggad figur från Meshy klar för spelet: svetsar ihop hörnen, räknar om normalerna,
skalar figuren till längden 1, packar vikter och texturpunkter som heltal och texturen som JPEG.

Kör:  python blender/figur.py rigg.glb models/vakt.glb 2048
"""
import io, json, struct, sys
import numpy as np
from PIL import Image

src, out, pixels = sys.argv[1], sys.argv[2], int(sys.argv[3])
raw = open(src, "rb").read()
size = struct.unpack("<I", raw[12:16])[0]
doc, blob = json.loads(raw[20:20 + size]), raw[28 + size:]
KIND = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def read(index):
    a = doc["accessors"][index]
    start = doc["bufferViews"][a["bufferView"]].get("byteOffset", 0) + a.get("byteOffset", 0)
    width = WIDTH[a["type"]]
    return np.frombuffer(blob, KIND[a["componentType"]], a["count"] * width, start).reshape(-1, width).copy()


prim = doc["meshes"][0]["primitives"][0]
data = {name: read(i) for name, i in prim["attributes"].items()}
faces = read(prim["indices"]).reshape(-1, 3)
point = data["POSITION"].astype(float)
length = point[:, 1].max() - point[:, 1].min()

# Mjuka normaler: hörn på samma plats delar normal, men skarpa veck behålls.
place = np.unique(np.round(point / length, 5), axis=0, return_inverse=True)[1].reshape(-1)
a, b, c = (point[faces[:, i]] for i in range(3))
flat = np.cross(b - a, c - a)
unit = flat / np.maximum(np.linalg.norm(flat, axis=1, keepdims=True), 1e-12)
corners = place[faces].reshape(-1)
owner = np.repeat(np.arange(len(faces)), 3)
order = np.argsort(corners, kind="stable")
starts = np.r_[0, np.flatnonzero(np.diff(corners[order])) + 1, len(order)]
smooth = np.zeros((len(corners), 3))
for i, j in zip(starts[:-1], starts[1:]):
    here = order[i:j]
    f = owner[here]
    near = unit[f] @ unit[f].T > .35
    smooth[here] = near @ flat[f]
smooth /= np.maximum(np.linalg.norm(smooth, axis=1, keepdims=True), 1e-12)

# Ett hörn per plats, texturpunkt och normal.
flatfaces = faces.reshape(-1)
key = np.concatenate([np.round(point[flatfaces] / length, 5), np.round(data["TEXCOORD_0"][flatfaces], 5), np.round(smooth, 2)], 1)
_, first, index = np.unique(key, axis=0, return_index=True, return_inverse=True)
index = index.reshape(-1)
pick = flatfaces[first]
weights = data["WEIGHTS_0"][pick].astype(float)
weights = np.round(weights / weights.sum(1, keepdims=True) * 255)
weights[np.arange(len(weights)), weights.argmax(1)] += 255 - weights.sum(1)  # summan ska bli exakt 1
coordinates = data["TEXCOORD_0"][pick]
assert coordinates.min() >= 0 and coordinates.max() <= 1
mesh = {"POSITION": (point[pick] / length).astype("<f4"), "NORMAL": smooth[first].astype("<f4"),
        "TEXCOORD_0": np.round(coordinates * 65535).astype("<u2"), "JOINTS_0": data["JOINTS_0"][pick],
        "WEIGHTS_0": weights.astype("u1")}

inverse = read(doc["skins"][0]["inverseBindMatrices"]).reshape(-1, 4, 4)
inverse[:, 3, :3] /= length
for node in doc["nodes"]:
    if "translation" in node:
        node["translation"] = [v / length for v in node["translation"]]

chunk, views, accessors = bytearray(), [], []
def store(array, kind, component, target=None):
    while len(chunk) % 4:
        chunk.append(0)
    view = {"buffer": 0, "byteOffset": len(chunk), "byteLength": array.nbytes}
    if target:
        view["target"] = target
    chunk.extend(array.tobytes())
    views.append(view)
    accessors.append({"bufferView": len(views) - 1, "componentType": component, "count": len(array), "type": kind})
    return len(accessors) - 1


attributes = {}
for name, kind, component in (("POSITION", "VEC3", 5126), ("NORMAL", "VEC3", 5126), ("TEXCOORD_0", "VEC2", 5123),
                              ("JOINTS_0", "VEC4", 5121), ("WEIGHTS_0", "VEC4", 5121)):
    attributes[name] = store(mesh[name], kind, component, 34962)
for name in ("TEXCOORD_0", "WEIGHTS_0"):
    accessors[attributes[name]]["normalized"] = True
accessors[0].update(min=mesh["POSITION"].min(0).tolist(), max=mesh["POSITION"].max(0).tolist())
small = len(first) < 65536
indices = store(index.astype("<u2" if small else "<u4"), "SCALAR", 5123 if small else 5125, 34963)
doc["skins"][0]["inverseBindMatrices"] = store(inverse.reshape(-1, 16).astype("<f4"), "MAT4", 5126)
doc["meshes"][0]["primitives"] = [{"attributes": attributes, "indices": indices, "material": 0}]

colour = doc["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]
image = doc["images"][doc["textures"][colour]["source"]]
view = doc["bufferViews"][image["bufferView"]]
start = view.get("byteOffset", 0)
picture = Image.open(io.BytesIO(blob[start:start + view["byteLength"]])).convert("RGB")
packed = io.BytesIO()
picture.resize((pixels, pixels), Image.LANCZOS).save(packed, "JPEG", quality=92, subsampling=0, optimize=True)
while len(chunk) % 4:
    chunk.append(0)
views.append({"buffer": 0, "byteOffset": len(chunk), "byteLength": packed.tell()})
chunk.extend(packed.getvalue())
while len(chunk) % 4:
    chunk.append(0)
doc["images"] = [{"bufferView": len(views) - 1, "mimeType": "image/jpeg"}]
doc["textures"] = [{"source": 0, **({"sampler": 0} if doc.get("samplers") else {})}]
doc["materials"] = [{"name": "Figur", "doubleSided": True, "pbrMetallicRoughness":
                     {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .8}}]
doc["bufferViews"], doc["accessors"], doc["buffers"] = views, accessors, [{"byteLength": len(chunk)}]
doc.pop("animations", None)
doc["asset"] = {"version": "2.0", "generator": "Meshy, efterbehandlad av blender/figur.py"}

text = json.dumps(doc, separators=(",", ":")).encode()
text += b" " * (-len(text) % 4)
with open(out, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(chunk)))
    f.write(struct.pack("<I4s", len(text), b"JSON") + text)
    f.write(struct.pack("<I4s", len(chunk), b"BIN\0") + chunk)
print(out, "längd", round(length, 3), "m ·", len(faces), "trianglar ·", len(point), "->", len(first), "hörn ·", round((28 + len(text) + len(chunk)) / 1e6, 2), "MB")
