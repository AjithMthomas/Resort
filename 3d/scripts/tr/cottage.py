"""Cottage builder â€” Plan A (with private pool) and Plan B (no pool).

Local frame (metres): X = width, left -> right as seen from the road.
Y = depth, 0 = road-facing front, +Y = rear (pool side). Z = up, 0 = ground at front.
Dimensions from the permit drawings (docs/MASTER-PLAN.md Â§4); pool size and finish from the
client-approved cut-away render (Â§0 C2).
"""
import math

import bpy

from . import geo
from .geo import box, wall, window

FL = 0.45          # finished floor level above ground
H = 3.00           # floor to ceiling
T = 0.20           # wall thickness (laterite)
W, D = 7.70, 5.20  # outer footprint
DOOR_H = 2.10

# Plan A pool (client render): spans behind the bedroom glazing
POOL = dict(x0=2.0, x1=6.2, y0=5.6, y1=8.0, depth=1.35)
YARD_Y1 = 9.05     # rear compound wall inner face


def build(name, M, location=(0, 0, 0), rot_deg=0.0, with_pool=False, cutaway=False,
          libs=None, coll=None):
    """Build one cottage. Returns its root empty.

    M: material palette dict. libs: dict of glTF library collections (optional furniture/plants).
    cutaway: drop the roof and cap the walls (matches the reference render).
    """
    coll = coll or geo.collection(name)
    root = bpy.data.objects.new(name, None)
    coll.objects.link(root)
    root.location = location
    root.rotation_euler = (0, 0, math.radians(rot_deg))
    P = dict(coll=coll, parent=root)
    cut = FL + 2.75 if cutaway else None
    cap = M["fascia"]
    top = FL + H

    # ---------------- plinth + floors ----------------
    box(f"{name}.plinth", -0.05, 0, 0, W + 0.05, D, FL - 0.02, M["plinth"], **P)
    box(f"{name}.floor", 0, 0, FL - 0.02, W, D, FL, M["floor"], **P)

    # front steps to the sit-out (3 risers of 0.15)
    for i in range(3):
        y0 = -0.32 * (3 - i)
        box(f"{name}.step{i}", 0.0, y0, 0, 2.0, 0, FL - 0.15 * (2 - i) - 0.02 + 0.02 * (i == 2),
            M["steps"], bevel=0.01, **P)

    # ---------------- walls ----------------
    wz = dict(z0=FL, z1=top, cap_mat=cap, cut=cut, **P)
    # front wall (bedroom + dressing) with W4 2.00 x 1.50
    W4 = (2.95, 4.95, FL + 0.9, FL + 2.4)
    wall(f"{name}.w_front", "x", 2.0, W, 0, T, mat=M["plaster"], openings=[W4], **wz)
    window(f"{name}.W4", "x", *W4, 0, T, M["frame"], M["glass"], mullions=2, **P)
    # sit-out side wall, stone-clad (feature wall from the render)
    wall(f"{name}.w_stone", "y", 0, 2.4, -0.06, 0.26, mat=M["stone"], **wz)
    # sit-out / bedroom wall with main door MD 1.20 x 2.10
    MD = (0.95, 2.15, FL, FL + DOOR_H)
    wall(f"{name}.w_md", "y", T, 2.4, 2.0, 2.0 + T, mat=M["plaster"], openings=[MD], **wz)
    _main_door(name, M, P, MD)
    # sit-out / pantry wall
    wall(f"{name}.w_sp", "x", 0, 2.0 + T, 2.4, 2.4 + T, mat=M["plaster"], **wz)
    # pantry left + rear (KW2 1.20 x 1.00)
    wall(f"{name}.w_left", "y", 2.4, D, 0, T, mat=M["plaster"], **wz)
    KW2 = (0.45, 1.65, FL + 1.1, FL + 2.1)
    wall(f"{name}.w_rear_p", "x", 0, 2.0 + T, D - T, D, mat=M["plaster"], openings=[KW2], **wz)
    window(f"{name}.KW2", "x", *KW2, D - T, D, M["frame"], M["glass"], mullions=1, **P)
    # open kitchen: no dividing wall, just a short return + a beam at 2.4 m
    wall(f"{name}.w_pb", "y", 2.4 + T, D - T, 2.0, 2.0 + T, mat=M["plaster"],
         openings=[(2.75, D - T - 0.1, FL, FL + 2.4)], **wz)
    # bedroom rear: SD1 sliding glass 3.30 x 2.50 (full width of bedroom)
    SD1 = (2.0 + T, 5.7, FL, FL + 2.5)
    wall(f"{name}.w_rear_b", "x", 2.0 + T, 5.7, D - T, D, mat=M["plaster"], openings=[SD1], **wz)
    _sliding_door(name, M, P, SD1)
    # bedroom / service partition with D1 0.90 x 2.10 into dressing
    wall(f"{name}.w_part", "y", T, D - T, 5.7, 5.7 + T, mat=M["plaster"],
         openings=[(0.45, 1.35, FL, FL + DOOR_H)], **wz)
    # right outer wall with small toilet window
    TW = (3.0, 3.8, FL + 1.8, FL + 2.4)
    wall(f"{name}.w_right", "y", 0, D, W - T, W, mat=M["plaster"], openings=[TW], **wz)
    window(f"{name}.TW", "y", *TW, W - T, W, M["frame"], M["glass"], **P)
    # dressing / toilet wall with door
    wall(f"{name}.w_dt", "x", 5.7 + T, W - T, 1.6, 1.6 + T, mat=M["plaster"],
         openings=[(6.3, 7.1, FL, FL + DOOR_H)], **wz)
    # toilet rear with ventilator V 1.00 x 0.90
    V = (6.2, 7.2, FL + 1.8, FL + 2.7)
    wall(f"{name}.w_rear_t", "x", 5.7, W, D - T, D, mat=M["plaster"], openings=[V], **wz)
    window(f"{name}.V", "x", *V, D - T, D, M["frame"], M["glass"], mullions=2, **P)

    # bathroom slate cladding to 1.8 m (inside faces)
    sz = (FL, FL + 1.8)
    box(f"{name}.slate_r", W - T - 0.012, 1.6 + T, sz[0], W - T, D - T, sz[1], M["slate"], **P)
    box(f"{name}.slate_b", 5.7 + T, D - T - 0.012, sz[0], W - T, D - T, sz[1], M["slate"], **P)
    box(f"{name}.slate_l", 5.7 + T, 1.6 + T, sz[0], 5.7 + T + 0.012, D - T, sz[1], M["slate"], **P)

    # ---------------- roof ----------------
    if not cutaway:
        rc = geo.collection(f"{name}.roof", parent=coll)
        R = dict(coll=rc, parent=root)
        box(f"{name}.slab", -0.15, -0.15, top, W + 0.15, D + 0.15, top + 0.12, M["plaster"], **R)
        o = 0.3
        zt0, zt1 = top - 0.18, top + 0.45
        box(f"{name}.fas_f", -o, -o, zt0, W + o, -o + 0.16, zt1, M["fascia"], bevel=0.01, **R)
        box(f"{name}.fas_b", -o, D + o - 0.16, zt0, W + o, D + o, zt1, M["fascia"], bevel=0.01, **R)
        box(f"{name}.fas_l", -o, -o, zt0, -o + 0.16, D + o, zt1, M["fascia"], bevel=0.01, **R)
        box(f"{name}.fas_r", W + o - 0.16, -o, zt0, W + o, D + o, zt1, M["fascia"], bevel=0.01, **R)
        # charcoal soffit only on the overhang ring (outside the walls); ceilings stay white
        box(f"{name}.sof_f", -o, -o, top - 0.005, W + o, 0, top, M["fascia"], **R)
        box(f"{name}.sof_b", -o, D, top - 0.005, W + o, D + o, top, M["fascia"], **R)
        box(f"{name}.sof_l", -o, 0, top - 0.005, 0, D, top, M["fascia"], **R)
        box(f"{name}.sof_r", W, 0, top - 0.005, W + o, D, top, M["fascia"], **R)
        # stone pyramid roof features (client confirmed)
        zr = top + 0.12
        geo.pyramid(f"{name}.pyr_main", 3.95, 2.6, zr, 2.7, 2.7, 2.1, M["stone"], **R)
        geo.pyramid(f"{name}.pyr_r", 6.6, 2.6, zr, 1.7, 1.7, 1.3, M["stone"], **R)
        geo.pyramid(f"{name}.pyr_l", 1.1, 3.4, zr, 1.6, 1.6, 1.2, M["stone"], **R)
        # sunshade (chajja) over W4
        box(f"{name}.chajja", W4[0] - 0.2, -0.6, FL + 2.45, W4[1] + 0.2, 0, FL + 2.53, M["fascia"], **R)

    # ---------------- interior ----------------
    _furnish(name, M, P, libs)
    _lights(name, M, P, cutaway)

    # ---------------- rear yard ----------------
    if with_pool:
        _pool_yard(name, M, P, libs)
    else:
        _garden_yard(name, M, P, libs)

    return root


