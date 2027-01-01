# la prison entière vue de la mer : ailes et toits, hall sous verrière, second rang, chaufferie, miradors, enceinte et cap rocheux
import os
from zones.enceinte import *
from zones.roc import *
from zones.rocher import *
PLAN=(.5,1.6);CENTRE=(0.,24.,-40.);DMAX=14;SALE=.55;MOUILLE=.06;EXPO=2.9;COUPE=12.;COUPELOIN=14.;POSE=0;KVU=4;VOISINS=2;VOISINS_ROLES=('roche',)
GARDE=('noir','toit','bfac');ROCHER=('falaise','falaiseh','blocf')
def lis_(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def front(X):   # pied de la falaise côté large : le cap s'évase de part et d'autre du mur
    a=np.abs(X);return -66.5+np.where(a>41,(a-41)*.34+.0035*(a-41)**2,0)+3.2*np.sin(X*.075+.6)*lis_(41,60,a)
def champ(X,Y,Z):
    a=np.abs(X);dos=158.
    haut=np.where(a<43,-1.1,-1.1+lis_(43,54,a)*(3.2+2.6*fbm3(X*.045+3,Z*0+1,Z*.045,3))-lis_(78,135,a)*22)
    talus=.13*np.clip(-Y,0,40);d=np.maximum(front(X)-talus-Z,Z-dos);d=np.maximum(d,a-(118+.35*np.clip(-Y,0,40)));cote=d;d=np.maximum(d,Y-haut)
    lande=lis_(-3.5,-.5,Y-haut)*lis_(2,7,-cote);pres=(np.abs(d)<6.5)&(a>37);bru=np.zeros(d.shape,'f4');q=[v[pres].astype('f4') for v in(X,Y,Z)]
    bru[pres]=relief_par(*q,g=1.25,angle=-.2)*(1-.72*lande[pres])*lis_(38,47,a[pres])+1.1*lande[pres]*bruit3(q[0]*.12,q[1]*0+3,q[2]*.12)*lis_(44,52,a[pres]);D=-d+bru
    return np.where((a<41)&(Z>-66),np.minimum(D,-1.0-Y),D)
def cap():
    f='brut/large-cap2.npz'
    if os.path.exists(f) and not os.environ.get('REFAIRE'): z=np.load(f);return z['T'],z['N']
    from zones.falaise import sans_iles
    T,N=creuse(champ,(-150.,-36.,-100.),(150.,14.,100.),.85,100000,36,lambda c:(c[:,1]>-34.5)&(np.abs(c[:,0])<148)&(c[:,2]<98)&((np.abs(c[:,0])>39)|(c[:,2]<-66)));T,N=sans_iles(T,N,600);np.savez(f,T=T.astype('f4'),N=N.astype('f4'));return T,N
def toiture(k,x0,x1,z0,z1,y,rg,n=5,acro=.75):
    """toit-terrasse : gravier, acrotère de béton coiffé, souches, lanterneaux, gaines, flaque de lune"""
    k.boite('toit',(x0+x1)/2,y,(z0+z1)/2,x1-x0-.3,.16,z1-z0-.3,0)
    for z in(z0,z1): k.boite('bprisons',(x0+x1)/2,y+acro/2,z,x1-x0+.3,acro,.34,.03);k.boite('bprisonc',(x0+x1)/2,y+acro+.05,z,x1-x0+.5,.12,.56,.02)
    for x in(x0,x1): k.boite('bprisons',x,y+acro/2,(z0+z1)/2,.34,acro,z1-z0+.3,.03);k.boite('bprisonc',x,y+acro+.05,(z0+z1)/2,.56,.12,z1-z0+.5,.02)
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n+float(rg.uniform(-1,1));z=float(rg.uniform(z0+2.2,z1-2.2));g=i%4
        if g==0: k.boite('bprison',x,y+1.15,z,2.6,2.3,2.2,.04);k.boite('bprisonc',x,y+2.38,z,3.0,.16,2.6,.03);k.boite('acps',x+.4,y+.95,z-1.13,.9,1.9,.06,.01)   # édicule d'escalier
        elif g==1:
            k.boite('tolep',x,y+.95,z,3.2,1.5,1.7,.03);[k.cyl('acps',(x+u,y+1.7,z),(x+u,y+1.98,z),.55,.55,n=16) for u in(-.8,.8)];[k.boite('acps',x+u,y+.14,z,.12,.24,1.9,.01) for u in(-1.3,1.3)];k.cyl('galv',(x+1.6,y+1.,z),(x+4.6,y+1.,z),.30,n=14)
        elif g==2: [k.boite('bprisons',x+u,y+.9,z,.9,1.8,.9,.03) or k.cyl('acps',(x+u,y+1.8,z),(x+u,y+2.5,z),.20,n=12) or k.cyl('acps',(x+u,y+2.5,z),(x+u,y+2.62,z),.36,.30,n=12) for u in(-.7,.7)]
        else: k.boite('bprisons',x,y+.35,z,2.4,.5,1.5,.02);k.profil('fenb' if rg.random()<.5 else 'noir',[(-.6,0),(.6,0),(0,.55)],(x-1.1,y+.6,z),(x+1.1,y+.6,z))
def rang(k,F,a,b,h0,rangs,pas,rg,allumees=.10,niveau=3.3):
    """façade du second rang, à plus de cent mètres de l'œil : baies en retrait, appuis, bandeaux, contreforts"""
    n=max(1,int(round((b-a)/pas)));p=(b-a)/n;top=h0+rangs*niveau+1.1;F.e('bfac',a,b,h0-1.,h0+.95,-.36,0,0)
    for r in range(rangs):
        y=h0+.9+r*niveau;F.e('bfac',a,b,y+1.72,y+niveau+.05,-.36,0,0);F.e('bfac',a,b,y,y+.52,-.36,0,0);F.e('bprisons',a,b,y+niveau-.16,y+niveau,0,.09,.02);F.e('noir',a,b,y+.5,y+1.75,-.40,-.36,0)
        for i in range(n+1): F.e('bfac',max(a,a+i*p-(p-.56)/2),min(b,a+i*p+(p-.56)/2),y+.50,y+1.74,-.36,-.002,0)
        for i in range(n):
            u=a+(i+.5)*p;q=rg.random();F.e('bprisons',u-.5,u+.5,y+.40,y+.54,-.1,.14,.02)
            if q<allumees: F.e('fenj',u-.27,u+.27,y+.55,y+1.70,-.355,-.33,0)
            elif q<allumees*1.6: F.e('fenb',u-.27,u+.27,y+.55,y+1.70,-.355,-.33,0)
    F.e('bfac',a,b,h0+.9+rangs*niveau,top,-.36,.10,0)
    for i in range(0,n+1,2): u=min(b-.3,max(a+.3,a+i*p));F.e('bprison',u-.28,u+.28,h0-1.,top-.5,0,.36,.05)
    return top
def verriere(k,z0,z1,y,rg):
    """verrière du hall de détention : deux pans vitrés sur fermettes, lueur froide des coursives"""
    w=3.1;h=1.9;k.boite('bprisons',-w,y+.45,(z0+z1)/2,.3,.9,z1-z0,.03);k.boite('bprisons',w,y+.45,(z0+z1)/2,.3,.9,z1-z0,.03);n=int((z1-z0)/2.4)
    for s in(-1,1): k.quad('ver',*(lambda a,b,c,d:(a,b,c,d) if s<0 else (b,a,d,c))((s*w,y+.9,z0),(s*w,y+.9,z1),(0,y+.9+h,z1),(0,y+.9+h,z0)))
    for z,s in((z0,-1),(z1,1)): k.tri('ver',np.array([[(-w,y+.9,z),(0,y+.9+h,z),(w,y+.9,z)] if s<0 else [(w,y+.9,z),(0,y+.9+h,z),(-w,y+.9,z)]],float),np.tile(np.array([0,0,float(s)]),(1,3,1)))
    for i in range(n+1):
        z=z0+(z1-z0)*i/n
        for s in(-1,1): k.ipe('acps',(s*w,y+.95,z),(0,y+1.0+h,z),.16,.10,.012)
    for t in(.33,.66):
        for s in(-1,1): k.boite('acps',s*w*(1-t),y+.97+h*t,(z0+z1)/2,.07,.07,z1-z0,.005)
    k.boite('acps',0,y+1.04+h,(z0+z1)/2,.22,.12,z1-z0,.01)
def batiments(k,rg):
    k.mat('bfac','6d6c68','coffrage',.9,0.);k.mat('briqn','3a2c27','brique',.85,0.);k.mat('ver','3a5262','lueur',em=.20)
    for s in(-1,1):
        a,b=(-40.,-7.6) if s<0 else (7.6,40.)
        k.boite('bprison',(a+b)/2,7.2,-41.,b-a-.1,14.4,26.,.05);toiture(k,a-.1,b+.1,-66.4,-28.,14.72,rg,8)         # ailes du quai, dans toute leur épaisseur
        P=Face(k,'z',s*7.42,-s);rang(k,P,-65.8,-28.4,10.1,1,2.9,rg,.25);E=Face(k,'z',s*40.1,s);rang(k,E,-65.8,-28.4,0.,4,3.1,rg,.16)
        c,d=(-46.,-10.) if s<0 else (10.,46.);F=Face(k,'x',-10.,-1);t=rang(k,F,c,d,0.,6,3.0,rg,.15);k.boite('bprison',(c+d)/2,t/2,3.5,d-c-.1,t-.1,26.3,.05);toiture(k,c,d,-10.1,16.6,t+.05,rg,7)   # second rang, plus haut
        rang(k,Face(k,'z',s*10.,-s),-9.8,16.4,10.1,3,2.9,rg,.25);rang(k,Face(k,'z',s*46.,s),-9.8,16.4,0.,6,3.1,rg,.14)
        c,d=(-52.,-24.) if s<0 else (24.,52.);k.boite('bprison',(c+d)/2,9.5,60.,d-c,19.,24.,.05);rang(k,Face(k,'x',48.,-1),c,d,0.,5,3.0,rg,.12);toiture(k,c,d,48.,72.,19.1,rg,5)   # ailes de la frontière
    k.boite('bprison',0,5.,-25.,15.,10.,81.,.05);toiture(k,-7.5,7.5,-66.3,15.5,10.1,rg,3,.5);verriere(k,-61.,-22.,10.3,rg);verriere(k,-16.,12.,10.3,rg)
    # bloc central : administration et salle des machines, horloge arrêtée
    F=Face(k,'x',17.,-1);t=rang(k,F,-9.8,9.8,10.,4,2.8,rg,.3);k.boite('bprison',0,t/2,26.,19.5,t,17.6,.05);toiture(k,-9.8,9.8,17.,35.,t+.05,rg,4);F.cyl('bprisonc',(0,t-2.2,0),(0,t-2.2,.16),1.25,28);F.cyl('fenb',(0,t-2.2,.16),(0,t-2.2,.18),1.02,28);F.e('noir',-.05,.05,t-2.2,t-1.45,.18,.21,0);F.e('noir',0,.52,t-2.25,t-2.15,.18,.21,0)
    # cheminée de la chaufferie, cerclée, et son panache de suie sur le béton
    x,z=-27.,34.;k.boite('brique',x,4.,z,13.,8.4,10.,.05);k.boite('briques',x,8.5,z,13.5,.6,10.5,.04)
    k.cyl('briqn',(x,8.,z),(x,31.,z),1.75,1.15,n=28);[k.cyl('rou',(x,y,z),(x,y+.18,z),1.80-.0261*(y-8),1.80-.0261*(y-8),n=28) for y in np.arange(10,31,3.)];k.cyl('briques',(x,31.,z),(x,31.9,z),1.35,1.42,n=28);k.cyl('noir',(x,31.9,z),(x,31.92,z),1.1,n=24);[k.cyl('lampr',(x+1.45*math.cos(q),30.4,z+1.45*math.sin(q)),(x+1.45*math.cos(q),30.75,z+1.45*math.sin(q)),.16,n=10) for q in(0,2.1,4.2)]
    # château d'eau sur béquilles
    x,z=29.,33.;[k.cyl('bprisons',(x+3.1*math.cos(q),0,z+3.1*math.sin(q)),(x+2.5*math.cos(q),23.,z+2.5*math.sin(q)),.42,.34,n=12) for q in np.arange(6)*math.pi/3+.3]
    for y in(7.5,15.): w=np.arange(25)*np.pi/12;k.tuyau('bprisons',[(x+(3.1-.026*y)*math.cos(t),y,z+(3.1-.026*y)*math.sin(t)) for t in w],.26,8,.1,1)
    k.cyl('bprison',(x,22.6,z),(x,24.4,z),2.6,4.5,n=32);k.cyl('bprison',(x,24.4,z),(x,28.4,z),4.5,4.5,n=32);k.cyl('bprisonc',(x,28.4,z),(x,28.8,z),4.75,4.75,n=32);k.cyl('bprisons',(x,28.8,z),(x,30.1,z),4.5,.7,n=32);k.cyl('lampr',(x,30.1,z),(x,30.5,z),.18,n=10)
    # pylône radio
    x,z=3.2,30.
    for s,u in((-1,-1),(1,-1),(1,1),(-1,1)): k.cyl('acps',(x+s*.8,24.,z+u*.8),(x+s*.15,44.,z+u*.15),.07,.045,n=6)
    for i in range(9): y=24.5+2.1*i;r=.8-.0325*(y-24);r2=.8-.0325*(y+2.1-24);[k.cyl('acps',(x+a*r,y,z+b*r),(x+c*r2,y+2.1,z+d*r2),.03,n=5) for a,b,c,d in((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1))]
    k.cyl('lampr',(x,44.,z),(x,44.5,z),.20,n=10);k.cyl('lampr',(x,34.,z),(x,34.3,z),.14,n=10)
MIR=((-47.,-56.,13.,2.6),(47.,-54.,13.,-2.6),(-66.,-18.,12.,2.2),(66.,-14.,12.,-2.2),(-15.5,20.5,25.,3.14))
def enceinte_(k,rg):
    """mur d'enceinte posé sur le rocher, chemin de ronde, miradors allumés"""
    for s in(-1,1):
        L=[(41.,-64.5),(52.,-61.),(61.,-44.),(68.,-20.),(71.,10.),(69.,48.),(62.,80.)]
        for (x0,z0),(x1,z1) in zip(L[:-1],L[1:]):
            d=math.hypot(x1-x0,z1-z0);n=max(1,round(d/5.2));ry=math.atan2(s*(x1-x0),z1-z0)
            for i in range(n):
                t=(i+.5)/n;x,z=s*(x0+(x1-x0)*t),z0+(z1-z0)*t;k.boite('bprison',x,3.1,z,.62,10.6,d/n-.05,.03,ry=ry);k.boite('bprisonc',x,8.5,z,1.0,.20,d/n+.02,.02,ry=ry);k.boite('bprisons',x,2.6,z-.0,.95,9.6,.55,.04,ry=ry)
                if i%2==0: q=(math.cos(ry),-math.sin(ry));e=-s*.55;k.boite('acps',x+q[0]*e*-1,7.6,z+q[1]*e*-1,.22,.16,.34,.01,ry=ry);lum((x+s*1.6,7.2,z-.8),60,CH if i%4 else FD,r=.12)
            [k.cyl('acps',(s*x0,y,z0),(s*x1,y,z1),.03,n=4) for y in(8.9,9.2,9.5)];[k.cyl('acps',(s*(x0+(x1-x0)*t),8.5,z0+(z1-z0)*t),(s*(x0+(x1-x0)*t),9.6,z0+(z1-z0)*t),.05,n=5) for t in np.arange(0,1,2.6/d)]
    for x,z,h,ry in MIR: mirador(k,x,z,h,ry,rg)
    k.boite('bdalle',0,-.28,10.,122.,.3,150.,0)
def geometrie():
    k=debutp();rg=np.random.default_rng(1409);T,N=cap();g=T.mean(1);w=g[:,1]<-29.+1.2*np.sin(g[:,0]*.17);k.tri('falaise',T[~w],N[~w]);k.tri('falaiseh',T[w],N[w]);batiments(k,rg);enceinte_(k,rg)
    for s in(-1,1):   # lumière des cours : projecteurs bas entre les bâtiments, lavis sur les façades et la roche
        lum((s*24.,9.,-19.),900,CH,r=.5);lum((s*17.,12.,30.),700,CH,r=.5);lum((s*57.,6.,-30.),500,FD,r=.5);lum((s*38.,8.,32.),600,CH,r=.5)
        lum((s*47.,16.5,-58.5),1500,FD,46,(s*60.,-22.,-82.),r=.3)
    lum((0,15.,-4.),300,LN,r=.5);lum((-22.,19.,26.),500,CH,r=.4);lum((29.,12.,26.),500,CH,r=.4)
    eboulis(k,'blocf',[(s*float(x),-32.9+float(rg.uniform(-.6,1.)),float(front(np.array(s*x)))-7.5-float(rg.uniform(0,13)),float(rg.uniform(1.2,4.2))) for s in(-1,1) for x in np.linspace(42,112,46)],rg)
    geometrie.lum=list(LUM);return k.fin()
CAM=[(-15.5-6*q,5.5+10*q,-97-14*q) for q in(0,.5,1)]+[(-7-7*q,16+18*q,-108-34*q) for q in(0,.25,.5,.75,1)]
def loin(c): return np.zeros(len(c),bool)
def observateurs(): return [(x+a,y+b,z) for x,y,z in CAM for a in(-2.5,2.5) for b in(-.8,1.6)]
def contexte():
    import zones.quai as q
    return q.geometrie()
def lumieres(g): g['nuit'](.16,(.40,.46,.74));soleil(g,1.7);lampes8(g,geometrie.lum)
