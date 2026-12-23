from zones.commun import *
from zones.mobilier import *
from zones.abri import *
# Appartement, volume central : table des archives devant la baie, salon, recharge de GAB-1 et de CAR-14, sas
CENTRE=(0,1.7,2.0);DMAX=30;SALE=.55;MOUILLE=.0;EXPO=3.2;COUPE=.6
X=4.44;Z0=-11.31;Z1=11.76;H=3.50
PORTES=((-1,-6.09,-4.44),(-1,1.61,3.25),(-1,7.20,9.08),(1,-10.0,-8.06),(1,-1.19,.46),(1,8.16,10.04))
def cadreporte(k,s,z0,z1,h=2.65):
    """huisserie d'acier noir : montants épais, linteau éclairé, seuil larmé"""
    x=s*X;m=(z0+z1)/2
    for z,e in((z0,-1),(z1,1)): k.boite('acierb',x-s*.015,h/2+.03,z+e*.045,.15,h+.06,.12,.012);k.boite('acierc',x-s*.092,h/2,z+e*.045,.006,h-.2,.018,0);[k.cyl('acierc',(x-s*.088,y,z+e*.045),(x-s*.100,y,z+e*.045),.011,n=8) for y in(.18,.95,1.7,2.45)]
    k.boite('acierb',x-s*.02,h+.10,m,.17,.17,z1-z0+.21,.012);k.boite('led',x-s*.108,h+.055,m,.006,.022,z1-z0-.2,0)
    k.boite('acierc',s*4.55,.004,m,.24,.010,z1-z0,.002)
def station(k,s,lum,verre,nom):
    """station de recharge : socle à degrés, dorsal d'acier, deux colonnes de fluide lumineux, bras et tuyaux"""
    x=s*2.15;zc=7.30
    def octo(m,r,y0,y1,ch): k.cyl(m,(x,y0,zc),(x,y1,zc),r,r-ch,n=8)
    octo('acierb',.785,0,.13,.03);octo('acierc',.70,.13,.145,.0);octo('acierb',.66,.13,.27,.05);octo('grisc',.56,.27,.285,0);octo('noir',.47,.285,.292,0)
    for r,y in((.735,.136),(.60,.276)):
        P=[(x+r*np.cos(a),y+.012,zc+r*np.sin(a)) for a in np.arange(9)*np.pi/4]
        k.tuyau(lum,[tuple(map(float,p)) for p in P],.0075,6,.03,2)
    for i in range(8):
        a=i*np.pi/4+np.pi/8;c,q=np.cos(a),np.sin(a);k.boite('acierc',x+c*.69,.075,zc+q*.69,.03,.05,.20,.004,ry=-a);[k.cyl('grisc',(x+c*.36+dx*q*.05,.292,zc+q*.36-dx*c*.05),(x+c*.36+dx*q*.05,.300,zc+q*.36-dx*c*.05),.008,n=6) for dx in(-1,1)]
    # dorsal
    zb=6.765;k.boite('acierb',x,1.05,zb-.06,1.22,1.98,.34,.05,seg=2);k.boite('noir',x,1.14,zb+.125,.86,1.60,.05,.02);k.boite('grisc',x,2.08,zb-.02,1.40,.13,.46,.03,seg=2);k.boite(lum,x,2.012,zb+.185,1.12,.012,.02,0)
    for i,y in enumerate((.42,.62,.82,1.02,1.22)): [k.boite('acierc',x+e*.29,y,zb+.156,.20,.012,.02,.003) for e in(-1,1)]
    k.boite('gris',x,1.60,zb+.160,.34,.44,.03,.012);k.cyl('acierc',(x,1.60,zb+.17),(x,1.60,zb+.195),.13,n=32,ch=.004);k.cyl('noir',(x,1.60,zb+.19),(x,1.60,zb+.197),.108,n=32);k.tuyau(lum,[(float(x+.092*np.cos(a)),float(1.60+.092*np.sin(a)),zb+.200) for a in np.linspace(0,6.283,25)],.004,6,.005,1)
    image(k,nom,(x,2.085,zb+.212),(0,0,1),.40,.10,alpha=True,d=.002)
    for e in(-1,1):
        X_=x+e*.755;k.boite('acierb',X_,.10,zb-.02,.26,.20,.34,.02);k.boite('acierb',X_,1.99,zb-.02,.26,.20,.34,.02)
        k.cyl('acierc',(X_,.20,zb),(X_,.29,zb),.088,.074,n=28,ch=.004);k.cyl('acierc',(X_,1.80,zb),(X_,1.89,zb),.074,.088,n=28,ch=.004);k.cyl(lum,(X_,.29,zb),(X_,1.80,zb),.036,n=20);k.cyl('verre',(X_,.29,zb),(X_,1.80,zb),.066,n=28,bouts=False)
        for y in np.arange(.50,1.75,.30): k.cyl('acierc',(X_,float(y),zb),(X_,float(y)+.016,zb),.072,n=28)
        for a in(.8,2.35,3.9,5.5): k.cyl('acierc',(X_+.082*np.cos(a),.27,zb+.082*np.sin(a)),(X_+.082*np.cos(a),1.82,zb+.082*np.sin(a)),.005,n=6,bouts=False)
        # bras : du dorsal au socle, tuyaux souples jusqu'à la tranchée
        k.tuyau('caout',[(X_,.16,zb+.15),(X_,.16,zb+.36),(x+e*.55,.33,zc-.10),(x+e*.43,.32,zc+.08)],.030,12,.10,5);k.tuyau('acierc',[(X_-e*.09,1.95,zb+.10),(X_-e*.09,1.95,zb+.26),(x+e*.46,1.72,zb+.26),(x+e*.46,1.72,zb+.10)],.016,10,.06,4)
        k.tuyau('caoutn',[(X_,.11,zb-.16),(X_,.07,zb-.24),(X_-s*.0,.03,zb-.42),(X_,.03,5.62)],.024,10,.08,4)
    k.boite('ecrane',x+.40*s,.98,zb+.156,.10,.15,.006,0);k.boite('gris',x+.40*s,.98,zb+.150,.13,.18,.02,.006)
