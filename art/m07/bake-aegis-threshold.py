"""Desaturate the existing CC0 concrete scan for the AEGIS entrance surround."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[2]/'dist/assets'
src=Image.open(root/'cc0/concrete_floor_diff_512.jpg').convert('L')
detail=np.asarray(src,dtype=float)
large=np.asarray(src.filter(ImageFilter.GaussianBlur(24)),dtype=float)
# Keep aggregate detail; remove baked-in broad warm stain from the source.
l=137+(detail-large)*.77+(large-np.median(large))*.53
rgb=np.dstack((l*.974,l*.997,l*1.019))
dest=root/'m07-aegis-threshold'
dest.mkdir(exist_ok=True)
Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(dest/'beton-gris-patine.webp',quality=84,method=6)
