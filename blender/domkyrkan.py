"""Domkyrkan i tre versioner.

  1821       – vitputsad, rödfärgade spåntak, ett torn med kopparhuv och lanternin (teckning 1821).
  trappgavel – ett västtorn med trappgavelkrön och urtavla, trappgavlar längs långhuset (foton ca 1900–1956).
  spiror     – ett västtorn med dubbla spiror (restaureringen 1958–1960).

Kör:  python domkyrkan.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import (reset, mat, box, gable_roof, cylinder, window_row, join_all, export, render, frustum, stepped_gable)
from restaurering import restored


def clock(name, x, y, z, face, m_face, m_hand):
    c = cylinder(name, 1.5, 0.3, x, y, z, m_face, 20, "y" if face in "NS" else "x")
    off = {"N": (0, .2), "S": (0, -.2), "E": (.2, 0), "W": (-.2, 0)}[face]
    h = box(name + "_v", 0.15 if face in "NS" else 0.3, 0.3 if face in "NS" else 0.15, 1.2, x + off[0], y + off[1], z - 0.1, m_hand)
    return c, h


def build(variant):
    reset()
    dark = mat("mork", "#1f1f1f")
    glass = mat("glas", "#2c3440", 0.3)
    plinth = mat("sockel", "#9a958c")
    if variant == "1821":
        # Teckning av N. J. Löfgren, juni 1821: vitputsad, rödfärgade spåntak, kopparklätt torn med huv och lanternin.
        wall = mat("puts", "#efebe2")
        frame = mat("omfattning", "#f6f3ec")
        roof = mat("spantak", "#8a3e2e", 0.9)
        tower_roof = mat("koppar", "#5e8f78", 0.55, 0.3)
        gable_wall = wall
    elif variant == "trappgavel":
        # Fotona omkring 1900, 1955 och 1956: ett västtorn med trappgavelkrön och urtavla, trappgavlar längs långhuset.
        wall = mat("puts", "#e4dbcd")
        frame = mat("omfattning", "#f3eee4")
        roof = mat("skiffer", "#4d4c48", 0.7)
        tower_roof = roof
        gable_wall = mat("gavel", "#e9e2d4")
    elif variant == "spiror":
        restored(dark, glass, plinth)
        return join_all("domkyrkan_spiror")
    else:
        raise ValueError(variant)

    # långhus
    box("sockel", 37, 19, 1.2, 4, 0, 0, plinth)
    box("langhus", 36, 18, 13, 4, 0, 0, wall)
    gable_roof("langhus_tak", 36, 18, 9 if variant == "1821" else 8, 4, 0, 13, roof, "x")
    for side, yy in (("N", 9), ("S", -9)):
        window_row(f"lf{side}", side, 30, 5, 3.5, 2.4, 7, frame, glass, 5, yy, arch=True)
        for i in range(6):
            box(f"strav{side}{i}", 1.2, 1.6, 9 if variant == "1821" else 10, -11 + i * 6, yy + (0.8 if side == "N" else -0.8), 0, wall)
        if variant != "1821":
            # tvärgavlar med trappgavlar mot norr och söder
            for i, gx in enumerate((-10, -3, 4, 11, 18)):  # fem gavlar per sida, foto 1870–75
                gable_roof(f"tvartak{side}{i}", 6.4, 9, 7, gx, yy / 2, 13, roof, "y")
                stepped_gable(f"trapp{side}{i}_", 6.4, 7.5, 5, gx, yy + (0.3 if side == "N" else -0.3), 13, gable_wall, side)
    # kor i öster
    box("kor", 11, 12, 11, 27.5, 0, 0, wall)
    gable_roof("kor_tak", 11, 12, 7, 27.5, 0, 11, roof, "x")
    window_row("korfE", "E", 6, 1, 3.5, 2.4, 6, frame, glass, 33, 0, arch=True)
    for side, yy in (("N", 6), ("S", -6)):
        window_row(f"kf{side}", side, 8, 2, 3.5, 2, 5.5, frame, glass, 27.5, yy, arch=True)
    box("sakristia", 7, 5, 6, 24, 8.5, 0, wall)
    gable_roof("sakristia_tak", 7, 5, 3, 24, 8.5, 6, roof, "x")

    tx = -19
    if variant == "1821":
        box("torn", 9, 9, 27, tx, 0, 0, wall)
        box("torn_list", 9.6, 9.6, 0.6, tx, 0, 27, frame)
        frustum("huv", 6.6, 3.2, 5, tx, 0, 27.6, tower_roof, 8)
        cylinder("lanternin", 1.6, 3.4, tx, 0, 32.6, tower_roof, 8)
        frustum("lanternin_tak", 2.2, 0.3, 2.4, tx, 0, 36, tower_roof, 8)
        box("kors_stam", 0.3, 0.3, 4, tx, 0, 38.2, dark)
        box("kors_arm", 0.3, 1.8, 0.3, tx, 0, 40.8, dark)
        for f, (x, y) in {"N": (tx, 4.6), "S": (tx, -4.6)}.items():
            window_row(f"ljud{f}", f, 5, 2, 20, 1.2, 3.2, frame, glass, x, y, arch=True)
        clock("urW", tx - 4.6, 0, 25, "W", frame, dark)
        clock("urS", tx, -4.6, 25, "S", frame, dark)
        window_row("ljudW", "W", 5, 2, 20, 1.2, 3.2, frame, glass, tx - 4.55, 0, arch=True)
        window_row("portW", "W", 3, 1, 1.2, 2.4, 4, frame, dark, tx - 4.55, 0, arch=True)
    elif variant == "trappgavel":
        box("torn", 10, 10, 31, tx, 0, 0, wall)
        box("torn_fris", 10.4, 10.4, 0.8, tx, 0, 31, frame)
        gable_roof("torn_tak", 10, 10, 6, tx, 0, 31.8, roof, "x")
        stepped_gable("torn_trappW", 10.4, 8, 5, tx - 5, 0, 31.8, wall, "W")
        stepped_gable("torn_trappE", 10.4, 8, 5, tx + 5, 0, 31.8, wall, "E")
        box("flojel", 0.2, 0.2, 2.5, tx, 0, 39.8, dark)
        clock("urW", tx - 5.5, 0, 34, "W", frame, dark)
        clock("urE", tx + 5.5, 0, 34, "E", frame, dark)
        for f, (x, y) in {"N": (tx, 5.05), "S": (tx, -5.05)}.items():
            window_row(f"ljud{f}", f, 6, 2, 24, 1.4, 3.8, frame, glass, x, y, arch=True)
        window_row("ljudW", "W", 6, 2, 24, 1.4, 3.8, frame, glass, tx - 5.05, 0, arch=True)
        cylinder("rosW", 1.4, 0.3, tx - 5.1, 0, 11, glass, 16, "x")
        window_row("portW", "W", 3, 1, 1.2, 2.6, 4.5, frame, dark, tx - 5.05, 0, arch=True)
    return join_all(f"domkyrkan_{variant}")


if __name__ == "__main__":
    out = sys.argv[1]
    rdir = sys.argv[2] if len(sys.argv) > 2 else None
    for v in ("1821", "trappgavel", "spiror"):
        build(v)
        export(os.path.join(out, f"domkyrkan_{v}.glb"))
        if rdir:
            target = (4.33, .38, 31) if v == "spiror" else (3, 0, 14)
            options = dict(dist=147, yaw=-38, size=(900, 1000), lens=62) if v == "spiror" else dict(dist=150, yaw=-130)
            render(os.path.join(rdir, f"domkyrkan_{v}.png"), target=target, pitch=16, **options)
