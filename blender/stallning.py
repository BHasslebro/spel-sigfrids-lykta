"""Byggnadsställning runt domkyrkans västtorn under renoveringen 1958–60 (färgbilder 1956 och 1959).

Samma koordinater som domkyrkan.py: spirorna står vid x = -18.5, y = ±3.64. Kör:  python stallning.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import reset, mat, box, beam, join_all, export, render


# Klätterbanan i spelet (samma x som i 1959.html): luckor i sydsidans plankgång per plan (lv = höjd/2)
# och stegpinnar som saknas. Lösa plankor (lv 2 och 12) läggs dit av spelet så att de kan brista.
GAPS = {2: [(-19.4, -17.4)], 6: [(-20.1, -18.9)], 10: [(-20.4, -16.6)], 12: [(-20.4, -19.2)]}
MISSING_RUNGS = {2: range(9, 13), 6: range(9, 13)}


def build():
    reset()
    wood = mat("virke", "#a88a62")
    plank = mat("plank", "#8f7656")
    x0, x1, y0, y1, top = -23.2, -13.6, -10.6, 10.6, 31
    poles = []
    for i in range(6):
        x = x0 + i * (x1 - x0) / 5
        poles += [(x, y0), (x, y1)]
    for j in range(1, 10):
        y = y0 + j * (y1 - y0) / 10
        poles += [(x0, y), (x1, y)]
    for k, (x, y) in enumerate(poles):
        beam(f"stolpe{k}", (x, y, 0), (x, y, top), 0.16, wood)
    for lv in range(1, 16):
        z = lv * 2
        height = z - 0.05 if lv % 2 == 0 else z
        for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
            beam(f"rigel{lv}{a}", (*a, height), (*b, height), 0.1, wood)
        if lv % 2 == 0:
            # Plankorna ligger på riglarna. Låt gavlarna sluta vid långsidornas
            # innerkant så att hörnen inte har dubbla ytor.
            for name, cx, cy, sx, sy in (("N", (x0 + x1) / 2, y1 - 0.5, x1 - x0, 1.1),
                                         ("W", x0 + 0.5, 0, 1.1, y1 - y0 - 2.1), ("E", x1 - 0.5, 0, 1.1, y1 - y0 - 2.1)):
                box(f"plank{lv}{name}", sx, sy, 0.08, cx, cy, z, plank)
            # sydsidans plankgång, med luckor där spelets klätterbana har lösa eller saknade plankor
            xs = [x0]
            for a, b in GAPS.get(lv, []):
                xs += [a, b]
            xs.append(x1)
            for k in range(0, len(xs), 2):
                a, b = xs[k], xs[k + 1]
                box(f"plank{lv}S{k}", b - a, 1.1, 0.08, (a + b) / 2, y0 + 0.5, z, plank)
    # diagonala stag på västsidan och sydsidan
    for i in range(5):
        xa = x0 + i * (x1 - x0) / 5
        xb = x0 + (i + 1) * (x1 - x0) / 5
        beam(f"stagS{i}", (xa, y0, 0), (xb, y0, top - 1), 0.08, wood)
    for j in range(5):
        ya = y0 + j * (y1 - y0) / 5
        yb = y0 + (j + 1) * (y1 - y0) / 5
        beam(f"stagW{j}", (x0, ya, 0), (x0, yb, top - 1), 0.08, wood)
    # Förankra överbyggnaden i det smalare tornet. Förbindelserna ligger under
    # arbetsplanen så att luckorna i klätterbanan förblir öppna.
    for sign in (-1, 1):
        for x in (-21.28, -15.52):
            for z in (20, 24, 28):
                beam("förankring", (x, sign*10.6, z-.08), (x, sign*7.16, z-.08), .14, wood)
                beam("konsol", (x, sign*10.6, z-1.6), (x, sign*7.5, z-.08), .1, wood)
    # Smala ställningsspiror över det översta planet och en stege till huven.
    for y in (-8.48, -4.24, 4.24, 8.48):
        beam("spira", (x0, y, 30), (x0, y, 34.8), .105, wood)
    for y in (4.1, 4.69):
        beam("vange", (-23.45, y, 28), (-22.42, y, 36), .08, wood)
    for i in range(1, 23):
        x, z = -23.45+i*.045, 28+i*.35
        beam("pinne", (x, 4.1, z), (x, 4.69, z), .055, plank)
    # stegar på utsidan av sydsidan, varannan till vänster och höger, mellan plankgolven (var fjärde meter)
    for i in range(7):
        lx = -21.4 if i % 2 == 0 else -15.4
        ly = y0 - 0.2
        for sx in (-0.25, 0.25):
            beam(f"stege{i}{sx}", (lx + sx, ly, i * 4), (lx + sx, ly, i * 4 + 5), 0.08, wood)
        for k in range(1, 14):
            if k in MISSING_RUNGS.get(i, ()):
                continue
            beam(f"pinne{i}_{k}", (lx - 0.25, ly, i * 4 + k * 0.33), (lx + 0.25, ly, i * 4 + k * 0.33), 0.05, wood)
    # räcke på översta planet
    beam("racke_topp", (x0, y0 - 0.08, 29.1), (x1, y0 - 0.08, 29.1), 0.08, wood)
    return join_all("stallning")


if __name__ == "__main__":
    build()
    export(os.path.join(sys.argv[1], "stallning.glb"))
    if len(sys.argv) > 2:
        render(os.path.join(sys.argv[2], "stallning.png"), target=(-18, 0, 14), dist=80, yaw=-120, pitch=18)
