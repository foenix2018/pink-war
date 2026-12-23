from zones.bas import *
# Réserves et logistique, sas de départ vers la surface
CENTRE=(15.0,-7.2,27.6);DMAX=24;SALE=.7;MOUILLE=.0;EXPO=3.6*.85;COUPE=.7
def rack(k,x,z,w,d,h,rg):
    """palettier : échelles perforées, lisses, caisses, bacs et bidons sanglés"""
    r=R(k,x,Y,z,0)
    for e in(-1,1):
        for s in(-1,1): r.b('bleut' if 0 else 'acierb',e*(w/2-.03),h/2,s*(d/2-.03),.055,h,.055,.005,2);r.b('acierb',e*(w/2-.03),.006,s*(d/2-.03),.12,.012,.12,.002)
        for j in range(5): r.c('acierc',(e*(w/2-.03),.2+j*.5,-d/2+.03),(e*(w/2-.03),.62+j*.42,d/2-.03),.010,n=6)
    for j,y in enumerate((.14,.80,1.46,2.12)):
        [r.b('ocrel',0,y,s*(d/2-.03),w-.08,.075,.035,.004,2) for s in(-1,1)];r.b('planches' if 'planches' in k.T else 'noyer',0,y+.048,0,w-.09,.022,d-.05,.003)
        u=-w/2+.10
        while u<w/2-.30:
            t=int(rg.integers(5));L=float(rg.uniform(.30,.52));L=min(L,w/2-.06-u);H_=float(rg.uniform(.26,.46))
            if L<.24: break
            if t<2: caisse(k,*r.M(u+L/2,y+.06+H_/2,0),L-.03,H_,d*.78,0,str(rg.choice(['carton','kraft'])),'papier')
            elif t==2: r.b(str(rg.choice(['vertl','grisl','bleul'])),u+L/2,y+.06+.17,0,L-.03,.34,d*.80,.014,3);r.b('noir',u+L/2,y+.06+.345,0,L-.01,.03,d*.83,.008,2);[r.b('acierc',u+L/2+e*.08,y+.30,d*.405,.04,.06,.012,.003) for e in(-1,1)];r.b('passp',u+L/2,y+.18,d*.402,.12,.06,.003,0)
            elif t==3: [k.cyl(str(rg.choice(['bordl','bleul','ocrel'])),r.M(u+.09+i*.17,y+.06,s*.14),r.M(u+.09+i*.17,y+.36,s*.14),.075,n=20,ch=.008) for i in range(int((L-.02)/.17)) for s in(-1,1)]
            else: [mou(k,str(rg.choice(['toile','toilef','drapv'])),*r.M(u+L/2,y+.14+i*.13,0),L-.05,.14,d*.7,3,8,plis=.004,graine=abs(int(u*50))+i) for i in range(2)]
            u+=L