def _furnish(name, M, P, libs):
    # bed faces the glass: headboard on the front wall (under W4), foot towards the sliding door,
    # so the pool is in view from the bed. Kept clear of the main door's swing (x < 3.35).
    bx0, bx1, by0, by1 = 3.45, 5.25, 0.42, 2.45      # mattress: head at by0, foot at by1
    box(f"{name}.rug", 3.0, 1.3, FL, 5.65, 3.6, FL + 0.012, M["jute"], **P)
    box(f"{name}.bed_frame", bx0 - 0.05, by0 - 0.1, FL, bx1 + 0.05, by1 + 0.05, FL + 0.30, M["walnut"], bevel=0.015, **P)
    box(f"{name}.mattress", bx0, by0, FL + 0.30, bx1, by1, FL + 0.56, M["linen"], bevel=0.06, segments=4, **P)
    box(f"{name}.duvet", bx0 - 0.04, by0 + 0.5, FL + 0.38, bx1 + 0.04, by1 + 0.04, FL + 0.6, M["linen"],
        bevel=0.05, segments=4, **P)
    box(f"{name}.throw", bx0 - 0.05, by1 - 0.5, FL + 0.5, bx1 + 0.05, by1 - 0.05, FL + 0.625, M["fabric_grey"],
        bevel=0.03, segments=4, **P)
    box(f"{name}.headboard", bx0 - 0.12, T + 0.02, FL, bx1 + 0.12, T + 0.12, FL + 0.85, M["walnut"], bevel=0.01, **P)
    box(f"{name}.headpanel", bx0 - 0.04, T + 0.12, FL + 0.5, bx1 + 0.04, T + 0.15, FL + 0.8, M["fabric_grey"],
        bevel=0.012, segments=3, **P)
    pw, pd, ph = 0.72, 0.46, 0.16
    for i, cx in enumerate((bx0 + 0.46, bx1 - 0.46)):
        pl = geo.superellipsoid(f"{name}.pillow{i}", (cx, by0 + 0.24, FL + 0.72), (pw, pd, ph), 0.18, 0.55,
                                M["linen"], pinch=0.35, **P)
        pl.rotation_euler = (math.radians(-35), 0, 0)  # head-end edge up, resting on the headboard
    for i, (cx, mat, sz) in enumerate(((bx0 + 0.62, "cushion", 0.44), (bx1 - 0.62, "fabric_grey", 0.44),
                                       ((bx0 + bx1) / 2, "linen", 0.34))):
        cu = geo.superellipsoid(f"{name}.cushion{i}", (cx, by0 + 0.55, FL + 0.58 + sz / 2), (sz, 0.14, sz), 0.2, 0.5,
                                M[mat], pinch=0.25, **P)
        cu.rotation_euler = (math.radians(12), 0, 0)
    # bedside tables + lamps either side of the headboard
    for i, (x0, w_) in enumerate(((2.95, 0.42), (5.32, 0.34))):
        box(f"{name}.nightstand{i}", x0, T + 0.1, FL, x0 + w_, T + 0.52, FL + 0.55, M["walnut"], bevel=0.01, **P)
        cx = x0 + w_ / 2
        geo.cylinder(f"{name}.lampbase{i}", cx, T + 0.31, FL + 0.55, FL + 0.85, 0.06, M["ceramic"], **P)
        geo.cylinder(f"{name}.lampshade{i}", cx, T + 0.31, FL + 0.82, FL + 1.05, 0.15, M["lamp_shade"], r_top=0.12, **P)
        geo.point_light(f"{name}.lamp_l{i}", (cx, T + 0.31, FL + 0.93), 18, **P)
    # reading chair in the corner by the glass (left of the bed's line of sight to the pool)
    _wicker_chair(f"{name}.lounge0", 2.72, 4.38, 200, M, P)
    geo.cylinder(f"{name}.lounge_table", 2.62, 3.72, FL + 0.5, FL + 0.53, 0.19, M["walnut"], **P)
    geo.cylinder(f"{name}.lounge_table_leg", 2.62, 3.72, FL, FL + 0.5, 0.03, M["walnut"], **P)
    # wardrobe in dressing, clear of the door D1 (y 0.45-1.35) so the room can be walked through
    box(f"{name}.wardrobe", 6.45, T + 0.02, FL, 7.45, T + 0.62, FL + 2.2, M["walnut"], bevel=0.01, **P)
    # open kitchen (plan "pantry" 1.80 x 2.00): L-shaped counter, sink under KW2, hob, fridge
    ct = FL + 0.86
    box(f"{name}.k_rear", T, 4.4, FL, 2.0, D - T, ct, M["cabinet_white"], bevel=0.005, **P)
    box(f"{name}.k_left", T, 3.5, FL, 0.8, 4.4, ct, M["cabinet_white"], bevel=0.005, **P)
    box(f"{name}.k_top_r", T, 4.37, ct, 2.0, D - T, ct + 0.04, M["counter_black"], bevel=0.004, **P)
    box(f"{name}.k_top_l", T, 3.48, ct, 0.83, 4.37, ct + 0.04, M["counter_black"], bevel=0.004, **P)
    for k in range(2):  # cabinet door gaps
        y = 3.9 + k * 0.45
        box(f"{name}.k_gap{k}", 0.8, y - 0.004, FL + 0.1, 0.805, y + 0.004, ct - 0.02, M["frame"], **P)
    # sink + mixer tap under the kitchen window
    box(f"{name}.k_sink", 0.6, 4.5, ct - 0.16, 1.1, 4.88, ct + 0.041, M["chrome"], **P)
    geo.cylinder(f"{name}.k_tap", 0.85, 4.92, ct + 0.04, ct + 0.34, 0.015, M["chrome"], seg=12, **P)
    box(f"{name}.k_spout", 0.84, 4.72, ct + 0.3, 0.86, 4.93, ct + 0.33, M["chrome"], **P)
    # induction hob + kettle + microwave on the side run
    box(f"{name}.k_hob", 0.28, 3.62, ct + 0.04, 0.76, 4.22, ct + 0.047, M["counter_black"], **P)
    for k, (yy, rr) in enumerate(((3.77, 0.09), (4.07, 0.08))):
        geo.cylinder(f"{name}.k_ring{k}", 0.52, yy, ct + 0.047, ct + 0.049, rr, M["frame"], seg=24, **P)
    geo.cylinder(f"{name}.k_kettle", 1.3, 4.62, ct + 0.04, ct + 0.26, 0.085, M["chrome"], seg=24, r_top=0.07, **P)
    box(f"{name}.k_micro", 1.5, 4.55, ct + 0.04, 1.95, D - T - 0.02, ct + 0.32, M["counter_black"], bevel=0.01, **P)
    # fridge at the front of the side wall (out of the line of sight), upper cabinets above the side run
    box(f"{name}.fridge", T + 0.02, 2.85, FL, 0.82, 3.45, FL + 1.72, M["counter_black"], bevel=0.02, **P)
    box(f"{name}.k_upper", T, 3.5, FL + 1.5, 0.55, 4.35, FL + 2.2, M["cabinet_white"], bevel=0.005, **P)
    # a few lived-in touches: fruit bowl, chopping board, mugs
    geo.cylinder(f"{name}.k_bowl", 0.4, 4.7, ct + 0.04, ct + 0.12, 0.13, M["ceramic"], r_top=0.16, **P)
    for k, (cx, cy) in enumerate(((0.35, 4.68), (0.45, 4.74), (0.39, 4.77))):
        geo.sphere(f"{name}.k_fruit{k}", (cx, cy, ct + 0.13), 0.04, M["coconut"] if k else M["lamp_shade"], **P)
    for k in range(2):
        geo.cylinder(f"{name}.k_mug{k}", 0.5 + k * 0.12, 4.31, ct + 0.04, ct + 0.13, 0.04, M["ceramic"], seg=16, **P)
    geo.spot_light(f"{name}.k_undercab", (0.45, 3.6, FL + 1.45), 20, 110, (1.0, 0.8, 0.6), **P)

    # bathroom fixtures
    box(f"{name}.wc", 6.0, 4.45, FL, 6.42, 4.98, FL + 0.42, M["ceramic"], bevel=0.06, segments=4, **P)
    box(f"{name}.wc_tank", 6.0, 4.82, FL + 0.42, 6.42, 4.98, FL + 0.8, M["ceramic"], bevel=0.03, **P)
    box(f"{name}.basin_counter", 7.0, 2.1, FL + 0.8, W - T, 2.75, FL + 0.86, M["counter_black"], **P)
    box(f"{name}.basin", 7.08, 2.22, FL + 0.86, 7.4, 2.62, FL + 0.98, M["ceramic"], bevel=0.04, segments=4, **P)
    box(f"{name}.mirror", W - T - 0.02, 2.15, FL + 1.1, W - T - 0.005, 2.7, FL + 1.8, M["chrome"], **P)
    box(f"{name}.shower_glass", 6.6, 3.55, FL, 6.612, D - T, FL + 2.0, M["glass"], **P)
    geo.cylinder(f"{name}.shower_head", 7.1, 4.85, FL + 1.95, FL + 1.98, 0.1, M["chrome"], **P)
    # sit-out: two wicker chairs + round table + plant
    # chairs face each other along the stone wall, leaving a clear path from the steps to the door
    for i, (y, r) in enumerate(((0.62, 180), (1.92, 0))):
        _wicker_chair(f"{name}.sitchair{i}", 0.72, y, r, M, P)
    geo.cylinder(f"{name}.sit_table", 0.72, 1.27, FL + 0.42, FL + 0.46, 0.28, M["wood_light"], **P)
    geo.cylinder(f"{name}.sit_table_leg", 0.72, 1.27, FL, FL + 0.42, 0.05, M["wood_light"], **P)
    if libs and "potted_plant_02" in libs:
        geo.instance(libs["potted_plant_02"], f"{name}.sitplant", (1.78, 2.18, FL), 0, **P)
    if libs and "potted_plant_01" in libs:
        geo.instance(libs["potted_plant_01"], f"{name}.bedplant", (2.45, 2.5, FL), 0.6, **P)


