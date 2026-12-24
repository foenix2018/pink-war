from zones.facades import *
from zones.marche import etal,cageot,legumes
from zones.ville import corps,VITRES
from zones import ville as V_
from zones.guerre import *
# Rue des Bas-Niveaux, quelques semaines après le silence d'ORDRE. Même rue avant l'aube (rue) et au matin (jour).
Z0,Z1=-46.,34.
SOLEIL=np.array([-.26,.15,-.954])
def bougie(k,x,y,z,h,rg): k.cyl('ivoire',(x,y,z),(x,y+h,z),.028,.026,n=10);k.cyl('noir',(x,y+h,z),(x,y+h+.012,z),.003,n=4);k.cyl('chaud',(x,y+h+.008,z),(x,y+h+.045,z),.010,.002,n=6)
def fleurs(k,x,y,z,rg,n=9,h=.34,cols=('petale','petaleb','jaune','fruitr')):
    """bouquet dans une boîte de conserve"""
    k.cyl('acier',(x,y,z),(x,y+.13,z),.055,n=12)
    for i in range(n):
        a=rg.uniform(0,6.28);r=rg.uniform(.02,.13);H=h*rg.uniform(.7,1.1);p=(x+np.cos(a)*r,y+H,z+np.sin(a)*r);k.cyl('tige',(x+np.cos(a)*.02,y+.08,z+np.sin(a)*.02),p,.004,n=4,bouts=False);m=str(rg.choice(cols));k.cyl(m,(p[0],p[1]-.012,p[2]),(p[0],p[1]+.016,p[2]),.016,.040,n=8);k.cyl('jaune',(p[0],p[1]+.012,p[2]),(p[0],p[1]+.022,p[2]),.013,n=6)
def jardiniere(k,x,z,ry,rg,w=2.0):
    """barrière d'ORDRE couchée sur le dos : la rue en a fait un bac"""
    c,s=np.cos(ry),np.sin(ry);M=lambda u,h,v:(x+u*c+v*s,h,z-u*s+v*c)
    for e in(-1,1): k.boite('betons',*M(0,.29,e*.30),w,.58,.10,.02,ry=ry);k.boite('laquer',*M(0,.47,e*.352),w*.98,.10,.006,0,ry=ry);k.boite('betons',*M(e*(w/2-.05),.29,0),.10,.58,.60,.02,ry=ry)
    k.boite('terre',*M(0,.50,0),w-.12,.06,.52,.01,ry=ry)
    for i in range(int(w*4)): u=-w/2+.2+i*(w-.4)/max(1,w*4-1);X,Y,Z=M(float(u),.52,float(rg.uniform(-.14,.14)));buisson(k,X,Y,Z,.20,float(rg.uniform(.30,.62)),rg,7)
    for i in range(int(w*7)): X,Y,Z=M(float(rg.uniform(-w/2+.15,w/2-.15)),.55,float(rg.uniform(-.2,.2)));H=float(rg.uniform(.22,.5));k.cyl('tige',(X,Y,Z),(X,Y+H,Z),.005,n=4,bouts=False);k.cyl(str(rg.choice(['petale','petaleb','jaune'])),(X,Y+H-.01,Z),(X,Y+H+.02,Z),.018,.045,n=8)
