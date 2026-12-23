from zones.halle import *
# lampe centrale du râtelier : elle masquait le titre de l'écran de séance, on la retire à l'emballage
RETIRE=[(-.25,2.98,33.6,.25,3.52,35.25)]
# Pas de tir, armurerie et coin des soldats : z 17,4 → 35,86
PLAN=(.24,1.1);DENS=lambda c:.45 if c[1]>4.2 else .8 if c[1]>2.8 else 1.25 if c[1]<.05 else 1.;CENTRE=(0,1.7,26.5);DMAX=62;SALE=.85;MOUILLE=.12;EXPO=2.6;COUPE=.8;PANO=1;Z0,Z1=17.4,35.86
def coque_(k,rg):
    n,m=7,5
    for i in range(n):
        for j in range(m):
            a,b=2*LX/n,(Z1-Z0)/m;x,z=-LX+a*(i+.5),Z0+b*(j+.5);k.boite('betsolc' if (i*3+j*2)%5==0 else 'betsol',x,-.06,z,a-.010,.12,b-.010,.005)
    k.boite('jointb',0,-.079,(Z0+Z1)/2,2*LX,.10,Z1-Z0,0)
    for s in(-1,1): mur_long(k,s,17.86,Z1,rg)
    z=Z1+.14;[k.boite('betmur',(a+b)/2,(c+d)/2,z,b-a,d-c,.30,0) for a,b,c,d in((-LX,SAS[0],0,2.6),(SAS[1],LX,0,2.6),(SAS[0],SAS[1],2.06,2.6))];k.boite('betmur',0,2.66,z-.03,2*LX,.14,.38,.012);k.boite('briqh',0,4.10,z,2*LX,2.76,.24,0);k.tri('briqh',[[(-LX,EAVE-.05,Z1+.02),(0,FAITE,Z1+.02),(LX,EAVE-.05,Z1+.02)]]);k.boite('acierb',0,EAVE-.02,Z1,2*LX,.16,.12,.004)
    for zz in(34.86,28.86,22.86): ferme(k,zz);[poteau(k,s*(LX-.17),zz) for s in(-1,1)]
    couverture(k,Z0,Z1+.2,rg)
    # réseau : gaine percée côté est, chemin de câbles, tuyaux
    k.gaine('galva',(9.9,4.72,Z0),(9.9,4.72,Z1),.26,2.6,'acierb',EAVE-.1);k.chemin('galva',(-9.7,4.92,Z0),(-9.7,4.92,Z1),.34,.07,[('noir',.014),('noir',.018),('bordl',.010),('noir',.014),('ocrel',.010)],EAVE-.1,2.0)
    for i,(y,m) in enumerate(((3.02,'toler'),(3.16,'kakic'))): k.cyl(m,(-LX+.10,y,Z0),(-LX+.10,y,Z1),.040-.01*i,n=12,bouts=False);[k.boite('acier',-LX+.06,y,float(zz),.11,.10,.03,.003) for zz in np.arange(18.5,35.5,2.4)]
def ligne(k,rg):
    """ligne de feu : mur de sacs de sable, tube et tablette d'aluminium ; hauteur du jeu : 1,13 m"""
    z=19.12;sacs(k,0,z,0,55,5,rg,0.,'jute')
    for x in np.linspace(-12.6,12.6,12): k.boite('acierb',float(x),.54,z-.20,.07,1.08,.05,.004);k.boite('acier',float(x),.01,z-.20,.18,.02,.16,.002);k.boite('acierb',float(x),1.045,z-.02,.05,.05,.34,.003)
    k.boite('alub',0,1.10,z,25.5,.045,.40,.006,seg=2);k.boite('caoutn',0,1.124,z+.05,25.4,.010,.24,.002);k.boite('jaunep',0,1.10,z+.202,25.5,.040,.004,0);[k.boite('noir',float(x),1.10,z+.2035,.11,.041,.004,0,rz=.0) for x in np.arange(-12.6,12.7,.22)];k.cyl('alub',(-12.75,.90,z-.20),(12.75,.90,z-.20),.024,n=12)
    for i,x in enumerate(VOIES):
        for e in(-1,1): mou(k,'jute',x+e*.46-.25,1.19,z-.03,.42,.14,.26,2.8,8,ry=float(rg.normal(0,.10)),plis=.006,graine=i*2+e+1)
        munitions(k,x-1.45,1.13,z+.0,float(rg.normal(0,.1)),('kaki','vertm','sable')[i%3],'ocrel')
    danger(k,-12.9,12.9,20.02,20.22,0.,118)
def cloisons(k,rg):
    """boxes : plaques d'acier rapportées sur cadre, haut ajouré, sacs au pied ; 4,6 m entre deux"""
    for i,x in enumerate((-11.5,-6.9,-2.3,2.3,6.9,11.5)):
        za,zb=19.70,22.90;H=2.42
        for z in(za,(za+zb)/2,zb): k.boite('acierb',x,H/2,z,.10,H,.10,.006,seg=2);k.boite('acier',x,.012,z,.30,.024,.30,.003);[k.cyl('acier',(x+u,.02,z+v),(x+u,.05,z+v),.013,n=6) for u in(-.11,.11) for v in(-.11,.11)]
        for y in(.10,1.42,H-.03): k.boite('acierb',x,y,(za+zb)/2,.08,.07,zb-za,.005)
        for j in range(4):
            z=za+(zb-za)*(j+.5)/4
            for s in(-1,1): m=str(rg.choice(['blind','kaki','blindr','blind','vertm','contb']));h=1.30+float(rg.uniform(0,.05));k.boite(m,x+s*(.046+.004*(j%2)),.10+h/2,z,.010,h,(zb-za)/4+.03,.002);[k.cyl('acier',(x+s*.045,.10+h*a,z+b*.33),(x+s*.066,.10+h*a,z+b*.33),.014,n=6) for a in(.08,.92) for b in(-1,1)]
        for u in np.arange(za+.10,zb-.05,.10): k.cyl('acierc',(x,1.46,float(u)),(x,H-.06,float(u)),.0035,n=4,bouts=False)
        for v in np.arange(1.54,H-.08,.10): k.cyl('acierc',(x,float(v),za+.05),(x,float(v),zb-.05),.0035,n=4,bouts=False)
        k.boite('jaunep',x,1.80,zb+.054,.09,1.0,.004,0);[k.boite('noir',x,1.38+q*.2,zb+.0555,.091,.09,.004,0) for q in range(5)]
        if abs(x)<11: sacs(k,x,zb+.30,0,1,2,rg,0.,'jute')
        # crochet et casque antibruit
        s=1 if i%2 else -1;q=(x+s*.075,1.62,zb-.45);k.tuyau('acierc',[(x,1.72,q[2]),(x+s*.10,1.72,q[2]),(x+s*.10,1.76,q[2])],.006,6,.02,2);casque_(k,x+s*.10,1.70,q[2],np.pi/2,('rougep','jaunep','kaki')[i%3])
