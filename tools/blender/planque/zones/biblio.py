from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Bibliothèque du refuge : grands rayonnages de noyer, tables de lecture, vitrines sur la rue (niveau 0)
CENTRE=(18.6,1.7,20.9);DMAX=22;SALE=.45;MOUILLE=.0;EXPO=3.0;COUPE=.7
Y=0.;H=3.88;X0=10.64;X1=26.61;Z0=17.14;Z1=24.71
FEN=((11.7,16.0),(21.0,25.6))
# Chaises de la table de lecture : dossier côté vitrine, assise vers les livres.
TOURNE=[(x,20.81,-.003,1.0,0.,.25,.29) for x in(14.27,15.73)]
def lampebanquier(k,x,y,z,ry):
    M=repere(x,y,z,ry);k.cyl('laiton',M(0,0,0),M(0,.018,0),.085,n=26,ch=.004);k.cyl('laiton',M(0,.018,0),M(0,.30,0),.009,n=12);k.cyl('vertl',M(-.15,.335,.03),M(.15,.335,.03),.062,n=22,ch=.012);k.cyl('chaud',M(-.13,.305,.045),M(.13,.305,.045),.030,n=14);[k.cyl('laiton',M(e*.150,.335,.03),M(e*.160,.335,.03),.034,n=16) for e in(-1,1)]
def geometrie():
    k=Kit();palette(k);abri(k,'gris');rg=np.random.default_rng(163)
    k.boite('coffs',(X0+X1)/2,H+.05,(Z0+Z1)/2,X1-X0,.10,Z1-Z0,0);lames(k,X0,X1,Z0,Z1,rg)
    mur(k,'endc',(X0,17.0),(X1,17.0),Y,H,.28,[(17.0-X0,20.0-X0,0,2.65)]+[(a-X0,b-X0,.95,2.55) for a,b in FEN]);mur(k,'endb',(10.50,17.0),(10.50,24.85),Y,H,.28,[]);mur(k,'endb',(26.75,17.0),(26.75,24.85),Y,H,.28,[]);mur(k,'briquea',(X0,24.85),(X1,24.85),Y,H,.28,[])
    for x,e in((17.0,1),(20.0,-1)): k.boite('acierb',x-e*.004,1.325,17.0,.06,2.65,.30,.006)
    k.boite('acierb',18.5,2.68,17.0,3.1,.07,.30,.006);[k.boite('led',18.5,2.638,17.0+e*.154,2.8,.014,.006,0) for e in(-1,1)];k.boite('acierc',18.5,.003,17.0,3.0,.008,.30,.001)
    poutres(k,X0,X1,(18.6,21.0,23.4),H);soubassement(k,X0,X1,Z0,Z1,Y,[('n',16.96,20.04)])
    for a,b in((17.25,18.45),(18.75,20.85),(21.15,23.25)): [lattes(k,u,v,a,b,H-.10,'x') for u,v in((11.0,14.6),(22.6,26.2))]
    # vitrines sur la rue : châssis d'acier, tablette de noyer, livres présentés de face, plantes
    for a,b in FEN:
        m=(a+b)/2;n=3
        for z in(16.87,17.13): [k.boite('acierb',m,y,z,b-a+.08,.06,.05,.004) for y in(.95,2.55)];[k.boite('acierb',x,1.75,z,.05,1.66,.05,.004) for x in(a,b)]
        [k.boite('acierb',a+(b-a)*j/n,1.75,17.0,.035,1.6,.05,.004) for j in range(1,n)];k.boite('verref',m,1.75,17.0,b-a,1.6,.008,0);k.boite('noyer',m,.975,17.22,b-a+.16,.035,.30,.006,seg=2)
        for j in range(9):
            x=a+.35+j*(b-a-.7)/8
            if j%3==1: k.cyl(('terrec','bleul','ocrel')[j//3],(x,.994,17.22),(x,1.09,17.22),.045,.058,n=20);buisson(k,x,1.14,17.22,.09,.22,rg,13)
            else: k.boite(('bordl','bleul','vertl','ocrel')[j%4],x,1.135,17.22,.19,.27,.030,.003,rx=-.16);k.boite('papier',x,1.18,17.238,.12,.05,.002,0,rx=-.16)
        k.boite('noyer',m,2.72,17.21,b-a+.3,.17,.20,.008,seg=2);k.boite('led',m,2.63,17.25,b-a,.010,.012,0);[liane(k,a+.2+i*(b-a-.4)/7,2.78,17.25,float(rg.uniform(.25,.65)),rg) for i in range(8)]
    # mur du fond : six bibliothèques de noyer éclairées, rail et échelle de bibliothécaire
    C=[c for c in PLAN['colliders'] if (c.get('id') or '').startswith('archives-biblio-')]
    for i,c in enumerate(C):
        x,z=c['x'],c['z'];rayonnage(k,x,z,np.pi,2*c['hx'],2*c['hz'],2.58,rg,6,'noyer','noyerf',[['livres'],['livres','livres','boites','livres','livres','objets'],['livres','objets','livres','livres','boites','livres']][i%3] if i%3 else 'livres',Y)
        k.boite('noyer',x,2.62,z-.01,2*c['hx']+.06,.08,2*c['hz']+.04,.010,seg=2);k.boite('led',x,2.575,z-c['hz']-.004,2*c['hx']-.12,.010,.012,0);k.boite('noyerf',x,.035,z,2*c['hx']-.04,.07,2*c['hz']-.04,.004)
        k.boite('laiton',x,2.36,z-c['hz']-.012,.30,.085,.010,.003);k.boite('noir',x,2.36,z-c['hz']-.0175,.27,.060,.002,0)
        k.boite('noyer',x,3.02,Z1-.03,2*c['hx'],.62,.05,.008,seg=2);cadre(k,('photo2','cartemur','photo4','affaegis','photo0','photo3')[i],(x,3.05,Z1-.058),(0,0,-1),.78 if i%2==0 else .50,.50,'noyerf',.03)
    k.cyl('laiton',(11.0,2.30,23.66),(25.8,2.30,23.66),.013,n=14);[k.boite('laiton',float(x),2.30,23.70,.03,.05,.09,.006) for x in np.arange(11.2,25.8,2.42)]
    xe=20.98
    for e in(-1,1): k.poutre('chene',(xe+e*.21,.05,23.34),(xe+e*.21,2.42,23.62),.05,.028) if hasattr(k,'poutre') else k.tuyau('chene',[(xe+e*.21,.05,23.34),(xe+e*.21,2.42,23.62)],.020,12);k.cyl('noir',(xe+e*.21-.014,.045,23.33),(xe+e*.21+.014,.045,23.33),.045,n=20);k.tuyau('laiton',[(xe+e*.21,2.36,23.61),(xe+e*.21,2.37,23.66)],.012,8)
    for j in range(8): y=.26+j*.28;k.cyl('chene',(xe-.21,y,23.34+.28*y/2.37),(xe+.21,y,23.34+.28*y/2.37),.015,n=12)
    # table de lecture
    tapis(k,15.0,21.5,4.4,2.7,'vertl' if 0 else 'bordt','lainef',('lainec','ocrel'),Y,0,rg)
    x,z=15.0,21.80;k.boite('noyer',x,.792,z,3.0,.055,1.04,.014,seg=3);k.boite('noyerf',x,.70,z,2.7,.11,.80,.006);[k.boite('noyerf',x+u,.36,z+v,.085,.72,.085,.012,seg=2) for u in(-1.36,1.36) for v in(-.40,.40)];[k.boite('noyerf',x+u,.16,z,.05,.05,.80,.008) for u in(-1.36,1.36)];k.boite('noyerf',x,.16,z,2.7,.05,.05,.008)
    y=.8205;[lampebanquier(k,x+u,y,z+.24,np.pi) for u in(-.78,.78)]
    for i,(u,v,r) in enumerate(((-.72,-.20,.06),(.75,-.18,-.10))): k.boite(('bordl','vertl')[i],x+u,y+.008,z+v,.50,.016,.34,.004,ry=r);c,s=np.cos(r),np.sin(r);[k.boite('papier',x+u+e*.118*c,y+.024,z+v-e*.118*s,.232,.018,.31,.004,ry=r) for e in(-1,1)];[plan(k,f'livre{j}',x+u+e*.118*c,y+.0342,z+v-e*.118*s,.21,.29,r) for j,e in enumerate((-1,1))]
    [k.boite(m,x-.02+.01*i,y+.018+i*.036,z+.10,.26,.034,.35,.003,ry=.09*i-.1) for i,m in enumerate(('bleul','kraft','ocrel','bordl'))];tasse(k,x+1.22,y,z-.10,'bleul',.6);tasse(k,x-1.22,y,z+.12,'ocrel',2.6);k.boite('papier',x+.16,y+.003,z-.26,.21,.004,.29,.001,ry=.2);k.cyl('noir',(x+.10,y+.011,z-.24),(x+.22,y+.011,z-.32),.004,n=6)
    for c in('archives-reader-west','archives-reader-east'): q=next(q for q in PLAN['colliders'] if q.get('id')==c);chaise(k,q['x'],q['z'],0,'noyerf','bordt',Y)
    # bureau du catalogue : poste de recherche, fichier de bois, globe
    x,z=23.0,21.25;k.boite('noyer',x,.872,z,2.8,.055,1.04,.014,seg=3);k.boite('noyerf',x,.46,z-.42,2.6,.78,.03,.005);[k.boite('noyer',x+e*1.16,.43,z+.02,.42,.82,.90,.010,seg=2) for e in(-1,1)]
    for e in(-1,1):
        for j in range(4): k.boite('noyerf',x+e*1.16,.16+j*.195,z+.476,.37,.175,.014,.004,seg=2);k.boite('laiton',x+e*1.16,.17+j*.195,z+.490,.10,.030,.012,.003);k.boite('papier',x+e*1.16,.205+j*.195,z+.4845,.09,.024,.002,0)
    [k.boite('chene',float(u),.46,z-.44,.050,.74,.020,.004) for u in np.arange(x-1.26,x+1.28,.085)];k.boite('led',x,.835,z-.445,2.5,.010,.012,0)
    y=.9005;ecran(k,'ecranarch',x-.35,y,z-.14,.10,.60,.35);ecran(k,'ecransys',x+.34,y,z-.12,-.12,.60,.35);clavier(k,x-.02,y,z+.24,0);lampebanquier(k,x+1.12,y,z-.02,.4);tasse(k,x+.52,y,z+.24,'bordl',1.)
    k.cyl('noyerf',(x-1.12,y,z-.12),(x-1.12,y+.03,z-.12),.095,n=28,ch=.006);k.cyl('laiton',(x-1.12,y+.03,z-.12),(x-1.12,y+.08,z-.12),.012,n=12);mou(k,'bleul',x-1.12,y+.215,z-.12,.27,.27,.27,2,18);[mou(k,'vertl',x-1.12+a,y+.215+b,z-.12+c,.11,.13,.07,2.2,8) for a,b,c in((.05,.05,.105),(-.08,-.02,.09),(.09,-.05,-.08))];k.tuyau('laiton',[(x-1.12+.15*np.sin(a),y+.215-.15*np.cos(a),z-.12) for a in np.linspace(0,np.pi,13)],.006,8,.01,2)
    [k.boite(m,x+.86,y+.016+i*.032,z+.26,.25,.030,.33,.003,ry=.07*i) for i,m in enumerate(('kraft','bordl','bleul'))];q=next(q for q in PLAN['colliders'] if q.get('id')=='archives-index-seat');chaisebureau(R(k,q['x'],Y,q['z'],np.pi),rg,'bordt')
    pose(k,rg,X0,X1,Z0,Z1,Y,faces={'rayonnage':'e','retours':'n','culture':'o','banquette':'o'})
    # coin lecture est : tapis, lampadaire, coussins sur la banquette ; plantes hautes dans les angles
    tapis(k,25.0,18.55,1.9,2.3,'bleut','lainef',('lainec','ocrel'),Y,.0,rg);lampadaire(k,26.25,19.52,(25.4,.7,18.7),1.92,'noir','chaud',Y);[coussin(k,m,26.12,.72,zz,.40,.34,.13,ry=-np.pi/2+a,rx=-.25,passepoil='noir',graine=i) for i,(m,zz,a) in enumerate((('bordt',18.05,.1),('ocrel',19.05,-.15)))]
    for x_,z_ in((11.05,17.75),(11.0,23.2),(16.6,17.55),(20.45,17.55)): cachepot(k,x_,Y,z_,.25,rg,.46,'terrec');buisson(k,x_,.78,z_,.34,1.30,rg,26)
    cadre(k,'affrefuge',(X0+.004,1.85,19.3),(1,0,0),.70,1.0,'noir',.0,False);[cadre(k,n,(X0+.004,1.80,zz),(1,0,0),1.0,.72,'noyerf',.05) for n,zz in(('photo1',18.2),)];cadre(k,'tableau',(X1-.004,1.85,22.95),(-1,0,0),1.5,.88,'noyerf',.03)
    for x_ in(14.2,15.8,22.3,23.7): suspension(k,x_,2.28,21.6 if x_<20 else 21.2,H,'noir',.24)
    k.gaine('galva',(X0+.1,H-.32,19.9),(X1-.1,H-.32,19.9),.17,1.8,'acier');k.extincteur('rouge','noir',20.32,.85,Z0,(0,0,1));interrupteur(k,(16.72,1.2,Z0),(0,0,1))
    for x_ in(13.0,18.5,24.0): reglette(k,x_,18.25,2.0,H,'x','tubec')
    garnir(k,rg,10.64,26.61,17.14,24.71,Y,7);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',18.6,-.05,14.3,18,.1,5.2,0);k.boite('coffs',18.6,5.2,14.3,18,.1,6,0);k.boite('led',18.5,4.2,14.2,9,.05,.05,0);return fin(k)
def observateurs(): return [(x,y,z) for y in(.6,1.7,2.7) for x in(11.4,13.2,16.6,18.6,20.6,22.2,24.6) for z in(18.0,19.4,20.2,22.9)]+[(12.6,1.7,22.8),(25.2,1.7,22.8),(18.5,1.7,15.6),(13.5,1.7,15.2),(23.4,1.7,15.2)]
def lumieres(g):
    g['nuit'](.05,(.5,.5,.6))
    for x,z in((14.2,21.6),(15.8,21.6),(22.3,21.2),(23.7,21.2)): lampe(g,(x,2.26,z),24,(1,.74,.44),.07)
    for x in(14.22,15.78): lampe(g,(x,1.10,22.0),2.4,(1,.80,.50),.05)
    lampe(g,(24.10,1.18,21.25),2.4,(1,.80,.50),.05);lampe(g,(25.95,1.72,19.1),13,(1,.74,.44),.07)
    for i in range(6): x=(12.0,14.4,17.0,19.65,22.3,24.8)[i];g['surface']((x,2.57,23.70),(x,.4,23.95),9,(1,.80,.55),1.8,.04)
    for a,b in FEN: g['surface'](((a+b)/2,2.62,17.27),((a+b)/2,1.0,17.6),8,(1,.76,.5),b-a,.03);g['surface'](((a+b)/2,1.75,16.6),((a+b)/2,1.2,19),12,(1,.82,.64),b-a,1.4)
    for x in(13.0,18.5,24.0): g['surface']((x,H-.30,18.25),(x,0,18.25),24,(1,.88,.70),1.9,.12)
    g['surface']((18.5,3.4,14.8),(18.5,1.2,17.6),22,(1,.80,.60),2.8,.5)
