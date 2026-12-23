from zones.bas import *
# Armurerie et vestiaire d'équipement
CENTRE=(-7.4,-7.2,29.0);DMAX=24;SALE=.5;MOUILLE=.0;EXPO=3.6*.85;COUPE=.7
def armurerie(k,rg):
    x0,x1=-12.66,-2.24;coque(k,x0,x1,('endg','briquea','endg'),'betcirc',rg,[(-7.45,3.21)])
    # râtelier : caisson noir rétroéclairé, fond de lattes, tablettes de cuir ; les armes du jeu y sont accrochées
    x,w=-7.4,7.46;k.boite('noir',x,Y+1.34,21.13,w,2.68,.10,.008,seg=2);lattis(k,x-w/2+.06,x+w/2-.06,21.19,-1,1.05,2.60);k.boite('noir',x,Y+2.66,21.55,w,.05,.94,.010,seg=2);k.boite('led',x,Y+2.63,21.96,w-.2,.010,.03,0);[k.boite('noir',x+e*(w/2-.02),Y+1.34,21.55,.05,2.68,.94,.010,seg=2) for e in(-1,1)]
    for u in(-8.72,-6.38): k.boite('noir',u,Y+1.86,21.55,.05,1.66,.90,.008,seg=2);k.boite('led',u+.028,Y+1.86,21.94,.006,1.5,.012,0);k.boite('led',u-.028,Y+1.86,21.94,.006,1.5,.012,0)
    k.boite('noyer',x,Y+1.00,21.58,w,.06,.98,.012,seg=3)
    for i in range(8):
        u=x-w/2+.47+i*.932
        for j in range(3): k.boite('acierb',u,Y+.17+j*.29,21.60,.90,.275,.86,.008,seg=2);k.boite('noyerf',u,Y+.17+j*.29,22.035,.86,.235,.016,.006,seg=2);k.boite('laiton',u,Y+.22+j*.29,22.048,.22,.014,.018,.004,seg=2);k.boite('passp',u-.32,Y+.22+j*.29,22.045,.10,.035,.003,0)
    for u,y in((-10.28,-7.62),(-7.58,-7.68),(-4.95,-7.64)): k.boite('noir',u,y-.02,21.72,1.15,.03,.50,.008,seg=2);k.boite('cuirn',u,y,21.74,1.10,.012,.44,.004,seg=2)
    for u in(-10.28,-7.58,-4.95): [munitions(k,u-.42+i*.33,Y+1.03,21.62,float(rg.normal(0,.06)),('vertl','grisl','noir')[i%3],('ocret','roset','bleuc')[i%3]) for i in range(3)];[chargeur(k,u-.3+i*.11,Y+1.03,21.86,float(rg.normal(0,.1))) for i in range(6)]
    [k.boite('acierc',u+e*.30,Y+2.28,21.50,.03,.24,.60,.005,seg=2) for u in(-10.28,-7.58,-4.95) for e in(-1,1)];[k.cyl('noir',(u-.5+i*.2,Y+2.26,21.60),(u-.5+i*.2,Y+2.42,21.60),.045,n=18) for u in(-10.28,-4.95) for i in range(6)]
    lettres(k,'laiton','ARMURERIE',(x,Y+2.96,20.97),(0,0,1),.26,.018)
    # comptoir de préparation
    x,z=-7.4,26.65;k.boite('noyer',x,Y+1.00,z,5.44,.065,1.42,.014,seg=3);k.boite('noir',x,Y+.52,z,5.10,.90,1.10,.010,seg=2);k.boite('acierb',x,Y+.05,z,5.0,.10,1.0,.006)
    for e in(-1,1):
        for i in range(6):
            for j in range(3): u=x-2.12+i*.848;k.boite('acierb',u,Y+.24+j*.27,z+e*.560,.82,.25,.018,.006,seg=2);k.boite('laiton',u,Y+.30+j*.27,z+e*.574,.30,.014,.016,.004,seg=2)
    k.boite('led',x,Y+.958,z+.70,5.2,.010,.02,0);k.boite('led',x,Y+.958,z-.70,5.2,.010,.02,0)
    y=Y+1.034;k.boite('caoutn',x-.2,y+.002,z,2.6,.006,.86,.002);valise(k,x-1.95,y,z+.12,.1,rg,'noir',True);valise(k,x+1.9,y,z-.30,-.15,rg,'vertl');etau(k,x+2.40,y,z+.42);[munitions(k,x+1.35+i*.32,y,z+.42,float(rg.normal(0,.1))) for i in range(3)];[chargeur(k,x-.9+i*.10,y+.005,z-.30,float(rg.normal(0,.06))) for i in range(9)]
    r=R(k,x+.25,y+.005,z+.05,.12);r.c('noir',(-.30,.03,0),(.32,.03,0),.018,n=14);r.c('acierc',(.32,.03,0),(.42,.03,0),.011,n=12);r.b('noir',-.22,.025,.16,.26,.045,.05,.006,2);r.b('noyerf',-.42,.022,.12,.24,.04,.09,.012,3);[r.c('acierc',(-.1+i*.05,.002,.26),(-.1+i*.05,.012,.26),.008,n=8) for i in range(6)];r.b('laineb' if 'laineb' in k.T else 'lainec',.24,.006,.24,.24,.012,.16,.004)
    [k.cyl(m,(x+.95+i*.09,y,z-.42),(x+.95+i*.09,y+.15,z-.42),.026,n=16) for i,m in enumerate(('bordl','ocrel','bleul'))];lampebureau(k,x-.75,y,z+.45,2.8);tasse(k,x+.72,y,z+.38,'bordl',.5)
    tapis(k,x,29.4,3.6,1.7,'bordt','lainef',('lainec','ocrel'),Y,0,rg)
    for i,u in enumerate((-9.4,-7.4,-5.4)): suspension(k,u,Y+2.15,z,H,'noir',.24)
    # mur est : établi d'entretien ; mur ouest : plan, panneau de consignes
    r=R(k,x1-.36,Y,28.6,-np.pi/2);etabli_(r,2.6,.66,.95,rg,1);k.boite('acierb',x1-.03,Y+1.75,28.6,.03,1.0,2.6,.006);[k.boite('acierc',x1-.055,Y+1.75+.32*(j-1),28.6-1.1+i*.22,.03,.20-.05*(i%3),.028,.006,seg=2) for i in range(11) for j in range(3)]
    cadre(k,'cartemur',(x0+.004,Y+1.9,28.6),(1,0,0),1.7,1.15,'acierb',.0,False);cadre(k,'affaegis',(x0+.004,Y+1.95,30.4),(1,0,0),.7,1.0,'noir',.0,False);k.extincteur('rouge','noir',x0+.12,Y+.85,31.7,(1,0,0));interrupteur(k,(-5.55,Y+1.2,ZS),(0,0,-1))
    for z,m in((25.6,'cuirn'),): banquette_(R(k,x0+.28,Y,z,np.pi/2),1.7,.48,.46,rg,m)
    cachepot(k,-3.0,Y,31.9,.28,rg,.5,'terren');buisson(k,-3.0,Y+.88,31.9,.36,1.25,rg,26)
