"""En ledad person i låg polygon för 1959-kapitlet.

Delarna är egna objekt med origo i leden, så att three.js kan vrida dem:
  ben_v, ben_h (höft), kna_v, kna_h (knä), arm_v, arm_h (axel), armb_v, armb_h (armbåge), huvud (nacke). Allt hänger under 'person'.
Material med fasta namn som spelet färgar om per person: rock, byxor, skjorta, hy, har, hatt, skor.
Tillbehör som spelet visar eller döljer: hatt, keps, har_kort, har_knut, rulle, forklade, kjol, slips.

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


def lathe(profile, seg=16, sx=1.0, sy=1.0, x=0.0, y=0.0, cap=True):
    """Svarvad form: profile är [(radie, z), ...] nerifrån och upp. sx/sy plattar till tvärsnittet."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        ring = [bm.verts.new((x + math.cos(2 * math.pi * i / seg) * r * sx, y + math.sin(2 * math.pi * i / seg) * r * sy, z)) for i in range(seg)]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        for ring, z in ((rings[0], profile[0][1]), (rings[-1], profile[-1][1])):
            c = bm.verts.new((x, y, z))
            for i in range(seg):
                bm.faces.new((ring[i], ring[(i + 1) % seg], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def bend(bm, below, angle, pivot_z):
    """Böj allt under below framåt (mot -Y) kring en led i pivot_z: armbåge eller knä."""
    from mathutils import Matrix, Vector
    R = Matrix.Rotation(angle, 3, "X")
    for v in bm.verts:
        if v.co.z < below:
            k = min(1.0, (below - v.co.z) / 0.06)
            p = Vector((v.co.x, v.co.y, v.co.z - pivot_z))
            q = R @ p
            v.co = p.lerp(q, k) + Vector((0, 0, pivot_z))
    return bm


def build():
    reset()
    M = {n: mat(n, c) for n, c in (("rock", "#3b4a5a"), ("byxor", "#30343a"), ("skjorta", "#f1ece0"), ("hy", "#e3b896"),
                                    ("har", "#5b3b22"), ("hatt", "#2a2a2a"), ("skor", "#1e1a17"), ("papper", "#efe8d6"), ("ogon", "#1a1a1a"),
                                    ("slips", "#5a2a2a"), ("kjol", "#5b6b82"), ("mun", "#a8655a"), ("knapp", "#2a2622"))}
    root = part("person", None, (0, 0, 0))
    # bål: rundad jacka med axlar, skört, skjortbröst, slips, knappar
    body = part("kropp", root, (0, 0, 0))
    mesh_from("jacka", lathe([(0.165, 0.86), (0.18, 0.95), (0.185, 1.1), (0.2, 1.26), (0.215, 1.38), (0.205, 1.45), (0.16, 1.5), (0.07, 1.53)], 18, 1, 0.62), M["rock"], body, True)
    mesh_from("jackskort", lathe([(0.19, 0.7), (0.186, 0.77), (0.17, 0.9)], 18, 1, 0.74), M["rock"], body, True)
    mesh_from("krage", taper(0.15, 0.02, 0.05, 0.02, 1.49, 1.2, 0, -0.128), M["skjorta"], body)
    mesh_from("slips", taper(0.032, 0.012, 0.048, 0.012, 1.47, 1.14, 0, -0.136), M["slips"], body)
    for i, z in enumerate((1.08, 0.97, 0.86)):
        mesh_from(f"knapp{i}", ball(0.012, 1, 0.5, 1, 0, -0.125, z, 1), M["knapp"], body, True)
    mesh_from("kjol", lathe([(0.26, 0.42), (0.25, 0.5), (0.215, 0.75), (0.185, 0.92)], 22, 1, 0.8), M["kjol"], body, True)
    mesh_from("forklade", taper(0.34, 0.02, 0.3, 0.02, 0.5, 1.28, 0, -0.13), M["papper"], body)
    # huvud: haka, näsa, öron, ögon, bryn, mun, hår och huvudbonader
    head = part("huvud", root, (0, 0, 1.52))
    mesh_from("hals", lathe([(0.055, -0.03), (0.05, 0.05), (0.055, 0.09)], 12), M["hy"], head, True)
    hb = ball(0.125, 0.9, 1.0, 1.12, 0, 0, 0.16, 3)
    for v in hb.verts:  # smalare käke och haka
        if v.co.z < 0.15:
            t = (0.15 - v.co.z) / 0.13
            v.co.x *= 1 - 0.22 * t
            if v.co.y < 0:
                v.co.y *= 1 - 0.08 * t
    mesh_from("ansikte", hb, M["hy"], head, True)
    nb = ball(0.022, 0.8, 1.1, 1.6, 0, -0.118, 0.145, 2)
    mesh_from("nasa", nb, M["hy"], head, True)
    mesh_from("mun", taper(0.04, 0.008, 0.05, 0.008, 0.088, 0.096, 0, -0.106), M["mun"], head)
    for s in (-1, 1):
        mesh_from(f"ora{s}", ball(0.03, 0.5, 0.9, 1.4, s * 0.112, 0.005, 0.16, 2), M["hy"], head, True)
        mesh_from(f"oga{s}", ball(0.013, 1, 0.5, 0.8, s * 0.04, -0.108, 0.178, 2), M["ogon"], head, True)
        mesh_from(f"bryn{s}", taper(0.04, 0.01, 0.034, 0.01, 0.2, 0.208, s * 0.042, -0.106), M["har"], head)
    mesh_from("har_kort", ball(0.135, 0.98, 1.0, 0.95, 0, 0.035, 0.19, 3), M["har"], head, True)
    mesh_from("har_knut", ball(0.134, 0.97, 1.04, 0.88, 0, 0.018, 0.205, 3), M["har"], head, True)
    mesh_from("har_knut_knut", ball(0.06, 1, 0.9, 0.9, 0, 0.125, 0.22, 2), M["har"], head, True)
    mesh_from("hatt", lathe([(0.12, 0.255), (0.19, 0.258), (0.205, 0.275), (0.12, 0.27)], 24), M["hatt"], head, True)
    mesh_from("hatt_kulle", lathe([(0.122, 0.26), (0.118, 0.33), (0.105, 0.39), (0.06, 0.4), (0.0, 0.385)], 20, 1, 1.12), M["hatt"], head, True)
    mesh_from("keps", ball(0.138, 1, 1.05, 0.55, 0, 0.005, 0.24, 3), M["hatt"], head, True)
    kb = lathe([(0.11, 0.235), (0.1, 0.245)], 16, 1, 0.7, 0, -0.16)
    mesh_from("keps_skarm", kb, M["hatt"], head, True)
    from mathutils import Matrix, Vector

    def moved(bm, off):
        bmesh.ops.translate(bm, verts=bm.verts, vec=(-off[0], -off[1], -off[2]))
        return bm

    # ben: höftled (ben_v/ben_h) och knäled (kna_v/kna_h) så att spelet kan böja knäna när man går
    for s, nm, kn in ((1, "ben_v", "kna_v"), (-1, "ben_h", "kna_h")):
        leg = part(nm, root, (s * 0.1, 0, 0.9))
        mesh_from(nm + "_lar", lathe([(0.064, -0.5), (0.068, -0.44), (0.08, -0.2), (0.085, -0.02), (0.07, 0.05)], 14), M["byxor"], leg, True)
        K = (0, 0, -0.46)
        knee = part(kn, leg, K)
        mesh_from(nm + "_ben", moved(lathe([(0.072, -0.84), (0.072, -0.8), (0.062, -0.7), (0.06, -0.52), (0.066, -0.43)], 14), K), M["byxor"], knee, True)
        mesh_from(nm + "_sko", moved(ball(0.06, 0.95, 2.1, 0.75, 0, -0.045, -0.86, 3), K), M["skor"], knee, True)
    # armar: axelled (arm_v/arm_h) och armbåge (armb_v/armb_h); armen hänger lite utåt från axeln
    for s, nm, eb in ((1, "arm_v", "armb_v"), (-1, "arm_h", "armb_h")):
        arm = part(nm, root, (s * 0.205, 0, 1.43))
        tilt = Matrix.Rotation(-s * 0.07, 4, "Y")
        E = tilt @ Vector((s * 0.015, 0, -0.29))
        elbow = part(eb, arm, tuple(E))
        def tilted(bm):
            bmesh.ops.transform(bm, verts=bm.verts, matrix=tilt, space=Matrix.Identity(4))
            return bm
        mesh_from(nm + "_ovre", tilted(lathe([(0.05, -0.32), (0.055, -0.28), (0.06, -0.12), (0.062, -0.02), (0.045, 0.04)], 14, 1, 1.05, s * 0.015)), M["rock"], arm, True)
        mesh_from(nm + "_axel", tilted(ball(0.062, 1, 1.05, 0.8, s * 0.005, 0, -0.01, 2)), M["rock"], arm, True)
        mesh_from(nm + "_nedre", moved(tilted(lathe([(0.048, -0.56), (0.052, -0.5), (0.055, -0.3), (0.05, -0.26)], 14, 1, 1.05, s * 0.015)), E), M["rock"], elbow, True)
        mesh_from(nm + "_manschett", moved(tilted(lathe([(0.043, -0.585), (0.046, -0.555)], 12, 1, 1, s * 0.015)), E), M["skjorta"], elbow, True)
        mesh_from(nm + "_hand", moved(tilted(ball(0.045, 0.6, 1, 1.35, s * 0.015, 0, -0.64, 2)), E), M["hy"], elbow, True)
        mesh_from(nm + "_tumme", moved(tilted(ball(0.018, 1, 1, 1.6, s * 0.015 - s * 0.03, -0.025, -0.62, 1)), E), M["hy"], elbow, True)
        if nm == "arm_h":  # ritningsrulle i högra handen
            r = cyl(0.03, 0.03, 0.5, 0, 0, -0.25, 14)
            bmesh.ops.rotate(r, verts=r.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(0.45, 3, "X"))
            bmesh.ops.translate(r, verts=r.verts, vec=(-0.015, 0.0, -0.64))
            mesh_from("rulle", moved(tilted(r), E), M["papper"], elbow, True)
    return root


if __name__ == "__main__":
    build()
    bpy.ops.export_scene.gltf(filepath=os.path.join(sys.argv[1], "person.glb"), export_format="GLB", export_yup=True, use_selection=False)
    if len(sys.argv) > 2:
        render(os.path.join(sys.argv[2], "person.png"), target=(0, 0, 1), dist=5, yaw=-25, pitch=10)
