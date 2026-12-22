import numpy as np
from prep import *
from kit import Kit
HDR='hdr/belfast_sunset_puresky.hdr';ROT=1.9;SOL=(-.70,.46,.55);SOLC=(1,.70,.46)
def palette(k):
    M=k.mat
    for a in '''joint 1d1d1c peint .8;charp 47535a metal .5 .25;sombre 1f2426 metal .55 .25;soub 3b4644 metal .55;bois 8a6a48 bois .6;boisf 5a4029 bois .5;jaune c08a1c metal .42;acier 8f979a metal .32 .75;galva 9aa2a3 metal .4 .75;blanc cfccc2 metal .45;ivoire d8d5c8 metal .4;rouge 8e1c16 metal .38;noir 151718 peint .55;cable 1a1c20 peint .5;cuivre 9a6a48 metal .35 .75;peinture b48b26 peint .6;gris 6d7579 metal .5 .25;clair b3b0a2 platre .8;vert 2f6f4c metal .5;bleu 2f4a68 metal .5;papier d9d4c4 peint .9;kraft a88a60 peint .85;carton b9ac90 peint .9;cartonf 8f8064 peint .9;laiton a8854a metal .35 .75;tissu 5a5f5c peint .95;drap c9c6bc peint .95'''.split(';'):
        n,c,r,*v=a.split();M(n,c,r,float(v[0]),float(v[1]) if len(v)>1 else 0.)
    M('verre','cfe0e6','verre',.1,verre=1,o=.16)
    for n,c,e in(('chaud','ffdcb0',30),('froid','dcf0ff',26),('neutre','fff0dc',24),('ecran','7fb6d6',1.2),('vVert','5dff9a',3),('vRouge','ff5a4a',3),('ambre','ffb04a',4)): M(n,c,'lueur',em=e)
def composantes(P):
    """pièces séparées d'un maillage"""
    V=soude(P,1e-3);e=np.concatenate([V[:,[0,1]],V[:,[1,2]]]);n=V.max()+1;_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False);return l[V[:,0]]
def fend(P,N,U,m,sel,ax,v):
    """recoupe les triangles choisis par le plan ax=v (cloison entre deux pièces)"""
    d=P[:,:,ax]-v;c=sel&(d.min(1)<-1e-3)&(d.max(1)>1e-3);A=[P[~c],N[~c],U[~c]];mm=[m[~c]];o=[[],[],[]];om=[]
    for t in np.where(c)[0]:
        for s in(1,-1):
            q=[]
            for i in range(3):
                a,b=i,(i+1)%3;da,db=d[t,a]*s,d[t,b]*s
                if da>=0: q.append([X[t,a] for X in(P,N,U)])
                if da*db<0: f=da/(da-db);q.append([X[t,a]+(X[t,b]-X[t,a])*f for X in(P,N,U)])
            for i in range(1,len(q)-1):
                for e in range(3): o[e].append([q[0][e],q[i][e],q[i+1][e]])
                om.append(m[t])
    if om: A=[np.concatenate([x,np.array(y,x.dtype)]) for x,y in zip(A,o)];mm.append(np.array(om,m.dtype))
    return (*A,np.concatenate(mm))
def reprise(k,R,varie={},test=None,coupes={}):
    """maillages existants (volumes et passages inchangés) avec leurs nouvelles matières ; varie : teintes par pièce"""
    im={}
    for i in R:
        if R[i]=='img': im[i]=len(k.mt);k.mt.append(dict(c=[1,1,1],role='image',r=1,m=0,img=META[i]['mat']['map'],src=i))
    P,N,U,m=charge(lambda c,q:(np.ones(len(c),bool) if test is None else test(c,q)) if R.get(q['i']) else False)
    for i,(ax,v) in coupes.items(): P,N,U,m=fend(P,N,U,m,m==i,ax,v)
    j=np.array([im[i] if i in im else k.T[R[i]] for i in m]);rg=np.random.default_rng(3)
    for i,(noms,p) in varie.items():
        s=np.where(m==i)[0];c=composantes(P[s]);t=rg.choice([k.T[n] for n in noms],c.max()+1,p=p);j[s]=t[c]
    k.P.append(P);k.N.append(N);k.U.append(U);k.m.append(j);return P,N,m,j
def fin(k):
    return k.fin()
def plafonnier(k,x,y,z,L=1.5,axe='z',lum='neutre',susp=None):
    """réglette : carter embouti, ailettes, tube, embouts"""
    w,d=(.17,L) if axe=='z' else (L,.17);k.boite('blanc',x,y,z,w,.07,d,.012);w2,d2=(.11,L-.08) if axe=='z' else (L-.08,.11);k.boite(lum,x,y-.04,z,w2,.02,d2,.008)
    if susp: [k.cyl('acier',(x+(0 if axe=='z' else q),y,z+(q if axe=='z' else 0)),(x+(0 if axe=='z' else q),susp,z+(q if axe=='z' else 0)),.004,n=5,bouts=False) for q in(-L*.38,L*.38)]
def prises(k,x,y,z,n):
    s=n[0];k.boite('blanc',x+s*.03,y,z,.06,.14,.24,.008)
    for q in(-.06,.06): k.cyl('ivoire',(x+s*.058,y,z+q),(x+s*.064,y,z+q),.036,n=18);k.cyl('noir',(x+s*.064,y,z+q),(x+s*.0645,y,z+q),.026,n=18)
def livres(k,x,y,z0,z1,p,s,rg,h=.3,axe='z'):
    """rangée de livres et classeurs, dos vers s"""
    z=z0
    while z<z1-.02:
        w=rg.uniform(.018,.055);hh=h*rg.uniform(.68,.98);c=str(rg.choice(['bleu','rouge','vert','kraft','papier','noir','cartonf','soub','bleu','gris','carton']))
        if z+w>z1 or rg.random()<.06: z+=rg.uniform(.03,.12);continue
        t=rg.choice([0,0,0,0,.09]);d=p*rg.uniform(.78,.96)
        if axe=='z': k.boite(c,x+s*d/2,y+hh/2,z+w/2,d,hh,w-.002,.003,rx=t)
        else: k.boite(c,z+w/2,y+hh/2,x+s*d/2,w-.002,hh,d,.003,rz=t)
        z+=w
