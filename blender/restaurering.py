"""Växjö domkyrka under restaureringen 1958–1960. Mått i spelets koordinater."""
from math import cos, sin, pi
import bpy
import bmesh
from common import box, beam, cylinder, hip_roof, mat, window_row


def shell(name, rows, material):
    """Sammanhängande yta mellan slutna profiler."""
    bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in row] for row in rows]
    for lower, upper in zip(rings, rings[1:]):
        for i in range(len(lower)):
            bm.faces.new([lower[i-1], lower[i], upper[i], upper[i-1]])
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    mesh.materials.append(material)


def spire(y, copper, seam, brass):
    # Fyrkantig bas, insvängd huv, åttkantig hals och hög spets.
    rings = []
    for z, r, cut in [(33.6,3.62,.97),(34,3.23,.9),(35,2.77,.82),
                      (37,2.15,.66),(39,1.8,.53),(40.8,1.62,.42),
                      (42,1.57,.414),(47,1.57,.414),(47.2,1.68,.414),
                      (67.6,.075,.414)]:
        rings.append([(-18.5+r*a,y+r*b,z) for a,b in
                      [(1,cut),(cut,1),(-cut,1),(-1,cut),(-1,-cut),(-cut,-1),(cut,-1),(1,-cut)]])
    shell("huv", rings, copper)
    for a,b in zip(rings,rings[1:]):
        for p,q in zip(a,b):
            beam("fals",p,q,.055,seam)
    for i in (0,2,4,6,7,8):
        for j in range(8):
            beam("band",rings[i][j-1],rings[i][j],.092,seam)
    cylinder("stång",.067,3.6,-18.5,y,67.5,brass)
    for z,r in [(67.8,.2),(68.5,.32),(69.1,.19)]:
        cylinder("kula",r,.32,-18.5,y,z,brass)
    for dx,dy in [(1.12,.1),(.1,1.12)]:
        box("kors",dx,dy,.11,-18.5,y,70.23,brass)


def dial(dark, brass, blue):
    x,z = -22.22,19.5
    box("urhus",.37,3.9,3.9,x,0,z-1.95,dark)
    cylinder("urkant",1.9,.12,x-.21,0,z,brass,48,"x")
    cylinder("urtavla",1.79,.1,x-.27,0,z,blue,48,"x")
    for i in range(60):
        a = i*pi/30
        def at(r):
            return x-.34,r*sin(a),z+r*cos(a)
        beam("timstreck",at(1.33 if i%5==0 else 1.59),at(1.73),.09 if i%5==0 else .046,brass)
    beam("timme",(x-.4,0,z),(x-.4,.89,z+.57),.14,brass)
    beam("minut",(x-.43,0,z),(x-.43,-1.3,z+.75),.1,brass)
    cylinder("nav",.19,.18,x-.43,0,z,brass,16,"x")


def portal(x, y, side, radius, height, surround, door, metal):
    """Dubbeldörr med rundbågigt överljus och profilerad omfattning."""
    def at(u, z, depth):
        if not side:
            return (x-depth,y+u,z)
        return (x+u,y+depth*side,z)

    def panel(u, z, w, h, depth, material):
        sx, sy = (w,.08) if side else (.08,w)
        box("port",sx,sy,h,*at(u,z,depth),material)

    cylinder("överljus",radius,.1,*at(0,height,.07),door,24,"y" if side else "x")
    panel(0,0,radius*2,height,.11,door)
    for i in range(-4,5):
        panel(i*radius/5,0,.065 if i==0 else .024,height,.155,metal)
    for tier in range(2):
        r=radius+.08+tier*.16
        depth=.18-tier*.08
        for sign in (-1,1):
            beam("post",at(sign*r,0,depth),at(sign*r,height,depth),.17,surround)
        last=at(r,height,depth)
        for i in range(1,17):
            a=pi*i/16
            pt=at(r*cos(a),height+r*sin(a),depth)
            beam("valv",last,pt,.17,surround)
            last=pt
    for i in range(1,6):
        a=pi*i/6
        beam("solfjäder",at(0,height,.17),at(radius*cos(a),height+radius*sin(a),.17),.062,surround)
    panel(0,height-.09,2*radius,.1,.18,surround)


