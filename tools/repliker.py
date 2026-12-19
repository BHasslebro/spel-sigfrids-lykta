"""Bygg spelets fristående repliker och munrörelser med Python 3 och ffmpeg."""
import array
import json
import math
from pathlib import Path
import subprocess
import sys

assets = Path(__file__).resolve().parents[1] / "assets"
folder = assets / "repliker"


def levels(path):
    # 50 ms per prov, samma format som speechLevel i mixamo.js.
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000",
        "-af", "highpass=f=180,lowpass=f=1500", "-f", "s16le", "-"
    ])
    samples = array.array("h", raw)
    if sys.byteorder != "little":
        samples.byteswap()
    frames = [samples[i:i+800] for i in range(0, len(samples), 800)]
    rms = [math.sqrt(sum(v*v for v in f)/len(f)) for f in frames]
    peak = sorted(rms)[int(.94*len(rms))]
    if not peak:
        raise ValueError(f"Tyst inspelning i {path}")
    return "".join(str(min(9, round(9*math.sqrt(x/peak))) if x > peak*.045 else 0)
                   for x in rms) + "0"


lines = json.loads((folder / "manus.json").read_text(encoding="utf-8"))
clips = {key: dict(text=text, levels=levels(folder / (key+".mp3")))
         for key, text in lines.items()}
(assets / "repliker.js").write_text(
    "// Genererad av tools/repliker.py\nconst repliker=" +
    json.dumps(clips, ensure_ascii=False, indent=2) + ";\n" +
    """function spoken(clip,extra="",before=""){
  return {clip,text:before+repliker[clip].text+extra};
}
""", encoding="utf-8")
