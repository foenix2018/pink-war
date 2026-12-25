# Dehors : vallée fermée par les montagnes, chemin, falaise de la planque avec la baie des chambres, grotte gardée par AEGIS.
from zones.halle import *
from zones.guerre import barbele,casquepot,blinde
from zones.guerre import herisson as herisson_
from zones.rue_base import soleil
from zones.roche import rocher,rochers,lisse_n,bruitr
from zones.relief import *
from zones.relief import S as pas_
from zones.commun import touffes
from bruits import *
PLAN=(.25,1.1);CENTRE=(0,2.2,22);DMAX=16;SALE=.35;MOUILLE=.0;EXPO=2.5;COUPE=1.1;POSE=0;VIF=1.;KVU=2
TEINTE={**TEINTE}
SOLEIL=np.array([-.43,.20,.88])
def loin(c): return np.hypot(c[:,0],c[:,2]-18)>48
VX,VY0,VY1,VL=1.2,9.55,12.25,11.0                                       # baie : centre, bas, haut, demi-largeur
def arche(n=26,r=1.):
    """profil de la grotte, du pied gauche au pied droit"""
    P=[(-2.75,0.)]+[(-2.75,.8)]+[(2.75*np.cos(t),.9+2.75*np.sin(t)*1.06) for t in np.linspace(np.pi,0,n)]+[(2.75,.8),(2.75,0.)];return np.array(P)*np.array([r,r])
def dans_arche(x,y,e=0.):
    x=np.abs(x-1.2);return (x<2.75+e)&((y<.9)|((x/(2.75+e))**2+((y-.9)/(2.915+e))**2<1))
def grille_(X,Z,H,k,mat):
    G=np.stack(np.broadcast_arrays(X,H,Z),-1);a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:]
    N=np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0));N/=np.linalg.norm(N,axis=2,keepdims=True);N*=np.sign(N[...,1:2]);A,B_,C,D=N[:-1,:-1],N[1:,:-1],N[1:,1:],N[:-1,1:]
    par=(np.add.outer(np.arange(a.shape[0]),np.arange(a.shape[1]))%2==0)[...,None,None]
    T1=np.where(par,np.stack([a,c,b],2),np.stack([a,d,b],2));T2=np.where(par,np.stack([a,d,c],2),np.stack([b,d,c],2));M1=np.where(par,np.stack([A,C,B_],2),np.stack([A,D,B_],2));M2=np.where(par,np.stack([A,D,C],2),np.stack([B_,D,C],2))
    T=np.concatenate([T1.reshape(-1,3,3),T2.reshape(-1,3,3)]);N=np.concatenate([M1.reshape(-1,3,3),M2.reshape(-1,3,3)]);return T,N
def terrain(k,rg):
    """une nappe, fine autour du chemin ; la matière suit la pente et la distance au chemin, la teinte est peinte ensuite sommet par sommet"""
    def axe(c,f,l,q):
        P=[0.];p=f
        while P[-1]<l: P.append(P[-1]+p);p=p*q if P[-1]>c else p
        return np.array(P)
    a=axe(13,.42,78,1.10);X=np.r_[-a[::-1],a[1:]];b=axe(26,.46,72,1.10);Z=24+np.r_[-b[::-1],b[1:]];X,Z=np.meshgrid(X,Z,indexing='ij');X=X+.0;H=sol(X,Z)
    T,N=grille_(X,Z,H,k,'')
    c=T.mean(1);hors=c[:,2]>bord(c[:,0])-1.6;T,N,c=T[hors],N[hors],c[hors];d=distance(c[:,0],c[:,2]);n=N[:,:,1].mean(1);b_=.5*fbm(c[:,0]*.5,c[:,2]*.5,3)
    roc=(n+.10*b_<.80)|((c[:,1]>9)&(n<.9));che=~roc&(d+b_*1.3<2.35);pie=~roc&~che&(fbm(c[:,0]*.13+7,c[:,2]*.13,4)-.10*(d<5)>.34)
    for m,s in(('trocher',roc),('tchemin',che|pie),('therbe',~roc&~che&~pie)): k.tri(m,T[s],N[s])
