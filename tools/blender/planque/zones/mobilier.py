# Mobilier du refuge : volumes souples, canapés, lits, rayonnages, luminaires, vaisselle, écrans
import numpy as np
from zones.commun import *
def rot(ry=0,rx=0,rz=0):
    cy,sy,cx,sx,cz,sz=np.cos(ry),np.sin(ry),np.cos(rx),np.sin(rx),np.cos(rz),np.sin(rz)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def repere(x,y,z,ry):
    c,s=np.cos(ry),np.sin(ry);return lambda u,h,v:(float(x+u*c+v*s),float(y+h),float(z-u*s+v*c))
def _faces(m):
    """les six faces d'un cube, en grille m × m : points sur [-1,1]³ et triangles"""
    t=np.linspace(-1,1,m+1);a,b=np.meshgrid(t,t,indexing='ij');o=np.ones_like(a);F=[(o,a,b),(-o,b,a),(b,o,a),(a,-o,b),(a,b,o),(b,a,-o)];P=[];T=[]
    q=np.arange((m+1)**2).reshape(m+1,m+1);I=np.concatenate([np.stack([q[:-1,:-1],q[1:,:-1],q[1:,1:]],-1).reshape(-1,3),np.stack([q[:-1,:-1],q[1:,1:],q[:-1,1:]],-1).reshape(-1,3)])
    for i,f in enumerate(F): P.append(np.stack(f,-1).reshape(-1,3));T.append(I+i*(m+1)**2)
    return np.concatenate(P),np.concatenate(T)
def mou(k,mat,x,y,z,w,h,d,n=6,m=8,ry=0,rx=0,rz=0,plis=0.,graine=0,creux=0.):
    """volume rembourré : boîte aux flancs bombés (superellipsoïde), plis et assise creusée ; y : centre"""
    P,T=_faces(m);P=np.sign(P)*np.abs(np.tan(P*.6)/np.tan(.6));r=(np.abs(P)**n).sum(1)**(-1/n);q=P*r[:,None];g=np.sign(q)*np.abs(q)**(n-1)/np.array([w,h,d]);g/=np.linalg.norm(g,axis=1,keepdims=True);V=q*np.array([w,h,d])/2
    if creux: V[:,1]-=np.where(q[:,1]>0,creux*np.maximum(0,1-q[:,0]**2)*np.maximum(0,1-q[:,2]**2),0)
    if plis:
        f=np.random.default_rng(graine);a=f.uniform(5,13,(5,3));p=f.uniform(0,6.28,5);V=V+g*(plis*np.sin(V@a.T*2.2+p).sum(1)/2.2)[:,None]
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);dehors=(f*g[T].mean(1)).sum(1)<0;T[dehors]=T[dehors][:,[0,2,1]];f[dehors]*=-1
    if plis or creux:
        # normales de la surface déformée, moyennées par position
        _,iv=np.unique(np.round(V/1e-4).astype(int),axis=0,return_inverse=True);iv=iv.reshape(-1);S=np.zeros((iv.max()+1,3))
        for j in range(3): np.add.at(S,iv[T[:,j]],f)
        g=S[iv];g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-12)
    R=rot(ry,rx,rz);V=V@R.T+np.array([x,y,z]);g=g@R.T;k.tri(mat,V[T],g[T])
