"""Generate the shared neutral paint map from the existing CC0 metal scan."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageChops
root=Path(__file__).resolve().parents[2]/'dist'
grey=ImageOps.grayscale(Image.open(root/'assets/cc0/rusty_painted_metal_diff_512.jpg'))
detail=ImageChops.subtract(grey,grey.filter(ImageFilter.GaussianBlur(11)),scale=1,offset=128)
detail=detail.point(lambda v: max(115,min(231,188+(v-128)*1.3)))
detail.convert('RGB').save(root/'assets/m06/models/yard-painted-metal.webp',quality=84,method=6)
