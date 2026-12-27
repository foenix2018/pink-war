from zones.commun import *
from zones.mobilier import *
from zones.abri import *
from zones.rue import lettres
# Appartement, aile ouest : suites de GHJU et de LYLU (chambre, salle d'eau, sanitaires, dressing), salle de sport
CENTRE=(-6.4,1.7,-1.5);DMAX=26;SALE=.45;MOUILLE=.0;EXPO=3.2;COUPE=.6
H=3.50;X0=-10.75;XE=-4.66;XO=-8.09;XB=-8.31
def huisserie(k,x,z0,z1,h=2.65,ep=.22,mat='noyerf',led=None):
    """encadrement de porte dans une cloison d'axe z (épaisseur ep, centrée en x)"""
    m=(z0+z1)/2
    for z,e in((z0,1),(z1,-1)): k.boite(mat,x,h/2,z-e*.004,ep+.05,h,.05,.006)
    k.boite(mat,x,h+.02,m,ep+.05,.05,z1-z0+.09,.006);k.boite('acierc',x,.003,m,ep,.008,z1-z0,.001)
    if led: k.boite(led,x+ep/2+.028,h-.012,m,.006,.012,z1-z0-.1,0)
def tringle(k,x,y,z0,z1,rg,mats,long=.95):
    """penderie : barre, cintres et vêtements"""
    k.cyl('laiton',(x,y,z0),(x,y,z1),.012,n=12);z=z0+.07
    while z<z1-.05:
        m=str(rg.choice(mats));e=float(rg.uniform(.035,.06));L=long*float(rg.uniform(.72,1.));k.tuyau('acierc',[(x,y+.012,z),(x+.02,y+.045,z),(x,y+.06,z)],.003,5,.01,2);k.cyl('noyer',(x-.20,y-.10,z),(x,y-.035,z),.007,n=6);k.cyl('noyer',(x+.20,y-.10,z),(x,y-.035,z),.007,n=6)
        mou(k,m,x,y-.10-L/2,z,.44,L,e,5,6,ry=float(rg.normal(0,.05)),plis=.006,graine=int(rg.integers(999)));z+=e+float(rg.uniform(.012,.03))