def falaise(k,rg):
    """paroi en amphithéâtre ; trouée par la grotte et par la baie"""
    U=np.concatenate([np.linspace(-62,-22,42)[:-1],np.linspace(-22,24,132),np.linspace(24,64,42)[1:]]);V=np.concatenate([np.linspace(-1.5,15.5,50),np.linspace(16.,30,30),np.linspace(31.5,54,11)])
    X,W=np.meshgrid(U,V,indexing='ij');A=np.stack([X,W,np.zeros_like(X)],-1);haut=25+5*fbm(X*.05+2,X*0+1.,3);t=np.maximum(W-haut,0)
    recul=.13*np.maximum(W,0)+.010*np.maximum(W,0)**1.6+t*2.4;Z=bord(X)-recul
    dv=np.maximum(np.maximum(np.abs(X-VX)-VL-.9,np.maximum(VY0-.9-W,W-VY1-.7)),0);da=np.where(dans_arche(X,W,.9),0,1.)
    lits=.85*fbm(X*.035+3,W*.62,3)+.35*fbm(X*.12,W*1.9+5,2);gros=2.4*ride(X*.055+8,W*.075+3,5)-1.6;am=np.clip(dv/2.2,0,1)*(.45+.55*da)
    A1,J1=blocs(X*.20+.05*W+.3*fbm(X*.1,W*.1,2),W*.30+.02*X,3);A2,J2=blocs(X*.55+3,W*.72+.05*X,11);A3,_=blocs(X*1.3+3,W*1.7,29);Z=Z+am*(.8*gros+.45*lits+2.6*A1+1.15*A2+.36*A3-.5*np.exp(-(J1/.07)**2)-.28*np.exp(-(J2/.09)**2)+.15*fbm(X*.9,W*.9,3));Z=np.where(dv<.01,bord(VX)-2.05,Z);Y=W-t*.35+am*.35*fbm(X*.4+30,W*.4,2)
    G=np.stack([X+am*.3*fbm(X*.5,W*.5+60,2),Y,Z],-1);a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)])
    m=T.mean(1);trou=dans_arche(m[:,0],m[:,1],.35)|((np.abs(m[:,0]-VX)<VL+.15)&(m[:,1]>VY0-.35)&(m[:,1]<VY1+.25));T=T[~trou]
    s=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,2]<0;T[s]=T[s][:,[0,2,1]];k.tri('paroi',T,lisse_n(T,30))
    # lèvre de la grotte : la roche s'évase et rejoint la galerie
    P=arche();L=[(-6.6,1.75),(-7.6,1.42),(-8.3,1.20),(-9.3,1.08),(-10.6,1.02)];R=np.array([[(1.2+x*e+(.22*fbm(np.array(x*.9+z),np.array(y*.9),3) if e>1.03 else 0),max(-.3,y*e+(.26*fbm(np.array(y*.8+9),np.array(x*.8+z),3) if e>1.03 and y>.3 else 0)),z-.10*y) for x,y in P] for z,e in L],float)
    a,b,c,d=R[:-1,:-1],R[1:,:-1],R[1:,1:],R[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);q=T.mean(1);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);s=(n[:,0]*(1.2-q[:,0])+n[:,1]*(1.-q[:,1]))<0;T[s]=T[s][:,[0,2,1]];k.tri('paroi',T,lisse_n(T,50))
