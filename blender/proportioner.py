"""Ger vaktmästaren en vuxen mans proportioner: längre ben och överarmar, mindre huvud
och händer, smalare axlar. Ansiktets punkter ligger kvar så att mimiken i mixamo.js stämmer.

Kör på originalet från Meshy (git show 3ca312b:models/vakt.glb), aldrig två gånger:
      python blender/proportioner.py original.glb models/vakt.glb
      python blender/packa.py kyrkbacken.js arch.glb vakt.glb
"""
import json, struct, sys
import numpy as np

LEGS = 1.24           # mellan fotled och höft
UPPER_ARMS = 1.30     # mellan axel och armbåge
TORSO = .86           # bredd
SLEEVES = .85         # ärmarnas tjocklek
HEAD, HANDS = .79, .86
ANKLE, HIP = .10, .355

src, out = sys.argv[1:3]
raw = open(src, "rb").read()
size = struct.unpack("<I", raw[12:16])[0]
doc = json.loads(raw[20:20 + size])
if "proportioner" in doc["asset"].get("extras", {}):
    sys.exit("Modellen är redan omräknad. Börja från originalet.")
blob = bytearray(raw[28 + size:])
nodes, skin = doc["nodes"], doc["skins"][0]


def view(index, kind, width):
    a = doc["accessors"][index]
    start = doc["bufferViews"][a["bufferView"]].get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(blob, kind, a["count"] * width, start).reshape(-1, width)


def matrix(node):
    m = np.eye(4)
    x, y, z, w = node.get("rotation", [0, 0, 0, 1])
    m[:3, :3] = [[1 - 2*(y*y + z*z), 2*(x*y - z*w), 2*(x*z + y*w)],
                 [2*(x*y + z*w), 1 - 2*(x*x + z*z), 2*(y*z - x*w)],
                 [2*(x*z - y*w), 2*(y*z + x*w), 1 - 2*(x*x + y*y)]]
    m[:3, 3] = node.get("translation", [0, 0, 0])
    return m


parent = {c: i for i, n in enumerate(nodes) for c in n.get("children", [])}
def world(i):
    return (world(parent[i]) if i in parent else np.eye(4)) @ matrix(nodes[i])
name = {n.get("name", "").replace("mixamorig:", ""): i for i, n in enumerate(nodes)}
rest = {i: world(i) for i in skin["joints"]}
shoulder = (abs(rest[name["LeftArm"]][0, 3]) + abs(rest[name["RightArm"]][0, 3])) / 2
wrist = (abs(rest[name["LeftHand"]][0, 3]) + abs(rest[name["RightHand"]][0, 3])) / 2
line = np.array([[abs(rest[name["Left" + part]][0, 3]), *rest[name["Left" + part]][1:3, 3]] for part in ("Arm", "ForeArm", "Hand")])
elbow = (abs(rest[name["LeftForeArm"]][0, 3]) + abs(rest[name["RightForeArm"]][0, 3])) / 2


def ramp(v, a, b, width):
    """Sträckan inom a–b, med mjuka kanter."""
    grid = np.linspace(-.6, 1.1, 6801)
    soft = 1 / (1 + np.exp(-(grid - a) / width)) * (1 / (1 + np.exp((grid - b) / width)))
    total = np.concatenate([[0], np.cumsum((soft[1:] + soft[:-1]) / 2 * np.diff(grid))])
    return np.interp(v, grid, total), np.interp(v, grid, soft)


