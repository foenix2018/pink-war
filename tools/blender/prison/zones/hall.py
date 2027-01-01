# bloc de détention : deux étages de cellules, galeries, escalier, passerelle, verrière barreaudée ; cellule R04
from zones.prison import *
PLAN=(.10,1.0);CENTRE=(0.,3.4,-28.);DMAX=46;SALE=.7;MOUILLE=.06;EXPO=2.9;COUPE=1.;POSE=0;KVU=2
ZD=(-12.,-19.5,-26.5,-33.5,-43.9);PO=(-16.,-23.,-30.,-37.)
def facade(k,s,y0,rg,bas=True):
    """front de quatre cellules : poteaux de béton, soubassement, grilles, linteau, numéros au pochoir"""
    x=s*3.45
    for i,z in enumerate(ZD): k.boite('bprison',s*3.43,y0+2.3,z if 0<i<4 else z+(-.12 if i==0 else .12),.34,4.58,.44 if 0<i<4 else .30,.03) if bas or i<4 else None
    for i in range(4):
        a,b=ZD[i]-(.22 if i else .27),ZD[i+1]+(.22 if i<3 else .27);h=4.58 if bas else 3.58;n=('L' if s<0 else 'R')+('0' if bas else '1')+str(i+1)
        if not bas and i==3: b=-40.16
        c=PO[i];d=.93 if bas else .46
        for u,v in((b,c-d),(c+d,a)):
            if v-u<.12: continue
            k.boite('bprisons',x,y0+.07,(u+v)/2,.20,.14,v-u,.01);grillec(k,x,u,v,y0+.12,y0+h-.30)
        for t in(-1,1): k.boite('acps',x,y0+1.58 if bas else y0+1.15,c+t*(d+.03),.16,3.16 if bas else 2.3,.09,.008)
        H=3.05 if bas else 2.26;k.boite('acps',x,y0+H+.09,c,.18,.18,2*d+.16,.01);grillec(k,x,c-d,c+d,y0+H+.18,y0+h-.30,hautes=(.5,)) if h-H>.9 else None
        k.boite('bprison',s*3.43,y0+h-.14,(a+b)/2,.30,.30,a-b,.02);F=Face(k,'z',s*3.28,-s);F.img('n-'+n.replace('L1','LH').replace('R1','RH') if not bas else 'n-'+n,c-1.55 if bas else c-1.1,y0+h-.14,.44,.22,.006,1.1,True)
        if bas: k.boite('acps',x-s*.13,y0+3.20,c-.99,.05,.10,3.9,.006);[k.cyl('acpc',(x-s*.16,y0+3.20,c+q),(x-s*.10,y0+3.20,c+q),.045,n=12) for q in(-.7,.7)]      # rail de la porte coulissante
        if not bas:        # porte fermée de l'étage
            grillec(k,x,c-d+.06,c+d-.06,y0+.05,y0+H-.03);k.boite('portep',x-s*.02,y0+1.10,c+d-.20,.10,.34,.22,.01);k.cyl('noir',(x-s*.075,y0+1.06,c+d-.20),(x-s*.072,y0+1.06,c+d-.20),.018,n=10)
