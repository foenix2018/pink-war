"""Non-repeating weathered zinc for the connected roofs around Place AEGIS."""
from pathlib import Path
import numpy as np
from PIL import Image

out=Path(__file__).resolve().parents[2]/'dist/assets/m17'
def make(w,h):
    rng=np.random.default_rng(53583)
    def noise(nx,ny):
        g=rng.integers(10,246,(ny,nx),dtype=np.uint8)
        return np.asarray(Image.fromarray(g).resize((w,h),Image.Resampling.BICUBIC),dtype=np.float32)/255.-.5
    macro,spots,grain=noise(12,9),noise(47,32),noise(130,87)
    runoff=noise(74,5); patches=np.maximum(0,(macro+.73*spots)-.13)
    powder=12*macro+13*spots+11*grain+8*runoff-16*patches+rng.normal(0,1.3,(h,w))
    rgb=np.array([120.,130.,142.],dtype=np.float32)+powder[:,:,None]+patches[:,:,None]*np.array([3,-2,-7])
    return Image.fromarray(np.uint8(np.clip(rgb,0,255)))
out.mkdir(parents=True,exist_ok=True)
image=make(1408,1024)
image.save(out/'aegis-zinc-jonction-hd.webp','WEBP',quality=92,method=5)
image.resize((704,512),Image.Resampling.LANCZOS).save(out/'aegis-zinc-jonction-compact.webp','WEBP',quality=90,method=5)
