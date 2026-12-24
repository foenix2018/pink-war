# langue de suie : noire à la base, déchirée et fondue vers le haut (transparence)
import numpy as np
from PIL import Image,ImageFilter
rg=np.random.default_rng(5);W=H=512
def bruit(n,g):
    a=Image.fromarray((np.random.default_rng(g).random((n*2,n))*255).astype('u1')).resize((W,H),Image.BICUBIC);return np.asarray(a,float)/255
u=(np.arange(W)/W-.5)[None,:]*2;v=1-np.arange(H)[:,None]/H          # v=0 en bas
b=.55*bruit(6,1)+.3*bruit(14,2)+.15*bruit(40,3)
larg=.62+.30*np.sin(np.pi*np.clip(v*1.1,0,1))*(.6+.8*b);a=np.clip((larg-abs(u))/.34,0,1)*np.clip((1.02-v)/.85,0,1)**1.15*np.clip(v/.05,0,1)*(.55+.75*b)
a=np.clip(a,0,.90);im=np.zeros((H,W,4),'u1');im[...,0:3]=(15,13,12);im[...,3]=(a*255).astype('u1');Image.fromarray(im).filter(ImageFilter.GaussianBlur(1.2)).save('img/suie.png')