def cellule(k,s,i,y0,rg,bas=True,allumee=False,vide=False):
    """une cellule habitée : bat-flanc, bloc inox, conduite, ce que chacun garde"""
    z0,z1=ZD[i],ZD[i+1];B=Face(k,'z',s*7.29,-s);h=4.58;zc=(z0+z1)/2
    k.boite('bdalle',s*5.45,y0-.01,zc,3.9,.03,z0-z1-.1,0)
    zl=z1+.50 if i<3 else z1+.52;paillasse(k,s*6.2,zl,math.pi/2*s,rg,y0,.70,1.84,('toileg','toile','toileg')[int(rg.integers(3))],float(rg.uniform(.1,1.))) if not(bas and i==3 and s>0) else None
    zs=z0-.42;sanit(k,s*6.9,zs,-s*math.pi/2,rg,y0);conduite(k,[(s*7.12,y0+.05,zs-.35),(s*7.12,y0+3.70,zs-.35)],.05,'peintv',10,1.7)
    for _ in range(3): coulures(B,[(float(rg.uniform(z1+.6,z0-.6)),y0+4.3,float(rg.uniform(.8,1.5)),float(rg.uniform(1.8,3.4)),'nsq'[int(rg.integers(3))])],rg,.008)
    B.img('traits3' if rg.random()<.5 else 'traits2',zc+float(rg.uniform(-.9,.9)),y0+1.3,.56,.24,.010,1.,True)
    if not vide:
        zt=zc+float(rg.uniform(-.4,.6));k.boite('boisp',s*7.02,y0+1.02,zt,.50,.035,.62,.006);[k.boite('acps',s*7.1,y0+.92,zt+q,.34,.17,.02,.004) for q in(-.24,.24)];tasse(k,s*6.95,y0+1.04,zt+.15,'acpc');k.boite('papierp',s*7.0,y0+1.045,zt-.10,.15,.010,.20,.001);veste(k,('toile','toilec','toileg')[int(rg.integers(3))],s*7.27,y0+1.85,zt-.75,s,int(rg.integers(99)))
        k.boite('acpc',s*5.1,y0+.02,z0-.55,.26,.03,.20,.008) if rg.random()<.6 else None
    hublot(k,s*5.4,y0+h-.03,zc,(0,-1,0),60 if allumee else 0,CH if bas else FD,'lampc' if allumee and bas else 'lampf' if allumee else 'noir',r=.12)
def R04(k,rg):
    """isolement : ni matelas ni lumière chaude, la conduite cabossée à hauteur de main, le compte gravé au mur"""
    B=Face(k,'z',7.29,-1);z1=-43.9;M=repere(6.2,0,z1+.52,math.pi/2);k.boite('bprisonc',6.2,.22,z1+.52,1.9,.44,.78,.02);mou(k,'toileg',5.55,.48,z1+.55,.46,.07,.60,6,6,.3,0,0,.05,7)
    B.img('traits',-39.35,1.62,1.95,1.12,.010,1.35,True);B.img('traits3',-41.0,1.05,.7,.24,.010,1.2,True)
    conduite(k,[(7.10,.05,-37.55),(7.10,3.70,-37.55)],.055,'peintv',12,1.55);[k.cyl('acpc',(7.045,1.05+.035*j,-37.56+.012*((j*7)%3-1)),(7.041,1.05+.035*j,-37.56+.012*((j*7)%3-1)),.011,n=8) for j in range(13)];tasse(k,6.86,0,-37.25,'acpc');k.cyl('noir',(5.4,.004,-41.),(5.4,.006,-41.),.11,n=16);[k.boite('acps',5.4,.008,-41.+q*.035,.2,.006,.012,0) for q in(-2,-1,0,1,2)]
    for z in(-35.4,): k.ipe('acps',(7.2,1.9,z-.45),(7.2,1.9,z+.45),.08,.05,.006);[k.tuyau('acps',[(7.12,1.86,z+q),(7.05,1.6,z+q*1.05),(7.10,1.38,z+q*1.1)],.012,6,.05,3) for q in(-.3,.3)]       # entraves au mur
    hublot(k,5.4,4.54,-37.2,(0,-1,0),95,(.80,.90,1.),'lampf',r=.10);hublot(k,7.24,3.2,-42.2,(-1,0,0),9,RO,'lampr',r=.06)
    F=Face(k,'z',3.28,-1);F.img('p-iso',-39.6,4.44,1.15,.19,.008,1.2,True)
