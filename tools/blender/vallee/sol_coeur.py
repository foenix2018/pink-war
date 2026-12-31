# sol_coeur.py : hauteur du sol, passage et volumes du cœur de la vallée TEL QU'AFFICHÉ (vallee-coeur.*) → dist/i3-coeur.js
# La vallée à pied d'origine (vallee-solides.js) a un autre relief : jusqu'à 90 cm d'écart.   python sol_coeur.py
import gzip,json,struct,base64,numpy as np
from pathlib import Path
from scipy import ndimage
D=Path(__file__).resolve().parents[3]/'dist';p=.1;X0,X1,Z0,Z1=-30.,30.,-10.,50.;W,H=int(round((X1-X0)/p)),int(round((Z1-Z0)/p))
def raster(P,haut,bas=None):
    """hauteur maximale (et minimale) des triangles vus de dessus, par points assez serrés"""
    E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
    for a_,b_ in((0,.1),(.1,.4),(.4,1.6),(1.6,5),(5,99)):
        q=P[(E>a_)&(E<=b_)];n=max(1,int(np.ceil(min(b_,20)/.06)));a,b=np.meshgrid(np.arange(n+1)/n,np.arange(n+1)/n);k=a+b<=1.0001;a,b=a[k],b[k];pas=max(1,1500000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);u=np.floor((X[:,0]-X0)/p).astype(int);v=np.floor((X[:,2]-Z0)/p).astype(int);o=(u>=0)&(u<W)&(v>=0)&(v<H)
            if bas is None:np.maximum.at(haut,(v[o],u[o]),X[o,1])
            else:
                s=Y[v[o],u[o]];c=(X[o,1]>s+.30)&(X[o,1]<s+1.75);np.maximum.at(haut,(v[o][c],u[o][c]),X[o,1][c]);np.minimum.at(bas,(v[o][c],u[o][c]),X[o,1][c])
# ---- sol naturel
r=gzip.decompress((D/'assets/vallee/vallee-coeur.glb.gz').read_bytes());n=struct.unpack('<I',r[12:16])[0];J=json.loads(r[20:20+n]);B=r[28+n:];CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4',5122:'<i2',5120:'i1'};NB={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i];b=J['bufferViews'][a['bufferView']];c=NB[a['type']];d=np.dtype(CT[a['componentType']]);o=b.get('byteOffset',0)+a.get('byteOffset',0);s=b.get('byteStride') or c*d.itemsize
    return np.ndarray((a['count'],c),d,B,o,(s,d.itemsize)).copy()
def maille(nom):
    N=next(x for x in J['nodes'] if x['name'].startswith(nom));assert not {'scale','rotation','translation','matrix'}&set(N);return np.concatenate([acc(q['attributes']['POSITION']).astype('f8')[acc(q['indices']).reshape(-1,3)] for q in J['meshes'][N['mesh']]['primitives']])
Y=np.full((H,W),-1e9);raster(maille('Sol naturel'),Y);vide=Y<-1e8;print('sans sol naturel m²',vide.sum()*p*p)
R=np.full((H,W),-1e9);raster(maille('Affleurements'),R)
# dalles et sols construits comblent les vides du sol naturel
r=gzip.decompress((D/'assets/vallee/vallee-coeur.bin.gz').read_bytes());n=struct.unpack('<I',r[4:8])[0];J2=json.loads(r[8:8+n]);lo,ext=np.array(J2['lo']),np.array(J2['ext']);G=[]
for g in J2['groups']:
    V=np.frombuffer(r,'<u2',g['nv']*3,8+n+g['p']).reshape(-1,3)/65535*ext+lo;G.append((g.get('t'),g.get('role'),V[np.frombuffer(r,'<u4',g['ni'],8+n+g['i']).reshape(-1,3)]))
dur=np.full((H,W),-1e9)
for t,ro,P in G:
    nn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);k=(np.abs(nn[:,1])>.9)&(P[:,:,1].max(1)<.28)&(P[:,:,1].min(1)>-.4);raster(P[k],dur)
Y=np.where(vide,np.where(dur>-1e8,dur,np.nan),np.maximum(Y,np.where((dur>Y)&(dur<Y+.3),dur,Y)))
trou=np.isnan(Y);i=ndimage.distance_transform_edt(trou,return_indices=True)[1];Y=Y[tuple(i)];print('comblé au plus proche m²',trou.sum()*p*p)
# ---- obstacles : tout ce qui dépasse entre 30 cm et 1,75 m, feuillage à part
hi=np.full((H,W),-1e9);bas=np.full((H,W),1e9);roc=np.full((H,W),-1e9);rb=np.full((H,W),1e9);DOUX=('feuille','herbe','brin','filet','corde','aiguille','eau')
print({ro or t:len(P) for t,ro,P in G})
fin=np.full((H,W),-1e9);fb=np.full((H,W),1e9)                                      # « peint » mêle brins d'herbe, rameaux bas et vrais objets : seul ce qui est massif arrête
for t,ro,P in G:
    nom=(ro or '')+' '+(t or '')
    if any(d in nom for d in DOUX):continue
    raster(P,*((roc,rb) if 'roche' in nom else (fin,fb) if 'peint' in nom else (hi,bas)))
