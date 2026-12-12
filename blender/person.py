"""En ledad person i låg polygon för 1959-kapitlet.

Delarna är egna objekt med origo i leden, så att three.js kan vrida dem:
  ben_v, ben_h (höft), arm_v, arm_h (axel), huvud (nacke). Allt hänger under 'person'.
Material med fasta namn som spelet färgar om per person: rock, byxor, skjorta, hy, har, hatt, skor.
Tillbehör som spelet visar eller döljer: hatt, keps, har_kort, har_knut, rulle, forklade, kjol.

Kör:  python person.py <utmapp> [rendermapp]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy
import bmesh
from common import reset, mat, export, render, smooth


def part(name, parent, pivot):
    ob = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(ob)
    ob.location = pivot
    if parent:
        ob.parent = parent
    return ob


def mesh_from(name, bm, material, parent, smooth_it=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(material)
    ob.parent = parent
    if smooth_it:
        smooth(ob)
    return ob


def taper(sx0, sy0, sx1, sy1, z0, z1, x=0, y=0):
    """Avsmalnande låda från z0 (bredd sx0, djup sy0) till z1."""
    bm = bmesh.new()
    lo = [bm.verts.new((x + a * sx0 / 2, y + b * sy0 / 2, z0)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    hi = [bm.verts.new((x + a * sx1 / 2, y + b * sy1 / 2, z1)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(4):
        bm.faces.new((lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]))
    bm.faces.new(lo[::-1])
    bm.faces.new(hi)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def ball(r, sx=1, sy=1, sz=1, x=0, y=0, z=0, sub=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts:
        v.co.x = v.co.x * sx + x
        v.co.y = v.co.y * sy + y
        v.co.z = v.co.z * sz + z
    return bm


def cyl(r1, r2, h, x=0, y=0, z=0, seg=12):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, z + h / 2))
    return bm


def build():
    reset()
    M = {n: mat(n, c) for n, c in (("rock", "#3b4a5a"), ("byxor", "#30343a"), ("skjorta", "#f1ece0"), ("hy", "#e3b896"),
                                    ("har", "#5b3b22"), ("hatt", "#2a2a2a"), ("skor", "#1e1a17"), ("papper", "#efe8d6"), ("ogon", "#1a1a1a"))}
    root = part("person", None, (0, 0, 0))
    # bål: jacka, skjortkrage, bälte
    body = part("kropp", root, (0, 0, 0))
    mesh_from("jacka", taper(0.36, 0.22, 0.44, 0.25, 0.86, 1.5), M["rock"], body)
    mesh_from("jackskort", taper(0.38, 0.235, 0.36, 0.22, 0.72, 0.88), M["rock"], body)
    mesh_from("krage", taper(0.2, 0.06, 0.24, 0.07, 1.36, 1.5, 0, -0.105), M["skjorta"], body)
    mesh_from("kjol", cyl(0.32, 0.2, 0.55, 0, 0, 0.36, 16), M["byxor"], body, True)
    mesh_from("forklade", taper(0.34, 0.03, 0.3, 0.03, 0.55, 1.25, 0, -0.13), M["papper"], body)
    # huvud med nacke, näsa, öron, ögon, hår och huvudbonader
    head = part("huvud", root, (0, 0, 1.52))
    mesh_from("hals", cyl(0.06, 0.055, 0.08, 0, 0, -0.02), M["hy"], head)
    mesh_from("ansikte", ball(0.125, 0.92, 1.0, 1.12, 0, 0, 0.16), M["hy"], head, True)
    mesh_from("nasa", taper(0.035, 0.05, 0.02, 0.02, 0.11, 0.18, 0, -0.125), M["hy"], head)
    for s in (-1, 1):
        mesh_from(f"ora{s}", ball(0.03, 0.6, 1, 1.4, s * 0.115, 0, 0.16, 1), M["hy"], head)
        mesh_from(f"oga{s}", ball(0.014, 1, 0.5, 1, s * 0.042, -0.112, 0.18, 1), M["ogon"], head)
    mesh_from("har_kort", ball(0.135, 0.98, 1.0, 0.95, 0, 0.035, 0.19), M["har"], head, True)
    hk = ball(0.132, 0.96, 1.04, 0.85, 0, 0.012, 0.21)
    mesh_from("har_knut", hk, M["har"], head, True)
    mesh_from("har_knut_knut", ball(0.06, 1, 1, 1, 0, 0.12, 0.23), M["har"], head, True)
    mesh_from("hatt", cyl(0.2, 0.2, 0.02, 0, 0, 0.26, 20), M["hatt"], head)
    mesh_from("hatt_kulle", cyl(0.12, 0.11, 0.13, 0, 0, 0.27, 16), M["hatt"], head)
    mesh_from("keps", ball(0.137, 1, 1.05, 0.55, 0, 0.005, 0.24), M["hatt"], head, True)
    mesh_from("keps_skarm", taper(0.2, 0.12, 0.2, 0.12, 0.23, 0.25, 0, -0.15), M["hatt"], head)
    # ben (höftled)
    for s, nm in ((1, "ben_v"), (-1, "ben_h")):
        leg = part(nm, root, (s * 0.1, 0, 0.9))
        mesh_from(nm + "_lar", taper(0.15, 0.17, 0.12, 0.13, -0.48, 0.02), M["byxor"], leg)
        mesh_from(nm + "_ben", taper(0.11, 0.12, 0.13, 0.14, -0.84, -0.47), M["byxor"], leg)
        mesh_from(nm + "_sko", taper(0.12, 0.26, 0.12, 0.22, -0.9, -0.82, 0, -0.04), M["skor"], leg)
    # armar (axelled)
    for s, nm in ((1, "arm_v"), (-1, "arm_h")):
        arm = part(nm, root, (s * 0.25, 0, 1.44))
        mesh_from(nm + "_ovre", taper(0.1, 0.11, 0.11, 0.12, -0.32, 0.03, s * 0.02), M["rock"], arm)
        mesh_from(nm + "_nedre", taper(0.085, 0.095, 0.1, 0.11, -0.6, -0.3, s * 0.02), M["rock"], arm)
        mesh_from(nm + "_axel", ball(0.07, 1, 1.1, 0.9, s * 0.0, 0, 0.0, 1), M["rock"], arm, True)
        mesh_from(nm + "_hand", ball(0.05, 0.8, 1, 1.2, s * 0.02, 0, -0.65, 1), M["hy"], arm, True)
    # ritningsrulle i högra handen
    r = cyl(0.04, 0.04, 0.55, 0, 0, 0, 10)
    bmesh.ops.rotate(r, verts=r.verts, cent=(0, 0, 0), matrix=__import__("mathutils").Matrix.Rotation(math.pi / 2, 3, "X"))
    bmesh.ops.translate(r, verts=r.verts, vec=(0.02, 0.27, -0.62))
    mesh_from("rulle", r, M["papper"], bpy.data.objects["arm_h"])
    return root


if __name__ == "__main__":
    build()
    bpy.ops.export_scene.gltf(filepath=os.path.join(sys.argv[1], "person.glb"), export_format="GLB", export_yup=True, use_selection=False)
    if len(sys.argv) > 2:
        render(os.path.join(sys.argv[2], "person.png"), target=(0, 0, 1), dist=5, yaw=-25, pitch=10)
