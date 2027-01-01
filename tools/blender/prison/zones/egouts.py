# collecteur 7 : galerie voûtée de brique, passerelle de caillebotis au-dessus du flot, pompes, remontée vers les locaux
from zones.prison import *
PLAN=(.10,1.0);CENTRE=(0.,-.8,50.);DMAX=40;SALE=.85;MOUILLE=.45;EXPO=3.0;COUPE=.9;POSE=0;KVU=2
def voute(k,rg):
    """voûte surbaissée en brique, arcs doubleaux, piédroits de béton, banquettes et cunette"""
    y0=-3.;n=18;R=[(5.9*math.cos(t),.55+1.62*math.sin(t)) for t in np.linspace(0,math.pi,n+1)]
    for z0 in np.arange(43.,68.,2.5):
        z1=z0+2.5
        for (xa,ya),(xb,yb) in zip(R[:-1],R[1:]): k.quad('brique',(xa,ya,z0),(xa,ya,z1),(xb,yb,z1),(xb,yb,z0))
        for (xa,ya),(xb,yb) in zip(R[:-1],R[1:]):       # doubleau : intrados et deux joues
            d=.20;q=lambda x,y:(x*(1-d/5.9),y-d);A,B=q(xa,ya),q(xb,yb);k.quad('briques',(*A,z0-.22),(*A,z0+.22),(*B,z0+.22),(*B,z0-.22))
            for s in(-1,1): P=[(xa,ya,z0+s*.22),(xb,yb,z0+s*.22),(*B,z0+s*.22),(*A,z0+s*.22)];k.quad('briques',*(P if s>0 else P[::-1]))
        for s in(-1,1):
            k.quad('brique',*((s*5.9,y,z) for y,z in(((-3.2,z0),(.55,z0),(.55,z1),(-3.2,z1)) if s<0 else ((-3.2,z0),(-3.2,z1),(.55,z1),(.55,z0)))));k.boite('briques',s*5.72,-1.25,z0,.36,3.7,.46,.03);k.boite('bprisons',s*5.78,-2.55,z0+1.25,.24,.9,2.48,.03);k.boite('bprisonc',s*5.60,-2.95,z0,.64,.5,.70,.03)
    for s in(-1,1): k.entre('bdalle',(min(s*3.05,s*5.9),-3.5,43),(max(s*3.05,s*5.9),-3.06,68),.02);k.entre('bprisons',(min(s*2.95,s*3.15),-3.9,43),(max(s*2.95,s*3.15),-2.98,68),.03)
    k.entre('bprisons',(-3.1,-4.6,43),(3.1,-4.5,68),0);k.entre('eaup' if 'eaup' in k.T else 'noir',(-3.0,-3.62,43),(3.0,-3.60,68),0)
def passerelle(k,rg):
    """caillebotis sur solives, plinthes, garde-corps tubulaires"""
    for z0 in np.arange(43.,68.,2.5):
        k.grille('galv',(0,-3.015,z0+1.25),4.66,2.46,.03) if 0 else None
        for x in np.arange(-2.25,2.30,.125): k.boite('galv',float(x),-3.016,z0+1.25,.008,.032,2.47,0)
        for z in np.arange(z0+.08,z0+2.5,.25): k.boite('galv',0,-3.008,float(z),4.6,.014,.010,0)
        k.ipe('rou',(-2.95,-3.14,z0),(2.95,-3.14,z0),.18,.11,.012)
        for s in(-1,1): k.boite('acps',s*2.33,-2.96,z0+1.25,.012,.15,2.49,.002)
    for s in(-1,1):
        for h in(.55,1.07): k.tuyau('rou',[(s*2.35,-3+h,43.1),(s*2.35,-3+h,67.9)],.022,8)
        for z in np.arange(43.2,68,1.55): k.cyl('rou',(s*2.35,-3.1,z),(s*2.35,-1.93,z),.021,n=8);k.boite('rouf',s*2.35,-3.02,z,.09,.02,.09,.003)
