"""Creuse l'entrée du hangar dans la falaise de la vallée d'essai (T-01 et Shaheen).
Décor, sol et collisions sont modifiés ensemble. Entrées : fichiers d'origine (dossier donné en argument), sorties : dist/.
python percer.py <dossier des originaux>            vallée des véhicules
python percer.py --vallee <dossier des originaux>   vallée à pied : vallee.bin.gz → vallee-hangar.bin.gz"""
import bpy,sys,gzip,json,struct,base64,re,numpy as np
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils import Vector
SRC=Path(sys.argv[-1]);DIST=Path(__file__).resolve().parents[3]/'dist'
X,Z=17.2,-1.0                                   # milieu et plan de la porte extérieure
APLAT=(8.4,26.0,-6.0,13.5)                      # tablier : sol ramené à zéro, assez long pour le Shaheen
VOLUMES=[(7.95,26.45,-2.0,7.55,-14.0,-.45),(3.6,41.6,-9.0,17.6,-96.0,-13.9),(7.6,47.3,-2.0,7.42,-15.2,-1.35)]   # entrée, cavité du hangar, grand hall
DEGAGE=(8.7,25.7,-1.4,14.5)                     # rien ne doit rester debout ici
AXE=(8.4,26.2,-1.4,20.5)                         # aucun arbre dans l'axe de sortie
lisse=lambda t:t*t*(3-2*t)
def poids(x,z):
    x0,x1,z0,z1=APLAT
    a=np.clip(1-np.maximum(x0-x,0)/3.0,0,1)*np.clip(1-np.maximum(x-x1,0)/4.5,0,1)*np.clip(1-np.maximum(z-z1,0)/9.0,0,1)
    return lisse(a)
def dedans(t,b,n=6):
    """triangle ayant au moins un point (échantillonné) dans la boîte"""
    r=np.zeros(len(t),bool)
    m=(t[:,:,0].max(1)>b[0])&(t[:,:,0].min(1)<b[1])&(t[:,:,1].max(1)>b[2])&(t[:,:,1].min(1)<b[3])&(t[:,:,2].max(1)>b[4])&(t[:,:,2].min(1)<b[5]);k=np.where(m)[0];q=t[k];s=np.zeros(len(k),bool)
    for i in range(n+1):
        for j in range(n+1-i):
            p=q[:,0]*(i/n)+q[:,1]*(j/n)+q[:,2]*((n-i-j)/n);s|=(p[:,0]>b[0])&(p[:,0]<b[1])&(p[:,1]>b[2])&(p[:,1]<b[3])&(p[:,2]>b[4])&(p[:,2]<b[5])
    r[k]=s;return r
def morceaux(V,I):
    """composantes connexes, sommets soudés par position : étiquette par triangle"""
    _,u=np.unique(V.round(4),axis=0,return_inverse=True);u=u.reshape(-1);T=u[I];p=np.arange(u.max()+1)
    while True:
        m=p[T].min(1);q=p.copy();np.minimum.at(q,T.reshape(-1),np.repeat(m,3));q=q[q]
        if (q==p).all():break
        p=q
    return p[T[:,0]]
# ---- grille
src=(SRC/'data0.js').read_text();G=json.loads(re.search(r'GRID=(\{.*?\})',src)[1]);w,h,st=G['w'],G['h'],G['step']
champ=lambda n:bytearray(base64.b64decode(re.search(r'export const '+n+r'="([^"]*)"',src)[1]))
H=np.frombuffer(bytes(champ('HEIGHTS')),np.int16).reshape(h,w).astype(float)*.01
gx=G['x0']+(np.arange(w)+.5)*st;gz=G['z0']+(np.arange(h)+.5)*st;GX,GZ=np.meshgrid(gx,gz)
def sol0(x,z):
    u=np.clip((x-G['x0'])/st-.5,0,w-1.001);v=np.clip((z-G['z0'])/st-.5,0,h-1.001);i=u.astype(int);k=v.astype(int);a=u-i;b=v-k
    return (H[k,i]*(1-a)+H[k,i+1]*a)*(1-b)+(H[k+1,i]*(1-a)+H[k+1,i+1]*a)*b
def baisse(x,z):
    g=sol0(x,z);return -poids(x,z)*np.where(g<-5,0,g)