ec=np.full((H,W),-1e9);[raster(P,ec,np.full((H,W),1e9)) for t,ro,P in G if ro=='ecorce'];loin=ndimage.distance_transform_edt(ec<-1e8)*p>2.7       # les rameaux n'arrêtent ni balle ni pas
m=ndimage.binary_opening(fin>-1e8,np.ones((3,3)))&loin;l,_=ndimage.label(m);t_=np.bincount(l.ravel());m&=t_[l]>=16;hi=np.where(m,np.maximum(hi,fin),hi)
np.maximum(roc,np.where(R>Y+.30,R,-1e9),out=roc)
ro=ndimage.binary_opening(roc>-1e8,iterations=1);ob=hi>-1e8
pente=np.hypot(*np.gradient(ndimage.gaussian_filter(Y,2),p));bon=(pente<.95)&~ndimage.binary_dilation(ro|ob,iterations=2);gz=Z0+(np.arange(H)+.5)*p
l,_=ndimage.label(bon);bon=l==l[int((40-Z0)/p),int((2-X0)/p)];print('praticable m²',bon.sum()*p*p,'devant la grotte',bon[int((-5-Z0)/p),int((1.2-X0)/p)])
proche=ndimage.binary_dilation(bon,iterations=14);S=[]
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
                    if q>best[0]:best=(q,v-e+1,v+1,d,u)
                pile.append((d,c))
        if best[0]<mini:break
        yield best[1:];k[best[1]:best[2],best[3]:best[4]]=False
def poser(m,haut,mini,genre):
    l,_=ndimage.label(m,np.ones((3,3)))
    for i,s in enumerate(ndimage.find_objects(l)):
        k=l[s]==i+1
        if k.sum()<mini:continue
        for a,b,c,d in rects(k,mini):
            f=(slice(s[0].start+a,s[0].start+b),slice(s[1].start+c,s[1].start+d));y=float(Y[f].min());q=haut[f][haut[f]>-1e8]
            if not len(q):continue
            top=float(np.percentile(q,90));sol=float(np.median(Y[f]));top=y+4.2 if top>sol+1.55 else top;S.append([round(X0+(s[1].start+(c+d)/2)*p,2),round(Z0+(s[0].start+(a+b)/2)*p,2),round((d-c)*p/2,2),round((b-a)*p/2,2),round(y-.1,2),round(top-y+.1,2),genre])
poser(ndimage.binary_closing(ob,iterations=2)&proche&~ro,hi,4,1);no=len(S);c2=(ro&proche)[:H//2*2,:W//2*2].reshape(H//2,2,W//2,2).any((1,3));poser(np.kron(c2,np.ones((2,2),bool)),roc,8,0);print(no,'objets',len(S)-no,'roches')
hx=np.arange(X0,X1+.01,.5);hz=np.arange(Z0,Z1+.01,.5);HX,HZ=np.meshgrid(hx,hz);h=np.round(ndimage.map_coordinates(ndimage.gaussian_filter(Y,1),[(HZ-Z0)/p-.5,(HX-X0)/p-.5],order=1,mode='nearest')*100).astype('<i2')
w4=np.stack([bon[min(int((i+.5)*.25/p),H-1),((np.arange(int((X1-X0)*4))+.5)*.25/p).astype(int)] for i in range(int((Z1-Z0)*4))]);e=lambda a:base64.b64encode(a.tobytes()).decode()
t=f"""// Interlude III : sol, passage et volumes du cœur de la vallée, mesurés sur le décor affiché (tools/blender/vallee/sol_coeur.py). Ne pas modifier à la main.
const lire=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const H=new Int16Array(lire('{e(h)}').buffer),X0={X0:g},Z0={Z0:g},HN={len(hx)},HM={len(hz)};
const P=lire('{e(np.packbits(w4,axis=1,bitorder='little'))}'),PN={w4.shape[1]},PM={w4.shape[0]},PL={(w4.shape[1]+7)//8};
export function hauteurCoeur(x,z){{
 const u=Math.min(HN-1.001,Math.max(0,(x-X0)*2)),v=Math.min(HM-1.001,Math.max(0,(z-Z0)*2)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*HN+i;
 return ((H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+HN]*(1-a)+H[k+HN+1]*a)*b)/100;
}}
export function libreCoeur(x,z){{const i=Math.floor((x-X0)*4),j=Math.floor((z-Z0)*4);return i>=0&&j>=0&&i<PN&&j<PM&&!!(P[j*PL+(i>>3)]>>(i&7)&1);}}
// [x, z, demi-largeur, demi-profondeur, bas, hauteur, 1 = objet / 0 = roche]
const V={json.dumps(S,separators=(',',':'))};
export const COEUR_SOLIDES=Object.freeze(V.map(([x,z,hx,hz,y,height,o])=>Object.freeze({{x,z,hx,hz,y,height,kind:o?'objet':'roche',surface:o?'wood':'stone'}})));
"""
(D/'i3-coeur.js').write_text(t);print(len(t)//1024,'Ko')
if __name__=='__main__':
    import sys
    if len(sys.argv)>1:
        from PIL import Image
        im=np.zeros((H,W,3),'u1');im[bon]=(70,110,70);im[ro]=(120,90,70);im[ob]=(200,200,90);Image.fromarray(im[::-1]).save(sys.argv[1])
