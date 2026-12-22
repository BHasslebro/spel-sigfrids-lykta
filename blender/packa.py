"""Packar .glb-filer till en .js-fil (base64), eftersom artefaktsidan inte serverar .glb.

Kör:  python blender/packa.py                         -> models/modeller.js med alla utom figurerna och 1959-filerna
      python blender/packa.py modeller1959.js a.glb b.glb  -> bara de angivna filerna
"""
import base64, glob, json, os, sys
root = os.path.join(os.path.dirname(__file__), "..", "models")
ONLY_1959 = {"stallning.glb", "putshus2.glb", "putshus3.glb", "trahus.glb", "bibliotek.glb", "person.glb", "bil.glb", "elsa.glb", "murare.glb", "arch.glb", "vakt.glb", "mamma.glb", "hero.glb", "tyke.glb",
             "gunnar.glb", "unaman.glb", "sunaman.glb", "vinaman.glb", "ylva.glb", "grope.glb"}
if len(sys.argv) > 2:
    out, files = sys.argv[1], [os.path.join(root, f) for f in sys.argv[2:]]
else:
    out = "modeller.js"
    files = [p for p in sorted(glob.glob(os.path.join(root, "*.glb"))) if os.path.basename(p) not in ONLY_1959]
data = {os.path.basename(p): base64.b64encode(open(p, "rb").read()).decode() for p in files}
with open(os.path.join(root, out), "w") as f:
    f.write("// Genereras av blender/packa.py – redigera inte för hand.\nwindow.SIGFRID_MODELS=Object.assign(window.SIGFRID_MODELS||{}," + json.dumps(data) + ");\n")
print(out, {k: len(v) for k, v in data.items()})