def suite(k,dz,rg,p):
    Z=lambda z:z+dz;zn,zs=Z(-11.19),Z(-3.56)
    # ---- sols, plafonds
    lames(k,XO,XE,zn,zs,rg,p=(.40,.26,.26,.08))
    k.boite('coffs',(X0+XE)/2,H+.05,(zn+zs)/2,XE-X0,.10,zs-zn+.02,0)
    for z in(Z(-9.3),Z(-6.6),Z(-4.6)): k.boite('noyerf',(XO+XE)/2,H-.07,z,XE-XO,.14,.12,.008)
    # ---- cloisons
    mur(k,p['mur'],(-8.2,Z(-11.31)),(-8.2,Z(-3.45)),0,H,.22,[(2.34,3.74,0,2.65),(3.85,5.25,0,2.65),(5.58,6.98,0,2.65)],bas=None)
    t=[(5.10,6.75,0,2.65)] if dz==0 else [(4.95,6.59,0,2.65)]
    mur(k,'endc',(-4.55,zn-.12),(-4.55,zs+.11),0,H,.22,[(a+(zn-.12-Z(-11.31)) if 0 else a,b,c,d) for a,b,c,d in t])
    k.boite('endc',(XB+XE)/2,H/2,Z(-11.25),XE-XB+.0,H,.12,0) if dz==0 else mur(k,'endc',(-10.86,-3.45),(-4.55,-3.45),0,H,.22)
    mur(k,'endc',(-10.86,Z(-3.45)),(-4.55,Z(-3.45)),0,H,.22)
    for a,b in((-8.97,-7.57),(-7.46,-6.06),(-5.73,-4.33)): huisserie(k,-8.2,Z(a),Z(b),led='led')
    huisserie(k,-4.55,zn-.12+t[0][0],zn-.12+t[0][1],led=None)
    for x,s,q in((XO,1,((-11.19,-8.99),(-6.04,-5.75),(-4.31,-3.56))),(XE,-1,((-11.19,-6.13),(-4.40,-3.56)) if dz==0 else ((-11.19,-6.28),(-4.55,-3.56)))):
        for a,b in q: k.boite('noyerf',x+s*.008,.05,Z((a+b)/2),.016,.10,b-a,.003)
    # ---- tête de lit : lattes de noyer, lumière cachée, étagère, applique
    k.boite('noyerf',(XO+XE)/2,1.30,zn+.012,XE-XO,2.60,.018,0)
    c_='tolros' if dz==0 else 'tolble';ondulee(k,(XO+.02,.04,zn+.036),(1,0,0),(0,1,0),XE-XO-.04,2.56,rg,(0,0,1),(c_,));lettres(k,'passp','GHJU' if dz==0 else 'LYLU',(-6.38,2.05,zn+.050),(0,0,1),.34,.003);lettres(k,'passp','UNITÉ AEGIS',(-6.38,1.74,zn+.050),(0,0,1),.075,.003)
    k.boite('noyer',(XO+XE)/2,2.63,zn+.06,XE-XO,.05,.12,.006,seg=2);k.boite('led',(XO+XE)/2,2.668,zn+.05,XE-XO-.1,.012,.012,0)
    k.boite(p['tete'],-6.38,.86,zn+.085,1.92,.62,.05,.02,seg=2);[mou(k,p['tete'],-6.38+(i-1.5)*.475,.88,zn+.135,.47,.62,.10,6,8,plis=.001,graine=i) for i in range(4)]
    lit(k,-6.38,Z(-10.045),0,1.64,2.02,'noyer',p['drap'],p['couette'],rg,p['plaid'])
    for i,(u,m,r) in enumerate(((-.36,p['c1'],.05),(.30,p['c2'],-.09))): coussin(k,m,-6.38+u,.66,Z(-10.42),.46,.44,.17,ry=.12*(1-2*i),rx=-.55,rz=r,graine=i+20)
    for s,x in((-1,-7.54),(1,-5.215)):
        z=Z(-10.94);k.boite('noyer',x,.33,z,.43,.46,.46,.010,seg=2);k.boite('noyerf',x,.33,z+.233,.39,.40,.008,.003);k.boite('noyer',x,.42,z+.240,.37,.18,.014,.005);k.boite('noyer',x,.225,z+.240,.37,.18,.014,.005);[k.boite('laiton',x,y,z+.253,.12,.012,.014,.003) for y in(.42,.225)];[k.cyl('noir',(x+a*.17,0,z+b*.18),(x+a*.17,.11,z+b*.18),.012,n=10) for a in(-1,1) for b in(-1,1)]
        k.cyl('ceramn',(x,.56,z),(x,.70,z),.07,.045,n=26,ch=.006);k.cyl('laiton',(x,.70,z),(x,.76,z),.010,n=10);k.cyl(p['abat'],(x,.75,z),(x,.95,z),.135,.095,n=30,bouts=False);k.cyl(p['abat'],(x,.95,z),(x,.75,z),.093,.133,n=30,bouts=False);mou(k,'chaud',x,.83,z,.06,.08,.06,2.2,5)
    k.boite(p['l1'],-5.24,.572,Z(-10.80),.15,.022,.21,.003,ry=.3);tasse(k,-7.42,.56,Z(-10.80),'ivoireu',.4)
    # photos, affiche, miroir et banc sous les patères
    cadre(k,p['photo'],(XE-.004,1.72,Z(-8.55)),(-1,0,0),1.18,.90,'noyerf',.05);cadre(k,p['photo2'],(XE-.004,1.72,Z(-7.20)),(-1,0,0),.60,.46,'noir',.035)
    zp=Z(-3.57);k.boite('noyerf',-6.46,1.24,zp-.015,1.78,2.42,.02,.004)
    for x in np.arange(-7.31,-5.59,.085): k.boite('noyer',float(x),1.24,zp-.036,.060,2.42,.022,.004)
    k.boite('noyer',-6.46,1.80,zp-.055,1.70,.12,.03,.006,seg=2);k.boite('noyer',-6.46,2.30,zp-.15,1.76,.035,.28,.006,seg=2)
    for i,x in enumerate((-7.10,-6.68,-6.26,-5.84)): k.cyl('laiton',(x,1.80,zp-.07),(x,1.82,zp-.16),.009,n=10);mou(k,'laiton',x,1.825,zp-.165,.028,.028,.028,2.2,4)
    veste(k,-7.10,1.76,zp-.07,(0,0,-1),p['v1'],p['v2']);veste(k,-6.26,1.76,zp-.07,(0,0,-1),p['v3'],p['v3']);mou(k,p['c1'],-5.84,1.42,zp-.15,.30,.42,.16,3.2,7,plis=.006,graine=9);k.tuyau(p['c1'],[(-5.93,1.60,zp-.15),(-5.86,1.82,zp-.16),(-5.80,1.82,zp-.16),(-5.75,1.60,zp-.15)],.012,8,.05,3)
    for i,(m,x) in enumerate((('kraft',-7.05),(p['l1'],-6.62),('grisl',-6.05))): k.boite(m,x,2.318+.09,zp-.15,.32,.18,.23,.006,ry=.04*(i-1))
    k.boite('noyer',-6.46,.25,Z(-4.13),1.56,.36,.42,.010,seg=2);[k.boite('noyerf',x,.24,Z(-4.343),.46,.28,.010,.003) for x in(-6.97,-6.46,-5.95)];mou(k,p['banc'],-6.46,.49,Z(-4.13),1.54,.13,.42,7,10,plis=.0015,graine=2);[k.boite('noir',x,.035,Z(-4.13),.05,.07,.36,.004) for x in(-7.12,-5.80)];hors_degagement(k,bottes,k,-6.97,Z(-4.62),.3,'cuirb')
    tapis(k,-6.38,Z(-7.35),2.3,2.9,p['t1'],p['t2'],(p['t3'],p['t4']),0,0,rg)
    (hors_degagement(k,cachepot,k,-7.72,0,Z(-6.0)+.0,.19,rg,.36,'terren') if dz==0 else cachepot(k,-7.72,0,Z(-6.0)+.0,.19,rg,.36,'terren'));buisson(k,-7.72,.58,Z(-6.0),.34,1.0,rg,22)
    suspension(k,-6.38,2.42,Z(-7.6),H,'noir',.23,cuivre=p['cuivre'])
    # tablette murale ouest : livres, objets propres à chaque sœur
    k.boite('noyer',XO+.12,1.62,Z(-10.10),.24,.035,1.7,.006,seg=2);[k.boite('noir',XO+.09,1.555,Z(z),.17,.10,.012,.002) for z in(-10.8,-9.4)];livres(k,XO+.02,1.638,Z(-10.85),Z(-10.0),.18,1,rg,.26);cachepot(k,XO+.13,1.638,Z(-9.42),.075,rg,.13,'terrec','retombe');cadre(k,p['photo3'],(XO+.10,1.80,Z(-9.78)),(1,0,0),.22,.28,'laiton',.02)
    interrupteur(k,(XE,1.2,Z(-6.35) if dz==0 else Z(-6.50)),(-1,0,0));prises(k,XE,.34,Z(-9.0),(-1,0,0))
    # ---- salle d'eau : carrelage grand format, douche vitrée, meuble-vasque, miroir éclairé
    a,b=Z(-10.20),Z(-7.66)
    def sol(m,z0,z1,x0=X0,x1=XB,pas=.6):
        k.boite('joint',(x0+x1)/2,-.03,(z0+z1)/2,x1-x0,.05,z1-z0,0)
        for x in np.arange(x0,x1-.02,pas):
            for z in np.arange(z0,z1-.02,pas): k.boite(m,(x+min(x+pas,x1))/2,-.004,(z+min(z+pas,z1))/2,min(pas,x1-x)-.005,.016,min(pas,z1-z)-.005,.0015)
    sol(p['car'],a,b);sol(p['car'],Z(-7.44),Z(-6.12));k.boite('chene',(X0+XB)/2,-.03,Z(-4.73),XB-X0,.06,2.34,0)
    for z in(-10.31,-7.55,-6.01): mur(k,p['bain'] if z>-10 else p['bain'],(-10.86,Z(z)),(-8.31,Z(z)),0,H,.22)
    k.boite('endc',X0-.05,H/2,Z(-7.38),.10,H,7.9,0)
    # faïence sur trois murs
    def faience(m,P0,u,L,n,h=2.2,w=.30,q=.10):
        P0,u,n=[np.array(v,float) for v in(P0,u,n)]
        for j in range(int(h/q)):
            for i in range(-1,int(L/w)+1):
                s0,s1=max(0,i*w+(j%2)*w/2),min(L,(i+1)*w+(j%2)*w/2)-.004
                if s1-s0<.02: continue
                c=P0+u*(s0+s1)/2+np.array([0,j*q+q/2,0])+n*.004;d=np.abs(u)*(s1-s0)+np.abs(n)*.010+np.array([0,q-.004,0]);k.boite(m,*map(float,c),*map(float,d),0)
    faience(p['fai'],(X0,0,a),(1,0,0),XB-X0,(0,0,1));faience(p['fai'],(X0,0,a),(0,0,1),b-a,(1,0,0));faience(p['fai'],(X0,0,b),(1,0,0),XB-X0,(0,0,-1),1.2)
    x0,x1,z0,z1=-10.58,-9.60,Z(-10.16),Z(-8.88);k.boite('ceram',(x0+x1)/2-.06,.02,(z0+z1)/2,x1-x0+.14,.05,z1-z0+.02,.012,seg=2);k.boite('acier',(x0+x1)/2,.047,(z0+z1)/2,.62,.004,.07,.001)
    k.boite('verre',x1,1.0,(z0+z1)/2,.010,1.90,z1-z0,0);k.boite('noir',x1,1.955,(z0+z1)/2,.022,.02,z1-z0,.002);k.boite('noir',x1,.055,(z0+z1)/2,.022,.02,z1-z0,.002);k.boite('verre',(x0+x1)/2+.22,1.0,z1,.52,1.90,.010,0);k.boite('noir',(x0+x1)/2+.22,1.955,z1,.52,.02,.022,.002)
    k.tuyau('noir',[(X0+.03,1.05,z0+.62),(X0+.06,1.05,z0+.62),(X0+.06,2.12,z0+.62),(X0+.42,2.12,z0+.62),(X0+.42,2.06,z0+.62)],.011,10,.05);k.cyl('noir',(X0+.42,2.05,z0+.62),(X0+.42,2.035,z0+.62),.125,n=34);k.boite('noir',X0+.045,1.08,z0+.62,.05,.05,.30,.012,seg=2);[k.cyl('noir',(X0+.045,1.08,z0+.62+e*.17),(X0+.045,1.08,z0+.62+e*.21),.028,n=16) for e in(-1,1)];k.boite('acierc',X0+.07,1.42,z1-.30,.12,.012,.30,.003);[k.cyl(m,(X0+.07,1.426,z1-.40+i*.09),(X0+.07,1.60-.02*i,z1-.40+i*.09),.027,n=16) for i,m in enumerate(('ivoireu',p['l1'],'ocrel'))]
    xv,zv=-9.13,Z(-9.93);k.boite('noyer',xv,.56,zv,1.02,.46,.44,.008,seg=2);[k.boite('noyer',xv+e*.25,.56,zv+.226,.49,.42,.014,.005) for e in(-1,1)];[k.boite('laiton',xv+e*.05,.60,zv+.240,.012,.14,.014,.003) for e in(-1,1)];k.boite('ceramn',xv,.80,zv,1.04,.03,.46,.006,seg=2)
    k.cyl('ceram',(xv,.815,zv+.01),(xv,.90,zv+.01),.16,.205,n=40,bouts=False);k.cyl('ceram',(xv,.90,zv+.01),(xv,.83,zv+.01),.198,.13,n=40,bouts=False);k.cyl('ceram',(xv,.828,zv+.01),(xv,.832,zv+.01),.135,n=36);k.cyl('acier',(xv,.832,zv+.01),(xv,.836,zv+.01),.022,n=18);k.tuyau('noir',[(xv,.815,zv-.18),(xv,1.08,zv-.18),(xv,1.08,zv-.05),(xv,1.04,zv-.04)],.011,10,.05,4);k.cyl('noir',(xv+.07,.815,zv-.18),(xv+.07,.87,zv-.18),.013,n=12)
    k.boite('noir',xv,1.62,a+.022,.98,.98,.022,.006);k.boite('miroir',xv,1.62,a+.036,.94,.94,.006,0);[k.boite('neutre',xv+e*.485,1.62,a+.040,.012,.90,.012,0) for e in(-1,1)]
    k.tuyau('noir',[(XB-.02,1.10,b-.75),(XB-.07,1.10,b-.75),(XB-.07,1.10,b-.20),(XB-.02,1.10,b-.20)],.008,8,.02,3) if 0 else None
    for i,(m,x) in enumerate(((p['serv'],-9.92),('cremet',-9.50))): k.cyl('noir',(x-.17,1.36,b-.055),(x+.17,1.36,b-.055),.008,n=8);jete(k,m,[(x,.82,b-.085),(x,1.10,b-.085),(x,1.372,b-.055),(x,1.12,b-.030),(x,.95,b-.030)],(.30,0,0),rg,.003,7);[k.cyl('noir',(x+e*.17,1.36,b-.055),(x+e*.17,1.36,b),.006,n=6) for e in(-1,1)]
    for i in range(3): mou(k,('cremet',p['serv'],'cremet')[i],xv+.28,.235+i*.07,zv,.36,.065,.32,5,6,graine=i) if 0 else None
    k.boite('neutre',(X0+XB)/2,H-.10,(a+b)/2,1.2,.03,.12,.006);k.boite('noir',(X0+XB)/2,H-.07,(a+b)/2,1.26,.05,.16,.008)
    # ---- sanitaires
    zc=Z(-6.78);faience(p['fai'],(X0,0,Z(-7.44)),(0,0,1),1.32,(1,0,0),1.2);k.boite('ceram',X0+.08,.62,zc,.16,1.24,1.10,.006,seg=2);k.boite('noyer',X0+.09,1.255,zc,.20,.03,1.14,.006,seg=2);mou(k,'ceram',X0+.43,.31,zc,.52,.24,.37,3.2,10);mou(k,'ceram',X0+.43,.42,zc,.50,.045,.38,4,8);mou(k,'ceram',X0+.43,.452,zc,.49,.022,.37,5,8);k.boite('acierc',X0+.165,1.02,zc,.010,.15,.24,.004);[k.cyl('acier',(X0+.168,1.02,zc+e*.055),(X0+.176,1.02,zc+e*.055),.040,n=24) for e in(-1,1)]
    k.cyl('ivoireu',(X0+.38,.72,Z(-6.155)),(X0+.50,.72,Z(-6.155)),.055,n=24);k.cyl('noir',(X0+.36,.72,Z(-6.155)),(X0+.52,.72,Z(-6.155)),.008,n=8);cachepot(k,X0+.11,1.27,zc-.36,.07,rg,.12,'terrec','retombe');[k.boite(m,X0+.11,1.285+i*.022,zc+.34,.15,.020,.20,.002,ry=.1*i) for i,m in enumerate((p['l1'],'papier'))];cadre(k,'affrefuge',(-9.3,1.75,Z(-7.44)),(0,0,1),.42,.60,'noir',.0,False);k.boite('neutre',(X0+XB)/2,H-.10,zc,.9,.03,.10,.006);k.boite('noir',(X0+XB)/2,H-.07,zc,.96,.05,.14,.008)
    # ---- dressing : L de noyer ouvert, penderies, bacs, éclairage en bandeau
    x0,x1,z0,z1=-10.69,-10.10,Z(-5.76),Z(-3.88);xc=(x0+x1)/2;k.boite('noyerf',X0+.03,1.125,(z0+z1)/2,.02,2.25,z1-z0,0)
    for z in(z0+.012,(z0+z1)/2,z1-.012): k.boite('noyer',xc,1.125,z,x1-x0,2.25,.024,.004)
    for y in(.06,.50,1.98,2.238): k.boite('noyer',xc,y,(z0+z1)/2,x1-x0,.024,z1-z0,.004)
    k.boite('led',x1-.03,1.962,(z0+z1)/2,.010,.010,z1-z0-.1,0)
    for i in(0,1):
        za=z0+.03+i*(z1-z0)/2;zb=za+(z1-z0)/2-.06;tringle(k,xc,1.86,za,zb,rg,p['habits'],1.0 if i else .8)
        for j in(0,1): k.boite('noyer',x1-.012,.175+j*.20,(za+zb)/2,.02,.185,zb-za,.005);k.boite('laiton',x1+.004,.175+j*.20,(za+zb)/2,.012,.012,.16,.003)
        [mou(k,str(rg.choice(p['habits'])),xc,2.02+j*.055,(za+zb)/2+.10*(1-2*i),.36,.055,.30,5,5,graine=j) for j in range(3)]
    k.boite('noyer',-9.70,1.125,Z(-3.74),.80,2.25,.40,.008,seg=2);k.boite('miroir',-9.70,1.20,Z(-3.944),.62,1.80,.004,0);[k.boite('laiton',-9.70+e*.32,1.20,Z(-3.946),.014,1.84,.010,.002) for e in(-1,1)]
    k.boite('chene',-9.05,.42,Z(-5.55),.50,.06,.38,.010,seg=2) if 0 else None;hors_degagement(k,mou,k,p['banc'],-9.10,.22,Z(-4.85),.52,.42,.52,3.6,9,plis=.001,graine=8)
    suspension(k,-9.35,2.55,Z(-4.85),H,'noir',.15,cuivre=p['cuivre'])
