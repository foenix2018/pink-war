"""Generate seamless field armour textures in sRGB and tangent-space normals."""
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[1] / 'dist/assets/heroes'
rng = np.random.default_rng(116)
side = 512
y, x = np.indices((side, side)) / side
grain = rng.normal(0, 1, x.shape)


def finish(name, base, height):
    def save(kind, data):
        data = np.clip(data, 0, 255).astype('uint8')
        Image.fromarray(data).save(out / f'field_{name}_{kind}.jpg', quality=89, subsampling=0)
    save('diff', base)
    du, dv = [np.roll(height, 1, axis) - np.roll(height, -1, axis) for axis in (1, 0)]
    n = np.stack((du, -dv, np.ones_like(x)), axis=-1)
    save('nor', 127.5 + 127.5 * n / np.linalg.norm(n, axis=-1, keepdims=True))


# Two interleaved grids of hexagonal tiles. Keep the bevel within the joint.
def hex_dist(dx, dy):
    a, b = np.abs(dx % 1 - .5), np.abs(dy % 1 - .5)
    return np.maximum(a, a * .5 + 1.5 * b)


d = np.minimum(hex_dist(x*7, y*4), hex_dist(x*7+.5, y*4+.5))
groove = np.exp(-((.5-d)/.019)**2)
rim = np.exp(-((.463-d)/.015)**2)
finish('ceramic', 221 + 3*grain - 75*groove + 15*rim, -.54*groove + .03*grain)
brush = rng.normal(0, 1, (side, 1))
finish('titanium', 210 + 5*grain + 10*brush, .055*brush + .025*grain)
# Two over, two under, with the bundles rotated relative to the plate edges.
a, b = (x+y)*26, (x-y)*26
top = (np.floor(a)-np.floor(b)) % 4 < 2
u, v = np.where(top, a, b), np.where(top, b, a)
tow = np.sin(np.pi*(u%1))**.45 * np.sin(np.pi*((v-u+u%1+np.where(top,1,0))%4)/4)**.3
finish('twill', 96 + 117*tow + 31*top + 9*np.sin(u*19) + grain*4, .38*tow+.02*grain)
