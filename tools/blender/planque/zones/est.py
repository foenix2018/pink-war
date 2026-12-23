from zones.commun import *
from zones.mobilier import *
from zones.abri import *
# Appartement, aile est : tenues (capsules nano devant la baie), armurerie, atelier nano et baie de NOX
CENTRE=(7.7,1.7,0.);DMAX=26;SALE=.55;MOUILLE=.0;EXPO=3.2*.68;COUPE=.6
X0=4.66;X1=10.75;H=3.50
def huis(k,z0,z1,h=2.65):
    m=(z0+z1)/2
    for z,e in((z0,1),(z1,-1)): k.boite('acierb',4.55,h/2,z-e*.004,.27,h,.05,.006)
    k.boite('acierb',4.55,h+.02,m,.27,.05,z1-z0+.09,.006);k.boite('acierc',4.55,.003,m,.22,.008,z1-z0,.001);k.boite('led',4.55+.139,h-.012,m,.006,.012,z1-z0-.1,0)
def plafond(k,z0,z1,poutres,tubes,mat='tube'):
    k.boite('coffs',(X0+X1)/2,H+.05,(z0+z1)/2,X1-X0,.10,z1-z0,0)
    for z in poutres: k.ipe('acierb',(X0,H-.09,z),(X1,H-.09,z),.17,.10,.010)
    for x,z,l in tubes: k.boite('acierb',x,H-.235,z,.16,.05,l+.1,.008);k.boite(mat,x,H-.262,z,.10,.010,l,.003);[k.cyl('acierb',(x,H-.21,z+e*l*.36),(x,H,z+e*l*.36),.004,n=5,bouts=False) for e in(-1,1)]
def dallage(k,mat,z0,z1,pas=1.0,y=0.):
    k.boite('joint',(X0+X1)/2,y-.045,(z0+z1)/2,X1-X0,.05,z1-z0,0)
    for x in np.arange(X0,X1-.02,pas):
        for z in np.arange(z0,z1-.02,pas): k.boite(mat,(x+min(x+pas,X1))/2,y-.012,(z+min(z+pas,z1))/2,min(pas,X1-x)-.005,.024,min(pas,z1-z)-.005,.002)
def panneaux(k,mat,z0,z1,y0,y1,x=X1,s=-1,l=1.02,rail='acierb'):
    """bardage de grands panneaux vissés sur ossature, joints creux"""
    k.boite('noir',x-s*-.004*0+s*.004,(y0+y1)/2,(z0+z1)/2,.008,y1-y0,z1-z0,0);n=max(1,round((z1-z0)/l));q=(z1-z0)/n
    for i in range(n):
        c=z0+(i+.5)*q;k.boite(mat,x+s*.018,(y0+y1)/2,c,.022,y1-y0-.012,q-.012,.004,seg=2)
        for a in(-1,1):
            for y in(y0+.10,(y0+y1)/2,y1-.10): k.cyl(rail,(x+s*.028,y,c+a*(q/2-.07)),(x+s*.032,y,c+a*(q/2-.07)),.010,n=10)
def bacacc(k,x,y,z,w,h,d,mat,lab):
    """bac de rangement ouvrant vers −x : poignée, porte-étiquette, fermoirs"""
    k.boite(mat,x,y+h/2,z,d,h,w,.012,seg=2);k.boite('noir',x,y+h-.012,z,d+.012,.022,w+.012,.006,seg=2);k.boite('papier',x-d/2-.002,y+h*.42,z,.003,h*.22,w*.42,0);k.boite(lab,x-d/2-.004,y+h*.42,z-w*.17,.003,h*.22,.018,0);k.boite('noir',x-d/2-.012,y+h*.70,z,.022,.018,w*.30,.004);[k.boite('acierc',x-d/2-.006,y+h-.045,z+e*w*.36,.012,.05,.026,.003) for e in(-1,1)]
def casquepose(k,x,y,z,ry,mat,vis):
    M=repere(x,y,z,ry);mou(k,mat,*M(0,.135,-.01),.225,.25,.27,2.3,12,ry=ry);mou(k,vis,*M(0,.150,.045),.205,.095,.215,2.6,10,ry=ry);k.boite('noir',*M(0,.045,.075),.12,.05,.11,.02,ry=ry,seg=2);[k.cyl('acierb',M(e*.105,.13,-.01),M(e*.122,.13,-.01),.036,n=18,ch=.004) for e in(-1,1)]
