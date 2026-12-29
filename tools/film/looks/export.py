"""Puts the night renders from build/looks into public/: the two stills, the two films, and the picture shown when the site is shared."""
import shutil
import numpy as np
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[3]
looks, films = root / "build/looks", root / "public/films"
for shape in ("wide", "tall"):
    Image.open(looks / f"night-{shape}.png").convert("RGB").save(films / f"plant-{shape}.webp", quality=88, method=6)
    shutil.copy(looks / f"night-{shape}.mp4", films / f"plant-{shape}.mp4")

# The share picture keeps its header and headline; the headline's dark letters become white ones on the night
share = root / "public/og-image.jpg"
old = np.asarray(Image.open(share).convert("RGB")).astype(np.float32)
if old[100, 1100].mean() > 128:
    night = np.asarray(Image.open(looks / "night-wide.png").convert("RGB").resize((1200, 675), Image.LANCZOS).crop((0, 95, 1200, 661))).astype(np.float32)
    new = np.concatenate([old[:64], night])
    letters = old[100:260, 40:900].mean(axis=2)
    paper, ink = np.median(letters), np.percentile(letters, 1)
    a = np.clip((paper - 12 - letters) / (paper - 12 - ink), 0, 1)[..., None]
    new[100:260, 40:900] = new[100:260, 40:900] * (1 - a) + 255 * a
    Image.fromarray(new.round().astype(np.uint8)).save(share, quality=90, optimize=True, progressive=True)