def plaster(wall, brick):
    """Färdig puts från marken, med ett ojämnt arbetsfält överst på sydsidan."""
    from random import Random
    box("färdig puts", 7.96, 19.5, 12.9, -18.02, 0, 0, wall)
    box("frilagt tegel", 7.96, 19.5, .9, -18.02, 0, 12.9, brick)
    fresh = mat("bruk", "#c18160")
    rng = Random(1959)
    # Korta drag i olika höjd. Sleven arbetar runt x = -17,3 på det tredje planet.
    rows = []
    for i in range(201):
        x = -22 + i * 7.96 / 200
        progress = max(0, min(1, (-16.78 - x) / .34))
        top = 12.99 + .75 * progress + .028 * sin(x * 8) + rng.uniform(-.027, .027)
        bottom = 12.34 + .07 * sin(x * 3)
        rows.append([(x, -9.749, bottom), (x, -9.77, 12.89),
                     (x, -9.77, top - .025), (x, -9.747, top)])
    shell("färskt bruk", rows, fresh)


def belfry(x, y, side, base, spring, radius, lime, dark, wood):
    """Rundbågig ljudöppning med sammanhängande kalkkant och indragen lucka."""
    def at(u, depth, z):
        return (x + u, y + side * depth, z) if side else (x - depth, y + u, z)

    def arch(r, sill, front, material):
        profile = [(-r, sill), (r, sill)]
        for i in range(25):
            a = pi * i / 24
            profile.append((r * cos(a), spring + r * sin(a)))
        shell("rundbåge", [[at(u, depth, z) for u, z in profile]
                          for depth in (front - .05, front)], material)

    arch(radius + .17, base - .15, .06, lime)
    arch(radius, base, .075, dark)
    if side:
        # Välvda smygar med skugga innanför den vita omfattningen.
        for sign in (-1, 1):
            box("smyg", .14, .16, spring - base, *at(sign * (radius + .07), .12, base), lime)
        for i in range(24):
            a, b = i * pi / 24, (i + 1) * pi / 24
            r = radius + .07
            beam("valv", at(r*cos(a), .12, spring+r*sin(a)),
                 at(r*cos(b), .12, spring+r*sin(b)), .14, lime)
        box("bleck", 2*radius+.42, .32, .1, *at(0, .13, base-.1), wood)
        for i in range(-4, 5):
            u = i * radius / 5
            height = spring - base + (radius**2-u**2)**.5
            box("lucka", radius*.185, .04, height, *at(u, .084, base), wood)
        for h in (.28, 1.94):
            box("gångjärn", 1.86*radius, .044, .073, *at(0, .116, base+h), dark)