def tram(k,z0,L=15.0,feux=True):
    """rame à plancher bas, pièce mobile « tram » : caisse, baies, portes, sièges, poste de conduite. Avant vers +z."""
    N='tram';B=['laqueb','bleu','noir','verre','acier','gris','caout','larm','plast','drapb','jauneu','ivoire','laque'];piece(k,B+['tube','sodium','ledr'],N);q=lambda m:m+'@'+N
    b=lambda m,x,y,z,w,h,d,c=.01,**r:k.boite(q(m),x,y,z,w,h,d,c,**r);z1=z0+L;zc=(z0+z1)/2;W=1.22
    b('gris',0,.36,zc,2.36,.16,L-1.2,.03);b('larm',0,.45,zc,2.30,.03,L-1.0,0)
    for s in(-1,1):
        b('laqueb',s*W,.74,zc,.07,.66,L-1.5,.012);b('bleu',s*(W+.012),1.02,zc,.05,.10,L-1.5,.006);b('laqueb',s*W,2.80,zc,.07,.50,L-1.5,.012)
        n=9;p=(L-1.6)/n
        for i in range(n+1): b('laqueb' if i not in(2,3,6,7) else 'noir',s*W,1.82,z0+.8+i*p,.075,1.52,.14,.012)
        for i in range(n):
            u=z0+.8+(i+.5)*p
            if i in(2,6): # portes doubles
                b('verre',s*W,1.58,u,.02,1.96,p-.14,0);b('noir',s*W,1.58,u,.05,1.98,.05,.006);[b('noir',s*W,y,u,.05,.07,p-.14,.006) for y in(.58,2.55)];[b('jauneu',s*(W-.05),1.45,u+e*.12,.03,.9,.03,.01) for e in(-1,1)]
            else: b('verre',s*W,1.80,u,.02,1.44,p-.14,0);b('noir',s*W,1.10,u,.05,.06,p-.14,.006);b('noir',s*W,2.52,u,.05,.06,p-.14,.006)
        for i in(1,4,5,8): # sièges
            u=z0+.8+(i+.5)*p;b('plast',s*.82,.86,u,.52,.08,.46,.03);b('plast',s*.82,1.22,u-.24,.52,.72,.07,.03);b('drapb',s*.82,.915,u,.46,.03,.40,.012);b('gris',s*.82,.64,u,.10,.38,.10,.01)
        for i in(2,3,6,7): k.cyl(q('jauneu'),(s*.62,.46,z0+.8+i*p),(s*.62,2.86,z0+.8+i*p),.018,n=8)
        k.cyl(q('jauneu'),(s*.52,2.30,z0+1.2),(s*.52,2.30,z1-2.4),.016,n=8)
    b('laqueb',0,3.06,zc,2.40,.10,L-1.5,.03);b('ivoire',0,2.92,zc,2.3,.04,L-1.6,0);b('gris',0,3.26,zc-1.5,1.5,.34,4.2,.06);b('gris',0,3.24,zc+3.6,1.3,.28,1.6,.06)
    for s in(-1,1): b('tube' if feux else 'ivoire',s*.62,2.89,zc,.10,.02,L-3.2,.004)   # rame arrêtée : éteinte avant l'aube
    # nez arrondis : profil lissé
    for e,zf in((1,z1),(-1,z0)):
        P=lambda x,y,t:(x,y,zf-e*t);xs=np.linspace(-1,1,13);bord=lambda x:.10+.62*abs(x)**3.2
        def bande(m,y0,y1,r0,r1):
            T=[]
            for a,c in zip(xs,xs[1:]):
                A,B_,C,D_=P(a*1.24,y0,bord(a)+r0),P(c*1.24,y0,bord(c)+r0),P(c*1.24,y1,bord(c)+r1),P(a*1.24,y1,bord(a)+r1);T+=[[A,B_,C],[A,C,D_]] if e>0 else [[A,C,B_],[A,D_,C]]
            k.tri(q(m),np.array(T))
        bande('gris',.24,.46,.10,.02);bande('laqueb',.46,1.02,.02,.0);bande('bleu',1.02,1.14,0,0);bande('noir',1.14,1.24,0,.03);bande('verre',1.24,2.50,.03,.34);bande('noir',2.50,2.86,.34,.44);bande('laqueb',2.86,3.10,.44,.66)
        for s in(-1,1): k.cyl(q('noir'),P(s*.84,.80,.34),P(s*.84,.80,.22),.12,n=18);k.cyl(q('tubec' if 0 else ('sodium' if e<0 else 'tube')),P(s*.84,.80,.24),P(s*.84,.80,.205),.085,n=16) if feux or e<0 else None;b('noir',s*1.235,2.0,zf-e*.78,.07,1.7,.12,.012)
        image(k,'tramdest',P(0,2.68,.36),(0,0,e),1.7,.28,d=.02);k.mt[-1 if k.mt[-1].get('img')=='tramdest' else k.T['i-tramdest']]['part']=N
        if e>0: # poste de conduite
            b('gris',0,1.02,zf-1.0,1.9,.10,.52,.03);b('noir',0,1.12,zf-.86,1.7,.14,.30,.03,rx=.35);b('plast',0,.92,zf-1.62,.52,.10,.50,.04);b('plast',0,1.36,zf-1.88,.50,.86,.09,.04);b('gris',0,.66,zf-1.62,.14,.42,.14,.02);k.cyl(q('noir'),(.42,1.14,zf-1.0),(.46,1.32,zf-1.04),.02,.028,n=8);b('verre',0,1.9,zf-2.35,2.2,1.9,.02,0)
    for z in(z0+3.4,z1-3.4):
        for a in(-.75,.75):
            for s in(-1,1): k.cyl(q('acier'),(s*1.33*1.05-.03*s,.30,z+a),(s*1.33*1.05+.05*s,.30,z+a),.30,n=26);k.cyl(q('gris'),(s*1.44,.30,z+a),(s*1.46,.30,z+a),.20,n=20)
        b('gris',0,.30,z,2.3,.20,1.1,.03)
    # pantographe
    zp=zc-1.5;k.tuyau(q('fonte') if q('fonte') in k.T else q('gris'),[(-.45,3.44,zp),(-.35,4.10,zp+.9),(-.45,4.86,zp+.05)],.022,6);k.tuyau(q('gris'),[(.45,3.44,zp),(.35,4.10,zp+.9),(.45,4.86,zp+.05)],.022,6);b('acier',0,4.90,zp+.05,1.7,.035,.09,.01)
    for s in(-1,1): image(k,'tramflanc',(s*(W+.036),2.80,zc),(s,0,0),4.6,.40,d=.004)
    k.mt[k.T['i-tramflanc']]['part']=N
def catenaire(k,x,z0,z1):
    for z in np.arange(z0+4,z1-2,15.5): [k.cyl('fonte',(s*8.95,0,z),(s*8.95,6.9,z),.085,.065,n=12) for s in(-1,1)];k.cyl('fonte',(-8.95,6.35,z),(8.95,6.35,z),.014,n=6);k.cyl('laiton',(x,6.35,z),(x,5.0,z),.008,n=5);[k.cyl('fonte',(s*8.95,.0,z),(s*8.95,.34,z),.16,.12,n=14) for s in(-1,1)]
    k.cyl('cable',(x,4.96,z0),(x,4.96,z1),.010,n=6,bouts=False)