def baie(k,rg):
    """la grande vitre des chambres et du salon, prise dans la roche : cadre de béton, montants d'acier, intérieur chaud derrière le verre"""
    z=bord(VX)-1.72;x0,x1=VX-VL,VX+VL;h=VY1-VY0;ym=(VY0+VY1)/2
    k.boite('betonm',VX,VY0-.42,z-.55,2*VL+1.5,.84,1.6,.04,seg=2);k.boite('betonm',VX,VY1+.34,z-.45,2*VL+1.5,.68,2.0,.04,seg=2);[k.boite('betonm',VX+e*(VL+.38),ym,z-.55,.76,h+.1,1.6,.04,seg=2) for e in(-1,1)]
    k.boite('galva',VX,VY0+.012,z+.05,2*VL,.024,.34,.004);k.boite('acierb',VX,VY1+.02,z+.56,2*VL+1.3,.07,.10,.006)
    M=np.linspace(x0,x1,11);[k.boite('acierb',float(x),ym,z-.30,.10,h,.16,.008,seg=2) for x in M];[k.boite('acierb',VX,y,z-.30,2*VL,.09,.14,.006) for y in(VY0+.05,VY1-.62,VY1-.05)]
    k.tri('vitre_',[[(x0,VY0,z-.31),(x1,VY0,z-.31),(x1,VY1,z-.31)],[(x0,VY0,z-.31),(x1,VY1,z-.31),(x0,VY1,z-.31)]])
    # derrière : trois pièces peu profondes, éteintes ou éclairées comme dans la planque
    f=z-4.6;k.boite('coffs',VX,VY0-.72,z-2.6,2*VL,.1,4.4,0);k.boite('coffs',VX,VY1+.05,z-2.6,2*VL,.1,4.4,0);C=[x0,VX-3.6,VX+3.6,x1]
    for i,(a,b) in enumerate(zip(C,C[1:])):
        k.boite(('bordt_','endc','bleut_')[i],(a+b)/2,ym-.3,f,b-a,h+1.1,.1,0);k.boite('acierb',b,ym-.3,z-2.6,.14,h+1.1,4.2,0);[k.ipe('acierb',(a,VY1-.08,z-1.2-j*1.3),(b,VY1-.08,z-1.2-j*1.3),.18,.10,.010) for j in range(3)]
        k.boite(('neonr','chaud','lbleu')[i],(a+b)/2,VY1-.24,z-2.4,(b-a)*.55,.03,.05,0);k.boite('noir',(a+b)/2,VY1-.20,z-2.4,(b-a)*.6,.05,.12,.004)
    for x,l,m in((VX-8.2,1.7,'rose'),(VX+7.6,1.7,'bleut')): k.boite('acierb',x,VY0-.42,f+1.3,l,.5,2.1,.02);mou(k,m,x,VY0-.08,f+1.3,l,.24,2.1,4,8,plis=.01,graine=4)
    k.boite('alub',VX,VY0+.10,z-2.2,2.6,.05,1.0,.01);[k.boite('acierb',VX+e*1.2,VY0-.3,z-2.2,.05,.8,.8,0) for e in(-1,1)];ecran(k,'ecrancarte',VX-.4,VY0+.13,z-2.2,0,.7,.4);cachepot(k,VX+2.6,VY0-.6,z-1.1,.2,rg);rayonnage_(k,VX+2.4,f+.3)
    # échelle de crinoline, câbles et caméras de la falaise
    [k.tuyau('noir',[(VX+VL+1.6+i*.09,VY1+3-i*.3,z-1.0),(VX+VL+1.5+i*.09,VY1,z+.42),(VX+VL+1.35+i*.09,5.,z+1.0),(4.9+i*.09,3.9,z+1.5)],.022,7,.4,4) for i in range(3)]
    for e in(-1,1): x=VX+e*(VL-.4);k.boite('grisc',x,VY0-1.05,z+.55,.16,.16,.34,.02,seg=2,rx=.35);k.cyl('noir',(x,VY0-1.10,z+.70),(x,VY0-1.13,z+.78),.05,n=14);k.boite('ledr',x+.05,VY0-1.0,z+.73,.02,.02,.01,0);k.boite('acierb',x,VY0-.92,z+.35,.07,.2,.07,.004)
def rayonnage_(k,x,z):
    for j in range(4): k.boite('alub',x,VY0-.3+j*.62,z,2.0,.04,.34,.004);[k.boite(('kaki','sable','bordl','bleul','passp')[(i*3+j)%5],x-.85+i*.29,VY0-.13+j*.62,z,.23,.24,.24,.02,seg=2) for i in range(7) if (i+j)%4]
    for e in(-1,1): k.boite('acierb',x+e*1.0,ymid(),z,.05,2.6,.34,.004)
