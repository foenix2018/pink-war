"""Generate seamless, oxidised zinc colour and roughness maps for the AEGIS roofs."""
from pathlib import Path
import math
import random

from PIL import Image

N = 512
ROOT = Path(__file__).resolve().parents[2] / "dist/assets/m17"
rng = random.Random(1703)
waves = [(rng.randint(1, 10), rng.randint(1, 9), rng.random()*math.tau, rng.uniform(.7, 4))
         for _ in range(13)]

albedo, rough = [], []
def clamp(x): return max(0, min(255, round(x)))
for y in range(N):
    for x in range(N):
        stain = sum(a*math.sin(math.tau*(x*kx+y*ky)/N+p) for kx,ky,p,a in waves)
        grain = rng.gauss(0, 1.8)
        brush = 1.4*math.cos(math.tau*(x*47+y*3)/N)
        oxide = max(0, stain-4)*.64
        albedo.append(tuple(clamp(q+.76*stain+grain+brush+oxide*ox)
                            for q,ox in ((87,.38),(102,.15),(116,-.33))))
        rough.append(clamp(151+1.9*stain+3.1*oxide+grain))
for suffix,mode,data in (("diff","RGB",albedo),("rough","L",rough)):
    img = Image.new(mode, (N, N))
    img.putdata(data)
    img.save(ROOT / f"aegis-zinc_{suffix}_512.jpg", quality=86, optimize=True)