def reserve(k,rg):
    x0,x1=10.39,19.36;coque(k,x0,x1,('endg','briquea','endg'),'betcirc',rg,[(14.85,3.2)])
    for x in(11.3,14.9,18.55): rack(k,x,21.8,1.7,1.30,2.7,rg)
    # palette d'évacuation sanglée, marquages, transpalette
    x,z=17.6,30.4;palette_bois(k,x,Y,z,np.pi/2);palette_bois(k,x,Y,z-.55,np.pi/2) if 0 else None
    for i,(u,v,w,d,h,m) in enumerate(((-.26,-.40,.50,.66,.52,'vertl'),(.27,-.40,.50,.66,.52,'vertl'),(-.26,.36,.50,.66,.52,'grisl'),(.27,.36,.50,.66,.52,'vertl'),(-.02,-.36,.92,.62,.50,'noir'),(-.02,.34,.92,.62,.50,'vertl'))):
        y=Y+.15+(0 if i<4 else .54)+h/2;k.boite(m,x+u,y,z+v,w,h,d,.018,seg=3);k.boite('noir',x+u,y+h*.22,z+v,w+.012,.03,d+.012,.006,seg=2);k.boite('passp',x+u,y-.02,z+v+(d/2+.002)*(1 if v>0 else -1),.18,.10,.003,0);[k.boite('acierc',x+u+e*w*.3,y+h*.20,z+v+(d/2+.008)*(1 if v>0 else -1),.05,.08,.014,.003) for e in(-1,1)]
    [k.boite('ocrel',x,Y+.70,z+s,1.09,.012+1.09*0,.05,0) for s in()];[k.tuyau('ocrel',[(x-.545,Y+.16,z+s),(x-.53,Y+1.20,z+s),(x+.50,Y+1.20,z+s),(x+.545,Y+.16,z+s)],.012,6,.02,2) for s in(-.42,.40)]
    r=R(k,15.4,Y,31.3,1.45);[r.b('ocrel',e*.17,.06,.45,.15,.05,1.10,.008,2) for e in(-1,1)];r.b('ocrel',0,.18,-.16,.48,.28,.16,.014,2);r.t('ocrel',[(0,.25,-.18),(0,1.10,-.36)],.022,12);r.t('caoutn',[(-.16,1.05,-.35),(-.16,1.22,-.38),(.16,1.22,-.38),(.16,1.05,-.35)],.018,10,.05,3);[r.c('caoutn',(e*.09-.03,.08,-.16),(e*.09+.03,.08,-.16),.08,n=20) for e in(-1,1)]
    # poste de l'opérateur : pupitre d'inventaire adossé au mur est
    x=x1;k.boite('noyer',x-.32,Y+1.02,28.0,.62,.05,1.7,.012,seg=3);k.boite('noir',x-.30,Y+.50,28.0,.50,.96,1.5,.010,seg=2);ecran(k,'ecransys',x-.40,Y+1.045,27.7,-np.pi/2,.54,.32);clavier(k,x-.50,Y+1.045,27.7,-np.pi/2);k.boite('papier',x-.42,Y+1.05,28.45,.21,.010,.30,.001,ry=.1);tasse(k,x-.25,Y+1.045,28.6,'bleul',1.);k.boite('led',x-.60,Y+.985,28.0,.02,.010,1.6,0)
    lettres(k,'laiton','RÉSERVES',(14.87,Y+3.08,20.97),(0,0,1),.24,.018);cadre(k,'cartemur',(x0+.004,Y+1.95,29.0),(1,0,0),1.6,1.1,'acierb',.0,False);k.extincteur('rouge','noir',x0+.12,Y+.85,31.4,(1,0,0));interrupteur(k,(12.9,Y+1.2,ZS),(0,0,-1))
    for i,z in enumerate((26.8,27.45,28.1)): bidon(k,x0+.42,Y,z,('bleul','grisl','bordl')[i])
    for a,b in(((12.2,25.4),(17.4,25.4)),((12.2,30.8),(16.2,30.8))): k.boite('ocrel',(a[0]+b[0])/2,Y+.003,a[1],b[0]-a[0],.004,.08,0)
    [reglette(k,x,z,3.0,H-.10,'x','tubec') for x in(12.9,17.0) for z in(24.4,28.6)]
def depart(k,rg):
    x0,x1=20.34,26.58;coque(k,x0,x1,('endg','endb','briquea'),'betcirc',rg,[(23.55,2.9)],[(23.55,3.3)])
    # cadres de noyer lumineux, tapis de départ, tunnel vers la surface
    for z in(22.2,24.6,27.0,29.4,31.8):
        for e,x in((1,x0),(-1,x1)): k.boite('noyer',x+e*.09,Y+1.66,z,.18,3.32,.26,.012,seg=2);k.boite('led',x+e*.186,Y+1.60,z,.006,2.3,.05,0)
        k.boite('noyer',(x0+x1)/2,Y+3.24,z,x1-x0,.20,.26,.012,seg=2);k.boite('led',(x0+x1)/2,Y+3.136,z,x1-x0-1.0,.006,.05,0)
    tolee(k,22.4,24.6,22.2,31.4,Y+.014,rg,.10,(1.1,2.3));[danger(k,23.5+e*1.17-.06,23.5+e*1.17+.06,22.2,31.4,Y) for e in(-1,1)];sacs(k,21.1,22.0,0,3,6,rg,Y,'jute');sacs(k,20.75,23.0,np.pi/2,3,6,rg,Y,'jute');malle(k,20.85,Y,25.0,1.55);paquetage(k,20.85,Y+.36,25.0,1.5,rg);herisson(k,26.0,Y,30.6,.55);[lettres(k,'jauneu',t,(23.5,Y+.026,zz),(0,1,0),.30,.002) for t,zz in()]
    x,z=25.5,23.75;k.boite('noir',x,Y+.52,z,.80,1.0,.62,.014,seg=3);k.boite('noyer',x,Y+1.06,z,.92,.05,.78,.014,seg=3,rx=0);k.boite('noir',x,Y+1.13,z+.02,.80,.05,.56,.010,seg=2,rx=.25);image(k,'ecrancarte',(x,Y+1.165,z+.02),(0,.97,.24),.70,.46,d=.002) if 0 else None;ecran(k,'ecrancarte',x,Y+1.085,z-.12,0,.62,.36);[k.cyl(m,(x-.28+i*.14,Y+1.085,z+.24),(x-.28+i*.14,Y+1.105,z+.24),.03,n=18) for i,m in enumerate(('rouge','ledv','ambre','ledb','passp'))]
    cadre(k,'affaegis',(x0+.004,Y+1.9,25.8),(1,0,0),.8,1.14,'noir',.0,False);cadre(k,'affrefuge',(x0+.004,Y+1.9,28.2),(1,0,0),.8,1.14,'noir',.0,False);cadre(k,'cartemur',(x1-.004,Y+1.9,28.2),(-1,0,0),1.7,1.14,'acierb',.0,False)
    enseigne_(k,23.55,'SORTIE','VESPER  ·  SURFACE',20.99,1,3.4);[k.boite('neonr' if 'neonr' in k.T else 'rouge',23.55+e*1.85,Y+1.5,20.98,.03,1.9,.03,0) for e in(-1,1)]
    for z,m in((29.4,'cuirn'),): r=R(k,x1-.45,Y,26.0,-np.pi/2);banquette_(r,1.7,.44,.46,rg,m)
    cachepot(k,20.95,Y,30.7,.26,rg,.48,'terren');buisson(k,20.95,Y+.84,30.7,.32,1.15,rg,24)
    # galerie derrière la porte de sortie
    k.boite('betcirc',23.55,Y-.05,17.0,4.4,.10,7.4,0);[k.boite('briquea',23.55+e*2.1,Y+1.6,17.0,.2,3.3,7.4,0) for e in(-1,1)];k.boite('coffs',23.55,Y+3.2,17.0,4.4,.1,7.4,0);k.boite('endg',23.55,Y+1.6,13.4,4.4,3.3,.2,0);[k.boite('led',23.55+e*1.96,Y+2.6,17.0,.03,.03,6.8,0) for e in(-1,1)]
