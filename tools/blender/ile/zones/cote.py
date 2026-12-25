# La côte jouable : terrasse d'atterrissage, montée, cour de la batterie côtière, porte de la citadelle.
from zones.ile import *
from zones.ile import S as pas_
from zones.guerre import barbele,blinde,herisson as herisson_
from zones.vallee import sapin
from zones.roche import rochers
from zones.commun import touffes
PLAN=(.25,1.1);CENTRE=(0,17.5,-46);DMAX=22;SALE=.45;MOUILLE=.4;EXPO=2.6;COUPE=1.3;POSE=0;TOUT=0;GARDE=('iroc','tchemin','therbe');KVU=2
G=lambda x,z:float(hauteur(x,z))
def loin(c): return (couloir(c[:,0],c[:,2])>9)|(c[:,1]>34)
def matieres_c(k):
    matieres_(k);M=k.mat
    from zones.guerre import matieres as g_;g_(k)
    M('therbe','3c463b','herbe',.97,detail=1);M('tchemin','4c4745','gravier',.95,detail=1);M('bloc','5f5750','roche',.93,detail=1);M('betg','5d5b58','coffrage',.88);M('betn','403f41','coffrage',.86);M('dallep','56555a','sol',.7);M('ordre','2b2d33','metal',.5,.5);M('ordrec','565a63','metal',.45,.6);M('rouge_','ff2a4a','lueur',em=16);M('blanc_','dfe8ff','lueur',em=26);M('canon','343a3c','metal',.45,.6);M('laque','2a2c32','metal',.45,.55);M('laquer','ff2a4a','lueur',em=9);M('aig0','20261f','peint',.95,detail=1);M('aig1','2a3124','peint',.95,detail=1)
def sols(k,rg):
    X=np.arange(-54,54.01,.9);Z=np.arange(-140,96.01,.9);X[-1],Z[-1]=54,96;X,Z=np.meshgrid(X,Z,indexing='ij');H=hauteur(X,Z)
    b=(X==X.min())|(X==X.max())|(Z==Z.min())|(Z==Z.max());H=H+b*.0;T,N=grille_(X,Z,H,k,'');c=T.mean(1);g=T[:,:,1].max(1)>-3.;T,N,c=T[g],N[g],c[g];n=N[:,:,1].mean(1);d=distance(c[:,0],c[:,2]);bb=fbm(c[:,0]*.3,c[:,2]*.3,3)
    roc=(n+.10*bb<.80)|(c[:,1]<2.);che=~roc&((d+1.6*bb<3.2)|(fbm(c[:,0]*.08+7,c[:,2]*.08,4)>.22)|(c[:,2]<-40));[k.tri(m,T[s],N[s]) for m,s in(('iroc',roc),('tchemin',che),('therbe',~roc&~che))]
def route(k,rg):
    """dalles de béton disjointes, bordées de balises"""
    P=CHEMIN[3:]
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    for i,t in enumerate(np.arange(0,s[-1]-2,3.05)):
        if rg.random()<.12 and t<70: continue
        x,z=np.interp(t,s,P[:,0]),np.interp(t,s,P[:,1]);x2,z2=np.interp(t+1,s,P[:,0]),np.interp(t+1,s,P[:,1]);ry=float(np.arctan2(x2-x,z2-z))
        for e in(-1,1): u=e*1.55;k.boite('dallep',x+u*np.cos(ry),G(x,z)-.05+float(rg.normal(0,.012)),z-u*np.sin(ry),3.0,.20,2.96,.02,ry=ry+float(rg.normal(0,.012)),rx=float(np.arctan2(G(x2,z2)-G(x,z),1))*-1)
        if i%4==0:
            for e in(-1,1): u=e*3.5;bx,bz=x+u*np.cos(ry),z-u*np.sin(ry);y=G(bx,bz);k.boite('ordre',bx,y+.32,bz,.22,.7,.22,.03,ry=ry);k.boite('rouge_',bx,y+.6,bz,.235,.05,.235,0,ry=ry)