def geometrie():
    k=Kit();palette(k);abri(k,'gris');rg=np.random.default_rng(71)
    # ---- sols : béton ciré, île de chêne en chevrons sous les archives et le salon, seuil d'acier
    k.boite('betcire',0,-.06,(3.05+Z1)/2,2*X+.02,.12,Z1-3.05,0);zp=2.98
    lames(k,-X,X,Z0,zp,rg)
    k.boite('laiton',0,.0,3.015,2*X,.012,.05,.001)
    # tranchée technique : caillebotis et câbles jusqu'aux stations
    for s in(-1,1):
        k.boite('grille',s*2.15,.004,4.55,.46,.012,3.0,0);k.boite('acierc',s*2.15-.245,.003,4.55,.03,.016,3.06,.002);k.boite('acierc',s*2.15+.245,.003,4.55,.03,.016,3.06,.002)
        k.boite('acierc',s*1.42,.002,9.95,.014,.008,3.4,0);k.boite('acierc',s*2.95,.002,9.95,.014,.008,3.4,0)
    k.boite('acierc',0,.002,5.6,2.84,.008,.014,0);k.boite('acierc',0,.002,8.25,2*X,.008,.014,0)
    k.boite('larm',0,.004,11.35,3.3,.012,.78,.002)
    # ---- cloisons : soubassement de béton banché, enduit, plinthe d'acier, cimaise de laiton
    L_=Z1-Z0
    for s in(-1,1):
        t=[(a-Z0,b-Z0,0,2.65) for e,a,b in PORTES if e==s];mur(k,'endc',(s*4.55,Z0),(s*4.55,Z1),0,H,.22,t,bas='coffs',hb=1.02)
        S=[Z0]+[v for a,b,*_ in t for v in(a+Z0-.11,b+Z0+.11)]+[Z1]
        for a,b in zip(S[::2],S[1::2]): k.boite('laiton',s*(X-.004),1.02,(a+b)/2,.012,.022,b-a,.002);k.boite('acierb',s*(X-.008),.055,(a+b)/2,.018,.11,b-a,.003)
    for e,a,b in PORTES: cadreporte(k,e,a,b)
    # panneaux de lattes de noyer entre les portes
    def bardage(s,z0,z1,y0=1.05,y1=3.02):
        k.boite('noyerf',s*(X-.008),(y0+y1)/2,(z0+z1)/2,.014,y1-y0,z1-z0,0)
        ondulee(k,(s*(X-.034),y0,z0),(0,0,1),(0,1,0),z1-z0,y1-y0,np.random.default_rng(61+int(s)),(-s,0,0),('tole','galva','tole','grisc'))
        k.boite('laiton',s*(X-.034),y1+.012,(z0+z1)/2,.05,.02,z1-z0+.02,.002)
    bardage(-1,-4.30,1.48);bardage(1,-7.92,-1.33)
    # ---- baie : allège, tablette de chêne, montants d'acier, radiateur bas
    k.boite('coffc',0,.58,-11.46,2*X+.24,1.16,.30,0);k.boite('chene',0,1.185,-11.42,2*X,.045,.40,.008,seg=2);k.boite('acierb',0,3.46,-11.44,2*X+.2,.24,.28,.01)
    for x in(-X+.05,-2.2,0,2.2,X-.05): k.boite('acierb',x,2.29,-11.47,.075,2.2,.13,.006);k.boite('acierc',x,2.29,-11.402,.020,2.14,.008,0)
    k.boite('acierb',0,2.78,-11.47,2*X,.045,.10,.004)
    for x0 in(-3.3,1.1):
        k.boite('blancm',x0+1.1,.66,-11.285,2.0,.52,.045,.008,seg=2);[k.boite('blancm',x0+1.1,.44+i*.062,-11.258,1.96,.030,.012,.003) for i in range(8)]
        k.tuyau('cuivre',[(x0+.12,.42,-11.27),(x0+.12,.06,-11.27)],.010,8);k.cyl('laiton',(x0+.12,.42,-11.27),(x0+.12,.47,-11.27),.016,n=12)
    for x,r in((-3.75,.15),(-2.9,.10),(3.35,.13)): cachepot(k,x,1.208,-11.40,r*.75,rg,.17 if r<.12 else .21,'terrec' if x<0 else 'terren','retombe' if x<-3 else 'touffe')
    for i,(x,h) in enumerate(((1.2,.03),(1.22,.055),(1.18,.085))): k.boite(('bordl','kraft','bleul')[i],x,1.208+h-.014,-11.40,.27,.026,.19,.003,ry=.1*i)
    tasse(k,1.62,1.208,-11.38,'ivoireu',.6)
    # ---- plafond : dalle banchée, poutrelles noires, nuage de lattes au-dessus du salon, réseaux
    k.boite('coffs',0,H+.05,(Z0+Z1)/2,2*X+.02,.10,Z1-Z0,0)
    for z in(-9.05,-6.75,-4.45,1.75,4.05,6.35,8.65,10.8): k.ipe('acierb',(-X,H-.10,z),(X,H-.10,z),.19,.11,.010);[k.boite('acierb',s*(X-.05),H-.10,z,.10,.26,.20,.006) for s in(-1,1)]
    lattes(k,-2.75,2.75,-4.05,1.35,3.06,'z',.118,.044,.072,'noyer','acierb')
    for s in(-1,1):
        k.boite('noyerf',s*2.80,3.085,-1.35,.05,.15,5.48,.004);k.boite('led',s*2.835,3.15,-1.35,.012,.012,5.3,0)
        for z in(-3.6,-1.35,.9): k.cyl('acierb',(s*2.4,3.2,z),(s*2.4,H,z),.006,n=6,bouts=False)
    for z in(-4.08,1.38): k.boite('noyerf',0,3.085,z,5.6,.15,.05,.004)
    k.gaine('galva',(-3.55,H-.30,-11.1),(-3.55,H-.30,11.6),.125,1.5,'acier');k.tuyau('cuivre',[(3.75,H-.24,-11.2),(3.75,H-.24,11.6)],.018,10);k.tuyau('cuivre',[(3.83,H-.24,-11.2),(3.83,H-.24,11.6)],.014,10)
    k.chemin('acierb',(3.35,H-.27,3.2),(3.35,H-.27,11.6),.26,.06)
    for z in np.arange(-10.2,11.4,2.3): k.boite('acierb',3.79,H-.17,float(z),.16,.02,.03,.003);k.boite('acierb',3.79,H-.08,float(z),.02,.2,.02,0)
    # rails et projecteurs orientés vers les murs, réglettes de la recharge
    def spot(x,y,z,cx,cz): u=np.array([cx-x,-1.35,cz-z]);u/=np.linalg.norm(u);p=np.array([x,y-.10,z]);k.cyl('noir',(x,y,z),tuple(p),.008,n=8);k.cyl('noir',tuple(p-u*.05),tuple(p+u*.10),.036,n=20,ch=.003);k.cyl('chaud',tuple(p+u*.0985),tuple(p+u*.1015),.026,n=18)
    for s in(-1,1): k.boite('noir',s*3.18,H-.205,-6.9,.035,.03,4.0,.003)
    for x,z,c in((-3.18,-8.4,-4.3),(-3.18,-6.9,-4.3),(3.18,-7.2,4.4),(3.18,-5.6,4.4)): spot(x,H-.22,z,c,z-.1)
    for z in(4.9,9.7): k.boite('acierb',0,H-.225,z,2.6,.05,.16,.008);k.boite('tubec',0,H-.253,z,2.44,.012,.10,.003)
    # ---- archives : grande table de noyer, lutrin, écrans, papiers
    zt=-8.0;k.boite('noyer',0,.825,zt,4.02,.05,1.42,.010,seg=2)
    for s in(-1,1):
        k.boite('noyer',s*1.985,.40,zt,.05,.80,1.42,.008,seg=2);k.boite('acierb',s*1.55,.43,zt-.22,.78,.72,.90,.008)
        for i in range(3): k.boite('gris',s*1.55,.20+i*.235,zt+.238,.74,.215,.018,.005);k.boite('laiton',s*1.55,.255+i*.235,zt+.254,.16,.014,.016,.003);k.boite('papier',s*1.55,.215+i*.235,zt+.2485,.10,.035,.002,0)
    k.boite('noyerf',0,.47,zt+.40,2.3,.60,.03,.004)
    for x in np.arange(-1.10,1.12,.075): k.boite('noyer',float(x),.47,zt+.428,.038,.60,.026,.004)
    k.boite('lrose',0,.783,zt+.425,2.26,.010,.012,0)
    # lutrin et Livre de l'Histoire
    k.boite('acierb',0,.858,zt+.40,.50,.016,.34,.004);k.boite('noyer',0,.905,zt+.36,.62,.022,.42,.006,ry=0,rx=.28)
    c,s_=np.cos(.28),np.sin(.28);P=lambda u,h,v:(u,.918+h*c-v*s_,zt+.36+h*s_+v*c)
    for sg in(-1,1):
        k.boite('cuirb',*P(sg*.145,.012,0),.29,.012,.40,.003,rx=.28);N=10;Q=[(sg*.27*t,.020+.040*np.sin(np.pi*min(1,t*1.15))**.7*(1-t*.55)) for t in np.linspace(0,1,N+1)];T_=[];U_=[];N_=[]
        for i in range(N):
            (a,b),(e,f)=Q[i],Q[i+1];A,B_,C_,D_=P(a,b,.185),P(e,f,.185),P(e,f,-.185),P(a,b,-.185);u0,u1=((i/N,(i+1)/N) if sg>0 else (1-i/N,1-(i+1)/N));T_+=[[A,B_,C_],[A,C_,D_]];U_+=[[(u0,0),(u1,0),(u1,1)],[(u0,0),(u1,1),(u0,1)]]
        if sg<0: T_=[[t[0],t[2],t[1]] for t in T_];U_=[[t[0],t[2],t[1]] for t in U_]
        t='i-livre'+str(int(sg>0));k.T.setdefault(t,len(k.mt));k.mt.append(dict(n=t,c=[1,1,1],role='image',r=1,m=0,img=t[2:],alpha=False,eclat=.8)) if k.T[t]==len(k.mt) else None;k.tri(t,T_,None,U_)
        k.boite('papier',*P(sg*.135,.030,0),.262,.030,.366,.006,rx=.28)
    k.tuyau('bordl',[P(.0,.055,-.17),P(.01,.058,.10),P(.02,.03,.21),(.03,.86,zt+.60)],.0035,6,.03,3)
    lampebureau(k,-.62,.85,zt+.18,-.35);ecran(k,'ecranarch',-1.32,.85,zt-.02,.30,.66,.385);ecran(k,'ecrancarte',1.34,.85,zt-.04,-.30,.66,.385);clavier(k,-1.22,.85,zt+.36,.22);k.boite('noir',-.90,.862,zt+.42,.062,.022,.10,.008,seg=2,ry=.2)
    for i in range(5): k.boite('papier',.72+.012*i,.853+i*.0016,zt+.38-.01*i,.21,.0016,.297,0,ry=.25-.10*i)
    k.cyl('noir',(.74,.866,zt+.34),(.86,.866,zt+.46),.0045,n=8);tasse(k,1.02,.85,zt+.44,'bordl',2.2)
    for i,(m,h) in enumerate((('bleul',.034),('kraft',.026),('bordl',.038),('vertl',.028))): k.boite(m,1.62-.01*i,.85+[0,.034,.060,.098][i]+h/2,zt+.42,.29,h,.21,.003,ry=.12-.09*i)
    k.boite('kraft',-1.72,.85+.10,zt-.42,.36,.20,.27,.005,ry=.1);k.boite('papier',-1.72,.95,zt-.283,.10,.05,.002,0,ry=.1)
    vase(k,1.78,.85,zt-.46,.24,'ceramn',rg,6)
    # fauteuil de travail, repoussé sous la table côté baie
    Mf=repere(-.15,0,zt-1.12,2.75);[k.boite('noir',*Mf(.15*np.cos(a),.065,.15*np.sin(a)),.30,.03,.045,.006,ry=2.75-a) for a in np.arange(5)*1.2566];[k.cyl('noir',Mf(.29*np.cos(a)-.018,.026,.29*np.sin(a)),Mf(.29*np.cos(a)+.018,.026,.29*np.sin(a)),.026,n=14) for a in np.arange(5)*1.2566];k.cyl('acierc',Mf(0,.07,0),Mf(0,.42,0),.026,n=16);mou(k,'cuirn',*Mf(0,.47,0),.50,.10,.48,5,8,ry=2.75);mou(k,'cuirn',*Mf(0,.80,.24),.46,.56,.09,5,8,ry=2.75,rx=.18);k.boite('noir',*Mf(0,.60,.25),.06,.34,.02,.005,ry=2.75,rx=.16)
    # bibliothèque et tableau d'enquête
    rayonnage(k,-3.98,-7.55,np.pi/2,1.80,.48,2.16,rg,5,contenu=['boites','livres','livres','objets','livres'])
    cadre(k,'tableau',(X-.045,1.78,-4.75),(-1,0,0),1.98,1.20,'noyer',.0,False);cadre(k,'cartemur',(X-.045,1.84,-6.62),(-1,0,0),1.40,.90,'acierb',.012,False)
    # ---- salon
    tapis(k,0,-1.42,4.25,3.35,'bordt','lainef',('lainec','roset'),0,0,rg)
    canape(k,-2.275,-1.5,-np.pi/2,2.54,'laine','noyer',[(-.93,'roset',.10),(.92,'bordt',-.12),(.62,'cremet',.10)],rg,plaid=(-.50,'lainec'))
    canape(k,2.255,-1.5,np.pi/2,2.54,'lainef','noyer',[(-.92,'bleut',.08),(-.60,'cremet',-.12),(.95,'bleuc',-.08)],rg,prof=.80)
    mou(k,'noyer',0,.440,-1.5,.82,.060,1.40,14,12);k.boite('noyerf',0,.20,-1.5,.56,.026,1.12,.008,seg=2)
    for x in(-.27,.27):
        for z in(-2.02,-.98): k.cyl('noir',(x*1.18,.014,z-(.05 if z<-1.5 else -.05)),(x,.415,z),.012,.018,n=14);k.cyl('laiton',(x*1.18,.014,z-(.05 if z<-1.5 else -.05)),(x*1.17,.04,z-(.047 if z<-1.5 else -.047)),.0135,n=14)
    for i,(m,a) in enumerate((('bleul',.2),('ocrel',-.1),('papier',.35))): k.boite(m,-.12,.479+i*.010,-1.92,.21,.009,.28,.001,ry=a)
    for i,m in enumerate(('kraft','bordl')): k.boite(m,.05,.215+.013+i*.03,-1.62,.24,.028,.32,.003,ry=.3*i)
    tasse(k,.20,.470,-1.30,'bleul',.4);tasse(k,-.22,.470,-1.12,'bordl',2.8);vase(k,.10,.470,-1.68,.20,'ceramv',rg,5);k.cyl('noyerf',(-.05,.470,-1.40),(-.05,.500,-1.40),.10,.13,n=30);[mou(k,m,-.05+u,.525,-1.40+v,.07,.066,.07,2.1,5) for m,u,v in(('fruitr',-.04,.02),('fruitr',.04,-.02),('fruito',.0,.05),('fruitv',.01,-.05))]
    # support du téléviseur : cloison de noyer, console basse, livres et enceintes au dos
    k.boite('vertm',2.86,1.13,-1.45,.17,2.25,2.36,.006);k.boite('laiton',2.86,2.262,-1.45,.20,.012,2.38,.002)
    ondulee(k,(2.962,.03,-2.61),(0,0,1),(0,1,0),2.32,2.19,np.random.default_rng(63),(1,0,0),('tole','galva','tole','grisc'))
    for z in(-2.42,-.48): k.boite('noir',2.72,1.42,z,.09,.42,.17,.012,seg=2);k.cyl('sombre',(2.675,1.32,z),(2.670,1.32,z),.060,n=24);k.cyl('sombre',(2.675,1.50,z),(2.670,1.50,z),.028,n=20)
    k.boite('led',2.768,2.235,-1.45,.012,.012,2.2,0)
    for x,z,y,f in((-.42,-1.62,2.02,'dome'),(.42,-1.30,2.20,'dome')): suspension(k,x,y,z,3.07,'noir',.19,forme=f)
    lampadaire(k,-3.92,-3.42,(-2.55,1.62,-2.75),1.88)
    # guéridon d'angle, plantes hautes
    k.cyl('noyer',(-3.28,.50,.42),(-3.28,.53,.42),.24,n=40,ch=.006);k.cyl('noir',(-3.28,.02,.42),(-3.28,.50,.42),.014,n=12);k.cyl('noir',(-3.28,0,.42),(-3.28,.02,.42),.17,n=36,ch=.005);k.boite('bleul',-3.30,.542,.44,.15,.022,.21,.003,ry=.5);tasse(k,-3.20,.53,.33,'ivoireu',1.2)
    for x,z,r,h in((-3.98,.98,.21,.42),(3.98,-10.75,.20,.40),(-3.95,-10.62,.24,.46)): cachepot(k,x,0,z,r,rg,h,'terren' if x>0 else 'terrec');buisson(k,x,h*1.6,z,.38,1.10,rg,24)
    # cimaise de photos au-dessus du canapé
    for i,(z,y,w,h) in enumerate(((-2.62,1.86,.62,.47),(-1.86,1.98,.42,.32),(-1.86,1.60,.42,.32),(-1.08,1.86,.62,.47),(-.30,1.94,.42,.32))): cadre(k,'photo%d'%i,(-X+.050,y,z),(1,0,0),w,h,'noir' if i%2 else 'noyerf',.035)
    # ---- recharge des deux sphères
    station(k,-1,'lrose','verre','gab1');station(k,1,'lbleu','verre','car14')
    # banquette, tablette et portraits à l'est ; patères et affiche à l'ouest
    k.boite('noyer',3.87,.21,4.54,.44,.38,1.58,.010,seg=2);[k.boite('noyerf',3.645,.21,z,.012,.30,.72,.004) for z in(4.15,4.93)];[k.boite('laiton',3.636,.30,z,.012,.014,.14,.003) for z in(4.15,4.93)];mou(k,'cuirb',3.87,.47,4.54,.44,.15,1.56,7,10,plis=.0015,graine=4);coussin(k,'roset',3.98,.72,3.98,.38,.38,.14,-np.pi/2+.1,-.24,.06,graine=5);coussin(k,'bleuc',3.98,.72,5.10,.38,.38,.14,-np.pi/2-.1,-.24,-.05,graine=6);jete(k,'lainec',[(3.62,.24,4.60),(3.63,.50,4.60),(3.70,.552,4.60),(3.90,.555,4.60),(4.05,.555,4.62)],(0,0,.46),rg,.006,10,'lainec')
    k.boite('noyer',X-.115,1.56,4.54,.22,.035,1.70,.006,seg=2);[k.boite('noir',X-.09,1.49,z,.17,.10,.012,.002) for z in(3.95,5.13)];cachepot(k,X-.12,1.578,3.88,.085,rg,.15,'terrec','retombe');livres(k,X-.02,1.578,4.35,4.98,.17,-1,rg,.25);cadre(k,'photo2',(X-.004,2.12,4.54),(-1,0,0),.80,.60,'noyerf',.045);tasse(k,X-.13,1.578,5.22,'bleul',2)
    cadre(k,'affaegis',(-X+.004,1.92,4.35),(1,0,0),.74,1.04,'noir',.0,False);k.boite('noyer',-X+.03,1.70,5.85,.045,.14,1.30,.008,seg=2)
    for i,z in enumerate((5.40,5.70,6.00,6.30)): k.cyl('laiton',(-X+.05,1.70,z),(-X+.14,1.72,z),.009,n=10);mou(k,'laiton',-X+.145,1.725,z,.028,.028,.028,2.2,4)
    veste(k,-X+.05,1.66,5.72,(1,0,0),'bordt','lainec');veste(k,-X+.05,1.66,6.28,(1,0,0),'bleut','lainec');jete(k,'lainec',[(-X+.10,.98,5.40),(-X+.12,1.35,5.40),(-X+.15,1.735,5.40),(-X+.19,1.35,5.40),(-X+.20,1.05,5.40)],(0,0,.16),rg,.004,6,'lainec')
    k.boite('noyerf',-X+.11,.10,5.85,.20,.16,1.20,.006,seg=2);bottes(k,-X+.12,5.55,np.pi/2);bottes(k,-X+.12,6.10,np.pi/2,'cuirb')
    # ---- sas : portique blindé, vérins, malles, bandes de seuil, enseigne
    for s in(-1,1):
        k.boite('acierb',s*2.275,1.32,11.15,1.22,2.64,.62,.05,seg=2);k.boite('gris',s*1.72,1.32,10.99,.20,2.56,.34,.03,seg=2);k.boite('noir',s*2.42,1.42,10.835,.74,1.72,.04,.02)
        for i in range(9): k.boite('acierc',s*2.42,.72+i*.17,10.812,.66,.028,.018,.005)
        k.boite('jauneu',s*1.72,.24,10.816,.17,.34,.006,0);[k.boite('noir',s*1.72,.10+i*.10,10.812,.17,.045,.005,0,rz=.5) for i in range(4)]
        k.cyl('acierc',(s*1.97,.35,10.80),(s*1.97,1.42,10.80),.036,n=20,ch=.004);k.cyl('acier',(s*1.97,1.42,10.80),(s*1.97,2.16,10.80),.021,n=18);[k.boite('acierb',s*1.97,y,10.85,.12,.09,.16,.012) for y in(.33,2.18)]
        k.boite('led',s*1.612,1.32,10.99,.012,2.2,.016,0);k.boite('acierb',s*3.20,.22,11.0,.70,.42,.46,.02,seg=2);k.boite('acierc',s*3.20,.435,11.0,.72,.03,.48,.008,seg=2);[k.boite('laiton',s*3.20+u,.34,10.765,.06,.09,.018,.004) for u in(-.2,.2)];k.tuyau('caout',[(s*3.20-.09,.27,10.765),(s*3.20-.09,.24,10.735),(s*3.20+.09,.24,10.735),(s*3.20+.09,.27,10.765)],.009,8,.02,3)
        k.boite('coffs',s*3.68,1.65,11.70,1.56,3.30,.10,0)
        k.tuyau('acierc',[(s*2.7,2.64,11.1),(s*2.7,3.02,11.1),(s*3.75,3.02,11.4),(s*3.75,H-.24,11.4)],.024,10,.10,4)
    k.boite('acierb',0,2.86,11.15,5.78,.42,.62,.05,seg=2);k.boite('gris',0,2.66,10.99,3.24,.10,.32,.02,seg=2);image(k,'aegis',(0,2.875,10.838),(0,0,-1),1.55,.34,alpha=True,d=.003);k.boite('led',0,2.607,10.99,3.1,.012,.05,0)
    for s in(-1,1): k.boite('noir',s*1.25,2.875,10.82,.26,.16,.05,.012);k.boite('ledv' if s>0 else 'ambre',s*1.25,2.875,10.792,.16,.05,.006,0)
    k.boite('coffs',0,3.28,11.70,9.0,.46,.10,0)
    interrupteur(k,(-X,1.22,3.55),(1,0,0));interrupteur(k,(X,1.22,7.86),(-1,0,0));k.extincteur('rouge','noir',X,.85,7.35,(-1,0,0));prises(k,-X,.36,3.9,(1,0,0));prises(k,X,.36,2.2,(-1,0,0))
    k.boite('grisc',X-.05,1.95,2.05,.09,.62,.46,.012,seg=2);[k.boite('noir',X-.098,1.76+i*.052,2.05,.006,.012,.34,0) for i in range(8)]
    garnir(k,rg,-X,X,Z0,Z1,0,7);return fin(k)
