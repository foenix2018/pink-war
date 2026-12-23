from zones.facades import *
# Rue des Bas-Niveaux, partie nord : de la grille du marché au terminal de la galerie
CENTRE=(0,2.4,42);DMAX=78;SALE=1.1;MOUILLE=.92;EXPO=5.4;COUPE=1.1
AJOUT=[('noir',(-1.502,-.05,8.0,-1.476,-.013,79.7)),('noir',(1.476,-.05,8.0,1.502,-.013,79.7))]   # sol manquant entre deux secteurs, posé à l'emballage
SOINS=set(range(200,224))|{247,259}|set(range(264,281))
def objets(c,q):
    i=q['i']
    if q['top']!='S46': return False
    x,y,z=c[:,0],c[:,1],c[:,2]
    dans=(x>-12.95)&(x<-.4)&(z>48.05)&(z<57.95)&(y<2.75)             # mobilier du poste de soins
    helix=(x>-11.98)&(x<-7.9)&(z>10.6)&(z<18.0)&(y<3.4)
    if i in {170,213,225,226,227,228,229,224,222} and i not in{222}: return False
    ok=np.zeros(len(c),bool)
    if i in SOINS: ok|=dans&(x>-12.86)
    if i in(259,262): ok|=(x>-13.3)&(x<-2.9)&(y>.7)&(y<1.6)&(np.abs(np.abs(z-53)-4.99)<.09)     # panneaux bas du poste de soins
    if 192<=i<=204: ok|=helix
    return ok
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(61);LUM.clear()
    Reprise(k)(objets)
    sol(k,8,79.7,rg)
    for z in(24.5,62.5): passage(k,z)
    for x,z in((-8.2,30),(8.2,30),(-8.2,66),(8.2,58),(8.2,12)): avaloir(k,x,z)
    for x,z in((3.6,33),(-3.4,43.5),(4.2,56),(-5.2,70),(2.9,14)): plaque(k,x,z)
    V=lambda n=None,e=None:('vitrine',n,e);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);M=('mur',None,None)
    # côté ouest
    immeuble(k,-1,8,21.8,'bleu',4,[R(),M,M,R('GALERIE','neonc')],rg,vert=None)
    immeuble(k,-1,21.8,35.6,'brique',5,[V('RAMEN','neonr'),D,('laverie','LAVERIE','neonc'),R('x')],rg,vert=('HÔTEL','neona',1.0))
    immeuble(k,-1,35.6,47.4,'ocre',4,[R('x'),('pharma','PHARMACIE','neonj'),D],rg)
    immeuble(k,-1,47.4,58.6,'sombre',5,[M,M,M],rg)
    immeuble(k,-1,58.6,73.6,'rose',4,[R('x'),D,('bar','LE FOND','neonr'),R('x')],rg,vert=('BAR','neonv',2.0))
    # côté est
    immeuble(k,1,8,20.4,'ocre',4,[R('x'),D,V('THÉ','neona')],rg)
    immeuble(k,1,20.4,35.2,'sombre',6,[('bar','NUIT','neonv'),R('x'),D,R('RÉPARE','neonc')],rg,vert=('VESPER','neonr',2.0))
    immeuble(k,1,35.2,49.6,'brique',4,[V('NOUILLES','neona'),D,R('x'),V('DISQUES','neonr')],rg)
    immeuble(k,1,49.6,62.0,'vert',5,[R('x'),('laverie','BAINS','neonc'),D],rg,vert=('24H','neonj',1.0))
    immeuble(k,1,62.0,73.6,'bleu',4,[D,R('x'),V('ÉPICERIE','neona')],rg)
    # ---- seuil de l'enclave : pignon de la halle, murs latéraux, sacs de sable et barricades de bois
    for a,b in((-14.4,-3.35),(3.35,12.9)):
        k.boite('briquea',(a+b)/2,4.9,80.02,b-a,9.8,.30,0);k.boite('briqpr',(a+b)/2,.62,79.86,b-a,1.24,.06,0);k.boite('pierre',(a+b)/2,1.28,79.82,b-a,.12,.14,.02);k.boite('pierre',(a+b)/2,5.4,79.82,b-a,.18,.16,.02)
        for x in np.linspace(a+.5,b-.4,4): k.boite('brique',float(x),4.9,79.80,.6,9.6,.16,.01);k.boite('pierre',float(x),9.6,79.78,.76,.24,.26,.02)
        for x in np.linspace(a+.5,b-.4,4)[:-1]+(b-a-.9)/6: k.boite('fena' if rg.random()<.6 else 'vitre',float(x),6.9,79.86,1.7,2.1,.02,0);[k.boite('fonte',float(x)+e,6.9,79.84,.04,2.1,.04,0) for e in(-.42,0,.42)];[k.boite('fonte',float(x),6.9+e,79.84,1.7,.04,.04,0) for e in(-.5,.1,.7)];k.boite('pierre',float(x),5.80,79.80,1.95,.12,.2,.012);k.boite('pierre',float(x),8.02,79.82,1.95,.2,.14,.012)
    k.boite('briquea',0,7.6,80.02,6.8,4.6,.30,0);k.boite('pierre',0,5.02,79.82,7.0,.34,.24,.02)
    k.tri('briquea',[[(-14.4,9.8,79.87),(-.7,13.6,79.87),(12.9,9.8,79.87)]]);[k.boite('pierre',(x0-.7)/2+0,11.75,79.80,14.3,.26,.34,.02,rz=r) for x0,r in((-14.4+.0,.27),(13.0+.6,-.27))]
    k.cyl('pierre',(-.7,11.6,79.86),(-.7,11.6,79.76),.95,n=40);k.cyl('opale',(-.7,11.6,79.76),(-.7,11.6,79.745),.80,n=40);k.boite('noir',-.7,11.85,79.738,.05,.5,.006,0);k.boite('noir',-.52,11.52,79.738,.42,.05,.006,0,rz=-.35)
    k.boite('laque',0,6.35,79.72,6.6,1.45,.16,.02);neon(k,'neonr','MARCHÉ',(0,6.35,79.64),(0,0,-1),1.02,.026,pose=.07);cadreneon(k,'neona',(0,6.35,79.60),(0,0,-1),6.3,1.28,.015);[k.cyl('zinc',(x,6.35+e,79.65),(x,6.35+e,79.60),.008,n=5,bouts=False) for x in(-2.8,0,2.8) for e in(-.64,.64)];LUM.append(((0,6.2,78.4),240,COUL['neonr']))
    for s,x in((-1,-14.05),(1,12.45)): k.boite('briquea',x+s*.15,4.8,76.8,.30,9.6,6.5,0);k.boite('briqpr',x-s*.02,.62,76.8,.06,1.24,6.5,0);k.boite('pierre',x-s*.05,1.28,76.8,.14,.12,6.5,.02);k.boite('pierre',x-s*.02,9.6,76.8,.4,.24,6.6,.02)
    image(k,'epcouvre',(12.40,2.0,77.6),(-1,0,0),.80,1.14,d=.01);image(k,'recens',(12.40,2.0,76.2),(-1,0,0),.80,1.14,d=.01);image(k,'epars',(-13.98,2.6,76.8),(1,0,0),3.2,.70,alpha=True,d=.01)
    sacs(k,-6.0,78.6,0,8,5,rg);sacs(k,6.0,78.6,0,8,5,rg)
    for x in(-3.42,3.42):
        k.cyl('gris',(x,3.4,79.86),(x,3.55,79.38),.03,n=8);k.cyl('gris',(x,3.36,79.35),(x,3.56,79.35),.09,.05,n=14);k.cyl('gris',(x,3.30,79.35),(x,3.5,79.35),.20,.08,n=20,bouts=False);k.cyl('chaud',(x,3.32,79.35),(x,3.38,79.35),.06,n=12);LUM.append(((x,3.2,79.35),60,(1,.72,.42)))
    # ---- poste de soins d'Inès : murs bas de parpaing, poteaux d'échafaudage, bâche tendue
    for z in(47.85,58.15):
        k.boite('parp',-8.3,.95,z,9.4,1.9,.24,0);k.boite('beton',-8.3,1.93,z,9.4,.08,.30,.01)
        for x in np.arange(-12.8,-3.6,1.52): k.cyl('acier',(float(x),1.9,z),(float(x),3.56,z),.024,n=8)
        for y in(2.7,3.5): k.cyl('acier',(-13.0,y,z),(-3.6,y,z),.024,n=8)
        N_=18;g=[[np.array([-13.0+9.4*i/N_,3.5-j*.52,z+.04*np.sin(i*1.4)*(j/3)+(.03 if z<50 else -.03)]) for i in range(N_+1)] for j in range(4)];T=np.array([t for j in range(3) for i in range(N_) for t in([g[j][i],g[j+1][i],g[j+1][i+1]],[g[j][i],g[j+1][i+1],g[j][i+1]])]);k.tri('bacheb',np.concatenate([T,T[:,[0,2,1]]]))
    k.boite('sol' if 0 else 'solp',-7.9,.004,53,10.4,.012,10.2,.003)
    for z in(48.02,52.26,57.86): k.cyl('gris',(-2.61,0,z),(-2.61,3.5,z),.07,n=14);k.boite('gris',-2.61,.02,z,.32,.04,.32,.006)
    N_,Mq=16,10;g=[[np.array([-13.1+10.9*i/N_,3.92-.34*(i/N_)+.10*np.sin(j*2.1)*np.sin(i*.9)-.16*np.sin(np.pi*((j%5)/5)),47.7+10.6*j/Mq]) for i in range(N_+1)] for j in range(Mq+1)];T=np.array([t for j in range(Mq) for i in range(N_) for t in([g[j][i],g[j+1][i],g[j+1][i+1]],[g[j][i],g[j+1][i+1],g[j][i+1]])]);k.tri('toile',np.concatenate([T,T[:,[0,2,1]]]))
    for z in(47.85,50.4,53.0,55.6,58.15): k.cyl('acier',(-13.1,3.80,z),(-2.3,3.46,z),.026,n=8)
    k.cyl('acier',(-2.61,3.48,47.7),(-2.61,3.48,58.3),.03,n=8);k.boite('blanc',-2.44,3.18,53,.06,.62,3.2,.012);image(k,'croixp',(-2.41,3.18,54.2),(1,0,0),.52,.52,d=.004);image(k,'postesoins',(-2.41,3.18,52.7),(1,0,0),2.1,.46,alpha=True,d=.004)
    pts=[]
    for z in(49.4,53.0,56.6): pts+=guirlande(k,(-12.7,3.35,z),(-2.7,3.25,z),.32,1.0,'guirl',.1,rg);[k.cyl('cable',(x,y,z),(x,3.80,z),.004,n=5) for x,y in((-12.7,3.35),(-2.7,3.25))]
    pts+=guirlande(k,(-2.61,3.35,47.9),(-2.61,3.35,58.1),.25,1.0,'guirl',.1,rg);LUM.extend(((p,10,(1,.68,.38)) for p in pts[::2]))
    for z,m in((49.0,'drapb'),): k.boite(m,-13.0+.42,2.18,z,.4,.07,.5,.03,seg=2)
    # ---- terminal HELIX : abri vitré, remis en matière ; bandeau lumineux du Directoire
    for z in(10.38,18.22): k.cyl('gris',(-8.37,0,z),(-8.37,3.6,z),.09,n=14);k.boite('gris',-8.37,.02,z,.40,.04,.40,.006)
    k.boite('laque',-10.2,3.70,14.3,4.2,.16,8.7,.02);k.boite('laqueb',-8.08,3.70,14.3,.05,.34,8.7,.01);image(k,'helixb',(-8.05,3.70,14.3),(1,0,0),3.6,.28,alpha=True,d=.004);k.boite('tube',-9.6,3.61,14.3,.10,.02,7.6,.004);LUM.append(((-9.6,3.4,12.4),40,(.72,.88,1)));LUM.append(((-9.6,3.4,16.2),40,(.72,.88,1)))
    k.boite('betonf',-11.95,1.85,14.4,.34,3.7,8.0,0);k.boite('laqueb',-11.76,1.85,14.4,.04,1.5,7.6,.01);image(k,'recensl',(-11.735,1.9,16.4),(1,0,0),2.6,1.2,d=.004)
    # ---- abris de combat (mêmes emprises) : jersey, caisses, benne, distributeur renversé
    jersey(k,-4.48,44.5,.0);pilecaisses(k,4.89,37.4,rg);distributeur(k,-4.7,27.0,.0);benne(k,4.61,18.5,.0,'vertc',rg)
    # ---- mobilier de rue le long des façades
    for x,z,s in((-9.4,71.4,-1),(9.4,71.4,1),(9.4,53.0,1),(-9.4,36.8,-1),(9.4,36.8,1),(-9.4,20.8,-1),(9.4,20.8,1)):
        on=(x,z)not in((-9.4,71.4),(9.4,36.8));p=lampadaire(k,x,z,s,on)
        if p: LUM.append((p,120,(1,.60,.24),'s'))
    for x,z,m in((13.1,28.2,'vertc'),(-13.05,31.9,'gris')): benne(k,x,z,1.57,m,rg)
    for i in range(9): z=float((66.2,66.8,41.2,41.7,23.5,55.3,12.6,45.4,69.7)[i]);s=(1,1,1,1,-1,1,1,-1,-1)[i];k.boite('noir',s*13.45,.22,z,.52,.46,.48,.17,seg=2,ry=float(rg.uniform(0,3)))
    for z,s in((39.4,1),(69.0,-1)):
        k.boite('rouges',s*13.55,.95,z,.72,1.9,.98,.03);k.boite('ecranb',s*13.17,1.2,z+.12,.012,1.0,.56,.004);[k.boite('blanc',s*13.165,1.55-i*.22,z+.12,.01,.03,.54,0) for i in range(4)];k.boite('noir',s*13.17,.42,z,.02,.2,.6,.006);LUM.append(((s*12.8,1.2,z),16,(.45,.85,1)))
    # bannières du Directoire, câbles et guirlandes au-dessus de la rue, linge
    banderole(k,13.86,42.4,11.6,1.6,4.6,'dirban',1);banderole(k,-13.86,28.7,12.6,1.6,4.6,'dirban',-1);banderole(k,13.86,14.2,11.0,1.6,4.6,'dirban',1)
    for z,y in((16,9.4),(31.4,10.6),(46.6,9.2),(60.4,11.0),(68.6,8.8)): [cable(k,(-14.3,y+d*.3,z+d*.4),(14.3,y+.6-d*.2,z+1.2-d*.3),.9+.25*d,.013+.004*d) for d in range(3)]
    for z,y in((40.6,8.2),(65.4,7.6)): LUM.extend((p,9,(1,.66,.36)) for p in guirlande(k,(-14.3,y,z),(14.3,y+.4,z+1.5),1.3,1.25,'guirl',.12,rg)[::3])
    for z,y in((26.2,12.6),(52.4,10.2)): linge(k,(-14.3,y,z),(14.3,y+.5,z+.8),rg,.9,rempli=.5)
    # eau : grandes flaques, ruisseau du caniveau, gravats, papiers mouillés
    for x,z,a,b in((2.6,27.5,2.4,1.1),(-5.6,34.2,1.7,.9),(5.4,45.2,2.1,1.0),(-1.2,49.4,1.6,.8),(3.4,64.6,2.6,1.1),(-6.2,64.2,1.6,.8),(6.4,12.4,1.7,.9),(-3.2,17.6,1.9,.8),(.4,74.6,2.2,.9)): flaque(k,x,z,a,b,rg,.004,float(rg.uniform(-.4,.4)))
    for s in(-1,1): [flaque(k,s*8.32,float(z),.24,float(rg.uniform(1.2,2.8)),rg,.004,0) for z in np.arange(11,78,6.5)]
    for x,z in((-13.4,37),(13.3,48.6),(13.2,60.9)): eclats(k,'betons',x,z,.6,.8,12,rg,0,(.02,.10))
    for i in range(26): k.boite('papier',float(rg.uniform(-13,13)),.006,float(rg.uniform(9,78)),.21,.002,.297,0,ry=float(rg.uniform(0,3)))
    # vapeur : bouches de chaleur (grille), tuyaux
    for x,z in((-6.8,39.6),(6.9,50.4)): k.boite('fonte',x,.012,z,.9,.03,.9,.004);[k.boite('noir',x-.36+i*.09,.0285,z,.035,.002,.8,0) for i in range(9)]
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k)
    for s in(-1,1): k.boite('briquea',s*17,7,0,6,14,16,0);k.boite('briquea',s*34,14,40,14,28,90,0)
    k.boite('asph',0,-.06,0,17,.12,16,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-12.6,-7,-2,3,7.5,12.6) for y in(.5,1.7) for z in(9,14,20,26,33,40,46,53,60,67,74,77.6)]+[(x,13.7,z) for x in(-8,0,8) for z in(-16,-20)]+[(x,6.5,z) for x in(-7.5,7.5,0) for z in(-6,2,12,30,50,70)]+[(0,1.7,84),(-6,1.7,-8),(6,1.7,-8),(0,1.7,-30)]
def lumieres(g):
    g['nuit'](.16,(.36,.33,.62));lampes(g,1.5)
    for q in geometrie.lum:
        p,w,c=q[:3]
        if len(q)>3: g['projecteur'](p,(p[0],0,p[2]),w*9,c,128,.12,.75)
        else: lampe(g,p,w,c,.25)