def geometrie():
    k=debutp();rg=np.random.default_rng(1406);Z0,Z1=-12.,-44.
    dallage(k,('bdalle','bdalle'),[(-7.4,7.4,Z1,Z0)],2.,.012,.004)
    for s in(-1,1):       # lignes où l'on se tient pendant le comptage
        for z in np.arange(-43.2,-12.6,1.2): k.boite('craiep' if 0 else 'jaunep',s*2.62 if s>0 else -1.34,.003,z,.07,.003,.72,0)
        W=Face(k,'z',s*7.3,-s)
        for a,b in zip(ZD[:-1],ZD[1:]): W.e('bprison',b,a,0,9.5,-.25,0,0);W.e('portepc',b+.1,a-.1,0,1.05,-.2,.006,0);W.e('portepc',b+.1,a-.1,4.76,5.8,-.2,.006,0)
        for z in ZD: k.boite('bprison',s*5.42,2.28,z+(.1 if z==-43.9 else -.09 if z==-12. else 0),3.9,4.58,.18,.01);k.boite('bprison',s*5.42,7.14,z+(.1 if z==-43.9 else -.09 if z==-12. else 0),3.9,4.76,.18,.01)
        k.boite('bprisons',s*5.41,4.67,-28.,3.98,.18,32.,.01);conduite(k,[(s*7.12,3.70,-12.1),(s*7.12,3.70,-43.8)],.075,'peintv',12,3.4);conduite(k,[(s*7.12,8.46,-12.1),(s*7.12,8.46,-43.8)],.075,'peintv',12,3.4)
        facade(k,s,0.,rg);facade(k,s,4.76,rg,False)
    al={(-1,0,1),(1,1,1),(-1,2,1),(1,2,1),(-1,3,1),(1,0,0),(-1,1,0),(1,2,0)}
    for s in(-1,1):
        for i in range(4):
            if s>0 and i==3: R04(k,rg);cellule(k,s,i,4.76,rg,False,False,True);continue
            cellule(k,s,i,0.,rg,True,(s,i,1) in al);cellule(k,s,i,4.76,rg,False,(s,i,0) in al)
    # galeries et passerelle : dalle mince sur consoles, caillebotis, garde-corps
    def coursive(x0,x1,z0,z1):
        k.boite('bprisons',(x0+x1)/2,4.68,(z0+z1)/2,x1-x0,.15,z0-z1,.01);k.boite('acps',(x0+x1)/2,4.757,(z0+z1)/2,x1-x0-.02,.008,z0-z1,0)
    coursive(1.53,3.43,-12.,-44.);coursive(-3.43,-1.53,-28.,-44.);coursive(-1.53,1.53,-40.98,-42.82)
    for s,a in((1,-12.),(-1,-28.)):
        for z in np.arange(a-.8,-43.9,3.5): k.boite('acps',s*2.45,4.50,z,1.75,.16,.10,.01);k.cyl('acps',(s*1.75,4.50,z),(s*3.28,3.55,z),.035,n=8)
        for u,v in((a,-40.98),(-42.82,-43.95)):
            for h in(.16,.42,.68,.92,1.10): k.cyl('acps' if h>1 else 'acp',(s*1.625,4.76+h,u),(s*1.625,4.76+h,v),.024 if h>1 else .012,n=8)
            for z in np.arange(u-.06,v,-1.45): k.boite('acps',s*1.625,5.31,z,.035,1.10,.05,.004)
            k.boite('acps',s*1.57,4.66,(u+v)/2,.03,.24,u-v,.004)
    for z in(-40.98,-42.82):
        for h in(.16,.42,.68,.92,1.10): k.cyl('acps' if h>1 else 'acp',(-1.62,4.76+h,z),(1.62,4.76+h,z),.024 if h>1 else .012,n=8)
        [k.boite('acps',x,5.31,z,.05,1.10,.035,.004) for x in np.linspace(-1.6,1.6,4)];k.ipe('acps',(-1.6,4.52,z),(1.6,4.52,z),.24,.12,.012)
    # escalier droit à limons d'acier
    n=28;dz=15.6/n;dy=4.76/n
    for i in range(n): z=-12.4-dz*(i+.5);y=dy*(i+1);k.boite('galv',-2.39,y-.02,z,1.56,.035,dz+.03,.004);k.boite('acps',-2.39,y-.03,z+dz/2+.01,1.56,.055,.03,.004)
    for x in(-3.20,-1.58):
        k.profil('acps',[(-.02,-.30),(.02,-.30),(.02,.06),(-.02,.06)],(x,.0,-12.4),(x,4.76,-28.))
        for h in(.55,1.05): k.cyl('acps',(x,h+.05,-12.5),(x,4.76+h,-28.),.022,n=8)
        for z in np.arange(-12.5,-28.1,-1.3): y=4.76*(-12.4-z)/15.6;k.boite('acps',x,y+.52,z,.035,1.08,.045,.004)
    for z in(-17.,-22.5): k.cyl('acps',(-2.39,0,z),(-2.39,4.76*(-12.4-z)/15.6-.2,z),.06,n=10);k.boite('acps',-2.39,4.76*(-12.4-z)/15.6-.22,z,1.6,.10,.10,.006)
    # pignons et plafond, verrière barreaudée
    N=Face(k,'x',-12.,-1);Q=Face(k,'x',-43.95,1);N.e('bprison',-7.4,7.4,4.35,9.52,-.3,0,.02);[N.e('bprison',s*3.25,s*7.4,0,4.4,-.3,0,.02) for s in(-1,1)];Q.e('bprison',-7.4,7.4,4.76,9.52,-.3,0,.02);Q.e('bprison',-3.3,3.3,4.50,4.78,-.1,.0,.01);N.img('p-regle',0,5.0,2.1,.52,.012);Q.img('p-quai',0,7.1,2.9,.34,.012,1.,True)
    N.e('vitrep',-2.4,2.4,6.2,7.8,-.05,-.03,0) ;N.e('noir',-2.4,2.4,6.2,7.8,-.02,.004,0);[N.e('acps',-2.5,2.5,h-.05,h+.05,0,.10,.01) for h in(6.15,7.85)];[N.e('acps',u-.04,u+.04,6.1,7.9,0,.10,.01) for u in(-2.5,-.83,.83,2.5)];N.e('fenb',-2.3,2.3,6.3,7.7,.004,.006,0)
    for a,b in((-7.4,-1.3),(1.3,7.4)): k.boite('bprisons',(a+b)/2,9.62,-28.,b-a,.2,32.2,0)
    for a,b in((-12.,-15.2),(-40.8,-44.)): k.boite('bprisons',0,9.62,(a+b)/2,2.6,.2,a-b,0)
    for z in np.arange(-15.2,-40.9,-3.2): k.ipe('acps',(-7.4,9.34,z),(7.4,9.34,z),.34,.18,.014)
    for s in(-1,1): k.boite('bprison',s*1.32,10.05,-28.,.16,1.0,25.6,.01)
    for z in np.arange(-15.3,-40.8,-.40): k.cyl('acp',(-1.25,9.72,z),(1.25,9.72,z),.016,n=7,bouts=False)
    for z in np.arange(-15.2,-40.9,-1.6): k.boite('acps',0,10.3,z,2.6,.09,.06,.004)
    k.boite('fenb',0,10.55,-28.,2.5,.02,25.6,0)
    for z in(-18.4,-24.8,-31.2,-37.6): lum((0,10.2,z),230,LN,60,(.3,0,z-.8),r=.5)
    for z,w in((-14.,70),(-21.5,60),(-29.5,0),(-38.,64)): hublot(k,0,9.2,z,(0,-1,0),w,FD,'lampf' if w else 'noir',r=.2)
    for s,z in((1,-19.5),(-1,-33.5),(1,-33.5),(-1,-19.5)): hublot(k,s*3.22,3.95,z,(-s,0,0),26,CH,r=.10)
    for s in(-1,1): cables(Face(k,'z',s*3.28,-s),-43.6,-12.4,4.28 if 0 else 9.0,rg,.3,6,.14)
    # pupitre d'ouverture, chariot-repas abandonné
    k.boite('portep',2.92,.64,-40.,.70,1.28,.64,.02);k.boite('acps',2.90,1.36,-40.,.76,.16,.70,.014,rz=-.28);k.boite('ecranp',2.80,1.47,-40.,.40,.012,.48,0,rz=-.28);[k.cyl('lampa' if j<6 else 'lampr',(2.60,1.30,-40.28+j*.08),(2.58,1.30,-40.28+j*.08),.018,n=8) for j in range(8)]
    geometrie.lum=list(LUM);return k.fin()
def observateurs():
    o=[(x,h,z) for x in(-1.,.4,1.8) for z in np.arange(-43,-12.5,2.6) for h in(1.,1.8)]+[(s*5.2,h,z) for s in(-1,1) for z in(-14.5,-16,-18,-21.5,-23,-25,-28.5,-30,-32,-35.5,-37,-39.5,-42) for h in(1.,1.75)]
    return o+[(2.4,6.4,z) for z in np.arange(-43,-12.5,3.)]+[(-2.4,6.4,z) for z in np.arange(-43,-28.5,3.)]+[(0,6.4,-41.9)]+[(-2.39,4.76*(-12.4-z)/15.6+1.6,z) for z in(-14,-18,-22,-26)]
def lumieres(g): g['nuit'](.012,(.42,.52,.75));lampes8(g,geometrie.lum)
