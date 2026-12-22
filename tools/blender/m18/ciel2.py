import numpy as np
from PIL import Image
a=np.load('cuit/ciel.npy');h=a.shape[0];g=.55/np.median(a[:h//2]);a=a*g;l=a.mean(2,keepdims=True);t=l/(1+l/1.15)*1.4;f=np.clip((l-.9)/4,0,1)[...,0];f=f*f*(3-2*f);a=a/np.maximum(l,1e-6)*t*(1+f[...,None]*(np.array([1.04,.80,.56])-1));K=2.;s=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
im=Image.fromarray((np.clip(s(np.clip(a/K,0,1)),0,1)*255+.5).astype('u1'));D='../../../dist/assets/m18/';im.save(D+'ciel.webp',quality=92,method=6);im.resize((1024,512),Image.LANCZOS).save(D+'ciel-1k.webp',quality=92,method=6);print(a.max(),np.percentile(a[:h//2],[5,50,95]))