def tetra(k,x,z,t,rg):
    """tétrapode de béton"""
    y=G(x,z)+t*.42;R=[np.array(v,float)/3**.5 for v in((1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1))];a=float(rg.uniform(0,6.28));c,s=np.cos(a),np.sin(a)
    for v in R: v=np.array([v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]);k.cyl('betg',(x,y,z),tuple(np.array([x,y,z])+v*t),t*.36,t*.25,n=14,ch=.04)
def mur_(k,x,z,l,h,ry,m='betg',e=.6):
    """écran de béton préfabriqué à pied élargi"""
    y=G(x,z);k.boite(m,x,y+h/2-.2,z,l,h+.4,e*.62,.04,seg=2,ry=ry);k.boite(m,x,y+.16,z,l,.55,e*1.7,.05,seg=2,ry=ry);c,s=np.cos(ry),np.sin(ry)
    for u in np.arange(-l/2+.6,l/2,1.2): k.cyl('acierb',(x+u*c,y+h-.05,z-u*s),(x+u*c,y+h+.06,z-u*s),.05,n=8)
    for sg in(-1,1): k.boite('jaunep',x+sg*e*.32*s,y+h-.22,z+sg*e*.32*c,l-.1,.16,.012,0,ry=ry)
def casemate(k,x,z,s,rg):
    """blockhaus de la batterie : murs talutés, embrasure, toit débordant, escalier ; s : côté ouvert (+1 vers +x)"""
    y=G(x+s*4,z)-.3;L,W,H=11.,8.5,4.6
    k.boite('betg',x,y+H/2,z,W,H,L,.12,seg=2);k.boite('betn',x,y+H+.25,z,W+1.3,.75,L+1.3,.10,seg=2);k.boite('betg',x,y+.35,z,W+.8,.9,L+.8,.12,seg=2)
    f=x+s*W/2;k.boite('noir',f+s*.01,y+2.9,z-1.6,.06,.72,5.2,0);[k.boite('betn',f+s*.16,y+2.9+e*.52,z-1.6,.5,.28,5.9,.04) for e in(-1,1)];k.boite('ordre',f+s*.05,y+1.35,z+3.7,.12,2.5,1.35,.02);k.boite('rouge_',f+s*.13,y+2.85,z+3.7,.03,.06,1.3,0)
    for u in(-4.8,4.8): k.boite('betn',f+s*.18,y+2.2,z+u,.5,4.4,.55,.05)
    k.boite('ordrec',x,y+H+1.0,z-3,1.6,.9,1.6,.05);k.cyl('ordrec',(x,y+H+1.4,z+2.5),(x,y+H+7.2,z+2.5),.10,.05,n=10);k.boite('rouge_',x,y+H+7.3,z+2.5,.18,.18,.18,0);[k.cyl('noir',(x-1.6+i*.5,y+H+.6,z+4),(x-1.6+i*.5,y+H+3.0+i*.4,z+4),.022,n=6) for i in range(4)]
    [k.tuyau('noir',[(f+s*.12,y+H-.3-i*.11,z-4.6),(f+s*.12,y+H-.3-i*.11,z+4.2),(f+s*.12,y+.4,z+4.4+i*.1)],.03,8,.15,4) for i in range(3)];lettres(k,'rougep','B-0'+('1' if s>0 else '2'),(f+s*.03,y+1.2,z-2.6),(s,0,0),.9,.006);sacs(k,f+s*1.6,z-1.6,np.pi/2,6,4,rg,G(f+s*1.6,z-1.6)-.05,'jute')