def shape(p, head):
    """head = andel av punkten som hör till huvudet. Den delen står kvar."""
    q = p.copy()
    below, dy = ramp(p[:, 1], ANKLE, HIP, .010)
    whole = ramp(np.array([1.]), ANKLE, HIP, .010)[0]
    q[:, 1] = p[:, 1] - (LEGS - 1) * (whole - below)
    x = np.abs(p[:, 0])
    inner, dx1 = ramp(x, -.5, shoulder, .006)
    inner -= ramp(np.array([0.]), -.5, shoulder, .006)[0]
    arm, dx2 = ramp(x, shoulder, elbow, .006)
    # Kroppen smalnar av, armen sträcks. Benen och skorna följer kroppen till hälften.
    legs = 1 / (1 + np.exp((p[:, 1] - .33) / .03))
    width = (TORSO - 1) * (1 - .5 * legs)
    # Armarna är utsträckta i viloläget. Skor och rockskört på samma bredd ska inte följa med.
    high = (1 - head) / (1 + np.exp((.52 - p[:, 1]) / .012))
    q[:, 0] = p[:, 0] + np.sign(p[:, 0]) * ((1 - head) * width * inner + high * (UPPER_ARMS - 1) * arm)
    # Ärmarna smalnar av kring armens mittlinje. Händerna har sin egen skala.
    thin = (1 - SLEEVES) * high / (1 + np.exp((shoulder + .012 - x) / .012)) / (1 + np.exp((x - wrist) / .008))
    for axis in (1, 2):
        q[:, axis] -= thin * (p[:, axis] - np.interp(x, line[:, 0], line[:, axis]))
    scale = np.stack([1 + (1 - head) * width * dx1 + high * (UPPER_ARMS - 1) * dx2,
                      (1 + (LEGS - 1) * dy) * (1 - thin), 1 - thin], 1)
    return q, scale


attr = doc["meshes"][0]["primitives"][0]["attributes"]
pos, normal = view(attr["POSITION"], "<f4", 3), view(attr["NORMAL"], "<f4", 3)
joints, weights = view(attr["JOINTS_0"], "u1", 4), view(attr["WEIGHTS_0"], "<f4", 4)
face = [skin["joints"].index(name[n]) for n in ("Head", "HeadTop_End", "headfront")]
neck = skin["joints"].index(name["Neck"])
head = np.where(np.isin(joints, face), weights, 0).sum(1) + .5 * np.where(joints == neck, weights, 0).sum(1)
new, scale = shape(pos.astype(float), np.clip(head, 0, 1))
bent = normal / scale
bent /= np.linalg.norm(bent, axis=1, keepdims=True)
pos[:], normal[:] = new, bent
doc["accessors"][attr["POSITION"]].update(min=pos.min(0).tolist(), max=pos.max(0).tolist())

# Flytta lederna på samma sätt och räkna om skelettets viloläge.
moved = {}
for i, m in rest.items():
    label = nodes[i]["name"].replace("mixamorig:", "")
    keep = 1. if label in ("Head", "HeadTop_End", "headfront") else .5 if label == "Neck" else 0.
    moved[i] = m.copy()
    moved[i][:3, 3] = shape(m[None, :3, 3], np.array([keep]))[0][0]
inverse = view(skin["inverseBindMatrices"], "<f4", 16)
armature = parent[name["Hips"]]
for k, i in enumerate(skin["joints"]):
    up = moved.get(parent[i], world(armature))
    nodes[i]["translation"] = (np.linalg.inv(up) @ moved[i][:, 3])[:3].tolist()
    nodes[i].pop("scale", None)
    inverse[k] = np.linalg.inv(moved[i]).T.reshape(16)

# Huvud och händer krymper kring sin led. Hela figuren lyfts så att skorna når marken.
nodes[name["Head"]]["scale"] = [HEAD] * 3
for side in ("LeftHand", "RightHand"):
    nodes[name[side]]["scale"] = [HANDS] * 3
nodes[armature]["translation"] = [0, float(-pos[:, 1].min()), 0]
doc["asset"].setdefault("extras", {})["proportioner"] = 1

text = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
text += b" " * (-len(text) % 4)
with open(out, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(blob)))
    f.write(struct.pack("<I4s", len(text), b"JSON") + text)
    f.write(struct.pack("<I4s", len(blob), b"BIN\0") + blob)
top = rest[name["Head"]][1, 3]
height = top + (pos[:, 1].max() - top) * HEAD - pos[:, 1].min()
print("Höjd i modellens mått:", round(height, 4), "· axel", round(shoulder, 3), "· armbåge", round(elbow, 3))
