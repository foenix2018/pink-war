import sys,os,numpy as np;sys.path.insert(0,'/home/user/pink-war/tools/blender/commun')
import textures_iphone as X
from PIL import Image
from multiprocessing import Pool
D='/home/user/pink-war/dist/assets/tenues/lite/'
def f(n):X.ecrire(D+n[:-5]+'.pwt.gz',np.array(Image.open(D+n).convert('RGBA'))[::-1],5,est_srgb=not n.endswith('-n.webp'));return n,os.path.getsize(D+n[:-5]+'.pwt.gz')//1024   # origine en haut, comme les uv des modèles
if __name__=='__main__':
    with Pool(3) as p:print(p.map(f,sorted(x for x in os.listdir(D) if x.endswith('.webp'))))
