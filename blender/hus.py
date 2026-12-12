"""Vanliga stadshus kring domkyrkan omkring 1959 (efter färgbilderna 1956, 1959 och 1966).

  putshus2  – två våningar, ockragul puts, sadeltak i rött tegel, takkupor och skorstenar
  putshus3  – tre våningar, ljusgul puts, valmat plåttak, gesims och balkong
  trahus    – en och en halv våning, rödfärgad panel med vita knutar, brant sadeltak
  bibliotek – två våningar i rött tegel med rundbågiga fönster och valmat tak

Framsidan (med dörren) vetter mot söder (-Y). Origo i husets mitt vid marken. Kör:  python hus.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import (reset, mat, box, hip_roof, gable_roof, pitched_roof, gable_wall, cylinder, window_row, join_all, export, render, gutters)


def dormer(prefix, x, y, z, w, wall, roof, frame, glass):
    box(prefix, w, 2.2, 1.8, x, y, z, wall)
    gable_roof(prefix + "_tak", w, 2.2, 0.9, x, y, z + 1.8, roof, "y", 0.15)
    window_row(prefix + "_f", "S", w, 1, z + 0.35, w * 0.5, 1.1, frame, glass, x, y - 1.1)


def putshus2():
    reset()
    W, D, H = 14, 10, 7
    wall, base = mat("puts", "#d9b46a"), mat("sockel", "#8a847a")
    roof, frame, glass = mat("tegeltak", "#9a4430", 0.8), mat("snickeri", "#f1ead8"), mat("glas", "#2a333d", 0.25)
    door, brick = mat("dorr", "#5b3b28"), mat("tegel", "#7a3a2c")
    box("sockel", W + 0.2, D + 0.2, 0.7, 0, 0, 0, base)
    box("vagg", W, D, H, 0, 0, 0, wall)
    box("gesims", W + 0.3, D + 0.3, 0.3, 0, 0, H - 0.3, frame)
    box("mellanlist", W + 0.1, D + 0.1, 0.15, 0, 0, 3.6, frame)
    gable_wall("gavel", W, D, 4.2, 0, 0, H, wall, "x")
    pitched_roof("tak", W, D, 4.2, 0, 0, H, roof, "x")
    for z in (1.2, 4.4):
        window_row(f"fS{z}", "S", W - 2, 5, z, 1.1, 1.7, frame, glass, 0, -D / 2)
        window_row(f"fN{z}", "N", W - 2, 5, z, 1.1, 1.7, frame, glass, 0, D / 2)
    window_row("fW", "W", D - 3, 2, 4.4, 1.0, 1.6, frame, glass, -W / 2, 0)
    window_row("fE", "E", D - 3, 2, 4.4, 1.0, 1.6, frame, glass, W / 2, 0)
    box("dorr", 1.4, 0.6, 2.4, 0, -D / 2, 0.7, door)
    box("trappa", 2.2, 0.9, 0.5, 0, -D / 2 - 0.45, 0, base)
    for x in (-3.5, 3.5):
        dormer(f"kupa{x}", x, -D / 4, H + 0.4, 2.2, wall, roof, frame, glass)
    for x in (-4, 4):
        box(f"skorsten{x}", 0.8, 0.8, 2.2, x, 1, H + 3.2, brick)
    gutters("p2", W, D, H, "x", mat("platgra", "#6f706c", 0.5, 0.4))
    return join_all("putshus2")


def putshus3():
    reset()
    W, D, H = 13, 11, 10.5
    wall, base = mat("puts", "#ead9a4"), mat("sockel", "#8a847a")
    roof, frame, glass = mat("platak", "#55534f", 0.6, 0.2), mat("snickeri", "#f6f1e4"), mat("glas", "#2a333d", 0.25)
    door, brick, iron = mat("dorr", "#4a3626"), mat("tegel", "#7a3a2c"), mat("smide", "#262626")
    box("sockel", W + 0.2, D + 0.2, 0.9, 0, 0, 0, base)
    box("vagg", W, D, H, 0, 0, 0, wall)
    box("gesims", W + 0.5, D + 0.5, 0.45, 0, 0, H - 0.45, frame)
    for z in (3.6, 7.0):
        box(f"list{z}", W + 0.1, D + 0.1, 0.15, 0, 0, z, frame)
    hip_roof("tak", W, D, 3.2, 0, 0, H, roof)
    for z in (1.3, 4.5, 7.8):
        window_row(f"fS{z}", "S", W - 1.6, 5, z, 1.1, 1.9, frame, glass, 0, -D / 2)
        window_row(f"fN{z}", "N", W - 1.6, 5, z, 1.1, 1.9, frame, glass, 0, D / 2)
        window_row(f"fW{z}", "W", D - 2, 3, z, 1.0, 1.8, frame, glass, -W / 2, 0)
        window_row(f"fE{z}", "E", D - 2, 3, z, 1.0, 1.8, frame, glass, W / 2, 0)
    box("balkong", 3.4, 1.1, 0.2, 0, -D / 2 - 0.55, 4.3, base)
    box("racke", 3.4, 0.06, 0.9, 0, -D / 2 - 1.08, 4.5, iron)
    box("dorr", 1.6, 0.6, 2.7, 0, -D / 2, 0.9, door)
    box("trappa", 2.6, 1.0, 0.9, 0, -D / 2 - 0.5, 0, base)
    for x in (-4, 4):
        box(f"skorsten{x}", 0.8, 0.8, 2.0, x, 0, H + 1.4, brick)
    gutters("p3", W, D, H, "x", mat("platgra", "#6f706c", 0.5, 0.4))
    return join_all("putshus3")


def trahus():
    reset()
    W, D, H = 11, 8, 4.6
    wall, base = mat("panel", "#8e3a2c"), mat("sockel", "#7f7a70")
    roof, frame, glass = mat("tak", "#3f3d3a", 0.8), mat("snickeri", "#f1ead8"), mat("glas", "#2a333d", 0.25)
    door, brick = mat("dorr", "#e6dcc4"), mat("tegel", "#7a3a2c")
    box("sockel", W + 0.2, D + 0.2, 0.6, 0, 0, 0, base)
    box("vagg", W, D, H, 0, 0, 0, wall)
    for x in (-W / 2, W / 2):
        for y in (-D / 2, D / 2):
            box(f"knut{x}{y}", 0.3, 0.3, H, x, y, 0, frame)
    gable_wall("gavel", W, D, 4.4, 0, 0, H, wall, "x")
    pitched_roof("tak", W, D, 4.4, 0, 0, H, roof, "x", 0.45)
    window_row("fS", "S", W - 2, 4, 1.3, 1.0, 1.5, frame, glass, 0, -D / 2)
    window_row("fN", "N", W - 2, 4, 1.3, 1.0, 1.5, frame, glass, 0, D / 2)
    window_row("fW", "W", 2, 1, H + 0.5, 0.9, 1.3, frame, glass, -W / 2, 0)
    window_row("fE", "E", 2, 1, H + 0.5, 0.9, 1.3, frame, glass, W / 2, 0)
    box("dorr", 1.1, 0.6, 2.2, 0, -D / 2, 0.6, door)
    box("farstukvist", 2.4, 1.6, 0.5, 0, -D / 2 - 0.8, 0, base)
    gable_roof("farstutak", 2.6, 1.8, 0.8, 0, -D / 2 - 0.8, 2.9, roof, "y", 0.1)
    box("skorsten", 0.8, 0.8, 2.6, 2, 0.6, H + 2.4, brick)
    gutters("th", W, D, H, "x", mat("platgra", "#6f706c", 0.5, 0.4))
    return join_all("trahus")


def bibliotek():
    reset()
    W, D, H = 26, 10, 9
    wall, base = mat("tegel", "#a95a42"), mat("sockel", "#8a847a")
    roof, frame, glass = mat("tak", "#4b4a47", 0.7), mat("sandsten", "#e3d6bb"), mat("glas", "#2a333d", 0.25)
    door = mat("dorr", "#3f2e22")
    box("sockel", W + 0.3, D + 0.3, 1.0, 0, 0, 0, base)
    box("vagg", W, D, H, 0, 0, 0, wall)
    box("gesims", W + 0.5, D + 0.5, 0.5, 0, 0, H - 0.5, frame)
    box("mellanlist", W + 0.1, D + 0.1, 0.3, 0, 0, 4.4, frame)
    hip_roof("tak", W, D, 3.6, 0, 0, H, roof)
    for side, y in (("S", -D / 2), ("N", D / 2)):
        window_row(f"u{side}", side, W - 3, 8, 1.6, 1.2, 2.1, frame, glass, 0, y, arch=True)
        window_row(f"o{side}", side, W - 3, 8, 5.4, 1.2, 2.3, frame, glass, 0, y, arch=True)
    box("risalit", 6, 0.6, H + 1.2, 0, -D / 2 - 0.3, 0, wall)
    gable_roof("fronton", 6.4, 1.0, 1.6, 0, -D / 2 - 0.3, H + 1.2, frame, "y", 0.1)
    box("port", 2.0, 0.6, 3.2, 0, -D / 2 - 0.65, 1.0, door)
    box("trappa", 3.6, 1.6, 1.0, 0, -D / 2 - 1.2, 0, base)
    gutters("bi", W, D, H, "x", mat("platgra", "#6f706c", 0.5, 0.4))
    return join_all("bibliotek")


if __name__ == "__main__":
    out = sys.argv[1]
    rdir = sys.argv[2] if len(sys.argv) > 2 else None
    for fn in (putshus2, putshus3, trahus, bibliotek):
        fn()
        export(os.path.join(out, f"{fn.__name__}.glb"))
        if rdir:
            render(os.path.join(rdir, f"{fn.__name__}.png"), target=(0, 0, 5), dist=45 if fn is not bibliotek else 60, yaw=-30, pitch=20)