def casque_(k,x,y,z,ry,m):
    """casque antibruit pendu par son arceau"""
    q=repere(x,y,z,ry);k.tuyau('noir',[q(.078*np.sin(a),-.085+.092*np.cos(a),0) for a in np.linspace(-1.75,1.75,11)],.007,7,.02,2);[mou(k,m,*q(e*.082,-.115,0),.052,.098,.078,3,7,ry=ry) for e in(-1,1)];[mou(k,'noir',*q(e*.056,-.115,0),.026,.090,.070,3,6,ry=ry) for e in(-1,1)]
def terminal(k,x,rg):
    """pupitre de campagne : fût, bras, boîtier durci autour de l'écran du jeu (0,90 × 0,66, incliné)"""
    z,y,t=20.70,1.43,-.48;c,s=np.cos(t),np.sin(t);N=np.array([0,-s,c]);V=np.array([0,c,s]);o=np.array([x,y,z]);P=lambda u,v,n:tuple(map(float,o+np.array([u,0,0])+V*v+N*n))
    B=lambda m,u,v,n,w,h,d,b=.008,sg=2:k.boite(m,*P(u,v,n),w,h,d,b,seg=sg,rx=t)
    B('kaki',0,0,-.085,1.06,.80,.13,.022,3);[B('kaki',u,v,.004,w,h,.05,.010) for u,v,w,h in((0,.372,1.06,.068),(0,-.372,1.06,.068),(-.494,0,.072,.68),(.494,0,.072,.68))];[B('caoutn',a*.50,b*.372,.0,.13,.13,.12,.030,3) for a in(-1,1) for b in(-1,1)]
    B('kaki',0,.46,.06,1.02,.016,.17,.004,1);[B('acierc',-.36+i*.10,-.372,.034,.045,.030,.014,.005) for i in range(4)];B('ledv',.40,-.372,.032,.018,.018,.008,.002,1);B('ambre',.35,-.372,.032,.018,.018,.008,.002,1)
    k.boite('kaki',x,.56,z-.10,.46,1.02,.36,.012,seg=2);k.boite('noir',x,.04,z-.10,.60,.08,.50,.010,seg=2);[k.boite('kakic',x,.24+i*.27,z+.085,.40,.24,.012,.004,seg=2) for i in range(3)];[k.boite('acierc',x+.13,.28+i*.27,z+.096,.06,.014,.018,.003) for i in range(3)];k.boite('acierb',x,1.12,z-.12,.20,.22,.20,.010,seg=2)
    k.tuyau('caoutn',[(x-.30,1.25,z-.22),(x-.42,.80,z-.24),(x-.36,.10,z-.26),(x-.36,.015,z-.60),(x-.36,.015,z-1.2)],.013,8,.08,4);munitions(k,x+.02,.0,z+.26,.05,'vertm') if 0 else None
def commande(k,x):
    """potelet de la commande des cibles"""
    z=20.05;k.boite('acier',x,.012,z,.26,.024,.24,.003);[k.cyl('noir',(x+u,.02,z+v),(x+u,.045,z+v),.012,n=6) for u in(-.09,.09) for v in(-.08,.08)];k.cyl('jaunep',(x,.02,z-.01),(x,1.10,z-.01),.036,n=16);[k.cyl('noir',(x,h,z-.01),(x,h+.07,z-.01),.0365,n=16) for h in(.30,.56,.82)];k.boite('acierb',x,1.13,z-.012,.12,.10,.05,.006);k.tuyau('caoutn',[(x-.05,1.10,z-.03),(x-.06,.60,z-.06),(x-.05,.03,z-.07),(x-.05,.015,z-.40)],.009,7,.05,3)
def numeros(k,rg):
    """portique suspendu : numéros de voie, cloches, câbles"""
    z=19.25;k.ipe('acierb',(-12.6,4.36,z),(12.6,4.36,z),.20,.11,.010);[k.cyl('acierb',(float(x),4.45,z),(float(x),toit(x)-.05,z),.014,n=8,bouts=False) for x in np.linspace(-12.2,12.2,7)]
    for i,x in enumerate(VOIES):
        k.boite('emailv',x,3.62,z,.74,.78,.022,.030,seg=3);k.boite('emailb',x,3.62,z+.0125,.66,.70,.004,.0015);lettres(k,'noir',str(i+1),(x,3.60,z+.0145),(0,0,1),.50,.003);k.boite('rosep',x,3.905,z+.0145,.66,.10,.003,0);lettres(k,'emailb','VOIE',(x,3.905,z+.016),(0,0,1),.058,.003);[k.cyl('acierc',(x+e*.26,4.00,z),(x+e*.26,4.27,z),.009,n=6,bouts=False) for e in(-1,1)]
        lampe_ind(k,x,3.18,21.45,toit(x)-.1,('emailv','emailr','emailv','emailv','emailr')[i])
        sol_mot(k,'blancp',str(i+1),x,24.35,.95);k.boite('blancp',x,.0008,23.62,3.0,.0016,.07,0)
    cable(k,(-12.9,3.4,21.6),(12.9,3.4,21.6),.10,.011,'noir',26,6)
