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


def night_world(moon_dir=(0.887, 0.358, 0.292), moon_strength=0.35, star_density=380.0):
    """Clear Wayanad night: deep blue sky with real stars (camera rays only, so they never add noise
    to the lighting), a visible moon in the direction of `moon_dir`, and cool moonlight from it."""
    from mathutils import Vector

    sc = bpy.context.scene
    w = bpy.data.worlds.new("night")
    sc.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    out = N("ShaderNodeOutputWorld")
    coord = N("ShaderNodeTexCoord")
    sep = N("ShaderNodeSeparateXYZ")
    L(coord.outputs["Generated"], sep.inputs[0])

    # sky: near-black zenith, a faint blue glow at the horizon
    grad = N("ShaderNodeMapRange")
    L(sep.outputs["Z"], grad.inputs["Value"])
    grad.inputs["From Min"].default_value, grad.inputs["From Max"].default_value = 0.0, 0.6
    sky_mix = N("ShaderNodeMix")
    sky_mix.data_type = "RGBA"
    L(grad.outputs["Result"], sky_mix.inputs["Factor"])
    sky_mix.inputs["A"].default_value = (0.018, 0.028, 0.06, 1)   # horizon
    sky_mix.inputs["B"].default_value = (0.002, 0.004, 0.012, 1)  # zenith

    # stars: tiny Voronoi cells on the view direction, each with its own brightness, above the horizon only
    vor = N("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = star_density
    L(coord.outputs["Generated"], vor.inputs["Vector"])
    pt = N("ShaderNodeMapRange")
    L(vor.outputs["Distance"], pt.inputs["Value"])
    pt.inputs["From Min"].default_value, pt.inputs["From Max"].default_value = 0.0, 0.05
    pt.inputs["To Min"].default_value, pt.inputs["To Max"].default_value = 1.0, 0.0
    sel = N("ShaderNodeMath"); sel.operation = "GREATER_THAN"
    L(vor.outputs["Color"], sel.inputs[0]); sel.inputs[1].default_value = 0.72   # keep ~28 % of cells
    up = N("ShaderNodeMath"); up.operation = "GREATER_THAN"
    L(sep.outputs["Z"], up.inputs[0]); up.inputs[1].default_value = 0.04
    m1 = N("ShaderNodeMath"); m1.operation = "MULTIPLY"; L(pt.outputs["Result"], m1.inputs[0]); L(sel.outputs[0], m1.inputs[1])
    m2 = N("ShaderNodeMath"); m2.operation = "MULTIPLY"; L(m1.outputs[0], m2.inputs[0]); L(up.outputs[0], m2.inputs[1])
    bright = N("ShaderNodeMath"); bright.operation = "MULTIPLY"; L(m2.outputs[0], bright.inputs[0]); bright.inputs[1].default_value = 6.0
    add = N("ShaderNodeMath"); add.operation = "ADD"
    stars_rgb = N("ShaderNodeMix"); stars_rgb.data_type = "RGBA"; stars_rgb.blend_type = "ADD"
    L(sky_mix.outputs["Result"], stars_rgb.inputs["A"])
    comb = N("ShaderNodeCombineColor")
    for k in ("Red", "Green", "Blue"):
        L(bright.outputs[0], comb.inputs[k])
    L(comb.outputs[0], stars_rgb.inputs["B"])
    stars_rgb.inputs["Factor"].default_value = 1.0
    del add

    seen = N("ShaderNodeBackground"); L(stars_rgb.outputs["Result"], seen.inputs["Color"]); seen.inputs["Strength"].default_value = 1.0
    lit = N("ShaderNodeBackground"); lit.inputs["Color"].default_value = (0.03, 0.045, 0.08, 1); lit.inputs["Strength"].default_value = 0.35
    lp = N("ShaderNodeLightPath")
    mix = N("ShaderNodeMixShader")
    L(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    L(lit.outputs[0], mix.inputs[1]); L(seen.outputs[0], mix.inputs[2])
    L(mix.outputs[0], out.inputs["Surface"])

    # the moon: an emissive disc far away (a little larger than life, so it reads on a phone)
    d = Vector(moon_dir).normalized()
    centre = Vector((4.0, 4.0, 0.0)) + d * 180.0
    bpy.ops.mesh.primitive_uv_sphere_add(radius=2.6, location=centre, segments=48, ring_count=24)
    moon = bpy.context.active_object
    moon.name = "moon"
    mm = bpy.data.materials.new("moon")
    mm.use_nodes = True
    mt = mm.node_tree; mt.nodes.clear()
    mo = mt.nodes.new("ShaderNodeOutputMaterial")
    em = mt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.92, 0.94, 1.0, 1); em.inputs["Strength"].default_value = 6.0
    nz = mt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0
    ramp = mt.nodes.new("ShaderNodeMapRange")
    mt.links.new(nz.outputs["Fac"], ramp.inputs["Value"]); ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = 4.5, 7.0
    mt.links.new(ramp.outputs["Result"], em.inputs["Strength"])   # faint maria
    mt.links.new(em.outputs[0], mo.inputs["Surface"])
    moon.data.materials.append(mm)
    moon.visible_shadow = False
    try:
        moon.visible_diffuse = moon.visible_glossy = False   # the moonlight comes from the lamp below
    except Exception:
        pass

    ld = bpy.data.lights.new("moonlight", "SUN")
    ld.energy = moon_strength
    ld.color = (0.62, 0.74, 1.0)
    ld.angle = math.radians(0.6)
    ob = bpy.data.objects.new("moonlight", ld)
    sc.collection.objects.link(ob)
    ob.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()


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


DEPTH_FAR = 80.0  # metres; web decodes  d = DEPTH_FAR * R^2  (sky = 1)


def _depth_value_nodes(nt, world=False):
    """R = sqrt(camera distance / DEPTH_FAR), G = 1 when the ray passed through glass. Returns a colour socket."""
    lp = nt.nodes.new("ShaderNodeLightPath")
    gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.5
    nt.links.new(lp.outputs["Transparent Depth"], gt.inputs[0])
    cc = nt.nodes.new("ShaderNodeCombineColor")
    if world:
        cc.inputs[0].default_value = 1.0
    else:
        cam = nt.nodes.new("ShaderNodeCameraData")
        div = nt.nodes.new("ShaderNodeMath"); div.operation = "DIVIDE"; div.inputs[1].default_value = DEPTH_FAR
        sq = nt.nodes.new("ShaderNodeMath"); sq.operation = "SQRT"
        mn = nt.nodes.new("ShaderNodeMath"); mn.operation = "MINIMUM"; mn.inputs[1].default_value = 1.0
        nt.links.new(cam.outputs["View Distance"], div.inputs[0])
        nt.links.new(div.outputs[0], sq.inputs[0])
        nt.links.new(sq.outputs[0], mn.inputs[0])
        nt.links.new(mn.outputs[0], cc.inputs[0])
    nt.links.new(gt.outputs[0], cc.inputs[1])
    cc.inputs[2].default_value = 0.0
    return cc.outputs[0]


def depth_pass(res=(960, 540), pct=100):
    """Fast distance + through-glass image for the web mist / rain shader (a few seconds per frame).

    Every material's output is rewired to an emission of (R = sqrt(dist/DEPTH_FAR), G = seen through
    glass, 0); glass becomes fully transparent so the scene behind it gets its true distance; alpha
    cut-outs are kept. Raw view transform, so PNG values are exactly those numbers.
    """
    cycles(res=res, samples=4, pct=pct)
    sc = bpy.context.scene
    sc.cycles.use_denoising = False
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.max_bounces = 0
    sc.cycles.transparent_max_bounces = 16
    sc.render.film_transparent = False
    sc.render.image_settings.color_mode = "RGB"
    view = sc.view_settings
    names = [i.identifier for i in view.bl_rna.properties["view_transform"].enum_items]
    view.view_transform = "Raw" if "Raw" in names else "Standard"
    try:
        view.look = "None"
    except TypeError:
        pass
    view.exposure = 0.0
    view.gamma = 1.0

    for m in bpy.data.materials:
        if not m.use_nodes or not m.node_tree:
            continue
        nt = m.node_tree
        out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)             or next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if out is None:
            continue
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        trans = bsdf.inputs["Transmission Weight"].default_value if bsdf and "Transmission Weight" in bsdf.inputs else 0
        for l in list(out.inputs["Surface"].links):
            nt.links.remove(l)
        if "Volume" in out.inputs:
            for l in list(out.inputs["Volume"].links):
                nt.links.remove(l)
        if trans > 0.5 and "water" not in m.name.lower():      # window / door glass
            tr = nt.nodes.new("ShaderNodeBsdfTransparent")
            nt.links.new(tr.outputs[0], out.inputs["Surface"])
            continue
        em = nt.nodes.new("ShaderNodeEmission")
        nt.links.new(_depth_value_nodes(nt), em.inputs["Color"])
        alpha = bsdf.inputs["Alpha"].links[0].from_socket if bsdf and bsdf.inputs["Alpha"].links else None
        if alpha is not None:                                  # keep leaf / grass cut-outs
            mix = nt.nodes.new("ShaderNodeMixShader")
            tr = nt.nodes.new("ShaderNodeBsdfTransparent")
            nt.links.new(alpha, mix.inputs[0])
            nt.links.new(tr.outputs[0], mix.inputs[1])
            nt.links.new(em.outputs[0], mix.inputs[2])
            nt.links.new(mix.outputs[0], out.inputs["Surface"])
        else:
            nt.links.new(em.outputs[0], out.inputs["Surface"])

    w = bpy.data.worlds.new("depth_world")
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    w.node_tree.links.new(_depth_value_nodes(w.node_tree, world=True), bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0
    sc.world = w
    for ob in sc.objects:
        if ob.type == "LIGHT":
            ob.hide_render = True
    print("depth pass: far", DEPTH_FAR)