def _main_door(name, M, P, MD):
    """Main door MD (1.20 x 2.10), walnut, hinged at the front jamb, swings into the room
    towards the front wall (keeps the view to the pantry and bed clear).

    Animate `<name>.MD_pivot` rotation_euler.z from 0 (closed) to about -1.6 rad (open).
    """
    y0, y1, zb, zt = MD
    hx = 2.0 + T / 2
    piv = bpy.data.objects.new(f"{name}.MD_pivot", None)
    P["coll"].objects.link(piv)
    piv.parent = P["parent"]
    piv.location = (hx + 0.02, y0, 0)
    L = dict(coll=P["coll"], parent=piv)
    w = y1 - y0 - 0.02
    box(f"{name}.MD_leaf", -0.025, 0, zb + 0.01, 0.025, w, zt - 0.01, M["walnut"], bevel=0.004, **L)
    # vertical grooves for a solid-teak look
    for k in range(1, 4):
        yy = w * k / 4
        box(f"{name}.MD_groove{k}", -0.03, yy - 0.006, zb + 0.15, 0.03, yy + 0.006, zt - 0.15, M["frame"], **L)
    # long brushed handle on both faces
    for sx in (-0.06, 0.04):
        box(f"{name}.MD_handle{sx}", sx, w - 0.11, zb + 0.75, sx + 0.02, w - 0.08, zb + 1.35, M["chrome"], **L)
    # frame (architrave) around the opening, both faces
    for side, (a, b) in (("in", (2.0 + T, 2.0 + T + 0.02)), ("out", (1.98, 2.0))):
        box(f"{name}.MD_arch_{side}_t", a, y0 - 0.06, zt, b, y1 + 0.06, zt + 0.06, M["walnut"], **P)
        box(f"{name}.MD_arch_{side}_l", a, y0 - 0.06, zb, b, y0, zt, M["walnut"], **P)
        box(f"{name}.MD_arch_{side}_r", a, y1, zb, b, y1 + 0.06, zt, M["walnut"], **P)
    return piv


