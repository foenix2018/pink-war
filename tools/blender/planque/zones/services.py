from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Services de la Résistance : école, bureau, archives, atelier de survie (niveau -4,60)
CENTRE=(-9.6,-2.7,45.6);DMAX=28;SALE=.55;MOUILLE=.0;EXPO=4.0;COUPE=.7
Y=-4.60;H=-.72;Z0=43.25;Z1=51.05
S=((-26.70,-14.95,-20.75),(-14.65,-3.40,-8.98),(-3.10,7.85,2.26),(8.15,19.72,14.10))
def salle(k,i,mur_,sol,rg):
    x0,x1,p=S[i];k.boite('coffs',(x0+x1)/2,H+.05,(Z0+Z1)/2,x1-x0,.10,Z1-Z0,0)
    lames(k,x0,x1,Z0,Z1,rg,y=Y) if sol=='bois' else dalles_sol(k,sol,x0,x1,Z0,Z1,1.36,Y)
    F=((x0+.7,p-1.75),(p+1.75,x1-.7));T=[(p-1.32-x0,p+1.32-x0,Y,Y+2.65)]+[(a-x0,b-x0,Y+1.10,Y+2.40) for a,b in F if b-a>.8]
    mur(k,mur_,(x0,43.10),(x1,43.10),Y,H,.28,T);mur(k,mur_,(x0,51.20),(x1,51.20),Y,H,.28,[])
    k.boite(mur_,x0-.05,(Y+H)/2,(Z0+Z1)/2,.10,H-Y,Z1-Z0,0);k.boite(mur_,x1+.05,(Y+H)/2,(Z0+Z1)/2,.10,H-Y,Z1-Z0,0)
    for x,e in((p-1.32,1),(p+1.32,-1)): k.boite('acierb',x-e*.004,Y+1.325,43.1,.06,2.65,.30,.006)
    k.boite('acierb',p,Y+2.68,43.1,2.74,.07,.30,.006);[k.boite('led',p,Y+2.638,43.1+e*.154,2.44,.014,.006,0) for e in(-1,1)];k.boite('acierc',p,Y+.003,43.1,2.64,.008,.30,.001)
    for a,b in F:
        if b-a<=.8: continue
        m=(a+b)/2
        for z in(42.97,43.23): [k.boite('acierb',m,Y+y,z,b-a+.08,.06,.05,.004) for y in(1.10,2.40)];[k.boite('acierb',x,Y+1.75,z,.05,1.36,.05,.004) for x in(a,b)]
        n=max(1,round((b-a)/1.1));[k.boite('acierb',a+(b-a)*j/n,Y+1.75,43.1,.035,1.3,.05,.004) for j in range(1,n)];k.boite('verref',m,Y+1.75,43.1,b-a,1.3,.008,0);k.boite('noyer',m,Y+1.125,43.33,b-a+.12,.035,.22,.006,seg=2)
        for j in range(max(1,int((b-a)/1.3))): u=a+.5+j*1.25;k.cyl(('terrec','bleul','ocrel')[j%3],(u,Y+1.143,43.34),(u,Y+1.24,43.34),.045,.058,n=20);buisson(k,u,Y+1.29,43.35,.09,.22,rg,13)
    poutres(k,x0,x1,np.arange(Z0+1.1,Z1-.3,2.2),H);soubassement(k,x0,x1,Z0,Z1,Y,[('n',p-1.36,p+1.36)])
    k.gaine('galva',(x0+.1,H-.30,44.2),(x1-.1,H-.30,44.2),.15,1.8,'acier');k.extincteur('rouge','noir',p+1.55,Y+.85,Z0,(0,0,1)) if p+1.75<x1-.7 else None;interrupteur(k,(p-1.55,Y+1.2,Z0),(0,0,1))
def lattis(k,x0,x1,z,s,y1=2.9):
    k.boite('noyerf',(x0+x1)/2,Y+y1/2,z-s*.012,x1-x0,y1,.022,0);ondulee(k,(x0,Y+.02,z-s*.038),(1,0,0),(0,1,0),x1-x0,y1-.03,np.random.default_rng(65),(0,0,-s),('tole','galva','tole','grisc'))
