"""First-person walk-through camera: Catmull-Rom path of eye positions + look targets.

A shot list is a sequence of keys: (eye_xyz, look_xyz, frames_to_next). Repeating the same eye
position makes the walker stop (e.g. while a door opens). Frames are 1-based.
"""
import json
import math

import bpy
from mathutils import Vector

EYE = 1.60  # metres above the floor the walker stands on


def _cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)


def sample(keys):
    """Return per-frame (eye, look) lists by Catmull-Rom interpolation of the key list."""
    P = [Vector(k[0]) for k in keys]
    L = [Vector(k[1]) for k in keys]
    eyes, looks = [], []
    n = len(keys)
    for i in range(n - 1):
        frames = keys[i][2]
        a, b = max(i - 1, 0), min(i + 2, n - 1)
        for f in range(frames):
            t = f / frames
            eyes.append(_cr(P[a], P[i], P[i + 1], P[b], t))
            looks.append(_cr(L[a], L[i], L[i + 1], L[b], t))
    eyes.append(P[-1])
    looks.append(L[-1])
    return eyes, looks


def key_frames(keys):
    """Frame number (1-based) at which each key is reached."""
    out, f = [], 1
    for k in keys:
        out.append(f)
        f += k[2]
    return out


def make_camera(name="CAM_walk", lens=24.0):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.clip_start = 0.05
    cd.clip_end = 3000
    cam = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


def animate_camera(cam, keys):
    eyes, looks = sample(keys)
    sc = bpy.context.scene
    for f, (e, l) in enumerate(zip(eyes, looks), start=1):
        cam.location = e
        cam.rotation_euler = (l - e).to_track_quat("-Z", "Y").to_euler()
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
    _linear(cam)
    sc.frame_start, sc.frame_end = 1, len(eyes)
    return len(eyes)


def _linear(ob):
    ad = ob.animation_data
    if not ad or not ad.action:
        return
    try:
        curves = ad.action.fcurves
    except AttributeError:  # layered actions (Blender 4.4+/5.x)
        curves = [fc for layer in ad.action.layers for strip in layer.strips
                  for bag in strip.channelbags for fc in bag.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def animate_value(ob, path, index, points):
    """points: [(frame, value), ...] eased between keys (Bezier auto-clamped)."""
    for f, v in points:
        prop = getattr(ob, path)
        prop[index] = v
        ob.keyframe_insert(path, index=index, frame=f)


def animate_exposure(points):
    vs = bpy.context.scene.view_settings
    for f, v in points:
        vs.exposure = v
        vs.keyframe_insert("exposure", frame=f)


def export_camera_json(cam, path, frames):
    """Per-frame camera world matrix + vertical FOV, for hotspot projection on the website."""
    sc = bpy.context.scene
    data = {"fps": sc.render.fps, "frames": []}
    for f in range(1, frames + 1):
        sc.frame_set(f)
        m = cam.matrix_world
        data["frames"].append({
            "f": f,
            "pos": [round(v, 4) for v in m.translation],
            "quat": [round(v, 5) for v in m.to_quaternion()],
        })
    cd = cam.data
    aspect = sc.render.resolution_x / sc.render.resolution_y
    hfov = 2 * math.atan(cd.sensor_width / (2 * cd.lens))
    data["vfov_deg"] = round(math.degrees(2 * math.atan(math.tan(hfov / 2) / aspect)), 3)
    with open(path, "w") as fh:
        json.dump(data, fh)
