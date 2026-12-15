"""Grade and reframe JANUS's existing storm panorama, with a second low storm front.

Creates the static equirectangular sky used by the game and by both reflection
paths. No skyline, world geometry or illumination is baked into this picture:
the silver edges depict scattered light inside the cloud bank.
Run with Python, NumPy, SciPy and Pillow. No external inputs or network access.
"""
from pathlib import Path
import argparse
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

def circular(x, anchor):
    return (x - anchor + .5) % 1 - .5

def paint(source, target, width=2048):
    h = width // 2
    v, u = np.meshgrid((np.arange(h)+.5)/h, (np.arange(width)+.5)/width, indexing='ij')
    original = Image.open(source).convert('RGB').filter(ImageFilter.GaussianBlur(radius=.35))
    rgb = np.asarray(original, dtype='float32') / 255.
    H, W = rgb.shape[:2]
    rng = np.random.default_rng(108308)
    def field(wavelength, asym=1.):
        n = gaussian_filter(rng.normal(size=u.shape).astype('float32'),
                            sigma=(max(.7, h*wavelength/asym),max(.7,width*wavelength)),
                            mode=('reflect','wrap'))
        return np.clip(n / max(n.std(),1e-5), -2.7, 2.7)
    def step(a,b,t):
        p=np.clip((t-a)/(b-a),0,1)
        return p*p*(3-2*p)
    front = .59*field(.034,1.95)+.26*field(.014,1.75)+.15*field(.006,1.35)
    edge_detail = .65*field(.0049,1.65)+.35*field(.0019,1.30)
    arc = np.exp(-(circular(u, .621)/.104)**4)
    sky_gate = step(.143,.255,v)*(1-step(.476,.539,v))
    # Pull the backlit band down behind the skyline rather than stretching
    # the whole panorama. Keep the pole and the lower hemisphere intact.
    vf = np.interp(v, [0,.12,.25,.36,.435,.52,.62,1],[0,.10,.170,.252,.362,.505,.62,1])
    sv = v + (vf-v)*(.25+.75*arc) + front*.015*sky_gate
    su = (u + (.007+.008*front*np.cos(v*9))*sky_gate*arc) % 1
    old = np.stack([map_coordinates(np.pad(rgb[:,:,j],((0,0),(2,2)),mode='wrap'),
                         [(sv*(H-1)).clip(0,H-1),2+su*(W-1)],order=1,mode='nearest')
                         for j in range(3)],axis=-1)
    luma = old @ np.array([.213,.715,.072])
    # Contrasty rims where cold light escapes the dense front. Two separate
    # silver cuts sit off-center and only the lower storm layer holds them.
    pockets = []
    for anchor,level,w0,w1 in [(.596,.360,.046,.031),(.649,.397,.053,.025),(.400,.313,.055,.034),(.876,.381,.066,.030)]:
        dx = circular(u,anchor)
        shape = ((dx/w0)**2 + ((v-level+front*.012+np.sin(dx*93)*.007)/w1)**2)
        pockets.append(np.exp(-shape*.94))
    pocket=np.maximum.reduce(pockets)
    coverage=(front*.57+(luma-.26)*2.65+pocket*.77)
    break_field=step(.24,1.12,coverage)
    rim=np.exp(-((coverage-.72)/.290)**2)*(.54+step(-.8,1.15,edge_detail)*.65)
    buildup=step(.3,1.15,pocket*.94+break_field*.23)
    illuminated=(break_field*.10+rim*.245)*buildup
    shadow=np.clip(.31+(luma-.33)*1.21+front*.043+edge_detail*.013,.079,.53)
    # Dark horizontal back bank without a perfect line or a visible cloud-free strip.
    horizon=step(.432,.518,v)*(1-step(.515,.705,v))
    mass=np.clip(shadow*.83-horizon*.032, .065,.45)
    light=np.clip(mass+illuminated,.055,.76)
    cold = np.stack([light*(.82+.125*pocket),light*(1.015+.043*pocket),light*(1.237-.070*pocket)],axis=-1)
    grade=np.clip((.46+.47*sky_gate+.11*arc)*sky_gate,0,.98)
    image=old*(1-grade[:,:,None])+cold*grade[:,:,None]
    # Avoid divergent poles and a derivative step across the equirect seam.
    polar=step(0,.026,v)*step(0,.026,1-v)
    image=old+(image-old)*polar[:,:,None]
    image=np.clip(np.round(image*255),0,255).astype('uint8')
    Image.fromarray(image,'RGB').save(target,'WEBP',quality=84,method=6,exact=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path);parser.add_argument('target',type=Path)
    parser.add_argument('--width',type=int,default=2048)
    args=parser.parse_args()
    paint(args.source,args.target,args.width)
