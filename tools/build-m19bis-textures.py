"""Bake the 19bis zone-02 material set from existing CC0 scans and original wear."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, zoom

assets = Path(__file__).resolve().parents[1] / 'dist/assets'
dest = assets / 'm19bis'
dest.mkdir(exist_ok=True)
n = 512
rng = np.random.default_rng(1902)
yy, xx = np.mgrid[:n, :n] / n

def scan(path):
    im = Image.open(assets / path).convert('L').resize((n,n),Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.float32) / 255

def noise(scale_y, scale_x=None):
    a = rng.standard_normal((scale_y, scale_x or scale_y))
    # Half a tile on each side so cubic resampling has periodic neighbours.
    a = np.tile(a,(3,3))
    a = zoom(a,(n/scale_y,n/(scale_x or scale_y)),order=3,mode='grid-wrap',grid_mode=True)[n:n*2,n:n*2]
    return np.clip(.50+a/5,0,1)

def normalized(scan_value, sigma=.22):
    return np.clip(.5+(scan_value-np.mean(scan_value))*sigma/(max(float(np.std(scan_value)), .025)),0,1)

def cracks(count, width):
    a = Image.new('L',(n*3,n*3));d=ImageDraw.Draw(a)
    for i in range(count):
        x,y=rng.uniform(n,n*2,2)
        points = [(x,y)]
        dx,dy=rng.uniform(-7,7),rng.uniform(6,23)
        for k in range(rng.integers(3,14)):
            x+=dx+rng.uniform(-11,11);y+=dy+rng.uniform(-11,11)
            points.append((x,y))
        for ox in (-n,0,n):
            for oy in (-n,0,n):
                d.line([(x+ox,y+oy) for x,y in points],fill=int(rng.uniform(185,255)),width=int(rng.integers(1,width+1)))
    return np.asarray(a,dtype=np.float32)[n:2*n,n:2*n]/255

def save(key, light, tint, chroma, depth, rough):
    t = np.clip(light, .05, .96)
    diffuse = t[...,None]*np.array(tint) + chroma
    # OpenGL texture coordinates: V rises opposite to the image's rows.
    nx = (np.roll(depth,1,1)-np.roll(depth,-1,1))*2.7
    ny = (np.roll(depth,-1,0)-np.roll(depth,1,0))*2.7
    normal = np.stack((nx,ny,np.ones_like(nx)),axis=2)
    normal /= np.linalg.norm(normal,axis=2,keepdims=True)
    for suffix,data in [('diff',diffuse),('nor',normal*.5+.5),('rough',rough)]:
        im=Image.fromarray(np.uint8(np.clip(data*255+.5,0,255)))
        im.save(dest/f'{key}_{suffix}_512.jpg',quality=71 if suffix!='diff' else 80,subsampling=0,optimize=True)

gravel=normalized(scan('cc0/gravel_embedded_concrete_diff_512.jpg'),.23)
asphalt=normalized(scan('cc0/asphalt_03_diff_512.jpg'),.23)
concrete=normalized(scan('m04/concrete_wall_008_diff_1024.jpg'),.24)
metal=normalized(scan('m04/rusty_metal_02_diff_1024.jpg'),.23)
low=noise(5);med=noise(16);fine=noise(84);washed=noise(5,48)
fissure=cracks(18,3);flank=gaussian_filter(fissure,1.10,mode='wrap')
mud=np.clip((.65*low+.35*med-.36)*2.65,0,1)
grit=.54*gravel+.25*fine+.21*asphalt
wetgrit=.39 + .55*(grit-.5) + .27*(med-.5) - .22*(mud-.5) -.19*fissure
save('tranchee',wetgrit,(1.02,1.00,.97),np.stack((mud*.045,mud*.021,mud*.006),axis=2),
     .40*grit-.16*fissure+.16*med,.89-.21*mud+.13*(grit-.5))
stain=np.clip((washed*.33+low*.67-.46)*2.95,0,1)
loss=np.clip((med*.54+fine*.46-.61)*5.2,0,1)
plaster=.55+.47*(concrete-.5)+.19*(med-.5)+.21*loss-.24*stain-.24*fissure+.10*flank
save('beton',plaster,(1.03,1.02,.99),np.stack((.053*stain,.024*stain,.006*stain),axis=2),
     .32*concrete+.31*gravel*loss-.24*fissure-.065*stain,.83-.23*stain+.09*loss)
oxide=np.clip((.52*metal+.32*med+.16*low-.48)*3.2,0,1)
carbon=np.clip((.35*gravel+.65*low-.47)*2.2,0,1)
steel=.40+.40*(metal-.5)+.20*(fine-.5)-.28*carbon-.12*fissure
save('acier',steel,(.95,1.02,1.11),np.stack((oxide*.18,oxide*.058,-oxide*.025),axis=2),
     .39*metal+.10*fine-.14*fissure,.49+.35*oxide+.08*carbon)
