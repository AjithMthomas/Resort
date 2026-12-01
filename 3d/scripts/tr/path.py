"""Walk path sampling (pure Python, no bpy: shared by tr/walk.py and reuse_frames.py).

A key is (eye_xyz, look_xyz, frames_to_next) or (eye_xyz, look_xyz, frames_to_next, turn).
Eye positions always follow a Catmull-Rom curve through the keys.

The look direction normally follows a Catmull-Rom curve through the look *points*. That breaks on a big
turn in a small room: the look point swings past the camera and the view dips. A key with a `turn`
("left", "right" or "short") makes the segment that starts at it turn the view *angle* instead:
yaw, pitch and look distance follow a Catmull-Rom curve through the keys, the yaw turning the given way.
Segments without a turn are computed exactly as before, so frames rendered from them stay valid.

turn = "cut": a hard cut. The segment holds this key's view, then the next key starts a new shot; the curves
never reach across a cut (used where a room is too tight to walk through with a camera).
"""
import math


def _cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return tuple(0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
                 for a, b, c, d in zip(p0, p1, p2, p3))


def _angles(eye, look):
    d = [l - e for e, l in zip(eye, look)]
    h = math.hypot(d[0], d[1])
    return math.atan2(d[1], d[0]), math.atan2(d[2], h), math.sqrt(h * h + d[2] * d[2])


def _unwrapped(keys):
    """(yaw, pitch, dist) per key, the yaw unwrapped along the path in each segment's turn direction."""
    out = []
    for i, k in enumerate(keys):
        y, p, r = _angles(k[0], k[1])
        if out:
            turn = keys[i - 1][3] if len(keys[i - 1]) > 3 else "short"
            dy = (y - out[-1][0] + math.pi) % (2 * math.pi) - math.pi        # shortest, in (-pi, pi]
            if turn == "left" and dy < 0:
                dy += 2 * math.pi
            elif turn == "right" and dy > 0:
                dy -= 2 * math.pi
            y = out[-1][0] + dy
        out.append((y, p, r))
    return out


def sample(keys):
    """[(eye, look), ...] per frame (index 0 = frame 1)."""
    P, L, n = [k[0] for k in keys], [k[1] for k in keys], len(keys)
    A = _unwrapped(keys)
    out = []
    cut = [len(k) > 3 and k[3] == "cut" for k in keys]
    for i in range(n - 1):
        frames = keys[i][2]
        a = i if i == 0 or cut[i - 1] else i - 1
        b = i + 1 if i + 2 > n - 1 or cut[i + 1] else i + 2
        turn = len(keys[i]) > 3 and keys[i][3]
        if turn == "cut":
            out.extend([(P[i], L[i])] * frames)
            continue
        for f in range(frames):
            t = f / frames
            eye = _cr(P[a], P[i], P[i + 1], P[b], t)
            if turn:
                yaw, pitch, dist = _cr(A[a], A[i], A[i + 1], A[b], t)
                c = math.cos(pitch)
                look = (eye[0] + dist * c * math.cos(yaw), eye[1] + dist * c * math.sin(yaw),
                        eye[2] + dist * math.sin(pitch))
            else:
                look = _cr(L[a], L[i], L[i + 1], L[b], t)
            out.append((eye, look))
    out.append((P[-1], L[-1]))
    return out
