"""Gångbron över bangården, Smålands museum och Stadshotellet.

  gangbron      – stålbro med fackverk och gallerräcke på stålbockar, trappor i båda ändar (foton 1900, 1949, 1956).
  museet        – Smålands museum: ljust, klassiskt, mittparti med fronton och lanternin (foton ca 1900–1912).
  stadshotellet – två våningar, ljus puts, valmat mörkt tak, mot Stortorget i norr (foto 1880).

Origo är byggnadens mitt. +X öster, +Y norr. Kör:  python byggnader.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import (reset, mat, box, hip_roof, gable_roof, cylinder, window_row, join_all, export, render, beam, frustum)


def gangbron():
    reset()
    steel = mat("stal", "#3b3d3f", 0.5, 0.6)
    deck_m = mat("dack", "#6b645a")
    lamp = mat("lampa", "#f1e6c0")
    L, z, w = 44, 7.0, 2.6
    box("dack", w, L, 0.35, 0, 0, z - 0.35, deck_m)
    for sx in (-w / 2, w / 2):
        beam(f"under{sx}", (sx, -L / 2, z), (sx, L / 2, z), 0.3, steel)
        beam(f"over{sx}", (sx, -L / 2, z + 1.4), (sx, L / 2, z + 1.4), 0.22, steel)
        n = 22
        for i in range(n + 1):
            y = -L / 2 + i * L / n
            beam(f"stolpe{sx}{i}", (sx, y, z), (sx, y, z + 1.4), 0.12, steel)
            if i < n:
                y2 = y + L / n
                beam(f"diag{sx}{i}", (sx, y, z), (sx, y2, z + 1.4), 0.08, steel)
                beam(f"diagb{sx}{i}", (sx, y, z + 1.4), (sx, y2, z), 0.08, steel)
    # bockar mellan spåren (spåren ligger vid y = 6 och y = -2)
    for y in (16, 2, -12):
        for sx in (-1, 1):
            beam(f"ben{y}{sx}", (sx * 1.3, y, z - 0.3), (sx * 2.6, y, 0), 0.35, steel)
        beam(f"tvar{y}", (-2.2, y, 2.5), (2.2, y, 2.5), 0.2, steel)
        beam(f"kryss{y}", (-2.4, y, 1), (1.6, y, z - 0.5), 0.15, steel)
    # trappor i båda ändar
    for s in (1, -1):
        steps = 18
        for i in range(steps):
            zz = z - (i + 1) * z / steps
            box(f"steg{s}{i}", w, 0.7, 0.2, 0, s * (L / 2 + 0.35 + i * 0.7), zz, deck_m)
        end = s * (L / 2 + steps * 0.7)
        for sx in (-w / 2, w / 2):
            beam(f"trappvang{s}{sx}", (sx, s * L / 2, z), (sx, end, 0), 0.25, steel)
            beam(f"trappracke{s}{sx}", (sx, s * L / 2, z + 1.1), (sx, end, 1.1), 0.1, steel)
            beam(f"trappstod{s}{sx}", (sx, s * L / 2, z), (sx, s * L / 2, 0), 0.3, steel)
        # lyktor
        beam(f"lyktstolpe{s}", (w / 2, s * 10, z + 1.4), (w / 2, s * 10, z + 4), 0.12, steel)
        box(f"lykta{s}", 0.5, 0.5, 0.6, w / 2, s * 10, z + 4, lamp)
    return join_all("gangbron")


def museet():
    reset()
    wall = mat("puts", "#ebe3d1")
    trim = mat("lister", "#f7f3ea")
    base = mat("sockel", "#8f8a80")
    roof = mat("tak", "#4d4c48", 0.7)
    copper = mat("koppar", "#5e8f78", 0.55, 0.3)
    glass = mat("glas", "#27303a", 0.3)
    box("sockel", 45, 19, 1.4, 0, 0, 0, base)
    box("huvud", 44, 18, 11, 0, 0, 0, wall)
    box("gesims", 45, 19, 0.6, 0, 0, 11, trim)
    hip_roof("tak", 44, 18, 5, 0, 0, 11.6, roof)
    # mittrisalit med fronton mot norr (mot stationen)
    box("risalit", 12, 20, 12.5, 0, 0, 0, wall)
    box("risalit_gesims", 12.6, 20.6, 0.6, 0, 0, 12.5, trim)
    gable_roof("fronton", 12.6, 20.6, 3.2, 0, 0, 13.1, roof, "y")
    frustum("kupol_bas", 3.4, 3.4, 2.5, 0, 0, 15.5, wall, 8)
    frustum("kupol", 3.6, 1.2, 3, 0, 0, 18, copper, 8)
    cylinder("lanternin", 1.1, 2.2, 0, 0, 21, wall, 8)
    frustum("lanternin_tak", 1.4, 0.1, 1.6, 0, 0, 23.2, copper, 8)
    for side, y in (("N", 9), ("S", -9)):
        for z in (2.2, 7):
            window_row(f"v{side}{z}", side, 15, 4, z, 1.5, 2.8, trim, glass, -14.5, y)
            window_row(f"o{side}{z}", side, 15, 4, z, 1.5, 2.8, trim, glass, 14.5, y)
        window_row(f"r{side}", side, 9, 3, 6.6, 1.6, 3.6, trim, glass, 0, y + (1 if side == "N" else -1), arch=True)
    window_row("port", "N", 3, 1, 1.4, 2.4, 4, trim, mat("dorr", "#4a3628"), 0, 10.05, arch=True)
    return join_all("museet")


def stadshotellet():
    reset()
    wall = mat("puts", "#e8dcc2")
    trim = mat("lister", "#f5efe0")
    base = mat("sockel", "#8f8a80")
    roof = mat("tak", "#3f3d3a", 0.7)
    glass = mat("glas", "#27303a", 0.3)
    door = mat("dorr", "#4a3628")
    yN = 10  # huvudbyggnaden ligger mot torget i norr
    box("sockel", 36.4, 16.4, 1.2, 0, yN, 0, base)
    box("huvud", 36, 16, 10.5, 0, yN, 0, wall)
    box("gesims", 36.8, 16.8, 0.5, 0, yN, 10.5, trim)
    hip_roof("tak", 36, 16, 5.5, 0, yN, 11, roof)
    box("mitt", 10, 16.8, 11, 0, yN, 0, wall)
    box("mitt_gesims", 10.6, 17.4, 0.5, 0, yN, 11, trim)
    for z in (2, 6.5):
        window_row(f"fN{z}", "N", 34, 11, z, 1.4, 2.6, trim, glass, 0, yN + 8.45)
        window_row(f"fS{z}", "S", 34, 9, z, 1.4, 2.6, trim, glass, 0, yN - 8)
    window_row("port", "N", 3, 1, 1.2, 2.4, 3.8, trim, door, 0, yN + 8.75, arch=True)
    box("balkong", 6, 1.4, 0.3, 0, yN + 9.2, 5.6, trim)
    for i in range(4):
        box(f"skorsten{i}", 0.9, 0.9, 3, -13 + i * 8.7, yN, 14, mat("tegel", "#7a3a2c"))
    # gårdsflygel mot söder
    box("flygel", 12, 18, 8, 10, -7, 0, wall)
    gable_roof("flygel_tak", 12, 18, 4, 10, -7, 8, roof, "y")
    window_row("flygelW", "W", 16, 5, 2.2, 1.2, 2.4, trim, glass, 4, -7)
    return join_all("stadshotellet")


if __name__ == "__main__":
    out = sys.argv[1]
    rdir = sys.argv[2] if len(sys.argv) > 2 else None
    for name, fn, tgt, dist, yaw in (("gangbron", gangbron, (0, 0, 4), 90, -60),
                                     ("museet", museet, (0, 0, 8), 90, 150),
                                     ("stadshotellet", stadshotellet, (0, 3, 6), 90, 160)):
        fn()
        export(os.path.join(out, f"{name}.glb"))
        if rdir:
            render(os.path.join(rdir, f"{name}.png"), target=tgt, dist=dist, yaw=yaw, pitch=22)
