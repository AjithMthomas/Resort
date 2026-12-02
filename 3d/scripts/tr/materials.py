"""PBR materials: Poly Haven texture sets (box-projected, world-scaled) + procedural ones."""
import bpy

from . import ASSETS

_cache = {}


def _setin(node, key, val):
    if key in node.inputs:
        node.inputs[key].default_value = val


def _new(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (250, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m, nt, bsdf, out


def pbr(name, color, rough=0.5, metal=0.0, transmission=0.0, ior=1.45, emission=None,
        estrength=0.0, coat=0.0, sheen=0.0, subsurface=0.0, spec=0.5):
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    _setin(b, "Base Color", (*color, 1.0))
    _setin(b, "Roughness", rough)
    _setin(b, "Metallic", metal)
    _setin(b, "Transmission Weight", transmission)
    _setin(b, "IOR", ior)
    _setin(b, "Coat Weight", coat)
    _setin(b, "Sheen Weight", sheen)
    _setin(b, "Subsurface Weight", subsurface)
    _setin(b, "Specular IOR Level", spec)
    if emission:
        _setin(b, "Emission Color", (*emission, 1.0))
        _setin(b, "Emission Strength", estrength)
    m.diffuse_color = (*color, 1.0)
    _cache[name] = m
    return m


def textured(name, asset, size=2.0, tint=None, rough=None, rough_scale=1.0, normal=1.0, blend=0.25):
    """Texture set from assets/polyhaven/textures/<asset>, box-projected in object space.

    size: real-world metres covered by one texture tile.
    """
    if name in _cache:
        return _cache[name]
    folder = ASSETS / "textures" / asset
    m, nt, b, _ = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-1100, 0)
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.location = (-900, 0)
    s = 1.0 / size
    mp.inputs["Scale"].default_value = (s, s, s)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    def img(fname, noncolor, y):
        p = folder / fname
        if not p.exists():
            return None
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = (-600, y)
        n.image = bpy.data.images.load(str(p), check_existing=True)
        if noncolor:
            n.image.colorspace_settings.name = "Non-Color"
        n.projection = "BOX"
        n.projection_blend = blend
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        return n

    d = img("diff.jpg", False, 300)
    if d:
        col = d.outputs["Color"]
        if tint:
            vm = nt.nodes.new("ShaderNodeVectorMath")
            vm.operation = "MULTIPLY"
            vm.location = (-250, 300)
            vm.inputs[1].default_value = tint
            nt.links.new(col, vm.inputs[0])
            col = vm.outputs["Vector"]
        nt.links.new(col, b.inputs["Base Color"])
    if rough is None:
        r = img("rough.jpg", True, 0)
        if r:
            if rough_scale != 1.0:
                mm = nt.nodes.new("ShaderNodeMath")
                mm.operation = "MULTIPLY"
                mm.inputs[1].default_value = rough_scale
                mm.location = (-250, 0)
                nt.links.new(r.outputs["Color"], mm.inputs[0])
                nt.links.new(mm.outputs[0], b.inputs["Roughness"])
            else:
                nt.links.new(r.outputs["Color"], b.inputs["Roughness"])
    else:
        _setin(b, "Roughness", rough)
    n = img("nor.jpg", True, -300)
    if n and normal > 0:
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.location = (-250, -300)
        nm.inputs["Strength"].default_value = normal
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (0.7, 0.7, 0.7, 1)
    _cache[name] = m
    return m


def glass(name="glass", tint=(0.95, 0.98, 1.0)):
    """Architectural glass that does not block light (shadow rays pass through)."""
    if name in _cache:
        return _cache[name]
    m, nt, b, out = _new(name)
    _setin(b, "Base Color", (*tint, 1))
    _setin(b, "Roughness", 0.0)
    _setin(b, "Transmission Weight", 1.0)
    _setin(b, "IOR", 1.45)
    lp = nt.nodes.new("ShaderNodeLightPath")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix.inputs[0])
    nt.links.new(b.outputs["BSDF"], mix.inputs[1])
    nt.links.new(tr.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    _cache[name] = m
    return m


def water(name="pool_water"):
    if name in _cache:
        return _cache[name]
    m, nt, b, out = _new(name)
    _setin(b, "Base Color", (0.45, 0.82, 0.86, 1))   # turquoise tint, not milky white
    _setin(b, "Roughness", 0.03)
    _setin(b, "Transmission Weight", 1.0)
    _setin(b, "IOR", 1.333)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.2
    _setin(noise, "Detail", 6.0)
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.02
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    _cache[name] = m
    return m


def leaf(name="palm_leaf", base=(0.10, 0.20, 0.05), tip=(0.20, 0.30, 0.08)):
    """Two-sided leaf with translucency and per-object colour variation."""
    if name in _cache:
        return _cache[name]
    m, nt, b, out = _new(name)
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*base, 1)
    ramp.color_ramp.elements[1].color = (*tip, 1)
    nt.links.new(oi.outputs["Random"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    _setin(b, "Roughness", 0.55)
    tl = nt.nodes.new("ShaderNodeBsdfTranslucent")
    nt.links.new(ramp.outputs["Color"], tl.inputs["Color"])
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.3
    nt.links.new(b.outputs["BSDF"], mix.inputs[1])
    nt.links.new(tl.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    m.diffuse_color = (*base, 1)
    _cache[name] = m
    return m


def bark(name="palm_bark"):
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 3.0
    _setin(wave, "Distortion", 2.0)
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.07, 0.06, 0.05, 1)
    ramp.color_ramp.elements[1].color = (0.22, 0.19, 0.16, 1)
    nt.links.new(wave.outputs["Color"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.4
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    _setin(b, "Roughness", 0.9)
    _cache[name] = m
    return m


def wood(name, dark, light, scale=6.0):
    """Matte oiled hardwood: stretched noise + wave grain along X, fine bump."""
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.6, 8.0, 8.0)   # long grain along X
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    _setin(nz, "Detail", 10.0)
    _setin(nz, "Distortion", 0.6)
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.inputs["Scale"].default_value = 3.0
    _setin(wv, "Distortion", 9.0)
    _setin(wv, "Detail", 4.0)
    nt.links.new(mp.outputs["Vector"], wv.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.55
    nt.links.new(wv.outputs["Fac"], mix.inputs[0])
    nt.links.new(nz.outputs["Fac"], mix.inputs[2])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].position = 0.95
    ramp.color_ramp.elements[1].color = (*light, 1)
    nt.links.new(mix.outputs[0], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.05
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    _setin(b, "Roughness", 0.5)
    _setin(b, "Coat Weight", 0.08)
    m.diffuse_color = (*dark, 1)
    _cache[name] = m
    return m


def wicker(name="wicker"):
    """Woven rattan: fine basket-weave brick pattern drives colour and bump."""
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Scale"].default_value = 60.0
    br.inputs["Color1"].default_value = (0.30, 0.17, 0.07, 1)
    br.inputs["Color2"].default_value = (0.40, 0.25, 0.11, 1)
    br.inputs["Mortar"].default_value = (0.08, 0.05, 0.02, 1)
    br.inputs["Mortar Size"].default_value = 0.08
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.6
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    _setin(b, "Roughness", 0.75)
    m.diffuse_color = (0.35, 0.2, 0.09, 1)
    _cache[name] = m
    return m


def plaster(name="plaster_white"):
    """Crisp off-white lime plaster: flat colour + fine noise bump (render shows clean white walls)."""
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    _setin(b, "Base Color", (0.72, 0.71, 0.68, 1))
    _setin(b, "Roughness", 0.85)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 60.0
    _setin(nz, "Detail", 8.0)
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.08
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (0.8, 0.79, 0.76, 1)
    _cache[name] = m
    return m


def pool_tile(name="pool_tile"):
    """Small aqua glass mosaic (5 cm) with light grout."""
    if name in _cache:
        return _cache[name]
    m, nt, b, _ = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0
    br.inputs["Scale"].default_value = 20.0
    br.inputs["Color1"].default_value = (0.08, 0.45, 0.58, 1)
    br.inputs["Color2"].default_value = (0.12, 0.52, 0.64, 1)
    br.inputs["Mortar"].default_value = (0.75, 0.85, 0.85, 1)
    br.inputs["Mortar Size"].default_value = 0.015
    br.inputs["Brick Width"].default_value = 1.0
    br.inputs["Row Height"].default_value = 1.0
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    # faint self-glow stands in for light bouncing around inside the basin (EEVEE has little GI there)
    nt.links.new(br.outputs["Color"], b.inputs["Emission Color"])
    _setin(b, "Emission Strength", 0.05)   # Cycles bounces light into the basin itself
    _setin(b, "Roughness", 0.12)
    m.diffuse_color = (0.12, 0.6, 0.75, 1)
    _cache[name] = m
    return m


def greener(m, hue=0.56, sat=1.5, val=0.75):
    """Insert a hue/saturation shift in front of Base Color (imported grass/foliage)."""
    if m is None or not m.use_nodes or m.get("greened"):
        return
    nt = m.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf or not bsdf.inputs["Base Color"].links:
        return
    link = bsdf.inputs["Base Color"].links[0]
    src = link.from_socket
    nt.links.remove(link)
    hs = nt.nodes.new("ShaderNodeHueSaturation")
    hs.inputs["Hue"].default_value = hue
    hs.inputs["Saturation"].default_value = sat
    hs.inputs["Value"].default_value = val
    nt.links.new(src, hs.inputs["Color"])
    nt.links.new(hs.outputs["Color"], bsdf.inputs["Base Color"])
    m["greened"] = True


def palette():
    """All named materials used by the resort, created once."""
    return {
        "plaster": plaster(),
        "fascia": pbr("fascia_charcoal", (0.06, 0.062, 0.068), rough=0.92, spec=0.15),
        "plinth": pbr("plinth_grey", (0.18, 0.18, 0.19), rough=0.8),
        "stone": textured("stone_stacked", "stacked_stone_wall", size=1.6, tint=(0.48, 0.52, 0.60), normal=1.2),
        "floor": textured("floor_tile_beige", "large_floor_tiles_02", size=2.4,
                          tint=(1.05, 0.95, 0.80), rough_scale=0.35),
        "coping": textured("coping_stone", "large_floor_tiles_02", size=2.4, tint=(1.0, 0.94, 0.84), rough_scale=0.6),
        "steps": pbr("step_granite", (0.30, 0.30, 0.30), rough=0.6),
        "gravel": textured("gravel", "gravel_floor_02", size=2.0, tint=(0.8, 0.8, 0.8), normal=1.5),
        "grass": textured("grass", "leafy_grass", size=3.0, tint=(0.75, 1.2, 0.55), normal=1.0),
        "pool_tile": pool_tile(),
        "slate": textured("bath_slate", "slate_floor", size=1.5, tint=(0.8, 0.8, 0.8)),
        "soil": textured("soil", "red_laterite_soil_stones", size=2.0, tint=(0.55, 0.45, 0.40)),
        "glass": glass(),
        "water": water(),
        "frame": pbr("alu_black", (0.03, 0.03, 0.03), rough=0.35, metal=0.6),
        "walnut": wood("walnut", (0.055, 0.03, 0.016), (0.13, 0.075, 0.04)),
        "wood_light": wood("teak", (0.16, 0.085, 0.035), (0.32, 0.18, 0.08)),
        "linen": pbr("linen_white", (0.86, 0.85, 0.82), rough=0.9, sheen=0.4),
        "fabric_grey": pbr("fabric_grey", (0.22, 0.22, 0.22), rough=0.95, sheen=0.4),
        "jute": pbr("jute", (0.42, 0.32, 0.20), rough=1.0),
        "wicker": wicker(),
        "cushion": pbr("cushion_charcoal", (0.10, 0.10, 0.11), rough=0.9, sheen=0.3),
        "counter_black": pbr("counter_black", (0.02, 0.02, 0.02), rough=0.15),
        "cabinet_white": pbr("cabinet_white", (0.85, 0.85, 0.83), rough=0.35),
        "ceramic": pbr("ceramic", (0.92, 0.92, 0.90), rough=0.08),
        "chrome": pbr("chrome", (0.9, 0.9, 0.9), rough=0.08, metal=1.0),
        "lamp_shade": pbr("lamp_shade", (0.95, 0.88, 0.75), rough=0.8,
                          emission=(1.0, 0.72, 0.42), estrength=6.0),
        "sconce": pbr("sconce_glow", (1.0, 0.9, 0.7), rough=0.5,
                      emission=(1.0, 0.75, 0.45), estrength=25.0),
        "pool_light": pbr("pool_light_glow", (1, 1, 1), rough=0.3,
                          emission=(0.85, 0.97, 1.0), estrength=40.0),
        "leaf": leaf(),
        "leaf_dark": leaf("leaf_dark", (0.05, 0.12, 0.03), (0.10, 0.18, 0.05)),
        "bark": bark(),
        "coconut": pbr("coconut", (0.22, 0.24, 0.07), rough=0.5),
        "pot": pbr("planter_pot", (0.25, 0.24, 0.23), rough=0.7),
    }
