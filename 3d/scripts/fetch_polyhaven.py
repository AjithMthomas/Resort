"""Download CC0 assets from Poly Haven (textures as JPG maps, models as glTF).

Usage:  python -I fetch_polyhaven.py <dest_dir>
Only image and glTF/bin files are saved, so nothing downloaded is executable.
"""
import json
import os
import sys
import urllib.request

UA = {"User-Agent": "resort-viz-asset-fetch/1.0"}
API = "https://api.polyhaven.com/files/"

TEXTURES = {
    # id: resolution
    "white_plaster_rough_01": "2k",
    "stacked_stone_wall": "2k",
    "large_floor_tiles_02": "2k",
    "gravel_floor_02": "2k",
    "leafy_grass": "2k",
    "blue_floor_tiles_01": "1k",
    "slate_floor": "1k",
    "patio_tiles": "2k",
    "rock_wall_08": "2k",
    "interlocking_concrete_pavers": "2k",
    "clean_asphalt": "2k",
    "wood_floor_deck": "2k",
    "rubber_tiles": "1k",
    "quatrefoil_jacquard_fabric": "1k",
    "red_laterite_soil_stones": "2k",
}
MAPS = {"Diffuse": "diff", "nor_gl": "nor", "Rough": "rough", "Displacement": "disp", "AO": "ao"}

MODELS = [
    "potted_plant_01", "potted_plant_02", "anthurium_botany_01", "calathea_orbifolia_01",
    "fern_02", "pachira_aquatica_01", "shrub_01", "shrub_02", "shrub_03", "shrub_04",
    "island_tree_01", "island_tree_02", "tree_small_02", "grass_medium_02",
    "modern_arm_chair_01", "round_wooden_table_01", "outdoor_table_chair_set_01",
    "side_table_01", "throw_pillows_01", "wicker_basket_01", "ceramic_vase_01",
]


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def save(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url)
    with open(path, "wb") as f:
        f.write(data)


def fetch_texture(dest, asset, res):
    files = json.loads(get(API + asset))
    for key, short in MAPS.items():
        entry = files.get(key, {}).get(res, {}).get("jpg")
        if entry:
            save(entry["url"], os.path.join(dest, "textures", asset, f"{short}.jpg"))


def fetch_model(dest, asset, res="1k"):
    files = json.loads(get(API + asset))
    gltf = files.get("gltf", {}).get(res, {}).get("gltf")
    if not gltf:
        print("  no gltf for", asset)
        return
    base = os.path.join(dest, "models", asset)
    save(gltf["url"], os.path.join(base, f"{asset}.gltf"))
    for rel, inc in gltf.get("include", {}).items():
        if not rel.lower().endswith((".bin", ".jpg", ".jpeg", ".png")):
            continue
        rel = os.path.normpath(rel)
        if rel.startswith(".."):
            continue
        save(inc["url"], os.path.join(base, rel))


def main():
    dest = sys.argv[1]
    for a, r in TEXTURES.items():
        print("texture", a)
        try:
            fetch_texture(dest, a, r)
        except Exception as e:  # keep going on individual failures
            print("  FAILED", e)
    for m in MODELS:
        print("model", m)
        try:
            fetch_model(dest, m)
        except Exception as e:
            print("  FAILED", e)


if __name__ == "__main__":
    main()
