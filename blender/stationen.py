"""Stationshuset efter fotot från 1905.

Mittdel i två våningar med valmat tak, skorstenar och flaggstång, lägre flyglar på båda sidor
och ett långt perrongtak på stolpar österut längs spåret (södra sidan).

Kör:  python stationen.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import (reset, mat, box, hip_roof, cylinder, window_row, join_all, export, render)


def build():
    reset()
    wall = mat("puts", "#d49a5c")  # ockra enligt färgbilderna 1956 och 1959
    trim = mat("lister", "#ecd2a8")
    base = mat("sockel", "#8f8a80")
    roof = mat("tak", "#5d7a66", 0.7)  # grönmålad plåt 1956–59
    glass = mat("glas", "#27303a", 0.3)
    wood = mat("tra", "#5a4636")
    plat = mat("perrong", "#9c978e")
    flag = mat("flagga", "#2f5aa0")

    # mittdel, två våningar
    box("sockel", 17, 13, 0.8, 0, 0, 0, base)
    box("mitt", 16, 12, 9.5, 0, 0, 0, wall)
    box("gesims", 16.6, 12.6, 0.5, 0, 0, 9.5, trim)
    box("mellanlist", 16.3, 12.3, 0.35, 0, 0, 4.6, trim)
    hip_roof("mitt_tak", 16, 12, 4.5, 0, 0, 10, roof, overhang=0.6)
    for i, x in enumerate((-5, -1.6, 1.6, 5)):
        box(f"skorsten{i}", 0.9, 0.9, 3.2, x, 2.5 if i % 2 else -2.5, 12, mat("tegel", "#7a3a2c"))
    cylinder("flaggstang", 0.12, 9, 0, 0, 14.5, trim, 6)
    box("flagga", 3.2, 0.06, 2, 1.7, 0, 21, flag)
    for face, y in (("N", 6), ("S", -6)):
        window_row(f"ned{face}", face, 14, 5, 1.4, 1.3, 2.4, trim, glass, 0, y)
        window_row(f"upp{face}", face, 14, 5, 5.6, 1.2, 2.2, trim, glass, 0, y)
    window_row("portN", "N", 3, 1, 0.8, 1.8, 3, trim, wood, 0, 6.05)

    # västra flygeln (en våning)
    box("vast", 9, 9, 5, -12.5, -0.5, 0, wall)
    box("vast_list", 9.3, 9.3, 0.35, -12.5, -0.5, 5, trim)
    hip_roof("vast_tak", 9, 9, 3, -12.5, -0.5, 5.3, roof)
    window_row("vastN", "N", 7, 3, 1.3, 1.2, 2.4, trim, glass, -12.5, 4)
    window_row("vastW", "W", 7, 2, 1.3, 1.2, 2.4, trim, glass, -17, -0.5)

    # östra flygeln (en våning), med väntsal mot perrongen
    box("ost", 14, 10, 5.5, 15, -0.5, 0, wall)
    box("ost_list", 14.3, 10.3, 0.35, 15, -0.5, 5.5, trim)
    hip_roof("ost_tak", 14, 10, 3.2, 15, -0.5, 5.8, roof)
    window_row("ostN", "N", 12, 4, 1.3, 1.3, 2.6, trim, glass, 15, 4.5)
    window_row("ostS", "S", 12, 4, 1.3, 1.3, 2.6, trim, glass, 15, -5.5)

    # perrong och perrongtak österut
    box("perrong", 110, 9, 0.6, 30, -10.5, 0, plat)
    length, depth = 72, 6.5
    x0 = 22 + length / 2
    box("perrongtak", length, depth, 0.35, x0, -9.2, 4.3, roof)
    box("perrongtak_kant", length, 0.25, 0.6, x0, -12.4, 4.0, wood)
    for i in range(15):
        x = 23 + i * (length - 2) / 14
        box(f"stolpe{i}", 0.3, 0.3, 4.3, x, -11.6, 0.6, wood)
    # bänkar och staket mot stationsplanen
    for i in range(4):
        box(f"bank{i}", 2.2, 0.6, 0.5, 30 + i * 12, -7.4, 0.6, wood)
    box("staket", 30, 0.15, 1.2, -32, -6.5, 0, trim)
    return join_all("stationen")


if __name__ == "__main__":
    out = sys.argv[1]
    rdir = sys.argv[2] if len(sys.argv) > 2 else None
    build()
    export(os.path.join(out, "stationen.glb"))
    if rdir:
        render(os.path.join(rdir, "stationen.png"), target=(18, -4, 4), dist=95, yaw=-112, pitch=12)
        render(os.path.join(rdir, "stationen_spar.png"), target=(10, -4, 5), dist=80, yaw=60, pitch=12)
