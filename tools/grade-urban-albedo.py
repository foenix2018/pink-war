"""Grade three existing CC0 diffuse maps for urban floors only."""
from pathlib import Path
from PIL import Image, ImageOps

assets = Path(__file__).resolve().parents[1] / 'dist' / 'assets'
out = assets / 'urban'
out.mkdir(exist_ok=True)
for slug, src, lift, bias, shade in [
    ('asphalt', 'cc0/asphalt_03_diff_512.jpg', 1.03, -2, (-4, 0, 4)),
    ('concrete', 'cc0/concrete_floor_diff_512.jpg', .83, 0, (-4, 0, 3)),
    ('paving', 'cc0-m17/pavement_05_diff_512.jpg', 1.02, 0, (-4, 0, 4)),
]:
    source = Image.open(assets / src).convert('RGB')
    gray = ImageOps.grayscale(source)
    channels = [gray.point([max(0, min(255, round(i * lift + bias + a))) for i in range(256)]) for a in shade]
    Image.merge('RGB', channels).save(out / (slug + '-neutral.webp'), quality=86, method=6)