def piecedart(k,x,z,ry,rg):
    """canon côtier sur plate-forme tournante"""
    y=G(x,z);k.cyl('betg',(x,y-.6,z),(x,y+.35,z),6.2,n=48,ch=.06);k.cyl('acierb',(x,y+.35,z),(x,y+.55,z),4.4,n=48,ch=.03);[k.cyl('acierc',(x+5.4*np.cos(a),y+.35,z+5.4*np.sin(a)),(x+5.4*np.cos(a),y+.46,z+5.4*np.sin(a)),.09,n=8) for a in np.arange(0,6.28,.262)]
    c,s=np.cos(ry),np.sin(ry);q=lambda u,h,v:(x+u*c+v*s,y+h,z-u*s+v*c)
    for e in(-1,1):
        k.boite('canon',*q(e*1.55,2.0,.2),.5,3.0,3.6,.08,seg=2,ry=ry);k.cyl('canon',q(e*1.9,2.9,.4),q(e*1.25,2.9,.4),.62,n=24,ch=.03);k.cyl('acierc',q(e*.75,1.1,-1.3),q(e*.75,2.6,2.2),.14,n=12)
    k.boite('canon',*q(0,1.0,-.4),3.6,.7,4.2,.06,ry=ry);t=np.radians(17);d=lambda l,o=0.:q(0,2.9+l*np.sin(t)+o*np.cos(t),.4+l*np.cos(t)-o*np.sin(t))
    k.cyl('canon',d(-2.2),d(1.9),.62,n=28,ch=.05);k.cyl('canon',d(1.9),d(4.4),.46,.40,n=26);k.cyl('canon',d(4.4),d(12.2),.33,.25,n=24);k.cyl('noir',d(12.21),d(12.22),.15,n=16);k.cyl('canon',d(11.5),d(12.2),.36,n=24,ch=.03);[k.cyl('ordrec',d(-1.6,.8),d(3.2,.72),.16,n=14)]
    k.boite('canon',*q(0,3.9,1.7),4.8,3.0,.28,.05,ry=ry,rx=-.35);k.boite('canon',*q(0,1.9,2.2),4.8,1.6,.24,.05,ry=ry,rx=.12);k.boite('ordrec',*q(2.5,2.2,-1.),1.1,.9,1.2,.05,ry=ry);k.boite('rouge_',*q(2.5,2.68,-1.),.6,.03,.5,0,ry=ry)
    for i in range(5): u=-3.2+i*.42;k.cyl('laiton',(x+7.3,y+.22+.0,z+u),(x+8.7,G(x+8,z)+.22,z+u),.17,n=14)
def radar(k,x,z,ry):
    y=G(x,z);k.boite('betg',x,y+.3,z,3.6,1.4,3.6,.08);[k.ipe('galva',(x+a*1.3,y+1,z+b*1.3),(x+a*.5,y+9.5,z+b*.5),.14,.10,.01) for a in(-1,1) for b in(-1,1)]
    for j in range(4):
        h0,h1=1+j*2.1,3.1+j*2.1;r0,r1=1.3-.8*(h0-1)/8.5,1.3-.8*(h1-1)/8.5
        for (a,b),(c,d) in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))): k.cyl('galva',(x+a*r0,y+h0,z+b*r0),(x+c*r1,y+h1,z+d*r1),.035,n=6,bouts=False);k.cyl('galva',(x+a*r1,y+h1,z+b*r1),(x+c*r1,y+h1,z+d*r1),.03,n=6,bouts=False)
    k.cyl('ordre',(x,y+9.4,z),(x,y+10.6,z),.4,n=18);c,s=np.cos(ry),np.sin(ry)
    for i in range(-9,10): u=i*.36;b=.055*u*u;k.boite('ordrec',x+u*c+b*s,y+11.5,z-u*s+b*c,.05,2.2-.07*abs(i),.14,0,ry=ry)
    for h in(-.9,-.3,.3,.9): k.cyl('ordrec',(x-3.2*c+.56*s,y+11.5+h,z+3.2*s+.56*c),(x+3.2*c+.56*s,y+11.5+h,z-3.2*s+.56*c),.045,n=6)
def mat_(k,x,z,vx,vz):
    y=G(x,z);k.cyl('betn',(x,y-.4,z),(x,y+.4,z),.5,n=18,ch=.03);k.cyl('galva',(x,y+.3,z),(x,y+9.2,z),.13,.08,n=14);a=np.arctan2(vx-x,vz-z);k.boite('ordre',x,y+9.2,z,2.0,.14,.2,.02,ry=a)
    for u in(-.7,0,.7): px,pz=x+u*np.cos(a),z-u*np.sin(a);k.boite('noir',px,y+9.0,pz,.5,.36,.24,.03,ry=a,rx=.5);k.boite('blanc_',px+.13*np.sin(a),y+8.93,pz+.13*np.cos(a),.42,.27,.02,0,ry=a,rx=.5)
def conteneur(k,x,z,ry,m,rg):
    y=G(x,z);L,W,H=6.0,2.44,2.6;c,s=np.cos(ry),np.sin(ry);q=lambda u,h,v:(x+u*c+v*s,y+h,z-u*s+v*c);k.boite(m,*q(0,H/2+.05,0),L-.1,H-.1,W-.12,.02,ry=ry)
    for e in(-1,1):
        for u in np.arange(-L/2+.25,L/2-.1,.28): k.boite(m,*q(u,H/2+.05,e*(W/2-.03)),.14,H-.3,.05,.008,ry=ry)
        for f in(-1,1): k.boite(m,*q(e*(L/2-.06),H/2+.05,f*(W/2-.06)),.14,H,.14,.01,ry=ry);k.boite(m,*q(0,H/2+.05+e*(H/2-.07),f*(W/2-.06)),L,.14,.14,.01,ry=ry)
    [k.cyl('galva',q(L/2+.02,.25,v),q(L/2+.02,H-.1,v),.02,n=8) for v in(-.75,-.35,.35,.75)]
def porte(k,rg):
    """porte de la citadelle : pylônes, linteau, vantaux de 9 m, contreforts pris dans la roche"""
    z=-125.;y=G(0,-120)-.1
    for s in(-1,1):
        for i,(w,h,o) in enumerate(((7.,27.,0),(5.4,31,-.8),(3.,35,-1.6))): k.boite('ordre',s*(8.6),y+h/2-3,z-2+o,w,h+6,7.-i*.9,.25,seg=2)
        for u in(-2.6,2.6): k.boite('ordrec',s*8.6+u,y+13,z+1.55,.55,27,.35,.05)
        k.boite('rouge_',s*8.6,y+13.5,z+1.53,.34,20,.08,0);k.boite('ordrec',s*8.6,y+1.0,z+1.7,7.6,2.4,1.0,.10,seg=2)
        for j in range(3): k.boite('ordre',s*(15.5+j*5.6),y+9-j*1.2,z-2.2-j*.7,6.0,24-j*2.4,5.5,.2,seg=2);k.boite('ordrec',s*(15.5+j*5.6),y+21.2-j*2.4,z-2.2-j*.7,6.3,.6,6.,.06);[k.boite('ordrec',s*(15.5+j*5.6)+u,y+9,z+.58-j*.7,.3,20-j*2,.2,.03) for u in(-1.8,0,1.8)]
        k.boite('noir',s*13.,y+7.2,z+.75,.6,.5,.5,.05)
    k.boite('ordre',0,y+14.7,z-2,11,9.4,6.4,.25,seg=2);k.boite('ordrec',0,y+10.1,z+.9,10.4,.7,1.2,.06);k.boite('ordrec',0,y+19.6,z-1.6,12,.8,7,.08);k.boite('noir',0,y+14.8,z+1.24,5.6,5.4,.12,.05)
    r=2.1;H=[(r*np.cos(t),y+14.8+r*np.sin(t),z+1.36) for t in np.arange(6)*np.pi/3+np.pi/6];[k.cyl('rouge_',a,b,.10,n=8) for a,b in zip(H,H[1:]+H[:1])];D=[(0,y+14.8+1.2,z+1.36),(.72,y+14.8,z+1.36),(0,y+14.8-1.2,z+1.36),(-.72,y+14.8,z+1.36)];k.tri('rouge_',[[D[0],D[2],D[1]],[D[0],D[3],D[2]]]);lettres(k,'blanc_','ORDRE',(0,y+11.4,z+1.52),(0,0,1),.8,.03)
    for s,n in((-1,'vantail-g'),(1,'vantail-d')): vantail(k,n,(s*2.55,y,z-.4),5.1,9.7,ep=.5,corps='laque',cotes=(1,))
    k.boite('betn',0,y-.05,z+1,11,.3,6,.03);k.boite('noir',0,y+4.8,z-5.,12,11,.4,0)
    for s in(-1,1): [k.boite('betn',s*6.4,y+.5,z+4.4+i*2.6,1.0,1.1,1.6,.08,seg=2) for i in range(3)]
def epave(k,rg):
    """drone d'AEGIS abattu près de la terrasse : on n'est pas les premiers à tenter"""
    x,z=-15.5,17.;y=G(x,z);k.boite('acierb',x,y+.55,z,2.6,1.3,5.6,.3,seg=3,ry=.5,rz=.22,rx=.08)
    for a,b in((1.9,2.6),(-2.2,2.0),(2.5,-2.2)): px,pz=x+a*np.cos(.5)+b*np.sin(.5),z-a*np.sin(.5)+b*np.cos(.5);yy=G(px,pz)+.35;[k.cyl('acierb',(px+1.05*np.cos(t),yy+.2*np.sin(t),pz+1.05*np.sin(t)),(px+1.05*np.cos(t+.35),yy+.2*np.sin(t+.35),pz+1.05*np.sin(t+.35)),.13,n=8) for t in np.arange(0,6.2,.35)];k.boite('noir',px,yy,pz,1.8,.05,.18,.02,ry=float(rg.uniform(0,3)));k.cyl('brule',(x,y+.8,z),(px,yy,pz),.12,n=10)
    eclats(k,'brule',x,z,5,4,26,rg,y,(.06,.4));k.boite('brule',x+3.,y+.15,z+2.2,1.3,.06,.8,.01,ry=1.,rx=.3)
SACS=[(-7.5,-13,.3,6,4),(9,-19,-.4,6,4),(-6.5,-30,.1,6,5),(9.5,-46,-.15,6,5),(-10,-51,.2,7,5),(4.5,-82,0.,6,5),(-9.5,-97,.1,5,5)]
MURS=[(-6.5,-41,5,1.25,.15),(6.8,-57,5,1.25,-.1),(-12.5,-66,4,2.3,1.35),(-5.2,-74,5,1.25,.05),(12.5,-70,4,2.3,-1.2),(8.2,-98,4,1.25,.1),(-7.8,-107,4,1.25,-.1),(7.,-31,4,1.25,-.3)]
def poste(k,rg):
    for x,z,ry,n,r in SACS: sacs(k,x,z,ry,n,r,rg,G(x,z)-.05,'jute')
    for a in MURS: mur_(k,*a)
    casemate(k,-23,-62,1,rg);casemate(k,24,-76,-1,rg);piecedart(k,19,-50,2.75,rg);radar(k,-20.5,-84,.7);radar(k,17,-93,-.4) if 0 else None
    conteneur(k,-16.5,-45,.12,'contr',rg);conteneur(k,14.5,-86,1.35,'contb',rg);conteneur(k,-14,-88,-.2,'kaki',rg)
    for a in((-13,-36,0,-60),(14,-62,-3,-62),(-15,-76,0,-80),(11.8,-106,0,-112),(-11.8,-106,0,-112)): mat_(k,*a)
    for x,z in((-11,-24),(12,-29),(3,-46),(-3.6,-60),(13,-56),(1.,-88)): malle(k,x,G(x,z),z,float(rg.uniform(0,3)),1.2,.6,.7,'kaki');malle(k,x+1.2,G(x+1.2,z),z+.3,float(rg.uniform(0,3)),.9,.5,.6,'vertm')
    for x,z in((-9,-22.5),(-7,-24),(8.4,-35),(10.6,-36.4)): herisson_(k,x,z,float(rg.uniform(0,3)),rg)
    for i in range(len(k.P)): pass
    barbele(k,(-19,G(-19,-25)+.1,-25),(-10,G(-10,-24)+.1,-24));barbele(k,(10.5,G(10.5,-26)+.1,-26),(19,G(19,-27)+.1,-27))
    for x,z in((-17.5,-52),(-18.4,-52.4),(17.4,-81),(18.2,-81.5)): bidon(k,x,G(x,z),z,'kaki')
    for x,z,t in((16,30,1.5),(12.5,33,1.3),(-9,34,1.4),(-13,31,1.7),(19,24,1.6),(8,37,1.4),(-18,6,1.5),(17,4,1.4),(15,-4,1.2)): tetra(k,x,z,t,rg)
def nature(k,rg):
    G_=[(-10.5,3,1.5),(11.5,8,1.3),(-12.5,-3,1.8),(9.8,-7,1.4),(-4.6,-20,1.),(13.5,17,1.1),(-6.5,23,.9)];E=[]
    while len(E)<90:
        a,z=float(rg.uniform(-50,50)),float(rg.uniform(-120,80));c=float(couloir(a,z))
        if -1.5<c<16 and G(a,z)>.4: E.append((a,z,float(rg.uniform(.6,2.6))))
    rochers(k,'bloc',[(x,G(x,z)-t*.12,z,t) for x,z,t in G_+E],rg)
    for i in range(60): x,z=float(rg.uniform(-20,20)),float(rg.uniform(-110,40));float(distance(x,z))>3.5 and eclats(k,'bloc',x,z,.8,.8,4,rg,G(x,z)-.02,(.04,.2))
    n=0
    for i in range(1200):
        a,z=float(rg.uniform(-50,50)),float(rg.uniform(-100,60));c=float(couloir(a,z))
        if n<46 and 2.5<c<30 and G(a,z)>6 and abs(G(a+1,z)-G(a-1,z))<2.: P0=len(k.P);sapin_(k,a,z,float(rg.uniform(4,9)),rg,.4 if c>7 else 1.,rg.random()<.45);n+=1
    c=rg.uniform([-24,-40],[24,48],(5200,2));w=fbm(c[:,0]*.18,c[:,1]*.18,3);o=(distance(c[:,0],c[:,1])>3.6)&(w>-.02)&(couloir(c[:,0],c[:,1])<2);c=c[o];q=np.repeat(c,5,0)+rg.normal(0,.13,(len(c)*5,2));touffes(k,q[:,0],q[:,1],hauteur(q[:,0],q[:,1])-.02,rg,(.10,.42),.7);print('brins',len(q),'arbres',n)
def sapin_(k,x,z,h,rg,det,mort):
    import zones.vallee as V;s=V.sol;V.sol=hauteur
    try: sapin(k,x,z,h,rg,det,mort)
    finally: V.sol=s
def geometrie():
    k=Kit();matieres_c(k);rg=np.random.default_rng(190);sols(k,rg);route(k,rg);poste(k,rg);porte(k,rg);epave(k,rg);nature(k,rg);return fin(k)
def contexte():
    import zones.ile as I;return I.geometrie()
def observateurs():
    P=[(float(x),G(x,z)+h,float(z)) for h in(.9,1.8,3.2) for x in(-14,-7,0,7,14) for z in range(-118,40,9) if float(couloir(x,z))<-1];return P+[(0,40,14),(0,120,40),(-30,60,20),(30,60,-20),(0,60,-60),(0,25,-90)]
def lumieres(g):
    g['monde']('ile.hdr',2.8);soleil((1.,.60,.44),3.0,nom='soleil',vers=tuple(SOLEIL),ang=.03);cx,cz=CRATERE;lampe(g,(cx,95,cz),2.4e6,(1,.10,.20),30)
    for x,z,a,b in((-13,-36,0,-60),(14,-62,-3,-62),(-15,-76,0,-80),(11.8,-106,0,-112),(-11.8,-106,0,-112)): g['projecteur']((x,G(x,z)+8.7,z),(a,G(a,b),b),3600,(.82,.90,1.),88)
    y=G(0,-120)
    for s in(-1,1): lampe(g,(s*8.6,y+8,-122),520,(1,.10,.18),.8);lampe(g,(s*8.6,y+18,-122),420,(1,.10,.18),.8)
    lampe(g,(0,y+14.8,-122),380,(1,.10,.18),.6)
    for x,z in((-18,-58),(19,-72)): lampe(g,(x,G(x,z)+3.2,z),140,(1,.16,.22),.2)
