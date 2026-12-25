# L'île entière, vue pendant la chute : relief volcanique, falaises, caldeira et citadelle d'ORDRE. La bande jouable est laissée à la zone « cote ».
from zones.halle import *
from zones.rue_base import soleil
from zones.roche import lisse_n
from zones.ile_relief import *
from zones.ile_relief import S as pas_
from zones.vallee import grille_
from bruits import *
PLAN=(.02,1.1);CENTRE=(0,60,40);DMAX=200;SALE=0;MOUILLE=0;EXPO=1.9;COUPE=60;POSE=0;TOUT=1;GARDE=('iroc','iherbe','icendre');KVU=1
SOLEIL=np.array([-.80,.24,.30])
COUPELOIN=17
TOITS=((-210,-60),(-255,-250),(290,-90),(330,-330),(170,40),(-120,-480),(200,-540))
def loin(c): return ~np.any([(np.hypot(c[:,0]-x,c[:,2]-z)<16)&(c[:,1]>float(hauteur(x,z))+11.9)&(c[:,1]<float(hauteur(x,z))+12.6) for x,z in TOITS],0)
def jouable(x,z): return (np.abs(x)<54)&(z>-140)&(z<96)
def matieres_(k):
    matieres(k);M=k.mat;M('iroc','5a514d','roche',.95,detail=1);M('iherbe','38423a','herbe',.97,detail=1);M('icendre','3a3536','gravier',.96,detail=1)
    M('monol','23252b','metal',.55,.4,detail=1);M('monoc','4a4d55','metal',.5,.5,detail=1);M('fente','ff2348','lueur',em=9);M('balise','ff3a2a','lueur',em=30);M('toitp','3a3d44','metal',.6,.4);M('hublot','ffb27a','lueur',em=5);M('lave','ff5a1e','lueur',em=7)
def terrain(k):
    def axe(a,b,f0,f1,f,l,q):
        L=[f0]; 
        while L[-1]>a: L.append(L[-1]-min(l,f*q**len(L)))
        R=[f1]
        while R[-1]<b: R.append(R[-1]+min(l,f*q**len(R)))
        return np.r_[L[::-1],np.arange(f0+f,f1,f),R]
    X=axe(-480,570,-54,54,3.,7.5,1.06);Z=axe(-640,190,-140,96,3.,7.5,1.06);X,Z=np.meshgrid(X,Z,indexing='ij');H=hauteur(X,Z);T,N=grille_(X,Z,H,k,'')
    c=T.mean(1);g=(T[:,:,1].max(1)>-3.)&~jouable(c[:,0],c[:,2]);T,N,c=T[g],N[g],c[g];n=N[:,:,1].mean(1);d=np.hypot(c[:,0]-CRATERE[0],c[:,2]-CRATERE[1]);b=fbm(c[:,0]*.02,c[:,2]*.02,4)
    roc=(n+.12*b<.80)|(c[:,1]<2.2);cen=~roc&((d<R0+30)|(b>.16)|(c[:,1]>78))
    for m,s in(('iroc',roc),('icendre',cen),('iherbe',~roc&~cen)): k.tri(m,T[s],N[s])
    # couture avec la nappe fine de la côte : une bande comble l'écart entre les deux lignes de crête (sinon le ciel passe au travers)
    fx=np.arange(-54,54.01,.9);fx[-1]=54;fz=np.arange(-140,96.01,.9);fz[-1]=96;gx=X[:,0];gz=Z[0]
    for fixe,lon,fin_,gros in((-54.,0,fz,gz),(54.,0,fz,gz),(-140.,1,fx,gx),(96.,1,fx,gx)):
        q=(gros>=fin_[0]-1e-6)&(gros<=fin_[-1]+1e-6);gg=gros[q];u=np.unique(np.r_[fin_,gg].round(4));f_=np.full(len(u),fixe)
        h=lambda t:hauteur(np.full(len(t),fixe),t) if lon==0 else hauteur(t,np.full(len(t),fixe))
        y0=np.interp(u,fin_,h(fin_));y1=np.interp(u,gg,h(gg));y0,y1=np.minimum(y0,y1)-.12,np.maximum(y0,y1)
        A=np.stack([f_,y0,u],1) if lon==0 else np.stack([u,y0,f_],1);B=A.copy();B[:,1]=y1
        t=np.concatenate([np.stack([A[:-1],A[1:],B[1:]],1),np.stack([A[:-1],B[1:],B[:-1]],1)]);t=np.concatenate([t,t[:,::-1]]);nn=np.zeros_like(t);nn[...,1]=.6;nn[...,0 if lon==0 else 2]=-.8*np.sign(fixe);k.tri('iroc',t,nn)
    print('terrain',len(T))