def ymid(): return VY0+.8
def sapin(k,x,z,h,rg,det=1.,mort=False):
    """conifère : tronc fuselé, verticilles de rameaux tombants, chacun fait de fines palmes"""
    y=float(sol(x,z))-.15;r=h*.022+.03;a0=float(rg.uniform(0,6.28));pen=rg.normal(0,.02,2);tr=lambda t:np.array([x+pen[0]*t*h,y+t*h,z+pen[1]*t*h])
    n=7 if det>.6 else 5;[k.cyl('ecorce',tuple(tr(a)),tuple(tr(b)),r*(1-a)+.008,r*(1-b)+.008,n=n,bouts=False) for a,b in((0,.25),(.25,.6),(.6,1.))]
    T=[[],[]];V=int(h*(3.0 if det>.6 else 1.7));b0=.12 if not mort else .25
    for i in range(V):
        t=b0+(1-b0)*(i/V)**.92;L=(1-t)**.80*h*.235+.12;m=6 if det>.6 else 5
        for j in range(m):
            if mort and rg.random()<.45: continue
            a=a0+i*1.1+j*2*np.pi/m+float(rg.normal(0,.16));l=L*float(rg.uniform(.72,1.12));d=np.array([np.cos(a),0,np.sin(a)]);p=tr(t)+np.array([0,float(rg.normal(0,.05)),0]);tomb=-.30-.35*(1-t);s=np.array([-d[2],0,d[0]])
            if mort: k.cyl('ecorce',tuple(p),tuple(p+d*l*.7+np.array([0,.10*l,0])),.016,.004,n=4,bouts=False);continue
            q=lambda u:p+d*l*u+np.array([0,tomb*l*u*u+.10*l*u,0]);w=l*.24
            K=((.18,.62,.8),(.42,.92,1.),(.66,1.12,.7)) if det>.6 else ((.15,1.08,1.1),)
            for u0,u1,e in K:
                A,B_=q(u0),q(min(1,u1));c=q((u0+u1)/2)
                for sg in(-1,1):
                    E=c+s*sg*w*e+d*l*.10+np.array([0,-.10*l,0]);T[int(rg.random()<.5)]+=[[A,E,B_],[A,B_,E]]
                if det>.6: T[0]+=[[A,B_,c-np.array([0,.20*l,0])],[A,c-np.array([0,.20*l,0]),B_]]
    for m,t in zip(('aig0','aig1'),T):
        if t:
            t=np.array(t);o=t.mean(1)-np.array([x,0,z]);o[:,1]=h*.12;o/=np.linalg.norm(o,axis=1,keepdims=True);k.tri(m,t,np.repeat(o[:,None],3,1))
def foret(k,rg):
    P=[(-9.5,24,9.5),(-11.5,17,7.5),(-13,31,11),(10.5,27,8.5),(12.8,19,10),(11.6,37,7.),(-10.8,41,8.8),(-15,36,12),(14.8,33,11.5),(-14.5,8,8.2),(13.8,8.5,7.4),(16,45,8),(-7.8,49.5,6.4)]
    for i,(x,z,h) in enumerate(P): sapin(k,x,z,h,rg,1.,i in(4,10))
    n=0;t=0
    while n<150 and t<4000:
        t+=1;a=float(rg.uniform(-52,52));z=float(rg.uniform(-4,64));c=abs(a)-float(demi(z))
        if c<1.5 or float(distance(a,z))<5 or z<float(bord(a))+3 or float(fbm(np.array(a*.05),np.array(z*.05+3),3))<-.12: continue
        y=float(sol(a,z));g=np.hypot(float(sol(a+.5,z))-y,float(sol(a,z+.5))-y)*2
        if g>.95: continue
        sapin(k,a,z,float(rg.uniform(5,12)),rg,.4,rg.random()<.10);n+=1
    for i in range(70):
        a=float(rg.uniform(-46,46));z=float(rg.uniform(70,95));y0=float(sol(a,z));h=float(rg.uniform(4,8.5));lim=3.0-np.hypot(z-54,a)*.10 if abs(a)<24 else 9;
        if y0+h<lim+1.5: sapin(k,a,z,h,rg,.4,rg.random()<.08)
    print('sapins',n)
