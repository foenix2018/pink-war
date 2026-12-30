# archives HELIX : travées de cartouches scellées, froid, lumière rasante
from zones.n8 import *
CENTRE=(-68.,2.4,-70.);DMAX=30;SALE=.8;MOUILLE=.08;EXPO=7.25;COUPE=1.1;POSE=0;KVU=2
HR=9.
def travee(k,x,z0,z1,rg,i):
    """rayonnage double : montants, tablettes, cartouches, voyants, étiquettes, échelle"""
    n=8;w=(z1-z0)/n;k.boite('graph',x,.07,(z0+z1)/2,2.4,.14,z1-z0,.02);k.boite('graph',x,3.13,(z0+z1)/2,2.4,.14,z1-z0,.02);k.boite('noir',x,1.6,(z0+z1)/2,.5,2.95,z1-z0-.1,0)
    for j in range(n+1):
        z=min(max(z0+j*w,z0+.04),z1-.04);k.boite('laqg',x,1.6,z,2.36,2.94,.06,.006)
    for z,s in((z0,-1),(z1,1)): k.boite('laqg',x,1.6,z+s*.0,2.4,3.2,.10,.02);k.boite('ledc',x,2.75,z+s*.055,1.5,.03,.012,.002);F=Face(k,'x',z,s);F.img('j-index' if 0 else 's8-logo',x,1.9,.62,.62,.056,1.,True);F.e('noir',x-.34,x+.34,1.12,1.42,.05,.07,.006);F.img('e8-index',x,1.27,.62,.27,.072,1.5)
    for s in(-1,1):
        for j in range(n):
            zc=z0+(j+.5)*w
            for q in range(6):
                y=.17+q*.49;k.boite('graph',x+s*.72,y,zc,.92,.03,w-.07,0)
                if rg.random()<.93:
                    u=zc-w/2+.07
                    while u<zc+w/2-.16:
                        l=float(rg.choice([.16,.24,.33,.42]));l=min(l,zc+w/2-.06-u);h=.36+rg.random()*.05
                        if rg.random()<.9: k.boite(('laqn','laqg','laqb','graph','laqn','laqm')[int(rg.integers(6))],x+s*(.70+rg.random()*.05),y+.02+h/2,u+l/2,.86,h,l-.014,0)
                        u+=l
                k.boite('ledc' if rg.random()<.55 else ('leda' if rg.random()<.6 else 'ledr'),x+s*1.185,y+.004,zc-w*.33,.012,.014,.16,0)
    k.boite('galva',x,3.24,(z0+z1)/2,.5,.08,z1-z0,.01)
def geometrie():
    k=debut();rg=np.random.default_rng(88);x0,x1,z0,z1=-97.85,-35.15,-97.85,-40.15;C=[(x0,x1,-79.18,-78.82)];sv=[(-57.35,-49.95,-60.4,-53.8)];dallage(k,('dalc','dal'),decoupe([(x0,x1,z0,z1)],C+sv),4.);[caniveau(k,*c) for c in C]
    N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',x0,1);E=Face(k,'z',x1,-1);voile(N,x0,x1,HR,(),4.2,'voils',3.,8.4);voile(W,z0,z1,HR,(),4.2,'voils',3.,8.4);voile(S,x0,x1,HR,[(-70,6,5)],4.2,'voils',3.,8.4);voile(E,z0,z1,HR,[(-48,6,5)],4.2,'voils',3.,8.4)
    cadre(S,-70,6,5,.4,'graph',lum_='ledm');cadre(E,-48,6,5,.4,'graph',lum_='ledm');S.img('j-secu',-70,6.4,5.6,1.1,.14,1.4);E.img('j-galerie',-48,6.4,5.6,1.1,.14,1.5);charpente(k,x0,x1,z0,z1,HR,'z',8.,.85,3.,'bacs')
    for i,x in enumerate((-90,-82,-74,-66,-58,-50)):
        for a in(-94,-76): travee(k,x,a,a+12,rg,i)
        for z in(-88,-70): 
            for q in(-4,0,4): k.boite('noir',x+4 if x<-51 else x+4,4.9,z+q,.16,.09,2.6,.01);k.boite('tubf',x+4,4.845,z+q,.09,.03,2.5,.004);k.cyl('acier',(x+4,4.94,z+q),(x+4,HR-.9,z+q),.006,n=5,bouts=False);lum((x+4,4.75,z+q),78 if (i+q)%3 else 40,(.66,.88,1.),110)
        k.chemin('galva',(x,4.1,-96.5),(x,4.1,-61),.45,.08,[('cable',.02),('bleu',.018),('noir',.02),('caout',.016)]);[k.cyl('acier',(x+s*.24,4.1,z),(x+s*.24,HR-.9,z),.006,n=5,bouts=False) for z in(-94,-85,-76,-67) for s in(-1,1)]
        for z in(-79,): k.boite('jaunep',x,.004,z,.0001 or .1,.002,.1,0) if 0 else None
    for z in(-96.6,-61.2): gaine8(k,(x0+.5,6.7,z),(x1-.5,6.7,z),1.1,.6,'galva',HR-.9)
    reseau(W,z0+.4,z1-.4,6.4,rg,n=3,d=.75);reseau(N,x0+.4,x1-.4,5.6,rg,n=3,d=.75);cables(S,x0+.4,-74,5.6,rg,d=.7);cables(S,-66,x1-.4,5.6,rg,d=.7)
    # accueil : poste d'index, copie d'archives
    N.img('j-arch',-70,6.9 if 0 else 4.6,7.4,1.44,.5,1.5);local8(k,-57.35,-49.95,-60.45,-53.85,'w',-57.144,'s8-archives-0-door','j-conserv') if 0 else local8(k,-57.35,-49.95,-60.45,-53.85,'w',-57.1,'s8-archives-0-door','j-conserv')
    [baie(k,-51.0,.006,z,-math.pi/2,rg,1.0,1.4,2.1,('ledc','leda')) for z in(-57.1,)];[baie(k,-50.6,.006,z,-math.pi/2,rg,.75,.9,2.1,('ledc','leda')) for z in(-59.7,-54.6)];pose(k,'specimen-stasis-tank@1',-53.4,.006,-59.6,ry=0,dims=(1.1,2.3,1.1))
    pose(k,'data-terminal@1',-60,0,-58.7,ry=math.pi);pose(k,'metal_office_desk',-66,0,-58.6,ry=math.pi,cible=1800);pose(k,'desktop-monitor@1',-66.4,.78,-58.8,ry=math.pi);image(k,'e8-index',(-66.4,1.08,-58.8),(0,0,-1),.52,.29,1.5,.045);pose(k,'office-chair@1',-65.7,0,-57.6,ry=3.4) ;k.boite('leda',-65.2,.80,-58.7,.22,.03,.30,.004)
    for x in(-88,-79,-61,-46): reglette8(k,x,5.4,-50.,2.4,'x','tubw' if x==-61 else 'tubf',HR-.9,230,WA if x==-61 else FR)
    for x,z in((-94.6,-44.),(-93.2,-43.6),(-94.4,-45.4)): charge(k,x,z,rg.uniform(-.05,.05))
    [pose(k,'old_military_crate',x,0,z,ry=r,cible=900) for x,z,r in((-41.4,-90,.1),(-41.6,-88.9,-.1),(-39.9,-89.6,.6))];pose(k,'old_military_crate',-41.4,.62,-89.4,ry=.3,cible=900);pose(k,'tool_cart',-84.4,0,-57.6,ry=.5,cible=1500);pose(k,'blue-hand-trolley@1',-45.4,0,-63.4,ry=2.6);S.pose('korean_fire_extinguisher_01',-76.6,0,.36,cible=900);coffretmural(S,-62.4,.6,rg,'junction-cabinet@1');camera8(S,-58,5.);camera8(E,-60,5.)
    E.img('e8-continu',-74,2.9,4.6,2.7,.16,1.6);E.e('graph',-76.4,-71.6,1.45,4.35,.08,.15,.02);lum((-36.8,2.9,-74),44,CY);k.boite('laqg',-36.1,.5,-74,1.3,1.,4.2,.03);k.boite('laqn',-36.15,1.03,-74,1.4,.06,4.3,.01)
    zebra(k,-73,-67,-41.,-40.4);plan(k,'s8-fleche',-70,.004,-45,2.6,1.2,math.pi/2);plan(k,'s8-fleche',-44,.004,-48,2.8,1.3,0);bande(k,'jaunep',x0+1,-39,-61.9,-61.8);flaque(k,-79,-52,2.,1.,rg,.0045,1.,'flaq');geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-94.5,-86.,-78.,-70.,-62.,-54.,-44.) for z in(-91,-79.,-70.,-62.4,-47.)]+[(-54.5,1.7,-57),(-38,1.7,-57),(-31,1.7,-48),(-70,1.7,-37),(-38.,1.7,-84)]
def lumieres(g): nuit8(g,.008);lampes8(g,geometrie.lum)