def coussin(k,mat,x,y,z,w,h,e,ry=0,rx=0,rz=0,m=9,passepoil=None,graine=0):
    """coussin : quatre coins pincés, ventre bombé ; w × h de côté, e d'épaisseur ; debout, face vers +z local"""
    t=np.linspace(-1,1,m+1);a,b=np.meshgrid(t,t,indexing='ij');f=np.random.default_rng(graine);e_=e/2*(np.maximum(0,1-a**2)*np.maximum(0,1-b**2))**.42;e_*=1+.10*np.sin(a*4+f.uniform(0,6))*np.sin(b*3.4+f.uniform(0,6));X=a*w/2*(1-.07*(1-b**2));Y=b*h/2*(1-.07*(1-a**2));R=rot(ry,rx,rz);q=np.arange((m+1)**2).reshape(m+1,m+1);T0=np.concatenate([np.stack([q[:-1,:-1],q[1:,:-1],q[1:,1:]],-1).reshape(-1,3),np.stack([q[:-1,:-1],q[1:,1:],q[:-1,1:]],-1).reshape(-1,3)])
    for s in(1,-1):
        V=np.stack([X,Y,s*e_],-1);du=np.gradient(V,axis=0);dv=np.gradient(V,axis=1);N=np.cross(du,dv)*s;N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);V=V.reshape(-1,3)@R.T+np.array([x,y,z]);N=N.reshape(-1,3)@R.T;T=T0 if s>0 else T0[:,[0,2,1]];k.tri(mat,V[T],N[T])
    if passepoil:
        B=[(X[i,0],Y[i,0]) for i in range(0,m+1)]+[(X[m,j],Y[m,j]) for j in range(1,m+1)]+[(X[i,m],Y[i,m]) for i in range(m-1,-1,-1)]+[(X[0,j],Y[0,j]) for j in range(m-1,-1,-1)];k.tuyau(passepoil,[tuple(map(float,np.array([u,v,0])@R.T+np.array([x,y,z]))) for u,v in B],.006,6,.01,2)
