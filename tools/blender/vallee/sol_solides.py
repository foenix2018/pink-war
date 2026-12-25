# sol_solides.py : hauteur du sol, zone praticable et volumes de collision de la vallée, tirés de la géométrie → dist/vallee-solides.js
import sys,json,base64,numpy as np;sys.path.insert(0,'.')
from scipy import ndimage
import zones.vallee as V,zones.antre as A
from zones.relief import sol,demi,bord
p=.1;X0,X1,Z0,Z1=-22.,30.,-36.,62.;W,H=int((X1-X0)/p),int((Z1-Z0)/p);gx,gz=np.meshgrid(X0+(np.arange(W)+.5)*p,Z0+(np.arange(H)+.5)*p)
Y=np.where(gz<-9.6,0,sol(gx,gz));lo=np.full((H,W),9e9);hi=np.full((H,W),-9e9);ro=np.zeros((H,W),bool)
def raster(P,cible):
    E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
    for a_,b_ in((0,.1),(.1,.4),(.4,1.6),(1.6,5),(5,99)):
        q=P[(E>a_)&(E<=b_)];n=max(1,int(np.ceil(min(b_,14)/.07)));a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,1500000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);u=((X[:,0]-X0)/p).astype(int);v=((X[:,2]-Z0)/p).astype(int);o=(X[:,0]>X0)&(u<W)&(X[:,2]>Z0)&(v<H);X,u,v=X[o],u[o],v[o];h=X[:,1]-Y[v,u];o=(h>.28)&(h<1.80)
            if cible=='r': ro[v[o],u[o]]=True
            else: np.minimum.at(lo,(v[o],u[o]),X[o,1]);np.maximum.at(hi,(v[o],u[o]),X[o,1])
for C in(V,A):
    P,N,U,m,mt=C.geometrie();n=np.array([t['n'] for t in mt])[m];ex=np.isin(n,['therbe','tchemin','trocher','sols','aig0','aig1','brin','brin2','herbe','corde','rouillev' if 0 else 'x_','filet'])|np.char.startswith(n.astype(str),'feuille')|np.char.startswith(n.astype(str),'camo');r=np.isin(n,['paroi','parois']);raster(P[r],'r');raster(P[~r&~ex],'o')
pente=np.hypot(*np.gradient(ndimage.gaussian_filter(Y,2),p));ouv=(gz<-6)&(np.abs(gx-1.2)<2.6)
bon=((pente<.85)|(gz<0))&~ro&(gz<58.4)&(gz>-35.3)&((gz<-9)|(np.abs(gx)<demi(gz)+3.5)|(gx>0)&(gz>46))&(gx<23.6)&((gz>-26.4)|(np.abs(gx-1.2)<2.05))&np.where(gz>-7.2,gz>bord(gx)-.4,np.abs(gx-np.where(gz<-26.2,1.2,A.AX(np.minimum(gz,-10))))<3.5)
l,_=ndimage.label(bon);bon=l==l[int((38-Z0)/p),int((1.2-X0)/p)];bon=ndimage.binary_fill_holes(bon)&~ro;print('praticable m²',bon.sum()*p*p,'sas atteint',bon[int((-34-Z0)/p),int((1.2-X0)/p)])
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
def poser(l,mini,genre):
    for i,s in enumerate(ndimage.find_objects(l)):
        k=l[s]==i+1
        if k.sum()<mini: continue
        for a,b,c,d in rects(k,mini):
            f=(slice(s[0].start+a,s[0].start+b),slice(s[1].start+c,s[1].start+d));x=X0+(s[1].start+(c+d)/2)*p;z=Z0+(s[0].start+(a+b)/2)*p;y=float(Y[f].min())
            if genre=='roche': bas,h=y-.2,4.5
            else:
                q=hi[f][hi[f]>-1e9];bas=float(lo[f][lo[f]<1e9].min());bas=y if bas<y+.6 else bas;top=float(np.percentile(q,95));top=4+y if top>y+1.7 else top;h=top-bas
            if h>.2: S.append([round(x,2),round(z,2),round((d-c)*p/2,2),round((b-a)*p/2,2),round(bas,2),round(h,2),0 if genre=='roche' else 1])
l,_=ndimage.label(ndimage.binary_closing(hi>-1e9,iterations=2)&proche&~ro,np.ones((3,3)));poser(l,5,'objet');no=len(S)
# paroi : seulement la lisière, en cases de 20 cm
c2=(ro&proche)[:H//2*2,:W//2*2].reshape(H//2,2,W//2,2).any((1,3));r2=np.kron(c2,np.ones((2,2),bool));r2=np.pad(r2,((0,H-r2.shape[0]),(0,W-r2.shape[1])));l,_=ndimage.label(r2);poser(l,8,'roche');print(no,'objets',len(S)-no,'roches')
# grilles : hauteur au demi-mètre (cm, i16) ; praticable au quart de mètre (bits)
hx=np.arange(X0,X1+.01,.5);hz=np.arange(-10,62.01,.5);HX,HZ=np.meshgrid(hx,hz);h=np.round(sol(HX,HZ)*100).clip(-32000,32000).astype('<i2')
b5=bon[:H//5*5,:W//5*5]
q=ndimage.zoom(bon.astype(float),(1,1));w4=np.zeros((int((Z1-Z0)*4),int((X1-X0)*4)),bool)
for i in range(w4.shape[0]):
    v=int((i+.5)*.25/p);w4[i]=bon[min(v,H-1),((np.arange(w4.shape[1])+.5)*.25/p).astype(int)]
e=lambda a:base64.b64encode(a.tobytes()).decode()
t='// Vallée de la planque : sol, zone praticable et volumes mesurés sur la géométrie Blender (tools/blender/vallee/sol_solides.py). Ne pas modifier à la main.\n'
t+=f"const lire=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));\nconst H=new Int16Array(lire('{e(h)}').buffer),HX={X0},HZ=-10,HN={len(hx)},HM={len(hz)};\nconst P=lire('{e(np.packbits(w4,axis=1,bitorder='little'))}'),PX={X0},PZ={Z0},PN={w4.shape[1]},PM={w4.shape[0]},PL={(w4.shape[1]+7)//8};\n"
t+="""export function hauteurVallee(x,z){
 if(z<-9.6)return 0;
 const u=Math.min(HN-1.001,Math.max(0,(x-HX)*2)),v=Math.min(HM-1.001,Math.max(0,(z-HZ)*2)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*HN+i;
 return ((H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+HN]*(1-a)+H[k+HN+1]*a)*b)/100;
}
export function praticable(x,z){const i=Math.floor((x-PX)*4),j=Math.floor((z-PZ)*4);return i>=0&&j>=0&&i<PN&&j<PM&&!!(P[j*PL+(i>>3)]>>(i&7)&1);}
// [x, z, demi-largeur, demi-profondeur, bas, hauteur, 1 = objet / 0 = roche]
const V="""+json.dumps(S,separators=(',',':'))+""";
export const VALLEE_SOLIDES=Object.freeze(V.map(([x,z,hx,hz,y,height,o])=>Object.freeze({x,z,hx,hz,y,height,kind:o?'objet':'roche',surface:o?'metal':'stone'})));
"""
open('/home/user/pink-war/dist/vallee-solides.js','w').write(t);print(len(t)//1024,'Ko')
from PIL import Image
im=np.zeros((H,W,3),'u1');im[bon]=(70,110,70);im[ro]=(120,90,70);im[hi>-1e9]=(200,200,90)
Image.fromarray(im[::-1]).save('vu/plan.png')
