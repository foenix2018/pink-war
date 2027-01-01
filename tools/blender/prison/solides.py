"""Collisions du « Prix du choix » : on garde les cotes de circulation du manifeste v93, la roche est relevée sur la falaise modelée
et les objets ajoutés (bancs, casiers, table, colonne du quai) reçoivent leur volume.
Usage : solides.py <v93.json> <sortie.json>"""
import sys,json,numpy as np
from zones.falaise import champ,PAL
M=json.load(open(sys.argv[1]));V=[]
def occupe(x0,x1,z0,z1,y0,y1,pas,py):
    X=np.arange(x0+pas/2,x1,pas);Z=np.arange(z0+pas/2,z1,pas);Y=np.arange(y0+py/2,y1,py);x,y,z=np.meshgrid(X,Y,Z,indexing='ij');return X,Y,Z,champ(x.astype('f4'),y.astype('f4'),z.astype('f4'))>0
def boites(O,X,Y,Z,pas,py,nom):
    O=O.copy();L=[]
    for i,j,k in zip(*np.nonzero(O)):
        if not O[i,j,k]: continue
        a=i
        while a+1<O.shape[0] and O[a+1,j,k]: a+=1
        c=k
        while c+1<O.shape[2] and O[i:a+1,j,c+1].all(): c+=1
        b=j
        while b+1<O.shape[1] and O[i:a+1,b+1,k:c+1].all(): b+=1
        O[i:a+1,j:b+1,k:c+1]=False
        x0,x1,y0,y1,z0,z1=X[i]-pas/2,X[a]+pas/2,Y[j]-py/2,Y[b]+py/2,Z[k]-pas/2,Z[c]+pas/2
        L.append(dict(name=nom,x=round((x0+x1)/2,3),z=round((z0+z1)/2,3),hx=round((x1-x0)/2,3),hz=round((z1-z0)/2,3),y=round(float(y0),3),height=round(float(y1-y0),3),walkable=False))
    return L
# volumes à laisser libres : paliers, prises, arcs de grappin, vide du jetpack
pts=[]
def seg(a,b,r):
    a,b=np.array(a,float),np.array(b,float);n=max(2,int(np.linalg.norm(b-a)/.25));pts.extend([(*(a+(b-a)*t),r) for t in np.linspace(0,1,n)])
for l in M['ledges']: f,t=l['from'],l['land'];seg(f,[f[0],t[1],f[2]],.55);seg([f[0],t[1],f[2]],t,.55)
for g in M['grapples']:
    if g['name'].startswith('Grapple_Coast'): f,t=g['from'],g['land'];seg(f,[f[0],t[1]+.6,f[2]],.6);seg([f[0],t[1]+.6,f[2]],[t[0],t[1]+.6,t[2]],.6);seg([t[0],t[1]+.6,t[2]],t,.6);
for g in M['jetpackGaps']:
    f,t=g['from'],g['land']
    for h in(0,1,2): seg([f[0],f[1]+h,f[2]],[t[0],t[1]+h,t[2]],.8)
P=np.array(pts)
def libre(O,X,Y,Z,nom,pas,py_):
    x,y,z=np.meshgrid(X,Y,Z,indexing='ij');F=np.zeros_like(O)
    for px,py,pz,r in P: F|=(np.abs(x-px)<r+pas/2)&(np.abs(z-pz)<r+pas/2)&(y+py_/2>py+.02)&(y-py_/2<py+1.9)
    for i,(x0,x1,z0,z1,ya,yb) in enumerate(PAL):
        yy=ya+(yb-ya)*np.clip((z+pas/2+.7-152)/(z1-152),0,1) if i==7 else ya;F|=(x+pas/2>x0+.02)&(x-pas/2<x1-.02)&(z+pas/2>z0+.02)&(z-pas/2<z1-.02)&(y+py_/2>yy+.02)&(y-py_/2<yy+3.2)
    print(nom,'roche relevée',int(O.sum()),'cellules, retirées du passage',int((O&F).sum()));return O&~F
def pres(X,Y,Z,r,bas,haut):
    x,y,z=np.meshgrid(X,Y,Z,indexing='ij');F=np.zeros(x.shape,bool)
    for i,(x0,x1,z0,z1,ya,yb) in enumerate(PAL): F|=(x>x0-r)&(x<x1+r)&(z>z0-r)&(z<z1+r)&(y>min(ya,yb)-bas)&(y<max(ya,yb)+haut)
    for px,py,pz,_ in P[::6]: F|=(np.abs(x-px)<r*.6)&(np.abs(z-pz)<r*.6)&(np.abs(y-py)<haut*.6)
    return F
X,Y,Z,O=occupe(-18,20,152.5,232,-34.5,3,.5,1.);N=pres(X,Y,Z,2.2,1.2,3.4);roche=boites(libre(O&N,X,Y,Z,'proche',.5,1.),X,Y,Z,.5,1.,'CoastRock_Proche');print('proche',len(roche))
X,Y,Z,O=occupe(-36,36,152.5,234.5,-34.5,5.5,2,2);F=~pres(X,Y,Z,2.2+.6,2.2,4.4);loin=boites(libre(O&F,X,Y,Z,'loin',2,2),X,Y,Z,2,2,'CoastRock_Loin');print('loin',len(loin));roche+=loin
vieux=('CoastRock','CoastErosion_Q','HF_Fence_Rail')
S=[b for b in M['static'] if not b['name'].startswith(vieux)];print('anciens retirés',len(M['static'])-len(S),'roche',len(roche))
def B(n,x,z,hx,hz,y,h): S.append(dict(name=n,x=x,z=z,hx=hx,hz=hz,y=y,height=h,walkable=False))
for s in(-1,1): B('Service_Banc',s*3.35,-4.0,.24,1.7,0,.47);B('Service_Casiers',s*3.55,-8.75,.28,.88,0,1.95)
B('Technique_Table',-2.6,26.6,.55,.33,0,.78);B('Sas_Volant',2.95,-49,.16,.16,0,1.2)
M['static']=S+roche;M['layout']='prix-du-choix-2027-01';json.dump(M,open(sys.argv[2],'w'),separators=(',',':'));print('total',len(M['static']))
