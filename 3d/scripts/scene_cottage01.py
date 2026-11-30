"""Cottage 01 look-development scene.

Run:  blender -b --factory-startup -P 3d/scripts/scene_cottage01.py -- [--views ref,front] [--samples N] [--pct P]
Renders to 3d/renders/cottage01_<view>.png and saves 3d/blend/cottage01.blend
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import bpy  # noqa: E402

from tr import BLEND, RENDERS, env, geo, render  # noqa: E402
from tr import cottage  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default):
    if f"--{name}" in argv:
        return argv[argv.index(f"--{name}") + 1]
    return default


VIEWS = arg("views", "ref,front").split(",")
SAMPLES = int(arg("samples", "96"))
PCT = int(arg("pct", "100"))

M, libs = env.cottage_test_scene()


def build(cutaway):
    coll = geo.collection("COTTAGE01_CUT" if cutaway else "COTTAGE01")
    cottage.build("C01" + ("_cut" if cutaway else ""), M, with_pool=True, cutaway=cutaway, libs=libs, coll=coll)
    return coll

render.dusk_world(sun_elev_deg=9.0, sun_az_deg=205.0, sky_strength=0.6, sun_strength=4.0)
render.cycles(res=(1200, 800), samples=SAMPLES, pct=PCT)

cams = {
    # mimics the client cut-away reference: high, front, slightly left
    "ref": dict(loc=(2.4, -6.4, 13.8), target=(3.9, 4.9, 0.3), lens=30, cut=True),
    "pool": dict(loc=(4.3, 2.2, 7.5), target=(4.3, 7.0, 0.0), lens=24, cut=True),
    # eye level from the gravel forecourt
    "front": dict(loc=(-3.2, -8.0, 1.65), target=(3.6, 2.4, 2.1), lens=26, cut=False),
}

RENDERS.mkdir(parents=True, exist_ok=True)
BLEND.mkdir(parents=True, exist_ok=True)
built = {}
for v in VIEWS:
    c = cams[v]
    for key in list(built):
        built[key].hide_render = key != c["cut"]
    if c["cut"] not in built:
        built[c["cut"]] = build(c["cut"])
        for key in built:
            built[key].hide_render = key != c["cut"]
    cam = geo.camera(f"CAM_{v}", c["loc"], c["target"], c["lens"])
    bpy.context.scene.camera = cam
    out = RENDERS / f"cottage01_{v}.png"
    bpy.context.scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    print("WROTE", out)

bpy.ops.wm.save_as_mainfile(filepath=str(BLEND / "cottage01.blend"))