# ---- décor cuit
bb=lambda V,I,c:{k:(V[I[c==k]].reshape(-1,3).min(0),V[I[c==k]].reshape(-1,3).max(0)) for k in np.unique(c)}
def pres(a,b,q,m=0):return a[0]<q[1]+m and b[0]>q[0]-m and a[2]<q[3]+m and b[2]>q[2]-m
def decorer(entree,sortie,sol=False):
    raw=bytearray(gzip.decompress(entree.read_bytes()));n=struct.unpack('<I',raw[4:8])[0];D=json.loads(raw[8:8+n]);base=8+n;corps=raw[base:]
    lo,ext=np.array(D['lo']),np.array(D['ext']);Z_=[];troncs=[];restants=[];retires=0
    for g in D['groups']:
        V=np.frombuffer(bytes(corps[g['p']:g['p']+g['nv']*6]),np.uint16).reshape(-1,3)/65535*ext+lo;I=np.frombuffer(bytes(corps[g['i']:g['i']+g['ni']*4]),np.uint32).reshape(-1,3).copy();Z_.append([g,V.copy(),I,morceaux(V,I)])
    for g,V,I,c in Z_:
        if g.get('role')=='ecorce':
            for k,(a,b) in bb(V,I,c).items():
                if b[1]-a[1]>2.5:(troncs if pres(a,b,AXE,.6) else restants).append(((a[0]+b[0])/2,(a[2]+b[2])/2))
    print('arbres retirés',[(round(x,1),round(z,1)) for x,z in troncs])
    # une branche suit le tronc le plus proche : ni feuillage orphelin, ni arbre voisin dégarni
    def coupe(x,z):
        d=lambda L:min((np.hypot(x-a,z-b) for a,b in L),default=99);k=d(troncs);return k<4.6 and k<d(restants)
    for q in Z_:
        g,V,I,c=q;garde=np.ones(len(I),bool)
        B=bb(V,I,c)
        for k,(a,b) in B.items():
            d=np.linalg.norm((b-a)[[0,2]]);cx,cz=(a[0]+b[0])/2,(a[2]+b[2])/2;arbre=g.get('role') in('ecorce','feuille') or (g.get('role')=='peint' and g.get('r')==1.0)
            if (d<7 and a[1]<6 and pres(a,b,DEGAGE)) or (arbre and coupe(cx,cz)):garde[c==k]=False
            elif sol and (d>=9 or g.get('role') in('roche','gravier','herbe')) and pres(a,b,(APLAT[0]-3,APLAT[1]+4.5,-1,APLAT[3]+9)):   # sol et chemin cuits dans le décor : ils suivent le tablier
                s=np.unique(I[c==k]);e=V[s,1]-sol0(V[s,0],V[s,2]);k_=(V[s,2]>-1.5)&(np.abs(e)<9);s=s[k_];e=np.abs(e[k_]);x_,z_=V[s,0],V[s,2];fin=(g.get('role')!='roche')&(x_>8.2)&(x_<26.2)&(z_<10);q_=poids(x_,z_)*np.where(fin,1,lisse(np.clip((4.5-e)/3.7,0,1)));V[s,1]=V[s,1]*(1-q_)-.05*q_
                if '-v' in sys.argv:print(g.get('role'),g.get('m',g.get('nom')),a.round(1),b.round(1),len(s))
            elif d<9 and pres(a,b,(APLAT[0]-3,APLAT[1]+4.5,-1,APLAT[3]+9)):
                s=np.unique(I[c==k]);V[s,1]+=baisse(V[s,0],V[s,2])
        for bo in VOLUMES:garde&=~dedans(V[I],bo)
        retires+=int((~garde).sum());I=I[garde];q[2]=I
        P=np.clip(np.round((V-lo)/ext*65535),0,65535).astype(np.uint16);corps[g['p']:g['p']+g['nv']*6]=P.tobytes();corps[g['i']:g['i']+g['ni']*4]=I.astype(np.uint32).tobytes()+bytes(g['ni']*4-I.size*4);g['ni']=int(I.size)
    D['groups']=[g for g in D['groups'] if g['ni']]
    t=json.dumps(D,separators=(',',':')).encode();t+=b' '*(n-len(t)) if len(t)<=n else b' '*(-len(t)%4)
    sortie.write_bytes(gzip.compress(bytes(raw[:4])+struct.pack('<I',len(t))+t+bytes(corps),9,mtime=0))
    return Z_,troncs,retires
if '--vallee' in sys.argv:                       # la vallée de l'histoire (vallee.html) : même entrée, même porte
    decorer(DIST/'assets/vallee/vallee.bin.gz',DIST/'assets/vallee/vallee-hangar.bin.gz',True);raise SystemExit