def automate(k,x,z,ry):
    """borne de livraison HELIX : elle propose, elle attend qu'une personne accepte. Écran posé à part dans le jeu (pièces ecranA / ecranB)"""
    c,s=np.cos(ry),np.sin(ry);M=lambda u,h,v:(x+u*c+v*s,h,z-u*s+v*c);n=(s,0,c)
    k.boite('gris',*M(0,.05,0),1.30,.10,.80,.02,ry=ry);k.boite('laqueb',*M(0,1.02,-.05),1.14,1.86,.62,.06,seg=2,ry=ry);k.boite('laque',*M(0,1.40,.272),.98,.80,.05,.03,ry=ry);k.boite('bleu',*M(0,.42,.265),1.0,.46,.02,.012,ry=ry);k.boite('gris',*M(0,.92,.34),.62,.06,.20,.02,ry=ry)
    k.cyl('vVert',M(-.18,.955,.35),M(-.18,.985,.35),.055,n=20);k.cyl('ledr',M(.18,.955,.35),M(.18,.985,.35),.055,n=20);k.boite('laqueb',*M(0,2.02,.10),1.24,.09,.92,.03,ry=ry);k.boite('tube',*M(0,1.965,.34),.9,.012,.05,.003,ry=ry)
    [k.boite('noir',*M(-.36+i*.09,.42,.279),.04,.30,.006,0,ry=ry) for i in range(9)]
    for nom in('attente','merci'):
        image(k,nom,M(0,1.40,.298),n,.92,.715,d=.006);k.mt[k.T['i-'+nom]]['part']='ecran-'+nom
    return M
