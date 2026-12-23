from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.rue import lettres
from zones.refuge import *
# Niveau technique (-9,20 m) : pièces communes aux trois zones armes, quai et couloir
Y=-9.2;H=-5.36;ZN,ZS=20.94,32.66
def dallage(k,x0,x1,z0,z1,pas,y):
    """béton ciré coulé d'un seul tenant, joints fins"""
    k.boite('betcirc',(x0+x1)/2,y-.02,(z0+z1)/2,x1-x0,.04,z1-z0,0);n=max(1,round((x1-x0)/pas));m=max(1,round((z1-z0)/pas))
    [k.boite('joint',x0+(x1-x0)*i/n,y+.0005,(z0+z1)/2,.012,.003,z1-z0,0) for i in range(1,n)];[k.boite('joint',(x0+x1)/2,y+.0005,z0+(z1-z0)*j/m,x1-x0,.003,.012,0) for j in range(1,m)]
def coque(k,x0,x1,mats,sol,rg,portes=(),nord=(),pas=1.30):
    """salle : murs épais, soubassement de béton ciré, portes encadrées d'acier et de lumière, poutres et gaine"""
    ns,no,es=mats;k.boite('coffs',(x0+x1)/2,H+.05,(ZN+ZS)/2,x1-x0,.10,ZS-ZN,0)
    lames(k,x0,x1,ZN,ZS,rg,y=Y) if sol=='bois' else dallage(k,x0,x1,ZN,ZS,1.9,Y)
    for z,T,m in((32.8,portes,ns),(20.8,nord,ns)):
        mur(k,m,(x0-.14,z),(x1+.14,z),Y,H,.28,[(p-w/2-x0+.14,p+w/2-x0+.14,Y,Y+2.65) for p,w in T],bas='betcirc',hb=Y+1.05)
        for p,w in T:
            for e in(-1,1): k.boite('acierb',p+e*(w/2-.004),Y+1.325,z,.06,2.65,.30,.006)
            k.boite('acierb',p,Y+2.685,z,w+.10,.07,.30,.006);[k.boite('led',p,Y+2.643,z+e*.154,w-.2,.014,.006,0) for e in(-1,1)];k.boite('acierc',p,Y+.003,z,w,.008,.30,.001)
    for x,m in((x0-.05,no),(x1+.05,es)): k.boite(m,x,(Y+1.05+H)/2,(ZN+ZS)/2,.10,H-Y-1.05,ZS-ZN,0);k.boite('betcirc',x,Y+.525,(ZN+ZS)/2,.104,1.05,ZS-ZN,0)
    for x,e in((x0,1),(x1,-1)): k.boite('acierb',x+e*.012,Y+1.06,(ZN+ZS)/2,.024,.035,ZS-ZN,.004)
    poutres(k,x0,x1,np.arange(ZN+1.2,ZS-.3,2.35),H);soubassement(k,x0,x1,ZN,ZS,Y,[('s',p-w/2-.04,p+w/2+.04) for p,w in portes]+[('n',p-w/2-.04,p+w/2+.04) for p,w in nord])
    k.gaine('galva',(x0+.55,H-.42,ZN+.2),(x0+.55,H-.42,ZS-.2),.18,1.9,'acierb')
def lattis(k,x0,x1,z,s,y0=1.1,y1=3.0): bardage(k,x0,x1,Y+y0,Y+y1,z,-s,np.random.default_rng(int(abs(x0*10))))
def lattisx(k,x,z0,z1,s,y0=1.1,y1=3.0): ondulee(k,(x+s*.02,Y+y0,z0),(0,0,1),(0,1,0),z1-z0,y1-y0,np.random.default_rng(int(abs(z0*10))),(s,0,0));[k.boite('alub',x+s*.03,Y+y,(z0+z1)/2,.07,.05,z1-z0+.04,.004) for y in(y0-.02,y1+.02)]
def enseigne_(k,x,mot,sous,z=32.99,s=1,w=3.3):
    k.boite('noir',x,Y+3.06,z,w,.44,.07,.010,seg=2);lettres(k,'laiton',mot,(x,Y+3.11,z+s*.038),(0,0,s),.18,.014);lettres(k,'passp',sous,(x,Y+2.91,z+s*.038),(0,0,s),.060,.008);k.boite('led',x,Y+2.825,z+s*.02,w-.3,.010,.03,0)
