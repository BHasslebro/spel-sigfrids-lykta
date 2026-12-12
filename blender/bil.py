"""En personbil i 1950-talsstil (rundad sedan, ingen bestämd modell). Lacken heter 'lack' och färgas om i spelet.

Fronten pekar mot -Y (söder). Kör:  python bil.py <utmapp> [rendermapp]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy
import bmesh
from common import reset, mat, export, render, smooth, _obj, join_all


def rounded(name, sx, sy, sz, x, y, z, m, bev=0.18, seg=3, top_taper=1.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        if v.co.z > 0:
            v.co.x *= top_taper
        v.co.x = v.co.x * sx + x
        v.co.y = v.co.y * sy + y
        v.co.z = (v.co.z + 0.5) * sz + z
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, segments=seg, affect="EDGES", profile=0.5)
    return smooth(_obj(name, bm, m))


def wheel(name, x, y, m_tire, m_hub):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.33, radius2=0.33, depth=0.22)
    from mathutils import Matrix
    import math
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, 0.33))
    _obj(name, bm, m_tire)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.17, radius2=0.17, depth=0.24)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, 0.33))
    _obj(name + "_nav", bm, m_hub)


def build():
    reset()
    lack, glas, krom = mat("lack", "#2a2a2c", 0.35, 0.1), mat("glas", "#1c242c", 0.1), mat("krom", "#d8d8d8", 0.2, 0.9)
    dack, lampa, inre = mat("dack", "#161616", 0.9), mat("lampa", "#f4f0d8", 0.2), mat("inre", "#3a2e26")
    rounded("kaross", 1.62, 4.3, 0.62, 0, 0, 0.32, lack, 0.2)
    rounded("rutor", 1.38, 2.2, 0.52, 0, 0.35, 0.86, glas, 0.2, 3, 0.84)
    rounded("tak", 1.2, 2.0, 0.14, 0, 0.42, 1.3, lack, 0.07, 2)
    for sx in (-0.6, 0.6):
        for sy, tilt in ((-0.62, 0.25), (1.38, -0.25)):
            rounded(f"stolpe{sx}{sy}", 0.08, 0.14, 0.5, sx, sy, 0.86, lack, 0.03, 1)
        rounded(f"mittstolpe{sx}", 0.08, 0.1, 0.5, sx * 1.02, 0.35, 0.86, lack, 0.03, 1)
    for sx in (-0.72, 0.72):
        for sy in (-1.35, 1.35):
            rounded(f"skarm{sx}{sy}", 0.3, 1.1, 0.5, sx, sy, 0.38, lack, 0.13)
            wheel(f"hjul{sx}{sy}", sx * 1.02, sy, dack, krom)
    rounded("stotfangare_f", 1.7, 0.14, 0.14, 0, -2.18, 0.34, krom, 0.05)
    rounded("stotfangare_b", 1.7, 0.14, 0.14, 0, 2.18, 0.34, krom, 0.05)
    rounded("grill", 0.7, 0.06, 0.24, 0, -2.16, 0.52, krom, 0.03)
    for sx in (-0.6, 0.6):
        rounded(f"lykta{sx}", 0.22, 0.08, 0.22, sx, -2.17, 0.62, lampa, 0.08)
    return join_all("bil")


if __name__ == "__main__":
    build()
    export(os.path.join(sys.argv[1], "bil.glb"))
    if len(sys.argv) > 2:
        render(os.path.join(sys.argv[2], "bil.png"), target=(0, 0, 0.7), dist=9, yaw=-35, pitch=15)