def pompe(k,x,z,rg):
    """groupe de relevage : volute, moteur à ailettes, bride, conduite montante, vanne"""
    s=np.sign(x);c=s*4.45;k.boite('bprisonc',c,-2.94,z,2.0,.24,1.84,.03);k.boite('rou',c,-2.78,z,1.7,.10,1.2,.01)
    k.cyl('peintv',(c-s*.15,-2.18,z-.34),(c-s*.15,-2.18,z+.10),.50,n=26,ch=.05);k.cyl('acps',(c-s*.15,-2.18,z-.46),(c-s*.15,-2.18,z-.34),.26,n=18,ch=.02);k.cyl('acps',(c-s*.15,-2.18,z+.10),(c-s*.15,-2.18,z+.30),.16,n=14)
    k.cyl('peintv',(c-s*.15,-2.18,z+.30),(c-s*.15,-2.18,z+.84),.33,n=24,ch=.03);[k.cyl('peintv',(c-s*.15,-2.18,z+.34+.055*i),(c-s*.15,-2.18,z+.352+.055*i),.385,n=24) for i in range(9)];k.boite('peintg',c-s*.15,-1.80,z+.57,.26,.16,.26,.02)
    conduite(k,[(c+s*.32,-2.18,z-.12),(c+s*.32,.35,z-.12),(s*5.55,.72,z-.12)],.15,'peintv',14,1.1,.25);volant(k,c+s*.32,-.72,z-.30,(0,0,-1),.17);k.cyl('acps',(c+s*.32,-.90,z-.12),(c+s*.32,-.54,z-.12),.23,n=18,ch=.02)
    k.cyl('acpc',(c+s*.32,-1.35,z-.26),(c+s*.32,-1.35,z-.35),.075,n=16);k.cyl('ivoireu',(c+s*.32,-1.35,z-.351),(c+s*.32,-1.35,z-.353),.062,n=16);k.coffret('tolep','acps',s*5.62,-1.55,z+.62,.5,.7,.2,(-s,0,0),['leda','ledg'])
def remontee(k,rg):
    """de la galerie aux locaux : 14 m de rampe cuvelée"""
    f=lambda z:3*(43-z)/14-3;n=6;t=math.atan2(3,14)
    for i in range(n):
        z1=43-14/n*i;z0=z1-14/n;a,b=f(z0),f(z1);k.quad('bdalle',(-3.5,a,z0),(-3.5,b,z1),(3.5,b,z1),(3.5,a,z0));k.quad('bprisons',(3.5,a+3.8,z0),(3.5,b+3.8,z1),(-3.5,b+3.8,z1),(-3.5,a+3.8,z0))
        for s in(-1,1): x=s*3.5;k.boite('bprisons',x-s*.11,(a+b)/2+1.9,z0,.24,4.0,.36,.03) if not(s<0 and i==4) else None;k.boite('bprisons',x-s*.13,(a+b)/2+.15,(z0+z1)/2,.26,.30,2.5,.02,rx=t)
        for j in range(3): z=z0+.4+j*.75;k.boite('acps',0,f(z)+.012,z,2.6,.022,.05,.004,rx=t)
    for s in(-1,1): mur_rampe(k,'bprison',s*3.5,s,lambda z:f(z)-.1,lambda z:f(z)+3.9,[29+14/n*i for i in range(n+1)],(31.5,1.1,.36) if s<0 else None)
    d=lambda x,h:[(x,f(42.8)+h,42.8),(x,f(29.4)+h,29.4)]
    conduite(k,d(-3.05,3.05),.15,'peintv',14,2.6);conduite(k,d(3.08,3.1),.10,'rou',12,2.9);k.tuyau('cablen',d(3.25,2.7),.028,6)
    for s in(-1,1): k.tuyau('rou',d(s*3.12,.98),.024,8);[k.cyl('rou',(s*3.12,f(z)+.2,z),(s*3.12,f(z)+.98,z),.018,n=7) for z in np.arange(30.2,42.8,2.5)]
    for i,z in enumerate((40.6,35.6,31.)): hublot(k,(-1)**i*3.46,f(z)+2.3,z,(-(-1)**i,0,0),42,CH)
    canal(k,[(-3.40,1.10,31.5),(-3.80,1.10,31.5),(-3.80,3.54,31.5),(-3.80,3.54,29.47),(-2.95,3.54,29.47)],.72);[k.boite('acps',-3.44,1.10+q*.40,31.5,.06,.07,.88,.01) for q in(-1,1)];[k.boite('acps',-3.44,1.10,31.5+q*.40,.06,.86,.07,.01) for q in(-1,1)]
    voyant_boite(k,-2.62,3.54,29.30,(0,0,1),'ind-out',.30,.34);S_=Face(k,'x',29.2,1)
    for s in(-1,1): S_.e('bprison',s*1.66,s*3.5,-.1,4.2,-.3,0,.03);S_.e('acps',s*1.60,s*1.78,0,3.05,-.1,.10,.01)
    S_.e('bprison',-3.5,3.5,2.95,4.2,-.3,0,.03);S_.e('acps',-1.78,1.78,2.93,3.16,-.1,.12,.01);S_.img('p-tech',-.5,3.52,2.1,.25,.01,1.,True);S_.img('coul-r2',-2.6,2.2,.9,2.4,.01,1.,True)
