# sas d'isolement, hall de transfert et quai d'extraction au bord du vide ; façade arrière dont les fenêtres s'allument
from zones.enceinte import *
from zones.falaise import LUNE,soleil
from zones.rocher import *
ROCHER=('blocf',)
PLAN=(.10,1.0);CENTRE=(0.,3.,-66.);DMAX=70;SALE=.7;MOUILLE=.12;EXPO=2.9;COUPE=1.1;POSE=0;KVU=2
def mur_fort(F,a,b,h,rg,pas=2.,bas=True):
    n=max(1,round((b-a)/pas))
    for i in range(n): u,v=a+(b-a)*i/n,a+(b-a)*(i+1)/n;F.e('bprison',u+.012,v-.012,1.2,h,-.2,0,.02);F.e('portepc',u+.006,v-.006,0,1.18,-.2,.01,.012)
    F.e('acps',a,b,1.18,1.23,0,.03,.004)
def sas(k,rg):
    dallage(k,('bdalle','bdalle'),[(-3.75,3.75,-48.,-44.)],1.9,.012,.005);k.boite('bprisons',0,4.86,-46.,7.9,.2,4.2,0)
    for s in(-1,1): F=Face(k,'z',s*3.75,-s);mur_fort(F,-48,-44,4.76,rg);coulures(F,[(-45.,4.7,1.1,2.9,'n'),(-47.2,4.7,1.,2.4,'s')],rg,.008);k.boite('bprisons',s*2.80,2.38,-46.,1.9,4.76,.32,.04);k.boite('acps',s*1.90,1.64,-46.,.12,3.3,.44,.02);[k.boite('jaunep',s*1.99,.35+j*.42,-45.81,.10,.20,.02,.002) for j in range(7)];hublot(k,s*2.75,2.6,-45.83,(0,0,1),16,RO,'lampr',r=.10)
    k.boite('bprisons',0,4.05,-46.,3.9,1.42,.32,.02);k.boite('acps',0,3.32,-46.,4.0,.12,.44,.02);Face(k,'x',-45.84,1).img('p-iso',0,4.05,1.5,.26,.012,1.2,True)
    plafonnier(k,0,4.62,-45.,1.3,'x',22,FD);plafonnier(k,0,4.62,-47.2,1.3,'x',0,FD,'noir')
