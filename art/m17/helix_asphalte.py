"""Maps procédurales périodiques de l'enrobé vers HELIX ; aucun apport externe."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
N=512
rng=np.random.default_rng(17939)
def noise(n):
    field=Image.fromarray(rng.integers(0,256,(n,n),dtype=np.uint8))
    square=Image.new('L',(n*3,n*3))
    for j in range(3):
        for i in range(3):
            square.paste(field,(n*i,n*j))
    return np.asarray(square.resize((N*3,N*3),Image.Resampling.BICUBIC).crop((N,N,2*N,2*N)),dtype=np.float32)/255
coarse=noise(19);middle=noise(93);grain=rng.uniform(0,1,(N,N))
y,x=np.indices((N,N),dtype=np.float32)*2*np.pi/N
vein=np.sin(x*3+np.sin(y*2+.6)*.67+(middle-.5)*.51)
crack=np.clip(1-np.abs(vein)*19,0,1)*np.clip((coarse-.34)*2.5,0,.92)
chips=np.maximum(0,(grain-.83)*5.88)*(.54+middle*.46)
tone=(93+27*(middle-.5)+27*(coarse-.5)+27*chips-37*crack).clip(26,153)
colour=np.stack((tone*.97,tone,tone*1.03),2).astype('uint8')
rough=(150+77*(coarse-.16)+29*middle-39*crack-31*chips).clip(73,245)
height=grain*.13+middle*.23+coarse*.06-crack*.22+chips*.12
gx=(np.roll(height,-1,1)-np.roll(height,1,1))*1.18
gy=(np.roll(height,1,0)-np.roll(height,-1,0))*1.18
size=np.sqrt(1+gx*gx+gy*gy)
normal=((np.stack((-gx/size,gy/size,1/size),2)+1)*127.5).clip(0,255).astype('uint8')
dest=Path(__file__).resolve().parents[2]/'dist/assets/m17'
for key,arr,quality in (('diff',colour,83),('nor',normal,77),('rough',rough.astype('uint8'),75)):
    Image.fromarray(arr).save(dest/f'helix-asphalte_{key}_512.jpg',quality=quality,optimize=True)
