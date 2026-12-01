"""Pack the distance pass for the web weather shader.

Usage: python -I encode_depth.py <depth_png_dir> <web_journey_dir> [--width 480] [--stride 3]

Rendered depth frames are named by source frame (0001, 0004, ...). They are written as lossless
WebP to <web_journey_dir>/depth/0001.webp, 0002.webp ... (one per *rendered* frame); the player
maps web frame i -> depth i / stride and blends the two nearest.
R = sqrt(distance / 80 m) (sky = 1), G = 1 where the view passes through glass.
"""
import json
import sys
from pathlib import Path

from PIL import Image


def main():
    src, dst = Path(sys.argv[1]), Path(sys.argv[2]) / "depth"
    a = sys.argv[3:]
    width = int(a[a.index("--width") + 1]) if "--width" in a else 480
    stride = int(a[a.index("--stride") + 1]) if "--stride" in a else 3
    frames = sorted(p for p in src.glob("*.png") if p.stem.isdigit())
    dst.mkdir(parents=True, exist_ok=True)
    total = 0
    for k, p in enumerate(frames, start=1):
        im = Image.open(p).convert("RGB")
        im = im.resize((width, round(im.height * width / im.width)), Image.BILINEAR)
        o = dst / f"{k:04d}.webp"
        im.save(o, "WEBP", lossless=True, method=4)
        total += o.stat().st_size
    (dst / "manifest.json").write_text(json.dumps({"count": len(frames), "stride": stride, "width": width,
                                                   "far": 80.0}))
    print(f"depth: {len(frames)} frames, {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