def ecole(k,rg):
    salle(k,0,'endc','bois',rg);x0,x1,_=S[0]
    for i,(x,z) in enumerate([(x,z) for z in(45.25,47.02) for x in(-24.55,-21.65,-18.75)]):
        k.boite('chene',x,Y+.745,z+.24,1.40,.035,.58,.010,seg=3);k.boite('noyerf',x,Y+.66,z+.24,1.24,.10,.44,.006);[k.tuyau('acierb',[(x+e*.62,Y+.015,z-.02),(x+e*.62,Y+.72,z+.0),(x+e*.62,Y+.72,z+.48),(x+e*.62,Y+.015,z+.50)],.014,10,.04,3) for e in(-1,1)]
        for u in(-.33,.33): chaise(k,x+u,z-.26,np.pi,'noyerf',None,Y);k.boite(str(rg.choice(['papier','bleuc','papier'])),x+u,Y+.766,z+.22,.21,.006,.29,.001,ry=float(rg.normal(0,.12)));k.cyl(str(rg.choice(['ocrel','bordl','bleul'])),(x+u+.15,Y+.768,z+.12),(x+u+.17,Y+.768,z+.28),.004,n=6)
        k.cyl(('bleul','ocrel','bordl')[i%3],(x,Y+.763,z+.40),(x,Y+.85,z+.40),.036,n=18);[k.cyl(m,(x+a*.012,Y+.78,z+.40+b*.012),(x+a*.03,Y+.93,z+.40+b*.03),.0035,n=6) for m,a,b in(('ocrel',-1,0),('bordl',1,.5),('bleul',0,-1),('vertl',.4,1))]
    # tableau : cadre de chêne, ardoise, craie, carte de Vesper ; bardage de noyer de part et d'autre
    lattis(k,-26.55,-24.0,Z1,1);lattis(k,-17.5,-15.1,Z1,1);k.boite('chene',-20.75,Y+1.87,Z1-.05,6.1,1.82,.09,.012,seg=2);k.boite('vertd' if 'vertd' in k.T else 'vertl',-20.75,Y+1.87,Z1-.098,5.86,1.60,.010,0);k.boite('chene',-20.75,Y+.99,Z1-.13,5.9,.03,.12,.006,seg=2);[k.cyl(m,(-22.9+i*.16,Y+1.012,Z1-.13),(-22.83+i*.16,Y+1.012,Z1-.13),.006,n=8) for i,m in enumerate(('ivoireu','ivoireu','ocrel','roset'))];k.boite('noyerf',-19.0,Y+1.03,Z1-.13,.14,.045,.05,.006)
    image(k,'cartemur',(-22.7,Y+1.87,Z1-.104),(0,0,-1),1.4,1.4,d=.002);image(k,'tableau',(-20.0,Y+1.87,Z1-.104),(0,0,-1),2.3,1.35,d=.002);[k.boite(m,x,Y+2.0+.35*(j-.5),Z1-.056,.42,.30,.003,0,rz=.06*(j*2-1)) for x in(-25.7,-24.8,-16.6,-15.8) for j,m in enumerate(('cremet','bleuc'))]
    k.boite('led',-20.75,Y+2.82,Z1-.14,5.8,.012,.02,0)
    x,z=-18.645,48.905;k.boite('noyer',x,Y+.755,z,2.13,.045,.80,.012,seg=3);k.boite('noyerf',x,Y+.46,z-.34,1.95,.52,.03,.005);[k.boite('noyerf',x+e*.86,Y+.37,z+.02,.30,.72,.66,.008,seg=2) for e in(-1,1)];[k.boite('laiton',x+e*.86,Y+.25+j*.2,z+.358,.10,.012,.014,.003) for e in(-1,1) for j in range(3)]
    k.cyl('acierb',(x-.75,Y+.78,z-.06),(x-.75,Y+.84,z-.06),.08,.03,n=24);mou(k,'bleul',x-.75,Y+.98,z-.06,.26,.26,.26,2,14);[mou(k,'vertl',x-.75+a,Y+.98+b,z-.06-c,.10,.12,.06,2.2,6) for a,b,c in((.05,.04,.10),(-.07,-.02,.09))];k.boite('papier',x+.05,Y+.785,z+.05,.30,.012,.21,.001,ry=.08);tasse(k,x+.45,Y+.778,z-.1,'bordl',1.);livres(k,x+.75,Y+.778,z-.30,z+.0,.16,1,rg,.22);lampebureau(k,x-.35,Y+.778,z-.25,.6)
    tapis(k,-25.4,49.6,1.6,1.2,'bleut','lainef',('ocrel','lainec'),Y,.1,rg)
    for i,x in enumerate((-24.55,-21.65,-18.75)): [suspension(k,x,Y+2.15,z,H,'noir',.19) for z in(45.4,47.2)]
    cadre(k,'affrefuge',(S[0][1]-.004,Y+1.8,45.2),(-1,0,0),.70,1.0,'noir',.0,False);[cadre(k,n,(S[0][1]-.004,Y+1.75,zz),(-1,0,0),1.0,.72,'noyerf',.05) for n,zz in(('photo4',46.6),('photo1',47.9))]
