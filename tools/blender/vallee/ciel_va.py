# ciel.webp : le panorama des montagnes et de Vesper, développé pour le jeu
import sys;sys.path.insert(0,'.');sys.argv=['x']
import numpy as np;from PIL import Image
im=Image.open('monts.png').convert('RGB');D='/home/user/pink-war/dist/assets/vallee/'
a=np.asarray(im,float);a=a+np.random.default_rng(3).normal(0,1.0,a.shape[:2])[...,None];im=Image.fromarray(np.clip(a,0,255).astype('u1'))
im.save(D+'ciel.webp',quality=86,method=6);im.resize((2048,1024),Image.LANCZOS).save(D+'ciel-m.webp',quality=86,method=6);print(im.size)
