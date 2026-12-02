"""Turn sparse Cycles renders (every Nth frame) into a full-rate web frame sequence.

Usage: python -I produce_walk.py <rendered_png_dir> <web_out_dir> [--factor 3] [--quality 86] [--widths 1920,1280]
                                  [--cuts cuts.txt] [--extra dir_with_real_in_between_frames]

1. collects the rendered frames (named by source frame number) in order
2. RIFE v4.6 interpolates (factor-1) frames between each pair  -> full frame rate
   (--cuts: a file of source frame numbers where a new shot starts; across a cut the frames are not blended,
    the last frame before the cut is held instead)
   (--extra: a folder of real renders of in-between frames (e.g. 0446.png); they replace the interpolated
    frames of the same number, for the fast moves where interpolation smears)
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
        # RIFE misreads RGBA PNGs (grey, tiled garbage), so hand it plain RGB
        Image.open(p).convert("RGB").save(seq_in / f"{i:08d}.png", compress_level=1)
    target = (len(frames) - 1) * factor + 1
    print(f"{len(frames)} rendered frames -> {target} frames via RIFE")
    subprocess.run([str(RIFE), "-i", str(seq_in), "-o", str(seq_out), "-m",
                    str(RIFE.parent / "rife-v4.6"), "-n", str(target), "-f", "%08d.png"], check=True)
    out_frames = sorted(seq_out.glob("*.png"))
    if "--extra" in a:
        done = 0
        for p in sorted(Path(a[a.index("--extra") + 1]).glob("[0-9][0-9][0-9][0-9].png")):
            n = int(p.stem)
            if 1 <= n <= len(out_frames):
                Image.open(p).convert("RGB").save(out_frames[n - 1], compress_level=1)
                done += 1
        print(f"{done} interpolated frames replaced by real renders")
    if "--cuts" in a:
        cuts = {int(v) for v in Path(a[a.index("--cuts") + 1]).read_text().split() if v.strip()}
        stems = [int(p.stem) for p in frames]
        for k, stem in enumerate(stems[1:], start=1):          # k = 0-based index of the first frame after a cut
            if stem in cuts:
                held = out_frames[(k - 1) * factor]               # the rendered frame before the cut
                for j in range((k - 1) * factor + 1, k * factor):
                    shutil.copy(held, out_frames[j])
                print(f"cut before source frame {stem}: {factor - 1} blended frames replaced by a hold")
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