def contexte():
    k=Kit();palette(k)
    # pièces voisines esquissées derrière les portes : elles renvoient un peu de lumière
    for s,a,b in PORTES: k.boite('endc',s*6.4,1.7,(a+b)/2,.1,3.4,3.0,0);k.boite('parq' if s<0 else 'betcire',s*5.5,-.05,(a+b)/2,1.9,.1,3.0,0)
    k.boite('betcire',0,-.05,13.3,9,.1,3,0);k.boite('ends',0,1.7,14.9,9,3.4,.1,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-3.9,-2.9,-1.2,0,1.2,3.1,4.0) for y in(.45,1.7,2.6) for z in(-10.6,-9.3,-6.3,-4.9,-3.2,-.1,1.4,3.0,4.4,5.8,8.6,9.8,10.5)]+[(0,1.7,11.6),(0,.8,11.6)]
def lumieres(g):
    g['nuit'](.05,(.52,.46,.56))
    # soleil couchant sur Vesper, par la baie
    g['surface']((0,2.35,-11.9),(0,1.0,-4),520,(1,.52,.46),8.6,2.2)
    for x,y,z in((-.42,2.07,-1.62),(.42,2.25,-1.30)): lampe(g,(x,y-.05,z),48,(1,.72,.42),.05);lampe(g,(x,2.75,z),14,(1,.76,.50),.2)
    lampe(g,(-2.55,1.62,-2.75),30,(1,.74,.46),.05);lampe(g,(-.42,1.26,-7.82),12,(1,.74,.46),.03)
    for x,z in((-3.45,-8.4),(-3.45,-6.9),(3.5,-7.2),(3.5,-5.6)): g['projecteur']((x*.93,3.12,z),(x*1.27,1.5,z),60,(1,.80,.58),75)
    # corniches lumineuses du plafond de lattes, réglettes de la recharge
    for s in(-1,1): g['surface']((s*2.90,3.14,-1.35),(s*4.2,3.5,-1.35),46,(1,.72,.45),5.2,.05)
    for z in(4.9,9.7): g['surface']((0,3.22,z),(0,0,z),58,(1,.86,.68),2.4,.12)
    g['surface']((0,2.58,10.95),(0,0,10.7),16,(1,.78,.52),3.0,.05)
    for s,c in((-1,(1,.30,.56)),(1,(.28,.74,1))): lampe(g,(s*2.15,.62,7.35),16,c,.12);lampe(g,(s*2.15,1.2,7.6),9,c,.2)