def pierres(k,rg):
    """blocs tombés de la falaise, bourrelet de rochers du rebord, cailloux du chemin"""
    G=[(-5.2,-5.0,1.25),(-7.6,-4.2,1.7),(-6.4,-2.4,.7),(7.9,-4.6,1.5),(9.6,-3.4,1.0),(10.9,-1.2,.62),(-11.5,-1.8,1.4),(-9.4,14.5,1.1),(8.8,13.8,.9),(-7.2,30.5,.8),(9.2,34.,1.3),(-6.,45.5,1.0)]
    R=[(float(x),57.6+3.2*np.sin(x*.11)+.004*x*x+float(rg.normal(0,.7)),float(rg.uniform(.7,2.0))) for x in np.arange(-34,30,2.1) if float(distance(x,58))>3.0]
    G+=[(24.2,54.6,1.7),(25.6,57.2,2.1),(24.6,59.9,1.5),(27.8,55.6,1.4),(23.4,57.6,.75),(28.2,58.9,1.7),(23.1,52.6,1.1)]                      # éboulement : le chemin vers Vesper est coupé
    F=[(float(bx),float(bord(bx))+float(rg.uniform(.6,2.6)),float(rg.uniform(.3,1.1))) for bx in rg.uniform(-40,42,46) if abs(bx-1.2)>5.5]
    E=[]
    while len(E)<70:
        a,z=float(rg.uniform(-40,40)),float(rg.uniform(0,56))
        if abs(a)-float(demi(z))>-1. and float(distance(a,z))>4: E.append((a,z,float(rg.uniform(.35,1.5))))
    rochers(k,'bloc',[(x,float(sol(x,z))-t*.10,z,t) for x,z,t in G+R+F+E],rg)
    for i in range(46):
        q=float(rg.uniform(0,1));z=-6+q*62;x=float(np.interp(z,CHEMIN[:8,1],CHEMIN[:8,0]))+float(rg.choice([-1,1])*rg.uniform(1.4,4.6));eclats(k,'bloc',x,z,.8,.8,5,rg,float(sol(x,z))-.02,(.03,.15))
def herbes(k,rg):
    n=0;X=[];Z=[]
    c=rg.uniform([-19,-4],[19,57],(5200,2));d=distance(c[:,0],c[:,1]);w=fbm(c[:,0]*.22,c[:,1]*.22,3);o=(d>1.5)&(w>-.08)&(c[:,1]>bord(c[:,0])+1.2)&(fbm(c[:,0]*.13+7,c[:,1]*.13,4)<.40);c=c[o]
    q=np.repeat(c,5,0)+rg.normal(0,.13,(len(c)*5,2));near=distance(q[:,0],q[:,1])<9;q=q[near|(rg.random(len(q))<.45)];y=sol(q[:,0],q[:,1])-.02;touffes(k,q[:,0],q[:,1],y,rg,(.08,.36),.62);print('brins',len(q))
    for x,z in((-5.4,6.5),(5.2,11),(-6.4,21),(6.4,24),(-4.8,35.5),(6.9,42.5),(-9.2,3.5),(9.6,3.0),(-3.4,52)): buisson_(k,x,z,rg)
def buisson_(k,x,z,rg):
    from zones.commun import buisson as b;b(k,x,float(sol(x,z))-.05,z,.55,.65,rg,26)