def tenues(k,rg):
    z0,z1=-11.31,-4.16
    dallage(k,'betcirc',z0,z1,1.02);plafond(k,z0,z1,(-9.6,-7.7,-5.8),((6.6,-6.75,2.0),(9.0,-6.75,2.0)),'tubec')
    # murs : séparation avec l'armurerie, mur est derrière la réserve, retour sur le salon
    mur(k,'endc',(4.55,z0),(4.55,-4.05),0,H,.22,[(1.31,3.25,0,2.65)],bas='coffs',hb=1.02);huis(k,-10.0,-8.06)
    k.boite('endc',X1+.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);k.boite('endc',(4.44+X1)/2,H/2,-4.05,X1-4.44,H,.22,0);panneaux(k,'noyer',-11.2,-8.75,1.02,3.05);k.boite('coffs',X1-.006,.51,-9.98,.012,1.02,2.5,0)
    k.boite('acierb',X1-.012,.05,-7.7,.024,.10,7.0,.003);k.boite('acierb',(X0+X1)/2,.05,-4.172,X1-X0,.10,.024,.003)
    # baie : même menuiserie que le salon
    k.boite('coffc',(X0+X1)/2,.58,-11.46,X1-X0+.2,1.16,.30,0);k.boite('chene',(X0+X1)/2,1.185,-11.42,X1-X0,.045,.40,.008,seg=2);k.boite('acierb',(X0+X1)/2,3.46,-11.44,X1-X0+.2,.24,.28,.01);k.boite('acierb',(X0+X1)/2,2.78,-11.47,X1-X0,.045,.10,.004)
    for x in(X0+.04,6.68,8.73,X1-.04): k.boite('acierb',x,2.29,-11.47,.075,2.2,.13,.006);k.boite('acierc',x,2.29,-11.402,.020,2.14,.008,0)
    # estrade technique des capsules : podium larmé éclairé par dessous, rails et tuyaux de nano
    for x in(6.68,9.18):
        k.cyl('larm',(x,.0,-10.21),(x,.022,-10.21),1.22,n=48,ch=.006);k.cyl('acierc',(x,.0,-10.21),(x,.014,-10.21),1.255,n=48)
    k.boite('grille',7.93,.004,-8.72,5.0,.012,.34,0);[k.boite('acierc',7.93,.003,-8.72+e*.18,5.06,.016,.026,.002) for e in(-1,1)]
    for x,c in((6.68,'lrose'),(9.18,'lbleu')):
        k.boite(c,x,-.004,-8.72,1.4,.008,.05,0);k.tuyau('caoutn',[(x+.9,.06,-9.45),(x+.9,.045,-9.0),(x+.55,.045,-8.92),(x+.55,-.01,-8.80)],.028,10,.08,4)
        [k.tuyau('acierc',[(x+d,H,-10.9),(x+d,H-.16,-10.9),(x+d,H-.16,-10.30),(x+d*.7,H-.38,-10.21)],.020,10,.06,4) for d in(-.35,.35)]
    # réserve des accessoires : portique d'acier noir, cinq travées, éclairage de tablette
    xa,xb,za,zb=10.03,10.69,-8.62,-5.18;xc=(xa+xb)/2;n=5;q=(zb-za)/n
    k.boite('noyerf',X1-.05,1.26,(za+zb)/2,.018,2.46,zb-za,0)
    for i in range(n+1):
        z=za+i*q;[k.boite('acierb',x,1.245,z,.045,2.49,.045,.005) for x in(xa+.02,xb-.02)]
    for y in(.09,.76,1.44,1.98,2.47): k.boite('noyer' if y<2.4 else 'acierb',xc,y,(za+zb)/2,xb-xa-.02,.030,zb-za,.004);k.boite('acierc',xa+.006,y,(za+zb)/2,.012,.034,zb-za,.002)
    for y in(1.42,1.96,2.45): k.boite('led',xa+.05,y,(za+zb)/2,.012,.010,zb-za-.1,0)
    for i in range(n):
        z=za+(i+.5)*q;bacacc(k,xc+.02,.107,z,q-.10,.52,.52,('grisl','bleul','grisl','bordl','grisl')[i],('bordt','bleuc','ocret','roset','bleut')[i])
        bacacc(k,xc+.02,1.997,z,q-.12,.30,.48,('noir','grisl','noir','grisl','noir')[i],'ocret')
    for i,(m,v) in enumerate((('laqueb','laque'),('laque','framb'),('laqueb','bleut'))): casquepose(k,10.33,1.457,za+(i*2+.5)*q,-np.pi/2+.15*(1-i),m,v)
    for i in(1,3):
        z=za+(i+.5)*q
        for j in range(3): mou(k,('lainef','bordt','lainef')[j] if i==1 else ('lainef','bleut','laine')[j],10.33,1.49+j*.075,z,.34,.07,.44,5,6,graine=j+i,ry=.05*j)
    z=za+.5*q;[mou(k,'cuirn',10.28,.83+0*j,z+e*.13,.30,.115,.105,3,8,ry=.1*e) for j in(0,) for e in(-1,1)]
    z=za+1.5*q;[(k.boite('noir',10.30,.80,z+e*.13,.27,.05,.10,.02,seg=2),mou(k,'cuirn',10.32,.90,z+e*.13,.20,.18,.10,3,8),k.cyl('cuirn',(10.36,.92,z+e*.13),(10.36,1.10,z+e*.13),.055,.062,n=20)) for e in(-1,1)]
    z=za+2.5*q;k.cyl('acierb',(10.02+.06,1.34,z-.26),(10.08,1.34,z+.26),.010,n=8) if 0 else None;[mou(k,m,10.32,1.10-.0,z+e,.42,.56,.05,5,6,ry=1.5,plis=.006,graine=int(e*50+9)) for m,e in(('bordt',-.18),('lainef',-.05),('bleut',.09),('laine',.21))];k.cyl('acierc',(10.32,1.40,z-.30),(10.32,1.40,z+.30),.010,n=8)
    z=za+3.5*q;[(k.boite('acierc',10.34,.785,z+e*.15,.20,.02,.12,.004),mou(k,'laque',10.33,.88,z+e*.15,.17,.17,.13,2.8,9),k.boite('laque',10.33,.97,z+e*.15,.10,.10,.10,.02,seg=2)) for e in(-1,1)]
    z=za+4.5*q;[k.boite(m,10.33,.795+i*.075,z,.34,.066,.42,.008,seg=2,ry=.04*(i-1)) for i,m in enumerate(('noir','grisl','noir','bordl'))]
    # mur sud : patères, vestes, sacs de sport ; banc
    k.boite('noyerf',7.90,1.20,-4.166,2.0,2.18,.016,.003)
    for x in np.arange(6.94,8.86,.085): k.boite('noyer',float(x),1.20,-4.186,.060,2.18,.022,.004)
    k.boite('noyer',7.90,1.80,-4.208,1.92,.12,.03,.006,seg=2);k.boite('noyer',7.90,2.25,-4.30,1.92,.035,.28,.006,seg=2)
    for i,x in enumerate((7.12,7.62,8.12,8.62)): k.cyl('laiton',(x,1.80,-4.22),(x,1.82,-4.32),.009,n=10);mou(k,'laiton',x,1.825,-4.325,.028,.028,.028,2.2,4)
    veste(k,7.12,1.76,-4.24,(0,0,-1),'bordt','lainec');veste(k,7.62,1.76,-4.24,(0,0,-1),'lainef','roset');veste(k,8.62,1.76,-4.24,(0,0,-1),'bleut','lainec')
    for i,x in enumerate((7.2,7.7,8.3)): k.boite(('kraft','grisl','kraft')[i],x,2.268+.09,-4.30,.34,.18,.24,.006,ry=.04*(i-1))
    k.boite('noyer',7.90,.42,-4.62,1.86,.06,.40,.010,seg=2);[k.boite('acierb',x,.20,-4.62,.05,.40,.36,.005) for x in(7.08,8.72)];mou(k,'cuirn',7.90,.475,-4.62,1.84,.07,.39,8,10,plis=.0008);bottes(k,7.45,-4.60,.2,'cuirn')
    for x,m,f in((6.08,'roset','bordt'),(6.68,'bleuc','bleut')): mou(k,m,x,.17,-4.55,.44,.32,.27,3.4,9,plis=.004,graine=int(x*10));k.boite(f,x,.20,-4.55,.10,.31,.29,.02,seg=2);k.tuyau('noir',[(x-.12,.28,-4.44),(x-.08,.44,-4.42),(x+.08,.44,-4.42),(x+.12,.28,-4.44)],.011,8,.05,3)
    k.boite('noir',5.45,1.45,-4.166,.94,2.06,.022,.006);k.boite('miroir',5.45,1.45,-4.180,.88,2.00,.006,0);k.boite('neutre',5.45,2.535,-4.20,.86,.012,.03,0)
    k.extincteur('rouge','noir',X0,.85,-7.55,(1,0,0));interrupteur(k,(X0,1.2,-7.78),(1,0,0));cadre(k,'affaegis',(X0+.004,1.85,-6.6),(1,0,0),.70,1.0,'noir',.0,False);cachepot(k,5.05,0,-4.62,.20,rg,.40,'terren');buisson(k,5.05,.64,-4.62,.34,1.05,rg,22)