def tour(k,x,z,h,l,rg,y0=24.,n=5):
    """monolithe d'ORDRE : fûts prismatiques décalés, retraits, nervures, fentes rouges"""
    a=float(rg.uniform(-.2,.2));y=y0-4
    for i in range(n):
        e=1-.16*i;hh=h*(.34,.26,.18,.13,.09)[i];w=l*e;ox,oz=(float(np.clip(v,-1,1))*l*.035*i for v in rg.normal(0,1,2));k.boite('monol',x+ox,y+hh/2,z+oz,w,hh,w*.82,.5,ry=a);
        for s in(-1,1):
            for u in(-.30,.0,.30):
                c,sn=np.cos(a),np.sin(a);p=lambda q,r:(x+ox+q*c+r*sn,z+oz-q*sn+r*c);px,pz=p(u*w,s*w*.415);k.boite('monoc',px,y+hh/2,pz,w*.05,hh*.98,w*.035,.1,ry=a)
                if (i+int(u*10)+s)%2==0: px,pz=p((u+.15)*w,s*w*.413);k.boite('fente',px,y+hh*.55,pz,w*.018,hh*.62,.25,0,ry=a)
            px,pz=p(s*w*.505,0);k.boite('monoc',px,y+hh/2,pz,w*.03,hh*.98,w*.10,.1,ry=a)
        k.boite('monoc',x+ox,y+hh,z+oz,w*1.05,l*.035,w*.88,.2,ry=a);y+=hh
    x+=ox;z+=oz;k.cyl('monoc',(x,y,z),(x,y+h*.14,z),l*.03,l*.006,n=8);k.boite('balise',x,y+h*.14,z,1.2,1.2,1.2,0)
def citadelle(k,rg):
    cx,cz=CRATERE;tour(k,cx,cz,370,52,rg)
    for i,(a,r,h,l) in enumerate(((.4,74,250,28),(1.35,82,215,25),(2.2,70,275,30),(3.1,86,195,24),(4.1,76,240,28),(5.2,84,220,25))): tour(k,cx+r*np.cos(a),cz+r*np.sin(a),h,l,rg)
    for i in range(6):
        a,b=np.array((.4,1.35,2.2,3.1,4.1,5.2))[[i,(i+1)%6]];r=74;y=70+i*7;k.boite('monoc',cx+r*.5*np.cos(a),y,cz+r*.5*np.sin(a),r*.8,3.2,4.5,.3,ry=-a)
    # anneau de murs sur la lèvre de la caldeira, avec ses bastions
    from scipy.ndimage import gaussian_filter1d
    n=72;A=np.arange(n)*2*np.pi/n;RR=np.array([R0*(1+.10*float(fbm(np.array(np.cos(a)*2),np.array(np.sin(a)*2+7),3))) for a in A]);XX,ZZ=cx+RR*np.cos(A),cz+RR*np.sin(A);YY=gaussian_filter1d(hauteur(XX,ZZ),2.2,mode='wrap')+7
    for i in range(n):
        if abs(XX[i])<62 and ZZ[i]>-190: continue                          # la porte tient cette partie
        o=(i+1)%n;p,q=np.array([XX[i],YY[i],ZZ[i]]),np.array([XX[o],YY[o],ZZ[o]]);d=q-p;l=float(np.hypot(d[0],d[2]));ry=float(-np.arctan2(d[2],d[0]));m=(p+q)/2;m[1]=np.ceil(max(p[1],q[1])/3)*3;k.boite('monol',m[0],m[1]-58,m[2],l+1.5,132,6,.4,ry=ry);k.boite('monoc',m[0],m[1]+8.6,m[2],l+1.5,1.4,8,.2,ry=ry)
        if i%6==0: a=float(A[i]);x,y,z=p;k.boite('monol',x,y-44,z,17,126,17,.6,ry=-a);k.boite('monoc',x,y+19.5,z,19.5,2.2,19.5,.2,ry=-a);k.boite('balise',x,y+22,z,1.,1.,1.,0);k.boite('fente',x+8.6*np.cos(a),y+4,z+8.6*np.sin(a),.4,18,1.1,0,ry=-a)
    # coulées de lave au fond du cratère
    for i in range(9):
        a=float(rg.uniform(0,6.28));P=[(cx+r*np.cos(a+.16*np.sin(r*.05+i)),0,cz+r*np.sin(a+.16*np.sin(r*.05+i))) for r in np.linspace(38,150,16)];P=[(x,float(hauteur(x,z))+.5,z) for x,_,z in P]
        for p,q in zip(P,P[1:]): p,q=np.array(p),np.array(q);d=q-p;s=np.array([-d[2],0,d[0]]);s/=np.linalg.norm(s);k.quad('lave',tuple(p-s*1.3),tuple(p+s*1.3),tuple(q+s*1.3),tuple(q-s*1.3))