def office(k,rg):
    salle(k,1,'endg','betcirc',rg);x,z=-8.98,48.45
    k.boite('noyer',x,Y+.755,z,3.78,.05,1.0,.014,seg=3);k.boite('noyerf',x,Y+.44,z-.36,3.4,.50,.03,.005);[k.boite('acierb',x+e*1.62,Y+.37,z,.10,.72,.84,.010,seg=2) for e in(-1,1)];k.boite('led',x,Y+.70,z-.39,3.2,.010,.012,0)
    [ecran(k,n,x+u,Y+.78,z-.10,(np.pi if False else 0)+a,.62,.36) for n,u,a in(('ecrancarte',-.85,.12),('ecransys',-.15,-.12))];clavier(k,x-.5,Y+.78,z+.20,0);lampebureau(k,x+1.45,Y+.78,z-.2,np.pi*.8);tasse(k,x+.35,Y+.78,z+.2,'bleul',2.);k.boite('papier',x+.95,Y+.786,z+.12,.60,.004,.42,.001,ry=.05);plan(k,'cartemur',x+.95,Y+.790,z+.12,.40,.40);[k.boite(m,x-1.5,Y+.79+i*.022,z+.0,.23,.020,.30,.002,ry=.1*i) for i,m in enumerate(('bleul','kraft','bordl'))]
    chaisebureau(R(k,x-.5,Y,49.55,np.pi),rg,'bordt')
    k.boite('noyer',x,Y+1.80,Z1-.03,6.5,1.62,.05,.010,seg=2);k.boite('liege',x,Y+1.80,Z1-.058,6.34,1.46,.008,0);image(k,'tableau',(x-1.55,Y+1.80,Z1-.063),(0,0,-1),2.3,1.35,d=.002);image(k,'cartemur',(x+.95,Y+1.80,Z1-.063),(0,0,-1),1.35,1.35,d=.002);[k.boite(('papier','bleuc','kraft','papier')[i%4],x+1.95+.32*(i%4),Y+1.45+.36*(i//4),Z1-.064,.21,.29,.002,0,rz=.05*((i*5)%3-1)) for i in range(8)];[k.cyl('bordl',(x+1.95+.32*(i%4),Y+1.57+.36*(i//4),Z1-.066),(x+1.95+.32*(i%4),Y+1.57+.36*(i//4),Z1-.080),.009,n=10) for i in range(8)]
    k.boite('acierb',x,Y+2.70,Z1-.16,5.6,.05,.12,.008,seg=2);k.boite('chaud',x,Y+2.672,Z1-.16,5.4,.008,.08,0)
    r=R(k,-13.92,Y,48.725,np.pi/2);armoire(r,2.05,.64,2.15,rg);tapis(k,x,47.0,4.4,2.6,'bordt','lainef',('lainec','ocrel'),Y,0,rg);cachepot(k,-4.0,Y,50.5,.26,rg,.48,'terrec');buisson(k,-4.0,Y+.78,50.5,.36,1.3,rg,26);cadre(k,'affaegis',(-3.404,Y+1.8,45.3),(-1,0,0),.70,1.0,'noir',.0,False)
    reglette(k,-9.,46.2,3.0,H,'x','tubec');reglette(k,-9.,48.6,3.0,H,'x','tubec')
def armoire(r,w,d,h,rg):
    r.b('gris',0,h/2+.03,-.012,w,h-.06,d-.03,.008,2);r.b('noir',0,.03,0,w-.06,.06,d-.08,.003);n=2
    for i in range(n):
        u=(i-.5)*w/n;r.b('grisc',u,h/2+.03,d/2-.016,w/n-.02,h-.12,.022,.006,2);r.b('acierc',u+(w/n/2-.09)*(1 if i==0 else -1),h*.52,d/2+.006,.020,.22,.022,.005,2);[r.b('noir',u,h-.24+j*.030,d/2-.004,w/n*.5,.010,.003,.001) for j in range(4)]
    [r.b(str(rg.choice(['kraft','cartonf'])),-w/2+.32+i*.62,h+.13,0,.52,.25,.40,.005,ry=float(rg.normal(0,.05))) for i in range(3)]
def rackarchives(r,w,d,h,rg):
    """rayonnage d'archives : montants perforés, boîtes de carton étiquetées, une boîte tirée"""
    m=max(2,round(w/1.55))
    for j in range(m+1): [r.b('acierc',-w/2+.02+j*(w-.04)/m,h/2,v,.035,h,.035,.003) for v in(-d/2+.02,d/2-.02)]
    n=4;H_=[.09+i*(h-.12)/n for i in range(n+1)]
    for i,y in enumerate(H_):
        r.b('grisc',0,y,0,w-.03,.030,d-.02,.004)
        if i==n: continue
        u=-w/2+.06
        while u<w/2-.30:
            l=float(rg.choice([.30,.34,.38]));a=min(H_[i+1]-y-.10,.31)
            if u+l>w/2-.05: break
            if rg.random()>.10: v=.05 if rg.random()<.1 else .0;c=str(rg.choice(['kraft','cartonf','carton']));r.b(c,u+l/2,y+.018+a/2,v,l-.02,a,d-.12,.005);r.b(c,u+l/2,y+.018+a-.03,v,l-.010,.06,d-.108,.004);r.b('papier',u+l/2,y+.018+a*.42,v+d/2-.058,l*.55,a*.30,.003,0);r.b(str(rg.choice(['roset','bleuc','ocret','vertl'])),u+l*.27,y+.018+a*.42,v+d/2-.056,.014,a*.30,.003,0)
            u+=l
def archives(k,rg):
    salle(k,2,'endg','resineg',rg)
    for x,z,ry,w,d,h in((.01,50.55,np.pi,3.10,.70,2.36),(4.81,50.55,np.pi,3.10,.70,2.36),(7.17,47.65,-np.pi/2,2.0,.64,2.15)): rackarchives(R(k,x,Y,z,ry),w,d,h,rg)
    x,z=2.60,48.52;k.boite('chene',x,Y+.745,z,2.12,.045,.92,.012,seg=3);[k.boite('noyerf',x+u,Y+.36,z+v,.07,.72,.07,.010,seg=2) for u in(-.94,.94) for v in(-.36,.36)];k.boite('noyerf',x,Y+.67,z,1.8,.09,.70,.005)
    livre=lambda n,u,v,ry:plan(k,n,x+u,Y+.80,z+v,.34,.24,ry)
    k.boite('bordl',x+.05,Y+.778,z+.10,.52,.020,.34,.004,ry=.06);[(k.boite('papier',x+.05+e*.125,Y+.794,z+.10,.245,.020,.31,.004,ry=.06)) for e in(-1,1)];[plan(k,f'livre{i}',x+.05+e*.125,Y+.8052,z+.10,.22,.29,.06) for i,e in enumerate((-1,1))]
    lampebureau(k,x-.75,Y+.768,z-.18,.3);[k.boite(m,x+.72,Y+.785+i*.034,z-.12,.26,.032,.36,.003,ry=.08*i) for i,m in enumerate(('kraft','bleul','kraft','bordl'))];k.cyl('acierb',(x+.40,Y+.768,z-.26),(x+.40,Y+.80,z-.26),.05,n=20);k.boite('noir',x-.35,Y+.79,z-.22,.30,.045,.20,.010,seg=2);k.boite('ecranb',x-.35,Y+.814,z-.22,.22,.003,.12,0)
    tapis(k,x,48.7,3.2,2.4,'vertl' if False else 'lainef','noir',('bordt','laine'),Y,0,rg)
    for u in(-.5,.5): suspension(k,x+u,Y+2.02,z,H,'noir',.19)
    cadre(k,'affaegis',(-3.096,Y+1.8,44.9),(1,0,0),.70,1.0,'noir',.0,False);[cadre(k,n,(7.846,Y+1.75,zz),(-1,0,0),1.0,.72,'noyerf',.05) for n,zz in(('photo2',44.4),('photo0',45.7))]
    k.boite('noyer',2.44,Y+2.0,Z1-.02,.95,.70,.03,.006) if 0 else None;reglette(k,.2,46.2,2.4,H,'x','tubec');reglette(k,4.8,46.2,2.4,H,'x','tubec');reglette(k,.2,49.3,2.4,H,'x','tubec');reglette(k,5.0,49.3,2.4,H,'x','tubec')
def survie(k,rg):
    salle(k,3,'ends','betcirc',rg);r=R(k,9.01,Y,47.60,np.pi/2);armoire(r,2.04,.64,2.15,rg)
    r=R(k,12.15,Y,50.39,np.pi);etabli_(r,3.5,.98,1.82,rg,1)
    # groupe de secours et cuve d'eau filtrée : skid, deux cuves, tuyauterie, manomètres, coffret
    x0,x1,z0,z1=15.89,18.95,47.83,50.41;xm,zm=(x0+x1)/2,(z0+z1)/2
    k.boite('acierb',xm,Y+.07,zm,x1-x0,.14,z1-z0,.010,seg=2);k.boite('jauneu',xm,Y+.08,z0+.004,x1-x0-.1,.05,.012,.002)
    for x,m in((16.62,'bleul'),(18.18,'bleul')):
        k.cyl(m,(x,Y+.30,49.55),(x,Y+2.35,49.55),.64,n=44);k.cyl(m,(x,Y+2.35,49.55),(x,Y+2.58,49.55),.64,.34,n=44);k.cyl(m,(x,Y+.14,49.55),(x,Y+.30,49.55),.50,.64,n=44);[k.cyl('acierc',(x,Y+y,49.55),(x,Y+y+.05,49.55),.648,n=44) for y in(.62,1.32,2.02)];k.cyl('acierc',(x,Y+2.58,49.55),(x,Y+2.66,49.55),.20,n=28,ch=.01)
        k.boite('verrebt',x-.30,Y+1.32,48.985,.05,1.1,.03,.006);[k.boite('acierc',x-.30,Y+1.32+e*.57,48.98,.08,.05,.07,.006) for e in(-1,1)];k.boite('blancm',x+.12,Y+1.68,48.913,.34,.20,.012,.004,rx=.0);k.boite('bleuc',x+.12,Y+1.68,48.905,.28,.05,.004,0)
        k.tuyau('acierc',[(x,Y+.42,48.95),(x,Y+.42,48.45),(xm,Y+.42,48.45)],.045,16,.08,5);k.tuyau('acierc',[(x,Y+2.66,49.55),(x,Y+2.80,49.55),(x,Y+2.80,50.6),(x,H,50.6)],.05,16,.09,5)
    k.cyl('vertl',(xm-.62,Y+.55,48.22),(xm+.10,Y+.55,48.22),.17,n=30,ch=.012);[k.cyl('vertl',(xm-.55+i*.075,Y+.55,48.22),(xm-.54+i*.075,Y+.55,48.22),.185,n=30) for i in range(8)];k.cyl('acierc',(xm+.10,Y+.55,48.22),(xm+.30,Y+.55,48.22),.09,n=24);k.cyl('acierb',(xm+.30,Y+.55,48.22),(xm+.56,Y+.55,48.22),.20,n=30,ch=.02);k.boite('acierb',xm-.05,Y+.26,48.22,1.3,.24,.36,.010,seg=2);k.tuyau('acierc',[(xm+.43,Y+.72,48.22),(xm+.43,Y+1.10,48.22),(xm+.43,Y+1.10,48.70)],.04,14,.07,5)
    for i,x in enumerate((xm-.45,xm+.02)): k.cyl('acierc',(x,Y+1.18,48.12),(x,Y+1.18,48.05),.075,n=26,ch=.006);k.cyl('blancm',(x,Y+1.18,48.049),(x,Y+1.18,48.046),.065,n=26);k.boite('rouge',x+.014,Y+1.195,48.044,.045,.006,.002,0,rz=.8-i*.6)
    k.boite('gris',xm-.20,Y+1.40,48.16,1.1,.82,.18,.012,seg=2);k.boite('ecranb',xm-.42,Y+1.60,48.066,.32,.18,.004,.002);[k.cyl(m,(xm+.02+i*.10,Y+1.62,48.068),(xm+.02+i*.10,Y+1.62,48.050),.018,n=14) for i,m in enumerate(('ledv','ambre','ledr'))]
    pose(k,rg,S[3][0],S[3][1],Z0,Z1,Y,faces={'pompe':'n','touret':'n','transit':'n','reserve':'e'});cadre(k,'affrefuge',(19.716,Y+1.8,45.4),(-1,0,0),.70,1.0,'noir',.0,False);k.boite('jauneu',17.4,Y+.0015,47.62,3.4,.003,.07,0)
    k.boite('charp',19.70,Y+1.70,46.9,.02,1.2,1.6,.004);[k.tuyau('acierc',[(19.67,Y+1.95+(.06+.015*i)*np.sin(a),46.4+i*.26+(.06+.015*i)*np.cos(a)) for a in np.arange(11)*np.pi/5],.008,6,.02,2) for i in range(4)];[k.cyl('acierc',(19.67,Y+1.30,46.35+i*.16),(19.67,Y+1.62,46.35+i*.16),.008,n=8) for i in range(7)]
    k.chemin('galva',(8.3,H-.30,45.4),(19.6,H-.30,45.4),.26,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8)
    for x in(11.,16.8): reglette(k,x,46.6,2.4,H,'x','tube')
    reglette(k,12.2,49.2,3.0,H,'x','tube')
def geometrie():
    k=Kit();palette(k);abri(k);rg=np.random.default_rng(157);ecole(k,rg);office(k,rg);archives(k,rg);survie(k,rg)
    F=[]
    for i in(0,1,2): F+=pose(k,rg,S[i][0],S[i][1],Z0,Z1,Y,faces={'fauteuil0':'s' if i==1 else 'n','fauteuil1':'s','fiches':'n' if i==1 else 'e','retours':'e' if i==0 else 's'})
    print('non modélisés',sorted({f[0] for f in F if not f[2]}));[garnir(k,rg,S[i][0],S[i][1],Z0,Z1,Y,4) for i in range(4)];return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',-3.5,Y-.05,39.6,46,.1,6.6,0);k.boite('coffs',-3.5,Y+5.2,38,46,.1,10,0);[k.boite('led',x,Y+4.4,39.6,5,.05,.05,0) for x in(-20,-8,4,16)];return fin(k)
def observateurs(): return [(x+u,Y+y,z) for y in(.6,1.7,2.7) for x in(-25.6,-14.0,-2.4,9.6) for u,z in((0,44.2),(3.6,44.3),(7.2,44.4),(1.6,46.2),(4.9,46.1),(8.2,46.6),(3.2,49.7),(6.5,47.6))]+[(p,Y+1.7,41.6) for _,_,p in S]
def lumieres(g):
    g['nuit'](.04,(.5,.5,.6))
    for x in(-24.55,-21.65,-18.75): [lampe(g,(x,Y+2.13,z),20,(1,.74,.44),.06) for z in(45.4,47.2)]
    g['surface']((-20.75,Y+2.80,Z1-.16),(-20.75,Y+.8,Z1-.05),16,(1,.84,.62),5.6,.03);g['surface']((-8.98,Y+2.66,Z1-.16),(-8.98,Y+.8,Z1-.05),26,(1,.80,.56),5.4,.08)
    for x,z,l in((-9.,46.2,3.0),(-9.,48.6,3.0),(.2,46.2,2.4),(4.8,46.2,2.4),(.2,49.3,2.4),(5.0,49.3,2.4)): g['surface']((x,H-.30,z),(x,Y,z),26,(1,.86,.68),l-.1,.12)
    for u in(-.5,.5): lampe(g,(2.6+u,Y+2.0,48.52),16,(1,.72,.42),.06)
    for x,z,l in((11.,46.6,2.4),(16.8,46.6,2.4),(12.2,49.2,3.0)): g['surface']((x,H-.30,z),(x,Y,z),38,(.90,.95,1),l-.1,.12)
    for _,_,p in S: g['surface']((p,Y+3.4,41.0),(p,Y+1.0,44.0),24,(1,.80,.60),2.4,.5)