def _sliding_door(name, M, P, SD1):
    """SD1 3.30 x 2.50 glazing: two fixed panels + one sliding panel (right) on an outer track.

    Animate `<name>.SD1_slide` location.x from 0 (closed) to -1.15 (open).
    """
    x0, x1, zb, zt = SD1
    fw = 0.05
    yin, yout = D - T + 0.06, D - T + 0.12          # inner (fixed) and outer (sliding) tracks
    # outer frame
    box(f"{name}.SD1_head", x0, D - T, zt - fw, x1, D, zt, M["frame"], **P)
    box(f"{name}.SD1_sill", x0, D - T, zb, x1, D, zb + 0.02, M["frame"], **P)
    box(f"{name}.SD1_jl", x0, D - T, zb, x0 + fw, D, zt, M["frame"], **P)
    box(f"{name}.SD1_jr", x1 - fw, D - T, zb, x1, D, zt, M["frame"], **P)
    pw = (x1 - x0) / 3

    def panel(n, a, b, yc, parent):
        Q = dict(coll=P["coll"], parent=parent)
        box(f"{n}.l", a, yc - 0.02, zb, a + fw, yc + 0.02, zt - fw, M["frame"], **Q)
        box(f"{n}.r", b - fw, yc - 0.02, zb, b, yc + 0.02, zt - fw, M["frame"], **Q)
        box(f"{n}.b", a, yc - 0.02, zb, b, yc + 0.02, zb + 0.07, M["frame"], **Q)
        box(f"{n}.t", a, yc - 0.02, zt - fw - 0.05, b, yc + 0.02, zt - fw, M["frame"], **Q)
        box(f"{n}.g", a + fw, yc - 0.006, zb + 0.07, b - fw, yc + 0.006, zt - fw - 0.05, M["glass"], **Q)
        box(f"{n}.pull", b - fw - 0.06 if parent is not P["parent"] else a + fw, yc - 0.035, zb + 0.9,
            b - fw - 0.04 if parent is not P["parent"] else a + fw + 0.02, yc - 0.02, zb + 1.5, M["chrome"], **Q)

    panel(f"{name}.SD1_p1", x0, x0 + pw + 0.02, yin, P["parent"])
    panel(f"{name}.SD1_p2", x0 + pw - 0.02, x0 + 2 * pw + 0.02, yin, P["parent"])
    slide = bpy.data.objects.new(f"{name}.SD1_slide", None)
    P["coll"].objects.link(slide)
    slide.parent = P["parent"]
    panel(f"{name}.SD1_p3", x0 + 2 * pw - 0.02, x1, yout, slide)
    return slide


