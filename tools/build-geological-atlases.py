"""Pack authenticated Poly Haven CC0 linear albedo and surface microheight.
Usage: python tools/build-geological-atlases.py DOWNLOAD_DIR [OUTPUT_DIR]
Source files are the official 1K JPEGs dist/assets/pw-geology/SOURCES.md lists.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

def mono(img):
    return img @ np.array([.2126,.7152,.0722])

def srgb_linear(a):
    return np.where(a <= .04045, a/12.92, ((a+.055)/1.055)**2.4)

def pack(src, out, stem, name):
    sz=256
    img=Image.open(src/f'{stem}-diff.jpg').convert('RGB').resize((sz,sz),Image.Resampling.LANCZOS)
    px=srgb_linear(np.asarray(img,np.float32)/255)
    lum=mono(px); mid=max(.03,float(np.median(lum)))
    # This stores a neutral, lighting-free gain calibrated around 0.79.
    # Retain grain and color variation but leave rock family coloration to the chapter.
    illum=np.asarray(img.filter(ImageFilter.GaussianBlur(radius=41)),np.float32)/255
    broad=mono(srgb_linear(illum))
    contrast=np.clip((lum/(broad*.56+mid*.44))**.68,.37,1.42)
    color=np.clip(.74*contrast[:,:,None]+.37*(px-lum[:,:,None])/max(.16,mid),.22,.995)
    dep0=Image.open(src/f'{stem}-disp.jpg').convert('L').resize((sz,sz),Image.Resampling.LANCZOS)
    raw=np.asarray(dep0,np.float32)/255
    wash=np.asarray(dep0.filter(ImageFilter.GaussianBlur(radius=16)),np.float32)/255
    # Retain measured crevice depth and remove broad slopes already in the game mesh.
    alpha=np.clip(.52+(raw-wash)*2.65+(contrast-.98)*.31,.10,.95)
    packed=np.concatenate([color,alpha[:,:,None]],axis=2)
    Image.fromarray(np.uint8(np.round(packed*255)),'RGBA').save(out/f'{name}-packed.webp',format='WEBP',lossless=True,quality=85,method=6,exact=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path,nargs='?',default=Path('dist/assets/pw-geology'))
    a=p.parse_args()
    a.output.mkdir(parents=True,exist_ok=True)
    for src,name in [('rock_face','beds'),('rock_face_03','fault'),('cliff_side','shale')]:
        pack(a.source,a.output,src,name)