def gym(k,rg):
    z0,z1=4.56,11.76
    # sol en dalles de caoutchouc, liseré, plafond technique noir
    for x in np.arange(X0,XE-.02,1.02):
        for z in np.arange(z0,z1-.02,1.02): k.boite('caoutn',(x+min(x+1.02,XE))/2,-.006,(z+min(z+1.02,z1))/2,min(1.02,XE-x)-.004,.018,min(1.02,z1-z)-.004,.002)
    k.boite('noir',(X0+XE)/2,-.05,(z0+z1)/2,XE-X0,.06,z1-z0,0);k.boite('coffs',(X0+XE)/2,H+.05,(z0+z1)/2,XE-X0,.10,z1-z0,0)
    mur(k,'endg',(-4.55,4.34),(-4.55,z1),0,H,.22,[(2.86,4.74,0,2.65)]);huisserie(k,-4.55,7.20,9.08,mat='acierb');mur(k,'coffs',(-10.86,4.45),(-4.55,4.45),0,H,.22);k.boite('coffs',X0-.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);k.boite('coffs',(X0+XE)/2,H/2,z1+.05,XE-X0,H,.10,0)
    for z in(5.9,8.3,10.7): k.ipe('acierb',(X0,H-.09,z),(XE,H-.09,z),.17,.10,.010)
    k.gaine('galva',(-10.25,H-.28,4.7),(-10.25,H-.28,11.6),.14,1.5,'acier')
    # bande peinte et chevrons, miroir mural sur trois panneaux
    k.boite('bordl',X0+.004,1.02,(z0+z1)/2,.008,.10,z1-z0,0);k.boite('noir',X0+.012,1.42,6.0,.024,2.16,1.62,.004)
    for i in range(3): z=7.30+i*1.42;k.boite('acierb',X0+.010,1.42,z+.62,.020,2.14,1.40,.003);k.boite('miroir',X0+.0215,1.42,z+.62,.004,2.08,1.36,0)
    k.boite('led',X0+.03,2.53,8.75,.012,.012,4.2,0)
    for x,l in((-9.0,'tube'),(-6.3,'tube')):
        for z in(7.1,9.5): k.boite('acierb',x,H-.235,z,.16,.05,1.9,.008);k.boite(l,x,H-.262,z,.10,.010,1.8,.003);[k.cyl('acierb',(x,H-.21,z+e),(x,H,z+e),.004,n=5,bouts=False) for e in(-.7,.7)]
    # espalier au mur nord et barre de traction
    for x in(-10.55,-9.98): k.boite('chene',x,1.35,4.62,.05,2.5,.10,.006,seg=2)
    for y in np.arange(.30,2.55,.19): k.cyl('chene',(-10.55,float(y),4.64),(-9.98,float(y),4.64),.018,n=12)
    # cage à squat, banc réglable, plateforme ; la barre appartient au jeu
    xg,xd,zr=-7.52,-5.58,(5.15,6.70);k.boite('chene',-6.55,.012,5.92,2.16,.026,2.56,.004);[k.boite('caout',-6.55+e*.92,.026,5.92,.30,.012,2.50,.003) for e in(-1,1)]
    for x in(xg,xd):
        for z in zr:
            k.boite('acierb',x,1.13,z,.075,2.24,.075,.006,seg=2);k.boite('acierb',x,.032,z,.16,.012,.16,.003);[k.cyl('noir',(x+e*.0378,y,z),(x+e*.0390,y,z),.011,n=8) for y in np.arange(.35,2.1,.10) for e in(-1,1)]
        for y in(.07,2.19): k.boite('acierb',x,y,sum(zr)/2,.07,.07,zr[1]-zr[0],.006,seg=2)
        k.boite('gris',x,.86,sum(zr)/2,.055,.055,zr[1]-zr[0]-.08,.006,seg=2);k.boite('jauneu',x,.86,sum(zr)/2,.058,.030,.40,.003)
    k.boite('acierb',-6.55,2.19,zr[0],1.90,.07,.07,.006,seg=2);k.cyl('acierc',(xg,2.19,zr[1]),(xd,2.19,zr[1]),.017,n=16);[k.cyl('noir',(-6.55+e*.42,2.19,zr[1]),(-6.55+e*.66,2.19,zr[1]),.021,n=14) for e in(-1,1)]
    for x,s in((-7.28,1),(-5.82,-1)): k.boite('acierb',x-.0,1.345,6.32,.06,.05,.13,.005,seg=2);k.boite('noir',x,1.372,6.32,.05,.012,.11,.003);k.boite('acierb',x-s*.12,1.30,6.42,.22,.08,.05,.006) if 0 else None;k.boite('acierb',(x+(xg if s>0 else xd))/2,1.335,6.53,abs(x-(xg if s>0 else xd))+.06,.06,.05,.005,seg=2);k.boite('acierb',x,1.335,6.42,.05,.05,.24,.005,seg=2)
    k.boite('acierb',-6.55,.06,5.55,.50,.05,.07,.006,seg=2);k.boite('acierb',-6.55,.06,6.55,.50,.05,.07,.006,seg=2);k.boite('acierb',-6.55,.21,6.05,.07,.07,1.10,.006,seg=2,rx=.0);[k.boite('acierb',-6.55,.13,z,.06,.16,.06,.005) for z in(5.55,6.55)];k.boite('acierb',-6.55,.32,5.95,.06,.20,.06,.005);mou(k,'cuirn',-6.55,.455,5.86,.29,.075,.96,7,10,plis=.0006);mou(k,'cuirn',-6.55,.455,6.55,.29,.075,.36,6,8)
    for x in(-7.52,-5.58):
        for i,(r,e,m) in enumerate(((.225,.045,'caout'),(.225,.045,'caout'),(.17,.035,'bordl'))): s=1 if x>-6.5 else -1;q=x+s*(.075+i*.052);k.cyl(m,(q-e/2,.50+0*i,5.15),(q+e/2,.50,5.15),r,n=40,ch=.007);k.cyl('acierc',(q-e/2-.001,.50,5.15),(q+e/2+.001,.50,5.15),.040,n=20)
        k.cyl('acierc',(x,.50,5.15),(x+(1 if x>-6.5 else -1)*.27,.50,5.15),.024,n=16)
    # râtelier d'haltères : trois rangs inclinés, haltères hexagonaux
    xr=-9.83
    for z in(7.12,9.29): k.boite('acierb',xr-.18,.66,z,.06,1.32,.09,.006,seg=2);k.boite('acierb',xr,.035,z,.74,.06,.09,.008,seg=2);k.boite('acierb',xr+.02,.55,z,.05,1.05,.06,.006,rz=.42)
    for j,(y,x,n,r) in enumerate(((.34,xr+.14,6,.085),(.76,xr+.0,7,.072),(1.16,xr-.12,8,.060))):
        for e in(-.13,.13): k.boite('acierb',x+e,y-r+.0-.012+(-e*.36),8.205,.045,.022,2.18,.004)
        for i in range(n):
            z=7.30+i*1.82/(n-1);a=.36;c,s=np.cos(a),np.sin(a);P=lambda u,h=0:(float(x+u*c),float(y+h-u*s),float(z))
            for u0,u1 in((-.185,-.075),(.075,.185)): k.cyl('caout',P(u0),P(u1),r,n=6,ch=.008)
            k.cyl('acierc',P(-.08),P(.08),.015,n=14);k.boite('acierc',*P(.1875),.004,.035,.05,.001,rz=-a) if 0 else None
    # rameur : rail, volant ajouré, repose-pieds ; siège et poignée appartiennent au jeu
    k.boite('acierc',-8.35,.255,10.375,1.72,.055,.075,.008,seg=2);k.boite('noir',-8.35,.286,10.375,1.70,.010,.040,.002);k.boite('noir',-9.14,.13,10.375,.09,.26,.46,.02,seg=2);k.cyl('noir',(-7.10,.40,10.30),(-7.10,.40,10.45),.275,n=48,ch=.012);[k.boite('sombre',-7.10+.17*np.cos(a),.40+.17*np.sin(a),10.45+.004,.16,.022,.004,0,rz=float(a)) for a in np.arange(12)*.5236];k.cyl('acierb',(-7.10,.40,10.44),(-7.10,.40,10.462),.05,n=24);k.boite('noir',-7.10,.09,10.375,.24,.18,.40,.02,seg=2);k.boite('noir',-7.52,.33,10.375,.13,.22,.10,.012,seg=2);[k.boite('sombre',-7.74,.33,10.375+e*.13,.05,.27,.115,.012,seg=2,rz=.55) for e in(-1,1)];k.tuyau('acierc',[(-7.10,.62,10.375),(-7.14,.98,10.375)],.016,10);k.boite('noir',-7.17,1.02,10.375,.05,.17,.21,.014,seg=2,rz=.25);k.boite('ecrane',-7.197,1.025,10.375,.004,.11,.16,0,rz=.25)
    # vestiaire bas, casier haut, serviettes, gourdes
    x,z=-5.20,10.73;k.boite('gris',x,.96,z,.70,1.86,.72,.012,seg=2);[k.boite('grisc',x-.352,.96,z+e*.178,.012,1.76,.345,.005) for e in(-1,1)];[k.boite('noir',x-.360,1.55+i*.05,z+e*.178,.006,.016,.20,0) for e in(-1,1) for i in range(4)];[k.boite('acierc',x-.366,1.02,z+e*.03,.014,.12,.022,.004) for e in(-1,1)];[mou(k,m,x-.02,1.925+i*.062,z,.40,.062,.34,5,6,graine=i) for i,m in enumerate(('cremet','roset','bleuc'))]
    x,z=-10.34,10.545;k.boite('chene',x,.44,z,.56,.05,.90,.008,seg=2);[k.boite('acierb',x,.21,z+e*.38,.50,.42,.045,.006) for e in(-1,1)];mou(k,'cuirn',x,.492,z,.55,.065,.89,8,10,plis=.0008);[k.cyl(m,(x+.1,0+.0,z+e),(x+.1,.24,z+e),.042,n=20,ch=.006) for m,e in(('bordl',-.12),('bleul',.10))]
    x,z=-4.975,5.015;k.boite('acierb',x,.56,z,.50,1.10,.80,.008,seg=2);k.boite('chene',x,1.125,z,.54,.03,.84,.006,seg=2);[k.boite('noir',x-.253,.24+i*.33,z,.010,.27,.72,.004) for i in range(3)];[mou(k,m,x-.10,1.14+.085,z+e,.17,.17,.17,2,8) for m,e in(('bordl',-.24),('grisl',.02))];mou(k,'bleul',x+.06,1.20,z+.24,.13,.13,.13,2,8)
    [k.cyl(m,(-4.80,1.70+i*.09,6.0),(-4.80,1.70+i*.09,6.50),.030,n=16,ch=.006) for i,m in enumerate(('roset','bleut','grisl'))];[k.boite('noir',-4.72,1.70+i*.09,z,.12,.014,.02,.002) for i in range(3) for z in(6.06,6.44)]
    veste(k,-4.68,1.72,10.02,(-1,0,0),'bordt','lainec');k.cyl('laiton',(-4.66,1.74,10.02),(-4.78,1.76,10.02),.009,n=10);k.extincteur('rouge','noir',XE,.85,6.78,(-1,0,0));cadre(k,'affaegis',(-4.664,1.95,5.02),(-1,0,0),.62,.88,'noir',.0,False);interrupteur(k,(XE,1.2,9.32),(-1,0,0));k.boite('noir',-8.9,2.75,z1-.06,.34,.22,.14,.02,seg=2);k.boite('noir',-6.2,2.75,z1-.06,.34,.22,.14,.02,seg=2)
