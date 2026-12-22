# ciel.py hdr rot [L] → panorama du seul ciel, direction du point le plus lumineux (repère moteur)
import sys;sys.path.insert(0,'.')
from cuisson import *
h,rot,L=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);scene0();monde(h,1,rot);panorama((0,0,0),'cuit/ciel.exr',L,1);im=bpy.data.images.load(os.path.abspath('cuit/ciel.exr'));im.colorspace_settings.name='Non-Color';w,hh=im.size;a=np.empty(w*hh*4,'f4');im.pixels.foreach_get(a);a=a.reshape(hh,w,4)[::-1,:,:3];np.save('cuit/ciel.npy',a);l=a.mean(2);i=np.unravel_index(l.argmax(),l.shape);u=(i[1]+.5)/w;v=(i[0]+.5)/hh;t=(u-.5)*2*math.pi;e=(.5-v)*math.pi
print('CIEL max',l.max(),'moy',l[:hh//2].mean(),'élévation',round(math.degrees(e),1),'dir',round(math.cos(t)*math.cos(e),3),round(math.sin(e),3),round(math.sin(t)*math.cos(e),3))
