# 09 · Usine de synthèse : halle à sheds, deux convoyeurs, monorail d'inspection, cuves de croissance, robots de soudure.
from zones.citadelle import *
Y=46.89;ZC=-344.7;X0,X1=139.85,199.85;W=16.56;CENTRE=(166.,Y+2.,ZC);DMAX=26;SALE=1.2;EXPO=6.75;MOUILLE=.5;POSE=0;KVU=2;COUPE=1.1;PLAN=(.08,.9)
TR=[X0+.6+8.4*i for i in range(8)];HS=13.4;GX=190.10;GH=5.35;GD=4.15;TV=5.5
ENTREE=(-2.78,2.78,5.1);SORTIE=(-4.72,4.72,7.25)
def convoyeur(k,s,rg):
    zc=ZC+s*8.01;a,b=143.4,189.4
    for t in(-1,1):
        k.profil('gris',[(-.05,-.14),(.05,-.14),(.05,.14),(-.05,.14)],(a,Y+1.08,zc+t*1.16),(b,Y+1.08,zc+t*1.16));k.boite('jauneu',(a+b)/2,Y+1.235,zc+t*1.16,b-a,.03,.14,.004)
        k.boite('ferc',(a+b)/2,Y+.32,zc+t*1.05,b-a,.10,.08,.01)
        for x in np.arange(a+.6,b,2.9): k.boite('ferc',x,Y+.48,zc+t*1.08,.14,.96,.12,.01);k.boite('ferc',x,Y+.02,zc+t*1.08,.34,.04,.28,.006);k.profil('ferc',[(-.03,-.03),(.03,-.03),(.03,.03),(-.03,.03)],(x,Y+.25,zc+t*1.08),(x+.8,Y+.95,zc+t*1.08)) if x+.8<b else None
        k.tuyau('cable',[(x,Y+.72+(.05 if i%2 else -.04),zc+t*1.20) for i,x in enumerate(np.arange(a,b,1.45))],.03,7,.2,2)
    for i,x in enumerate(np.arange(a+.2,b,.42)): k.cyl('acier' if i%9 else 'galva',(x,Y+1.10,zc-1.10),(x,Y+1.10,zc+1.10),.080,n=12)
    for x in(145.1,155.65,166.2,176.8,187.2):
        k.boite('noir',x,Y+.66,zc,1.0,.62,.8,.05);k.cyl('vert',(x-.75,Y+.62,zc),(x-.1,Y+.62,zc),.27,n=20);[k.cyl('ferc',(x-.7+j*.09,Y+.62,zc),(x-.67+j*.09,Y+.62,zc),.30,n=20) for j in range(6)]
    for x in np.arange(150,188,9.3): k.boite('gris',x,Y+.78,zc-s*1.30,.30,.42,.16,.02);k.cyl('rouge',(x,Y+.84,zc-s*1.38),(x,Y+.84,zc-s*1.42),.06,n=16);k.boite('vertc',x+.09,Y+.66,zc-s*1.385,.03,.03,.01,0)
def cuve(k,x,z,r,b,hh,rg):
    """cuve de croissance : socle à brides, verre, armature, bouillon lumineux, réseau de tubes"""
    n=48;c=lambda m,h0,h1,r0,r1=None:k.cyl(m,(x,h0,z),(x,h1,z),r0,r1 or r0,n=n)
    c('betonc',Y,Y+.5,r*1.15);c('ferc',Y+.5,b-.8,r*.62,r*.70);c('gris',b-.8,b+.25,r*.86,r*1.04);c('ferc',b+.25,b+.45,r*1.08);c('noir',b+.45,b+.52,r*.9);k.cyl('verre',(x,b+.5,z),(x,b+hh-.2,z),r*.90,n=n,bouts=False);c('ferc',b+hh-.25,b+hh,r*1.05);c('gris',b+hh,b+hh+.9,r*.98,r*.5);c('acier',b+hh+.9,b+hh+1.3,r*.28)
    for h in(b+.62,b+hh-.42): k.tuyau('roses',[(x+r*.87*math.cos(a),h,z+r*.87*math.sin(a)) for a in np.linspace(0,2*math.pi,49)],.05,6,.02,1)
    for i in range(8):
        a=i*math.pi/4+.3;u,v=math.cos(a),math.sin(a);k.boite('ferc',x+u*r*.99,b+hh/2+.2,z+v*r*.99,.16,hh-.5,.22,.02,ry=-a);[k.cyl('acier',(x+u*r*1.05,h,z+v*r*1.05),(x+u*r*1.12,h,z+v*r*1.12),.05,n=8) for h in(b+.35,b+hh-.12)]
        if i%2==0: k.profil('ferc',[(-.10,-.10),(.10,-.10),(.10,.10),(-.10,.10)],(x+u*r*1.1,Y,z+v*r*1.1),(x+u*r*.95,b-.2,z+v*r*.95));k.tuyau(('cable','noir','bleu','cable')[i//2],[(x+u*r*.4,b+hh+.7,z+v*r*.4),(x+u*r*.9,b+hh+1.8,z+v*r*.9),(x+u*r*1.2,b+hh+3.6,z+v*r*1.0)],.09,8,.6,4)
    d=1 if z<ZC else -1;[k.lum.append(('spot',(x+u*r*1.35,b+hh*.5,z+d*v*r*1.35),(x+u*r*5,Y+1.,z+d*v*r*4),w,(1.,.36,.66),150,False)) for u,v,w in((-1,.5,420),(.2,1,420),(-1,-.4,200))]
def geometrie():
    k=K();rg=np.random.default_rng(1909);k.mob=[]
    # ------- sol en chape peinte, joints, caniveaux, marquages
    k.boite('solf',(X0+X1)/2,Y-.12,ZC,X1-X0+1,.24,2*W+.4,0)
    for x in np.arange(X0+4,X1,4.9): k.boite('joint',x,Y+.0015,ZC,.03,.003,2*W,0)
    for z in(-11.4,-5.7,0,5.7,11.4): k.boite('joint',(X0+X1)/2,Y+.0015,ZC+z,X1-X0,.003,.03,0)
    for s in(-1,1):
        k.boite('jauneu',(X0+GX)/2,Y+.003,ZC+s*3.5,GX-X0-3,.004,.14,0);k.boite('jauneu',(X0+GX)/2,Y+.003,ZC+s*6.05,GX-X0-6,.004,.10,0);grillage(k,X0+3,GX-2,ZC+s*4.75-.22,ZC+s*4.75+.22,Y+.012,'caillebotisf');[k.boite('acier',(X0+GX+1)/2,Y+.008,ZC+s*4.75+t*.24,GX-X0-5,.014,.05,.002) for t in(-1,1)]
    for x,z,a,b in((150,1.4,2.6,1.5),(163,-2.2,2.0,2.8),(181,2.4,3.0,1.6),(195,-6,2.2,2.6)): flaque(k,x,ZC+z,a,b,rg,Y+.004)
    # ------- longs pans : soubassement, bardage, baies
    for s in(-1,1):
        z=ZC+s*(W+.02);mur(k,'brique','z',z if s>0 else z-.46,.46,X0-.5,X1+.6,Y-.2,Y+5.2,[],col=False);k.boite('betonc',(X0+X1)/2,Y+.5,z-s*.06,X1-X0,1.0,.14,.02);k.boite('ferc',(X0+X1)/2,Y+5.3,z-s*.1,X1-X0,.26,.4,.02)
        for i,(a,b) in enumerate(zip(TR,TR[1:]+[X1-.2])):
            if b-a<3: k.boite('toler',(a+b)/2,Y+9.4,z+s*.1,b-a,8.2,.12,0);continue
            baie(k,'z',z+s*.05,a+.7,b-.7,Y+6.,Y+12.2,6,4,'ferc','verref',rg=rg);k.boite('toler',(a+b)/2,Y+5.7,z+s*.1,b-a,.7,.12,0);k.boite('toler',(a+b)/2,Y+12.9,z+s*.1,b-a,1.4,.12,0);[k.boite('toler',u,Y+9.1,z+s*.1,.75,6.4,.12,0) for u in(a+.36,b-.36)]
        # nappes, gaines, tuyaux le long des murs
        conduite(k,[(X0+.4,Y+4.3,z-s*.45),(X1-.4,Y+4.3,z-s*.45)],.22,'gris' if s<0 else 'vert',3.,n=16);conduite(k,[(X0+.4,Y+3.6,z-s*.38),(X1-.4,Y+3.6,z-s*.38)],.12,'rouille',2.4,n=12);k.chemin('galva',(X0+.3,Y+4.9,z-s*.5),(X1-.3,Y+4.9,z-s*.5),.6,.1,[('cable',.05),('noir',.04),('bleu',.03),('cable',.045)])
    # ------- pignons : entrée depuis la cathédrale, sortie sur le pont
    def pignon(x,f,o,mat='brique'):
        a,b,h=o;mur(k,mat,'x',x if f<0 else x-.8,.8,ZC-W-.4,ZC+W+.4,Y-.2,Y+19.,[(ZC+a,ZC+b,Y-.2,Y+h)],col=False)
        for s in(-1,1): k.boite('ferc',x+f*.10,Y+h/2,ZC+s*(b+.16),1.1,h,.36,.03);k.boite('jauneu',x+f*.66,Y+1.2,ZC+s*(b+.16),.012,2.4,.20,.002);k.boite('noir',x+f*.665,Y+1.2,ZC+s*(b+.16),.008,.5,.20,0)
        k.boite('ferc',x+f*.10,Y+h+.3,ZC,1.2,.6,2*b+.7,.04);k.boite('ordre',x+f*.72,Y+h+.32,ZC,.02,.36,3.4,.004);k.boite('roses',x+f*.72,Y+h+.70,ZC,.05,.05,2*b,.006)
    pignon(X0,1,ENTREE);pignon(X1,-1,SORTIE)
    # ------- portiques, poutres treillis, toiture à sheds
    for i,x in enumerate(TR):
        for s in(-1,1): poteau(k,x,ZC+s*(W-.45),Y,Y+HS,.56,'ferc',col=False);k.boite('jauneu',x,Y+1.,ZC+s*(W-.45),.60,1.3,.60,.01);k.boite('noir',x,Y+1.05,ZC+s*(W-.45),.606,.28,.606,.01)
        treillis(k,(x,Y+HS,ZC-W+.3),(x,Y+HS,ZC+W-.3),1.7,.42,'ferc',.13,2.2)
    y0=Y+HS+1.75
    for i,(a,b) in enumerate(zip(TR,TR[1:]+[X1+.5])):
        L=b-a;h=min(3.4,L*.42);k.quad('toler',(b,y0,ZC-W-.4),(b,y0,ZC+W+.4),(a,y0+h,ZC+W+.4),(a,y0+h,ZC-W-.4));k.quad('toler',(a,y0+h,ZC-W-.4),(a,y0+h,ZC+W+.4),(b,y0,ZC+W+.4),(b,y0,ZC-W-.4))
        baie(k,'x',a+.02,ZC-W,ZC+W,y0,y0+h,14,2,'ferc','verref',rg=rg)
        for z in np.arange(-W+1.5,W,3.0): k.ipe('ferc',(b-.1,y0-.05,ZC+z),(a+.1,y0+h-.14,ZC+z),.18,.10,.01)
    # ------- monorail d'inspection au-dessus des lignes
    for s in(-1,1):
        for o in((-1.10,.99) if s<0 else(-.99,1.10)):
            z=ZC+s*8.01+o;k.ipe('jaune',(142.4,Y+10.46,z),(195.2,Y+10.46,z),.44,.24,.022);k.boite('acier',168.8,Y+10.70,z,52.8,.05,.10,.004)
            for x in TR[:-1]:
                if x>142: k.cyl('ferc',(x,Y+10.68,z),(x,Y+HS+.1,z),.035,n=8,bouts=False);k.boite('ferc',x,Y+10.74,z,.40,.12,.34,.01)
        k.chemin('galva',(142.4,Y+11.4,ZC+s*8.0),(195.2,Y+11.4,ZC+s*8.0),.5,.1,[('cable',.045),('noir',.04),('bleu',.03)])
    for i in range(12):
        x,z=145.35+i*4.23,ZC-7.87;k.boite('jaune',x,Y+10.18,z-.19,1.0,.26,2.3,.04);k.cyl('ferc',(x-.32,Y+9.95,z),(x+.32,Y+9.95,z),.22,n=20)
        for zz in(ZC-9.11,ZC-7.02): [k.cyl('ferc',(x+t*.36,Y+10.32,zz-.12),(x+t*.36,Y+10.32,zz+.12),.09,n=14) for t in(-1,1)]
    for s in(-1,1): convoyeur(k,s,rg)
    # ------- passerelles latérales hautes
    for s in(-1,1):
        z0,z1=sorted((ZC+s*(W-.9),ZC+s*(W-3.3)));grillage(k,X0+.3,GX-1.2,z0,z1,Y+7.7,'caillebotis');[k.ipe('ferc',(X0+.3,Y+7.53,ZC+s*q),(GX-1.2,Y+7.53,ZC+s*q),.30,.14,.014) for q in(W-3.2,W-1.0)];garde_corps(k,[(X0+.4,Y+7.72,ZC+s*(W-3.25)),(GX-1.3,Y+7.72,ZC+s*(W-3.25))],mat='jaune',pas=2.1,col=False)
        for x in TR[:6]: k.profil('ferc',[(-.08,-.10),(.08,-.10),(.08,.10),(-.08,.10)],(x,Y+5.4,ZC+s*(W-.7)),(x,Y+7.4,ZC+s*(W-3.1)))
    echelle(k,X0+2.1,ZC-W+3.7,Y,Y+7.7,(0,0,1));echelle(k,X0+2.1,ZC+W-3.7,Y,Y+7.7,(0,0,-1))
    # ------- cuves, robots de soudure, berceaux des châssis
    cuve(k,185.8,ZC-11.78,3.02,Y+4.0,9.0,rg);cuve(k,194.6,ZC+11.5,2.15,Y+4.2,6.6,rg)
    for i,(x,z) in enumerate(((151.4,ZC-11.90),(160.7,ZC+11.55),(177.4,ZC+11.71),(173.2,ZC-11.7))): k.boite('betonc',x,Y+.12,z,2.2,.24,2.2,.03);bras3(k,x,z,0 if z<ZC else math.pi,'soudeur%d'%i,Y+.24,mat='jaune' if i%2 else 'ordre',a1=.35,a2=1.35,ech=1.05)
    for x,s in((158.45,-1),(173.5,1),(183.2,-1)):
        z=ZC+s*4.92;k.cyl('ferc',(x,Y,z),(x,Y+.10,z),1.05,n=32);k.cyl('jauneu',(x,Y+.10,z),(x,Y+.106,z),1.0,n=32);k.cyl('noir',(x,Y+.106,z),(x,Y+.11,z),.82,n=32);zz=z+s*.62 if 0 else z+s*.0
        for t in(-1,1): k.boite('gris',x+t*1.02,Y+1.7,z+s*.35,.16,3.4,.5,.03);k.boite('roses',x+t*.935,Y+1.7,z+s*.35,.012,2.6,.05,.003)
        k.boite('ferc',x,Y+3.5,z+s*.35,2.3,.26,.6,.04);k.tuyau('noir',[(x,Y+3.6,z+s*.5),(x,Y+4.6,z+s*1.4),(x,Y+4.9,z+s*3.)],.10,8,.5,4)
    # ------- mobilier : armoires, bobines, châssis en attente, bennes
    for x,s,m in((146.2,-1,'gris'),(156.4,-1,'vert'),(166.5,-1,'gris'),(146.6,1,'vert'),(153.5,1,'gris'),(169.8,1,'gris')): armoire(k,x,ZC+s*(W-.75),math.pi if s>0 else 0,2.4,2.3,.6,m,Y)
    for x,z in((144.0,-12.8),(144.3,12.6)): bobine(k,x,z+ZC,.75,.8,'cable',Y) if 0 else None
    for x,z,n in((166.8,13.2,3),(188.2,13.6,2),(180.4,-14.2,3),(165.2,-13.6,2)):
        for j in range(n): k.caisse('gris' if j%2 else 'vert',x+(j%2)*1.3,Y+.45+.9*(j//2),ZC+z,1.2,.86,1.0,.03,ry=rg.uniform(-.1,.1)) if hasattr(k,'caisse') else k.boite('gris' if j%2 else 'vert',x+(j%2)*1.3,Y+.45+.9*(j//2),ZC+z,1.2,.86,1.0,.03,2,ry=rg.uniform(-.1,.1))
    # ------- herse de sortie : joues, caisson haut, vantail mobile
    for s in(-1,1):
        z=ZC+s*(GD+.42);k.boite('ferc',GX,Y+(GH+TV)/2,z,1.05,GH+TV+.6,.84,.05);k.boite('acier',GX-.54,Y+(GH+TV)/2,z-s*.24,.05,GH+TV,.14,.004);k.boite('jauneu',GX-.535,Y+1.3,z+s*.08,.012,2.6,.42,.002);[k.boite('noir',GX-.543,Y+.4+j*.52,z+s*.08,.008,.24,.42,0) for j in range(5)]
        a=ZC+s*(GD+.84);b=ZC+s*W;c=(a+b)/2;k.boite('beton',GX,Y+3.8,c,.80,7.6,abs(b-a),0);k.boite('vert',GX-.41,Y+.75,c,.02,1.5,abs(b-a),.002);k.boite('vert',GX+.41,Y+.75,c,.02,1.5,abs(b-a),.002);k.boite('ferc',GX,Y+7.7,c,1.0,.22,abs(b-a),.02);baie(k,'x',GX,min(a,b)+.1,max(a,b)-.1,Y+7.8,Y+HS+.2,5,4,'ferc','verref',rg=rg)
    k.boite('ferc',GX,Y+GH+TV+.75,ZC,1.2,.9,2*GD+1.7,.06);k.cyl('jaune',(GX,Y+GH+TV+1.45,ZC-3.4),(GX,Y+GH+TV+1.45,ZC+3.4),.30,n=24);k.boite('vert',GX,Y+GH+TV+1.5,ZC+3.9,.9,.8,.9,.06);bandes(k,GX-.5,GX+.5,ZC-GD+.05,ZC+GD-.05,Y+.004,axe='x')
    baie(k,'x',GX,ZC-GD-.8,ZC+GD+.8,Y+GH+TV+2.0,Y+HS+1.6,6,1,'ferc','verref',rg=rg)
    for s in(-1,1): k.cyl('rouge',(GX-.60,Y+GH+.9,ZC+s*(GD+.42)),(GX-.60,Y+GH+1.15,ZC+s*(GD+.42)),.10,.07,n=16)
    M=('gris','ferc','jauneu','noir','ordre','roses','acier');piece(k,M,'herse');q=lambda m:m+'@herse';k.boite(q('ferc'),GX,Y+GH/2,ZC,.30,GH,2*GD,.03)
    for j in range(6):
        for f in(-1,1): k.boite(q('gris' if j%2 else 'ordre'),GX+f*.17,Y+.46+j*.89,ZC,.10,.82,2*GD-.2,.025);[k.boite(q('ferc'),GX+f*.225,Y+.46+j*.89,ZC+u,.03,.7,.12,.006) for u in(-3.,-1.,1.,3.)]
    for f in(-1,1): k.boite(q('jauneu'),GX+f*.23,Y+.16,ZC,.012,.30,2*GD-.2,.002);[k.boite(q('noir'),GX+f*.237,Y+.16,ZC-GD+.4+i*.8,.008,.30,.36,0) for i in range(11)];k.boite(q('roses'),GX+f*.235,Y+GH*.52,ZC,.03,.06,GD*1.3,.006)
    # ------- pupitres
    pupitre(k,dict(x=170.45,z=ZC+1.65,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=196.75,z=ZC+1.56,yaw=-math.pi/2),'gris','ordre',Y)
    k.image('produire',(X0+.02,Y+8.2,ZC),(0,0,-6.),(0,2.6,0),.5)
    # ------- lampes
    for i in range(7):
        x=(TR[i]+(TR[i+1] if i<7 else X1))/2
        for s in(-1,1): suspension(k,x,Y+8.8,ZC+s*4.4,Y+HS-.1,'chaud' if i%3 else 'froid',.42);k.lum.append(('spot',(x,Y+8.7,ZC+s*4.4),(x,Y,ZC+s*4.4),330,(1.,.80,.58) if i%3 else (.78,.88,1.),110,False))
        reglette(k,x,Y+7.4,ZC-W+2.1,2.4,'x','froid',Y+7.7);reglette(k,x,Y+7.4,ZC+W-2.1,2.4,'x','froid',Y+7.7)
        for s in(-1,1): k.lum.append(('spot',(x,Y+7.3,ZC+s*(W-2.1)),(x,Y,ZC+s*(W-2.6)),90,(.80,.90,1.),130,False))
    projo(k,(194.,Y+9.5,ZC-6),(197,Y,ZC),240,(1.,.82,.62),'chaud',80);projo(k,(X0+.6,Y+6.6,ZC+5.),(X0+6,Y,ZC),160,(.80,.90,1.),'froid',80)
    return fin(k,'usine')
def observateurs(): return [(x,y,ZC+z) for x in(143,149,156,163,170,177,184,188.5) for z in(-5.6,-2.2,2.2,5.6) for y in(Y+1.7,Y+.5)]+[(x,Y+1.7,ZC+z) for x in(134,138,192.5,197,203) for z in(-2.4,2.4)]+[(x,Y+1.7,ZC+z) for x in(148,164,180) for z in(-13.4,13.4)]
def lumieres(g): g['nuit'](.22,(.55,.62,1.));allume(g,'usine')
