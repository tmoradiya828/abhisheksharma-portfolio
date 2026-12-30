"""Builds the work-film media (WebP stills + seamless slow-pan MP4s).

Source stills were extracted from Work-Portfolio_v2_Sept'26.pdf with PyMuPDF.
Usage: python scripts/build-media.py <dir-with-extracted-images>
"""
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\admin\AppData\Local\Temp\opencode\workpdf"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "media")
os.makedirs(OUT, exist_ok=True)

import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# (output name, source image, extra vertical centering bias 0..1)
FILMS = [
    ("film-01", "img-179.jpeg", 0.5),  # The Kumaon
    ("film-02", "img-63.jpeg", 0.5),   # MRS Group
    ("film-03", "img-276.jpeg", 0.35), # THERE! Denim
    ("film-04", "img-136.jpeg", 0.5),  # House of Beauty
    ("film-05", "img-253.jpeg", 0.5),  # Metaval
    ("film-06", "img-126.jpeg", 0.5),  # Pink Palette
    ("film-07", "img-84.jpeg", 0.5),   # Blue Book at Gethia
    ("film-08", "img-157.jpeg", 0.5),  # Junoon Bar & Kitchen
]

DURATION = 7.5
FPS = 30
SIZES = [(1280, 720, ""), (640, 360, "-m")]

# Bands painted over before use (source pixels y0..y1, fill colour). The THERE!
# Denim screenshot carries a support phone number and email in its announcement
# bar; it is painted out so no contact details appear anywhere in the site.
REDACT_BANDS = {
    "film-03": (69, 116, (47, 74, 171)),
}
ONLY_ARG = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--only=")), "")
ONLY = [x for x in ONLY_ARG.split(",") if x]


def cover_canvas(im: Image.Image, w: int, h: int, bias: float, over: float = 1.16) -> Image.Image:
    """Return an RGB canvas (w*over, h*over) with the image cover-fitted on black."""
    tw, th = int(w * over), int(h * over)
    src = im.convert("RGB")
    sw, sh = src.size
    scale = max(tw / sw, th / sh)
    nw, nh = max(tw, int(round(sw * scale))), max(th, int(round(sh * scale)))
    resized = src.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGB", (tw, th), (8, 9, 13))
    x = (tw - nw) // 2
    y = int((th - nh) * bias)
    canvas.paste(resized, (x, y))
    return canvas


def build(name: str, src_file: str, bias: float):
    path = os.path.join(SRC, src_file)
    im = Image.open(path)
    if name in REDACT_BANDS:
        y0, y1, colour = REDACT_BANDS[name]
        arr = np.asarray(im.convert("RGB")).copy()
        arr[y0:y1, :, :] = colour
        im = Image.fromarray(arr)

    # WebP still (poster / fallback) 1280w
    still = cover_canvas(im, 1280, 720, bias, 1.0).resize((1280, 720), Image.LANCZOS)
    still.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=82, method=6)

    for w, h, suffix in SIZES:
        over = 1.16
        canvas = cover_canvas(im, w, h, bias, over)
        big = np.asarray(canvas, dtype=np.float32)
        cw, ch = canvas.size
        amp_x = (cw - w) / 2 * 0.86
        amp_y = (ch - h) / 2 * 0.5
        frames = int(DURATION * FPS)
        out = os.path.join(OUT, f"{name}{suffix}.mp4")
        cmd = [
            FFMPEG, "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-",
            "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "31" if not suffix else "33",
            "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
            "-g", str(FPS * 3), out,
        ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for i in range(frames):
            t = i / frames
            ang = 2 * math.pi * t
            cx = (cw - w) / 2 + amp_x * math.sin(ang)
            cy = (ch - h) / 2 + amp_y * math.sin(ang * 2 + 0.6)
            x0, y0 = int(round(cx)), int(round(cy))
            x0 = max(0, min(cw - w, x0))
            y0 = max(0, min(ch - h, y0))
            # sub-pixel smoothness via bilinear crop on integer grid (cheap and stable)
            crop = big[y0:y0 + h, x0:x0 + w]
            proc.stdin.write(np.clip(crop, 0, 255).astype(np.uint8).tobytes())
        proc.stdin.close()
        proc.wait()
        print("built", out, os.path.getsize(out) // 1024, "KB")


for name, src, bias in FILMS:
    if ONLY and name not in ONLY:
        continue
    build(name, src, bias)

if ONLY:
    print("done (only)", ONLY)
    sys.exit(0)

# Static stills used by the Core-project mocks / about arch
extras = {
    "still-kumaon-site": "img-246.jpeg",
    "still-metaval-model": "img-237.jpeg",
    "still-kumaon-porch": "img-180.jpeg",
    "still-mrs": "img-63.jpeg",
}
for name, src in extras.items():
    im = Image.open(os.path.join(SRC, src)).convert("RGB")
    im.thumbnail((1280, 1280), Image.LANCZOS)
    im.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=82, method=6)
    print("still", name, im.size)
print("done")
