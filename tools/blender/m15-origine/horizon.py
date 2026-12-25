"""Chaîne glaciaire lointaine réelle en 3D. Panorama hors-jeu dérivé de cette surface; aucun sommet ajouté au rendu du jeu."""
from mathutils import noise as ns
import numpy as np
W,R=1280,115;radii=np.linspace(368,2170,R);angles=np.arange(W)*2*pi/W;rot=-.67;vx=-np.cos(angles)*cos(rot)-np.sin(angles)*sin(rot);vz=np.cos(angles)*sin(rot)-np.sin(angles)*cos(rot)
def ridgeHeight(x,z,r):
 # Folded ice-carved massifs and an intermediate shoulder, with separate ridges above and below the passes.
 n=ns.noise;v=Vector
 warp=n(v((x*.0014,z*.0014,12.1)));t=n(v((x*.0021+warp*.45,z*.0021,2.7)))
 wave=.5+t*.5;rib=1-abs(n(v((x*.0056+warp*.45,z*.0037,8.7))));minor=n(v((x*.011,z*.014+warp*.14,3.6)));fine=n(v((x*.035,z*.028,2.4)))
 envelope=min(1,max(0,(r-368)/590));mid=math.exp(-((r-820)/290)**2);far=math.exp(-((r-1460)/520)**2)
 return -20+envelope*(130+far*(165+405*wave)+mid*(67+185*wave)+172*(rib**3)+29*minor+9*fine)+37*mid*wave
H=np.array([[ridgeHeight(float(r*vx[i]),float(r*vz[i]),r) for i in range(W)] for r in radii],np.float32)
# Genuine metric relief model. Authoring master stores faces and vertex colours; only its projection is shipped.
X=radii[:,None]*vx;Z=radii[:,None]*vz;P=np.stack((X,H,Z),axis=2);dr=np.gradient(P,axis=0);dt=np.roll(P,-1,axis=1)-np.roll(P,1,axis=1);N=np.cross(dt,dr);N/=np.maximum(1e-8,np.linalg.norm(N,axis=2)[...,None]);N*=np.where(N[:,:,1:2]<0,-1.,1.)
sun=np.array([-.65,.53,-.54]);sun/=np.linalg.norm(sun);irr=np.clip(N@sun,0,1)
striation=.5+.5*np.sin(H*.46+X*.031+Z*.018+2.4*np.sin(Z*.021));wind=np.clip((N[:,:,1]-.39)*2.8+.15*striation+(H-310)/255,0,1)
c=np.array([68,77,88])+(irr[:,:,None]*np.array([98,89,75]))+striation[:,:,None]*np.array([13,12,10]);snow=np.array([127,149,173])+irr[:,:,None]*np.array([106,83,60]);c=c*(1-wind[:,:,None])+snow*wind[:,:,None];fog=np.clip(.15+(radii[:,None]-368)/1850*.37,0,1)[:,:,None];c=c*(1-fog)+np.array([151,158,179])*fog
np.savez_compressed(str(master.parent/'work'/'horizon.npz'),r=radii,H=H,c=np.uint8(np.clip(c,0,255)))
def makeRelief():
 # Editable LOD in .blend; samples for the panorama retained by the reproducible high resolution process.
 cols=list(range(0,W,4));rows=list(range(0,R,2));verts=[(float(X[j,i]),-float(Z[j,i]),float(H[j,i])) for j in rows for i in cols];m=len(cols);polys=[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(len(rows)-1) for i in range(m)];me=bpy.data.meshes.new('Chaîne glaciaire / plissements et arêtes');me.from_pydata(verts,[],polys);me.update();at=me.color_attributes.new(name='Surface glaciaire',type='BYTE_COLOR',domain='POINT');at.data.foreach_set('color_srgb',np.array([[*([q/255 for q in c[j,i]]),1.] for j in rows for i in cols],dtype=np.float32).reshape(-1));ob=bpy.data.objects.new('Fond de massif / relief pour projection du ciel',me);ref.objects.link(ob)
makeRelief()