def vestiaire(k,rg):
    x0,x1=-1.16,9.36;coque(k,x0,x1,('endc','endb','endc'),'bois',rg,[(4.15,3.18)])
    for i,(x,c) in enumerate(((1.25,('noir','roset')),(4.2,('bleut','noir')),(7.15,('grisf' if 'grisf' in k.T else 'charp','bordt')))): casier(k,x,21.65,1.8,.72,2.65,rg,c);cadre(k,('gab1','aegis','car14')[i],(x,Y+3.02,20.945),(0,0,1),.66,(.19,.147,.19)[i],'laiton',.0,False)
    for a,b in((-1.10,.30),(2.20,3.25),(5.15,6.20),(8.10,9.30)): lattis(k,a,b,20.94,-1,1.1,2.95)
    # comptoir de préparation des tenues
    x,z=4.2,26.65;k.boite('noyer',x,Y+.905,z,5.0,.06,1.22,.014,seg=3);[k.boite('noir',x+e*1.62,Y+.46,z,1.55,.84,1.02,.010,seg=2) for e in(-1,1)];k.boite('noyerf',x,Y+.16,z,1.7,.05,.98,.008,seg=2);k.boite('led',x,Y+.866,z+.60,4.8,.010,.02,0)
    for e in(-1,1):
        for s in(-1,1): [k.boite('noyerf',x+s*1.62,Y+.21+j*.25,z+e*.518,1.48,.225,.018,.006,seg=2) or k.boite('laiton',x+s*1.62,Y+.25+j*.25,z+e*.532,.34,.014,.016,.004,seg=2) for j in range(3)]
    y=Y+.937;[mou(k,m,x-1.9+i*.55,y+.05+.0*i,z-.12,.42,.10,.32,3.2,8,ry=float(rg.normal(0,.08)),plis=.002,graine=i) for i,m in enumerate(('bleut','noir' if 0 else 'laine','bordt','lainef'))];[mou(k,m,x-1.9+i*.55,y+.145,z-.12,.40,.09,.30,3.2,8,ry=float(rg.normal(0,.08)),plis=.002,graine=i+9) for i,m in enumerate(('lainec','bleut','roset','laine'))]
    for i,c in enumerate(('noir','bleul')): u=x+.65+i*.55;k.cyl('noyerf',(u,y,z),(u,y+.03,z),.13,n=26,ch=.006);k.cyl(c,(u,y+.03,z),(u,y+.20,z),.125,.120,n=28);k.cyl(c,(u,y+.20,z),(u,y+.29,z),.120,.050,n=28);k.boite('noir',u,y+.15,z+.10,.19,.085,.06,.02,seg=2);k.boite('led' if i else 'neonr' if 'neonr' in k.T else 'led',u,y+.095,z+.128,.12,.006,.006,0)
    etau(k,x+2.2,y,z-.32);[k.cyl(m,(x+1.7+i*.10,y,z+.36),(x+1.7+i*.10,y+.13,z+.36),.032,n=16) for i,m in enumerate(('ocrel','bordl','bleul','passp'))];lampebureau(k,x-2.2,y,z+.35,2.2);k.boite('papier',x-.1,y+.004,z+.36,.42,.006,.30,.001,ry=.1)
    # bancs, miroir, tapis
    for u in(2.1,6.3): [k.boite('noyer',u,Y+.44,24.35+j*.12,2.0,.036,.105,.010,seg=2) for j in range(-1,2)];[k.tuyau('acierb',[(u+e*.8,Y+.02,24.16),(u+e*.8,Y+.41,24.16),(u+e*.8,Y+.41,24.54),(u+e*.8,Y+.02,24.54)],.016,8,.04,3) for e in(-1,1)]
    tapis(k,4.2,29.5,3.8,1.8,'bleut','lainef',('ocrel','lainec'),Y,0,rg)
    k.boite('noyer',x0+.03,Y+1.25,29.0,.06,2.2,1.5,.012,seg=2);k.boite('miroir' if 'miroir' in k.T else 'verref',x0+.064,Y+1.25,29.0,.006,2.04,1.34,0);[k.boite('led',x0+.07,Y+1.25,29.0+e*.72,.012,2.0,.012,0) for e in(-1,1)]
    lattisx(k,x1-.03,27.2,31.6,-1,1.1,2.95);[cadre(k,n,(x1-.075,Y+1.95,zz),(-1,0,0),.95,.68,'noir',.05) for n,zz in(('photo0',28.3),('photo2',29.5),('photo3',30.7))]
    for u in(2.4,4.2,6.0): suspension(k,u,Y+2.15,z,H,'bordl' if 'bordl' in k.T else 'noir',.22)
    cachepot(k,-.5,Y,31.9,.28,rg,.5,'terrec');buisson(k,-.5,Y+.88,31.9,.36,1.25,rg,26);k.extincteur('rouge','noir',6.2,Y+.85,ZS,(0,0,-1));interrupteur(k,(2.2,Y+1.2,ZS),(0,0,-1))