def echelle(k,a,b,w=.42,m='alu'):
    """échelle double en aluminium appuyée de a (pied) à b (tête)"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u)
    for e in(-1,1): k.cyl(m,tuple(a+u*e*w/2),tuple(b+u*e*w/2),.026,n=8);k.cyl('caout',tuple(a+u*e*w/2-d*.03),tuple(a+u*e*w/2+d*.02),.034,n=8)
    for t in np.arange(.28,L-.1,.28): k.cyl(m,tuple(a+d*t-u*w/2),tuple(a+d*t+u*w/2),.016,n=6)
def memorial(k,rg,jour):
    """mur de mémoire : panneaux de coffrage, photos, noms gravés sur une plaque prise à ORDRE, bougies et bouquets"""
    x=-13.62;L=[(-15.2,'memoire0',2.3),(-12.75,'memoire1',2.3),(-10.4,'noms',1.9),(-8.05,'memoire2',2.3)]
    for z,n,w in L:
        k.boite('planches' if n!='noms' else 'gris',x,1.46,z,.07,2.36 if n!='noms' else 2.46,w+.06,.01);image(k,n,(x+.036,1.46,z),(1,0,0),w,2.3 if n!='noms' else 2.36,d=.006)
        for e in(-1,1): k.boite('acier',x-.02,1.30,z+e*(w/2+.02),.05,2.6,.05,.006)
    k.boite('zinc',x+.22,2.86,-11.6,.66,.05,9.7,.012,rz=-.10);guirlande(k,(x+.42,2.74,-16.4),(x+.42,2.74,-6.8),.16,.8,'guirl',.0,rg)
    k.boite('pierre',x+.42,.16,-11.6,.52,.32,9.4,.02)
    for i in range(38): z=float(rg.uniform(-16.1,-7.1));bougie(k,x+.30+float(rg.uniform(0,.26)),.32,z,float(rg.uniform(.05,.16)),rg)
    # devant la plaque des noms, rien ne dépasse : on doit lire Gabrielle et Carla
    for i in range(13):
        z=-16.0+i*.72+float(rg.uniform(-.1,.1))
        if abs(z+10.4)>1.15: fleurs(k,x+.40+float(rg.uniform(-.12,.14)),.32,z,rg,10,.40)
    for i in range(11 if jour else 7):
        z=-15.6+i*.8+float(rg.uniform(-.1,.1));pres=abs(z+10.4)<1.3;fleurs(k,x+.86+float(rg.uniform(0,.3)),.0,z,rg,11,.24 if pres else .42)
def rue(jour):
    k=Kit();palette(k);matieres(k);rg=np.random.default_rng(1202);LUM.clear()
    if jour: # au matin les tubes sont éteints et les fenêtres reflètent le ciel
        for m in('neonr','neonc','neona','neonv','neonj','neonb','neonx'): t=k.mt[k.T[m]];t.update(role='peint',r=.3,c=(np.array(t['c'])*.45+.10).tolist());t.pop('em',None)
        for m in('fena','fenb','fenr'): k.mt[k.T[m]]['em']*=.05;k.mt[k.T[m]]['c']=(np.array(k.mt[k.T[m]]['c'])*.45).tolist()
        for m in('sodium','guirl'): t=k.mt[k.T[m]];t.update(role='peint',r=.3,c=[.62,.55,.42]);t.pop('em',None)
    else:
        # quartier sans courant : fenêtres, guirlandes et réverbères attendent le disjoncteur ; quelques bougies seulement
        for m in('sodium','guirl','fena','fenr'): k.mt[k.T[m]]['vif']=1
        k.mt[k.T['fenb']].update(c=[1.,.56,.22]);k.mt[k.T['fenb']]['em']*=.35
        for m in('neonr','neonc','neona','neonv','neonj','neonb'): k.mt[k.T[m]]['vif']=1
    for n,(c,e) in VITRES.items(): k.mat(n,c,'lueur',em=e*(.05 if jour else 1.));k.mt[k.T[n]]['c']=(np.array(k.mt[k.T[n]]['c'])*(.45 if jour else 1)).tolist()
    sol(k,Z0,Z1,rg)
    for z in(16.,-20.): passage(k,z)
    for x,z in((-8.2,8),(8.2,-6),(-8.2,-26),(8.2,22)): avaloir(k,x,z)
    for x,z in((3.6,11),(-4.2,-2.5),(4.4,-17),(-5.2,26)): plaque(k,x,z)
    V=lambda n=None,e=None:('vitrine',n,e);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);Mu=('mur',None,None)
    O=lambda n=None,e=None:V(n,e) if jour else R(n,e)                    # boutiques qui rouvrent
    immeuble(k,-1,20.,34.,'brique',4,[O('RADIO','neonr'),D,O('ATELIER','neona'),R('x')],np.random.default_rng(11))
    immeuble(k,-1,6.4,20.,'ocre',4,[D,('pharma','PHARMACIE','neonj'),O('PAIN','neona')],np.random.default_rng(12))
    immeuble(k,-1,-6.2,6.4,'sombre',5,[R(),D,O('CAFÉ','neona')],np.random.default_rng(13),vert=('CAFÉ','neona',2.0))
    immeuble(k,-1,-17.0,-6.2,'rose',4,[Mu,Mu,Mu],np.random.default_rng(14))
    immeuble(k,-1,-31.,-17.0,'bleu',5,[R(),D,O('LIVRES','neonc'),R('x')],np.random.default_rng(15))
    immeuble(k,-1,-46.,-31.,'brique',4,[R(),D,R(),R()],np.random.default_rng(16))
    immeuble(k,1,21.,34.,'vert',4,[R('x'),('laverie','BAINS','neonc'),D],np.random.default_rng(21))
    immeuble(k,1,7.,21.,'rose',5,[O('NOUILLES','neonr'),D,O('FLEURS','neonr'),R()],np.random.default_rng(22))
    immeuble(k,1,-6.,7.,'brique',4,[Mu,Mu,Mu],np.random.default_rng(23))
    immeuble_ruine(k,1,-20.,-6.,'ocre',5,[O('ÉPICERIE','neona'),D,R('x'),O('VÉLOS','neonc')],[None,(-16.4,-10.6),(-17.4,-9.2),(-18.3,-8.2),(-20.,-7.3)],np.random.default_rng(24))
    immeuble(k,1,-33.,-20.,'sombre',4,[R(),D,O('SOUPE','neona')],np.random.default_rng(25))
    immeuble(k,1,-46.,-33.,'bleu',5,[R(),R(),D],np.random.default_rng(26))
    guerre_rue(k,jour)
    # l'emblème d'ORDRE sur le pignon aveugle ; au matin, la fresque du quartier
    k.boite('betons',13.80,2.05,.5,.08,4.0,11.4,.02);image(k,'fresque' if jour else 'ancien',(13.755,2.12,.5),(-1,0,0),5.75*1.0,3.83,d=.004)
    if jour: # pots, escabeau et bâche des peintres
        for i,m in enumerate(('petale','bleu','jaune','ivoire','vertc')): k.cyl('acier',(12.7+.2*(i%2),0,-3.6+i*.42),(12.7+.2*(i%2),.24,-3.6+i*.42),.13,n=16);k.cyl(m,(12.7+.2*(i%2),.235,-3.6+i*.42),(12.7+.2*(i%2),.243,-3.6+i*.42),.12,n=16)
        echelle(k,(12.4,0,3.9),(13.3,2.4,3.9),.44);echelle(k,(13.55,0,3.9),(13.3,2.4,3.9),.40)
    # bannières du Directoire : décrochées
    if not jour:
        g=[[np.array([12.2+.05*np.sin(i*2.1+j),.03+.10*abs(np.sin(i*1.3+j*.9))*(.4+.6*np.sin(j*1.1)**2),8.6+i*.36+.08*np.sin(j)]) +np.array([-j*.22,0,0]) for i in range(9)] for j in range(7)];T=np.array([t for j in range(6) for i in range(8) for t in([g[j][i],g[j+1][i],g[j+1][i+1]],[g[j][i],g[j+1][i+1],g[j][i+1]])]);k.tri('laquer',np.concatenate([T,T[:,[0,2,1]]]));k.cyl('gris',(12.4,.06,8.2),(12.5,.06,12.0),.03,n=8)
    memorial(k,rg,jour)
    # lampadaires, coffret ouvert de l'électricien, échelle et bobine
    for x,z,s in((-9.4,24.,-1),(9.4,18.,1),(-9.4,8.,-1),(9.4,2.,1),(-9.4,-8.,-1),(9.4,-14.,1),(-9.4,-24.,-1),(9.4,-30.,1),(-9.4,-40.,-1)): p=lampadaire(k,x,z,s,True);LUM.append((p,120,(1,.60,.24),'s'))
    k.boite('vertc',-12.9,.78,9.9,.44,1.50,1.0,.02);k.boite('noir',-12.675,.86,9.9,.02,1.2,.86,.004);[k.boite('grisc',-12.655,.52+i*.24,9.65+(i%2)*.5,.03,.16,.30,.006) for i in range(4)];[k.cyl(m,(-12.65,.42+i*.11,9.55),(-12.65,1.30-i*.06,10.2),.012,n=6) for i,m in enumerate(('rouges','bleu','jauneu','noir'))];[k.cyl(v,(-12.65,1.36,9.6+i*.13),(-12.635,1.36,9.6+i*.13),.022,n=10) for i,v in enumerate(('vVert','vVert','ambre'))];k.boite('vertc',-12.50,.86,10.72,.62,1.42,.035,.01)
    if not jour:
        echelle(k,(-10.6,0,8.0),(-9.52,4.45,8.0),.42);k.boite('jauneu',-11.6,.16,8.9,.62,.30,.34,.03);k.boite('noir',-11.6,.35,8.9,.10,.06,.30,.01);k.cyl('planches',(-11.9,.38,7.0),(-11.45,.38,7.0),.38,n=26);k.cyl('noir',(-11.84,.38,7.0),(-11.51,.38,7.0),.31,n=26)
        for p in((-11.4,.012,7.6),): k.tuyau('cable',[p,(-11.9,.014,8.4),(-12.3,.014,9.2),(-12.66,.40,9.7)],.012,6)
    # marché du matin / bâches et caisses empilées avant l'aube
    E=[(8.4,-3.6,'pain','j'),(8.4,3.6,'soupe','r'),(8.4,7.2,'legume','b'),(8.4,10.8,'livre','v')]
    if jour:
        n0=len(k.P);[tourne(k,lambda kk,g=g,b=b:etal(kk,0,0,1,g,b,rg),x,z,-np.pi/2) for x,z,g,b in E]
        for i in range(7): z=-5.6+i*2.9;cageot(k,10.0+.1*(i%3),.0,z,float(rg.normal(1.57,.1)));legumes(k,str(rg.choice(['fruitr','fruito','fruitv'])),10.0,.06,z,.32,.46,rg,.05,26);cageot(k,10.05,.18,z+.06,float(rg.normal(1.57,.1)))
        # terrasse du café
        for i,(x,z) in enumerate(((-10.6,-.6),(-10.8,-3.3),(-10.4,2.2))):
            k.cyl('fonte',(x,0,z),(x,.03,z),.24,n=20);k.cyl('fonte',(x,.03,z),(x,.72,z),.03,n=10);k.cyl('inox',(x,.72,z),(x,.745,z),.36,n=30)
            for a in(.4,2.6,4.6)[:2+i%2]: chaise(k,x+.62*np.cos(a),z+.62*np.sin(a),float(np.pi/2-a+np.pi),'boisf')
            for a in(.3,2.7): k.cyl('ivoire',(x+.16*np.cos(a),.745,z+.16*np.sin(a)),(x+.16*np.cos(a),.82,z+.16*np.sin(a)),.034,.040,n=12);k.cyl('huile',(x+.16*np.cos(a),.80,z+.16*np.sin(a)),(x+.16*np.cos(a),.812,z+.16*np.sin(a)),.035,n=12)
        k.boite('boisf',-9.6,.62,3.9,.06,1.24,.72,.012,rz=.16);image(k,'ardoise',(-9.545,.66,3.9),(np.cos(.16),-np.sin(.16)*0,0),.62,.90,d=.012)
        # vélos appuyés, charrette
        for z in(-9.2,-10.0): velo(k,12.6,z,1.45,rg)
        for z,y in((12.6,7.6),(-1.6,8.4),(-22.,8.0)): linge(k,(-14.2,y,z),(14.2,y+.4,z+1.0),rg,1.0,rempli=.6)
        for z,y,a in((6.,6.2,0),(-5.5,6.6,1),(-14.,6.3,0)): fanions(k,(-14.1,y+a*.3,z),(14.1,y+.5-a*.4,z+1.6),rg)
    else:
        for x,z,g,b in E: caisse(k,x+.8,0,z,.8,.5,.62,.1,'grisc','papier');caisse(k,x+.75,.5,z+.05,.66,.4,.56,-.08,'planche','papier');bacheplie(k,x-.5,z,rg)
        for z,y in((12.6,7.6),(-22.,8.0)): linge(k,(-14.2,y,z),(14.2,y+.4,z+1.0),rg,1.0,rempli=.2)
    for z,y in((14.,5.9),(1.,6.4),(-12.,6.0),(-27.,6.3)):
        G=guirlande(k,(-14.2,y,z),(14.2,y+.3,z+1.4),1.1,1.15,'guirl',.0,rg)
        if not jour: LUM.extend((p,9,(1,.66,.36)) for p in G[::3])
    if not jour: LUM.extend((p,10,(1,.66,.34)) for p in [(-13.0,2.5,z) for z in(-15.5,-13.,-10.5,-8.)])
    for x,z,ry in((-7.6,13.2,1.57),(-7.6,-14.6,1.57),(7.4,-9.6,1.57),(7.4,15.6,1.57),(-7.6,-30.,1.57)): jardiniere(k,x,z,ry,rg,2.4)
    M=automate(k,-10.7,15.6,1.57)
    # affiches du quartier
    image(k,'radiov',(-13.80,1.7,33.3),(1,0,0),.80,1.12,d=.03);image(k,'radiov',(13.80,1.7,-6.8),(-1,0,0),.80,1.12,d=.03);image(k,'votes',(-13.80,1.7,-17.7),(1,0,0),.78,1.1,d=.03)
    if jour: k.boite('planches',-13.72,3.62,19.0,.05,.62,1.5,.01) if 0 else None;image(k,'ecole',(13.60,4.92,.5),(-1,0,0),3.4,1.42,d=.03);k.boite('planche',13.70,4.92,.5,.14,1.52,3.5,.01)
    # voie : caténaire et rame
    catenaire(k,0,Z0,Z1);tram(k,-24. if not jour else -20.,15.,feux=jour)
    # quai de l'arrêt
    for s in(1,): k.boite('dalle',3.4,.09,-15.,2.9,.24,15.,.02);k.boite('ivoireu',2.05,.215,-15.,.18,.006,14.8,0);k.boite('gris',4.55,1.30,-19.,.07,2.2,.07,.01);k.boite('gris',4.55,1.30,-14.,.07,2.2,.07,.01);k.boite('gris',4.0,2.44,-16.5,1.7,.08,6.2,.02);k.boite('verref',4.62,1.4,-16.5,.02,1.7,4.8,0);k.boite('planche',4.25,.68,-16.5,.40,.05,3.6,.012);[k.boite('gris',4.3,.44,z,.30,.46,.06,.01) for z in(-18.,-15.)]
    k.boite('laque',4.0,2.72,-16.5,.10,.46,3.0,.02);[image(k,'gare',(4.0+e*.055,2.72,-16.5),(e,0,0),2.5,.42,d=.004) for e in(-1,1)]
    # pignon du bout de la rue (halle à horloge), côté soleil levant
    halle(k,rg,jour)
    # flaques, papiers
    for x,z,a,b in((3.6,22.,2.6,1.1),(-4.6,17.,1.7,.8),(5.2,6.,1.7,.9),(-3.8,3.2,2.2,1.0),(4.6,-4.6,1.8,.8),(-5.0,-8.8,1.9,.9),(3.,-31.,2.6,1.2),(-4.4,-24.,2.0,.9),(-2.6,28.,2.0,.9)): flaque(k,x,z,a,b,rg,.004,float(rg.uniform(-.4,.4)))
    for s in(-1,1): [flaque(k,s*8.30,float(z),.24,float(rg.uniform(1.0,2.6)),rg,.004,0) for z in np.arange(-42,32,6.5)]
    if not jour: [k.boite('papier',float(rg.uniform(-13,13)),.012 if abs(x)>8.7 else .004,float(rg.uniform(-40,32)),.21,.002,.297,0,ry=float(rg.uniform(0,3))) for x in np.zeros(30)]
    for i in range(9): z=float((29.2,24.1,17.6,-19.4,-27.3,-35.6,31.,-37.,-41.)[i]);s=(1,-1,1,1,-1,1,-1,-1,1)[i];k.boite('noir',s*13.35,.22,z,.52,.46,.48,.17,seg=2,ry=float(rg.uniform(0,3)))
    lointain(k,jour)
    rue.lum=list(LUM);return fin(k)
def guerre_rue(k,jour):
    """la rue après la guerre : façades criblées, fenêtres condamnées, étais, échafaudage, gravats triés, barricade démontée"""
    rg=np.random.default_rng(1945);E,O=Face(k,1),Face(k,-1);he=3.15;yc=lambda e:4.18+e*he+.62+.875
    baie=lambda z0,z1,n,i:z0+(i+.5)*(z1-z0)/n
    # façades criblées
    for f,L in((O,((20.4,33.6,4.6,12.,9),(6.8,19.6,4.4,12.,7),(-16.8,-6.4,.6,9.,13),(-30.6,-17.4,4.4,15.,10))),(E,((21.4,33.6,4.6,13.,8),(7.4,20.6,4.6,14.,8),(-5.8,6.8,4.3,12.,12),(-19.6,-16.8,4.4,14.,5),(-32.6,-20.4,4.4,13.,9)))):
        for a,b,c,d,n in L: rafales(f,a,b,c,d,n,rg)
    obus(O,-10.2,6.55,.95,rg);obus(O,31.4,10.3,.80,rg);obus(E,3.2,8.6,1.05,rg);obus(E,22.0,7.3,.70,rg);obus(O,-24.0,11.4,.90,rg);obus(E,8.0,12.6,.75,rg)
    # fenêtres condamnées, langues de suie au-dessus des baies brûlées
    for f,z0,z1,n,L in((O,20.,34.,4,((0,1),(2,0),(3,2))),(O,6.4,20.,3,((1,2),(2,0))),(O,-6.2,6.4,3,((0,0),(2,1),(1,3))),(O,-17.,-6.2,3,((0,1),(1,2),(2,3))),(O,-31.,-17.,4,((0,0),(1,1),(2,2),(3,0))),(E,21.,34.,3,((0,0),(2,1),(1,2))),(E,7.,21.,4,((0,1),(3,0),(2,3),(1,0))),(E,-6.,7.,3,((0,0),(2,1),(1,2))),(E,-33.,-20.,3,((1,0),(2,2),(0,1)))):
        w=min(1.5,(z1-z0)/n*.46)
        for i,e in L:
            u=baie(z0,z1,n,i)
            if (i+e)%2 or rg.random()<.5: condamnee(f,u,yc(e),w,1.75,rg)
            if rg.random()<.7: suie(f,u,yc(e)+.875+.95,w*1.7,2.1)
    # immeuble éventré : étais, échafaudage, bâche, tas trié, briques à resservir
    etais(E,(-13.6,-11.4),rg);echafaud(E,-19.6,-14.6,8.,rg,.75,1.85,2.5,((-19.5,-17.2,4.1,6.0,'bacheb'),))
    gravats(k,12.4,-14.4,1.15,1.7,.72,rg,60,10);briquestriees(k,10.9,-17.6,.08,rg);briquestriees(k,10.9,-18.9,-.05,rg,(5,5,3))
    # chantier d'en face, au-dessus du mur de mémoire : étais seulement, le mur reste dégagé
    etais(O,(-5.0,),rg,3.5,1.9);gravats(k,-12.6,-20.2,1.2,1.5,.62,rg,48,8);k.boite('acier',-11.2,.36,-21.8,.62,.46,1.0,.03,rx=.10);k.cyl('caout',(-11.24,.20,-21.1),(-11.16,.20,-21.1),.20,n=20);[k.cyl('galva',(-11.2+e*.24,.44,-22.0),(-11.2+e*.30,.62,-23.1),.018,n=6) for e in(-1,1)]
    # reste de la barricade : hérissons rangés contre le trottoir, barbelé roulé, sacs
    for x,z,a in((11.9,17.4,.2),(12.6,18.9,1.1),(11.6,20.1,.7),(-12.4,-34.,.5),(-11.5,-35.3,1.3)): herisson(k,x,z,a,rg)
    barbele(k,(10.6,0,22.4),(12.9,0,22.9));sacs(k,12.6,24.6,1.57,5,4,rg)
    blinde(k,6.9,-24.6,1.43,rg,jour);blinde(k,-11.2,28.4,1.72,rg,jour)
    for x,z,r in((-3.6,8.6,1.05),(2.9,-6.8,.85),(-5.6,-15.8,1.25),(5.9,19.2,.95),(-1.9,24.2,.80)): rustine(k,x,z,r,rg)
def ruines_loin(k,jour,rg):
    """au bout de la rue : tours soufflées, squelettes de béton, grues du chantier"""
    squelette(k,17,33,-88,-68,30,42,rg);squelette(k,-62,-40,-96,-74,34,45,rg);squelette(k,-14,2,-128,-112,0,34,rg);squelette(k,-96,-70,-150,-124,74,92,rg)
    for x0,x1,z0,z1,y1,c in((-62,-40,-96,-74,34,'se'),(-36,-19,-84,-66,24,'se'),(17,33,-88,-68,30,'sw'),(36,60,-104,-80,48,'sw'),(-96,-70,-150,-124,74,'se')): brulures(k,x0,x1,z0,z1,0,y1,c,rg,5)
    grue(k,10.,-104.,0,50,2.3,34.);grue(k,-24.,-140.,0,66,.6,40.)
def tourne(k,f,x,z,a):
    """place un objet décrit autour de l'origine : rotation a puis translation"""
    q=Kit();q.mt=k.mt;q.T=k.T;f(q);c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]])
    for P,N,U,m in zip(q.P,q.N,q.U,q.m): k.P.append((P@R.T+np.array([x,0,z])).astype(P.dtype));k.N.append((N@R.T).astype(N.dtype));k.U.append(U);k.m.append(m)
