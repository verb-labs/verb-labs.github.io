"""Draws the site's backgrounds: soft fields of color folded by smooth noise, with a little film grain.
Run: python3 web/art/make.py   (needs numpy and Pillow; writes web/public/art/*.webp)"""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "art"


def noise(h, w, cells, rng):
    """Smooth noise in 0..1: a small random grid, enlarged with bicubic smoothing."""
    ch = max(2, round(cells * h / w)) + 3
    grid = Image.fromarray(rng.random((ch, cells + 3)).astype(np.float32), mode="F")
    a = np.asarray(grid.resize((w + 2 * w // cells, h + 2 * h // ch), Image.BICUBIC))[h // ch:h // ch + h, w // cells:w // cells + w]
    return (a - a.min()) / (a.max() - a.min())


def sample(a, y, x):
    h, w = a.shape
    y, x = np.clip(y, 0, h - 1.001), np.clip(x, 0, w - 1.001)
    i, j = y.astype(int), x.astype(int)
    fy, fx = y - i, x - j
    return (a[i, j] * (1 - fy) + a[i + 1, j] * fy) * (1 - fx) + (a[i, j + 1] * (1 - fy) + a[i + 1, j + 1] * fy) * fx


def rgb(c):
    return (np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2  # blend in linear light, so mixes stay clean


def paint(name, w, h, colors, seed, angle=70, fold=0.34, grain=0.018):
    rng = np.random.default_rng(seed)
    H, W = h // 2, w // 2
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    n1, n2, n3 = noise(H, W, 3, rng), noise(H, W, 3, rng), noise(H, W, 4, rng)
    k = fold * W
    y1, x1 = Y + (n1 - .5) * k, X + (n2 - .5) * k
    folded = sample(n3, y1 + (n2 - .5) * k, x1 + (n1 - .5) * k)
    t = np.deg2rad(angle)
    along = (x1 * np.cos(t) / W + y1 * np.sin(t) / H)
    along = (along - along.min()) / (along.max() - along.min())
    v = np.clip(along * .74 + folded * .26, 0, 1)
    v = (v - v.min()) / (v.max() - v.min())
    stops = np.linspace(0, 1, len(colors))
    pal = np.stack([rgb(c) for c in colors])
    img = np.stack([np.interp(v, stops, pal[:, c]) for c in range(3)], -1)
    img = np.clip(img, 0, 1) ** (1 / 2.2)
    big = np.stack([np.asarray(Image.fromarray(img[..., c].astype(np.float32), mode="F").resize((w, h), Image.BICUBIC)) for c in range(3)], -1)
    big += rng.normal(0, grain, (h, w, 1))
    Image.fromarray((np.clip(big, 0, 1) * 255).astype(np.uint8)).save(OUT / f"{name}.webp", quality=84, method=6)


OUT.mkdir(parents=True, exist_ok=True)
paint("hero", 2400, 1500, ["#8CC4F8", "#BFE0FC", "#E6F3FF", "#F8FCFF", "#F0F9DA", "#CFEE80"], 31, angle=60, fold=0.22, grain=0.01)
paint("eyes", 1000, 1000, ["#2D3BFF", "#5A78FA", "#9DB8FA", "#DCE7FB"], 4, angle=60)
paint("hands", 1000, 1000, ["#F2604F", "#FA8E78", "#FDBFA8", "#FDE9DD"], 8, angle=110)
paint("ears", 1000, 1000, ["#6FA51E", "#9ECB4B", "#CBE594", "#F1F7DD"], 15, angle=60)
paint("voice", 1000, 1000, ["#F0A00F", "#FBBF45", "#FDDC93", "#FEF4DC"], 23, angle=115)
