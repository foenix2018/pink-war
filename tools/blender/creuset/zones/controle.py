# La salle de contrôle : pupitres, murs d'écrans, baies, verrière sur la Fonderie
from zones.commun import *
CENTRE=(35,5.5,172);DMAX=60;SALE=.7;EXPO=7.;MOUILLE=0.;VIF=1.
F=3.6
def geometrie():
    k=K();rg=np.random.default_rng(45);x0,x1,z0,z1=26.55,44.4,155.6,188.4;h=4.4
    # faux plancher : dalles amovibles 60 × 60 et allée de caillebotis
    for i,x in enumerate(np.arange(x0,x1,1.2)):
        for j,z in enumerate(np.arange(z0,z1,1.2)):
            b=min(x+1.2,x1),min(z+1.2,z1);k.quad('dalle' if (i*5+j*3)%7 else 'betonf',(x+.006,F,b[1]-.006),(b[0]-.006,F,b[1]-.006),(b[0]-.006,F,z+.006),(x+.006,F,z+.006))
    k.quad('noir',(x0,F-.02,z1),(x1,F-.02,z1),(x1,F-.02,z0),(x0,F-.02,z0))
    # murs : tôle laquée, soubassement, plafond acoustique sous réseaux
    mur(k,'enduitb','x',26.55,.24,z0,z1,F,F+h,[(158.98,163.02,F,6.95),(166.,182.,4.7,6.9)]);mur(k,'enduitb','x',x1-.2,.4,z0,z1,F,F+h);mur(k,'enduitb','z',z0-.2,.4,x0,x1,F,F+h);mur(k,'enduitb','z',z1-.2,.4,x0,x1,F,F+h)
    k.quad('betonf',(x0,F+h,z0),(x1,F+h,z0),(x1,F+h,z1),(x0,F+h,z1));[k.boite('ferc',(x0+x1)/2,F+h-.22,z,x1-x0,.40,.22,.01) for z in np.arange(158.4,188,4.1)]
    for z in np.arange(158.4,188,4.1): k.boite('gris',x1-.35,F+h/2,z,.3,h,.4,.02)
    k.boite('gris',(x0+x1)/2,F+.10,z0+.22,x1-x0-.4,.2,.05,.006);k.boite('gris',(x0+x1)/2,F+.10,z1-.22,x1-x0-.4,.2,.05,.006)
    porte(k,3,1)
    # verrière côté fonderie : meneaux, vitrage incliné, tablette, volets
    k.boite('ferc',26.86,4.66,174,.36,.12,16.4,.02);k.boite('ferc',26.86,6.96,174,.36,.16,16.4,.02);[k.boite('ferc',26.86,5.8,z,.30,2.24,.12,.01) for z in np.arange(166,182.1,2.0)];k.boite('verref',26.82,5.8,174,.03,2.2,16,0);k.solide(26.75,174,.3,16.4,1.1,F,'metal')
    # lumière de la fonderie derrière la vitre
    k.lum.append(('spot',(20.5,9.,174.),(33.,3.6,173.),900,(1,.44,.16),74,True));k.lum.append(('spot',(20.5,6.6,168.),(36.,5.2,170.),420,(1,.42,.15),60,True))
    # rangée de pupitres face à la verrière, écrans inclinés, fauteuils
    def scr(t,M,ry,u,g):
        # dalle allumée : image posée au ras de l'écran incliné, même pente que le cadre
        if t==2: return
        c,s_=math.cos(-.16),math.sin(-.16);O=np.array(M(0,0,0),float);D=lambda q:np.array(M(*q),float)-O
        U=D((1,0,0));V=D((0,c,s_));n_=D((0,-s_,c));q=np.array(M(u,1.203,-.170),float)+n_*.0065
        k.image(('sc2','sc3')[g%2] if t==0 else ('sc1','sc4')[g%2],q-U*.36-V*.22,U*.72,V*.44,.72)
    def poste(x,z,ry,n=3,on=1):
        M=pose(ry,x,F,z);k.boite('gris',*M(0,.36,0),2.6,.72,.72,.03,ry=ry);k.boite('fer',*M(0,.76,.08),2.7,.06,1.0,.015,ry=ry);k.boite('noir',*M(0,.80,.34),2.3,.02,.30,.006,ry=ry,rx=.05)
        for i in range(n):
            u=(i-(n-1)/2)*.84;k.boite('plast',*M(u,1.20,-.20),.80,.52,.05,.012,ry=ry,rx=-.16);k.boite(('ecran','ecrana','noir')[(i+on)%3],*M(u,1.203,-.170),.74,.46,.008,.002,ry=ry,rx=-.16);scr((i+on)%3,M,ry,u,i+on);k.boite('fer',*M(u,.90,-.26),.07,.3,.07,.006,ry=ry)
        for i in range(12): k.boite(('rouge','blanc','vertc','noir')[i%4],*M(-1.0+i*.17,.815,.30),.05,.02,.05,.004,ry=ry)
        [k.boite('fer',*M(s*1.2,.36,.12),.05,.72,.6,.01,ry=ry) for s in(-1,1)];k.solide(x,z,2.7,1.05,.8,F,'metal',ry);k.solide(*[M(0,0,-.2)[q] for q in(0,2)],2.5,.16,1.46,F,'metal',ry)
    def fauteuil(x,z,ry):
        M=pose(ry,x,F,z);[k.boite('noir',*M(.26*math.cos(a),.07,.26*math.sin(a)),.05,.05,.05,.01) for a in np.arange(5)*1.2566];[k.cyl('noir',M(0,.09,0),M(.27*math.cos(a),.08,.27*math.sin(a)),.018,n=6) for a in np.arange(5)*1.2566];k.cyl('acier',M(0,.09,0),M(0,.46,0),.028,n=10);k.boite('caout',*M(0,.50,0),.50,.10,.50,.04,2,ry=ry);k.boite('caout',*M(0,.86,.24),.46,.62,.09,.04,2,ry=ry,rx=.14);[k.boite('noir',*M(s*.27,.70,.02),.05,.04,.30,.01,ry=ry) for s in(-1,1)];k.solide(x,z,.55,.55,1.1,F,'wood',ry)
    for z,on in((168.0,0),(176.6,1),(180.2,2)): poste(29.9,z,math.pi/2,3,on)
    fauteuil(31.3,177.0,-math.pi/2-.4);fauteuil(31.1,180.6,-math.pi/2+.3);fauteuil(33.0,165.2,.9)
    pupitre(k,PUP[9],y=F)
    # table de supervision : maquette du Creuset sous verre
    k.boite('gris',36.4,F+.42,171.4,1.9,.84,4.0,.04);k.boite('fer',36.4,F+.87,171.4,2.1,.06,4.2,.015);k.boite('noir',36.4,F+.905,171.4,1.86,.012,3.9,.002);k.solide(36.4,171.4,2.1,4.2,.93,F,'metal')
    for a,b,c,d,hh in((36.4,169.9,.5,.5,.18),(36.3,170.7,.9,.7,.25),(36.4,171.7,1.1,.8,.32),(36.4,172.6,1.2,.4,.08)): k.boite('grisc',a,F+.91+hh/2,b,c,hh,d,.008)
    k.cyl('grisc',(36.4,F+.91,173.1),(36.4,F+1.12,173.1),.34,.18,n=28);k.boite('ecrana',36.4,F+.922,172.2,.10,.012,2.0,0)
    # mur d'écrans à l'est, estrade
    k.boite('noir',44.05,F+2.3,171.6,.14,2.5,8.6,.02)
    for i in range(4):
        for j in range(2): k.boite('ferc',43.98,F+1.72+j*1.16,168.45+i*2.1,.08,1.10,2.04,.012);k.boite(('ecran','noir','ecrana','ecran','noir','ecran','noir','ecrana')[i*2+j],43.935,F+1.72+j*1.16,168.45+i*2.1,.012,1.02,1.96,.002);w=(3,0,1,3,0,2,0,4)[i*2+j];w and k.image(f'sc{w}',(43.927,F+1.22+j*1.16,167.49+i*2.1),(0,0,1.92),(0,1.0,0),.62)
    # baies de serveurs
    for i,z in enumerate(np.arange(158.4,165.4,.82)): baie(k,42.9,z,-math.pi/2,i)
    for i,x in enumerate(np.arange(30.4,41,.82)): baie(k,x,187.55,math.pi,i+3)
    for i,z in enumerate(np.arange(177.4,184.6,.82)): baie(k,42.9,z,-math.pi/2,i+5)
    # couverts : classeurs, onduleur, rangée basse
    for x,z,ry in((33.6,158.9,0),(38.8,163.6,math.pi/2),(37.2,181.0,0)): k.boite('vert',x,F+.62,z,1.9 if not ry else .62,1.24,.62 if not ry else 1.9,.015);k.solide(x,z,1.9 if not ry else .62,.62 if not ry else 1.9,1.26,F,'metal');[k.boite('acier',(x-.6+i*.6) if not ry else x-.325,F+.35+j*.52,(z+.325) if not ry else z-.6+i*.6,.16 if not ry else .02,.03,.02 if not ry else .16,.004) for i in range(3) for j in range(2)]
    armoire(k,29.4,156.2,0,2.2,2.1,.6,y=F);armoire(k,39.6,156.2,0,3.0,2.1,.6,'vert',F);k.extincteur('rouge','noir',32.0,F+.9,155.85,(0,0,1))
    for i in range(3): k.boite('papier',29.85+i*.5,F+.80,167.4-.2*i,.21,.004,.30,0,ry=.3*i)
    # réseaux de plafond
    gaine(k,(40.6,7.1,z0+.4),(40.6,7.1,z1-.4),.30,haut=F+h);k.chemin('galva',(30.2,7.25,z0+.4),(30.2,7.25,z1-.4),.5,.08,[('cable',.024),('noir',.02),('rouge',.012),('cable',.022),('noir',.018),('cable',.02)],F+h)
    k.chemin('galva',(30.2,7.25,186.6),(42.6,7.25,186.6),.4,.08,[('cable',.022),('noir',.018),('cable',.02)],F+h)
    # éclairage de veille
    for x,z,on in((34.6,160.6,1),(34.6,167.,0),(34.6,175.2,0),(34.6,183.4,1),(39.4,170.6,1),(39.4,179.,0)):
        reglette(k,x,6.95,z,1.7,'z','froidb' if on else 'papier',F+h)
        if on: k.lum.append(('spot',(x,6.85,z),(x,F,z),44,(.80,.90,1),124,False))
    k.lum.append(('spot',(43.6,F+2.3,171.6),(36.,F+.4,171.6),34,(.56,.84,.90),130,False));k.lum.append(('spot',(29.6,F+1.3,177.),(33.,F+.8,177.),7,(.56,.84,.90),120,False));applique(k,26.84,7.35,161,(1,0,0),'rouges',.09)
    k.image('controle',(36.2,F+3.1,188.17),(-4,0,0),(0,.56,0),.22)
    return fin(k,'controle')
def baie(k,x,z,ry,g):
    M=pose(ry,x,F,z);k.boite('noir',*M(0,1.05,0),.78,2.1,.95,.012,ry=ry);k.boite('fer',*M(0,1.05,.485),.72,2.0,.02,.006,ry=ry)
    for i in range(11):
        k.boite('ferc' if (i+g)%3 else 'plast',*M(0,.22+i*.165,.50),.64,.14,.02,.004,ry=ry)
        for j in range(3): k.boite(('verts','ambre','ecran','verts')[(i*3+j+g)%4] if (i*7+j*5+g*3)%4 else 'noir',*M(-.26+j*.05,.22+i*.165,.513),.018,.018,.006,0,ry=ry)
    k.solide(x,z,.78,.95,2.1,F,'metal',ry)
def observateurs(): return grilleobs(27.6,42,157.4,186.8,8,11,(1.2,1.75))
def lumieres(g): g['nuit'](.0);allume(g,'controle')