def tables(k,rg):
    """cinq tables de préparation : plateau d'aluminium, tréteaux de tube, chacune à son usage"""
    for i,x in enumerate(VOIES):
        z,h=26.,1.03;k.boite('alub',x,h-.02,z,2.40,.040,.79,.006,seg=2);k.boite('caoutn',x,h+.004,z,2.16,.008,.62,.002);k.boite('acierb',x,h-.075,z,2.2,.05,.62,.004)
        for e in(-1,1): k.tuyau('acierb',[(x+e*1.08,.0,z-.34),(x+e*1.08,h-.07,z-.34),(x+e*1.08,h-.07,z+.34),(x+e*1.08,.0,z+.34)],.022,10,.05,3);k.cyl('acierb',(x+e*1.08,.22,z-.34),(x+e*1.08,.22,z+.34),.018,n=10);[k.cyl('caoutn',(x+e*1.08,0,z+v),(x+e*1.08,.03,z+v),.030,n=12) for v in(-.34,.34)]
        k.boite('kakic',x,.245,z,2.12,.020,.56,.004);y=h+.009
        malle(k,x-.42,.256,z,float(rg.normal(0,.04)),.80,.34,.44,('kaki','sable','vertm','kaki','sable')[i]);(jerrycan(k,x+.40,.256,z,.1),munitions(k,x+.80,.256,z-.08,.1)) if i%2 else [munitions(k,x+.22+j*.32,.256,z+float(rg.normal(0,.03)),float(rg.normal(0,.08)),('vertm','kaki','sable')[j]) for j in range(3)]
        r=R(k,x,y,z,0)
        if i==0:   # nettoyage
            valise(k,x+.55,y,z-.06,.08,rg,'noir',True);[r.c('acierc',(-.85+j*.05,.008,-.20),(-.80+j*.05,.008,.18),.005,n=8) for j in range(4)];[r.c(m,(-.52+j*.09,0,-.20),(-.52+j*.09,.13,-.20),.030,n=16) for j,m in enumerate(('bordl','ocrel','emailb'))];r.m('toile',-.35,.018,.14,.30,.034,.22,3,8,plis=.006,graine=4)
        elif i==1: # chargeurs
            [chargeur(k,x-.95+j*.075,y,z-.12,float(rg.normal(0,.05))) for j in range(12)];munitions(k,x+.30,y,z-.14,.15);munitions(k,x+.68,y,z-.12,-.10,'sable');[r.c('laiton',(-.85+(j%9)*.030,.0,.10+(j//9)*.030),(-.85+(j%9)*.030,.048,.10+(j//9)*.030),.0065,n=8) for j in range(27)];r.b('kraft',.05,.03,.18,.20,.06,.14,.003)
        elif i==2: # poste du chef de tir : radio, plan, registre
            r.b('kaki',-.80,.11,-.10,.36,.22,.26,.014,3);r.b('noir',-.80,.13,.032,.30,.13,.006,.003);[r.c('acierc',(-.90+j*.07,.07,.03),(-.90+j*.07,.07,.052),.014,n=12) for j in range(3)];r.b('ambre',-.72,.16,.036,.10,.03,.004,0);r.c('noir',(-.66,.20,-.18),(-.60,.85,-.20),.004,n=6);plan(k,'secteurs',x+.10,y+.003,z-.02,.72,.46,.06);r.b('papier',.72,.012,.04,.24,.018,.32,.002,ry=-.1);r.b('bleul',.72,.003,.04,.27,.006,.35,.001,ry=-.1);tasse(k,x+.98,y,z-.16,'emailb',1.);casque_(k,x+.42,y+.19,z-.24,.4,'jaunep')
        elif i==3: # munitions en vrac, bandes
            malle(k,x-.55,y,z-.05,.05,.62,.24,.36,'kaki');[r.b('kraft',.10+(j%3)*.17,.035+.07*(j//3),-.16,.155,.066,.11,.003,ry=float(rg.normal(0,.05))) for j in range(6)];[(r.c('laiton',(.05+j*.026,.007,.16+.02*np.sin(j*.5)),(.05+j*.026,.007,.235+.02*np.sin(j*.5)),.0065,n=7),r.c('cuivre',(.05+j*.026,.007,.235+.02*np.sin(j*.5)),(.05+j*.026,.007,.262+.02*np.sin(j*.5)),.0055,.002,n=7)) for j in range(28)]
        else:      # établi mobile
            etau(k,x-.85,y,z+.02,0);valise(k,x+.35,y,z-.10,-.06,rg,'vertm');[(r.c('acierc',(-.45+j*.06,.010,-.02),(-.45+j*.06,.010,.14),.005,n=6),r.c(('rougep','jaunep','bleul')[j%3],(-.45+j*.06,.012,.14),(-.45+j*.06,.012,.25),.013,n=10,ch=.003)) for j in range(6)]
        tapis(k,x,22.55,1.9,1.25,y=0.,rg=rg);douilles(k,x+.5,21.6,.65,.75,46,rg);douilles(k,x+.5,21.8,.3,.3,3,rg,.028) if 0 else None
def ratelier(k,rg):
    """râtelier à dix armes : bâti de tube soudé, tôle ondulée, traverses gainées de caoutchouc, tiroirs de munitions ; cotes du jeu"""
    x0,x1,z0,z1,H=-5.975,5.975,34.55,35.25,2.95;P=.56
    for x in np.linspace(x0+.04,x1-.04,6):
        for z in(z0+.03,z1-.03): k.boite('kaki',float(x),H/2,z,.06,H,.06,.006,seg=2)
    for y in(.56,H-.03): [k.boite('kaki',0,y,z,x1-x0,.06,.06,.006,seg=2) for z in(z0+.03,z1-.03)]
    ondulee(k,(x0+.05,.60,z1-.06),(1,0,0),(0,1,0),x1-x0-.10,H-.66,rg,(0,0,-1),('galva','tole','grisc'),1.05,.10,.012);k.boite('kakic',0,H+.012,(z0+z1)/2,x1-x0+.10,.018,z1-z0+.14,.004);k.boite('kakic',0,.60,(z0+z1)/2-.02,x1-x0-.08,.022,z1-z0-.06,.004);k.boite('caoutn',0,.615,z0+.24,x1-x0-.10,.010,.40,.002)
    for y in(1.06,2.18): k.boite('acierb',0,y,z1-.13,x1-x0-.10,.07,.05,.005,seg=2);k.boite('caoutn',0,y,z1-.162,x1-x0-.12,.076,.018,.006,seg=2)
    X=[-5.04+i*1.12 for i in range(10)]
    for i,x in enumerate(X):
        for y in(1.06,2.18): [k.tuyau('acierb',[(x+e*.10,y,z1-.15),(x+e*.10,y,z1-.27),(x+e*.075,y,z1-.33)],.010,8,.02,3) for e in(-1,1)]
        if i<9: k.boite('kaki',x+.56,1.72,z1-.18,.030,2.2,.22,.004)
        k.boite('emailb',x,2.735,z0-.004,.26,.12,.008,.003);lettres(k,'noir','A%02d'%(i+1),(x,2.735,z0-.008),(0,0,-1),.070,.003)
    for i in range(8):
        for j in range(2): u=x0+.06+(i+.5)*(x1-x0-.12)/8;w=(x1-x0-.12)/8-.03;y=.15+j*.235;k.boite('kakic' if (i+j)%3 else 'sable',u,y,z0+.32,w,.215,z1-z0-.10,.006,seg=2);k.boite('acierc',u,y+.03,z0-.014+.0,w*.34,.022,.030,.005,seg=2);k.boite('ocrel',u-w*.34,y+.03,z0-.0,.10,.06,.004,0)
    # rampe d'éclairage : trois bras et cloches plates
    for x in(-4.0,0.,4.0): k.tuyau('acierb',[(x,H+.02,z1-.1),(x,H+.42,z1-.1),(x,H+.46,z0-.55)],.016,10,.14,5);k.cyl('emailv',(x,H+.34,z0-.60),(x,H+.44,z0-.56),.17,.05,n=26,bouts=False);dedans_cone(k,'interieur',(x,H+.339,z0-.60),(x,H+.439,z0-.56),.166,.046);mou(k,'ampoule',x,H+.37,z0-.585,.08,.08,.08,2.2,5)
    # cadre de l'écran de bilan du jeu (4,15 × 0,92 à y 3,67)
    y,z=3.67,35.69;[k.boite('kaki',0,y+e*.52,z,4.44,.08,.16,.010,seg=2) for e in(-1,1)];[k.boite('kaki',e*2.18,y,z,.08,1.0,.16,.010,seg=2) for e in(-1,1)];[k.boite('acierb',e*1.6,y,z+.10,.10,1.3,.06,.004) for e in(-1,1)];[None];k.tuyau('caoutn',[(2.22,3.4,z),(2.6,3.2,z+.06),(2.7,4.6,z+.08),(2.7,5.4,z+.08)],.014,8,.10,4)
SAS=(-9.68,-8.72)   # passage du portillon, d'un tableau à l'autre
def refuge_porte(k,rg):
    """porte coulissante de la halle ; portillon mobile (pièce « portillon ») ouvrant sur le sas du refuge"""
    x,z,w,h=-9.75,Z1-.03,3.3,3.25;px=x+.55;g,d_=px-.46,px+.46;k.boite('acierb',x,h+.18,z-.06,w*2-.4,.12,.10,.006)
    # vantail coulissant découpé autour du portillon
    for a,b,y0,y1 in((x-w/2,g,0,h),(d_,x+w/2,0,h),(g,d_,2.04,h)):
        k.boite('noir',(a+b)/2,(y0+y1)/2,z-.035,b-a,y1-y0,.016,0);n=max(1,round((b-a)/.55))
        for i in range(n): k.boite('vertm' if (i+(a>g))%3 else 'kaki',a+(b-a)*(i+.5)/n,(y0+y1)/2,z-.06,(b-a)/n+.004,y1-y0,.030,.003)
    k.boite('acierb',(x-w/2+g)/2,.10,z-.095,g-x+w/2,.12,.045,.005);k.boite('acierb',(d_+x+w/2)/2,.10,z-.095,x+w/2-d_,.12,.045,.005);k.boite('acierb',x,h-.10,z-.095,w,.12,.045,.005);k.boite('acierb',x,2.13,z-.095,w,.12,.045,.005)
    for e in(-1,1): k.boite('acierb',x+e*(w/2-.06),h/2,z-.095,.12,h,.045,.005);k.boite('acier',x+e*w*.36,h+.10,z-.09,.10,.30,.03,.004);k.cyl('acier',(x+e*w*.36,h+.22,z-.13),(x+e*w*.36,h+.22,z-.08),.075,n=20)
    a,b,c,d=x-w/2+.10,g-.06,.16,2.07
    for e in(-1,1): k.boite('acierb',(a+b)/2,(c+d)/2,z-.093,float(np.hypot(b-a,d-c)),.07,.035,.004,rz=e*float(np.arctan2(d-c,b-a)))
    # huisserie, seuil usé, joint
    for e in(-1,1): k.boite('acierc',px+e*.475,1.03,Z1+.07,.045,2.06,.42,.004);k.boite('caoutn',px+e*.446,1.02,Z1-.028,.014,2.0,.020,.002)
    k.boite('acierc',px,2.045,Z1+.07,.98,.045,.42,.004);k.boite('acier',px,.008,Z1+.06,.92,.016,.44,.004)
    portillon(k,px);sas(k,rg,px)
    k.boite('emailv',x,h+.62,z-.05,2.3,.44,.05,.016,seg=2);lettres(k,'emailb','REFUGE AEGIS',(x,h+.66,z-.076),(0,0,-1),.17,.004);lettres(k,'emailb','ARMES DÉCHARGÉES AVANT DE SORTIR',(x,h+.485,z-.076),(0,0,-1),.062,.004)
    k.boite('emailv',px+1.02,1.36,z-.11,.30,.42,.05,.012,seg=2);lettres(k,'emailb','RETOUR',(px+1.02,1.47,z-.137),(0,0,-1),.058,.003);lettres(k,'emailb','REFUGE',(px+1.02,1.39,z-.137),(0,0,-1),.058,.003);k.cyl('acierc',(px+1.02,1.25,z-.132),(px+1.02,1.25,z-.15),.036,n=20,ch=.004);k.boite('lune',px+1.02,1.25,z-.152,.030,.030,.004,0)
    danger(k,x-w/2,x+w/2,Z1-.62,Z1-.44,0.,16);lampe_ind(k,x,3.95,34.2,toit(x)-.1,'emailr',.24)
    affiche(k,'garde',-12.35,1.85,Z1-.005,-1,1.15,.79);affiche(k,'regles',-7.05,1.78,Z1-.005,-1,.74,1.04)
def portillon(k,px):
    """battant d'acier : tôle emboutie, traverses, hublot grillagé, béquille ; charnières côté est (x = px + 0,43)"""
    piece(k,('kaki','vertm','acierb','acierc','noir','verref','jaunep','emailb'),'portillon');q=lambda m:m+'@portillon';z=Z1-.055
    for a,b,y0,y1 in((-.43,-.10,1.36,1.70),(.26,.43,1.36,1.70),(-.43,.43,.02,1.36),(-.43,.43,1.70,1.98)): k.boite(q('kaki'),px+(a+b)/2,(y0+y1)/2,z,b-a+.001,y1-y0+.001,.040,.0)
    k.boite(q('verref'),px+.08,1.53,z,.37,.35,.008,0)
    for s in(-1,1):
        f=z+s*.024
        for y in(.12,.74,1.27,1.86): k.boite(q('acierb'),px,y,f,.82,.07,.018,.004)
        for u in(-.40,.40): k.boite(q('acierb'),px+u,1.0,f,.05,1.92,.018,.004)
        for y,hh in((1.35,.03),(1.71,.03)): k.boite(q('acierc'),px+.08,y,f,.42,hh,.022,.003)
        for u in(-.115,.275): k.boite(q('acierc'),px+u,1.53,f,.03,.38,.022,.003)
        for u in(-.03,.08,.19): k.cyl(q('acierb'),(px+u,1.36,f),(px+u,1.70,f),.006,n=8)
        k.boite(q('noir'),px-.34,1.02,f+s*.010,.05,.22,.010,.004);k.cyl(q('acierc'),(px-.34,1.05,f+s*.01),(px-.34,1.05,f+s*.065),.011,n=12);k.cyl(q('acierc'),(px-.345,1.05,f+s*.06),(px-.20,1.05,f+s*.06),.010,n=12,ch=.003)
        for i in range(5): k.boite(q('jaunep' if i%2==0 else 'noir'),px-.32+i*.16,.055,f+s*.001,.158,.05,.020,.0)
    for y in(.24,1.0,1.76): k.cyl('acierc',(px+.445,y-.06,z-.026),(px+.445,y+.06,z-.026),.013,n=12,ch=.003)
def sas(k,rg,px):
    """sas du refuge : couloir de béton de 2,4 m, patères, bac de déchargement des armes, porte étanche à volant"""
    a,b,za,zb,h=px-.72,px+.52,Z1+.29,Z1+2.65,2.28;m=(a+b)/2;zm=(za+zb)/2
    k.boite('betsol',m,-.06,(Z1+zb)/2+.02,b-a,.12,zb-Z1-.02,0);k.boite('betmur',a-.06,h/2,zm,.12,h,zb-za,0);k.boite('betmur',b+.06,h/2,zm,.12,h,zb-za,0);k.boite('betmur',m,h+.06,zm,b-a+.24,.12,zb-za,0);k.boite('betmur',m,h/2,zb+.06,b-a+.24,h,.12,0)
    for x0,x1 in((a-.12,SAS[0]),(SAS[1],b+.12)): k.boite('betmur',(x0+x1)/2,h/2,za+.01,max(.01,x1-x0),h,.02,0)
    # soubassement peint, plinthe, tapis de caoutchouc
    for x,s in((a,1),(b,-1)): k.boite('emailv',x+s*.004,.56,zm,.008,1.12,zb-za-.04,0);k.boite('emailb',x+s*.005,1.14,zm,.010,.035,zb-za-.04,0);k.boite('noir',x+s*.008,.05,zm,.016,.10,zb-za-.04,0)
    k.boite('caoutn',m,.009,zm+.05,.78,.018,1.75,.004)
    # porte étanche : dormant, plaque, nervures, volant à cinq branches
    k.boite('acierb',m,1.02,zb-.03,1.02,2.04,.06,.008,seg=2);k.boite('emailv',m,1.02,zb-.075,.86,1.88,.05,.014,seg=2)
    for y in(.30,1.74): k.boite('acierb',m,y,zb-.108,.78,.07,.02,.005)
    for e in(-1,1): k.boite('acierb',m+e*.36,1.02,zb-.108,.06,1.7,.02,.005)
    t=np.linspace(0,2*np.pi,25);k.tuyau('acierc',[(m+.17*np.cos(u),1.05+.17*np.sin(u),zb-.20) for u in t],.013,8,.01,1);k.cyl('acierc',(m,1.05,zb-.10),(m,1.05,zb-.215),.030,n=16,ch=.004)
    for i in range(5): u=i*2*np.pi/5+.3;k.cyl('acierc',(m,1.05,zb-.20),(m+.17*np.cos(u),1.05+.17*np.sin(u),zb-.20),.008,n=8)
    lettres(k,'emailb','AEGIS',(m,1.52,zb-.102),(0,0,-1),.115,.003);lettres(k,'emailb','NIVEAU 0',(m,1.40,zb-.102),(0,0,-1),.050,.003)
    # plafonnier grillagé, câble, patères et vestes, bac de déchargement
    k.mat('plafonnier','ffcf96','lueur',em=95);k.boite('acierb',m,h-.030,zm-.1,.22,.05,.96,.010,seg=2);k.boite('plafonnier',m,h-.066,zm-.1,.14,.026,.82,.004);[k.cyl('acierc',(m-.10,h-.092,zm-.1+u),(m+.10,h-.092,zm-.1+u),.004,n=6) for u in np.linspace(-.42,.42,7)];k.cyl('noir',(m,h-.012,za+.05),(m,h-.012,zm-.3),.009,n=8)
    k.boite('noyerf',a+.018,1.66,zm+.35,.030,.12,.92,.005,seg=2)
    for i,c in enumerate(('kaki','lainef','bordt')): zz=zm+.03+i*.32;k.cyl('acierc',(a+.03,1.66,zz),(a+.11,1.68,zz),.008,n=8);mou(k,c,a+.115,1.28,zz,.15,.80,.27,2.6,10,ry=float(rg.normal(0,.08)),plis=.022,graine=61+i)
    k.cyl('emailr',(b-.20,0,zb-.42),(b-.20,.62,zb-.42),.15,n=28,ch=.010);k.cyl('noir',(b-.20,.62,zb-.42),(b-.20,.63,zb-.42),.125,n=28);k.cyl('jaunep',(b-.20,.44,zb-.42),(b-.20,.50,zb-.42),.1515,n=28,bouts=False)
    affiche(k,'garde',b-.004,1.62,zm-.25,-1,.62,.42,'x')
def rechargement(k,rg):
    """atelier de rechargement adossé au mur ouest"""
    x=-LX+.02;r=R(k,x+.38,0,30.6,np.pi/2);etabli_(r,3.0,.70,.95,rg,1);y=.95
    # presses à recharger
    for u in(-.55,.15): r.b('emailr',u,y+.06,.12,.12,.10,.16,.010,2);r.t('emailr',[(u-.05,y+.10,.12),(u-.05,y+.42,.12),(u+.05,y+.42,.12),(u+.05,y+.10,.12)],.018,10,.05,4);r.c('acierc',(u,y+.10,.12),(u,y+.30,.12),.014,n=12);r.c('acierc',(u,y+.36,.12),(u,y+.48,.12),.022,n=14);r.c('acierb',(u+.05,y+.10,.16),(u+.22,y+.34,.30),.010,n=8);r.c('rougep',(u+.22,y+.34,.30),(u+.25,y+.38,.32),.022,n=12)
    [r.c('laiton',(.55+(j%8)*.030,y,-.02+(j//8)*.030),(.55+(j%8)*.030,y+.045,-.02+(j//8)*.030),.0065,n=8) for j in range(32)];[r.c(m,(1.0+j*.11,y,.0),(1.0+j*.11,y+.12,.0),.045,n=18) for j,m in enumerate(('galva','ocrel','galva'))]
    # panneau à outils
    k.boite('kaki',x+.015,1.78,30.6,.03,1.05,3.0,.006);[k.boite('acierc',x+.045,1.78+.32*(j-1),30.6-1.3+i*.23,.022,.20-.05*((i+j)%3),.030,.006,seg=2) for i in range(12) for j in range(3) if (i*3+j)%5];k.boite('acierb',x+.10,2.40,30.6,.20,.03,3.0,.004);[munitions(k,x+.12,2.415,29.4+i*.34,np.pi/2,('vertm','kaki','sable')[i%3]) for i in range(8)]
    r2=R(k,x+.40,0,26.9,np.pi/2);rayonbacs(r2,2.2,.62,2.15,rg);affiche(k,'rations',x+.004,1.75,24.7,1,.62,.87,'x')
    for i,(z,m) in enumerate(((33.2,'kaki'),(33.2,'sable'),(34.15,'vertm'))): malle(k,x+.42,(.35 if i==1 else 0),z,np.pi/2+float(rg.normal(0,.04)),.80,.34,.50,m)
    sacs(k,x+.30,23.9,np.pi/2,3,4,rg,0.,'jute')
    for i,(n,z,y,a) in enumerate((('cible1',21.9,1.72,.0),('cible2',21.05,1.68,.02),('cible4',20.2,1.74,-.01))): affiche(k,n,x+.004,y,z,1,.66,.975,'x')
    for i,(n,z,y) in enumerate((('cible3',21.4,1.70),('cible1',20.5,1.66))): affiche(k,n,LX-.004,y,z,-1,.66,.975,'x')
def feu(k,rg):
    """coin de veille : brasero, caisses pour s'asseoir, lits de camp, filet de camouflage"""
    x,z=-9.6,29.9;brasero(k,x,z,rg);filet(k,-12.6,-6.9,27.6,33.0,4.25,rg,.45,26);[k.cyl('corde',(a,4.25,b),(a,EAVE-.1,b),.006,n=5,bouts=False) for a in(-12.6,-6.9) for b in(27.6,33.0)]
    malle(k,x+1.15,0,z+.35,1.9,.80,.36,.44,'kaki');malle(k,x-.55,0,z-1.15,.4,.80,.36,.44,'sable') if 0 else None;malle(k,x+.1,0,z+1.25,.12,.80,.36,.44,'vertm');k.cyl('kaki',(x+.95,0,z-.75),(x+.95,.44,z-.75),.19,n=24,ch=.01);mou(k,'toilek',x+.95,.46,z-.75,.36,.06,.36,3,7,plis=.004,graine=2)
    tasse(k,x+1.10,.375,z+.2,'emailb',2.);tasse(k,x-.12,.375,z+1.3,'emailr' if 0 else 'galva',.5);paquetage(k,x+1.75,0,z+1.0,-2.2,rg,False);casque_t(k,x+.02,.375,z+1.22,.4);paquetage(k,-6.75,0,34.9,3.1,rg,False);lampe_ind(k,-9.9,3.62,26.6,toit(9.9)-.1,'emailv',.24)
def entrainement(k,rg):
    """sac de frappe du jeu : tatamis, banc, pneu, eau ; le portique et le sac viennent du jeu"""
    x,z=8.4,30.
    for i in range(3):
        for j in range(4): k.boite('tatami' if (i+j)%2 else 'tatamib',x-1.05+i*1.05,.011,z-1.59+j*1.06,1.04,.022,1.05,.006)
    r=R(k,LX-.36,0,27.6,-np.pi/2);banquette_(r,1.9,.44,.46,rg,'toilek');[k.boite('acierb',LX-.03,1.62,27.6,.04,.10,2.0,.004)]
    for i,z_ in enumerate((26.95,27.6,28.25)): veste(k,LX-.05,1.62,z_,(-1,0,0),('toilek','toilef','toilek')[i],'jaune' if 0 else 'kakic',None)
    for i,z_ in enumerate((31.6,32.52,33.44)):
        X=LX-.29;k.boite('kaki' if i-1 else 'vertm',X,.95,z_,.54,1.86,.90,.008,seg=2);[(k.boite('kakic',X-.276,.97,z_+e*.222,.016,1.74,.43,.005,seg=2),[k.boite('noir',X-.286,1.62+q*.045,z_+e*.222,.004,.012,.22,0) for q in range(4)],k.boite('acierc',X-.292,.98,z_+e*.05,.018,.10,.018,.004)) for e in(-1,1)]
    paquetage(k,LX-.32,1.885,32.5,-1.4,rg,False);casque_t(k,LX-.34,1.885,31.7,-1.2);casque_t(k,LX-.30,1.885,33.4,-1.8);secours(R(k,LX-.02,1.45,30.55,-np.pi/2),.46,.14,.40) if 0 else None
    pile_pneus(k,11.9,34.9,3,rg,.40,.24);pneu(k,11.2,.12,33.55,'y',.42,.24,24);citerne(k,LX-.70,0,24.9,-np.pi/2)
    k.boite('alub',8.25,1.80,Z1-.012,1.50,1.02,.024,.004);image(k,'scores',(8.25,1.80,Z1-.026),(0,0,-1),1.42,.947);k.boite('alub',8.25,1.27,Z1-.05,1.4,.02,.08,.003);k.boite('acierb',10.4,4.85,Z1-.10,1.95,.04,.04,.003);image(k,'aegis',(10.4,3.62,Z1-.06),(0,0,-1),1.75,1.35) if 0 else drapeau(k,10.4,4.83,Z1-.10,1.8,2.3)
    k.extincteur('rougep','noir',6.35,.85,Z1-.02,(0,0,-1));k.coffret('kaki','acierc',7.0,1.55,Z1,.5,.7,.18,(0,0,-1),['ledv','ambre','ledr']);k.tuyau('acierb',[(7.0,1.92,Z1-.09),(7.0,5.3,Z1-.09)],.018,8)
    lampe_ind(k,8.4,3.62,31.3,toit(8.4)-.1,'emailr',.24);lampe_ind(k,8.4,3.5,26.9,toit(8.4)-.1,'emailv',.24)
def casque_t(k,x,y,z,ry):
    q=repere(x,y,z,ry);mou(k,'kaki',*q(0,.10,0),.26,.21,.31,2.3,9,ry=ry);k.boite('noir',*q(0,.015,.0),.22,.03,.27,.010,seg=2,ry=ry);mou(k,'vertm',*q(0,.045,.13),.20,.022,.10,3,6,ry=ry)
def drapeau(k,x,y,z,w,h):
    """étendard du refuge : toile effrangée, triangle peint"""
    n,m=16,18;G=np.zeros((n+1,m+1,3));r=np.random.default_rng(6);bas=r.uniform(-.10,.02,n+1)
    for i in range(n+1):
        for j in range(m+1): t=j/m;G[i,j]=(x-w/2+w*i/n,y-t*(h+(bas[i] if j==m else 0)),z-.02-.035*t*np.sin(i*.9+t*2.)-.02*t)
    a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);cen=T.mean(1);u=(cen[:,0]-x)/(w/2);v=(y-cen[:,1])/h;tri=(v>.20)&(v<.72)&(np.abs(u)<.66*(1-(v-.20)/.52))&~((v>.28)&(v<.56)&(np.abs(u)<.40*(1-(v-.28)/.28)));from zones.roche import lisse_n
    N=lisse_n(T,60);[(k.tri(q,T[s],N[s]),k.tri(q,T[s][:,[0,2,1]]+np.array([0,0,.003]),-N[s][:,[0,2,1]])) for q,s in(('bordt',~tri),('roset',tri))]
def geometrie():
    k=Kit();matieres(k);rg=np.random.default_rng(97);coque_(k,rg);ligne(k,rg);cloisons(k,rg);[(terminal(k,x+1.45,rg),commande(k,x+.55)) for x in VOIES];numeros(k,rg);tables(k,rg);ratelier(k,rg);refuge_porte(k,rg);rechargement(k,rg);feu(k,rg);entrainement(k,rg);campement(k,rg);k.pont('ocrel','acierb','noir',-LX+.35,LX-.35,31.9,4.98);lampe_ind(k,0,4.62,29.4,toit(0)-.1,'emailv',.32);eteint(k);sol_mot(k,'jaunep','LIGNE DE FEU',-6.9,20.52,.26) if 0 else None
    return fin(k)
def contexte():
    import zones.champ as C;return C.leger()
def observateurs(): return [(float(x),y,float(z)) for y in(.5,1.7,3.0) for x in(-11.8,-8,-4,0,4,8,11.8) for z in(20.2,22.4,24.7,27.6,30.6,33.3)]+[(-9.3,y,z) for y in(.7,1.6) for z in(36.5,37.3)]   # et dans le sas, que la porte fermée cache
def campement(k,rg):
    """ce qui montre qu'on vit et qu'on s'entraîne ici : lit de camp, munitions bâchées, groupe de secours, câbles, huile"""
    lit_camp(k,-LX+.46,0,24.3,0,rg,True);jerrycan(k,-LX+1.05,0,23.5,.3,'kaki');jerrycan(k,-LX+1.05,0,23.78,.1,'sable')
    # palette de caisses de munitions sous bâche, entre le râtelier et les tables
    x,z=4.55,30.35
    for i in range(5): k.boite('alul',x-.52+i*.26,.128,z,.12,.022,.84,.003)
    for e in(-.52,0,.52): k.boite('acierb',x+e,.06,z,.09,.11,.84,.004)
    for i in range(2):
        for j in range(2): malle(k,x-.29+i*.58,.14+j*.345,z,np.pi/2+float(rg.normal(0,.03)),.80,.34,.54,('vertm','kaki','kaki','vertm')[i+2*j])
    malle(k,x-.16,.83,z+.02,.10,.80,.30,.46,'sable');munitions(k,x+.42,.83,z+.22,.5,'vertl','ocret')
    # tapis de caoutchouc devant le râtelier, passage peint, taches d'huile sous le palan
    for i in range(6): k.boite('caoutn',-4.95+i*1.98,.008,33.72,1.94,.016,.96,.004)
    for a in(-6.35,6.35): k.boite('jaunep',a,.0012,30.6,.07,.0024,6.0,0)
    for i in range(17):
        X,Z=(float(rg.uniform(-5.6,3.2)),float(rg.uniform(27.6,32.6))) if i<11 else (float(rg.uniform(6,11)),float(rg.uniform(23.6,26)));r=float(rg.uniform(.05,.30))*(1 if i%3 else 1.5);n=22;t=np.arange(n)*2*np.pi/n;q=r*(1+.16*np.sin(3*t+i)+.10*np.sin(5*t+2*i)+rg.normal(0,.03,n))
        k.tri('huile',[[(X,.0009+i*.00004,Z),(X+np.cos(t[(j+1)%n])*q[(j+1)%n],.0009+i*.00004,Z+np.sin(t[(j+1)%n])*q[(j+1)%n]*.8),(X+np.cos(t[j])*q[j],.0009+i*.00004,Z+np.sin(t[j])*q[j]*.8)] for j in range(n)])
    # passe-câbles au sol, des pupitres au mur
    for X in(-9.2,-4.6,0.,4.6,9.2): k.boite('alul',X+1.45,.012,22.99,.12,.024,3.98,.008);
    k.boite('caoutn',.6,.016,25.05,22.6,.030,.13,.012);k.boite('jaunep',.6,.0318,25.05,22.6,.0016,.018,0)
    groupe(k,LX-.75,0,24.0-1.9+.3,np.pi/2) if 0 else None
def lumieres(g):
    g['nuit'](.06,(.40,.52,.80));A=(1,.74,.46);B=(1,.80,.56)
    for x in VOIES: g['projecteur']((x,3.24,21.45),(x,0,21.45),300,A,118,.07,.55);lampe(g,(x,3.06,21.45),30,A,.10)
    for x in(-4.,0.,4.): g['projecteur']((x,3.29,33.97),(x,1.1,34.9),240,B,128,.05,.6);lampe(g,(x,3.22,33.93),12,B,.08)
    for p,w in(((-9.75,4.0,34.2),130),((-9.9,3.67,26.6),150),((8.4,3.67,31.3),190),((8.4,3.55,26.9),120)): g['projecteur'](p,(p[0],0,p[2]),w*1.5,A,116,.07,.6);lampe(g,(p[0],p[1]-.12,p[2]),26,A,.10)
    g['projecteur']((0,4.6,29.4),(0,0,29.4),170,A,96,.10,.75);lampe(g,(0,4.5,29.4),16,A,.12)
    for s in(-1,1): [g['surface']((s*(LX-.30),4.52,z),(s*4,1.0,z),26,(.42,.58,1),4.6,.8) for z in(20.9,26.9,32.9)]
    for x in(-9.2,0.,9.2): g['projecteur']((x,4.15,18.9),(x*.95,3.6,11.4),150,A,96,.06,.6)
    # sas du refuge : le plafonnier chaud qu'on découvre quand la porte s'ouvre
    g['surface']((-9.3,2.16,37.23),(-9.3,0,37.2),46,(1,.80,.56),.14,.82);lampe(g,(-9.3,1.98,37.23),16,(1,.80,.56),.10)
    lampe(g,(-9.6,1.05,29.9),60,(1,.36,.10),.16,True);lampe(g,(-9.6,.45,29.9),10,(1,.34,.08),.10,True)
    g['surface']((0,3.67,35.55),(0,3.2,30),5,(.55,.80,1),4.0,.8)
