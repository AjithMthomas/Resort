"""World lighting + render engine setup."""
import math

import bpy


def dusk_world(sun_elev_deg=4.0, sun_az_deg=250.0, sky_strength=0.35, sun_strength=1.8):
    """Golden-hour → dusk sky with a low warm sun."""
    sc = bpy.context.scene
    w = bpy.data.worlds.new("dusk")
    sc.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    chosen = None
    for t in ("MULTIPLE_SCATTERING", "SINGLE_SCATTERING", "NISHITA", "HOSEK_WILKIE"):
        try:
            sky.sky_type = t
            chosen = t
            break
        except TypeError:
            continue
    for attr, val in (("sun_elevation", math.radians(sun_elev_deg)),
                      ("sun_rotation", math.radians(sun_az_deg)),
                      ("altitude", 800.0), ("air_density", 1.2), ("aerosol_density", 2.5),
                      ("dust_density", 2.5), ("ozone_density", 1.0), ("sun_disc", False)):
        if hasattr(sky, attr):
            try:
                setattr(sky, attr, val)
            except Exception:
                pass
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = sky_strength
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    print("sky type:", chosen)

    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy = sun_strength
    ld.color = (1.0, 0.62, 0.36)
    ld.angle = math.radians(1.5)
    ob = bpy.data.objects.new("sun", ld)
    sc.collection.objects.link(ob)
    # to_sun = (sin a cos e, cos a cos e, sin e); the light shines along -to_sun
    from mathutils import Vector
    e, a = math.radians(sun_elev_deg), math.radians(sun_az_deg)
    to_sun = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
    ob.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()
    return ob


def _agx():
    view = bpy.context.scene.view_settings
    for vt in ("AgX", "Filmic"):
        try:
            view.view_transform = vt
            break
        except TypeError:
            continue
    try:
        view.look = "AgX - Medium High Contrast"
    except TypeError:
        pass


def eevee(res=(1280, 720), samples=48, pct=100):
    """EEVEE (Blender 5.x) with screen-space ray tracing — ~10-20x faster than Cycles for sequences."""
    sc = bpy.context.scene
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            sc.render.engine = eng
            break
        except TypeError:
            continue
    ee = sc.eevee
    for attr, val in (("taa_render_samples", samples), ("use_raytracing", True),
                      ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8),
                      ("use_fast_gi", True), ("fast_gi_method", "GLOBAL_ILLUMINATION"),
                      ("use_volumetric_shadows", True), ("volumetric_tile_size", "4"),
                      ("clamp_surface_indirect", 10.0)):
        if hasattr(ee, attr):
            try:
                setattr(ee, attr, val)
            except Exception as e:  # keep going on API differences
                print("eevee setting skipped:", attr, e)
    rto = getattr(ee, "ray_tracing_options", None)
    if rto is not None:
        for attr, val in (("resolution_scale", "1"), ("use_denoise", True), ("screen_trace_quality", 0.5)):
            if hasattr(rto, attr):
                try:
                    setattr(rto, attr, val)
                except Exception:
                    pass
    # glass + water need ray-traced refraction in EEVEE
    for m in bpy.data.materials:
        if m.name in ("glass", "pool_water"):
            for attr, val in (("use_raytrace_refraction", True), ("surface_render_method", "DITHERED"),
                              ("thickness_mode", "SLAB" if m.name == "glass" else "SPHERE")):
                if hasattr(m, attr):
                    try:
                        setattr(m, attr, val)
                    except Exception:
                        pass
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = pct
    sc.render.image_settings.file_format = "PNG"
    _agx()
    print("engine:", sc.render.engine)


def cycles(res=(1200, 800), samples=96, pct=100):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    dev = None
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == kind]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == kind
                dev = kind
                break
        except TypeError:
            continue
    sc.cycles.device = "GPU" if dev else "CPU"
    print("cycles device:", dev or "CPU")
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except TypeError:
        pass
    # final-quality helpers: adaptive sampling, many-light sampling, high-quality denoise
    for attr, val in (("use_adaptive_sampling", True), ("adaptive_threshold", 0.015),
                      ("adaptive_min_samples", 32), ("use_light_tree", True),
                      ("denoising_prefilter", "ACCURATE"), ("denoising_quality", "HIGH"),
                      ("denoising_use_gpu", True)):
        if hasattr(sc.cycles, attr):
            try:
                setattr(sc.cycles, attr, val)
            except Exception as e:
                print("cycles setting skipped:", attr, e)
    sc.render.use_persistent_data = True
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 8
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.sample_clamp_indirect = 8.0
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = pct
    sc.render.image_settings.file_format = "PNG"
    view = sc.view_settings
    for vt in ("AgX", "Filmic"):
        try:
            view.view_transform = vt
            break
        except TypeError:
            continue
    try:
        view.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    view.exposure = 0.0