def poste_(k,rg):
    """poste d'AEGIS : murets de sacs, filet, mât de projecteurs, brasero, caisses, chicane en travers du chemin"""
    y=lambda x,z:float(sol(x,z));sg=lambda x,z,ry,n,r:sacs(k,x,z,ry,n,r,rg,y(x,z)-.05,'jute')
    sg(-3.4,-2.6,.25,5,6);sg(-4.75,-3.6,1.45,4,6);sg(5.9,-2.5,-.22,5,6);sg(7.2,-3.6,-1.45,4,6);sg(-3.5,7.6,.12,4,4);sg(3.7,10.6,-.18,4,4)
    herisson_(k,-3.6,15.2,.4,rg);herisson_(k,2.6,15.8,1.3,rg);herisson_(k,-5.4,14.4,.9,rg);barbele(k,(-10.4,y(-10.4,14.2),14.2),(-4.6,y(-4.6,15),15.0));barbele(k,(3.4,y(3.4,16),16.),(10.8,y(10.8,15.2),15.2))
    # auvent de filet au-dessus de l'entrée, sur mâts d'aluminium
    [(k.cyl('alub',(x,y(x,z)-.1,z),(x,4.75,z),.045,n=12),k.boite('alub',x,y(x,z)+.02,z,.26,.03,.26,.004)) for x,z in((-3.3,-2.0),(5.7,-2.0))]
    k.cyl('alub',(-3.3,4.72,-2.),(5.7,4.72,-2.),.035,n=10);filet(k,-3.5,5.9,-6.9,-1.9,4.72,rg,.42,30);[k.cyl('corde',(x,4.72,-2.),(x+e*2.2,y(x+e*2.2,1.2),1.2),.008,n=5,bouts=False) for x,e in((-3.3,-1),(5.7,1))]
    # drapeau du refuge, panneaux
    drapeau_(k,-5.6,5.2,-5.3,1.15,1.9);panneaux(k,rg)
    projecteur(k,-5.9,y(-5.9,-1.2),-1.2,.55,2.0);projecteur(k,8.3,y(8.3,-1.6),-1.6,-.6,2.0);groupe(k,9.4,y(9.4,-3.8)+.05,-3.8,-.5);jerrycan(k,8.4,y(8.4,-4.4),-4.4,.3);jerrycan(k,8.75,y(8.7,-4.6),-4.65,.2,'sable')
    brasero(k,-5.7,.9,rg) if 0 else feu_(k,-6.2,1.3,rg);malle(k,-7.5,y(-7.5,1.9),1.9,1.3);malle(k,-6.6,y(-6.6,2.9),2.9,.3,.7,.32,.42,'vertm');k.cyl('kaki',(-5.0,y(-5,2.3),2.3),(-5.0,y(-5,2.3)+.44,2.3),.19,n=24,ch=.01);tasse(k,-6.5,y(-6.6,2.9)+.36,2.9,'emailb',1.)
    paquetage(k,6.55,y(6.6,-1.4),-1.35,2.6,rg);malle(k,6.9,y(6.9,-4.9)+.02,-4.9,-.2);malle(k,6.95,y(6.9,-4.9)+.36,-4.9,-.1,.6,.28,.4,'sable');bidon(k,-6.1,y(-6.1,-3.),-3.,'kaki');bidon(k,-6.75,y(-6.7,-2.6),-2.6,'orangem');munitions(k,-3.0,y(-3,-2.6)+.98,-2.62,.25);munitions(k,5.5,y(5.5,-2.5)+.98,-2.55,-.22,'kaki')
    # câbles : de la baie au groupe, le long de l'arche, vers la galerie
    k.tuyau('noir',[(9.3,.5,-4.1),(8.6,.10+y(8.6,-5.4),-5.6),(5.4,.12,-6.6),(4.6,2.2,-7.4),(3.9,3.4,-7.9),(1.2,4.5,-8.4),(1.2,3.9,-10.4)],.022,8,.3,4);[baladeuse(k,x,yy,z) for x,yy,z in((-1.6,3.55,-7.0),(4.0,3.55,-7.0),(1.2,3.75,-4.2))]
    k.cyl('noir',(1.2,3.95,-4.2),(1.2,4.45,-4.2),.008,n=5,bouts=False);[k.cyl('noir',(x,3.75,-7.0),(x,4.4,-7.0),.008,n=5,bouts=False) for x in(-1.6,4.0)]
    k.boite('alub',4.55,1.45,-6.05,.30,.42,.16,.012,seg=2,ry=-.5);k.boite('ledv',4.51,1.52,-5.955,.05,.05,.02,0,ry=-.5)
def feu_(k,x,z,rg):
    import bmesh;n0=len(k.P);brasero(k,x,z,rg);d=float(sol(x,z))-.02
    for i in range(n0,len(k.P)): P=np.array(k.P[i],float);P[...,1]+=d;k.P[i]=P.astype('f4')
def drapeau_(k,x,y,z,w,h):
    n0=len(k.P);from_poste(k,x,y,0.,w,h)
    for i in range(n0,len(k.P)): P=np.array(k.P[i],float);P[...,2]=z-P[...,2];P[...,0]=2*x-P[...,0];N=np.array(k.N[i],float);N[...,2]*=-1;N[...,0]*=-1;k.P[i]=P.astype('f4');k.N[i]=N.astype('f4')
    k.cyl('alub',(x-w/2-.1,y+.02,z+.02),(x+w/2+.1,y+.02,z+.02),.018,n=8);[k.cyl('corde',(x+e*w/2,y+.02,z+.02),(x+e*w/2,y+.6,z-.6),.006,n=5,bouts=False) for e in(-1,1)]