def _wicker_chair(n, x, y, rot, M, P):
    """Rattan tub chair with charcoal cushion, opening faces the table (render reference)."""
    facing = -90 + rot  # -90 = towards the front (table side)
    geo.tub_shell(f"{n}.shell", x, y, FL + 0.18, FL + 0.74, 0.40, 0.07, open_deg=120,
                  facing_deg=facing, mat=M["wicker"], **P)
    geo.cylinder(f"{n}.base", x, y, FL + 0.18, FL + 0.36, 0.38, M["wicker"], seg=32, **P)
    geo.rounded(geo.cylinder(f"{n}.cushion", x, y, FL + 0.36, FL + 0.46, 0.33, M["cushion"], seg=32, **P), 1)
    for k in range(4):
        a = math.radians(45 + 90 * k)
        geo.cylinder(f"{n}.leg{k}", x + 0.27 * math.cos(a), y + 0.27 * math.sin(a), FL, FL + 0.18,
                     0.02, M["walnut"], seg=8, **P)


def _lights(name, M, P, cutaway):
    top = FL + H if not cutaway else FL + 2.75
    warm = (1.0, 0.74, 0.48)
    geo.area_light(f"{name}.L_bed", (3.95, 2.6, top - 0.05), 1.6, 160, warm, **P)
    geo.area_light(f"{name}.L_pantry", (1.1, 3.7, top - 0.05), 0.6, 60, warm, **P)
    geo.area_light(f"{name}.L_toilet", (6.7, 3.4, top - 0.05), 0.6, 50, warm, **P)
    geo.area_light(f"{name}.L_dress", (6.7, 0.9, top - 0.05), 0.4, 10, warm, **P)
    geo.spot_light(f"{name}.L_sitout", (1.0, 1.2, top - 0.05), 45, 90, warm, **P)
    # wall-washer on the stone pillar (graze from below)
    geo.spot_light(f"{name}.L_stone", (0.45, 0.5, FL + 0.1), 25, 40, warm, rot=(math.radians(-20), math.radians(-35), 0), **P)
    # exterior sconces on the front wall
    for i, x in enumerate((5.45, 7.25)):
        box(f"{name}.sconce{i}", x - 0.06, -0.06, FL + 2.15, x + 0.06, 0, FL + 2.3, M["sconce"], **P)
        geo.point_light(f"{name}.sconce_l{i}", (x, -0.15, FL + 2.2), 12, warm, **P)


def _yard_walls(name, M, P):
    zt = FL + 2.0
    x0, x1 = -0.6, W + 0.6
    box(f"{name}.cw_back", x0, YARD_Y1, 0, x1, YARD_Y1 + 0.2, zt, M["plaster"], **P)
    box(f"{name}.cw_l", x0, D, 0, x0 + 0.2, YARD_Y1 + 0.2, zt, M["plaster"], **P)
    box(f"{name}.cw_r", x1 - 0.2, D, 0, x1, YARD_Y1 + 0.2, zt, M["plaster"], **P)
    box(f"{name}.cw_cap", x0, YARD_Y1 - 0.02, zt, x1, YARD_Y1 + 0.22, zt + 0.05, M["fascia"], **P)
    # wall-mounted up/down lights along the back wall
    for i in range(5):
        x = 0.5 + i * (W - 1.0) / 4
        box(f"{name}.cw_light{i}", x - 0.05, YARD_Y1 - 0.06, FL + 1.45, x + 0.05, YARD_Y1, FL + 1.6, M["sconce"], **P)
        geo.point_light(f"{name}.cw_l{i}", (x, YARD_Y1 - 0.12, FL + 1.52), 8, **P)
    return x0, x1


def _pool_yard(name, M, P, libs):
    x0, x1 = _yard_walls(name, M, P)
    p = POOL
    # raised deck at floor level with a hole for the pool
    d = dict(z0=0, z1=FL)
    box(f"{name}.deck_n", x0 + 0.2, D, 0, x1 - 0.2, p["y0"], FL, M["coping"], **P)
    box(f"{name}.deck_s", x0 + 0.2, p["y1"], 0, x1 - 0.2, YARD_Y1, FL, M["coping"], **P)
    box(f"{name}.deck_w", x0 + 0.2, p["y0"], 0, p["x0"], p["y1"], FL, M["coping"], **P)
    box(f"{name}.deck_e", p["x1"], p["y0"], 0, x1 - 0.2, p["y1"], FL, M["coping"], **P)
    # planting strip along the back wall
    box(f"{name}.bed_back", x0 + 0.2, YARD_Y1 - 0.7, FL, x1 - 0.2, YARD_Y1, FL + 0.03, M["soil"], **P)
    # pool basin
    zf = FL - p["depth"]
    box(f"{name}.pool_floor", p["x0"], p["y0"], zf - 0.1, p["x1"], p["y1"], zf, M["pool_tile"], **P)
    t = 0.05
    box(f"{name}.pool_wn", p["x0"], p["y0"], zf, p["x1"], p["y0"] + t, FL - 0.01, M["pool_tile"], **P)
    box(f"{name}.pool_ws", p["x0"], p["y1"] - t, zf, p["x1"], p["y1"], FL - 0.01, M["pool_tile"], **P)
    box(f"{name}.pool_ww", p["x0"], p["y0"], zf, p["x0"] + t, p["y1"], FL - 0.01, M["pool_tile"], **P)
    box(f"{name}.pool_we", p["x1"] - t, p["y0"], zf, p["x1"], p["y1"], FL - 0.01, M["pool_tile"], **P)
    box(f"{name}.water", p["x0"] + t, p["y0"] + t, FL - 0.09, p["x1"] - t, p["y1"] - t, FL - 0.07, M["water"], **P)
    # underwater lights on the far wall
    for i in range(3):
        x = p["x0"] + (i + 1) * (p["x1"] - p["x0"]) / 4
        box(f"{name}.pl{i}", x - 0.08, p["y1"] - t - 0.01, FL - 0.45, x + 0.08, p["y1"] - t, FL - 0.33, M["pool_light"], **P)
        geo.point_light(f"{name}.pool_l{i}", (x, p["y1"] - 0.25, FL - 0.4), 22, (0.45, 0.85, 1.0), **P)
    # steel ladder at the right end
    for k, dx in enumerate((0.0, 0.45)):
        lx = p["x1"] - 0.55 + dx
        geo.cylinder(f"{name}.ladder{k}", lx, p["y0"] + 0.12, FL - 0.9, FL + 0.85, 0.022, M["chrome"], seg=10, **P)
    # pool-side sitting space (deck, left of the pool)
    if libs and "outdoor_table_chair_set_01" in libs:
        geo.instance(libs["outdoor_table_chair_set_01"], f"{name}.poolset", (0.75, 6.75, FL), math.radians(90), **P)
    _plants_along(name, x0 + 0.5, x1 - 0.5, YARD_Y1 - 0.35, libs, P)


def _garden_yard(name, M, P, libs):
    x0, x1 = _yard_walls(name, M, P)
    box(f"{name}.lawn", x0 + 0.2, D, 0, x1 - 0.2, YARD_Y1, FL - 0.05, M["grass"], **P)
    # private garden court: a stone deck across the glass front (same walking height as the pool deck)
    box(f"{name}.patio", x0 + 0.2, D, 0, x1 - 0.2, D + 1.9, FL, M["coping"], **P)
    # stepping stones into the lawn
    for i, (sx, sy) in enumerate(((4.2, D + 2.35), (4.5, D + 2.95), (4.2, D + 3.5))):
        box(f"{name}.gstone{i}", sx - 0.3, sy - 0.22, FL - 0.06, sx + 0.3, sy + 0.22, FL - 0.02, M["steps"], **P)
    # outdoor seating: two wicker lounge chairs facing the garden + the table set at the side
    _wicker_chair(f"{name}.glounge0", 3.3, D + 1.1, 165, M, P)
    _wicker_chair(f"{name}.glounge1", 5.1, D + 1.1, 195, M, P)
    box(f"{name}.gtable", 4.0, D + 0.95, FL, 4.45, D + 1.4, FL + 0.42, M["walnut"], bevel=0.02, **P)
    if libs and "outdoor_table_chair_set_01" in libs:
        geo.instance(libs["outdoor_table_chair_set_01"], f"{name}.gardenset", (0.75, 6.75, FL), math.radians(90), **P)
    _plants_along(name, x0 + 0.5, x1 - 0.5, YARD_Y1 - 0.35, libs, P)


def _plants_along(name, xa, xb, y, libs, P):
    if not libs:
        return
    kinds = [k for k in ("calathea_orbifolia_01", "anthurium_botany_01") if k in libs]
    if not kinds:
        return
    n = 9
    for i in range(n):
        k = kinds[i % len(kinds)]
        x = xa + (xb - xa) * i / (n - 1)
        geo.instance(libs[k], f"{name}.yplant{i}", (x, y + 0.1, FL), i * 1.3, 0.8 + 0.1 * (i % 3), **P)
