"""Non-repeating granite across Vesper's two road charts, matching in world space."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

CHARTS = (
  ('nord', (-156., -134., -25., 148.), (704, 4096), (352, 2048)),
  ('est', (-145., -47., 20., 70.), (2304, 1152), (1152, 576)),
)
def hash2(a,b,salt):
    a,b=np.asarray(a,dtype=np.uint32),np.asarray(b,dtype=np.uint32)
    q=(a*np.uint32(0x9e3779b9)) ^ (b*np.uint32(0x85ebca77)) ^ np.uint32(salt)
    q=(q^(q>>np.uint32(16)))*np.uint32(0x7feb352d)
    q=(q^(q>>np.uint32(15)))*np.uint32(0x846ca68b)
    return (q^(q>>np.uint32(16))).astype(np.float32)/4294967295.
def smooth(t):
    t=np.clip(t,0.,1.)
    return t*t*(3.-2.*t)
def noise(x,z,scale,salt):
    u,v=x*scale,z*scale
    a,b=np.floor(u).astype(np.int32),np.floor(v).astype(np.int32)
    f,g=smooth(u-a),smooth(v-b)
    return ((1-f)*hash2(a,b,salt)+f*hash2(a+1,b,salt))*(1-g)+((1-f)*hash2(a,b+1,salt)+f*hash2(a+1,b+1,salt))*g
# Points bas observables au ras des avaloirs de la place, coordonnées monde.
# Une direction différente par écoulement, de la cuvette vers la grille.
AEGIS_DRAINS = (
  (-88.70,32.60, .70, .34,2.50,.66),
  (-88.55,55.26, .85,-.37,2.03,.86),
  (-74.70,33.06, .48, .82,2.10,.75),
  (-71.80,56.80, .75,-.53,2.93,1.04),
  (-57.20,37.50,-.89, .30,3.43,.95),
)

def aegis_water(x,z):
    film=np.zeros((z.shape[0],x.shape[1]),np.float32)
    boundary=.17*(noise(x,z,2.73,44067)-.5)+.095*(noise(x,z,8.1,35719)-.5)
    for wx,wz,dx,dz,length,width in AEGIS_DRAINS:
        norm=np.hypot(dx,dz); dx,dz=dx/norm,dz/norm
        t=((x-wx)*dx+(z-wz)*dz)/length
        side=(-(x-wx)*dz+(z-wz)*dx)/width
        side-=.16*np.sin(t*5.2)
        basin=((t-.31)/.93)**2+side**2/(.74+.28*smooth(t))
        film=np.maximum(film,smooth((1.13-basin+boundary)/.78))
    return film

def surfaces(rect, resolution, name):
    x1,x2,z1,z2=rect; w,h=resolution
    # Pixel centres correspond to the same geographic coordinates on both charts.
    x=np.float32(x1)+(np.arange(w,dtype=np.float32)[None,:]+.5)*(x2-x1)/w
    z=np.float32(z1)+(np.arange(h,dtype=np.float32)[:,None]+.5)*(z2-z1)/h
    rows=(z+.041*np.sin(x*.72)+.047*np.sin(2.84*z+.31*x)+.075*np.sin(.69*z)+.064*(noise(x,z,1.8,97102)-.5))/.249
    r=np.floor(rows).astype(np.int32); v=rows-r
    shift=hash2(r,np.int32(2),6117)-.5
    stretch=.146*(noise(x,r*.249,2.1,62512)-.5)+.058*np.sin(2.8*x+shift*12.)
    cols=(x+.012*np.sin(14.5*z+x*.9)+.10*np.sin(1.48*x+z*.53)+stretch)/.322+.47*(r%2)+.82*shift
    c=np.floor(cols).astype(np.int32); u=cols-c
    roughgrain=noise(x,z,34.,11441)-.5
    residual=noise(x,z,79.,34989)-.5
    texture=noise(x,z,6.1,18912)-.5
    cloud=noise(x,z,.51,15509)-.5
    weather=noise(x,z,.127,81295)-.5
    col=(hash2(c,r,89156)-.5)*.51+.16*weather
    edge_x=np.minimum(u,1-u)*.322
    edge_z=np.minimum(v,1-v)*.249
    chip=.020+.014*(hash2(c,r,61620)-.5)+.011*roughgrain
    rim=np.minimum(np.minimum(edge_x,edge_z),edge_x+edge_z-chip)
    face=smooth((rim-.007+.014*roughgrain)/.028)
    wet=smooth((cloud+.66*weather-.092)*2.65)
    film=aegis_water(x,z) if name=='est' else np.zeros_like(wet)
    wet_halo=smooth(film*1.6)
    stains=(cloud*.75+weather*.48)*7.-10.*wet-15.*wet_halo
    flecks=8.2*roughgrain+8.8*texture+7.*residual
    shade=face*(10.3+13.*col+flecks*.85)+stains+(1-face)*3.2*texture
    color=np.array([77.,76.,74.],dtype=np.float32)+shade[:,:,None]+col[:,:,None]*np.array([10.,1.,-5.],np.float32)
    tint=np.clip((hash2(c,r,77102)-.83)*3,0,.60)
    color+=tint[:,:,None]*np.array([9.5,4.,-2.],np.float32)+wet[:,:,None]*np.array([-2.8,-.4,1.3],np.float32)
    # La pierre reste visible sous un film fin. Son relief optique s'efface au centre.
    relief=(.008*face+.0032*texture+.0018*roughgrain+.0008*residual)*(1.-.91*film)
    dz,dx=np.gradient(relief,(z2-z1)/h,(x2-x1)/w)
    normals=np.stack([-dx,dz,np.ones_like(dx)],axis=-1)
    normals/=np.linalg.norm(normals,axis=-1,keepdims=True)
    result=(Image.fromarray(np.uint8(np.clip(color,0,255))),
      Image.fromarray(np.uint8(np.clip(127.5*(normals+1),0,255)+.5)))
    if name=='est':
        # Même rugosité que l'ancien matériau hors cuvette, pour un raccord invisible.
        roughness=.72-(.39+.05*smooth(texture+.5))*film
        val=np.uint8(np.clip(255*roughness,0,255)+.5)
        result+= (Image.fromarray(np.repeat(val[:,:,None],3,axis=-1)),)
    return result

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--out',type=Path,default=Path(__file__).resolve().parents[2]/'dist/assets/m17')
    out=p.parse_args().out
    out.mkdir(parents=True,exist_ok=True)
    for name,bounds,full,small in CHARTS:
        for form,size in (('hd',full),('compact',small)):
            for kind,img in zip(('couleur','relief','rugosite'),surfaces(bounds,size,name)):
                img.save(out/f'vesper-paves-{name}-{kind}-{form}.webp',quality=90 if kind=='couleur' else 88,method=5)