def jete(k,mat,P,larg,rg,plis=.012,nx=14,franges=None,e=.006):
    """plaid posé : bande de tissu qui suit une ligne brisée P (axe) et tombe en plis ; larg : vecteur de largeur"""
    P=np.array(P,float);larg=np.array(larg,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(10,int(s[-1]/.05));t=np.linspace(0,s[-1],n+1);Q=np.stack([np.interp(t,s,P[:,q]) for q in range(3)],1)
    for _ in range(2): Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);w=larg/np.linalg.norm(larg);nn=np.cross(d,w);nn*=np.sign(nn[n//2,1] or 1);u=np.linspace(-.5,.5,nx+1);ph=rg.uniform(0,6.28,4);V=np.zeros((n+1,nx+1,3))
    for j in range(nx+1):
        b=plis*(np.sin(u[j]*21+ph[0]+t*1.3)+.6*np.sin(u[j]*37+ph[1]-t*2.1))+.4*plis*np.sin(t*17+ph[2]+u[j]*5);V[:,j]=Q+larg*u[j]*(1-.05*np.abs(np.sin(t*2+ph[3])))[:,None]+nn*(b+plis*1.7)[:,None]
    N=np.cross(np.gradient(V,axis=0),np.gradient(V,axis=1));N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);N*=np.sign((N*nn[:,None]).sum(2,keepdims=True)+1e-9);q=np.arange((n+1)*(nx+1)).reshape(n+1,nx+1);T=np.concatenate([np.stack([q[:-1,:-1],q[1:,:-1],q[1:,1:]],-1).reshape(-1,3),np.stack([q[:-1,:-1],q[1:,1:],q[:-1,1:]],-1).reshape(-1,3)]);W=V.reshape(-1,3);M=N.reshape(-1,3)
    f=np.cross(W[T[:,1]]-W[T[:,0]],W[T[:,2]]-W[T[:,0]]);inv=(f*M[T].mean(1)).sum(1)<0;T[inv]=T[inv][:,[0,2,1]];k.tri(mat,W[T],M[T]);W2=W-M*e;k.tri(mat,W2[T][:,[0,2,1]],-M[T][:,[0,2,1]])
    if franges:
        for i,g in((0,-1),(n,1)):
            for j in range(nx*2+1):
                a=V[i,j//2] if j%2==0 else (V[i,j//2]+V[i,min(j//2+1,nx)])/2;b=a+d[i]*g*.055+np.array([0,-.012,0]);k.cyl(franges,tuple(map(float,a)),tuple(map(float,b)),.0025,.001,n=4,bouts=False)
def tapis(k,x,z,w,d,fond,bord,motifs,y=0.,ry=0,rg=None,h=.014):
    """tapis tissé : lisière, galon, semis de losanges, franges"""
    M=repere(x,y,z,ry);k.boite(bord,*M(0,h/2,0),w,h,d,.005,ry=ry);k.boite(fond,*M(0,h/2+.0015,0),w-.30,h,d-.30,.003,ry=ry);Y=h+.0028
    def losange(m,u,v,a,b,q=0.):
        A,B,C,D=M(u-a,Y+q,v),M(u,Y+q,v+b),M(u+a,Y+q,v),M(u,Y+q,v-b);k.tri(m,[[A,B,C],[A,C,D]])
    def bande(m,a,b,c,d_): A,B,C,D=M(a,Y,d_),M(b,Y,d_),M(b,Y,c),M(a,Y,c);k.tri(m,[[A,B,C],[A,C,D]])
    a,b=w/2-.21,d/2-.21
    for s in(-1,1): bande(motifs[0],-a,a,s*b-.012,s*b+.012);bande(motifs[0],s*a-.012,s*a+.012,-b+.013,b-.013)
    nx,nz=int((2*a-.2)/.34),int((2*b-.2)/.44)
    for i in range(nx):
        for j in range(nz):
            u,v=(i-(nx-1)/2)*.34,(j-(nz-1)/2)*.44;losange(motifs[(i+j)%2],u,v,.135,.185);losange(fond,u,v,.085,.118,.0006);losange(motifs[1-(i+j)%2],u,v,.040,.056,.0012)
    for s in(-1,1):
        for u in np.arange(-w/2+.02,w/2,.035): k.cyl(motifs[0],M(u,h*.5,s*d/2),M(u+(rg.uniform(-.012,.012) if rg is not None else 0),.003,s*(d/2+.06)),.003,.0015,n=4,bouts=False)
def canape(k,x,z,ry,L,tissu,bois='noyer',coussins=(),rg=None,prof=.85,y=0.,plaid=None):
    """canapé bas : cadre de noyer, pieds d'acier, assises et dossiers rembourrés ; dossier vers +v local"""
    M=repere(x,y,z,ry);rg=rg or np.random.default_rng(3);p=prof/2;n=max(2,round((L-.30)/.75));l=(L-.30)/n
    k.boite(bois,*M(0,.145,0),L,.07,prof,.012,seg=2,ry=ry);k.boite(bois,*M(0,.36,p-.03),L,.40,.05,.012,seg=2,ry=ry)
    for s in(-1,1):
        k.boite(bois,*M(s*(L/2-.03),.32,.02),.05,.32,prof-.06,.012,seg=2,ry=ry);mou(k,tissu,*M(s*(L/2-.105),.44,.0),.11,.30,prof-.14,5,7,ry=ry,plis=.0015,graine=int(rg.integers(99)))
        for v in(-p+.08,p-.08): k.cyl('noir',M(s*(L/2-.10),0,v),M(s*(L/2-.10),.115,v),.012,.016,n=12);k.cyl('laiton',M(s*(L/2-.10),0,v),M(s*(L/2-.10),.022,v),.0135,n=12)
    for i in range(n):
        u=(i-(n-1)/2)*l;mou(k,tissu,*M(u,.275,-.07),l-.008,.21,prof-.20,7,9,ry=ry,plis=.0022,graine=int(rg.integers(99)),creux=.022);mou(k,tissu,*M(u,.56,p-.155),l-.015,.46,.20,5,8,ry=ry,rx=.16,plis=.003,graine=int(rg.integers(99)))
    for u,m,t in coussins: coussin(k,m,*M(u,.56,p-.30-.02*abs(t)),.44,.44,.17,ry=ry+np.pi+t*.3,rx=-.36,rz=t,passepoil=None,graine=int(rg.integers(99)))
    if plaid:
        u,m=plaid;jete(k,m,[M(u,.12,-p-.012),M(u,.34,-p+.015),M(u,.392,-p+.07),M(u,.385,-.05),M(u,.40,p-.34),M(u,.78,p-.23),M(u,.815,p-.13),M(u,.76,p+.015),M(u,.50,p+.03)],np.array(M(.62,0,0))-np.array(M(0,0,0)),rg,.009,16,m)
def suspension(k,x,y,z,haut,mat='noir',r=.21,lum='chaud',forme='dome',cuivre='cuivre'):
    """lampe suspendue : câble textile, cache, abat-jour tourné, ampoule ; y : bord bas de l'abat-jour"""
    k.cyl('cable',(x,y+.20,z),(x,haut,z),.004,n=6,bouts=False);k.cyl(mat,(x,haut-.03,z),(x,haut,z),.055,n=20,ch=.004)
    pr=[(r,0),(r*.985,.045),(r*.90,.10),(r*.70,.155),(r*.40,.19),(.032,.205)] if forme=='dome' else [(r*.62,0),(r*.66,.05),(r*.60,.14),(r*.36,.20),(.032,.215)]
    for (a,b),(c,d) in zip(pr,pr[1:]): k.cyl(mat,(x,y+b,z),(x,y+d,z),a,c,n=28,bouts=False);k.cyl(cuivre,(x,y+d-.0015,z),(x,y+b-.0015,z),c-.004,a-.004,n=28,bouts=False)
    # intérieur visible : disque de l'ampoule et douille
    k.cyl(cuivre,(x,y+pr[-1][1]-.01,z),(x,y+pr[-1][1]+.05,z),.030,.022,n=18);k.cyl('noir',(x,y+.11,z),(x,y+.19,z),.020,n=14);mou(k,lum,x,y+.07,z,.075,.095,.075,2.2,5)
def lampebureau(k,x,y,z,ry,mat='noir',lum='chaud'):
    M=repere(x,y,z,ry);k.cyl(mat,M(0,0,0),M(0,.022,0),.085,n=28,ch=.004);k.cyl('laiton',M(0,.02,0),M(0,.05,0),.014,n=12);k.cyl(mat,M(0,.04,0),M(-.05,.30,.0),.0065,n=8);k.cyl('laiton',M(-.05,.29,-.014),M(-.05,.29,.014),.012,n=12);k.cyl(mat,M(-.05,.30,0),M(.13,.46,0),.0065,n=8);k.cyl('laiton',M(.13,.455,-.014),M(.13,.455,.014),.012,n=12)
    k.cyl(mat,M(.12,.47,0),M(.19,.375,0),.028,.072,n=24,bouts=False);k.cyl('blanc',M(.189,.377,0),M(.121,.469,0),.069,.026,n=24,bouts=False);k.cyl(lum,M(.152,.425,0),M(.176,.394,0),.026,.030,n=14)
def lampadaire(k,x,z,cible,haut=1.92,mat='noir',lum='chaud',y=0.):
    """lampadaire arqué : socle de fonte, tige cintrée, réflecteur au-dessus de `cible` (x,y,z)"""
    a=np.array([x,y,z],float);c=np.array(cible,float);k.cyl(mat,(x,y,z),(x,y+.035,z),.16,n=36,ch=.006);t=np.linspace(0,1,18);d=c-a;P=[a+np.array([d[0]*s**2.2,haut*np.sin(s*np.pi*.60)/np.sin(np.pi*.5)+(c[1]-y+.22-haut*np.sin(np.pi*.60))*s**3,d[2]*s**2.2])+np.array([0,.02,0]) for s in t];k.tuyau(mat,[tuple(map(float,p)) for p in P],.011,10,.05,2)
    e=P[-1];k.cyl('laiton',tuple(map(float,e)),(float(e[0]),float(e[1]-.05),float(e[2])),.014,n=12);X,Y,Z=map(float,e)
    for a0,b0,a1,b1 in((.030,-.05,.09,-.09),(.09,-.09,.15,-.16),(.15,-.16,.165,-.22)): k.cyl(mat,(X,Y+b1,Z),(X,Y+b0,Z),a1,a0,n=30,bouts=False);k.cyl('blanc',(X,Y+b0-.002,Z),(X,Y+b1-.002,Z),a0-.004,a1-.004,n=30,bouts=False)
    mou(k,lum,X,Y-.14,Z,.075,.09,.075,2.2,5)
def tasse(k,x,y,z,mat='ivoireu',ry=0.,plein=True,r=.040,h=.088):
    M=repere(x,y,z,ry);k.cyl(mat,M(0,0,0),M(0,h,0),r*.86,r,n=22,bouts=False);k.cyl(mat,M(0,.0,0),M(0,.006,0),r*.86,n=22);k.cyl(mat,M(0,h,0),M(0,.01,0),r*.90,r*.78,n=22,bouts=False)
    if plein: k.cyl('huile',M(0,h*.80,0),M(0,h*.805,0),r*.93,n=22)
    k.tuyau(mat,[M(r*.96,h*.80,0),M(r*1.75,h*.78,0),M(r*1.72,h*.30,0),M(r*.90,h*.24,0)],.0055,7,.025,3)
def vase(k,x,y,z,h,mat,rg,tiges=7,feuille='feuille'):
    pr=[(.32,0),(.46,.12),(.50,.34),(.40,.62),(.20,.80),(.17,.92),(.22,1.)]
    for (a,b),(c,d) in zip(pr,pr[1:]): k.cyl(mat,(x,y+b*h,z),(x,y+d*h,z),a*h*.55,c*h*.55,n=26,bouts=False)
    k.cyl(mat,(x,y,z),(x,y+.004,z),.32*h*.55,n=26);k.cyl('noir',(x,y+.9*h,z),(x,y+.905*h,z),.17*h*.55,n=20)
    for i in range(tiges):
        a=i*2.4+rg.uniform(-.3,.3);R=rg.uniform(.10,.26)*h/.24;H=h+rg.uniform(.22,.48)*h/.24;p=[(x,y+h*.9,z),(x+np.cos(a)*R*.4,y+h+(H-h)*.55,z+np.sin(a)*R*.4),(x+np.cos(a)*R,y+H,z+np.sin(a)*R)];k.tuyau('tige',p,.0028,5,.06,3)
    buisson(k,x,y+h*1.15,z,.20*h/.24,.40*h/.24,rg,10)
def ecran(k,img,x,y,z,ry,w=.58,h=.34,pied=True,eclat=1.,dos='noir'):
    """moniteur : dalle fine, cadre, dos nervuré, bras et socle ; face vers +z local ; y : plan de pose"""
    M=repere(x,y,z,ry);c=.20+h/2 if pied else 0;k.boite(dos,*M(0,c,-.012),w+.022,h+.022,.018,.004,seg=2,ry=ry);k.boite(dos,*M(0,c-.02,-.036),w*.62,h*.56,.034,.012,seg=2,ry=ry);n=np.array(M(0,0,1))-np.array(M(0,0,0));image(k,img,M(0,c,-.003),n,w,h,eclat,d=.0015)
    if pied: k.boite('gris',*M(0,.12,-.055),.05,.24,.022,.006,ry=ry);k.boite('gris',*M(0,.007,-.03),.24,.014,.19,.005,seg=2,ry=ry)
    k.boite('ledv',*M(w/2-.02,c-h/2-.006,-.0015),.010,.003,.002,0,ry=ry)
def clavier(k,x,y,z,ry,w=.40,d=.135,mat='noir',touche='sombre'):
    M=repere(x,y,z,ry);k.boite(mat,*M(0,.009,0),w,.016,d,.005,seg=2,ry=ry);n=int(w/.0195)-1
    for j in range(5):
        v=-d/2+.02+j*(d-.034)/4
        if j==4:
            for u,l in((-w*.38,.05),(-.02,.17),(w*.30,.09)): k.boite(touche,*M(u,.0205,v),l,.007,.016,.002,ry=ry)
        else:
            for i in range(n): k.boite(touche,*M(-w/2+.02+i*(w-.04)/(n-1),.0205,v),.0155,.007,.016,0,ry=ry)
def cadre(k,img,p,n,w,h,mat='noir',marge=.03,passe=True):
    """cadre accroché : moulure, passe-partout, tirage, sous verre"""
    n=np.array(n,float);a=float(np.arctan2(n[0],n[2]));p=np.array(p,float);M=lambda u,v,e:tuple(map(float,p+np.cross([0,1,0],n)*u+np.array([0,v,0])+n*e));b=.018
    for u in(-w/2,w/2): k.boite(mat,*M(u,0,.013),b,h+b,.026,.004,ry=a)
    for v in(-h/2,h/2): k.boite(mat,*M(0,v,.013),w-b,b,.026,.004,ry=a)
    k.boite('blancm' if passe else mat,*M(0,0,.006),w-b,h-b,.010,0,ry=a);image(k,img,M(0,0,0),n,w-b-2*marge,h-b-2*marge,.85,d=.0125)
def lit(k,x,z,ry,w,L,bois,drap,couette,rg,plaid=None,y=0.,oreillers=2):
    """lit bas : cadre, sommier, matelas, couette qui retombe, oreillers ; tête vers -v local"""
    M=repere(x,y,z,ry);k.boite(bois,*M(0,.17,.0),w,.10,L,.012,seg=2,ry=ry)
    for u in(-w/2+.09,w/2-.09):
        for v in(-L/2+.12,L/2-.12): k.boite('noir',*M(u,.06,v),.06,.12,.06,.004,ry=ry)
    mou(k,drap,*M(0,.32,.03),w-.10,.22,L-.12,9,12,ry=ry)
    # couette : nappe qui suit le matelas et tombe sur les côtés
    nx,nz=26,26;U=np.linspace(-1,1,nx+1);V=np.linspace(0,1,nz+1);W=(w-.10)/2;ph=rg.uniform(0,6.28,6);G=np.zeros((nx+1,nz+1,3));z0,z1=-L/2+.62,L/2-.01
    for i,u in enumerate(U):
        for j,v in enumerate(V):
            s=u*(W+.20);o=max(0,abs(s)-W);X=np.sign(s)*min(abs(s),W+.018) if o else s;Yt=.445-(o*.98 if o else 0);zz=z0+(z1-z0)*v;b=.016*np.sin(u*9+ph[0]+v*4)*np.sin(v*11+ph[1])+.010*np.sin(u*21+v*15+ph[2])+.006*np.sin(v*37+ph[3]+u*6);bord=.030*np.exp(-((v)/.05)**2);G[i,j]=M(X+(np.sign(s)*(.012*np.sin(v*30+ph[4])+.010) if o else 0),Yt+(b if not o else b*.3)+bord+.012*(1-u*u),zz)
    N=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);N*=np.where(N[nx//2,nz//2,1]<0,-1,1);q=np.arange((nx+1)*(nz+1)).reshape(nx+1,nz+1);T=np.concatenate([np.stack([q[:-1,:-1],q[1:,:-1],q[1:,1:]],-1).reshape(-1,3),np.stack([q[:-1,:-1],q[1:,1:],q[:-1,1:]],-1).reshape(-1,3)]);A,B=G.reshape(-1,3),N.reshape(-1,3);f=np.cross(A[T[:,1]]-A[T[:,0]],A[T[:,2]]-A[T[:,0]]);i=(f*B[T].mean(1)).sum(1)<0;T[i]=T[i][:,[0,2,1]];k.tri(couette,A[T],B[T]);k.tri(couette,(A-B*.02)[T][:,[0,2,1]],-B[T][:,[0,2,1]])
    for i in range(oreillers):
        u=(i-(oreillers-1)/2)*(w-.10)/oreillers;mou(k,drap,*M(u,.50,-L/2+.34),(w-.16)/oreillers,.15,.42,3.4,9,ry=ry+rg.uniform(-.05,.05),rx=-.20,plis=.004,graine=int(rg.integers(99)))
    if plaid: jete(k,plaid,[M(-w/2-.03,.16,L/2-.42),M(-w/2+.02,.44,L/2-.42),M(-w/4,.50,L/2-.42),M(0,.505,L/2-.44),M(w/4,.50,L/2-.40),M(w/2-.02,.44,L/2-.40),M(w/2+.03,.18,L/2-.40)],np.array(M(0,0,.52))-np.array(M(0,0,0)),rg,.008,12,plaid)
def lattes(k,x0,x1,z0,z1,y,axe='z',pas=.115,l=.045,h=.07,mat='noyer',traverse='noir'):
    """plafond de lattes de bois suspendu à des longerons noirs"""
    if axe=='z':
        for x in np.arange(x0+l/2,x1,pas): k.boite(mat,float(x),y+h/2,(z0+z1)/2,l,h,z1-z0,.004)
        for z in np.linspace(z0+.25,z1-.25,max(2,int((z1-z0)/1.4)+1)): k.boite(traverse,(x0+x1)/2,y+h+.02,float(z),x1-x0,.04,.05,.003)
    else:
        for z in np.arange(z0+l/2,z1,pas): k.boite(mat,(x0+x1)/2,y+h/2,float(z),x1-x0,h,l,.004)
        for x in np.linspace(x0+.25,x1-.25,max(2,int((x1-x0)/1.4)+1)): k.boite(traverse,float(x),y+h+.02,(z0+z1)/2,.05,.04,z1-z0,.003)
def rayonnage(k,x,z,ry,w,d,h,rg,niveaux=5,bois='noyer',acier='noir',contenu='livres',y=0.,fond=True):
    """bibliothèque d'acier et de bois ; ouverte vers +v local ; contenu : 'livres' ou liste par niveau"""
    M=repere(x,y,z,ry);H=[.08+i*(h-.10)/niveaux for i in range(niveaux+1)]
    for u in(-w/2+.015,w/2-.015):
        for v in(-d/2+.015,d/2-.015): k.boite(acier,*M(u,h/2,v),.03,h,.03,.003,ry=ry)
    for e in H: k.boite(bois,*M(0,e,0),w-.02,.028,d-.02,.004,ry=ry)
    for u in(-w/2+.015,w/2-.015): k.cyl(acier,M(u,.10,-d/2+.03),M(u,h-.05,d/2-.03),.004,n=6)
    if fond: k.boite(acier,*M(0,h/2,-d/2+.006),w-.03,h-.1,.004,0,ry=ry)
    for i,e in enumerate(H[:-1]):
        t=contenu if isinstance(contenu,str) else contenu[i%len(contenu)];hh=H[i+1]-e-.045
        if t=='livres':
            u=-w/2+.05
            while u<w/2-.06:
                b=float(rg.uniform(.016,.052))
                if rg.random()<.07: u+=float(rg.uniform(.05,.16));continue
                if u+b>w/2-.05: break
                L=min(hh,.31)*float(rg.uniform(.66,.98));p=float(rg.uniform(.15,.22));p=min(p,d-.08);c=str(rg.choice(['bordl','bleul','vertl','kraft','papier','noir','ocrel','grisl','bordl','bleul','cartonf']));t_=float(rg.choice([0,0,0,0,0,.10]));k.boite(c,*M(u+b/2,e+.014+L/2,d/2-.045-p/2),b-.0015,L,p,.003,ry=ry,rz=t_);
                if b>.026: k.boite('laiton' if rg.random()<.4 else 'papier',*M(u+b/2,e+.014+L*.78,d/2-.0445),b*.7,L*.10,.0012,0,ry=ry,rz=t_)
                u+=b
        elif t=='boites':
            u=-w/2+.05
            while u<w/2-.2:
                b=float(rg.uniform(.20,.34));u1=min(u+b,w/2-.04);k.boite(str(rg.choice(['kraft','cartonf','grisl'])),*M((u+u1)/2,e+.014+.10,.0),u1-u-.012,.20,d-.09,.006,ry=ry);k.boite('papier',*M((u+u1)/2,e+.13,(d-.09)/2+.001),.09,.05,.002,0,ry=ry);k.boite('laiton',*M((u+u1)/2,e+.075,(d-.09)/2+.004),.05,.012,.008,.002,ry=ry);u=u1
        elif t=='plante': cachepot(k,*M(rg.uniform(-w*.25,w*.25),e+.014,0),.15,rg,.24);
        elif t=='objets':
            for u in np.arange(-w/2+.12,w/2-.08,.21):
                q=int(rg.integers(4));p=M(float(u),e+.014,.02)
                if q==0: tasse(k,*p,str(rg.choice(['ivoireu','bleul','ocrel'])),float(rg.uniform(0,6)),False)
                elif q==1: k.boite('noyer',p[0],p[1]+.05,p[2],.14,.10,.10,.004,ry=ry);k.cyl('laiton',(p[0],p[1]+.10,p[2]),(p[0],p[1]+.115,p[2]),.012,n=12)
                elif q==2: k.cyl('verrebt',p,(p[0],p[1]+.17,p[2]),.036,n=20);k.cyl('laiton',(p[0],p[1]+.17,p[2]),(p[0],p[1]+.19,p[2]),.026,n=16)
                else: k.boite('bordl',p[0],p[1]+.012,p[2],.18,.024,.13,.003,ry=ry+.2);k.boite('kraft',p[0],p[1]+.036,p[2],.16,.022,.12,.003,ry=ry-.1)
def cachepot(k,x,y,z,r,rg,h=.30,mat='terrec',plante='touffe'):
    k.cyl(mat,(x,y,z),(x,y+h*.92,z),r*.78,r,n=28,bouts=False);k.cyl(mat,(x,y,z),(x,y+.01,z),r*.78,n=28);k.cyl(mat,(x,y+h*.86,z),(x,y+h,z),r*1.05,r*1.08,n=28,bouts=False);k.cyl(mat,(x,y+h,z),(x,y+h*.84,z),r*1.0,r*.94,n=28,bouts=False);k.cyl('terre',(x,y+h*.86,z),(x,y+h*.87,z),r*.97,n=28)
    if plante=='touffe': buisson(k,x,y+h*.9,z,r*1.9,r*3.6,rg,18)
    elif plante=='retombe': buisson(k,x,y+h*.9,z,r*1.7,r*1.9,rg,14);[liane(k,x+r*.9*np.cos(a),y+h,z+r*.9*np.sin(a),float(rg.uniform(.5,1.1)),rg,(.12,.20)) for a in np.arange(5)*1.256]
def interrupteur(k,p,n):
    n=np.array(n,float);a=float(np.arctan2(n[0],n[2]));p=np.array(p,float);k.boite('laiton',*map(float,p+n*.004),.085,.13,.008,.002,ry=a);k.boite('noir',*map(float,p+n*.009),.045,.075,.006,.002,ry=a);k.cyl('laiton',tuple(map(float,p+n*.010)),tuple(map(float,p+n*.028+np.array([0,.012,0]))),.0045,n=8)
def lames(k,x0,x1,z0,z1,rg,mats=('chene','parq','cheneb','parqf'),p=(.40,.30,.20,.10),l=.185,y=0.,axe='x',L=(1.1,2.1)):
    """plancher : lames larges à joints décalés, posées sur lambourdes ; le fil du bois suit x"""
    a0,a1,b0,b1=(x0,x1,z0,z1) if axe=='x' else (z0,z1,x0,x1)
    for b in np.arange(b0,b1-.01,l):
        c=min(b+l-.003,b1);a=a0-float(rg.uniform(0,L[1]))
        while a<a1:
            e=float(rg.uniform(*L));u,v=max(a,a0),min(a+e-.003,a1);a+=e
            if v-u<.02: continue
            m=str(rg.choice(mats,p=p))
            if axe=='x': k.quad(m,(u,y,c),(v,y,c),(v,y,b),(u,y,b))
            else: k.quad(m,(b,y,v),(c,y,v),(c,y,u),(b,y,u))
    k.boite('noyerf',(x0+x1)/2,y-.031,(z0+z1)/2,x1-x0,.05,z1-z0,0)