def geometrie():
    k=Kit();palette(k);refuge(k,betcirc='betonm',endg='betons',endb='betons');rg=np.random.default_rng(257);reserve(k,rg);depart(k,rg)
    F=pose(k,rg,10.39,19.36,ZN,ZS,Y)+pose(k,rg,20.34,26.58,ZN,ZS,Y);print('non modélisés',sorted({f[0] for f in F if not f[2]}));return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',18.5,Y-.05,37,18,.1,8.2,0);k.boite('coffs',18.5,H+.4,37,18,.1,8.2,0);k.boite('endg',18.5,-7.2,41.2,18,4,.1,0);return fin(k)
def observateurs(): return [(x,Y+y,z) for y in(.6,1.7,2.7) for x,z in((11.6,23.6),(14.9,23.6),(18.4,23.6),(12.0,26.6),(16.2,26.4),(18.6,26.0),(12.0,30.6),(14.6,29.2),(16.2,31.8),(22.0,22.4),(23.6,22.6),(24.6,24.8),(22.0,25.6),(23.6,27.2),(25.4,29.4),(21.8,29.6),(23.6,31.4))]+[(14.85,Y+1.7,34.6),(23.55,Y+1.7,34.6),(23.55,Y+1.7,18.6)]
def lumieres(g):
    g['nuit'](.05,(.5,.5,.6))
    for x in(12.9,17.0):
        for z in(24.4,28.6): g['surface']((x,H-.42,z),(x,Y,z),36,(1,.86,.68),2.8,.12)
    g['surface']((18.80,Y+.97,28.0),(18.6,Y,27.8),5,(1,.76,.5),.05,1.5)
    for z in(22.2,24.6,27.0,29.4,31.8):
        for e,x in((1,20.34),(-1,26.58)): g['surface']((x+e*.22,Y+1.60,z),(x+e*2,Y+1.4,z),9,(1,.80,.56),.06,2.2)
        g['surface']((23.5,Y+3.10,z),(23.5,Y,z),12,(1,.82,.60),4.8,.06)
    g['surface']((23.55,Y+2.80,21.12),(23.55,Y,21.6),8,(1,.76,.5),3.0,.04);g['surface']((23.55,Y+2.6,17.0),(23.55,Y,17.0),18,(1,.62,.42),3.4,5.0)
    for p in(14.85,23.55): g['surface']((p,Y+2.62,32.62),(p,Y,32.0),8,(1,.78,.54),2.8,.04);g['surface']((p,Y+3.5,35.4),(p,Y+1.0,33.0),24,(1,.80,.60),2.4,.5)