def casier(k,x,z,w,d,h,rg,couleur,ouvert=1):
    """casier de tenue : caisson d'acier, dos de noyer éclairé, tenue suspendue, casque et bottes ; portes repliées"""
    r=R(k,x,Y,z,0);r.b('acierb',0,h/2,-d/2+.012,w,h,.024,.004);r.b('noyerf',0,h/2,-d/2+.030,w-.06,h-.08,.012,0);[r.b('acierb',e*(w/2-.014),h/2,0,.028,h,d,.006,2) for e in(-1,1)];[r.b('acierb',0,y,0,w,.03,d,.006,2) for y in(.015,.36,h-.42,h-.015)];r.b('led',0,h-.445,d/2-.05,w-.12,.010,.02,0);r.b('led',0,h-.035,d/2-.05,w-.12,.010,.02,0)
    r.b('acierb',0,h/2,0,.022,h-.8,d-.06,.004);r.c('acierc',(-w/2+.03,h-.52,.0),(w/2-.03,h-.52,.0),.012,n=10)
    for j,e in enumerate((-1,1)):
        c=couleur[j];q=e*w/4;veste(k,*r.M(q,h-.56,-.10),r.n(),c,'bandr' if 'bandr' in k.T else 'argentr' if 'argentr' in k.T else 'grisc')
        r.b(c,q-.10,.98,.02,.15,.80,.15,.05,2);r.b(c,q+.10,.98,.02,.15,.80,.15,.05,2);r.b('noir',q,1.40,.02,.36,.05,.17,.01,2)
        r.b('caoutn',q-.10,.43,.05,.10,.12,.27,.03,2);r.b('caoutn',q+.10,.43,.05,.10,.12,.27,.03,2)
        k.cyl(c,r.M(q,h-.40,0),r.M(q,h-.26,0),.125,.118,n=26);k.cyl(c,r.M(q,h-.26,0),r.M(q,h-.17,0),.118,.055,n=26);k.boite('visiere' if 'visiere' in k.T else 'noir',*r.M(q,h-.30,.098),.19,.085,.06,.02,seg=2);[r.b(m,q+(i-1)*.115,.09+.0*i,.02,.10,.13,.34,.006,2) for i,m in enumerate(('kraft','noir','bordl'))]
    for e in(-1,1): k.boite('acierb',*r.M(e*(w/2+.010),h/2,d/2+w*.20),.020,h-.04,w*.40,.005,seg=2);[k.boite('grisc',*r.M(e*(w/2-.003),h*.80+i*.05,d/2+w*.20),.006,.012,w*.26,0) for i in range(5)]
def etau(k,x,y,z,ry=0): r=R(k,x,y,z,ry);r.b('bleul',0,.03,0,.16,.06,.18,.008,2);r.b('bleul',0,.11,-.03,.14,.11,.07,.012,2);r.b('bleul',0,.12,.07,.14,.09,.05,.012,2);r.c('acierc',(0,.09,.09),(0,.09,.22),.014,n=12);r.c('acierc',(-.09,.09,.21),(.09,.09,.21),.007,n=8)
def valise(k,x,y,z,ry,rg,m='noir',ouverte=False):
    r=R(k,x,y,z,ry);r.b(m,0,.055,0,.88,.10,.34,.016,3);r.b('acierc',0,.108,0,.86,.006,.32,.002)
    if ouverte: r.b('mousse' if 'mousse' in k.T else 'charp',0,.112,0,.82,.010,.29,.004);k.boite(m,*r.M(0,.27,-.20),.88,.34,.05,.016,seg=3,ry=ry)
    else: r.b(m,0,.145,0,.88,.07,.34,.016,3)
    [r.b('laiton',e*.28,.105,.173,.07,.05,.012,.003) for e in(-1,1)];r.t('caoutn',[(-.09,.09,.17),(-.09,.09,.215),(.09,.09,.215),(.09,.09,.17)],.009,8,.02,2)
def munitions(k,x,y,z,ry,m='vertl',lab='ocret'): r=R(k,x,y,z,ry);r.b(m,0,.09,0,.29,.18,.15,.008,2);r.b(m,0,.188,0,.30,.022,.16,.006,2);r.b(lab,0,.10,.077,.16,.07,.002,0);r.t('acierb',[(-.06,.20,0),(-.06,.225,0),(.06,.225,0),(.06,.20,0)],.006,6,.01,2)
def chargeur(k,x,y,z,ry=0): r=R(k,x,y,z,ry);r.b('noir',0,.012,0,.030,.022,.15,.004,2);r.b('acierc',0,.014,.078,.022,.014,.012,.002)
