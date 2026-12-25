# solides19.py : sol, zone praticable, volumes de collision et carte du rivage de l'île, tirés de la géométrie Blender → dist/ile-solides.js
import sys,json,base64,numpy as np;sys.path.insert(0,'.')
from scipy import ndimage
import zones.cote as V
from zones.ile_relief import hauteur,couloir,rive
p=.1;X0,X1,Z0,Z1=-32.,32.,-130.,46.;W,H=int(round((X1-X0)/p)),int(round((Z1-Z0)/p));gx,gz=np.meshgrid(X0+(np.arange(W)+.5)*p,Z0+(np.arange(H)+.5)*p)
hx=np.arange(-54,54.01,.9);hz=np.arange(-140,96.01,.9);HX,HZ=np.meshgrid(hx,hz);HH=hauteur(HX,HZ)
from scipy.ndimage import map_coordinates
Y=map_coordinates(HH,[(gz+140)/.9,(gx+54)/.9],order=1);lo=np.full((H,W),9e9);hi=np.full((H,W),-9e9)
P,N,U,m,mt=V.geometrie();n=np.array([t['n'] for t in mt])[m];ex=np.isin(n,['therbe','tchemin','iroc','dallep','aig0','aig1','brin','brin2','herbe','corde','rouge_','blanc_','laiton'])|np.char.startswith(n.astype(str),'feuille')|(np.char.find(n.astype(str),'@vantail')>=0);P=P[~ex];mat=n[~ex]
E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
for a_,b_ in((0,.1),(.1,.4),(.4,1.6),(1.6,5),(5,99)):
    q=P[(E>a_)&(E<=b_)];nn=max(1,int(np.ceil(min(b_,30)/.07)));a,b=np.meshgrid(np.arange(nn+1)/nn,np.arange(nn+1)/nn);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,1500000//len(a))
    for i in range(0,len(q),pas):
        t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);u=np.floor((X[:,0]-X0)/p).astype(int);v=np.floor((X[:,2]-Z0)/p).astype(int);o=(u>=0)&(u<W)&(v>=0)&(v<H);X,u,v=X[o],u[o],v[o];h=X[:,1]-Y[v,u];o=(h>.22)&(h<2.3)
        np.minimum.at(lo,(v[o],u[o]),X[o,1]);np.maximum.at(hi,(v[o],u[o]),X[o,1])
pente=np.hypot(*np.gradient(ndimage.gaussian_filter(Y,3),p));bon=(pente<.95)&(couloir(gx,gz)<1.2)&(gz>-129)&(gz<44)&((gz>-122.6)|(np.abs(gx)<4.9))
l,_=ndimage.label(bon);bon=l==l[int((12-Z0)/p),int((0-X0)/p)];bon=ndimage.binary_fill_holes(bon);print('praticable m²',bon.sum()*p*p,'porte',bon[int((-124-Z0)/p),int(-X0/p)])
proche=ndimage.binary_dilation(bon,iterations=12);S=[]
def rects(k,mini):
    k=k.copy()
    while k.any():
        h_=np.zeros(k.shape[1],int);best=(0,)
        for v in range(k.shape[0]):
            h_=np.where(k[v],h_+1,0);pile=[]
            for u in range(len(h_)+1):
                c=h_[u] if u<len(h_) else 0;d=u
                while pile and pile[-1][1]>=c:
                    d,e=pile.pop();q=e*(u-d)
                    if q>best[0]: best=(q,v-e+1,v+1,d,u)
                pile.append((d,c))
        if best[0]<mini: break
        yield best[1:];k[best[1]:best[2],best[3]:best[4]]=False
occ=ndimage.binary_closing(hi>-1e9,iterations=2)&proche;occ=ndimage.binary_fill_holes(occ)&proche
# niveaux de hauteur séparés : un sac ne prend pas la taille du mur voisin
hr=np.where(hi>-1e9,hi-Y,0);hr=ndimage.maximum_filter(hr,3);cl=np.digitize(hr,[.6,1.0,1.5,2.05])
for c_ in range(5):
    l,_=ndimage.label(occ&(cl==c_),np.ones((3,3)))
    for i,s in enumerate(ndimage.find_objects(l)):
        k=l[s]==i+1
        if k.sum()<12: continue
        for a,b,c,d in rects(k,10):
            f=(slice(s[0].start+a,s[0].start+b),slice(s[1].start+c,s[1].start+d));q=hr[f];top=float(np.percentile(q,90));y=float(Y[f].min())
            if top<.32: continue
            top=5. if top>2.05 else top+float(Y[f].mean())-y;S.append([round(X0+(s[1].start+(c+d)/2)*p,2),round(Z0+(s[0].start+(a+b)/2)*p,2),round((d-c)*p/2,2),round((b-a)*p/2,2),round(y-.1,2),round(top+.1,2)])
print(len(S),'volumes')
b4=np.zeros((int((Z1-Z0)*4),int((X1-X0)*4)),bool)
for i in range(b4.shape[0]): b4[i]=bon[min(int((i+.5)*.25/p),H-1),((np.arange(b4.shape[1])+.5)*.25/p).astype(int)]
h=np.round(HH*100).clip(-32000,32000).astype('<i2');e=lambda a:base64.b64encode(a.tobytes()).decode()
t='// Île d’ORDRE : sol, zone praticable et volumes mesurés sur la géométrie Blender (tools/blender/ile/solides19.py). Ne pas modifier à la main.\n'
t+=f"const lire=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));\nconst H=new Int16Array(lire('{e(h)}').buffer),HN={len(hx)},HM={len(hz)};\nconst P=lire('{e(np.packbits(b4,axis=1,bitorder='little'))}'),PN={b4.shape[1]},PM={b4.shape[0]},PL={(b4.shape[1]+7)//8};\n"
t+="""// Même maille de 0,9 m que le terrain dessiné.
export function hauteurIle(x,z){
 const u=Math.min(HN-1.001,Math.max(0,(x+54)/.9)),v=Math.min(HM-1.001,Math.max(0,(z+140)/.9)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*HN+i;
 return ((H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+HN]*(1-a)+H[k+HN+1]*a)*b)/100;
}
export function praticable(x,z){const i=Math.floor((x+32)*4),j=Math.floor((z+130)*4);return i>=0&&j>=0&&i<PN&&j<PM&&!!(P[j*PL+(i>>3)]>>(i&7)&1);}
// [x, z, demi-largeur, demi-profondeur, bas, hauteur]
const V="""+json.dumps(S,separators=(',',':'))+""";
export const ILE_SOLIDES=Object.freeze(V.map(([x,z,hx,hz,y,height])=>Object.freeze({x,z,hx,hz,y,height,kind:'objet',surface:'concrete'})));
"""
open('/home/user/pink-war/dist/ile-solides.js','w').write(t);print(len(t)//1024,'Ko')
from PIL import Image
im=np.zeros((H,W,3),'u1');im[bon]=(70,110,70);im[occ]=(np.stack([90+cl*40,200-cl*30,90+cl*0],-1)).clip(0,255)[occ];Image.fromarray(im).resize((W,H)).save('vu/sol.png')
# rivage : 0..255 = −12 m..+3 m, 1200 m de côté
X,Z=np.meshgrid(-560+(np.arange(1024)+.5)*1200/1024,-840+(np.arange(1024)+.5)*1200/1024);d=np.clip((np.minimum(rive(X,Z),hauteur(X,Z)*3)+60)/72*255,0,255).astype('u1');Image.fromarray(d).save('/home/user/pink-war/dist/assets/m19-ile/rivage.webp',quality=88)