def transfert(k,rg):
    """là où l'on range ce qu'on a pris aux gens : casiers numérotés, sacs, chaussures"""
    dallage(k,('bdalle','bdalle'),[(-5.5,5.5,-66.,-48.)],2.2,.012,.005);k.boite('bprisons',0,5.57,-57.,11.2,.22,18.2,0);N=Face(k,'x',-48.,-1);Q=Face(k,'x',-63.8,1);D=Face(k,'x',-64.2,-1)
    for s in(-1,1):
        F=Face(k,'z',s*5.5,-s);mur_fort(F,-66,-48,5.45,rg,2.25);[F.e('bprisons',z-.2,z+.2,0,5.45,0,.2,.03) for z in(-49.2,-53.9,-57.8,-61.7)];cables(F,-63.6,-48.3,4.2,rg,.3,7,.28);coulures(F,[(-50.5,5.4,1.,2.8,'n'),(-55.6,5.4,1.2,3.,'s'),(-60.,5.4,1.,2.5,'r')],rg,.008)
        for G in(N,): G.e('bprison',s*3.75,s*5.5,0,5.45,-.2,0,.02)
        for G in(Q,D): G.e('bprison',s*1.86,s*5.5,0,5.45,-.2,0,.02);G.e('acps',s*1.80,s*2.0,0,3.5,-.1,.10,.01)
        for z in(-51.92,-55.82,-59.72,-63.62):
            zc=z if z>-63 else -62.98;L=2.3 if z>-63 else 1.5;x=s*4.78
            for a in(-L/2+.03,0,L/2-.03): [k.boite('acps',x+b*.29,1.0,zc+a,.045,2.0,.045,.004) for b in(-1,1)]
            for h in(.14,.72,1.30,1.90): k.boite('tolep',x,h,zc,.62,.03,L,.004)
            n=int(L/.38)
            for r in range(3):
                for j in range(n):
                    q=rg.random();v=zc-L/2+.22+j*(L-.3)/max(1,n-1)
                    if q<.50: k.boite(('boisp','tolep','papierp')[int(rg.integers(3))],x,.155+.58*r+.14,v,.46,.26,.30,.01);k.boite('papierp',x-s*.232,.155+.58*r+.15,v,.004,.07,.12,0)
                    elif q<.72: mou(k,('toile','toilec','toileg')[int(rg.integers(3))],x,.155+.58*r+.10,v,.40,.20,.30,5,5,0,0,0,.05,int(rg.integers(99)))
                    elif q<.86: [k.cyl('noir',(x-s*.18,.16+.58*r,v+t),(x-s*.18,.28+.58*r,v+t),.045,.04,n=10,ch=.01) or k.boite('noir',x-s*.24,.19+.58*r,v+t,.20,.07,.085,.02) for t in(-.06,.06)]
    N.e('bprison',-3.8,3.8,4.76,5.45,-.2,0,.02)
    for G in(Q,D): G.e('bprison',-1.9,1.9,3.46,5.45,-.2,0,.02);G.e('acps',-2.,2.,3.42,3.58,-.1,.12,.01)
    Q.img('p-quai',0,4.1,2.5,.29,.012,1.2,True);D.img('p-quai',0,4.1,2.5,.29,.012,1.,True);N.img('p-regle',-4.6,2.4,1.1,.28,.012)
    for z,w in((-50.5,120),(-55.,0),(-59.5,120)): plafonnier(k,0,4.9,z,1.7,'x',w,FD,'lampf' if w else 'noir',susp=5.4)
    conduite(k,[(-4.9,4.85,-48.3),(-4.9,4.85,-63.7)],.11,'peintv',13,2.5);conduite(k,[(5.1,4.9,-48.3),(5.1,4.9,-63.7)],.07,'rou',11,2.1)
    # commande de la porte blindée : colonne, volant, manomètre
    k.boite('portep',2.95,.60,-49.,.56,1.20,.46,.02);k.boite('acps',2.95,1.26,-48.98,.62,.12,.52,.012);volant(k,2.95,1.30,-49.,(0,1,0),.20,'peintr');k.cyl('acpc',(2.95,.95,-48.76),(2.95,.95,-48.72),.08,n=18);k.cyl('ivoireu',(2.95,.95,-48.72),(2.95,.95,-48.717),.068,n=18);hublot(k,2.95,1.9,-48.12,(0,0,-1),10,RO,'lampr',r=.07)
    k.tuyau('cablen',[(3.2,.1,-49.),(3.6,.05,-48.7),(3.6,.05,-48.2)],.03,7,.1,3)
def quai_(k,rg):
    """plateforme au-dessus de la mer : dalle, parapets, feux de bord, bollards, jambes de béton dans le ressac"""
    dallage(k,('bdalle','bdalle'),[(-7.6,7.6,-84.,-66.)],3.,.016,.006)
    for s in(-1,1):
        for i in range(6): z=-67.5-3*i;k.profil('bprisons',[(-.17,0),(.17,0),(.12,.94),(-.12,.94)],(s*7.41,0,z+1.48),(s*7.41,0,z-1.48))
        for z in(-69,-75,-81.): k.boite('lampa',s*7.22,.60,z,.03,.07,.24,.004);lum((s*6.8,.55,z),8,CH,r=.06)
        k.boite('bprison',s*6.55,2.72,-66.1,2.1,5.45,.34,.03);hublot(k,s*6.3,3.2,-66.28,(0,0,-1),44,CH)
        for z in(-72.,-80.): k.boite('bprison',s*5.,-17.3,z,2.2,34.,2.2,.08);k.boite('bprisons',s*5.,-1.1,z,3.,1.1,3.,.08);k.boite('bprisons',s*5.,-32.2,z,3.6,2.4,3.6,.15)
    k.profil('bprisons',[(-.12,0),(.12,0),(.10,1.2),(-.10,1.2)],(-7.6,0,-84.1),(7.6,0,-84.1));k.boite('bprisons',0,-.42,-75.,15.6,.56,18.4,.05)
    for z in(-72.,-80.): k.ipe('rou',(-7.4,-.95,z),(7.4,-.95,z),.6,.35,.03)
    w=np.linspace(0,2*np.pi,49);[k.quad('craiep',*[(r*float(np.cos(t)),.006,-76.+r*float(np.sin(t))) for r,t in((5.5,w[i]),(5.3,w[i]),(5.3,w[i+1]),(5.5,w[i+1]))]) for i in range(48) if i%6!=5]
    for s in(-1,1): k.boite('craiep',s*1.5,.005,-76.,.2,.004,3.,0)
    k.boite('craiep',0,.005,-76.,2.8,.004,.2,0)
