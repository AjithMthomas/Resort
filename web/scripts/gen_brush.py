"""Authored alpha masks for the site's brush world (procedural, deterministic).

python -I scripts/gen_brush.py  ->  public/img/brush/{edge-a,edge-b,blob-a,blob-b,wipe,fog}.png

- edge-*: torn paper / brush edge strips (white = keep). Used as the mask of a strip in the next
  section's colour, so sections tear into each other.
- blob-*: an organic dry-brush rectangle with ragged edges and a few splatters, the mask of photographs.
- wipe: wide strip, solid on the left, dry-brush streaks across the middle, empty on the right; sliding
  it across a photograph paints the photograph in.
- fog: horizontally tileable soft fog (white with alpha) for drifting mist layers.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / "public" / "img" / "brush"
OUT.mkdir(parents=True, exist_ok=True)


def fbm(shape, rng, octaves=6, base=8.0, wrap=False):
    h, w = shape
    acc = np.zeros(shape)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = base * (2 ** o)
        gh, gw = max(2, int(h / max(h, w) * s) + 2), max(2, int(s) + 2)
        g = rng.random((gh, gw))
        z = ndimage.zoom(g, (h / gh, w / gw), order=3, mode="grid-wrap" if wrap else "reflect", grid_mode=True)[:h, :w]
        acc += amp * z
        tot += amp
        amp *= 0.5
    acc /= tot
    return (acc - acc.min()) / (acc.max() - acc.min() + 1e-9)


def edge_1d(n, rng, rough=1.0):
    """ragged edge profile: low-frequency sway + high-frequency tear"""
    x = np.zeros(n)
    for f, a in ((3, 0.45), (9, 0.25), (40, 0.18), (160, 0.1), (600, 0.06)):
        k = rng.random(f + 3)
        x += a * ndimage.zoom(k, n / len(k), order=3)[:n]
    x = (x - x.min()) / (x.max() - x.min())
    return x * rough


def save(a, name):
    """CSS masks read the alpha channel: white, with the mask as alpha"""
    al = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.full_like(al, 255), al]), "LA").save(OUT / f"{name}.png", optimize=True)


def torn_edge(seed, name, w=2400, h=180):
    rng = np.random.default_rng(seed)
    prof = edge_1d(w, rng)                                   # 0..1
    y = np.arange(h)[:, None]
    line = (0.25 + 0.6 * prof)[None, :] * h                  # edge height per column
    a = (y > line).astype(float)
    # fibres: soft paper fuzz along the edge
    fuzz = fbm((h, w), rng, base=60) > 0.62
    near = np.abs(y - line) < 6
    a = np.where(near & fuzz, 1.0, a)
    # a few flecks above the edge
    fl = rng.random((h, w)) > 0.9993
    fl = ndimage.binary_dilation(fl, iterations=2) & (y < line) & (y > line - 40)
    a = np.maximum(a, fl.astype(float))
    a = ndimage.gaussian_filter(a, 0.8)
    save(a, name)


def blob(seed, name, w=1200, h=900):
    rng = np.random.default_rng(seed)
    m = np.zeros((h, w))
    yy, xx = np.mgrid[0:h, 0:w]
    inset = 0.06
    # distance from a rounded-rect core, perturbed by noise -> ragged brush border
    dx = np.maximum(np.abs(xx / w - 0.5) - (0.5 - inset), 0) * w
    dy = np.maximum(np.abs(yy / h - 0.5) - (0.5 - inset), 0) * h
    d = np.hypot(dx, dy)
    n = fbm((h, w), rng, base=10)
    streak = fbm((h // 8, w), rng, base=30)                  # horizontal dry-brush streaks
    streak = ndimage.zoom(streak, (h / (h // 8), 1), order=1)[:h, :w]
    lim = 18 + 70 * n + 50 * (streak - 0.5)
    m = (d < lim).astype(float)
    # splatter outside the shape
    sp = (rng.random((h, w)) > 0.99985) & (d > lim) & (d < lim + 60)
    m = np.maximum(m, ndimage.binary_dilation(sp, iterations=3).astype(float))
    m = ndimage.gaussian_filter(m, 1.0)
    save(m, name)


def wipe(seed, name, w=3600, h=900):
    """left third solid, middle third dry-brush transition, right third empty"""
    rng = np.random.default_rng(seed)
    x = np.arange(w)[None, :] / w
    rows = fbm((h, 64), rng, base=24)                         # per-row stroke length
    rows = ndimage.zoom(rows, (1, w / 64), order=1)[:, :w]
    reach = 0.36 + 0.28 * ndimage.gaussian_filter1d(rows[:, :1].repeat(1, 1), 3, axis=0)
    a = (x < reach).astype(float)
    bristle = fbm((h, w // 4), rng, base=120)
    bristle = ndimage.zoom(bristle, (1, 4), order=1)[:, :w]
    a = np.where((x > reach - 0.08) & (x < reach), (bristle > 0.45).astype(float), a)
    a[:, : int(w * 0.33)] = 1.0
    a[:, int(w * 0.67):] = 0.0
    a = ndimage.gaussian_filter(a, (0.6, 1.5))
    save(a, name)


def fog(seed, name, w=2048, h=512):
    rng = np.random.default_rng(seed)
    n = fbm((h, w), rng, base=4, wrap=True)
    n2 = fbm((h, w), rng, base=12, wrap=True)
    a = np.clip((0.65 * n + 0.35 * n2 - 0.35) * 1.9, 0, 1)
    y = np.linspace(0, 1, h)[:, None]
    a *= np.sin(np.pi * y) ** 1.5                             # fade top and bottom
    rgba = np.zeros((h, w, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(OUT / f"{name}.png", optimize=True)


def rain(seed, name, w=600, h=900):
    """tileable rain streaks: thin slanted lines with alpha, for the monsoon scene"""
    rng = np.random.default_rng(seed)
    a = np.zeros((h, w))
    for _ in range(260):
        x, y = rng.integers(0, w), rng.integers(0, h)
        L = rng.integers(30, 90)
        for t in range(L):
            yy, xx = (y + t) % h, (x + t // 7) % w
            a[yy, xx] = max(a[yy, xx], 0.25 + 0.6 * (t / L))
    a = ndimage.gaussian_filter(a, (1.2, 0.5))
    a = np.clip(a * 2.2, 0, 1)
    al = (a * 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.full_like(al, 235), np.full_like(al, 242), np.full_like(al, 255), al]), "RGBA").save(OUT / f"{name}.png", optimize=True)


torn_edge(11, "edge-a")
torn_edge(23, "edge-b")
blob(5, "blob-a")
blob(9, "blob-b")
blob(17, "blob-c")
blob(31, "blob-d")
rain(13, "rain")
wipe(3, "wipe")
fog(7, "fog")
print("written:", sorted(p.name for p in OUT.glob("*.png")))