def velo(k,x,z,ry,rg):
    def f(q):
        for u in(-.52,.52):
            a=np.linspace(0,2*np.pi,25);P=[(u+.33*np.cos(t),.34+.33*np.sin(t),0) for t in a];[q.cyl('caout',P[i],P[i+1],.017,n=6,bouts=False) for i in range(24)];[q.cyl('acier',(u,.34,0),(u+.31*np.cos(t),.34+.31*np.sin(t),0),.0025,n=3,bouts=False) for t in a[::2]];q.cyl('gris',(u,.34,-.05),(u,.34,.05),.022,n=8)
        for a,b in(((-.52,.34,0),(-.12,.86,0)),((-.12,.86,0),(.40,.84,0)),((-.08,.34,0),(.40,.80,0)),((-.52,.34,0),(-.08,.34,0)),((-.08,.34,0),(-.14,.94,0)),((.52,.34,0),(.38,1.0,0))): q.cyl('rouges' if ry>0 else 'bleu',a,b,.016,n=8)
        q.boite('noir',-.15,.97,0,.24,.05,.13,.02);q.cyl('acier',(.37,1.03,-.27),(.37,1.03,.27),.012,n=8);[q.cyl('noir',(.37,1.03,e*.18),(.37,1.03,e*.28),.017,n=8) for e in(-1,1)];q.cyl('acier',(-.08,.34,-.04),(-.08,.34,.04),.09,n=16);q.boite('planche',.56,.92,0,.30,.22,.34,.01)
    tourne(k,f,x,z,ry)