def annexes(k,rg):
    """autres ouvrages visibles d'en haut : port, radars, batteries secondaires, route"""
    for x,z,a in((-210,-60,.5),(-255,-250,1.4),(290,-90,-.4),(330,-330,.2),(170,40,.1),(-120,-480,.8),(200,-540,.3)):
        y=float(hauteur(x,z));k.boite('monol',x,y+4,z,26,14,18,.5,ry=a);k.boite('monoc',x,y+11.5,z,28,1.2,20,.2,ry=a);k.boite('toitp',x,y+12.2,z,24,.2,16,0,ry=a);k.cyl('monol',(x,y+11,z),(x,y+19,z),4,3,n=18);k.cyl('monoc',(x,y+17,z),(x+14*np.sin(a),y+21,z+14*np.cos(a)),.9,.6,n=10);k.boite('balise',x,y+19.6,z,.8,.8,.8,0);[k.boite('hublot',x+u*np.cos(a)+9.05*np.sin(a),y+6,z-u*np.sin(a)+9.05*np.cos(a),1.6,.9,.1,0,ry=a) for u in(-9,-4,4,9)]
def geometrie():
    k=Kit();matieres_(k);rg=np.random.default_rng(19);terrain(k);citadelle(k,rg);annexes(k,rg);return fin(k)
def observateurs(): return [(float(x),float(y),float(z)) for x,y,z in((0,900,80),(0,500,40),(60,300,60),(-200,250,150),(250,250,100),(0,120,60),(0,20,20),(-250,160,-200),(300,200,-400),(50,350,-318),(0,18,-60),(0,17,-100),(-300,300,-600))]
lin=lambda h:np.array([(lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4)]);mel=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def roche_(X,Y,Z,ny):
    lit=np.clip(.5+1.1*fbm(X*.03+Z*.02,Y*.35,4),0,1);c=mel(lin('35312f'),lin('62574e'),lit);c=mel(c,lin('6d4a38'),np.clip(1.5*fbm(X*.05+40,Y*.2+Z*.05,3)-.15,0,.55));c=mel(c,lin('1f1d1e'),np.clip(1.9*fbm(X*.35+Z*.3,Y*.05,3)-.25,0,.75)*(1-np.clip(ny,0,1)));mo=np.clip((ny-.55)*2.2,0,1)*np.clip(.5+1.2*fbm(X*.2,Z*.2+9,3),0,1);c=mel(c,lin('43462f'),mo*.7);return mel(c,lin('17191a'),np.exp(-np.maximum(Y-.4,0)/1.1)*.9)
def peindre(P,N,md,noms,c):
    """basalte, landes, cendres : une seule teinte continue, sans bord franc entre deux matières ; roche mouillée au ras de l'eau"""
    c=c.copy();I=lambda *n:np.isin(md,[i for i,x in enumerate(noms) if x in n]);x,y,z=P[...,0],P[...,1],P[...,2];lis=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    s=I('bloc')
    if s.any(): c[s]=roche_(x[s],y[s],z[s],N[s][...,1])
    s=I('iroc','iherbe','icendre','therbe','tchemin')
    if s.any():
        X,Z=x[s],z[s];S=X.shape;b=fbm(X*.05,Z*.05,4);f=fbm(X*.33,Z*.33,3);h=mel(lin('2a3126'),lin('4d4b3a'),np.clip(.5+1.1*b+.4*f,0,1));h=mel(h,lin('3d3429'),np.clip(1.5*fbm(X*.02+7,Z*.02,3),0,.7));g=mel(lin('2a2728'),lin('4d4644'),np.clip(.5+b+.5*f,0,1))
        d=distance(X.ravel(),Z.ravel()).reshape(S);v=np.maximum.reduce([1-lis(1.6,5.2,d+1.6*f*3),lis(.10,.32,fbm(X*.08+7,Z*.08,4)+.10*f),1-lis(-44,-34,Z+5*f)])
        cy=CRATERE;v=np.maximum(v,1-lis(95,150,np.hypot(X-cy[0],Z-cy[1])+18*f));sol=h+(g-h)*v[...,None]
        r=roche_(X,y[s],Z,N[s][...,1]);w=lis(.70,.88,N[s][...,1]+.10*f)[...,None];c[s]=r+(sol-r)*w
    return c
def lumieres(g):
    g['monde']('ile.hdr',2.1);soleil((1.,.60,.44),3.0,nom='soleil',vers=tuple(SOLEIL),ang=.03);cx,cz=CRATERE
    lampe(g,(cx,95,cz),2.4e6,(1,.10,.20),30)