def geometrie():
    k=Kit();palette(k);abri(k,'gris',False,bordt=None,laine=None,lainec=None,roset=None);k.mat('tolros','a88e96','tole',.6,.25);k.mat('tolble','6c8296','tole',.6,.25);rg=np.random.default_rng(83)
    suite(k,0,rg,dict(mur='endb',tete='bordt',drap='cremet',couette='laine',plaid='bordt',c1='roset',c2='bordt',abat='cremet',l1='bordl',photo='photo0',photo2='photo4',photo3='photo2',v1='bordt',v2='lainec',v3='lainef',banc='cuirb',t1='lainef',t2='bordt',t3='roset',t4='lainec',cuivre='cuivre',car='ceramn',fai='ceram',bain='endb',serv='roset',habits=['bordt','lainef','laine','roset','cremet','lainef']))
    suite(k,7.85,rg,dict(mur='endg',tete='bleut',drap='cremet',couette='lainef',plaid='bleuc',c1='bleuc',c2='cremet',abat='cremet',l1='bleul',photo='photo3',photo2='photo1',photo3='photo0',v1='bleut',v2='lainec',v3='laine',banc='cuirn',t1='lainef',t2='bleut',t3='bleuc',t4='lainec',cuivre='laiton',car='ceramn',fai='ceramv',bain='endg',serv='bleuc',habits=['bleut','lainef','laine','bleuc','lainef','cremet']))
    gym(k,rg);[garnir(k,rg,XO,XE,a,b,0,2,types=(2,1)) for a,b in((-11.2,-3.6),(-3.3,4.2))];return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('endc',-1.5,1.7,-1,.1,3.4,24,0);k.boite('parq',-3.2,-.05,-1,3.2,.1,24,0);k.boite('led',-3.4,3.1,-1,.05,.05,18,0);return fin(k)
def observateurs():
    o=[]
    for d in(0,7.85): o+=[(x,y,z+d) for x in(-7.8,-6.4,-5.0) for y in(.45,1.7,2.6) for z in(-8.7,-7.2,-5.6,-4.7)]+[(x,y,z+d) for x in(-9.4,-8.7) for y in(.5,1.7) for z in(-9.3,-8.4,-6.8,-5.3,-4.6)]
    return o+[(x,y,z) for x in(-10.2,-8.8,-7.0,-5.2) for y in(.5,1.7,2.6) for z in(5.2,7.6,9.6,11.2)]+[(-3.6,1.7,-5.3),(-3.6,1.7,2.4),(-3.6,1.7,8.1)]
def lumieres(g):
    g['nuit'](.05,(.52,.47,.55))
    for d,c in((0,(1,.70,.46)),(7.85,(1,.78,.58))):
        lampe(g,(-6.38,2.38,-7.6+d),46,c,.06);lampe(g,(-6.38,3.0,-7.6+d),10,c,.2);lampe(g,(-9.35,2.50,-4.85+d),20,c,.05)
        for x in(-7.54,-5.215): lampe(g,(x,.98,-10.94+d),9,(1,.68,.40),.05);lampe(g,(x,.72,-10.90+d),5,(1,.68,.40),.05)
        g['surface']((-6.38,2.70,-11.10+d),(-6.38,3.4,-10.6+d),14,(1,.72,.45),3.2,.04)
        g['surface']((-9.55,3.36,-8.9+d),(-9.55,0,-8.9+d),44,(1,.92,.82),1.2,.2);g['surface']((-9.55,3.36,-6.78+d),(-9.55,0,-6.78+d),24,(1,.92,.82),.9,.2)
        for x in(-9.645,-8.615): g['surface']((x,1.62,-10.12+d),(x,1.5,-8.5+d),6,(1,.92,.82),.05,.9)
    for x in(-9.0,-6.3):
        for z in(7.1,9.5): g['surface']((x,3.22,z),(x,0,z),46,(.90,.95,1),.12,1.8)
    g['surface']((-10.70,2.52,8.75),(-9.5,3.5,8.75),14,(1,.75,.48),.05,4.1)
