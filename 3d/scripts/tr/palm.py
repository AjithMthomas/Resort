"""Procedural coconut palm (Cocos nucifera) — curved ringed trunk, arching pinnate fronds."""
import math
import random

import bpy
from mathutils import Vector


def palm_mesh(name, height=9.0, lean=0.12, seed=1, fronds=18, M=None):
    rng = random.Random(seed)
    verts, faces, mats = [], [], []

    # ---- trunk: 10-sided tube along a gently curved spine ----
    N, S = 28, 10
    lean_dir = rng.uniform(0, 2 * math.pi)
    ldx, ldy = math.cos(lean_dir), math.sin(lean_dir)
    spine = []
    for i in range(N):
        t = i / (N - 1)
        off = lean * height * (t ** 1.7)
        spine.append(Vector((ldx * off, ldy * off, height * t)))
    for i, c in enumerate(spine):
        t = i / (N - 1)
        r = 0.17 * (1 - 0.3 * t) + 0.12 * (1 - t) ** 8
        for k in range(S):
            a = 2 * math.pi * k / S
            verts.append(c + Vector((r * math.cos(a), r * math.sin(a), 0)))
    for i in range(N - 1):
        for k in range(S):
            a, b = i * S + k, i * S + (k + 1) % S
            faces.append((a, b, b + S, a + S))
            mats.append(0)
    top = spine[-1]

    def quad(p0, p1, p2, p3, m):
        base = len(verts)
        verts.extend([p0, p1, p2, p3])
        faces.append((base, base + 1, base + 2, base + 3))
        mats.append(m)

    # ---- fronds ----
    up = Vector((0, 0, 1))
    for f in range(fronds):
        az = 2 * math.pi * f / fronds + rng.uniform(-0.15, 0.15)
        e0 = rng.uniform(-0.15, 1.0)                 # initial elevation (rad)
        L = rng.uniform(3.4, 4.6) * (height / 9.0) ** 0.3
        hor = Vector((math.cos(az), math.sin(az), 0))
        side = Vector((-math.sin(az), math.cos(az), 0))
        steps = 46
        ds = L / steps
        p = top + hor * 0.15 + Vector((0, 0, rng.uniform(-0.25, 0.1)))
        prev = p.copy()
        mat = 1 if rng.random() > 0.25 else 2
        for j in range(steps):
            s = j / (steps - 1)
            ang = e0 - 1.9 * s ** 1.4                  # gravity bends the rachis down
            d = hor * math.cos(ang) + up * math.sin(ang)
            p = prev + d * ds
            # rachis
            w = 0.035 * (1 - s) + 0.008
            quad(prev - side * w, prev + side * w, p + side * w, p - side * w, 3)
            if j > 3:
                ll = (1.05 * math.sin(math.pi * min(1.0, s * 1.05)) ** 0.55 + 0.12) * (L / 4.0)
                for sgn in (-1, 1):
                    droop = 0.55 + 0.4 * s + rng.uniform(-0.1, 0.1)
                    ldir = (side * sgn * math.cos(droop) - up * math.sin(droop) + d * 0.45).normalized()
                    mid = p + ldir * ll * 0.5 - up * 0.06 * ll
                    tip = p + ldir * ll - up * 0.22 * ll
                    wb, wm = 0.028, 0.022
                    quad(p - d * wb, p + d * wb, mid + d * wm, mid - d * wm, mat)
                    quad(mid - d * wm, mid + d * wm, tip + d * 0.004, tip - d * 0.004, mat)
            prev = p

    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    for poly, m in zip(me.polygons, mats):
        poly.material_index = m
        poly.use_smooth = m == 0
    if M:
        for key in ("bark", "leaf", "leaf_dark", "bark"):
            me.materials.append(M[key])
    # coconuts as a separate small cluster is added by caller if wanted
    me.update()
    return me, top


def palm_variants(M, count=4, coll=None):
    """Create `count` palm meshes (shared by many instances)."""
    out = []
    for i in range(count):
        h = 8.0 + 1.3 * i
        me, top = palm_mesh(f"palm_mesh_{i}", height=h, lean=0.06 + 0.05 * i, seed=11 + i * 7, M=M)
        out.append((me, top))
    return out


def place_palm(variant, name, loc, rot_z=0.0, scale=1.0, coll=None):
    me, _ = variant
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    ob.rotation_euler = (0, 0, rot_z)
    ob.scale = (scale, scale, scale)
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob
