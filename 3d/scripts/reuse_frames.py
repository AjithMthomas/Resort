"""Reuse rendered frames instead of rendering them again (pure Python, no Blender).

1. Bathroom detour (keys_c01.KEYS vs KEYS_V1): every frame whose camera pose is unchanged keeps its image.
   Frames before the detour keep their numbers; frames after it move up by the detour length (+240).
   Frames whose pose changed are moved aside to <dir>/_v1_changed/ (never deleted).
2. Tour B (garden cottage, no pool) differs from Tour A only inside the rear yard. A Tour A frame is reused
   for Tour B when no point of the rear yard can be seen from that camera: outside the view, or hidden by
   the cottage walls (only the glass door SD1, the kitchen window KW2 and the ventilator V look into the yard).
   The list goes to renders/walk01/reuse_tourB.txt; run_queue.ps1 copies those frames instead of rendering.

Usage:  python -I reuse_frames.py            (report only)
        python -I reuse_frames.py --apply    (renumber prod_v2 etc.; the render queue must be paused)
"""
import importlib.util
import json
import math
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
_s = importlib.util.spec_from_file_location("keys_c01", HERE / "tr" / "keys_c01.py")
K = importlib.util.module_from_spec(_s)
_s.loader.exec_module(K)
WALK = HERE.parent / "renders" / "walk01"
STEP = 3
EPS = 1e-6

# cottage geometry (tr/cottage.py)
FL, H, T, W, D = 0.45, 3.00, 0.20, 7.70, 5.20
YARD_Y1, CW_Z = 9.05, FL + 2.0
REAR_OPENINGS = [(2.0 + T, 5.7, FL, FL + 2.5),        # SD1 sliding glass
                 (0.45, 1.65, FL + 1.1, FL + 2.1),    # KW2 kitchen window
                 (6.2, 7.2, FL + 1.8, FL + 2.7)]      # V ventilator
VFOV = math.radians(45.747)
ASPECT = 16 / 9


def cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return tuple(0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
                 for a, b, c, d in zip(p0, p1, p2, p3))


def sample(keys):
    P, L, n = [k[0] for k in keys], [k[1] for k in keys], len(keys)
    out = []
    for i in range(n - 1):
        a, b = max(i - 1, 0), min(i + 2, n - 1)
        for f in range(keys[i][2]):
            t = f / keys[i][2]
            out.append((cr(P[a], P[i], P[i + 1], P[b], t), cr(L[a], L[i], L[i + 1], L[b], t)))
    out.append((P[-1], L[-1]))
    return out                                   # index 0 = frame 1


def same(p, q):
    return all(abs(x - y) < EPS for x, y in zip(p[0] + p[1], q[0] + q[1]))


def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def norm(a):
    m = math.sqrt(dot(a, a)); return tuple(x / m for x in a)
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


YARD_PTS = [(0.15 + 0.35 * i, D + 0.1 + 0.35 * j, z)
            for i in range(22) for j in range(11) for z in (0.25, FL, FL + 0.6, FL + 1.3, CW_Z - 0.05)
            if D + 0.1 + 0.35 * j < YARD_Y1]


def in_view(eye, look, p, margin=1.08):
    f = norm(sub(look, eye)); r = norm(cross(f, (0, 0, 1))); u = cross(r, f)
    v = sub(p, eye); z = dot(v, f)
    if z <= 0.05:
        return False
    th = math.tan(VFOV / 2) * margin
    return abs(dot(v, u) / z) <= th and abs(dot(v, r) / z) <= th * ASPECT


TOP = FL + H
# solid walls as (axis, plane position, (u0, u1), (z0, z1), openings[(u0, u1, z0, z1)]) from tr/cottage.py;
# u is y for an "x" plane and x for a "y" plane. Doors are treated as open (conservative).
WALLS = [
    ("y", T / 2, (2.0, W), (FL, TOP), [(2.95, 4.95, FL + 0.9, FL + 2.4)]),          # front wall, W4
    ("x", 0.10, (0.0, 2.4), (0.0, TOP), []),                                       # sit-out stone wall
    ("x", 2.10, (T, 2.4), (FL, TOP), [(0.95, 2.15, FL, FL + 2.1)]),               # MD main door
    ("y", 2.50, (0.0, 2.2), (FL, TOP), []),                                        # sit-out / pantry
    ("x", 0.10, (2.4, D), (0.0, TOP), []),                                         # pantry left
    ("y", D - T / 2, (0.0, 2.2), (FL, TOP), [(0.45, 1.65, FL + 1.1, FL + 2.1)]),  # pantry rear, KW2
    ("x", 2.10, (2.6, D - T), (FL, TOP), [(2.75, D - T - 0.1, FL, FL + 2.4)]),    # open-kitchen return
    ("y", D - T / 2, (2.2, 5.7), (FL, TOP), [(2.2, 5.7, FL, FL + 2.5)]),          # bedroom rear, SD1
    ("x", 5.80, (T, D - T), (FL, TOP), [(0.45, 1.35, FL, FL + 2.1)]),             # partition, D1
    ("x", W - T / 2, (0.0, D), (0.0, TOP), [(3.0, 3.8, FL + 1.8, FL + 2.4)]),     # right wall, TW
    ("y", 1.70, (5.9, W - T), (FL, TOP), [(6.3, 7.1, FL, FL + 2.1)]),             # dressing / toilet door
    ("y", D - T / 2, (5.7, W), (FL, TOP), [(6.2, 7.2, FL + 1.8, FL + 2.7)]),      # toilet rear, V
    ("z", TOP, (0.0, W), (0.0, D), []),                                            # roof slab
    ("z", FL, (0.0, W), (0.0, D), []),                                             # floor / plinth
    ("x", -0.50, (D, YARD_Y1 + 0.2), (0.0, CW_Z), []),                             # yard wall left
    ("x", W + 0.50, (D, YARD_Y1 + 0.2), (0.0, CW_Z), []),                          # yard wall right
    ("y", YARD_Y1 + 0.1, (-0.6, W + 0.6), (0.0, CW_Z), []),                        # yard wall back
]
AX = {"x": 0, "y": 1, "z": 2}