def from_poste(k,x,y,z,w,h):
    from zones.poste import drapeau
    k.mat('etend','5a2438','tissu',.96);k.mat('etendr','e26a9b','tissu',.96)
    class Q:
        def tri(s,q,*r): k.tri({'bordt':'etend','roset':'etendr'}[q],*r)
    drapeau(Q(),x,y,z,w,h)
def panneaux(k,rg):
    """panneau peint à la main au bord du chemin, vieux poteau indicateur de Vesper"""
    y=lambda x,z:float(sol(x,z));x,z=-4.5,25.5;[k.cyl('alub',(x+e*.5,y(x,z)-.2,z),(x+e*.5,1.75+y(x,z),z),.03,n=10) for e in(-1,1)];h=y(x,z)+1.32;k.boite('toler',x,h,z+.03,1.5,.86,.02,.004);k.boite('grisc',x,h,z+.045,1.36,.72,.006,.003)
    lettres(k,'noir','HALTE',(x,h+.17,z+.052),(0,0,1),.24,.004);lettres(k,'rougep','ZONE GARDÉE',(x,h-.06,z+.052),(0,0,1),.115,.004);lettres(k,'noir','AEGIS  ·  MAINS VISIBLES',(x,h-.24,z+.052),(0,0,1),.070,.004)
    x,z=5.2,47.2;h=y(x,z);k.cyl('rouillev',(x,h-.2,z),(x+.10,h+2.35,z),.045,n=10)
    for j,(t,a,m) in enumerate((('VESPER  6 km',-.25,'bleul'),('COL FERMÉ',.35,'grisl'))): q=repere(x+.09,h+2.05-j*.36,z,a);c=np.array(q(.42,0,.05)) if callable(q) else np.array([x+.5,h+2.05-j*.36,z+.05]);k.boite(m,float(c[0]),float(c[1]),float(c[2]),1.25,.27,.02,.004,ry=a);lettres(k,'passp',t,(float(c[0]+np.sin(a)*.012),float(c[1]),float(c[2]+np.cos(a)*.012)),(float(np.sin(a)),0,float(np.cos(a))),.12,.003)
def epaves(k,rg):
    """trace de la guerre : blindé d'ORDRE calciné au bord du rebord, drone abattu, casques sur des piquets"""
    n0=len(k.P);x,z=-8.2,45.;blinde(k,x,z,.7,rg,False);d=float(sol(x,z))-.22
    for i in range(n0,len(k.P)): P=np.array(k.P[i],float);P[...,1]+=d;k.P[i]=P.astype('f4')
    for x,z in((7.1,30.),(7.9,30.6),(7.5,31.5)):
        h=float(sol(x,z));k.cyl('rouillev',(x,h-.1,z),(x+.03,h+.95,z),.022,n=8);k.cyl('kaki',(x+.03,h+.90,z),(x+.03,h+.96,z),.145,.138,n=22);k.cyl('kaki',(x+.03,h+.96,z),(x+.03,h+1.04,z),.138,.09,n=22);k.cyl('kaki',(x+.03,h+1.04,z),(x+.03,h+1.07,z),.09,.02,n=22);k.boite('acierc',x+.03,h+.62,z+.03,.03,.05,.002,0);rochers(k,'bloc',[(x+u,h-.03,z+v,.16) for u,v in((.18,.1),(-.17,.12),(.02,.22),(-.05,-.2))],rg)
def matieres_(k):
    matieres(k);M=k.mat
    from zones.guerre import matieres as g_;g_(k)
    M('therbe','4a4c34','herbe',.97,detail=1);M('tchemin','6b5f52','gravier',.95,detail=1);M('trocher','5d5550','roche',.93,detail=1);M('paroi','60574f','roche',.93,detail=1);M('bloc','5f5750','roche',.93,detail=1)
    M('aig0','232d22','peint',.95,detail=1);M('aig1','2e3a28','peint',.95,detail=1);M('vitre_','aebfc6','verre',.05,verre=1,o=.22);M('bordt_','4a2030','platre',.9);M('bleut_','243f58','platre',.9);M('betonm','6f6a62','coffrage',.88);M('orangem','a5552a','metal',.6);M('braise','ff5a1e','lueur',em=22)
