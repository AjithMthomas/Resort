"""Shared test environment around a single cottage (lawn, forecourt, planting, palms, forest)."""
import math
import random

from . import ASSETS, geo, materials, palm


def cottage_test_scene():
    """Reset Blender and build materials, asset libraries and the surroundings of a cottage at the origin.

    Returns (M, libs).
    """
    geo.reset_scene()
    M = materials.palette()

    # glTF libraries (furniture + plants)
    libs = {}
    for name in ("modern_arm_chair_01", "side_table_01", "outdoor_table_chair_set_01",
                 "potted_plant_01", "potted_plant_02", "calathea_orbifolia_01",
                 "anthurium_botany_01", "fern_02", "pachira_aquatica_01",
                 "shrub_01", "shrub_02", "shrub_03", "shrub_04", "grass_medium_02"):
        p = ASSETS / "models" / name / f"{name}.gltf"
        if p.exists():
            libs[name] = geo.import_gltf_to_library(p, f"LIB_{name}")




    env = geo.collection("ENV")
    # ground: lawn + gravel forecourt + stepping stones
    # lawn with a hole for the cottage + raised rear yard (pool basin goes below ground)
    for i, (a, b_, c, d) in enumerate(((-25, -12, 2.0, 40), (6.2, -12, 35, 40), (2.0, -12, 6.2, 5.6), (2.0, 8.0, 6.2, 40))):
        geo.box(f"lawn{i}", a, b_, -0.05, c, d, 0.0, M["grass"], coll=env)
    geo.box("gravel", -4, -9, 0.0, 12, -1.6, 0.02, M["gravel"], coll=env)
    for i in range(3):
        y = -0.75 - 0.5 * (i + 1) * 0.9 - 0.2
        geo.box(f"stone{i}", 0.25, y - 0.35, 0.0, 0.95, y, 0.03, M["steps"], coll=env, bevel=0.01)
        geo.box(f"stoneb{i}", 1.05, y - 0.35, 0.0, 1.75, y, 0.03, M["steps"], coll=env, bevel=0.01)
    # front planter bed under W4 with shrubs + bollards
    geo.box("bed_front", 2.0, -0.85, 0.0, 7.7, -0.05, 0.08, M["soil"], coll=env)
    geo.box("bed_edge", 2.0, -0.9, 0.0, 7.7, -0.85, 0.12, M["steps"], coll=env)
    rng = random.Random(4)
    shr = [k for k in ("shrub_01", "shrub_03", "anthurium_botany_01", "calathea_orbifolia_01") if k in libs]
    for i in range(8):
        if shr:
            geo.instance(libs[shr[i % len(shr)]], f"fshrub{i}", (2.3 + i * 0.72, -0.45, 0.06),
                         rng.uniform(0, 6.28), rng.uniform(0.7, 1.0), coll=env)
    for i, x in enumerate((2.2, 4.6, 7.0)):
        geo.cylinder(f"bollard{i}", x, -0.95, 0.0, 0.35, 0.05, M["fascia"], coll=env)
        geo.box(f"bollard_glow{i}", x - 0.04, -1.0, 0.27, x + 0.04, -0.995, 0.32, M["sconce"], coll=env)
        geo.point_light(f"bollard_l{i}", (x, -1.08, 0.3), 4, coll=env)
    # planting along the left of the sit-out
    for i in range(4):
        if shr:
            geo.instance(libs[shr[(i + 1) % len(shr)]], f"lshrub{i}", (-0.7, 0.2 + i * 1.3, 0),
                         rng.uniform(0, 6.28), rng.uniform(0.8, 1.2), coll=env)

    # palms around (left/right/back), like the reference
    variants = palm.palm_variants(M, count=4)
    palm_spots = [(-3.5, 7.5), (11.2, 6.0), (-4.5, -2.5), (12.0, -3.0), (2.0, 13.5), (8.5, 14.0),
                  (-6.0, 13.0), (14.5, 12.0), (5.0, 18.0), (-2.0, 19.0), (12.0, 19.5)]
    for i, (x, y) in enumerate(palm_spots):
        palm.place_palm(variants[i % 4], f"palm{i}", (x, y, 0), rng.uniform(0, 6.28), rng.uniform(0.9, 1.1), coll=env)
    # dense background shrubs beyond the compound wall
    for name in ("island_tree_01", "island_tree_02", "tree_small_02"):
        p = ASSETS / "models" / name / f"{name}.gltf"
        if p.exists():
            libs[name] = geo.import_gltf_to_library(p, f"LIB_{name}")
    trees = [k for k in ("island_tree_01", "island_tree_02", "tree_small_02") if k in libs]
    for i in range(70):
        a = rng.uniform(0, 6.28); r = rng.uniform(16, 45)
        x, y = 4 + r * math.cos(a), 4 + r * math.sin(a)
        if y < -10 and abs(x - 4) < 14:
            continue  # keep the road-side view open
        if rng.random() < 0.55:
            palm.place_palm(variants[i % 4], f"fpalm{i}", (x, y, 0), rng.uniform(0, 6.28), rng.uniform(0.9, 1.35), coll=env)
        elif trees:
            geo.instance(libs[trees[i % len(trees)]], f"ftree{i}", (x, y, 0), rng.uniform(0, 6.28), rng.uniform(1.0, 1.8), coll=env)
    bg = [k for k in ("shrub_02", "shrub_04", "pachira_aquatica_01", "fern_02") if k in libs]
    for i in range(60):
        x = rng.uniform(-10, 18)
        y = rng.uniform(9.8, 22)
        if bg and not (-1.0 < x < 8.6 and y < 9.6):
            geo.instance(libs[bg[i % len(bg)]], f"bgshrub{i}", (x, y, 0), rng.uniform(0, 6.28), rng.uniform(1.2, 2.2), coll=env)

    geo.exclude_library()
    # real grass: clumps scattered over the visible lawns (not under paving / the cottage / the yard)
    if "grass_medium_02" in libs:
        for i, r in enumerate(((-14, -12, -4, 14), (-4, -1.55, -0.8, 14), (8.5, -12, 16, 14),
                               (-4, -12, 12, -9.05), (-0.8, 9.4, 8.5, 16))):
            geo.scatter(f"grass{i}", r, libs["grass_medium_02"], density=45, base_mat=M["grass"], coll=env,
                        seed=i, z=0.002, scale=(0.28, 0.45))
        # monsoon-green lawn: shift the straw-coloured clumps to a lush green
        for o in libs["grass_medium_02"].all_objects:
            for slot in getattr(o, "material_slots", []):
                materials.greener(slot.material)
    geo.exclude_library()
    return M, libs