def fanions(k,a,b,rg,n=26):
    a,b=np.array(a,float),np.array(b,float);P=[a+(b-a)*t-np.array([0,1.2*4*t*(1-t),0]) for t in np.linspace(0,1,n+1)]
    for i in range(n):
        k.cyl('cable',tuple(P[i]),tuple(P[i+1]),.005,n=4,bouts=False);p,q=P[i],P[i+1];w=(q-p)*.62;m=str(rg.choice(['bacher','bacheb','bachej','bachec','bachev']));t=float(rg.uniform(-.10,.10));T=[[p,p+w,p+w/2+np.array([0,-.34,t])]];k.tri(m,T+[[x[0],x[2],x[1]] for x in T])
def bacheplie(k,x,z,rg):
    for i in range(5): k.boite(('bacheb','bachev','toile','bacher','toile')[i],x+float(rg.uniform(-.03,.03)),.05+i*.085,z+float(rg.uniform(-.03,.03)),.9,.085,1.3,.035,seg=2)
def halle(k,rg,jour):
    z=Z1+.2
    for a,b in((-14.3,-4.2),(4.2,14.3)):
        k.boite('brique',(a+b)/2,4.9,z,b-a,9.8,.5,0);k.boite('pierre',(a+b)/2,.35,z-.30,b-a,.7,.14,.02);k.boite('pierre',(a+b)/2,5.3,z-.28,b-a,.22,.14,.02)
        for x in np.linspace(a+1.7,b-1.7,3):
            k.boite('pierre',float(x),2.75,z-.27,2.3,3.5,.08,.02);k.boite('fena' if not jour else 'vitre',float(x),2.75,z-.32,2.0,3.2,.02,0);[k.boite('fonte',float(x)+e,2.75,z-.34,.05,3.2,.05,0) for e in(-.66,0,.66)];[k.boite('fonte',float(x),2.75+e,z-.34,2.0,.05,.05,0) for e in(-.8,0,.8)]
            k.boite('pierre',float(x),7.4,z-.27,1.7,2.4,.08,.02);k.boite('vitre',float(x),7.4,z-.32,1.4,2.1,.02,0);[k.boite('fonte',float(x)+e,7.4,z-.34,.04,2.1,.04,0) for e in(-.35,.35)]
    k.boite('brique',0,7.6,z,8.4,4.4,.5,0);k.boite('pierre',0,5.20,z-.28,8.8,.44,.20,.03);k.boite('noir',0,2.5,z+1.6,8.4,5.0,.1,0);k.boite('dalle',0,-.05,z+.9,8.4,.1,1.8,0)
    for x in(-4.05,4.05): k.boite('pierre',x,2.5,z-.26,.5,5.0,.20,.03)
    for i in range(6): [k.boite('vertc',e*(3.6-i*.34*.0),.9+i*.72,z+.9,.9,.66,.05,.01) for e in(-1,1)]
    k.tri('brique',[[(14.3,9.8,z-.25),(-14.3,9.8,z-.25),(0,14.2,z-.25)]]);L=np.hypot(14.3,4.4);[k.boite('pierre',e*7.15,12.05,z-.30,L+.5,.34,.42,.03,rz=-e*np.arctan2(4.4,14.3)) for e in(-1,1)]
    k.cyl('pierre',(0,11.3,z-.24),(0,11.3,z-.38),1.18,n=48);k.cyl('ivoire' if jour else 'opale',(0,11.3,z-.38),(0,11.3,z-.40),1.0,n=48)
    for i in range(12): a=i*np.pi/6;k.boite('noir',-.84*np.sin(a),11.3+.84*np.cos(a),z-.41,.05,.16 if i%3 else .24,.012,0,rz=a)
    # six heures douze avant l'aube, neuf heures moins vingt au marché
    H_=(8+40/60)if jour else 6.2
    for a,l,w in((np.pi*2*(H_/12),.52,.07),(np.pi*2*(H_%1),.80,.045)): k.boite('noir',-l/2*np.sin(a),11.3+l/2*np.cos(a),z-.425,w,l,.012,0,rz=a)
    k.cyl('laiton',(0,11.3,z-.40),(0,11.3,z-.44),.06,n=16);k.boite('laque',0,6.3,z-.42,7.0,1.2,.16,.02)
    neon(k,'neonr' if not jour else 'neonr','LES BAS-NIVEAUX',(0,6.3,z-.51),(0,0,-1),.62,.018,pose=.06)