def seen(eye, p):
    """Is yard point p visible from eye? Segment test against every solid wall (openings let the ray pass)."""
    d = sub(p, eye)
    for axis, c, (u0, u1), (v0, v1), holes in WALLS:
        k = AX[axis]
        if abs(d[k]) < 1e-9:
            continue
        t = (c - eye[k]) / d[k]
        if not 1e-4 < t < 1 - 1e-4:
            continue
        h = tuple(e + dd * t for e, dd in zip(eye, d))
        if axis == "z":
            u, v = h[0], h[1]
        else:
            u, v = (h[1] if axis == "x" else h[0]), h[2]
        if u0 <= u <= u1 and v0 <= v <= v1 and not any(a <= u <= b and lo <= v <= hi for a, b, lo, hi in holes):
            return False
    return True


def yard_visible(eye, look):
    return any(in_view(eye, look, p) and seen(eye, p) for p in YARD_PTS)


def main():
    apply = "--apply" in sys.argv
    old, new = sample(K.KEYS_V1), sample(K.KEYS)
    shift = len(new) - len(old)
    assert shift % STEP == 0, shift
    head = next(i for i, (a, b) in enumerate(zip(old, new)) if not same(a, b))       # first changed (0-based)
    tail = next(i for i in range(len(old) - 1, -1, -1) if not same(old[i], new[i + shift])) + 1
    print(f"new walk {len(new)} frames (old {len(old)}), detour +{shift}")
    print(f"unchanged: old 1..{head} keep their number; old {tail + 1}..{len(old)} -> +{shift}; "
          f"old {head + 1}..{tail} changed")

    def remap(f):                                     # old frame number -> new number, or None if changed
        if f <= head:
            return f
        if f > tail:
            return f + shift
        return None

    # 1. renumber the folders rendered with the old walk
    for name in ("prod_v2", "depth_A", "night_A", "tourB", "depth_B", "night_B"):
        d = WALK / name
        pngs = sorted(d.glob("[0-9][0-9][0-9][0-9].png")) if d.exists() else []
        if not pngs or (d / ".walk_v2").exists():
            continue
        moves = [(p, remap(int(p.stem))) for p in pngs]
        kept = sum(1 for _, n in moves if n == int(_.stem))
        shifted = sum(1 for p, n in moves if n and n != int(p.stem))
        lost = [int(p.stem) for p, n in moves if n is None]
        print(f"{name}: {len(pngs)} frames: {kept} keep, {shifted} renumber +{shift}, {len(lost)} changed {lost}")
        if apply:
            aside = d / "_v1_changed"
            aside.mkdir(exist_ok=True)
            for p, n in sorted(moves, key=lambda m: -int(m[0].stem)):   # highest first: no overwrite
                if n is None:
                    shutil.move(str(p), str(aside / p.name))
                elif n != int(p.stem):
                    p.rename(d / f"{n:04d}.png")
            (d / ".walk_v2").write_text("renumbered for the bathroom detour\n")

    # 2. Tour B reuse list (frames on the render grid)
    grid = range(1, len(new) + 1, STEP)
    reuse = [f for f in grid if not yard_visible(*new[f - 1])]
    print(f"Tour B: {len(reuse)} of {len(grid)} grid frames reuse Tour A (yard not visible); "
          f"{len(grid) - len(reuse)} to render")
    runs, start, prev = [], None, None
    for f in reuse:
        if start is None or f != prev + STEP:
            if start is not None:
                runs.append((start, prev))
            start = f
        prev = f
    if start is not None:
        runs.append((start, prev))
    print("  reused ranges:", ", ".join(f"{a}-{b}" for a, b in runs))
    out = WALK / "reuse_tourB.txt"
    if apply:
        out.write_text("\n".join(str(f) for f in reuse) + "\n")
        json.dump({"frames": len(new), "shift": shift, "head": head, "tail": tail},
                  open(WALK / "walk_v2.json", "w"))
        print("wrote", out)


if __name__ == "__main__":
    main()
