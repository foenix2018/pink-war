from zones.facades import *
# Coffre des archives : serveurs du Directoire, pupitre du module de décryptage, établi de réparation
CENTRE=(-27,2,-89);DMAX=30;SALE=.6;MOUILLE=.0;EXPO=1.9;COUPE=.75
def voyant(k,mat,x,s,y,z,h,l):
    """petit rectangle collé sur la façade d'un serveur, tourné vers l'allée (s : côté)"""
    A,B,C,D=[(x,y+a*h/2,z+b*l/2) for a,b in((-1,-1),(-1,1),(1,1),(1,-1))];k.tri(mat,[[A,C,B],[A,D,C]] if s>0 else [[A,B,C],[A,C,D]])
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(50);LUM.clear();Y=4.85
    # plancher technique : dalles de 60, quelques grilles soufflantes au pied des baies
    k.boite('resineg',-27.05,-.06,-89.05,26.1,.12,14.0,0)
    for x in np.arange(-39.8,-14.2,.6): k.boite('noir',float(x),.0012,-89.05,.006,.002,13.8,0)
    for z in np.arange(-95.8,-82.2,.6): k.boite('noir',-27.05,.0012,float(z),25.7,.002,.006,0)
    for x in(-32,-28,-24.2):
        for z in np.arange(-93.5,-86,1.2): k.boite('caill',x,.004,float(z),.58,.008,.58,0)
    # murs : béton doublé de panneaux isolants, goulottes
    for a,b in(((-40.1,-96.05),(-13.95,-96.05)),((-40.1,-82.02),(-13.95,-82.02))): mur(k,'betonm',a,b,0,5.9,.30)
    mur(k,'betonm',(-40.1,-96.05),(-40.1,-82.02),0,5.9,.30);mur(k,'betonm',(-14.33,-96.0),(-14.33,-82.1),0,5.9,.24,[(5.96,10.04,0,3.28)])
    for z,s in((-95.88,1),(-82.19,-1)):
        for x in np.arange(-38.6,-14.6,2.2):
            if s<0 and -20.6<x<-16.6: continue
            k.boite('laqueb',float(x),1.75,z,2.08,2.1,.05,.02);k.boite('grisc',float(x),.35,z,2.08,.62,.05,.012);[k.boite('noir',float(x),1.3+i*.055,z+s*.028,1.2,.02,.004,0) for i in range(4)] if rg.random()<.4 else None
        k.boite('gris',-27,2.98,z+s*.03,25.6,.16,.12,.01);k.boite('ledb',-27,2.88,z+s*.075,25.2,.03,.02,.004)
        for x in np.arange(-38,-14,3.0): LUM.append(((float(x),2.8,z+s*.5),16,(.50,.84,1)))
    for z in np.arange(-94.6,-83,2.2): k.boite('laqueb',-39.92,1.75,float(z),.05,2.1,2.08,.02)
    # plafond : bacs acier, gaines, chemins de câbles
    k.boite('betonf',-27,5.95,-89,26.2,.2,14.1,0)
    for x in np.arange(-38.5,-14.6,3.4): k.ipe('gris',(float(x),5.62,-96),(float(x),5.62,-82.1),.26,.16)
    for z in(-94.0,-84.0): k.gaine('galva',(-39.6,5.05,z),(-14.4,5.05,z),.26,1.4,None,5.86)
    for x in(-34,-30,-26):
        k.chemin('galva',(x,4.45,-95.6),(x,4.45,-82.4),.36,.07,('cable',4) if 0 else None);[k.cyl('gris',(x+e,4.45,z),(x+e,5.90,z),.008,n=6) for e in(-.18,.18) for z in(-94.6,-91.6,-88.6,-85.6,-83.2)];[k.cyl('cable',(x-.12+i*.05,4.472,-95.4),(x-.12+i*.05,4.472,-82.6),.016,n=6,bouts=False) for i in range(6)]
    for z in(-92.4,-88.4,-85.0):
        for x in(-36.2,-32,-28,-24,-20,-16.6):
            mort=rg.random()<.16;plafonnier(k,x,Y-.05,z,1.5,'x' if z==-85.0 else 'z','opale' if mort else 'tube',5.86)
            if not mort: LUM.append(((x,Y-.3,z),44,(.84,.93,1)))
    # ---- trois rangées de baies (x −34, −30, −26 ; z −93,9 → −86,1)
    for X in(-34,-30,-26):
        n=8;w=7.76/n
        for i in range(n):
            z=-93.9+w*(i+.5);k.boite('noir',X,1.14,z,.88,2.24,w-.02,0);[k.boite('noir',X,1.14,z+e*(w/2-.045),.98,2.24,.07,.006) for e in(-1,1)];k.boite('gris',X,.05,z,1.0,.10,w-.03,.01);k.boite('gris',X,2.29,z,.98,.06,w-.03,.01)
            for s in(-1,1):
                f=X+s*.492
                if s>0 or rg.random()<.0:
                    k.boite('verref',f+s*.012,1.16,z,.012,2.04,w-.10,.004);k.boite('grisc',f+s*.02,1.16,z+(w/2-.05),.02,2.08,.04,.004);k.boite('laiton',f+s*.035,1.1,z+(w/2-.10),.02,.16,.03,.004)
                for u in range(20):
                    y=.24+u*.096;r=rg.random();k.boite('grisc' if r<.7 else 'gris' if r<.92 else 'laquer',f-s*.03,y,z,.03,.084,w-.15,0)
                    if r<.92:
                        for q in range(int(rg.integers(2,6))): voyant(k,str(rg.choice(['ledb','ledb','ledv','ambre','ledr'],p=[.42,.20,.22,.10,.06])),f-s*.0135,s,y+.012,z-w/2+.14+q*.035,.012,.020)
                        if rg.random()<.35: [voyant(k,'noir',f-s*.0135,s,y,z+.02+q*.03,.05,.012) for q in range(8)]
            k.tuyau('cable',[(X+.1,2.32,z),(X+.1,3.2+rg.uniform(-.2,.2),z+rg.uniform(-.1,.1)),(X,4.42,z)],.030,7,.25)
        for s in(-1,1):
            for z in(-92.5,-90,-87.5): LUM.append(((X+s*.85,1.2,z),7,(.45,.82,1)))
        for z in(-93.95,-86.05): k.boite('laqueb',X,1.45,z,1.02,2.9,.06,.02);k.boite('laquer',X,2.45,z+(.035 if z>-90 else -.035),.86,.5,.012,.004)
        image(k,'baie%d'%(1+int((X+34)/4)),(X,2.45,-86.0),(0,0,1),.8,.42,alpha=True,d=.022)
        k.boite('gris',X,2.60,-90,.98,.5,7.7,.02);[k.boite('caill',X,2.86,-93.4+i*.97,.7,.012,.7,0) for i in range(8)]
    # ---- pupitre du module (−18,6 ; −85,36) : verrou à cinq pênes, écran, lampe. Le module lui-même reste au jeu.
    k.boite('laque',-18.6,.48,-85.36,2.2,.94,.80,.03);k.boite('laqueb',-18.6,.99,-85.36,2.28,.08,.86,.02);k.boite('laquer',-18.6,.72,-84.955,2.0,.05,.02,.004);[k.boite('noir',-19.3+i*.10,.40,-84.95,.05,.42,.012,0) for i in range(6)]
    k.boite('noir',-17.95,1.36,-85.55,.74,.46,.05,.012,rx=-.12);k.boite('ecranb',-17.95,1.36,-85.517,.68,.40,.006,0,rx=-.12);k.cyl('gris',(-17.95,1.02,-85.6),(-17.95,1.2,-85.58),.03,n=8);LUM.append(((-17.95,1.35,-85.1),14,(.5,.85,1)))
    k.boite('gris',-18.75,1.06,-85.55,.42,.07,.34,.015);k.boite('laiton',-18.75,1.10,-85.55,.34,.012,.26,.006)
    k.cyl('gris',(-19.55,1.03,-85.65),(-19.55,1.06,-85.65),.09,n=20);k.tuyau('gris',[(-19.55,1.05,-85.65),(-19.55,1.55,-85.65),(-19.2,1.68,-85.45)],.014,7,.08);k.cyl('laque',(-19.2,1.70,-85.45),(-19.15,1.60,-85.42),.04,.09,n=18);LUM.append(((-19.1,1.52,-85.38),16,(1,.78,.5)))
    k.boite('papier',-17.95,1.034,-85.12,.21,.004,.297,0,ry=.15);k.boite('papier',-18.25,1.035,-85.10,.21,.004,.297,0,ry=-.25)
    # ---- établi de réparation (−20,92 ; −94,37)
    k.boite('planche',-20.92,.94,-94.37,2.28,.07,.98,.01)
    for a in(-1.05,1.05): [k.boite('gris',-20.92+a,.46,-94.37+b,.07,.92,.07,.006) for b in(-.42,.42)]
    k.boite('gris',-20.92,.22,-94.37,2.1,.04,.86,.006);k.boite('bleu',-21.5,.62,-94.35,.72,.50,.80,.015);[k.boite('grisc',-21.5,.46+i*.16,-93.94,.62,.13,.02,.004) for i in range(3)];k.boite('caout',-20.5,.98,-94.32,.8,.012,.6,0)
    k.boite('grisc',-20.55,1.08,-94.38,.46,.18,.36,.02);k.boite('ecranb',-20.55,1.12,-94.195,.2,.08,.006,0);k.boite('noir',-21.35,1.03,-94.4,.30,.12,.22,.02);k.tuyau('cable',[(-21.2,1.03,-94.4),(-20.95,.985,-94.2),(-20.8,1.02,-94.3)],.008,5);k.cyl('rouge',(-21.7,.98,-94.1),(-21.55,1.04,-94.0),.016,n=8)
    k.boite('gris',-20.92,1.9,-95.84,2.2,.9,.04,.01);[k.boite(str(rg.choice(['gris','rouge','acier','laiton'])),-21.8+i*.2,1.9+rg.uniform(-.1,.2),-95.80,.035,rg.uniform(.2,.42),.02,.006) for i in range(10)];LUM.append(((-20.9,2.4,-94.6),40,(1,.86,.66)));plafonnier(k,-20.92,2.6,-94.8,1.2,'x','tubec',5.86)
    # climatiseur, extincteur, casiers de bandes au fond
    k.boite('blanc',-39.6,1.1,-84.6,.8,2.2,1.6,.03);[k.boite('noir',-39.19,.3+i*.07,-84.6,.012,.03,1.3,0) for i in range(22)];k.extincteur('rouge','noir',-14.05,1.0,-84.4,(-1,0,0))
    for z in(-94.2,-92.8,-91.4,-90.0): k.boite('gris',-39.65,1.2,z,.7,2.4,1.36,.015);[k.boite(str(rg.choice(['bord','bleu','noir','kraft','gris'])),-39.29,.3+i*.29,z-.6+j*.092,.03,.22,.08,.004) for i in range(8) for j in range(14) if rg.random()<.86]
    image(k,'scelle',(-26.8,3.75,-82.17),(0,0,-1),3.6,.7,alpha=True,d=.01)
    # module de décryptage dans son berceau : coque d'acier, poignée, barrette de voyants, connecteurs
    piece(k,('grisc','noir','ledb','laiton','acier','laquer'),'module');M_='@module';k.boite('grisc'+M_,-18.75,1.165,-85.55,.29,.092,.20,.014);k.boite('noir'+M_,-18.75,1.212,-85.55,.21,.010,.13,.004);k.boite('ledb'+M_,-18.75,1.218,-85.515,.15,.004,.012,0);k.boite('laquer'+M_,-18.75,1.218,-85.575,.15,.004,.030,0)
    for e in(-1,1): k.boite('acier'+M_,-18.75+e*.152,1.165,-85.55,.012,.060,.15,.004);k.cyl('acier'+M_,(-18.75+e*.09,1.165,-85.448),(-18.75+e*.09,1.165,-85.425),.010,n=10)
    k.cyl('acier'+M_,(-18.85,1.165,-85.428),(-18.65,1.165,-85.428),.008,n=10);[k.boite('laiton'+M_,-18.85+i*.022,1.150,-85.653,.012,.020,.008,0) for i in range(10)]
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('granit',0,-.06,-88,27,.12,12,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-38,-36,-32,-28,-24,-21,-17.5,-15) for y in(.5,1.7,3.2) for z in(-95,-92.4,-89.6,-86.8,-84.2)]+[(-12,1.7,-88),(-8,1.7,-88)]
def lumieres(g):
    g['nuit'](.02,(.5,.55,.8));lampes(g,.9)
    for q in geometrie.lum: lampe(g,*q[:3],.15)