def geometrie():
    k=debutp();rg=np.random.default_rng(1404);k.mat('eaup','14191a','lisse',.07,0) if 'eaup' not in k.T else None
    voute(k,rg);passerelle(k,rg);[pompe(k,s*4.45,z,rg) for s in(-1,1) for z in(47.,55.,63.)]
    for s in(-1,1): conduite(k,[(s*5.45,.72,43.2),(s*5.45,.72,67.9)],.17,'peintv',14,2.7);k.tuyau('cablen',[(s*4.9,1.05,43.2),(s*4.9,1.05,67.9)],.03,6);k.tuyau('cablen',[(s*4.82,1.08,43.2),(s*4.82,1.08,67.9)],.02,6)
    # la conduite sur laquelle on frappe : elle longe la passerelle à hauteur de main
    conduite(k,[(2.72,-1.55,43.05),(2.72,-1.55,67.95)],.075,'rou',12,2.2);[k.boite('acps',2.72,-2.35,z,.05,1.5,.05,.004) for z in(44.4,49.5,52.4,58.,61.2,66.4)]
    N=Face(k,'x',68.,-1)
    for s in(-1,1): N.e('bprison',s*1.66,s*5.9,-3.6,2.2,-.3,0,.03);N.e('acps',s*1.60,s*1.78,-3,.05,-.1,.10,.01)
    N.e('bprison',-1.7,1.7,-.05,2.2,-.3,0,.03);N.e('acps',-1.78,1.78,-.07,.16,-.1,.12,.01);S_=Face(k,'x',43.,1)
    for s in(-1,1): S_.e('bprison',s*3.5,s*5.9,-3.6,2.2,-.3,0,.03)
    S_.e('bprison',-3.5,3.5,.80,2.2,-.3,0,.03)
    # arrivées d'eau dans les piédroits, filets qui tombent
    for s,z in((-1,50.6),(1,58.9),(-1,66.2),(1,45.2)):
        k.cyl('acps',(s*5.95,-1.9,z),(s*5.45,-1.9,z),.30,n=20,bouts=False);k.cyl('noir',(s*5.8,-1.9,z),(s*5.79,-1.9,z),.29,n=20);k.boite('eaup',s*5.43,-2.55,z,.02,1.05,.22,.008);Face(k,'z',s*5.9,-s).img('coul-n',z,-2.7,1.0,1.7,.02,1.,True)
    for s in(-1,1):
        W=Face(k,'z',s*5.66,-s);[W.img(('coul-s','coul-n','coul-r2')[int(rg.integers(3))],float(z),-1.3+float(rg.uniform(-.2,.4)),1.3,2.3,.26 if 0 else .01,1.,True) for z in np.arange(44.3,67,2.5)]
    for i,z in enumerate((65.4,60.5,55.5,50.5,45.5)):
        s=(-1)**i;k.tuyau('cablen',[(0,1.95,z),(0,1.35,z)],.010,5);hublot(k,0,1.38,z,(0,-1,0),120 if i!=2 else 0,CH if i%2==0 else FD,'lampc' if i%2==0 and i!=2 else 'lampf' if i!=2 else 'noir',r=.16)
    lum((0,-3.3,47.),24,(.5,.72,.8),r=.3);lum((0,-3.3,62.),24,(.5,.72,.8),r=.3);remontee(k,rg);geometrie.lum=list(LUM);return k.fin()
GARDE=('v-ind-out',)
def observateurs():
    f=lambda z:3*(43-z)/14-3
    return [(x,-3+h,z) for x in(-2.,0,2.) for z in np.arange(43.6,68,2.) for h in(1.,1.9)]+[(x,f(z)+h,z) for x in(-2.4,0,2.4) for z in np.arange(29.8,42.8,2.4) for h in(1.,2.)]+suite_([(-3.2,1.1,31.5),(-3.78,1.1,31.5),(-3.78,3.54,31.3),(-3.78,3.54,29.47),(-2.75,3.54,29.47),(-2.62,3.54,29.9)])
def lumieres(g): g['nuit'](.008,(.42,.52,.75));lampes8(g,geometrie.lum)
