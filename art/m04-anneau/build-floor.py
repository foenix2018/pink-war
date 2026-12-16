"""Generate maintenance-ring aggregate and a world-aligned entry finish."""
from pathlib import Path
from runpy import run_path
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parents[2]
A=root/'dist/assets'
wear=run_path(str(root/'art/m04-court/build-wear.py'))
wear['bake']('anneau-entree',34,16.6,1120,544,56017)
scan=Image.open(A/'cc0/concrete_floor_diff_512.jpg').convert('L')
g=np.asarray(scan,dtype=np.float32)
g=np.clip(117+(g-np.median(g))*.82,54,170)
rgb=np.stack((g*.963,g,g*1.029),-1)
Image.fromarray(np.uint8(rgb)).save(A/'m04bis/anneau-gris.webp',quality=84,method=6)