def armes(k,rg):
    z0,z1=-3.94,2.99
    dallage(k,'resineg',z0,z1,1.02);plafond(k,z0,z1,(-2.6,-.4,1.8),((6.3,.1,2.0),(9.1,.1,2.0)))
    mur(k,'endg',(4.55,-4.05),(4.55,3.10),0,H,.22,[(2.86,4.51,0,2.65)],bas='coffs',hb=1.02);huis(k,-1.19,.46);k.boite('endg',X1+.05,H/2,(z0+z1)/2,.10,H,z1-z0+.2,0);panneaux(k,'gris',-.45,2.95,.12,2.55,l=.85)
    k.boite('coffs',(X0+X1)/2,H/2,-3.99,X1-X0,H,.10,0)
    # mur d'armes : cadre d'acier, panneaux gainés de feutre, trois rangs éclairés ; les armes sont posées par le jeu
    k.boite('acierb',7.6,1.60,-3.80,5.60,2.64,.22,.010,seg=2);k.boite('lainef',7.6,1.62,-3.683,5.36,2.40,.012,0)
    for x in(5.78,7.0,8.6,10.0): pass
    for x in(4.93,6.70,8.55,10.27): k.boite('acierb',x,1.62,-3.665,.05,2.40,.05,.005)
    for y in(.42,1.28,2.10,2.84): k.boite('acierb',7.6,y,-3.655,5.40,.05,.07,.006,seg=2)
    for y in(1.245,2.065,2.805): k.boite('neutre',7.6,y,-3.632,5.2,.010,.018,0)
    for x in(5.8,7.62,9.42):
        for y in(.60,1.45,2.27): k.boite('noyer',x,y-.02,-3.60,1.20,.022,.13,.004,seg=2);[k.boite('cuirn',x+e*.34,y+.0,-3.58,.05,.03,.09,.006) for e in(-1,1)]
    k.boite('acierb',7.6,2.98,-3.78,5.7,.10,.28,.008,seg=2);k.boite('lrose',7.6,2.925,-3.655,5.2,.010,.012,0)
    # vitrine basse : tiroirs de noyer, plateau de cuir sous verre
    k.boite('noyer',7.60,.235,-3.14,4.66,.44,.58,.010,seg=2);k.boite('acierb',7.60,.035,-3.14,4.60,.07,.54,.004);k.boite('acierb',7.60,.468,-3.14,4.70,.030,.63,.006,seg=2);k.boite('cuirn',7.60,.486,-3.14,4.58,.006,.52,0)
    for i in range(6): x=5.27+(i+.5)*4.66/6;k.boite('noyer',x,.25,-2.846,4.66/6-.014,.36,.014,.004);k.boite('laiton',x,.36,-2.832,.16,.014,.014,.003);k.boite('laiton',x,.20,-2.8375,.07,.028,.003,0)
    # caisses de transport en coin
    for x in(5.15,10.10): k.boite('gris',x,.22,-2.835,.70,.42,.39,.022,seg=2);k.boite('noir',x,.29,-2.835,.71,.018,.40,.003);[k.boite('acierc',x+e*.20,.30,-2.632,.06,.08,.014,.004) for e in(-1,1)];k.boite('caout',x,.17,-2.630,.18,.03,.03,.006,seg=2);[k.boite('caoutn',x+a*.33,.22+b*.19,-2.835+c*.175,.055,.05,.05,.008) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    image(k,'aegis',(5.15,.38,-2.636),(0,0,1),.10,.08,alpha=True,d=.003)
    # rayonnage de réserve
    M=repere(10.29,0,-1.53,-np.pi/2)
    for u in(-.86,.86): [k.boite('acierb',*M(u,1.08,v),.045,2.16,.045,.005) for v in(-.20,.20)]
    for i,y in enumerate((.10,.62,1.14,1.66,2.14)):
        k.boite('gris',10.29,y,-1.53,.46,.028,1.76,.004);k.boite('acierb',10.055,y,-1.53,.014,.05,1.76,.003)
        if i<4:
            for j in range(3): bacacc(k,10.29,y+.016,-1.53+(j-1)*.565,.50,.30+.04*((i+j)%3),.40,('vertl','grisl','noir','bleul')[(i*2+j)%4],('ocret','roset','bleuc')[(i+j)%3])
    k.boite('vertl',9.39,.19,-2.38,.40,.36,.60,.016,seg=2);k.boite('noir',9.39,.27,-2.38,.41,.016,.61,.003);[k.boite('acierc',9.185,.28,-2.38+e*.18,.014,.07,.05,.003) for e in(-1,1)];k.boite('papier',9.188,.17,-2.38,.003,.10,.22,0)
    # établi d'entretien mural (mur est, faible épaisseur) : plan rabattable, panneau perforé, outils
    k.boite('chene',10.58,.96,1.30,.30,.045,1.9,.008,seg=2);[k.entre('acierb',(10.42,.86,z-.02),(10.74,.90,z+.02)) for z in(.55,2.05)];[k.boite('acierb',10.62,.80,z,.24,.03,.03,.003,rz=.9) for z in(.55,2.05)]
    k.boite('charp',10.705,1.55,1.30,.012,.86,1.86,.003);[k.cyl('noir',(10.700,1.18+j*.09,.45+i*.09),(10.6975,1.18+j*.09,.45+i*.09),.006,n=6) for i in range(20) for j in range(9)]
    for i,(z,l) in enumerate(((.55,.20),(.72,.24),(.89,.17),(1.06,.26),(1.23,.22))): k.cyl('acierc',(10.685,1.78-l,z),(10.685,1.72,z),.006,n=8);k.cyl(('bordl','bleul','ocrel')[i%3],(10.685,1.70,z),(10.685,1.82,z),.015,n=12,ch=.004)
    for z,r in((1.55,.07),(1.75,.05)): k.cyl('acierc',(10.695,1.62,z),(10.680,1.62,z),r,n=26);k.cyl('noir',(10.679,1.62,z),(10.676,1.62,z),r*.35,n=16)
    k.boite('noir',10.56,1.00,.72,.22,.03,.36,.006,seg=2);[k.cyl('laiton',(10.50+.05*(i%3),1.015,.60+.05*(i//3)),(10.50+.05*(i%3),1.06,.60+.05*(i//3)),.010,n=10) for i in range(12)];tasse(k,10.55,.985,1.55,'bordl',.5);lampebureau(k,10.60,.985,1.98,-2.0)
    [k.boite(m,10.56,.99+i*.02,1.20,.18,.018,.26,.002,ry=.1*i) for i,m in enumerate(('kraft','bleul'))]
    # tapis de tir, cible d'entraînement, consignes ; mur sud
    k.boite('endg',(4.44+X1)/2,H/2,3.10,X1-4.44,H,.22,0);k.boite('caoutn',7.4,.006,.6,3.6,.012,1.9,.004);[k.boite('jauneu',7.4,.0125,.6+e*.90,3.5,.001,.04,0) for e in(-1,1)]
    k.boite('noyer',7.55,1.62,2.965,2.7,1.62,.05,.006,seg=2);k.boite('liege',7.55,1.62,2.938,2.58,1.50,.008,0);[image(k,n,(x,y,2.932),(0,0,-1),w,h,d=.002) for n,x,y,w,h in(('affrefuge',6.65,1.62,.70,1.0),('photo4',7.62,1.95,.52,.40),('photo1',8.30,1.82,.52,.40),('photo2',7.66,1.40,.46,.36))];[k.boite('papier',x,y,2.931,.21,.29,.002,0,rz=r) for x,y,r in((8.20,1.30,.06),(8.50,1.33,-.05))]
    for x,w in((5.55,1.1),(9.55,1.1)): k.boite('gris',x,.90,2.74,w,1.80,.46,.012,seg=2);[k.boite('grisc',x+e*w*.25,.90,2.505,w*.485,1.70,.012,.005) for e in(-1,1)];[k.boite('noir',x+e*w*.25,1.52+i*.05,2.497,w*.28,.016,.006,0) for e in(-1,1) for i in range(4)];[k.boite('acierc',x+e*.03,.96,2.492,.022,.12,.014,.004) for e in(-1,1)];k.boite('acierb',x,.04,2.74,w-.04,.08,.42,.003)
    k.boite('kraft',5.45,1.90,2.74,.50,.20,.34,.006,ry=.1);k.boite('grisl',9.70,1.92,2.74,.44,.24,.34,.010,seg=2)
    k.chemin('galva',(4.95,H-.32,-3.6),(4.95,H-.32,2.9),.26,.05,[('cable',.012),('noir',.016),('cable',.010)],H,1.6);interrupteur(k,(X0,1.2,.76),(1,0,0));prises(k,X0,.34,2.0,(1,0,0));k.extincteur('rouge','noir',X0,.85,1.35,(1,0,0))
def atelier(k,rg):
    z0,z1=3.21,11.76
    dallage(k,'betcire',z0,z1,1.36);plafond(k,z0,z1,(4.9,7.1,9.3,11.2),((6.4,5.9,1.8),(9.0,5.9,1.8),(6.4,8.3,1.8),(9.0,8.3,1.8)))
    mur(k,'endc',(4.55,3.10),(4.55,z1),0,H,.22,[(5.06,6.94,0,2.65)],bas='coffs',hb=1.02);huis(k,8.16,10.04);k.boite('endc',X1+.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);k.boite('endc',(X0+X1)/2,H/2,z1+.05,X1-X0,H,.10,0)
    k.boite('jauneu',7.7,.001,7.0,5.6,.003,.05,0);[k.boite('jauneu',x,.001,9.05,.05,.003,4.1,0) for x in(4.95,10.47)] if 0 else None
    # fond d'atelier : panneau technique, écrans muraux, bandeau de lumière ; le poste et le bras orange sont posés devant
    k.boite('acierb',7.8,1.70,3.325,5.60,3.12,.21,.012,seg=2)
    for x in(5.55,7.8,10.05): k.boite('charp',x,1.92,3.437,(1.02 if x!=7.8 else 3.32),2.30,.012,.004)
    [k.cyl('noir',(x0+i*.075,1.05+j*.075,3.444),(x0+i*.075,1.05+j*.075,3.4455),.006,n=6) for x0 in(5.10,9.62) for i in range(12) for j in range(24)]
    k.boite('acierb',7.8,3.14,3.50,5.4,.06,.34,.008,seg=2);k.boite('tube',7.8,3.105,3.52,5.1,.012,.08,.003)
    for x,w,h,i in((7.05,1.30,.74,'ecransys'),(8.50,1.30,.74,'ecranonde')): k.boite('noir',x,2.36,3.468,w+.05,h+.05,.045,.012,seg=2);image(k,i,(x,2.36,3.493),(0,0,1),w,h,eclat=1.2,d=.002);k.boite('acierb',x,2.36,3.448,.3,.2,.02,.004)
    for i,(x,l) in enumerate(((5.16,.26),(5.30,.22),(5.44,.30),(5.58,.24),(5.72,.20))): k.cyl('acierc',(x,2.60-l,3.47),(x,2.52,3.47),.007,n=8);k.cyl(('ocrel','bordl','bleul')[i%3],(x,2.50,3.47),(x,2.64,3.47),.017,n=12,ch=.004)
    for x,y,r in((5.88,2.55,.07),(5.88,2.30,.05),(9.78,2.62,.085),(10.0,2.62,.06)): k.tuyau('acierc',[(x+r*np.cos(a),y+r*np.sin(a),3.462) for a in np.arange(11)*np.pi/5],.008,6,.02,2)
    for i,m in enumerate(('caoutn','bordl','bleul')): x=9.72+i*.26;k.tuyau(m,[(float(x+.10*np.cos(a)),float(2.02+.10*np.sin(a)),3.475+.004*j) for j,a in enumerate(np.arange(17)*np.pi/4)],.011,7,.02,2)
    k.boite('acierc',5.55,1.62,3.51,.96,.02,.13,.003);[k.boite(m,5.17+i*.155,1.69,3.51,.135,.11,.11,.008,seg=2) for i,m in enumerate(('ocrel','grisl','bordl','grisl','bleul','ocrel'))]
    # établi : deux caissons à tiroirs, plateau de chêne épais bordé d'acier
    for x in(5.45,9.45):
        k.boite('gris',x,.44,4.22,1.18,.74,1.20,.010,seg=2);k.boite('acierb',x,.035,4.22,1.12,.07,1.14,.004)
        for i in range(5): y=.135+i*.142;k.boite('grisc',x,y+.02,4.826,1.12,.130,.014,.005);k.boite('acierc',x,y+.052,4.842,.60,.016,.018,.004);k.boite('papier',x-.38,y+.02,4.8345,.14,.045,.002,0)
    k.boite('chene',7.50,.905,4.22,5.50,.075,1.42,.010,seg=2);k.boite('acierc',7.50,.90,4.937,5.50,.080,.012,.002);[k.boite('acierc',x,.90,4.22,.012,.080,1.42,.002) for x in(4.746,10.254)];k.boite('acierb',7.45,.60,3.62,2.8,.40,.04,.004)
    k.boite('caoutn',6.95,.9445,4.42,1.35,.005,.62,.002);k.boite('caoutn',9.1,.9445,4.25,1.75,.005,.80,.002)
    # étau, lampe à bras, bobines, gabarits, petites pièces en fin de plan
    k.boite('fonte',4.98,.98,4.62,.13,.07,.18,.012,seg=2);k.boite('fonte',4.98,1.07,4.70,.15,.12,.06,.012,seg=2);k.boite('fonte',4.98,1.07,4.83,.15,.12,.05,.012,seg=2);k.cyl('acierc',(4.98,1.04,4.70),(4.98,1.04,4.97),.014,n=12);k.cyl('acierc',(4.90,1.04,4.96),(5.06,1.04,4.96),.007,n=8)
    lampebureau(k,6.10,.943,3.72,.4,'ocrel');k.boite('bleul',5.05,1.02,3.85,.34,.16,.30,.012,seg=2);[k.boite('noir',5.05,.975+i*.05,4.003,.30,.035,.006,.002) for i in range(3)]
    # collecteurs de la forge au plafond et le long du mur
    for i,m in enumerate(('cuivre','acierc','cuivre')): x=10.62-.075*i;k.cyl(m,(x,H-.30-.02*i,3.5),(x,H-.30-.02*i,11.5),.022,n=14);[k.boite('acierb',x,H-.24,z,.06,.10,.03,.003) for z in(5.0,7.4,9.8)]
    k.tuyau('cuivre',[(10.62,H-.30,5.6),(10.68,H-.30,5.6),(10.68,1.2,5.6),(10.68,.25,5.6)],.020,10,.08,4);k.cyl('laiton',(10.68,1.35,5.6),(10.60,1.35,5.6),.028,n=14);k.tuyau('rouge',[(10.58+.07*np.cos(a),1.35+.07*np.sin(a),5.6) if 0 else (10.59,1.35+.07*float(np.sin(a)),5.6+.07*float(np.cos(a))) for a in np.arange(9)*np.pi/4],.007,6,.02,2)
    k.gaine('galva',(5.2,H-.28,3.6),(5.2,H-.28,11.5),.15,1.5,'acier');k.chemin('galva',(6.1,H-.30,5.4),(6.1,H-.30,11.6),.24,.05,[('cable',.012),('noir',.016)],H,1.6)
    # baie robots : marquage au sol, armoires électriques, desserte à roulettes, rayonnage de pièces au mur sud
    for x in(7.0,): pass
    k.coffret('gris','noir',X1-.10,1.45,7.35,.95,1.5,.20,(-1,0,0),['vVert','vVert','ambre'])
    k.boite('gris',10.10,.47,9.85,.62,.80,.84,.012,seg=2);k.boite('chene',10.10,.90,9.85,.66,.035,.88,.006,seg=2);[k.boite('grisc',9.786,.18+i*.19,9.85,.012,.172,.80,.005) for i in range(4)];[k.boite('acierc',9.772,.24+i*.19,9.85,.016,.016,.44,.004) for i in range(4)];[k.cyl('caout',(10.10+a*.24,.045,9.85+b*.33-.016),(10.10+a*.24,.045,9.85+b*.33+.016),.042,n=20) for a in(-1,1) for b in(-1,1)]
    k.boite('bordl',10.12,.98,9.68,.36,.13,.24,.010,seg=2);k.boite('noir',10.12,1.06,9.68,.05,.02,.20,.006);[k.cyl('acierc',(10.05+.07*i,.92,10.12),(10.05+.07*i,1.04,10.12),.022,n=14,ch=.004) for i in range(3)]
    for z0_,z1_,x in((11.34,11.74,5.75),(11.34,11.74,8.15)):
        for u in(-.95,.95): [k.boite('acierb',x+u,1.12,z,.045,2.24,.045,.005) for z in(z0_+.02,z1_-.02)]
        for i,y in enumerate((.12,.68,1.24,1.80,2.22)):
            k.boite('gris',x,y,11.54,1.92,.028,.40,.004)
            if i<4:
                u=-.86
                while u<.72:
                    w=float(rg.uniform(.26,.44));w=min(w,.90-u)
                    if w<.2: break
                    q=int(rg.integers(5));c=x+u+w/2
                    if q<3: h=float(rg.uniform(.22,.36));m=str(rg.choice(['grisl','ocrel','noir','bleul','bordl','kraft']));k.boite(m,c,y+.014+h/2,11.54,w-.03,h,.34,.010,seg=2);k.boite('papier',c,y+.014+h*.45,11.368,w*.42,.06,.002,0);k.boite('noir',c,y+h*.82,11.362,w*.3,.018,.016,.003)
                    elif q==3: [k.cyl(str(rg.choice(['cuivre','caoutn','bordl'])),(c+e*.10,y+.014,11.54),(c+e*.10,y+.13,11.54),.085,n=24,ch=.004) for e in(-1,1)]
                    else: mou(k,'acierc',c,y+.12,11.54,.20,.20,.20,2.1,9);k.cyl('noir',(c,y+.014,11.54),(c,y+.04,11.54),.075,n=22)
                    u+=w
    cadre(k,'affrefuge',(X1-.004,1.80,8.62),(-1,0,0),.62,.88,'noir',.0,False);interrupteur(k,(X0,1.2,7.86),(1,0,0));k.extincteur('rouge','noir',X0,.85,10.7,(1,0,0));veste(k,X0+.02,1.72,7.35,(1,0,0),'bleut','ocret');k.cyl('laiton',(X0,1.74,7.35),(X0+.12,1.76,7.35),.009,n=10)
    k.boite('caoutn',7.5,.004,5.45,3.4,.010,.86,.004)
def geometrie():
    k=Kit();palette(k);abri(k,mur=False);rg=np.random.default_rng(97);tenues(k,rg);armes(k,rg);atelier(k,rg);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('endc',1.5,1.7,0,.1,3.4,24,0);k.boite('parq',3.2,-.05,0,3.2,.1,24,0);k.boite('led',3.4,3.1,-1,.05,.05,18,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(5.2,6.9,8.4,9.6) for y in(.55,1.7,2.7) for z in(-9.4,-8.2,-6.6,-5.3,-2.3,-1.0,.6,1.8,5.3,6.6,8.2,9.8,10.9)]+[(3.6,1.7,z) for z in(-9,-.4,9.1)]
def lumieres(g):
    g['nuit'](.05,(.52,.47,.55))
    g['surface']((7.7,2.35,-11.9),(7.7,1.0,-6),85,(1,.60,.52),5.8,2.2)
    for x,c in((6.68,(1,.34,.60)),(9.18,(.34,.76,1))): lampe(g,(x,.30,-9.0),13,c,.15);lampe(g,(x,2.95,-9.05),10,c,.15)
    for x in(6.6,9.0): g['surface']((x,3.22,-6.75),(x,0,-6.75),46,(1,.88,.72),.12,1.9)
    for y in(1.40,1.94,2.43): g['surface']((10.09,y,-6.9),(10.25,0,-6.9),11,(1,.74,.46),3.2,.03)
    for x in(6.3,9.1): g['surface']((x,3.22,.1),(x,0,.1),44,(.90,.95,1),.12,1.9)
    for y in(1.235,2.055,2.795): g['surface']((7.6,y,-3.60),(7.6,y-1,-3.62),13,(1,.92,.82),5.1,.04)
    lampe(g,(10.52,1.32,1.86),6,(1,.76,.5),.04)
    for x in(6.4,9.0):
        for z in(5.9,8.3): g['surface']((x,3.22,z),(x,0,z),38,(.92,.96,1),.12,1.7)
    g['surface']((7.8,3.08,3.56),(7.8,0,4.1),46,(.90,.95,1),5.0,.08);lampe(g,(6.22,1.30,3.92),8,(1,.76,.5),.04)
