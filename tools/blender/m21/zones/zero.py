# Secteur Zéro : langage d'ORDRE. Béton lisse, acier noir, lumière froide et rare ; rien pour s'asseoir, aucune trace de quelqu'un
from zones.m21 import *
import json
SP=json.load(open('src/spirale.json'));DECK=[np.array(q,float) for q in SP['F']];W_=SP['W']
FZ=(.70,.84,1.);VZ=(1.,.84,.62)
def mursz(k,F,a,b,H,trous=(),pas=4.1,nervures=True,h0=0.):
    """voile de béton lisse en grands panneaux, nervures d'acier noir, plinthe et couronnement"""
    voile(F,a,b,H,trous,pas,'betz',3.65,None,h0,'acierz3',False)
    if nervures:
        n=max(1,round((b-a)/pas))
        for i in range(n+1):
            u=min(max(a+(b-a)*i/n,a+.12),b-.12)
            if any(abs(u-t[0])<t[1]/2+.32 for t in trous): continue
            F.e('acierz',u-.11,u+.11,h0,H,.06,.24,.012);F.e('acierz3',u-.05,u+.05,h0+.05,H-.05,.235,.262,.004)
def cadrez(F,c,w,h,y0=0.,led='ledz',titre=None):
    """encadrement d'acier noir : montants biseautés, linteau, filet de lumière"""
    for s in(-1,1):
        F.e('acierz',c+s*w/2,c+s*(w/2+.40),y0,y0+h+.42,-.06,.34,.03);F.e('acierz2',c+s*(w/2+.08),c+s*(w/2+.32),y0+.12,y0+h+.1,.33,.38,.012);F.e(led,c+s*(w/2+.36),c+s*(w/2+.375),y0+.4,y0+h-.2,.335,.346,.001)
        for y in np.arange(y0+.35,y0+h,.55): F.cyl('acierz3',(c+s*(w/2+.2),float(y),.375),(c+s*(w/2+.2),float(y),.392),.020,8)
    F.e('acierz',c-w/2,c+w/2,y0+h,y0+h+.42,-.06,.34,.02);F.e(led,c-w*.3,c+w*.3,y0+h+.03,y0+h+.05,.335,.346,.001)
    if titre: F.e('acierz3',c-w*.44,c+w*.44,y0+h+.08,y0+h+.40,.33,.37,.01);F.img(titre,c,y0+h+.24,w*.40 if w<3 else 1.25,.30,.376,1.5)
def porte21(k,nom,axe,f,c,w,h,y0=0.,led='ledz'):
    """porte d'ORDRE : deux vantaux d'acier noir nervurés ; pièces mobiles nom-a et nom-b"""
    n0=len(k.P);porte8(k,nom,axe,f,c,w,h,'acierz2',None,led,.18)
    if y0:
        for i in range(n0,len(k.P)): k.P[i]=k.P[i]+np.array([0,y0,0],'f4')
def colonne(k,x,z,y0,y1,r=.13): k.ipe('acierz',(x,y0,z),(x,y1,z),r*2,r*1.7,.016,haut=(1,0,0));k.boite('acierz',x,y0+.02,z,r*3.2,.04,r*3.2,.006)
def rampelum(k,x,y,z,L,axe,w,vif=True,m='ledv21',c=FZ,susp=None):
    """fente lumineuse étroite dans un profil noir"""
    X=axe=='x';D=(lambda l,h,d:(l,h,d)) if X else (lambda l,h,d:(d,h,l));k.boite('acierz3',x,y+.05,z,*D(L,.10,.16),.012);k.boite(m,x,y-.003,z,*D(L-.08,.012,.055),.002)
    if susp:
        for s in(-.4,.4): p=(x+(s*L if X else 0),z+(0 if X else s*L));k.cyl('acierz3',(p[0],y+.1,p[1]),(p[0],susp,p[1]),.008,n=5,bouts=False)
    if w: lum((x,y-.12,z),w,c,130,vif=vif,r=.25)
def tiroirs(k,F,u0,u1,h0,h1,d,rg,nu=.105,nh=.075,taux=.16,vif=True,face=None):
    """casier de rétention : un tiroir par appel, témoin allumé pour quelques-uns"""
    F.e('acierz3',u0,u1,h0,h1,d-.05,d,0);n=max(1,round((u1-u0)/.84));w=(u1-u0)/n;m=max(1,round((h1-h0)/.60));H=(h1-h0)/m
    for i in range(n):
        for j in range(m):
            a,b=u0+i*w+.012,u0+(i+1)*w-.012;c,e=h0+j*H+.010,h0+(j+1)*H-.010;F.e(face[(i*5+j*3)%len(face)] if face else 'acierz2' if (i*5+j*3)%7 else 'acierz',a,b,c,e,d,d+.030,.006)
            if face: F.e('laitonz',(a+b)/2-.055,(a+b)/2+.055,e-.040,e-.012,d+.030,d+.036,0);F.e('etiq',(a+b)/2-.045,(a+b)/2+.045,e-.036,e-.016,d+.036,d+.0375,0);F.e('laitonz',(a+b)/2-.07,(a+b)/2+.07,c+.012,c+.024,d+.030,d+.052,0)
            q=max(1,int((e-c-.05)/nh));p=max(1,int((b-a-.05)/nu));s=(e-c-.05)/q;t=(b-a-.05)/p
            for v in range(q): F.e('acierz3',a+.025,b-.025,c+.025+v*s+s*.20,c+.025+v*s+s*.74,d+.0295,d+.0325,0)
            for v in range(q):
                for o in range(p):
                    if rg.random()<taux: x=a+.025+(o+.18)*t;y=c+.025+(v+.47)*s;F.e('voixz' if vif else 'voixf',x,x+.022,y-.007,y+.007,d+.0325,d+.036,0)
def debutz():
    k=debut21()
    for n,c,e,v in(('ledv21','dfeaf2',9,1),('voixz','ffc88a',11,1),('voixf','cfe0ee',2.2,0),('coeurz','cfe0ff',1.7,1),('urg','ff4a34',3.2,0)): k.mat(n,c,'lueur',em=float(e),**({'vif':1} if v else {}))
    return k
def sante(x,z): return 0