def campagne(k,rg):
    # réserves de combat : sacs de sable à l'entrée, malles empilées, paquetages prêts, consignes
    sacs(k,-10.6,32.05,0,3,5,rg,Y,'jute');sacs(k,-4.6,32.05,0,2,5,rg,Y,'jute')
    for x,z,a,h,m in((-12.35,30.6,1.57,0,'kaki'),(-12.35,30.6,1.62,.35,'sable'),(-12.35,29.6,1.52,0,'vertm'),(-12.35,29.6,1.60,.35,'kaki'),(-12.35,29.6,1.55,.70,'sable')): malle(k,x,Y+h,z,a,.80,.34,.46,m)
    affiche(k,'garde',-11.9,Y+1.95,ZS,-1,1.15,.79);affiche(k,'consignes',-3.4,Y+1.75,ZS,-1,.62,.87);affiche(k,'consignes',-.55,Y+1.75,ZS,-1,.62,.87)
    [paquetage(k,x,Y,32.25,3.1+.1*i,rg) for i,x in enumerate((6.9,7.6,8.3))];jerrycan(k,-2.6,Y,31.0,1.5);jerrycan(k,-2.6,Y,30.75,1.6,'sable')
def geometrie():
    k=Kit();palette(k);refuge(k,betcirc='betonm',endg='betons',endb='betons');rg=np.random.default_rng(251);armurerie(k,rg);vestiaire(k,rg);campagne(k,rg)
    F=pose(k,rg,-12.66,-2.24,ZN,ZS,Y)+pose(k,rg,-1.16,9.36,ZN,ZS,Y);print('non modélisés',sorted({f[0] for f in F if not f[2]}));return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',-1.5,Y-.05,37,26,.1,8.2,0);k.boite('coffs',-1.5,H+.4,37,26,.1,8.2,0);k.boite('endg',-1.5,-7.2,41.2,26,4,.1,0);return fin(k)