def restored(dark, glass, plinth):
    wall = mat("puts","#b74e36")
    brick = mat("tegel","#ac4a32")
    lime = mat("omfattning","#fff3d8")
    copper = mat("koppar","#aa7357",.45,.36)
    seam = mat("fals","#663e31",.54,.25)
    brass = mat("mässing","#ffda83",.36,.42)
    roof = mat("plat","#684d45",.57,.23)
    # Långhusets brutna takfall och indragna valm över koret.
    box("sockel",37,19,.65,4,0,0,plinth)
    box("långhus",36.1,18,13,3.95,0,0,wall)
    def row(end, half, z):
        return [(-14.18,-half,z),(end,-half,z),(end,half,z),(-14.18,half,z)]
    shell("takfall",[row(22.5,9.48,13),row(17.5,4.48,21)],roof)
    box("takfot",31.7,8.85,1.25,1.7,0,20.98,seam)
    shell("valm",[row(17.8,4.75,22.2),row(13.1,.05,26.8)],roof)
    for side,s in (("N",1),("S",-1)):
        for i in range(32):
            x=-13.6+i
            beam("ståndfals",(x,s*9.48,13),(x,s*4.48,21),.048,seam)
            if x<13:
                beam("nockfals",(x,s*4.75,22.2),(x,s*.05,26.8),.042,seam)
        box("list",36.1,.21,.23,4,s*9.04,12.61,lime)
        box("ränna",36.65,.21,.21,4.16,s*9.46,12.87,seam)
        for x in range(-11,20,6):
            box("strävpelare",1.18,1.67,12.92,x,s*9.75,0,brick)
            for h in (3.2,8.4,12.88):
                box("bleck",1.26,1.76,.14,x,s*9.76,h,roof)
        for x in (-2,4,10,16):
            window_row("par",side,2.98,2,3.32,1.18,5.25,lime,glass,x,s*9,True)
            for dx in (-.745,.745):
                cylinder("båge",.77,.09,x+dx,s*9.06,8.57,lime,24,"y")
        # Sidoportal med rosettfönster.
        portal(-8,s*9,s,1.17,3.1,lime,seam,dark)
        cylinder("rosram",1.48,.21,-8,s*9.09,7.36,lime,32,"y")
        cylinder("ros",1.29,.21,-8,s*9.13,7.36,glass,32,"y")
        for i in range(8):
            a=i*pi/4
            beam("rosblad",(-8,s*9.25,7.36),(-8+1.32*sin(a),s*9.25,7.36+1.32*cos(a)),.09,lime)
        for d in (-1,1):
            beam("vimperg",(-8+2.42*d,s*9.16,4.3),(-8,s*9.16,11.3),.2,seam)
    box("kor",11,12,11,27.5,0,0,wall)
    hip_roof("kortak",15,12,8,25.5,0,11,roof)
    box("sakristia",7,5,6,24,8.5,0,wall)
    hip_roof("sakristietak",7,5,3,24,8.5,6,roof)
    for side,s in (("N",1),("S",-1)):
        window_row("korpar",side,2.95,2,2.55,1.16,5.46,lime,glass,29.3,s*6,True)
    window_row("korfönster","E",4,1,1.1,3.96,5.6,lime,glass,33,0,True)
    cylinder("rosram",2.15,.09,33.05,0,6.7,lime,32,"x")
    for i in range(8):
        a=i*pi/4
        beam("stjärna",(33.18,0,6.7),(33.18,1.99*sin(a),6.7+1.99*cos(a)),.12,lime)
    for i in (-1.5,-1,-.5,.5,1,1.5):
        box("spröjs",.09,.075,5.6,33.18,i,1.1,lime)

    # Ett västtorn, med bredare nedre parti i höjd med murarens arbetsplan.
    plaster(wall, brick)
    shell("skuldror",[ [(-21.99,-w,h),(-14,-w,h),(-14,w,h),(-21.99,w,h)]
                       for w,h in [(9.75,13.79),(7.2,20.35)] ],brick)
    box("västtorn",8,14.4,19.86,-18.01,0,13.74,brick)
    box("taklist",8.37,14.85,.29,-18.01,0,33.36,seam)
    for s in (-1,1):
        spire(3.64*s,copper,seam,brass)
        for x in (-19.75, -17.25):
            belfry(x, s*7.2, s, 27.2, 29.76, .56, lime, dark, mat("ljudlucka", "#413329"))
        for z in (2.12,8.04):
            window_row("väst","W",2,1,z,1.05,2.45,lime,glass,-22,s*8.15,True)
        for k in range(3):
            window_row("blind","W",1,1,14.1,.53,4.35-k*1.52,lime,lime,-22,s*(7.58+k*.69),True)
    portal(-22,0,0,1.55,4.46,seam,dark,roof)
    window_row("västljus","W",3,1,7.15,2.1,3.65,lime,glass,-22,0,True)
    dial(dark,brass,mat("emalj","#152942"))
    for y in (-3.7,0,3.7):
        r=.51 if y else 1.15
        belfry(-22.01, y, 0, 27.04, 29.59, r, lime, dark, seam)
    for i in range(-3,4):
        box("galler",.11,.095,3.04,-22.22,i*.29,27.05,seam)
    for i in range(7):
        box("galler",.1,2.16,.09,-22.24,0,27.23+i*.42,seam)
    for y in (-5.85,-2,2,5.85):
        for h in (22.4,30.2):
            box("ankarslut",.11,.085,1.77,-22.1,y,h-.88,dark)
            for d in (-1,1):
                for v in (-1,1):
                    beam("smide",(-22.1,y+d*.31,h),(-22.1,y,h+v*.49),.084,dark)
    # Den bevarade vita blinderingen under tornhuvarna.
    for x,sign in [(-22.06,-1),(-13.96,1)]:
        box("fris",.09,13.44,1.06,x,0,32.01,lime)
        for k in range(12):
            y=-6.72+k*1.12
            for d in (0,1):
                beam("romber",(x+sign*.07,y,32.01+d*1.06),(x+sign*.07,y+1.12,33.07-d*1.06),.078,wall)
