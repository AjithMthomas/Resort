"""Cottage 01 first-person walk-through (prototype for the scroll experience).

Road -> steps -> sit-out -> main door opens -> room -> pantry -> bed + pool view
-> glass door slides open -> pool deck -> pan across the pool to the sitting area.

Run:
  blender -b --factory-startup -P 3d/scripts/walk_cottage01.py -- [--engine eevee|cycles]
          [--samples N] [--pct P] [--step K] [--start F] [--end F] [--out DIR] [--res 1280x720]
Writes frames to 3d/renders/walk01/<res>/####.png and camera.json beside them.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import bpy  # noqa: E402

from tr import RENDERS, cottage, env, render, walk  # noqa: E402
from tr.cottage import FL  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default):
    return argv[argv.index(f"--{name}") + 1] if f"--{name}" in argv else default


ENGINE = arg("engine", "eevee")
SAMPLES = int(arg("samples", "48"))
PCT = int(arg("pct", "100"))
STEP = int(arg("step", "1"))
RES = tuple(int(v) for v in arg("res", "1280x720").split("x"))

M, libs = env.cottage_test_scene()
cottage.build("C01", M, with_pool=True, libs=libs)

E = walk.EYE            # eye height on the ground / road
EI = FL + walk.EYE      # eye height on the cottage floor / pool deck

# (eye position, look target, frames to the next key)
KEYS = [
    ((-7.0, -6.6, E), (1.5, -1.0, 1.7), 40),       # walking along the road
    ((-2.6, -4.7, E), (1.6, 0.0, 1.8), 36),        # turning towards Cottage 01
    ((1.55, -2.7, E), (1.6, 1.0, 1.9), 30),        # in front of the steps
    ((1.55, -1.25, E + 0.02), (1.7, 1.2, 2.0), 22),  # first step
    ((1.5, 0.15, EI), (2.05, 1.5, 1.75), 26),      # top of the steps, turning to the door
    ((1.45, 0.25, EI), (2.05, 1.55, 1.7), 34),     # (hold, ~1.5 m away) the door swings open
    ((1.7, 1.2, EI), (2.6, 1.6, 1.8), 22),         # walk to the door
    ((2.25, 1.55, EI), (3.6, 1.7, 1.8), 22),       # in the doorway
    ((2.9, 1.65, EI), (4.6, 2.2, 1.75), 24),       # inside: the room opens up
    ((2.9, 2.05, EI), (1.0, 4.0, 1.35), 34),       # look left: the open kitchen
    ((3.05, 2.3, EI), (0.9, 4.4, 1.25), 30),       # framed view: counter, sink, window
    ((3.25, 1.45, EI), (4.6, 5.8, 1.05), 34),       # turn: bed + pool through the glass
    ((3.3, 1.5, EI), (4.7, 5.8, 1.1), 30),        # (hold) "wake up to your own pool"
    ((5.15, 2.3, EI), (5.3, 5.5, 1.7), 30),        # walk round the bed
    ((5.3, 3.6, EI), (5.3, 6.0, 1.7), 26),         # at the glass: it slides open
    ((5.3, 4.2, EI), (5.4, 6.5, 1.5), 26),
    ((5.3, 5.3, EI), (6.5, 7.2, 1.15), 22),         # through the opening
    ((6.5, 5.42, EI), (5.0, 7.4, 1.0), 24),        # onto the pool deck
    ((7.1, 6.1, EI), (3.5, 7.2, 1.0), 30),         # pan across the pool
    ((7.2, 6.6, EI), (0.8, 6.8, 1.15), 30),        # the pool-side sitting area
    ((7.2, 6.65, EI), (0.8, 6.8, 1.2), 0),
]

render.dusk_world(sun_elev_deg=9.0, sun_az_deg=205.0, sky_strength=0.6, sun_strength=4.0)
if ENGINE == "cycles":
    render.cycles(res=RES, samples=SAMPLES, pct=PCT)
else:
    render.eevee(res=RES, samples=SAMPLES, pct=PCT)

cam = walk.make_camera(lens=24.0)
n = walk.animate_camera(cam, KEYS)
kf = walk.key_frames(KEYS)

# main door: opens while the walker waits in front of it (keys 5 -> 6)
door = bpy.data.objects["C01.MD_pivot"]
walk.animate_value(door, "rotation_euler", 2, [(kf[5] + 2, 0.0), (kf[6] - 2, -1.6)])
# sliding glass: opens as the walker approaches it (keys 14 -> 15)
slide = bpy.data.objects["C01.SD1_slide"]
walk.animate_value(slide, "location", 0, [(kf[14], 0.0), (kf[15], -1.15)])
# eye adaptation: brighter indoors, back down on the pool deck
walk.animate_exposure([(kf[6], 0.0), (kf[8], 0.1), (kf[15], 0.1), (kf[17], 0.0)])

start = int(arg("start", "1"))
end = int(arg("end", str(n)))
out = Path(arg("out", str(RENDERS / "walk01" / f"{RES[0]}x{RES[1]}"))).resolve()
out.mkdir(parents=True, exist_ok=True)
walk.export_camera_json(cam, out / "camera.json", n)
print("FRAMES", n, "KEYFRAMES", kf)

sc = bpy.context.scene
if "--frames" in argv:  # spot-check specific frames: --frames 145,169,265
    for f in [int(v) for v in arg("frames", "").split(",")]:
        sc.frame_set(f)
        sc.render.filepath = str(out / f"{f:04d}.png")
        bpy.ops.render.render(write_still=True)
    sys.exit(0)
sc.render.use_persistent_data = True
sc.frame_start, sc.frame_end, sc.frame_step = start, end, STEP
sc.render.filepath = str(out) + "/"
sc.render.use_file_extension = True
bpy.ops.render.render(animation=True)
print("DONE", start, end, STEP)