Z_,troncs,retires=decorer(SRC/'orig-t01-vallee-libre-base.bin.gz',DIST/'assets/vallee/t01-vallee-libre-base.bin.gz')
# ---- relief : sol naturel et affleurements
r=gzip.decompress((SRC/'orig-t01-vallee-libre.glb.gz').read_bytes());n=struct.unpack('<I',r[12:16])[0];J=json.loads(r[20:20+n]);bi=bytearray(r[28+n:]);R=[]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    assert 'byteStride' not in v or v['byteStride']==k*t().itemsize;return np.frombuffer(bytes(bi[o:o+a['count']*k*t().itemsize]),t).reshape(-1,k).copy(),o,a
for m in J['meshes']:
    for p in m['primitives']:
        V,oV,aV=acc(p['attributes']['POSITION']);N,oN,_=acc(p['attributes']['NORMAL']);I,oI,aI=acc(p['indices']);I=I.reshape(-1,3);sol=m['name'].startswith('Sol')
        if sol:
            dy=baisse(V[:,0],V[:,2]);V[:,1]+=dy;t=V[I];f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);u,inv=np.unique(V.round(3),axis=0,return_inverse=True);inv=inv.reshape(-1);S=np.zeros((len(u),3))
            for k in range(3):np.add.at(S,inv[I[:,k]],f)
            S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-9;z=np.abs(dy)>.004;N[z]=S[inv[z]];garde=np.ones(len(I),bool)
            c=t.mean(1);garde&=~((c[:,0]>8.3)&(c[:,0]<26.1)&(c[:,2]<-.8)&(c[:,2]>-15)&(c[:,1]<7));garde&=~dedans(t,VOLUMES[1]);garde&=~dedans(t,VOLUMES[2])
        else:
            c=morceaux(V,I);garde=np.ones(len(I),bool)
            for k,(a,b) in bb(V,I,c).items():
                if pres(a,b,DEGAGE,.2):garde[c==k]=False
                elif pres(a,b,(APLAT[0]-3,APLAT[1]+4.5,-1,APLAT[3]+9)):s=np.unique(I[c==k]);V[s,1]+=baisse(V[s,0],V[s,2])
        retires+=int((~garde).sum());I=I[garde];R.append((V,I));bi[oV:oV+V.size*4]=V.astype(np.float32).tobytes();bi[oN:oN+N.size*4]=N.astype(np.float32).tobytes();i=I.reshape(-1).astype({5123:np.uint16,5125:np.uint32}[aI['componentType']]).tobytes();bi[oI:oI+len(i)]=i;aI['count']=int(I.size);aV['min']=V.min(0).tolist();aV['max']=V.max(0).tolist()
t=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();t+=b' '*(-len(t)%4);(DIST/'assets/vallee/t01-vallee-libre.glb.gz').write_bytes(gzip.compress(b'glTF'+struct.pack('<II',2,28+len(t)+len(bi))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(bi))+b'BIN\0'+bytes(bi),9,mtime=0))
# ---- collisions : le sol suit, les cellules des objets retirés sont remesurées dans le décor restant
W=np.where(H<-5,H,H+baisse(GX,GZ))
P=np.concatenate([V[I] for _,V,I,_ in Z_]+[V[I] for V,I in R[1:]]).reshape(-1,3);arbre=BVHTree.FromPolygons([tuple(v) for v in P],[(i,i+1,i+2) for i in range(0,len(P),3)])
hi=np.frombuffer(bytes(champ('HIGH')),np.uint8).reshape(h,w).copy();su=np.frombuffer(bytes(champ('SUPPORT')),np.uint8).reshape(h,w).copy();va=np.unpackbits(np.frombuffer(bytes(champ('VALID')),np.uint8),bitorder='little')[:w*h].reshape(h,w).copy();dr=np.unpackbits(np.frombuffer(bytes(champ('DRY')),np.uint8),bitorder='little')[:w*h].reshape(h,w).copy()
zone=((GX>APLAT[0]-3)&(GX<APLAT[1]+4.5)&(GZ<APLAT[3]+9));zone|=np.any([np.hypot(GX-x,GZ-z)<2.6 for x,z in troncs],0) if troncs else False
for k,i in zip(*np.where(zone)):
    x,z=GX[k,i],GZ[k,i];g=W[k,i]
    if 7.6<x<26.8 and z<-.55:va[k,i]=0;hi[k,i]=80;su[k,i]=0;continue          # massif de l'entrée (toit à 8 m)
    if 8.7<x<25.7 and z<8:va[k,i]=1;hi[k,i]=0;su[k,i]=0;dr[k,i]=1;W[k,i]=0;continue   # tablier
    haut=0
    for a,b in((0,0),(.1,.1),(-.1,.1),(.1,-.1),(-.1,-.1)):
        q=arbre.ray_cast(Vector((x+a,g+2.6,z+b)),Vector((0,-1,0)),2.6)
        if q[0]:haut=max(haut,q[0].y-g)
    avant=hi[k,i]*.1
    if haut<.12:hi[k,i]=0;su[k,i]=0;va[k,i]=1 if g<6.2 and x<30 else va[k,i]
    elif haut<=.58:su[k,i]=min(255,round(haut*100));hi[k,i]=round(haut*10);va[k,i]=1
    else:va[k,i]=0;hi[k,i]=max(int(round(haut*10)),min(int(hi[k,i]),250))
# le talus taillé à droite reste praticable seulement où un engin tient
py,px=np.gradient(W,st);raide=np.hypot(px,py)>.85;va[zone&raide]=0
sortie=dict(HEIGHTS=np.round(W*100).astype(np.int16).tobytes(),SUPPORT=su.tobytes(),VALID=np.packbits(va.reshape(-1),bitorder='little').tobytes(),HIGH=hi.tobytes(),DRY=np.packbits(dr.reshape(-1),bitorder='little').tobytes())
for k,v in sortie.items():src=re.sub(r'(export const '+k+r'=")[^"]*"',lambda m:m[1]+base64.b64encode(v).decode()+'"',src)
(DIST/'t01-vallee-data.js').write_text(src);print('triangles retirés',retires,'cellules',int(zone.sum()),'praticable',float(va.sum()*st*st))
