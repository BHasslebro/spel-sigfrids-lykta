"""Packar models/*.glb till models/modeller.js (base64), eftersom artefaktsidan inte serverar .glb.

Kör:  python blender/packa.py
"""
import base64, glob, json, os
root = os.path.join(os.path.dirname(__file__), "..", "models")
data = {os.path.basename(p): base64.b64encode(open(p, "rb").read()).decode() for p in sorted(glob.glob(os.path.join(root, "*.glb")))}
with open(os.path.join(root, "modeller.js"), "w") as f:
    f.write("// Genereras av blender/packa.py – redigera inte för hand.\nwindow.SIGFRID_MODELS=" + json.dumps(data) + ";\n")
print({k: len(v) for k, v in data.items()})
