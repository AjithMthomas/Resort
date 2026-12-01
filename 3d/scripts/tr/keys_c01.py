"""Camera keys for the Cottage 01 / Tour B walk (pure Python, no bpy: also used by reuse_frames.py).

Each key: (eye position, look target, frames to the next key[, turn]). Sampled by tr/path.py: a key with a
turn makes its segment rotate the view angle (no dip on a big turn in a small room).
Frame numbers that later keys and the animated door/glass/exposure depend on come from key_frames(KEYS),
indexed by the NAMED key positions below, so inserting keys never breaks them.

The bathroom detour (dressing + accessible toilet) was added on 1 Dec 2026. It is inserted after GET_UP and
returns to the same spot, and every segment beyond it is unchanged, so the frames already rendered there are
reused with their numbers shifted by +240 (a multiple of the render step 3). See reuse_frames.py.
"""
FL = 0.45                 # finished floor level (tr/cottage.py)
EYE = 1.60                # eye above the floor the walker stands on (tr/walk.py)
E = EYE                   # on the ground / road
EI = FL + EYE             # on the cottage floor / pool deck
BED = FL + 1.2            # sitting up against the pillows

KEYS = [
    ((-7.0, -6.6, E), (1.5, -1.0, 1.7), 40),       # 0  walking along the road
    ((-2.6, -4.7, E), (1.6, 0.0, 1.8), 36),        # 1  turning towards Cottage 01
    ((1.55, -2.7, E), (1.6, 1.0, 1.9), 30),        # 2  in front of the steps
    ((1.55, -1.25, E + 0.02), (1.7, 1.2, 2.0), 22),  # 3  first step
    ((1.5, 0.15, EI), (2.05, 1.5, 1.75), 26),      # 4  top of the steps, turning to the door
    ((1.45, 0.25, EI), (2.05, 1.55, 1.7), 34),     # 5  (hold, ~1.5 m away) the door swings open
    ((1.7, 1.2, EI), (2.6, 1.6, 1.8), 22),         # 6  walk to the door
    ((2.25, 1.55, EI), (3.6, 1.7, 1.8), 22),       # 7  in the doorway
    ((2.9, 1.75, EI), (4.4, 4.6, 1.4), 26),        # 8  inside: bed on the right, glass + pool ahead
    ((2.85, 2.45, EI), (0.9, 4.2, 1.3), 34),       # 9  turn left: the open kitchen
    ((2.95, 2.55, EI), (0.9, 4.5, 1.25), 30),      # 10 (hold) counter, sink, window
    ((3.7, 2.9, EI), (4.6, 6.5, 1.0), 30),         # 11 turn to the glass, walk to the bed
    ((4.3, 1.1, BED), (4.35, 6.8, FL + 0.1), 40),  # 12 lean back against the pillows, facing the pool
    ((4.32, 1.05, BED), (4.4, 6.8, FL + 0.05), 40),  # 13 (hold) "wake up to your own private pool"
    ((4.9, 2.9, EI), (5.2, 6.5, 1.3), 24, "left"),  # 14 get up (GET_UP), turn left across the room
    # ---- bathroom detour: along the bed to the dressing door, dressing, accessible toilet, and back ----
    ((5.5, 2.45, EI), (5.55, 0.3, 1.6), 22, "short"),  # 15 along the bed (0.4 m passage), facing the window
    ((5.47, 1.3, EI), (5.4, -1.2, 1.85), 14, "left"),   # 16 at the dressing door, still facing the window
    ((5.5, 1.05, EI), (7.6, 1.1, 1.75), 18, "short"),   # 17 turn left into the doorway D1
    ((6.2, 1.15, EI), (7.5, 1.45, 1.7), 18, "short"),   # 18 dressing: wardrobe on the right
    ((6.7, 1.25, EI), (6.75, 4.6, 1.2), 20, "short"),   # 19 turn left to the toilet door
    ((6.7, 2.05, EI), (6.6, 5.0, 1.05), 26, "short"),   # 20 through the door: basin + mirror, shower ahead
    ((6.55, 2.35, EI), (7.3, 4.4, 1.35), 30, "left"),   # 21 (hold) walk-in shower, WC
    ((6.7, 1.25, EI), (5.0, 1.05, 1.7), 22, "short"),   # 22 back out through the dressing
    ((5.45, 1.05, EI), (5.3, 5.5, 1.3), 24, "short"),   # 23 through D1, the glass ahead
    ((5.5, 2.45, EI), (5.2, 6.5, 1.25), 22, "short"),   # 24 along the bed
    ((4.9, 2.9, EI), (5.2, 6.5, 1.3), 30),         # 25 back where we got up (same as 14)
    # ---- end of the detour ----
    ((5.15, 3.9, EI), (5.2, 6.5, 1.3), 26),        # 26 at the glass: it slides open (GLASS)
    ((5.15, 4.4, EI), (5.3, 6.8, 1.3), 26),        # 27
    ((5.15, 5.3, EI), (6.5, 7.2, 1.15), 22),       # 28 through the opening
    ((6.5, 5.42, EI), (5.0, 7.4, 1.0), 24),        # 29 onto the pool deck (DECK)
    ((7.1, 6.1, EI), (3.5, 7.2, 1.0), 30),         # 30 pan across the pool
    ((7.2, 6.6, EI), (0.8, 6.8, 1.15), 30),        # 31 the pool-side sitting area
    ((7.2, 6.65, EI), (0.8, 6.8, 1.2), 0),         # 32
]

# named keys used by the door / glass / exposure animation
DOOR_HOLD, DOOR_IN, INSIDE = 5, 6, 8
GLASS, GLASS_OPEN, THROUGH, DECK = 26, 27, 28, 29
BATH_FIRST, BATH_LAST = 15, 25

# the walk before the bathroom detour existed (for reuse_frames.py)
KEYS_V1 = KEYS[:14] + [((4.9, 2.9, EI), (5.2, 6.5, 1.3), 30)] + KEYS[26:]


def key_frames(keys):
    """Frame number (1-based) at which each key is reached (same as tr/walk.py)."""
    out, f = [], 1
    for k in keys:
        out.append(f)
        f += k[2]
    return out