def observateurs(): return [(x+u,Y+y,z) for y in(.6,1.7,2.7) for x in(-12.6,-1.1) for u,z in((1.6,23.4),(5.2,23.2),(8.8,23.6),(1.3,26.6),(9.4,26.6),(2.2,29.4),(5.2,30.6),(8.4,29.6),(5.2,28.6))]+[(-7.45,Y+1.7,34.6),(4.15,Y+1.7,34.6)]
def lumieres(g):
    g['nuit'](.05,(.5,.5,.6));z=26.65
    for u in(-9.4,-7.4,-5.4): lampe(g,(u,Y+2.12,z),24,(1,.74,.46),.07)
    for u in(2.4,4.2,6.0): lampe(g,(u,Y+2.12,z),24,(1,.74,.46),.07)
    g['surface']((-7.4,Y+2.61,21.98),(-7.4,Y+1.4,21.4),34,(1,.84,.64),7.0,.05)
    for x in(1.25,4.2,7.15): g['surface']((x,Y+2.19,21.96),(x,Y+1.,21.5),9,(1,.86,.68),1.6,.04);g['surface']((x,Y+2.60,21.96),(x,Y+2.3,21.6),4,(1,.86,.68),1.6,.04)
    for x in(-10.2,-4.7,1.2,7.2):
        for zz in(24.0,29.6): g['surface']((x,H-.22,zz),(x,Y,zz),26,(1,.86,.68),2.2,.14)
    for p in(-7.45,4.15): g['surface']((p,Y+2.62,32.62),(p,Y,32.0),8,(1,.78,.54),3.0,.04);g['surface']((p,Y+3.5,35.4),(p,Y+1.0,33.0),24,(1,.80,.60),2.4,.5)
    lampe(g,(-8.05,Y+1.45,z+.35),5,(1,.76,.48),.05);lampe(g,(2.0,Y+1.35,z+.25),5,(1,.76,.48),.05);g['surface']((-1.06,Y+1.25,29.0),(1,Y+1.2,29.0),6,(1,.86,.70),.04,1.3)
