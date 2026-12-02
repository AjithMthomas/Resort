"""Cottage 01 first-person walk-through (prototype for the scroll experience).

Road -> steps -> sit-out -> main door opens -> room -> pantry -> bed + pool view
-> dressing + accessible toilet -> back -> glass door slides open -> pool deck -> pan across the pool to the sitting area.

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

POOL = arg("pool", "1") == "1"      # Tour A (pool: cottages 01, 03) / Tour B (garden: 02, 04, 05)
DEPTH = "--depth" in argv           # distance pass for the web mist / light-ray effects
NIGHT = "--night" in argv           # night walk: stars, moon, every light on

M, libs = env.cottage_test_scene()
cottage.build("C01", M, with_pool=POOL, libs=libs)

# camera keys (eye, look, frames to next key) live in tr/keys_c01.py, with the named keys used below
from tr.keys_c01 import KEYS, DOOR_HOLD, DOOR_IN, INSIDE, GLASS, GLASS_OPEN, DECK  # noqa: E402

if NIGHT:
    render.night_world()
else:
    render.dusk_world(sun_elev_deg=9.0, sun_az_deg=205.0, sky_strength=0.6, sun_strength=4.0)
if DEPTH:
    render.depth_pass(res=RES, pct=PCT)
elif ENGINE == "cycles":
    render.cycles(res=RES, samples=SAMPLES, pct=PCT)
else:
    render.eevee(res=RES, samples=SAMPLES, pct=PCT)

cam = walk.make_camera(lens=24.0)
n = walk.animate_camera(cam, KEYS)
kf = walk.key_frames(KEYS)

# main door: opens while the walker waits in front of it (keys 5 -> 6)
door = bpy.data.objects["C01.MD_pivot"]
walk.animate_value(door, "rotation_euler", 2, [(kf[DOOR_HOLD] + 2, 0.0), (kf[DOOR_IN] - 2, -1.6)])
# sliding glass: opens as the walker reaches it (keys 15 -> 16)
slide = bpy.data.objects["C01.SD1_slide"]
walk.animate_value(slide, "location", 0, [(kf[GLASS], 0.0), (kf[GLASS_OPEN], -1.15)])
# eye adaptation: brighter indoors, back down on the pool deck
if NIGHT and not DEPTH:   # night: open the eye outside, settle once inside under the lamps
    walk.animate_exposure([(kf[DOOR_IN], 1.5), (kf[INSIDE], 0.7), (kf[GLASS_OPEN], 0.7), (kf[DECK], 1.2)])
elif not DEPTH:
    walk.animate_exposure([(kf[DOOR_IN], 0.0), (kf[INSIDE], 0.1), (kf[GLASS_OPEN], 0.1), (kf[DECK], 0.0)])

start = int(arg("start", "1"))
end = int(arg("end", str(n)))
out = Path(arg("out", str(RENDERS / "walk01" / f"{RES[0]}x{RES[1]}"))).resolve()
out.mkdir(parents=True, exist_ok=True)
walk.export_camera_json(cam, out / "camera.json", n)
print("FRAMES", n, "KEYFRAMES", kf)

sc = bpy.context.scene
def cool_down(limit=74, resume=66):
    """Laptop care: between frames, pause while the GPU is hot (no work is thrown away)."""
    import subprocess
    import time

    def temp():
        try:
            return int(subprocess.run(["nvidia-smi", "--query-gpu=temperature.gpu", "--format=csv,noheader,nounits"],
                                      capture_output=True, text=True, timeout=10).stdout.strip())
        except Exception:
            return 0
    t = temp()
    if t > limit:
        print("cooling: GPU", t, "C", flush=True)
        while t > resume:
            time.sleep(5)
            t = temp()


if "--frames" in argv:  # spot-check specific frames: --frames 145,169,265
    for f in [int(v) for v in arg("frames", "").split(",")]:
        cool_down()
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
