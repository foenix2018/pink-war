"""Generate original tileable AEGIS albedo maps. Requires NumPy, SciPy and Pillow."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

out=Path(__file__).resolve().parents[2]/'dist/assets/aegis-finishes'
out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(216304)
n=384
yy,xx=np.mgrid[:n,:n]/n
pi=2*np.pi

def noise(sy,sx):
    f=gaussian_filter(rng.normal(size=(n,n)),(sy,sx),mode='wrap')
    return f/f.std()

def write(name,value,base,spectrum):
    rgb=np.clip(np.array(base)+value[:,:,None]*np.array(spectrum),0,255).astype('uint8')
    Image.fromarray(rgb).save(out/(name+'.webp'),quality=86,method=6)

phase=yy+.0025*noise(22,39)+.012*np.sin(pi*xx)
grain=8*np.sin(pi*phase*37+.8*np.sin(pi*xx*2))+5*np.sin(pi*phase*73)+3.6*noise(1,11)
wood=grain+6*noise(4,26)+9*noise(14,32)
for cx,cy,r in [(0.23,.25,.085),(.77,.74,.069)]:
    dx=(xx-cx+.5)%1-.5;dy=(yy-cy+.5)%1-.5
    rr=np.sqrt((dx*.63)**2+(dy*1.25)**2)
    wood+=np.exp(-(rr/r)**2)*(-14+8*np.sin(rr*730+3*noise(13,17)))
write('noyer-huile',wood,[153,117,87],[1,.82,.59])

brush=4.2*noise(.57,38)+2.5*noise(3.2,46)+3.0*noise(19,31)+1.2*noise(.6,.9)
for j in range(24):
    cx,cy=rng.random(2)
    dx=np.abs((xx-cx+.5)%1-.5);dy=np.abs((yy-cy+.5)%1-.5)
    brush+=rng.uniform(-20,11)*np.exp(-dx**2/rng.uniform(.001,.01)-dy**2/.0000025)
write('inox-satine',brush,[199,205,209],[1,1,1])

plaster=6.1*noise(22,18)+4.4*noise(6,5)+3.3*noise(1.15,.85)
pores=noise(.45,.44)
plaster-=np.maximum(0,pores-1.10)**2*4.5
write('enduit-mineral',plaster,[187,188,183],[1,1,1.04])

# One glazed tile per UV square. Grout remains authored geometry in the kitchen.
vitrified=3.1*noise(7,11)+2.6*noise(15,35)+1.4*noise(.9,1.4)
edges=np.minimum.reduce([xx,1-xx,yy,1-yy])
vitrified-=8*np.exp(-edges*80)
vitrified+=3*np.exp(-((edges-.028)/.010)**2)
write('email-vitrifie',vitrified,[208,218,214],[1,.99,1])

# Recycled mineral-composite tiles: salt flecks, one recessed grout cross
# every 45 cm at the authored UV scale, no dirt-coloured base.
gx=(xx*4)%1
gy=(yy*4)%1
e=np.minimum.reduce([gx,1-gx,gy,1-gy])
tile=4.5*noise(4,4)+2.5*noise(16,16)+2.4*noise(.51,.55)
tile+=np.maximum(0,noise(.52,.56)-1.4)*8
tile-=30*np.exp(-e*155)
tile+=5*np.exp(-((e-.013)/.007)**2)
write('dalles-minerales',tile,[162,167,168],[1,1,1])
