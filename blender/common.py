"""Gemensamma hjälpfunktioner för modellskripten (Blender 5.x, körs utan fönster).

Enheter: meter. Blenders +X = öster, +Y = norr, +Z = upp.
glTF-exporten gör om till three.js-axlar (+Y upp, -Z norr).
"""
import math
import bpy
import bmesh

MATS = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()


def mat(name, color, rough=0.85, metal=0.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    r, g, bl = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    # sRGB -> linjärt
    lin = [((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in (r, g, bl)]
    b.inputs["Base Color"].default_value = (*lin, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    MATS[name] = m
    return m


def _obj(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if material:
        ob.data.materials.append(material)
    return ob


def box(name, sx, sy, sz, x=0, y=0, z=0, material=None):
    """Låda med underkant på z."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co.x = v.co.x * sx + x
        v.co.y = v.co.y * sy + y
        v.co.z = (v.co.z + 0.5) * sz + z
    return _obj(name, bm, material)


def hip_roof(name, sx, sy, h, x=0, y=0, z=0, material=None, overhang=0.4):
    """Valmat tak: rektangulär bas, nock längs den längre sidan."""
    sx += 2 * overhang
    sy += 2 * overhang
    bm = bmesh.new()
    hx, hy = sx / 2, sy / 2
    base = [bm.verts.new((x + a, y + b, z)) for a, b in ((-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy))]
    if sx >= sy:
        r = hx - hy
        top = [bm.verts.new((x - r, y, z + h)), bm.verts.new((x + r, y, z + h))]
        faces = [(base[0], base[1], top[1], top[0]), (base[2], base[3], top[0], top[1]),
                 (base[1], base[2], top[1]), (base[3], base[0], top[0])]
    else:
        r = hy - hx
        top = [bm.verts.new((x, y - r, z + h)), bm.verts.new((x, y + r, z + h))]
        faces = [(base[1], base[2], top[1], top[0]), (base[3], base[0], top[0], top[1]),
                 (base[0], base[1], top[0]), (base[2], base[3], top[1])]
    for f in faces:
        bm.faces.new(f)
    bm.faces.new(base[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, material)


def gable_roof(name, sx, sy, h, x=0, y=0, z=0, material=None, along="x", overhang=0.3):
    """Sadeltak med nocken längs x eller y."""
    sx += 2 * overhang
    sy += 2 * overhang
    bm = bmesh.new()
    hx, hy = sx / 2, sy / 2
    if along == "x":
        p = [(-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0), (-hx, 0, h), (hx, 0, h)]
        f = [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (3, 2, 1, 0)]
    else:
        p = [(-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0), (0, -hy, h), (0, hy, h)]
        f = [(1, 2, 5, 4), (3, 0, 4, 5), (0, 1, 4), (2, 3, 5), (3, 2, 1, 0)]
    vs = [bm.verts.new((x + a, y + b, z + c)) for a, b, c in p]
    for ff in f:
        bm.faces.new([vs[i] for i in ff])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, material)


def pyramid(name, sx, sy, h, x=0, y=0, z=0, material=None):
    bm = bmesh.new()
    hx, hy = sx / 2, sy / 2
    b = [bm.verts.new((x + a, y + c, z)) for a, c in ((-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy))]
    t = bm.verts.new((x, y, z + h))
    for i in range(4):
        bm.faces.new((b[i], b[(i + 1) % 4], t))
    bm.faces.new(b[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, material)


def cylinder(name, r, h, x=0, y=0, z=0, material=None, seg=12, axis="z"):
    """Cylinder. axis='y' ligger mot norr/söder-fasad, axis='x' mot öster/väster. z = underkant (axis z) eller mitt."""
    from mathutils import Matrix
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h)
    if axis != "z":
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X" if axis == "y" else "Y"))
        for v in bm.verts:
            v.co.z -= h / 2
    for v in bm.verts:
        v.co.x += x
        v.co.y += y
        v.co.z += z + h / 2
    return _obj(name, bm, material)


def window_row(prefix, face, length, n, z, w, h, frame, glass, x0=0, y0=0, arch=False):
    """En rad fönster på en fasad. face: 'N','S','E','W'. x0,y0 = fasadens mittpunkt.
    Riktiga fönster (glasmaterial som heter glas*) får spröjs (korspost) och fönsterbleck."""
    out = []
    step = length / n
    real = glass.name.startswith("glas")
    for i in range(n):
        t = -length / 2 + step * (i + 0.5)
        if face in "NS":
            sgn = 1 if face == "N" else -1
            x, y = x0 + t, y0 + 0.06 * sgn
            out.append(box(f"{prefix}_ram{i}", w + 0.24, 0.14, h + 0.24, x, y, z - 0.12, frame))
            out.append(box(f"{prefix}_glas{i}", w, 0.2, h, x, y, z, glass))
            if arch:
                out.append(cylinder(f"{prefix}_bage{i}", w / 2, 0.2, x, y, z + h, glass, 10, "y"))
            if real:
                yy = y + 0.07 * sgn
                out.append(box(f"{prefix}_post{i}", 0.07, 0.12, h + (w / 2 if arch else 0), x, yy, z, frame))
                out.append(box(f"{prefix}_tvar{i}", w, 0.12, 0.07, x, yy, z + h * 0.62, frame))
                out.append(box(f"{prefix}_bleck{i}", w + 0.3, 0.26, 0.06, x, y + 0.12 * sgn, z - 0.18, frame))
        else:
            sgn = 1 if face == "E" else -1
            x, y = x0 + 0.06 * sgn, y0 + t
            out.append(box(f"{prefix}_ram{i}", 0.14, w + 0.24, h + 0.24, x, y, z - 0.12, frame))
            out.append(box(f"{prefix}_glas{i}", 0.2, w, h, x, y, z, glass))
            if arch:
                out.append(cylinder(f"{prefix}_bage{i}", w / 2, 0.2, x, y, z + h, glass, 10, "x"))
            if real:
                xx = x + 0.07 * sgn
                out.append(box(f"{prefix}_post{i}", 0.12, 0.07, h + (w / 2 if arch else 0), xx, y, z, frame))
                out.append(box(f"{prefix}_tvar{i}", 0.12, w, 0.07, xx, y, z + h * 0.62, frame))
                out.append(box(f"{prefix}_bleck{i}", 0.26, w + 0.3, 0.06, x + 0.12 * sgn, y, z - 0.18, frame))
    return out


def gutters(prefix, W, D, H, along="x", m=None):
    """Takrännor längs långsidorna och stuprör i hörnen."""
    out = []
    if along == "x":
        for y in (-D / 2 - 0.35, D / 2 + 0.35):
            out.append(cylinder(f"{prefix}_ranna{y}", 0.1, W + 0.6, 0, y, H - 0.1, m, 8, "x"))
    else:
        for x in (-W / 2 - 0.35, W / 2 + 0.35):
            out.append(cylinder(f"{prefix}_ranna{x}", 0.1, D + 0.6, x, 0, H - 0.1, m, 8, "y"))
    for x in (-W / 2 - 0.15, W / 2 + 0.15):
        for y in (-D / 2 - 0.15, D / 2 + 0.15):
            out.append(cylinder(f"{prefix}_stupror{x}{y}", 0.06, H - 0.1, x, y, 0.15, m, 8))
    return out


def join_all(name):
    obs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return ob


def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True,
                              export_yup=True, use_selection=False)


def render(path, target=(0, 0, 8), dist=70, yaw=-35, pitch=25, size=(1200, 800), lens=50):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 32
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = path
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.8, 0.85, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.8
    sc.world = w
    ground = box("mark", 400, 400, 0.1, 0, 0, -0.1, mat("mark", "#a8ad8a"))
    sun = bpy.data.lights.new("sol", "SUN")
    sun.energy = 3.5
    so = bpy.data.objects.new("sol", sun)
    so.rotation_euler = (math.radians(50), 0, math.radians(-40))
    sc.collection.objects.link(so)
    cam = bpy.data.cameras.new("kamera")
    cam.lens = lens
    co = bpy.data.objects.new("kamera", cam)
    sc.collection.objects.link(co)
    y, p = math.radians(yaw), math.radians(pitch)
    co.location = (target[0] + dist * math.sin(y) * math.cos(p), target[1] - dist * math.cos(y) * math.cos(p),
                   target[2] + dist * math.sin(p))
    d = [target[i] - co.location[i] for i in range(3)]
    co.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    sc.camera = co
    bpy.ops.render.render(write_still=True)
    for o in (ground, so, co):
        bpy.data.objects.remove(o)


def beam(name, p1, p2, t=0.25, material=None):
    """Fyrkantig balk mellan två punkter (för fackverk, stag och räcken)."""
    from mathutils import Vector
    a, b = Vector(p1), Vector(p2)
    d = b - a
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(t, t, d.length), verts=bm.verts)
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix()
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=rot)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(a + b) / 2)
    return _obj(name, bm, material)


def frustum(name, r1, r2, h, x=0, y=0, z=0, material=None, seg=8):
    """Stympad kon (huv, lanternin, kupol), z = underkant."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, z + h / 2))
    return _obj(name, bm, material)


def stepped_gable(prefix, width, height, steps, x, y, z, material, face="W", t=0.8):
    """Trappgavel: trappstegade lådor i fasadplanet. face N/S spänner längs x, W/E längs y."""
    out = []
    sh = height / steps
    for i in range(steps):
        w = width * (1 - i / steps)
        if face in "NS":
            out.append(box(f"{prefix}{i}", w, t, sh, x, y, z + i * sh, material))
        else:
            out.append(box(f"{prefix}{i}", t, w, sh, x, y, z + i * sh, material))
    return out


def pitched_roof(name, sx, sy, h, x=0, y=0, z=0, material=None, along="x", overhang=0.35, t=0.18):
    """Sadeltak av två tunna takfall (öppna gavlar). Gavelröstet byggs separat med gable_wall."""
    bm = bmesh.new()
    if along == "x":
        hx, hy = sx / 2 + overhang, sy / 2 + overhang
        dz = overhang * h / (sy / 2)
        q = [[(-hx, -hy, -dz), (hx, -hy, -dz), (hx, 0, h), (-hx, 0, h)], [(hx, hy, -dz), (-hx, hy, -dz), (-hx, 0, h), (hx, 0, h)]]
    else:
        hx, hy = sx / 2 + overhang, sy / 2 + overhang
        dz = overhang * h / (sx / 2)
        q = [[(hx, -hy, -dz), (hx, hy, -dz), (0, hy, h), (0, -hy, h)], [(-hx, hy, -dz), (-hx, -hy, -dz), (0, -hy, h), (0, hy, h)]]
    faces = []
    for quad in q:
        faces.append(bm.faces.new([bm.verts.new((x + a, y + b, z + c)) for a, b, c in quad]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=t)
    # Solidify bygger tjockleken nedåt, så takfallets ovansida hamnar i samma plan som gavelröstets
    # sneda sidor och de två ytorna flimrar om varandra. Lyft takfallet så att undersidan vilar på röstet.
    half = sy / 2 if along == "x" else sx / 2
    lift = t * math.sqrt(1 + (h / half) ** 2) + 0.02
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, lift))
    return _obj(name, bm, material)


def gable_wall(name, sx, sy, h, x=0, y=0, z=0, material=None, along="x"):
    """Gavelröste: triangulärt prisma i väggens färg under ett pitched_roof."""
    return gable_roof(name, sx, sy, h, x, y, z, material, along, overhang=0)


def smooth(ob):
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob
