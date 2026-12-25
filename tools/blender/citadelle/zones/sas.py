# Sas d'entrée de la citadelle : derrière le point de départ, la porte blindée de la gare s'est refermée sur l'île.
from zones.citadelle import *
X0,X1,Z0,Z1,Y,H=7.0,18.0,-194.08,-186.2,-3.03,4.6;CX=(X0+X1)/2
CENTRE=(12.5,-1.2,-190.);DMAX=14;SALE=1.3;EXPO=4.6;MOUILLE=.45;POSE=0;KVU=2;COUPE=.9;PLAN=(.06,.8);GARDE=('jaune','acier')
def geometrie():
    k=K();palette(k);rg=np.random.default_rng(1909)
    k.boite('dalle',CX,Y-.13,(Z0+Z1)/2,X1-X0+.4,.2,Z1-Z0,0);tablier(k,8.2,16.8,Z0+.02,Z1-.7,Y+.035,rg,ep=.05) if 0 else None
    for i in range(4):
        for j in range(3): k.entre('larmee' if rg.random()>.2 else 'larmeem',(8.1+2.2*i+.01,Y-.03,Z0+.12+2.2*j+.01),(8.1+2.2*(i+1)-.01,Y+.006,Z0+.12+2.2*(j+1)-.01),.004)
    for x in(8.0,17.0): k.boite('jauneu',x,Y-.022,(Z0+Z1)/2,.10,.012,Z1-Z0-.3,0)
    k.boite('ferc',CX,Y-.022,Z0+7.0,9.2,.012,.05,0)
    # murs coffrés, soubassement, nervures d'acier à chaque travée, plafond nervuré
    for s,x in((-1,X0),(1,X1)):
        k.boite('betonf',x+s*.2,Y+H/2,(Z0+Z1)/2,.4,H,Z1-Z0,0);k.boite('betonc',x-s*.05,Y+.35,(Z0+Z1)/2,.12,.7,Z1-Z0,.02);k.boite('jauneu',x-s*.115,Y+.62,(Z0+Z1)/2,.012,.07,Z1-Z0-.2,0)
        for z in(-193.6,-191.3,-189.0,-187.0): k.ipe('ferc',(x-s*.16,Y,z),(x-s*.16,Y+H-.3,z),.32,.26,.018);k.boite('ferc',x-s*.16,Y+.04,z,.46,.08,.42,.01);[k.cyl('acier',(x-s*.16+a,Y+.08,z+b),(x-s*.16+a,Y+.115,z+b),.02,n=6) for a in(-.17,.17) for b in(-.15,.15)]
        for y,r,m in((Y+3.55,.11,'rouillef'),(Y+3.25,.07,'acier'),(Y+3.08,.045,'fer')): k.cyl(m,(x-s*.30,y,Z0+.05),(x-s*.30,y,Z1-.5),r,n=20);[k.cyl('ferc',(x-s*.30,y,z-.03),(x-s*.30,y,z+.03),r*1.3,n=20) for z in(-192.4,-190.1,-188.0)]
    k.boite('betonf',CX,Y+H+.15,(Z0+Z1)/2,X1-X0+.8,.3,Z1-Z0,0)
    for z in(-193.6,-191.3,-189.0,-187.0): k.ipe('ferc',(X0,Y+H-.18,z),(X1,Y+H-.18,z),.36,.24,.016)
    for x in(10.2,14.8): k.boite('tole',x,Y+H-.5,(Z0+Z1)/2-.1,.6,.34,Z1-Z0-.9,.02);[k.boite('ferc',x,Y+H-.5,z,.66,.40,.05,.006) for z in(-192.4,-190.1,-188.0)]
    # porte blindée : deux vantaux à redans, verrous, volant, hublot, hachures
    zp=Z1-.35;D0,D1,DH=8.1,16.9,3.9
    for s,a,b in((-1,X0,D0),(1,D1,X1)): k.boite('ferc',(a+b)/2,Y+H/2,zp,b-a,H,.7,.05);k.boite('danger' if 0 else 'jauneu',b-.06 if s<0 else a+.06,Y+1.9,zp-.36,.10,3.6,.02,.004)
    k.boite('ferc',CX,Y+DH+(H-DH)/2,zp,X1-X0,H-DH,.7,.05);k.boite('ordre',CX,Y+DH+.33,zp-.37,5.2,.38,.02,.004);k.boite('roses',CX,Y+DH+.06,zp-.37,D1-D0-.6,.05,.04,.006)
    for s in(-1,1):
        a,b=(D0,CX-.02) if s<0 else (CX+.02,D1);c=(a+b)/2;w=b-a;zf=zp-.12
        k.boite('acierf' if 0 else 'fer',c,Y+DH/2,zp+.05,w,DH,.36,.03)
        for i in range(3):
            y=Y+.68+1.27*i;k.boite('ferc',c,y,zf-.06,w-.34,1.08,.14,.05,2);k.boite('fer',c,y,zf-.15,w-.80,.70,.06,.03,2);[k.cyl('acier',(c+u*(w/2-.27),y+v*.42,zf-.13),(c+u*(w/2-.27),y+v*.42,zf-.165),.035,n=12) for u in(-1,-.33,.33,1) for v in(-1,1)]
        for y in(Y+1.0,Y+2.55): k.cyl('acier',(c-s*w*.30,y,zf-.24),(CX+s*.06,y,zf-.24),.055,n=18);[k.boite('ferc',c-s*w*(.30-.22*j)+0,y,zf-.22,.20,.24,.16,.02) for j in(0,1)]
        k.cyl('ferc',(c,Y+1.78,zf-.12),(c,Y+1.78,zf-.30),.12,n=24);k.tuyau('rouge' if 'rouge' in k.noms else 'ferc',[(c+.30*math.cos(a),Y+1.78+.30*math.sin(a),zf-.32) for a in np.linspace(0,2*math.pi,29)],.022,8,.02,1) if hasattr(k,'noms') else k.tuyau('jaune',[(c+.30*math.cos(a),Y+1.78+.30*math.sin(a),zf-.32) for a in np.linspace(0,2*math.pi,29)],.022,8,.02,1)
        for a in np.arange(5)*1.2566: k.cyl('jaune',(c,Y+1.78,zf-.31),(c+.29*math.cos(a),Y+1.78+.29*math.sin(a),zf-.32),.014,n=8)
    k.image('danger',(CX-3.4,Y+.10,zp-.375),(6.8,0,0),(0,.0,0),.0) if 0 else None
    # matériel : armoire, extincteurs, caisses, casiers de garde
    k.boite('kaki' if 0 else 'ferc',X1-.62,Y+1.0,-189.9,.62,2.0,1.3,.03,2);[k.boite('fer',X1-.945,Y+1.0,-189.9+s*.32,.03,1.86,.60,.01) for s in(-1,1)];[k.boite('noir',X1-.965,Y+1.55-.06*i,-189.9+s*.32,.012,.018,.36,0) for i in range(5) for s in(-1,1)];k.boite('ambre',X1-.97,Y+1.72,-189.6,.01,.05,.05,.004)
    for z in(-192.5,-192.15): k.cyl('rouge',(X1-.42,Y+.08,z),(X1-.42,Y+.62,z),.09,n=22);k.cyl('noir',(X1-.42,Y+.62,z),(X1-.42,Y+.72,z),.035,n=12);k.tuyau('noir',[(X1-.42,Y+.68,z),(X1-.56,Y+.62,z),(X1-.55,Y+.25,z)],.012,7,.08,4)
    for (x,z,w,h,l,r) in((X0+.75,-188.2,.9,.62,1.2,.03),(X0+.72,-188.25,.74,.46,.9,-.12),(X0+.80,-190.2,.8,.55,.8,.10)):
        y=Y+(.62 if h==.46 else 0);k.boite('ferc',x,y+h/2,z,w,h,l,.03,2,ry=r);[k.boite('fer',x,y+h*f,z,w+.02,.05,l+.02,.008,ry=r) for f in(.12,.88)]
    for x,z in((10.2,-192.4),(14.8,-192.4),(10.2,-188.1),(14.8,-188.1)):
        k.boite('ferc',x,Y+H-.72,z,.34,.10,1.5,.02);k.boite('bleut',x,Y+H-.775,z,.12,.02,1.3,.004);k.lum.append(('spot',(x,Y+H-.82,z),(x,Y,z),210,(.80,.88,1.),140,False))
    for x in(8.6,16.4): applique(k,x,Y+DH+.35,zp-.42,(0,0,-1),'rouges',.10);k.lum.append(('spot',(x,Y+DH+.3,zp-.7),(x,Y+.5,zp-2.2),40,(1,.28,.22),120,False))
    return fin(k,'sas')
def observateurs(): return [(x,y,z) for x in(8.8,12.5,16.2) for z in np.linspace(-198,-187.3,8) for y in(Y+1.7,Y+.6)]
def lumieres(g):
    g['nuit'](.06,(.50,.44,.72));allume(g,'sas');g['surface']((12.5,3.5,-199.),(12.5,-2.,-190.),420,(1.,.72,.50),7,4)
