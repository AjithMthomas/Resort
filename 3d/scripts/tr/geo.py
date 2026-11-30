"""Geometry helpers. All coordinates in metres, Z up."""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def collection(name, parent=None, hidden=False):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    if hidden:
        c.hide_render = True
        c.hide_viewport = True
    return c


def _link(obj, coll, parent):
    coll.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def mesh_object(name, verts, faces, mat=None, coll=None, parent=None, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    if mat is not None:
        me.materials.append(mat)
    return _link(ob, coll or bpy.context.scene.collection, parent)


def box(name, x0, y0, z0, x1, y1, z1, mat=None, coll=None, parent=None, bevel=0.0, segments=2):
    """Axis-aligned box from min corner to max corner (local coords of parent)."""
    xa, xb = sorted((x0, x1))
    ya, yb = sorted((y0, y1))
    za, zb = sorted((z0, z1))
    v = [(xa, ya, za), (xb, ya, za), (xb, yb, za), (xa, yb, za),
         (xa, ya, zb), (xb, ya, zb), (xb, yb, zb), (xa, yb, zb)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh_object(name, v, f, mat, coll, parent)
    if bevel > 0:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = segments
        m.limit_method = "ANGLE"
    return ob


def rounded(ob, levels=2):
    """Soft cushion look: subdivision on a box."""
    m = ob.modifiers.new("subsurf", "SUBSURF")
    m.levels = levels
    m.render_levels = levels
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def cylinder(name, cx, cy, z0, z1, r, mat=None, coll=None, parent=None, seg=24, r_top=None):
    r_top = r if r_top is None else r_top
    v, f = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        v.append((cx + r * math.cos(a), cy + r * math.sin(a), z0))
    for i in range(seg):
        a = 2 * math.pi * i / seg
        v.append((cx + r_top * math.cos(a), cy + r_top * math.sin(a), z1))
    for i in range(seg):
        j = (i + 1) % seg
        f.append((i, j, seg + j, seg + i))
    f.append(tuple(reversed(range(seg))))
    f.append(tuple(range(seg, 2 * seg)))
    ob = mesh_object(name, v, f, mat, coll, parent, smooth=True)
    return ob


def pyramid(name, cx, cy, z0, base_x, base_y, height, mat=None, coll=None, parent=None):
    hx, hy = base_x / 2, base_y / 2
    v = [(cx - hx, cy - hy, z0), (cx + hx, cy - hy, z0), (cx + hx, cy + hy, z0),
         (cx - hx, cy + hy, z0), (cx, cy, z0 + height)]
    f = [(0, 3, 2, 1), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]
    return mesh_object(name, v, f, mat, coll, parent)


def sphere(name, c, r, mat=None, coll=None, parent=None, seg=16, rings=10, scale=(1, 1, 1)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(c), verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    if mat:
        me.materials.append(mat)
    return _link(ob, coll or bpy.context.scene.collection, parent)


def wall(name, axis, a0, a1, c0, c1, z0, z1, mat, coll=None, parent=None, openings=(), cap_mat=None, cut=None):
    """Wall running along `axis` ('x' or 'y') from a0..a1, thickness c0..c1 on the other axis.

    openings: iterable of (s0, s1, zb, zt) in along-axis coords.
    cut: optional height to truncate the wall (cut-away views); adds a dark cap if cap_mat.
    """
    top = z1 if cut is None else min(z1, cut)
    pieces = []
    ops = sorted(openings)
    cursor = a0
    for (s0, s1, zb, zt) in ops:
        if s0 > cursor:
            pieces.append((cursor, s0, z0, top))
        if zb > z0:
            pieces.append((s0, s1, z0, min(zb, top)))
        if zt < top:
            pieces.append((s0, s1, zt, top))
        cursor = s1
    if cursor < a1:
        pieces.append((cursor, a1, z0, top))
    obs = []
    for i, (s0, s1, za, zb) in enumerate(pieces):
        if zb - za <= 1e-4 or s1 - s0 <= 1e-4:
            continue
        if axis == "x":
            ob = box(f"{name}.{i}", s0, c0, za, s1, c1, zb, mat, coll, parent)
        else:
            ob = box(f"{name}.{i}", c0, s0, za, c1, s1, zb, mat, coll, parent)
        obs.append(ob)
        if cut is not None and cap_mat is not None and abs(zb - top) < 1e-6:
            if axis == "x":
                box(f"{name}.cap{i}", s0, c0 - 0.01, top, s1, c1 + 0.01, top + 0.05, cap_mat, coll, parent)
            else:
                box(f"{name}.cap{i}", c0 - 0.01, s0, top, c1 + 0.01, s1, top + 0.05, cap_mat, coll, parent)
    return obs


def window(name, axis, s0, s1, zb, zt, c0, c1, frame_mat, glass_mat, coll=None, parent=None, mullions=0, fw=0.05):
    """Black aluminium frame + glass pane centred in wall thickness."""
    cm = (c0 + c1) / 2
    ft0, ft1 = cm - 0.04, cm + 0.04

    def b(n, a, b_, za, zb_, t0, t1, m):
        if axis == "x":
            return box(n, a, t0, za, b_, t1, zb_, m, coll, parent)
        return box(n, t0, a, za, t1, b_, zb_, m, coll, parent)

    b(f"{name}.fb", s0, s1, zb, zb + fw, ft0, ft1, frame_mat)
    b(f"{name}.ft", s0, s1, zt - fw, zt, ft0, ft1, frame_mat)
    b(f"{name}.fl", s0, s0 + fw, zb, zt, ft0, ft1, frame_mat)
    b(f"{name}.fr", s1 - fw, s1, zb, zt, ft0, ft1, frame_mat)
    n = mullions + 1
    for i in range(1, n):
        s = s0 + (s1 - s0) * i / n
        b(f"{name}.m{i}", s - fw / 2, s + fw / 2, zb, zt, ft0, ft1, frame_mat)
    b(f"{name}.glass", s0 + fw, s1 - fw, zb + fw, zt - fw, cm - 0.006, cm + 0.006, glass_mat)


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(name, loc, target, lens=32.0, coll=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.clip_start = 0.05
    cd.clip_end = 2000
    ob = bpy.data.objects.new(name, cd)
    (coll or bpy.context.scene.collection).objects.link(ob)
    ob.location = Vector(loc)
    look_at(ob, target)
    return ob


def point_light(name, loc, power, color=(1.0, 0.78, 0.52), radius=0.05, coll=None, parent=None):
    ld = bpy.data.lights.new(name, "POINT")
    ld.energy = power
    ld.color = color
    ld.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    return _link(ob, coll or bpy.context.scene.collection, parent)


def area_light(name, loc, size, power, color=(1.0, 0.8, 0.58), coll=None, parent=None, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = power
    ld.color = color
    ld.size = size
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    ob.rotation_euler = rot
    return _link(ob, coll or bpy.context.scene.collection, parent)


def spot_light(name, loc, power, angle_deg=70, color=(1.0, 0.78, 0.52), coll=None, parent=None, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, "SPOT")
    ld.energy = power
    ld.color = color
    ld.spot_size = math.radians(angle_deg)
    ld.spot_blend = 0.6
    ld.shadow_soft_size = 0.03
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    ob.rotation_euler = rot
    return _link(ob, coll or bpy.context.scene.collection, parent)


def import_gltf_to_library(path, lib_name):
    """Import a glTF into a hidden library collection and return it (for instancing)."""
    lib_root = collection("_LIBRARY", hidden=False)
    lib = bpy.data.collections.get(lib_name)
    if lib is not None:
        return lib
    lib = bpy.data.collections.new(lib_name)
    lib_root.children.link(lib)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        lib.objects.link(o)
    # put the asset's lowest point at z=0, centred on xy origin
    return lib


def exclude_library():
    """Exclude the source library from the view layer; collection instances still render."""
    def walk(lc):
        if lc.name == "_LIBRARY":
            lc.exclude = True
            return
        for ch in lc.children:
            walk(ch)
    walk(bpy.context.view_layer.layer_collection)


def instance(lib, name, loc, rot_z=0.0, scale=1.0, coll=None, parent=None):
    ob = bpy.data.objects.new(name, None)
    ob.instance_type = "COLLECTION"
    ob.instance_collection = lib
    ob.location = loc
    ob.rotation_euler = (0, 0, rot_z)
    ob.scale = (scale, scale, scale)
    return _link(ob, coll or bpy.context.scene.collection, parent)


def rot_matrix_z(deg):
    return Matrix.Rotation(math.radians(deg), 4, "Z")


def tub_shell(name, cx, cy, z0, z1, r_out, thick, open_deg=110, facing_deg=-90, mat=None, coll=None, parent=None, seg=40):
    """Open-fronted round tub-chair shell: an arc wall with an opening facing `facing_deg`."""
    span = 360 - open_deg
    start = math.radians(facing_deg + open_deg / 2)
    v, f = [], []
    n = seg + 1
    for ring, (r, z) in enumerate(((r_out, z0), (r_out, z1), (r_out - thick, z1), (r_out - thick, z0))):
        for i in range(n):
            a = start + math.radians(span) * i / seg
            v.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    for ring in range(4):
        r2 = (ring + 1) % 4
        for i in range(seg):
            f.append((ring * n + i, ring * n + i + 1, r2 * n + i + 1, r2 * n + i))
    # end caps
    f.append((0, n, 2 * n, 3 * n))
    f.append((3 * n + seg, 2 * n + seg, n + seg, seg))
    return mesh_object(name, v, f, mat, coll, parent, smooth=True)


def superellipsoid(name, c, size, e_xy=0.25, e_z=0.6, mat=None, coll=None, parent=None, seg=32, rings=16,
                   pinch=0.0):
    """Soft rounded-box shape (pillows, cushions). e_* < 1 = squarer, 1 = ellipsoid.

    pinch: pulls the rim in at mid-height for a sewn-seam pillow look.
    """
    def sp(w, e):
        s = math.copysign(1.0, w)
        return s * abs(w) ** e
    sx, sy, sz = (size[0] / 2, size[1] / 2, size[2] / 2)
    v, f = [], []
    for i in range(rings + 1):
        phi = -math.pi / 2 + math.pi * i / rings
        for j in range(seg):
            th = -math.pi + 2 * math.pi * j / seg
            cphi = sp(math.cos(phi), e_z)
            x = sx * cphi * sp(math.cos(th), e_xy)
            y = sy * cphi * sp(math.sin(th), e_xy)
            z = sz * sp(math.sin(phi), e_z)
            # puff: thicker in the middle, thinner towards the rim
            r = max(abs(sp(math.cos(th), 1)), abs(sp(math.sin(th), 1)))
            z *= 1.0 - pinch * (abs(cphi) ** 6)
            v.append((x, y, z))
    for i in range(rings):
        for j in range(seg):
            a = i * seg + j
            b = i * seg + (j + 1) % seg
            f.append((a, b, b + seg, a + seg))
    ob = mesh_object(name, v, f, mat, coll, parent, smooth=True)
    ob.location = c  # origin at the shape centre, so rotations pivot correctly
    m = ob.modifiers.new("subsurf", "SUBSURF")
    m.levels = 1
    m.render_levels = 2
    return ob


def scatter(name, rect, lib, density, base_mat=None, coll=None, seed=0, scale=(0.7, 1.3), z=0.0):
    """Instance `lib` (a collection) randomly over a flat rectangle using geometry nodes.

    rect = (x0, y0, x1, y1). density = instances per square metre.
    """
    x0, y0, x1, y1 = rect
    ob = mesh_object(name, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], base_mat, coll)
    ng = bpy.data.node_groups.new(f"{name}_scatter", "GeometryNodeTree")
    ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = ng.nodes
    gi, go = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    dist = N.new("GeometryNodeDistributePointsOnFaces")
    dist.inputs["Density"].default_value = density
    if "Seed" in dist.inputs:
        dist.inputs["Seed"].default_value = seed
    ci = N.new("GeometryNodeCollectionInfo")
    ci.inputs["Collection"].default_value = lib
    if "Reset Children" in ci.inputs:
        ci.inputs["Reset Children"].default_value = True
    ci.transform_space = "ORIGINAL"
    iop = N.new("GeometryNodeInstanceOnPoints")
    def sock(socks, name, typ):
        return next(x for x in socks if x.name == name and x.type == typ)

    rr = N.new("FunctionNodeRandomValue")
    rr.data_type = "FLOAT_VECTOR"
    sock(rr.inputs, "Min", "VECTOR").default_value = (0, 0, 0)
    sock(rr.inputs, "Max", "VECTOR").default_value = (0, 0, 6.2832)
    rs = N.new("FunctionNodeRandomValue")
    rs.data_type = "FLOAT"
    sock(rs.inputs, "Min", "VALUE").default_value = scale[0]
    sock(rs.inputs, "Max", "VALUE").default_value = scale[1]
    if "Seed" in [x.name for x in rr.inputs]:
        sock(rr.inputs, "Seed", "INT").default_value = seed
        sock(rs.inputs, "Seed", "INT").default_value = seed + 7
    join = N.new("GeometryNodeJoinGeometry")
    L = ng.links
    L.new(gi.outputs["Geometry"], dist.inputs["Mesh"])
    L.new(dist.outputs["Points"], iop.inputs["Points"])
    L.new(ci.outputs[0], iop.inputs["Instance"])
    L.new(sock(rr.outputs, "Value", "VECTOR"), iop.inputs["Rotation"])
    L.new(sock(rs.outputs, "Value", "VALUE"), iop.inputs["Scale"])
    L.new(gi.outputs["Geometry"], join.inputs[0])
    L.new(iop.outputs["Instances"], join.inputs[0])
    L.new(join.outputs[0], go.inputs["Geometry"])
    mod = ob.modifiers.new("scatter", "NODES")
    mod.node_group = ng
    return ob