GARDE=('noir','v-fen1','v-fen2','v-fen3','v-fen4')   # fenêtres de la façade : vues du large, sous tous les angles
def dos(k,rg):
    """façade arrière et mur de soutènement jusqu'à la mer ; quatre groupes de fenêtres s'allument au départ"""
    for j in range(4): lumiere_part(k,f'fen{j+1}');k.mt[k.T[f'v-fen{j+1}']].update(c=[1.,.56,.24],em=2.2)
    F=Face(k,'x',-66.25,-1);q=0
    for s in(-1,1):
        a,b=(-40.,-7.6) if s<0 else (7.6,40.);t=mur_baies(k,F,a,b,0.,4,2.9,.50,1.15,rg,allumees=.0);k.boite('bprison',(a+b)/2,t/2,-60.,b-a-.1,t-.1,11.8,.05);k.boite('bprisons',(a+b)/2,t+.28,-60.,b-a+.4,.28,13.,.05);n=int(round(32.4/2.9));p=32.4/n
        F.e('noir',a+.05,b-.05,.5,t-.3,-.60,-.37,0);k.boite('bprison',(a+b)/2,-17.5,-66.3,b-a+.2,34.,.5,0)   # rien ne se voit au travers, ni par les baies ni par les joints du soutènement
        for r in range(4):
            for i in range(n):
                u=a+(i+.5)*p;y=.9+r*3.3+.55+.575;F.e('noir',u-.27,u+.27,y-.60,y+.60,-.345,-.325,0)   # fond de cellule : jamais de jour à travers
                if rg.random()<.62: F.e(f'v-fen{1+int(rg.integers(4))}',u-.25,u+.25,y-.575,y+.575,-.318,-.314,0);q+=1
        for i in range(7): x0=a+(b-a)*i/7;k.boite('bprison',x0+(b-a)/14,-17.5,-67.,(b-a)/7-.04,34.,1.9,.05);k.boite('bprisons',x0,-17.,-68.3,.9,33.,2.2,.10)
        barbele(k,(a,.0,-68.),(b,0,-68.));k.boite('bprisons',(a+b)/2,-.25,-67.3,b-a,.5,2.4,.05)
    F.e('bprison',-7.6,7.6,5.45,9.9,-.3,0,.03);F.e('bprisons',-7.7,7.7,9.9,10.15,-.4,.12,.03);k.boite('bprison',0,-17.5,-66.9,15.,34.,1.4,.05)
    for i in range(5): u=-5.8+2.9*i;meurtriere(k,F,u,7.7,.50,1.15);F.e(f'v-fen{1+i%4}',u-.25,u+.25,7.7-.575,7.7+.575,-.318,-.314,0)
    eboulis(k,'blocf',[(float(x),-32.9+float(rg.uniform(-.5,.8)),-69.5-float(rg.uniform(0,11)),float(rg.uniform(.9,2.9))) for x in np.linspace(-39,39,64)],rg);mirador(k,-24.,-62.,18.,math.pi,rg)
def geometrie():
    k=debutp();rg=np.random.default_rng(1407);sas(k,rg);transfert(k,rg);quai_(k,rg);dos(k,rg);lum((0,8.,-67.2),120,CH,110,(0,0,-73.),r=.4);hublot(k,0,8.9,-66.5,(0,-.4,-.9),0,CH,'lampc');geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,h,z) for x in(-2.6,0,2.6) for z in(-44.8,-47.2) for h in(1.,1.8)]+[(x,h,z) for x in(-3.8,-1.5,1.5,3.8) for z in np.arange(-62.8,-48.5,2.4) for h in(1.,1.8)]+[(x,h,z) for x in(-6,-2.,2.,6) for z in(-65.,-68.,-72.,-76.,-80.,-83.) for h in(1.2,2.4)]+[(0,7.,-92.),(-9,11.,-98.),(10,4.,-96.)]+[(-15.5,6,-97),(-18,11,-104),(-21.5,16,-111),(-7,15,-106),(-8,18,-113),(-10,20.5,-123),(-12,22,-132),(-7,16,-108),(-10,25,-125),(-14,34,-142),(-2,18,-108),(6,30,-140),(-3.5,1.8,-85)]   # plans du départ
def lumieres(g): g['nuit'](.16,(.40,.46,.74));soleil(g);lampes8(g,geometrie.lum)