def geometrie():
    k=Kit();matieres_(k);rg=np.random.default_rng(2189);terrain(k,rg);falaise(k,rg);baie(k,rg);pierres(k,rg);poste_(k,rg);epaves(k,rg);foret(k,rg);herbes(k,rg);return fin(k)
def contexte():
    import zones.antre as A;k=Kit();A.matieres_(k);A.coque(k,np.random.default_rng(5));return fin(k)
def observateurs():
    P=[(float(x),float(sol(x,z))+h,float(z)) for h in(.9,1.8,3.2) for x,z in((1.2,-7),(1,-2),(-3,2),(5,2),(-7,-1),(8,0),(-1,8),(-8,9),(8,10),(-1.6,18),(-8,20),(7,20),(0,28),(-7,30),(8,30),(1.4,38),(-5,40),(7,42),(4,48),(-4,50),(12,51),(-9,53),(18,54),(0,54))];return P+[(1.2,1.7,-12),(0,6,30),(0,9,45),(1.2,1.2,-16)]
def peindre(P,N,md,noms,c):
    """teinte des sols et des roches, sommet par sommet : lits ocre et gris, coulures sombres, lichen, terre foulée, herbe roussie"""
    c=c.copy();I=lambda *n:np.isin(md,[i for i,x in enumerate(noms) if x in n]);lin=lambda h:np.array([(lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4)]);mel=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
    x,y,z=P[...,0],P[...,1],P[...,2]
    s=I('trocher','paroi','bloc')
    if s.any():
        X,Y_,Z=x[s],y[s],z[s];lit=np.clip(.5+1.1*fbm(X*.03+Z*.02,Y_*.55,4),0,1);col=mel(lin('4b4642'),lin('7d6f61'),lit);col=mel(col,lin('8a6a50'),np.clip(1.6*fbm(X*.09+40,Y_*.3+Z*.09,3)-.1,0,.75));col=mel(col,lin('2d2b2a'),np.clip(1.9*fbm(X*.55+Z*.4,Y_*.05,3)-.25,0,.75)*(1-np.clip(N[s][...,1],0,1)));mo=np.clip((N[s][...,1]-.55)*2.2,0,1)*np.clip(.6+1.2*fbm(X*.4,Z*.4+9,3),0,1);c[s]=mel(col,lin('4d4f35'),mo*.75)
    s=I('therbe','tchemin')
    if s.any():
        X,Z=x[s],z[s];d=distance(X,Z);b=fbm(X*.35,Z*.35,4);h=mel(lin('3d4230'),lin('5f5a44'),np.clip(.5+1.1*b,0,1));h=mel(h,lin('4e4335'),np.clip(1.5*fbm(X*.12+7,Z*.12,3),0,.7));g=mel(lin('5f5548'),lin('83766a'),np.clip(.5+b,0,1));g=mel(g,lin('4a4138'),np.exp(-((d-.78)/.26)**2)*.65);v=pas_(d+.8*b,1.5,3.6);pi=pas_(fbm(X*.13+7,Z*.13,4),.22,.40);c[s]=mel(g,h,v*(1-pi*.8))
    return c
def lumieres(g):
    g['monde']('vallee.hdr',1.0);soleil((1.,.62,.47),2.6,nom='soleil',vers=tuple(SOLEIL),ang=.02)
    for x,y,z in((-1.6,3.5,-7.0),(4.0,3.5,-7.0),(1.2,3.7,-4.2)): lampe(g,(x,y,z),32,(1,.72,.42),.05)
    lampe(g,(-6.2,.95,1.3),42,(1,.42,.14),.16)
    for x,z,v in((-5.9,-1.2,(-1,0,8)),(8.3,-1.6,(3,0,8))): g['projecteur']((x+(v[0]-x)*.05,2.1,z+.3),v,260,(.86,.92,1.),62)
    z=-10.6
    for x,c,w in((VX-7.3,(1,.40,.62),90),(VX,(1,.76,.5),120),(VX+7.3,(.45,.72,1),90)): g['surface']((x,VY1-.3,z-1.6),(x,VY0,z-1.6),w,c,4.,.3)
