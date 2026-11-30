"""Turn sparse Cycles renders (every Nth frame) into a full-rate web frame sequence.

Usage: python -I produce_walk.py <rendered_png_dir> <web_out_dir> [--factor 3] [--quality 86] [--widths 1920,1280]

1. collects the rendered frames (named by source frame number) in order
2. RIFE v4.6 interpolates (factor-1) frames between each pair  -> full frame rate
3. encodes WebP at each requested width into <web_out_dir>/<width>/0001.webp ...
"""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

RIFE = Path(r"D:\Tools\rife\rife-ncnn-vulkan-20221029-windows\rife-ncnn-vulkan.exe")


def main():
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    a = sys.argv[3:]
    factor = int(a[a.index("--factor") + 1]) if "--factor" in a else 3
    quality = int(a[a.index("--quality") + 1]) if "--quality" in a else 86
    widths = [int(w) for w in (a[a.index("--widths") + 1] if "--widths" in a else "1920,1280").split(",")]

    frames = sorted(p for p in src.glob("*.png") if p.stem.isdigit())
    if len(frames) < 2:
        sys.exit("need at least 2 rendered frames")
    tmp = Path(tempfile.mkdtemp(prefix="rife_"))
    seq_in, seq_out = tmp / "in", tmp / "out"
    seq_in.mkdir()
    seq_out.mkdir()
    for i, p in enumerate(frames, start=1):
        shutil.copy(p, seq_in / f"{i:08d}.png")
    target = (len(frames) - 1) * factor + 1
    print(f"{len(frames)} rendered frames -> {target} frames via RIFE")
    subprocess.run([str(RIFE), "-i", str(seq_in), "-o", str(seq_out), "-m",
                    str(RIFE.parent / "rife-v4.6"), "-n", str(target), "-f", "%08d.png"], check=True)
    out_frames = sorted(seq_out.glob("*.png"))
    sizes = {}
    for w in widths:
        d = dst / str(w)
        d.mkdir(parents=True, exist_ok=True)
        total = 0
        for i, p in enumerate(out_frames, start=1):
            im = Image.open(p).convert("RGB")
            if im.width != w:
                im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            o = d / f"{i:04d}.webp"
            im.save(o, "WEBP", quality=quality, method=5)
            total += o.stat().st_size
        sizes[w] = round(total / 1e6, 1)
        print(f"width {w}: {len(out_frames)} frames, {sizes[w]} MB")
    (dst / "manifest.json").write_text(json.dumps({"frames": len(out_frames), "widths": widths, "ext": "webp",
                                                   "mb": sizes, "factor": factor}))
    cam = src / "camera.json"
    if cam.exists():
        shutil.copy(cam, dst / "camera.json")
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