def lointain(k,jour):
    rg=np.random.default_rng(77)
    FEN_=('v0','v0','v1','v2','v3','v4','v4','v5','v5');V_.FEN[:]=FEN_;T=[(-62,-40,-96,-74,0,34,'briquea','grille'),(-36,-19,-84,-66,0,24,'betonf','bandes'),(17,33,-88,-68,0,30,'enduitn','grille'),(36,60,-104,-80,0,48,'betonf','nervures'),(-96,-70,-150,-124,0,74,'betons','nervures'),(-28,-8,-176,-154,0,20,'briquea','bandes'),(12,34,-168,-142,0,52,'betonf','nervures'),(52,84,-190,-160,0,96,'betons','bandes'),(-66,-44,-214,-190,0,58,'betonf','nervures'),(14,34,-236,-214,0,84,'betons','nervures')]
    for x0,x1,z0,z1,y0,y1,m,g in T: corps(k,x0,x1,z0,z1,y0,y1,m,g,rg,.10 if jour else .22,4.2,'se' if x1<0 else 'sw')
    k.boite('asph',0,-.10,-150,300,.1,208,0)
    # viaduc du métro aérien au bout de la rue
    for x in np.arange(-70,71,14.): k.boite('betonm',float(x),4.2,-57,1.5,8.4,2.6,.05);k.boite('betonm',float(x),8.7,-57,4.6,.9,6.2,.1)
    [(k.boite('betonm',(a+b)/2,9.7,-57,b-a,1.2,7.6,.06),[k.boite('gris',(a+b)/2,10.9,-57+e*3.6,b-a,1.1,.10,0) for e in(-1,1)]) for a,b in((-85,-12.6),(5.4,85))]
    bailey(k,-12.6,5.4,9.9,-57,3.7,2.3,'orange');palee(k,-3.6,0,9.6,-57,3.0)
    for e,x in((-1,-12.6),(1,5.4)): [k.boite('betonm',x-e*float(rg.uniform(-.2,.7)),9.2+float(rg.uniform(-.2,.9)),-57+q*.95,float(rg.uniform(.5,1.6)),float(rg.uniform(.3,.8)),.8,0,rz=float(rg.normal(0,.2))) for q in range(-4,5)];[k.tuyau('rouillev',[(x,9.3+.2*(q%3),-57+q*.8),(x-e*.0+e*-.0,9.3,-57+q*.8),(x+(-e)*-1.0*.9,8.6-.2*(q%2),-57+q*.8)],.03,4,.1,2) for q in range(-4,5)]
    gravats(k,2.4,-54.5,4.2,2.6,1.3,rg,70,14)
    ruines_loin(k,jour,rg)
def contexte():
    k=Kit();palette(k)
    for s in(-1,1): k.boite('briquea',s*20,8,-6,12-2,16,84,0)
    k.boite('asph',0,-.4,0,60,.2,140,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-12.4,-7,-2,3,7,12.2) for y in(.5,1.8) for z in(-42,-34,-26,-18,-11,-4,2,8,14,20,27,32)]+[(x,6.,z) for x in(-8,0,8) for z in(-40,-20,0,18,31)]+[(0,11.,z) for z in(-20,8,30)]
def soleil(c,e,nom='vif-soleil',ang=.02,vers=SOLEIL):
    import bpy;from cuisson import B;from mathutils import Vector
    l=bpy.data.lights.new(nom,'SUN');l.energy=e;l.color=c;l.angle=ang;o=bpy.data.objects.new(nom,l);bpy.context.collection.objects.link(o);o.rotation_euler=Vector(B(np.array(vers)/np.linalg.norm(vers)).tolist()).to_track_quat('Z','Y').to_euler()
def loin(c): return (c[:,2]<-49)|(np.abs(c[:,0])>24)|(c[:,1]>20)
