"""Domkyrkan i två versioner.

  torn   – ett brett fyrkantigt västtorn med urtavla och lågt tak, som på fotona från 1900 och 1905.
  spiror – två västtorn med höga spiror och koppartak (dagens utseende).

Kör:  python domkyrkan.py <utmapp> [rendermapp]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import (reset, mat, box, gable_roof, pyramid, cylinder, window_row, join_all, export, render)
import bmesh
import bpy


def spire(name, r, h, x, y, z, material):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=r, radius2=0.05, depth=h)
    for v in bm.verts:
        v.co.x += x
        v.co.y += y
        v.co.z += z + h / 2
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(material)
    return ob


def clock(name, x, y, z, face, m_face, m_hand):
    c = cylinder(name, 1.5, 0.3, x, y, z, m_face, 20, "y" if face in "NS" else "x")
    off = {"N": (0, .2), "S": (0, -.2), "E": (.2, 0), "W": (-.2, 0)}[face]
    h = box(name + "_v", 0.15 if face in "NS" else 0.3, 0.3 if face in "NS" else 0.15, 1.2, x + off[0], y + off[1], z - 0.1, m_hand)
    return c, h


def build(variant):
    reset()
    wall = mat("puts", "#ebe6da")
    plinth = mat("sockel", "#9a958c")
    frame = mat("omfattning", "#f6f3ec")
    glass = mat("glas", "#2c3440", 0.3)
    roof = mat("koppar", "#5e8f78", 0.55, 0.3) if variant == "spiror" else mat("skiffer", "#4d4c48", 0.7)
    dark = mat("mork", "#1f1f1f")

    # långhus
    box("sockel", 37, 19, 1.2, 4, 0, 0, plinth)
    box("langhus", 36, 18, 13, 4, 0, 0, wall)
    gable_roof("langhus_tak", 36, 18, 10, 4, 0, 13, roof, "x")
    for side, yy in (("N", 9), ("S", -9)):
        window_row(f"lf{side}", side, 30, 5, 3.5, 2.2, 7, frame, glass, 5, yy, arch=True)
        for i in range(6):
            box(f"strav{side}{i}", 1.2, 1.6, 10, -11 + i * 6, yy + (0.8 if side == "N" else -0.8), 0, wall)
    # kor i öster
    box("kor", 11, 12, 11, 27.5, 0, 0, wall)
    gable_roof("kor_tak", 11, 12, 7, 27.5, 0, 11, roof, "x")
    window_row("korfE", "E", 6, 1, 3.5, 2.4, 6, frame, glass, 33, 0)
    for side, yy in (("N", 6), ("S", -6)):
        window_row(f"kf{side}", side, 8, 2, 3.5, 2, 5.5, frame, glass, 27.5, yy, arch=True)
    # sakristia
    box("sakristia", 7, 5, 6, 24, 8.5, 0, wall)
    gable_roof("sakristia_tak", 7, 5, 3, 24, 8.5, 6, roof, "x")

    if variant == "torn":
        tx = -19
        box("torn", 10, 10, 33, tx, 0, 0, wall)
        box("torn_krans", 10.8, 10.8, 1, tx, 0, 33, frame)
        pyramid("torn_tak", 10.6, 10.6, 6, tx, 0, 34, roof)
        for dx in (-4.6, 4.6):
            for dy in (-4.6, 4.6):
                pyramid(f"tinne{dx}{dy}", 1.2, 1.2, 3, tx + dx, dy, 34, roof)
        cylinder("lanternin", 0.9, 3, tx, 0, 39, roof, 8)
        for f, (x, y) in {"N": (tx, 5.1), "S": (tx, -5.1)}.items():
            clock(f"ur{f}", x, y, 26, f, frame, dark)
            window_row(f"klock{f}", f, 6, 2, 19, 1.4, 3.6, frame, glass, x, y - (0.05 if f == "N" else -0.05), arch=True)
        clock("urW", tx - 5.1, 0, 26, "W", frame, dark)
        window_row("klockW", "W", 6, 2, 19, 1.4, 3.6, frame, glass, tx - 5.05, 0, arch=True)
        window_row("portW", "W", 3, 1, 1.2, 2.6, 4.5, frame, dark, tx - 5.05, 0, arch=True)
    else:
        tx = -18.5
        box("vastfasad", 9, 7, 20, tx, 0, 0, wall)
        gable_roof("vastfasad_tak", 9, 7, 5, tx, 0, 20, roof, "x")
        for yy in (-6.5, 6.5):
            box(f"torn{yy}", 7, 6.5, 30, tx, yy, 0, wall)
            box(f"torn_krans{yy}", 7.6, 7.1, .8, tx, yy, 30, frame)
            spire(f"spira{yy}", 3.1, 40, tx, yy, 30.8, roof)
            window_row(f"ljud{yy}", "W", 4, 2, 23, 1.2, 3.4, frame, glass, tx - 3.55, yy, arch=True)
            clock(f"ur{yy}", tx - 3.6, yy, 19, "W", frame, dark)
        window_row("portW", "W", 3, 1, 1.2, 2.8, 5, frame, dark, tx - 4.55, 0, arch=True)
        window_row("rosW", "W", 3, 1, 9, 2.6, 6, frame, glass, tx - 4.55, 0, arch=True)
    return join_all(f"domkyrkan_{variant}")


if __name__ == "__main__":
    out = sys.argv[1]
    rdir = sys.argv[2] if len(sys.argv) > 2 else None
    for v in ("torn", "spiror"):
        build(v)
        export(os.path.join(out, f"domkyrkan_{v}.glb"))
        if rdir:
            render(os.path.join(rdir, f"domkyrkan_{v}.png"), target=(3, 0, 14), dist=150, yaw=-130, pitch=16)
