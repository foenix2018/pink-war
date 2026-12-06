"""Bake compact refuge-only PBR textures; keep campaign source paths untouched."""
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]
src = root / 'dist/assets/heroes'
out = src / 'refuge-384'
out.mkdir(exist_ok=True)
for path in sorted(src.iterdir()):
    if path.suffix not in ('.jpg', '.png'):
        continue
    with Image.open(path) as image:
        if max(image.size) <= 384:
            continue
        image.thumbnail((384, 384), Image.Resampling.LANCZOS)
        image.save(out / (path.stem + '.webp'), 'WEBP', quality=87, method=6,
                   lossless=False, exact=True)
