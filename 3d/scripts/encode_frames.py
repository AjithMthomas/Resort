"""Encode rendered PNG frames to WebP for the web scroll player.

Usage: python -I encode_frames.py <png_dir> <out_dir> [--quality 80] [--width 1280]
Writes <out_dir>/0001.webp ... renumbered contiguously, plus manifest.json and camera.json (if present).
"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image


def main():
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    args = sys.argv[3:]
    q = int(args[args.index("--quality") + 1]) if "--quality" in args else 80
    width = int(args[args.index("--width") + 1]) if "--width" in args else 0
    dst.mkdir(parents=True, exist_ok=True)
    pngs = sorted(p for p in src.glob("*.png") if p.stem.isdigit())
    total = 0
    size = None
    for i, p in enumerate(pngs, start=1):
        im = Image.open(p).convert("RGB")
        if width and im.width != width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        size = im.size
        out = dst / f"{i:04d}.webp"
        im.save(out, "WEBP", quality=q, method=5)
        total += out.stat().st_size
    manifest = {"frames": len(pngs), "width": size[0], "height": size[1], "ext": "webp",
                "sourceFrames": [int(p.stem) for p in pngs]}
    (dst / "manifest.json").write_text(json.dumps(manifest))
    cam = src / "camera.json"
    if cam.exists():
        shutil.copy(cam, dst / "camera.json")
    print(f"{len(pngs)} frames, {size}, total {total / 1e6:.1f} MB, avg {total / max(1, len(pngs)) / 1e3:.0f} KB")


if __name__ == "__main__":
    main()
